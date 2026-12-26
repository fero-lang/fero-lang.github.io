import { I18N } from "./i18n.js?v=14";
import {
  BENCH_HIGHLIGHTS,
  BENCH_SUMMARY,
  CODE_SAMPLES,
  ECOSYSTEM_CRATES,
  FORGE_SOURCE_EXCERPT,
  IMUI_SOURCE_EXCERPT,
  LANG_COLORS,
  MORE_CRATES,
  PHYSICS3D_SOURCE_EXCERPT,
  TARGETS,
  TOOLCHAIN_CMDS,
} from "./data.js?v=10";
import {
  initBenchRaceCanvas,
  initEcoConstellationCanvas,
  initHeroCrystal,
  initOwnershipCanvas,
  initPipelineCanvas,
  initRustStripCanvas,
} from "./visuals.js?v=9";

// ============================================================================
// State
// ============================================================================
let currentLang = (() => {
  const q = new URLSearchParams(location.search).get("lang");
  if (q === "en" || q === "zh") return q;
  const saved = localStorage.getItem("fero-lang");
  if (saved === "en" || saved === "zh") return saved;
  return navigator.language && navigator.language.toLowerCase().startsWith("zh") ? "zh" : "en";
})();

let currentSample = "ownership";
let currentMetric = "compile";
let currentSpot = BENCH_HIGHLIGHTS[0].id;
let currentToolIdx = 0;
let currentEcoCat = "all";
let currentEcoQuery = "";

// ============================================================================
// i18n
// ============================================================================
function t(key) {
  return (I18N[currentLang] && I18N[currentLang][key]) || I18N.en[key] || key;
}

function applyLanguage(lang) {
  currentLang = lang;
  localStorage.setItem("fero-lang", lang);
  document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  document.title =
    lang === "zh"
      ? "Fero — 剥去锈迹，直见精铁"
      : "Fero — Pure Iron Beneath the Rust";

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    const val = t(key);
    if (val) el.textContent = val;
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.getAttribute("data-i18n-placeholder");
    const val = t(key);
    if (val) el.setAttribute("placeholder", val);
  });

  document.querySelectorAll(".lang-opt").forEach((el) => {
    el.classList.toggle("is-active", el.getAttribute("data-lang") === lang);
  });

  renderToolchain();
  renderBenchmarks();
  renderSpotlight();
  renderEcosystem();
}

// ============================================================================
// Theme Toggle
// ============================================================================
function initTheme() {
  const btn = document.getElementById("theme-toggle");
  btn.addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme") || "dark";
    const next = cur === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("fero-theme", next);
    window.dispatchEvent(new CustomEvent("fero:theme-change", { detail: { theme: next } }));
  });
}

// ============================================================================
// Minimal Zero-Dependency Fero Syntax Highlighter
// ============================================================================
const KEYWORDS = new Set([
  "fn", "let", "mut", "struct", "enum", "impl", "for", "in", "if", "else",
  "match", "while", "loop", "return", "pub", "use", "mod", "async", "await",
  "select", "trait", "type", "const", "static", "where", "as", "true", "false",
]);

function escapeHtml(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function highlightFero(src) {
  return src
    .split("\n")
    .map((line) => {
      const cmtIdx = findCommentStart(line);
      const codePart = cmtIdx >= 0 ? line.slice(0, cmtIdx) : line;
      const cmtPart = cmtIdx >= 0 ? `<span class="tok-cmt">${escapeHtml(line.slice(cmtIdx))}</span>` : "";

      if (/^\s*#!?\[/.test(codePart)) {
        return `<span class="tok-attr">${escapeHtml(codePart)}</span>${cmtPart}`;
      }

      const tokenized = escapeHtml(codePart).replace(
        /(&quot;|")([^"\\]|\\.)*(&quot;|")|\b(\d+(?:\.\d+)?(?:u64|i32|f64)?)\b|\b([A-Za-z_][A-Za-z0-9_]*)\b/g,
        (m, q1, _s, _q2, num, ident) => {
          if (q1) return `<span class="tok-str">${m}</span>`;
          if (num) return `<span class="tok-num">${num}</span>`;
          if (ident) {
            if (KEYWORDS.has(ident)) return `<span class="tok-kw">${ident}</span>`;
            if (/^[A-Z][A-Za-z0-9_]*$/.test(ident) || /^(u8|u16|u32|u64|i8|i16|i32|i64|f32|f64|usize|isize|bool|str)$/.test(ident)) {
              return `<span class="tok-type">${ident}</span>`;
            }
          }
          return m;
        }
      );
      return tokenized + cmtPart;
    })
    .join("\n");
}

function findCommentStart(line) {
  let inStr = false;
  for (let i = 0; i < line.length - 1; i++) {
    const ch = line[i];
    if (ch === '"' && line[i - 1] !== "\\") inStr = !inStr;
    if (!inStr && ch === "/" && line[i + 1] === "/") return i;
  }
  return -1;
}

// ============================================================================
// Hero Install & Code Stage
// ============================================================================
const INSTALL_CMDS = {
  unix: {
    prompt: "$",
    cmd: "curl -fsSL https://raw.githubusercontent.com/fero-lang/fero/main/install.sh | sh",
  },
  win: {
    prompt: "PS>",
    cmd: "irm https://raw.githubusercontent.com/fero-lang/fero/main/install.ps1 | iex",
  },
};

function initHero() {
  const promptEl = document.getElementById("install-prompt");
  const cmdEl = document.getElementById("install-cmd");
  const copyBtn = document.getElementById("install-copy");

  document.querySelectorAll(".install-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".install-tab").forEach((x) => {
        x.classList.remove("is-active");
        x.setAttribute("aria-selected", "false");
      });
      tab.classList.add("is-active");
      tab.setAttribute("aria-selected", "true");
      const os = tab.getAttribute("data-os");
      promptEl.textContent = INSTALL_CMDS[os].prompt;
      cmdEl.textContent = INSTALL_CMDS[os].cmd;
    });
  });

  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(cmdEl.textContent);
    } catch (_) {}
    copyBtn.classList.add("is-copied");
    const span = copyBtn.querySelector("span");
    span.textContent = t("hero.install.copied");
    setTimeout(() => {
      copyBtn.classList.remove("is-copied");
      span.textContent = t("hero.install.copy");
    }, 1800);
  });

  const fileEl = document.getElementById("hero-code-file");
  const bodyEl = document.getElementById("hero-code-body");

  function showSample(key) {
    currentSample = key;
    const s = CODE_SAMPLES[key];
    fileEl.textContent = s.file;
    bodyEl.innerHTML = highlightFero(s.code);
  }

  document.querySelectorAll(".code-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".code-tab").forEach((x) => x.classList.remove("is-active"));
      tab.classList.add("is-active");
      showSample(tab.getAttribute("data-sample"));
    });
  });

  document.getElementById("hero-code-copy").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(CODE_SAMPLES[currentSample].code);
    } catch (_) {}
  });

  showSample("ownership");
}

// ============================================================================
// Architecture: Pipeline, Cross-Compile Terminal, Toolchain
// ============================================================================
const PIPE_FORMATS = {
  macho: { arch: "ARM64 / x86-64", out: "Mach-O + Codesign" },
  elf: { arch: "x86-64 / ARM64", out: "ELF64 (glibc / bionic)" },
  pe: { arch: "x86-64", out: "PE32+ (Console / GUI)" },
  wasm: { arch: "Wasm32 (Resumable)", out: ".wasm + .js + .d.ts" },
};

function initArchitecture() {
  const archEl = document.getElementById("pipe-arch");
  const outEl = document.getElementById("pipe-out");
  const totalPill = document.getElementById("pipe-total-pill");
  const bypassEl = document.getElementById("pipe-bypass");
  const pipeNodes = Array.from(document.querySelectorAll("#pipeline-track .pipe-node"));
  const pipeArrows = Array.from(document.querySelectorAll("#pipeline-track .pipe-arrow"));
  let pipeTimerIds = [];

  function runPipelinePulse() {
    pipeTimerIds.forEach(clearTimeout);
    pipeTimerIds = [];
    pipeNodes.forEach((n) => n.classList.remove("is-pulsing", "is-done"));
    pipeArrows.forEach((a) => a.classList.remove("is-lit"));
    bypassEl.classList.remove("is-struck");

    const times = [4, 15, 34, 52, 61];
    pipeNodes.forEach((node, idx) => {
      pipeTimerIds.push(
        setTimeout(() => {
          if (idx > 0) {
            pipeNodes[idx - 1].classList.remove("is-pulsing");
            pipeNodes[idx - 1].classList.add("is-done");
          }
          if (idx > 0 && pipeArrows[idx - 1]) pipeArrows[idx - 1].classList.add("is-lit");
          node.classList.add("is-pulsing");
          totalPill.textContent = `Total · ${times[idx]}ms`;
          if (idx === pipeNodes.length - 1) {
            bypassEl.classList.add("is-struck");
            pipeTimerIds.push(
              setTimeout(() => {
                node.classList.remove("is-pulsing");
                node.classList.add("is-done");
              }, 750)
            );
          }
        }, idx * 280)
      );
    });
  }

  document.querySelectorAll("#pipe-formats .chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#pipe-formats .chip").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      const info = PIPE_FORMATS[btn.getAttribute("data-fmt")];
      archEl.textContent = info.arch;
      outEl.textContent = info.out;
      window.dispatchEvent(new CustomEvent("fero:pipe-format", { detail: info }));
      runPipelinePulse();
    });
  });

  // Trigger pipeline pulse automatically when scrolled into view
  const pipeTrack = document.getElementById("pipeline-track");
  let pipePlayed = false;
  new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting && !pipePlayed) {
        pipePlayed = true;
        runPipelinePulse();
      }
    },
    { threshold: 0.35 }
  ).observe(pipeTrack);

  // Cross-compilation chips with live typing & build progress animation
  const chipsWrap = document.getElementById("target-chips");
  const cmdEl = document.getElementById("term-cmd");
  const finishEl = document.getElementById("term-finish");
  const fmtEl = document.getElementById("term-format");
  const sizeEl = document.getElementById("term-size");
  const outPathEl = document.getElementById("term-out");
  const progFill = document.getElementById("term-progress-fill");
  let termTimers = [];

  function animateCrossTarget(tgt) {
    termTimers.forEach(clearTimeout);
    termTimers = [];
    const fullCmd = `fero build --target ${tgt.id} -s`;
    cmdEl.textContent = "";
    finishEl.style.opacity = "0.25";
    progFill.style.transition = "none";
    progFill.style.width = "0%";

    let ci = 0;
    const typeStep = () => {
      ci += 3;
      cmdEl.textContent = fullCmd.slice(0, ci);
      if (ci < fullCmd.length) {
        termTimers.push(setTimeout(typeStep, 18));
      } else {
        progFill.style.transition = "width 0.42s cubic-bezier(0.22, 1, 0.36, 1)";
        requestAnimationFrame(() => {
          progFill.style.width = "100%";
        });
        termTimers.push(
          setTimeout(() => {
            finishEl.textContent = `    Finished \`${tgt.id}\` target in ${tgt.time}  (${tgt.linker})`;
            finishEl.style.opacity = "1";
            fmtEl.textContent = tgt.format;
            sizeEl.textContent = tgt.size;
            outPathEl.textContent = tgt.out;
          }, 360)
        );
      }
    };
    typeStep();
  }

  TARGETS.forEach((tgt, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip" + (idx === 4 ? " is-active" : "");
    btn.textContent = tgt.id;
    btn.addEventListener("click", () => {
      chipsWrap.querySelectorAll(".chip").forEach((c) => c.classList.remove("is-active"));
      btn.classList.add("is-active");
      animateCrossTarget(tgt);
    });
    chipsWrap.appendChild(btn);
  });

  const crossTerm = document.getElementById("cross-terminal");
  let crossPlayed = false;
  new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting && !crossPlayed) {
        crossPlayed = true;
        animateCrossTarget(TARGETS[4]);
      }
    },
    { threshold: 0.4 }
  ).observe(crossTerm);

  // Animated Stack/Heap Ownership & Borrow Checker Canvas + Pipeline Circuit Canvas
  initPipelineCanvas();
  initOwnershipCanvas();
  renderToolchain();
}

function renderToolchain() {
  const pillsWrap = document.getElementById("tool-pills");
  const detailEl = document.getElementById("tool-detail");
  pillsWrap.innerHTML = "";

  TOOLCHAIN_CMDS.forEach((item, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip" + (idx === currentToolIdx ? " is-active" : "");
    btn.textContent = item.cmd;
    btn.addEventListener("click", () => {
      currentToolIdx = idx;
      renderToolchain();
    });
    pillsWrap.appendChild(btn);
  });

  const cur = TOOLCHAIN_CMDS[currentToolIdx];
  detailEl.innerHTML = `<code>$ ${cur.cmd}</code><div>${currentLang === "zh" ? cur.zh : cur.en}</div>`;
}

// ============================================================================
// Benchmarks
// ============================================================================
function initBenchmarks() {
  const BENCH_QUERY = {
    compile: "compile_ms",
    runtime: "median_ms",
    binary: "binary_kb",
    memory: "peak_rss_mb",
  };
  const syncBenchLink = () => {
    const ext = document.getElementById("bench-ext-link");
    if (!ext) return;
    const q = BENCH_QUERY[currentMetric] || "compile_ms";
    ext.href = `https://fero-lang.github.io/benchmark/?metric=${q}`;
  };
  document.querySelectorAll("#bench-tabs .chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#bench-tabs .chip").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      currentMetric = btn.getAttribute("data-metric");
      syncBenchLink();
      renderBenchmarks(true);
    });
  });
  syncBenchLink();

  renderBenchmarks(false);
  renderSpotlight();
  initBenchRaceCanvas();

  // Trigger live racing animation when Benchmarks scrolls into view
  const panel = document.getElementById("bench-bars");
  let raced = false;
  new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting && !raced) {
        raced = true;
        renderBenchmarks(true);
      }
    },
    { threshold: 0.3 }
  ).observe(panel);
}

function renderBenchmarks(animate = false) {
  const container = document.getElementById("bench-bars");
  const data = BENCH_SUMMARY[currentMetric];
  const maxVal = Math.max(...data.items.map((x) => x.value));

  container.innerHTML = data.items
    .map((item) => {
      const meta = LANG_COLORS[item.lang];
      const pct = Math.max(5, Math.round((item.value / maxVal) * 100));
      const isFero = item.lang === "fero";
      const startW = animate ? "0%" : `${pct}%`;
      const dur = animate ? (0.45 + (pct / 100) * 0.75).toFixed(2) : "0.55";
      return `
        <div class="bar-row">
          <div class="bar-lang ${isFero ? "is-fero" : ""}">${meta.name}</div>
          <div class="bar-track">
            <div class="bar-fill ${isFero ? "is-fero" : ""}" style="width:${startW};transition-duration:${dur}s;background:${meta.color}" data-target-w="${pct}%"></div>
          </div>
          <div class="bar-val">
            <strong>${item.label}</strong>
            <small>${item.note}</small>
          </div>
        </div>`;
    })
    .join("");

  if (animate) {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        container.querySelectorAll(".bar-fill").forEach((bar) => {
          bar.style.width = bar.getAttribute("data-target-w");
        });
      });
    });
  }
}

function renderSpotlight() {
  const pillsWrap = document.getElementById("spot-pills");
  pillsWrap.innerHTML = "";
  BENCH_HIGHLIGHTS.forEach((bm) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip" + (bm.id === currentSpot ? " is-active" : "");
    btn.textContent = currentLang === "zh" ? bm.nameZh : bm.nameEn;
    btn.addEventListener("click", () => {
      currentSpot = bm.id;
      renderSpotlight();
    });
    pillsWrap.appendChild(btn);
  });

  const bm = BENCH_HIGHLIGHTS.find((x) => x.id === currentSpot) || BENCH_HIGHLIGHTS[0];
  renderMiniBars("spot-run-bars", bm.run);
  renderMiniBars("spot-cmp-bars", bm.compile);
}

function renderMiniBars(targetId, map) {
  const el = document.getElementById(targetId);
  const entries = Object.entries(map);
  const maxVal = Math.max(...entries.map(([, v]) => v));
  el.innerHTML = entries
    .map(([lang, val]) => {
      const meta = LANG_COLORS[lang];
      const pct = Math.max(4, Math.round((val / maxVal) * 100));
      const isFero = lang === "fero";
      return `
        <div class="mini-bar-row">
          <span style="color:${isFero ? "var(--amber-bright)" : "var(--fg-2)"};font-weight:${isFero ? 700 : 500}">${meta.name.split(" ")[0]}</span>
          <div class="mini-bar-track">
            <div class="mini-bar-fill" style="width:${pct}%;background:${isFero ? "#f59e0b" : meta.color}"></div>
          </div>
          <span class="mini-bar-val">${val >= 1000 ? Math.round(val).toLocaleString() : val.toFixed(1)} ms</span>
        </div>`;
    })
    .join("");
}

// ============================================================================
// Real Fero WebAssembly Interactive Forge (`wasm/fero_forge.js`)
// ============================================================================
async function initWasmForge() {
  const stage = document.getElementById("forge-stage");
  const canvas = document.getElementById("forge-canvas");
  const ctx = canvas.getContext("2d");
  const fallback = document.getElementById("forge-fallback");
  const teleEngine = document.getElementById("tele-engine");
  const teleFps = document.getElementById("tele-fps");
  const teleStep = document.getElementById("tele-step");
  const teleParticles = document.getElementById("tele-particles");

  let mode = 0;
  let pointer = { x: 0, y: 0, active: false };
  const shockwaves = [];

  document.querySelectorAll(".forge-modes .chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".forge-modes .chip").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      mode = Number(btn.getAttribute("data-mode"));
    });
  });

  // Source modal (shared cleanly between Wasm Forge & IMUI StylePainter)
  const modal = document.getElementById("source-modal");
  const modalTitle = document.getElementById("source-modal-title");
  const modalSub = modal.querySelector(".modal-sub");
  const modalBody = document.getElementById("modal-code-body");
  const modalFile = document.getElementById("modal-file-name");
  const modalPills = document.getElementById("modal-meta-pills");
  const modalCopyBtn = document.getElementById("modal-copy-btn");

  function renderNumberedFero(raw) {
    return raw
      .trimEnd()
      .split("\n")
      .map(
        (line, i) =>
          `<span class="mc-line"><span class="mc-ln">${i + 1}</span><span class="mc-src">${highlightFero(line) || " "}</span></span>`
      )
      .join("");
  }

  window.__openFeroSourceModal = ({ title, sub, file, pills, code }) => {
    modalTitle.textContent = title;
    modalSub.textContent = sub;
    if (modalFile) modalFile.textContent = file;
    if (modalPills) {
      modalPills.innerHTML = pills
        .map((p, i) => `<span class="modal-pill${i === 1 ? " modal-pill-hot" : ""}">${escapeHtml(p)}</span>`)
        .join("");
    }
    modalBody.dataset.raw = code;
    modalBody.innerHTML = renderNumberedFero(code);
    modal.hidden = false;
  };

  if (modalCopyBtn) {
    modalCopyBtn.addEventListener("click", async () => {
      const raw = modalBody.dataset.raw || "";
      try {
        await navigator.clipboard.writeText(raw);
      } catch {
        // ignore clipboard permissions
      }
      const span = modalCopyBtn.querySelector("span");
      if (span) {
        span.textContent = t("hero.install.copied");
        setTimeout(() => {
          span.textContent = t("modal.copy");
        }, 1600);
      }
    });
  }

  document.getElementById("forge-source-btn").addEventListener("click", () => {
    window.__openFeroSourceModal({
      title: t("wasm.modal.title"),
      sub: t("wasm.modal.sub"),
      file: "forge-wasm/src/lib.fr",
      pills: ["js-wasm32", "39 KB gz", "Zero-LLVM"],
      code: FORGE_SOURCE_EXCERPT,
    });
  });
  document.getElementById("modal-close").addEventListener("click", () => {
    modal.hidden = true;
  });
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.hidden = true;
  });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) modal.hidden = true;
  });

  // Load real Fero-compiled Wasm module
  let sim = null;
  try {
    const mod = await import("./wasm/fero_forge.js");
    await mod.default();
    const rect = stage.getBoundingClientRect();
    const w = Math.max(320, rect.width || 960);
    const h = Math.max(260, rect.height || 430);
    sim = new mod.ForgeSim(w, h, 260);
    teleEngine.textContent = "Fero Wasm ✓";
    teleParticles.textContent = String(sim.particle_count());
  } catch (err) {
    teleEngine.textContent = "HTTP required";
    teleEngine.style.color = "#f59e0b";
    fallback.hidden = false;
    fallback.textContent = `Could not instantiate ./wasm/fero_forge.wasm (${err.message}). Serve over HTTP(S) to run the live Fero WebAssembly module.`;
    return;
  }

  let cssW = 800;
  let cssH = 430;
  function syncSize() {
    const rect = stage.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cssW = Math.max(300, Math.round(rect.width));
    cssH = Math.max(260, Math.round(rect.height));
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (sim) sim.resize(cssW, cssH);
  }
  syncSize();
  window.addEventListener("resize", syncSize);

  function triggerStrike(x, y) {
    if (!sim) return;
    sim.strike(x, y);
    shockwaves.push({ x, y, r: 8, alpha: 0.95 });
  }

  stage.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    pointer.x = e.clientX - r.left;
    pointer.y = e.clientY - r.top;
    pointer.active = true;
  });
  stage.addEventListener("pointerleave", () => {
    pointer.active = false;
  });
  stage.addEventListener("pointerdown", (e) => {
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    pointer.x = x;
    pointer.y = y;
    pointer.active = true;
    triggerStrike(x, y);
  });

  document.getElementById("forge-strike-btn").addEventListener("click", () => {
    triggerStrike(cssW * (0.35 + Math.random() * 0.3), cssH * (0.35 + Math.random() * 0.3));
  });

  // Immediately pre-warm and draw molten forge sparks so first paint is never empty
  ctx.fillStyle = "#07090d";
  ctx.fillRect(0, 0, cssW, cssH);
  triggerStrike(cssW * 0.5, cssH * 0.5);

  let lastTs = performance.now();
  let fpsAccum = 0;
  let fpsFrames = 0;
  let stepAccum = 0;
  let stageVisible = true;
  let hasDrawnInitial = false;
  let scrollShowcasePlayed = false;

  const visObs = new IntersectionObserver(
    (entries) => {
      stageVisible = entries[0].isIntersecting;
      if (stageVisible) {
        lastTs = performance.now();
        if (!scrollShowcasePlayed) {
          scrollShowcasePlayed = true;
          // Choreographed 3-beat molten anvil strike when scrolling into the live Wasm Forge!
          triggerStrike(cssW * 0.28, cssH * 0.52);
          setTimeout(() => triggerStrike(cssW * 0.72, cssH * 0.44), 320);
          setTimeout(() => triggerStrike(cssW * 0.50, cssH * 0.48), 680);
        }
      }
    },
    { threshold: 0.25 }
  );
  visObs.observe(stage);

  function drawStep(dt) {
    // Fade previous frame slightly for silky molten trails
    ctx.fillStyle = "rgba(7, 9, 13, 0.22)";
    ctx.fillRect(0, 0, cssW, cssH);

    // Ambient forged magnetic field rings
    const cx = pointer.active ? pointer.x : cssW * 0.5;
    const cy = pointer.active ? pointer.y : cssH * 0.5;
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, pointer.active ? 160 : 210);
    grad.addColorStop(0, pointer.active ? "rgba(245, 158, 11, 0.24)" : "rgba(245, 158, 11, 0.11)");
    grad.addColorStop(0.5, "rgba(217, 119, 6, 0.05)");
    grad.addColorStop(1, "rgba(245, 158, 11, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, pointer.active ? 160 : 210, 0, Math.PI * 2);
    ctx.fill();

    // Call real Fero Wasm physics step!
    const t0 = performance.now();
    const bytes = sim.step(dt, pointer.x, pointer.y, pointer.active, mode);
    const stepMs = performance.now() - t0;

    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const count = (bytes.byteLength / 24) | 0;

    // Draw particles & molten streaks
    ctx.lineCap = "round";
    for (let i = 0; i < count; i++) {
      const off = i * 24;
      const x = view.getFloat32(off, true);
      const y = view.getFloat32(off + 4, true);
      const px = view.getFloat32(off + 8, true);
      const py = view.getFloat32(off + 12, true);
      const temp = view.getFloat32(off + 16, true);
      const size = view.getFloat32(off + 20, true);

      // Color ramp: cold forged steel (#8b9bb4) -> glowing orange (#ea580c) -> incandescent gold (#fef3c7)
      let r, g, b;
      if (temp < 0.45) {
        const k = temp / 0.45;
        r = Math.round(138 + (234 - 138) * k);
        g = Math.round(154 + (88 - 154) * k);
        b = Math.round(178 + (12 - 178) * k);
      } else {
        const k = (temp - 0.45) / 0.55;
        r = Math.round(234 + (254 - 234) * k);
        g = Math.round(88 + (240 - 88) * k);
        b = Math.round(12 + (168 - 12) * k);
      }

      const alpha = 0.48 + temp * 0.52;
      ctx.strokeStyle = `rgba(${r},${g},${b},${alpha.toFixed(2)})`;
      ctx.lineWidth = size * (0.7 + temp * 0.5);
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(x, y);
      ctx.stroke();

      if (temp > 0.55) {
        ctx.fillStyle = `rgba(254, 243, 199, ${Math.min(1, (temp - 0.45) * 1.45).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(x, y, size * 0.62, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Shockwave rings
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.r += dt * 420;
      sw.alpha -= dt * 1.9;
      if (sw.alpha <= 0) {
        shockwaves.splice(i, 1);
        continue;
      }
      ctx.strokeStyle = `rgba(251, 191, 36, ${sw.alpha.toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    return stepMs;
  }

  // Synchronous warm-up frames so the canvas immediately bursts with molten trails on paint
  let initStepMs = 0;
  for (let w = 0; w < 10; w++) {
    initStepMs = drawStep(0.016);
  }
  teleFps.textContent = "60 fps";
  teleStep.textContent = `${Math.max(1, Math.round(initStepMs * 1000))} µs`;
  hasDrawnInitial = true;

  function renderFrame(ts) {
    if (!stageVisible && hasDrawnInitial) {
      requestAnimationFrame(renderFrame);
      return;
    }
    const dt = Math.min(0.033, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;

    const stepMs = drawStep(dt);

    // Live telemetry every ~400ms
    fpsAccum += dt;
    fpsFrames += 1;
    stepAccum += stepMs;
    if (fpsAccum >= 0.4) {
      teleFps.textContent = `${Math.round(fpsFrames / fpsAccum)} fps`;
      teleStep.textContent = `${Math.max(1, Math.round((stepAccum / fpsFrames) * 1000))} µs`;
      fpsAccum = 0;
      fpsFrames = 0;
      stepAccum = 0;
    }

    requestAnimationFrame(renderFrame);
  }

  requestAnimationFrame(renderFrame);
}

// ============================================================================
// Card Specular Spotlight, Scroll Choreography, Ambient Embers & Mobile Drawer
// ============================================================================
function animateCounter(el) {
  const target = parseFloat(el.getAttribute("data-count-to"));
  const decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
  const suffix = el.getAttribute("data-suffix") || "";
  const dur = 1100;
  const start = performance.now();
  function tick(now) {
    const p = Math.min(1, (now - start) / dur);
    const eased = 1 - Math.pow(1 - p, 3);
    const val = target * eased;
    el.textContent = `${decimals > 0 ? val.toFixed(decimals) : Math.round(val)}${suffix}`;
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function initPolish() {
  initHeroCrystal();
  initRustStripCanvas();

  // Top molten scroll progress bar
  const progBar = document.getElementById("scroll-progress");
  window.addEventListener(
    "scroll",
    () => {
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      progBar.style.width = `${Math.min(100, (window.scrollY / max) * 100).toFixed(2)}%`;
    },
    { passive: true }
  );

  // Specular metallic card spotlight
  document.addEventListener("pointermove", (e) => {
    const card = e.target.closest && e.target.closest(".metal-card");
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    card.style.setProperty("--my", `${e.clientY - rect.top}px`);
  });

  // Metric counter roll-up & sheen sweep when scrolling into Philosophy
  const metricsStrip = document.getElementById("metrics-strip");
  if (metricsStrip) {
    let counted = false;
    new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !counted) {
          counted = true;
          metricsStrip.querySelectorAll("[data-count-to]").forEach(animateCounter);
          metricsStrip.querySelectorAll(".anim-card").forEach((c, i) => {
            setTimeout(() => c.classList.add("is-swept"), i * 110);
          });
        }
      },
      { threshold: 0.3 }
    ).observe(metricsStrip);
  }

  // Quick Start connector beam & staggered card sheen sweep
  const stepsGrid = document.getElementById("steps-grid");
  const connector = document.getElementById("steps-connector-fill");
  if (stepsGrid && connector) {
    let swept = false;
    new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !swept) {
          swept = true;
          connector.classList.add("is-active");
          stepsGrid.querySelectorAll(".step-card").forEach((c, i) => {
            setTimeout(() => c.classList.add("is-swept"), i * 150);
          });
        }
      },
      { threshold: 0.25 }
    ).observe(stepsGrid);
  }

  const menuBtn = document.getElementById("mobile-menu-btn");
  const drawer = document.getElementById("mobile-drawer");
  menuBtn.addEventListener("click", () => {
    const open = drawer.classList.toggle("is-open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  drawer.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      drawer.classList.remove("is-open");
      menuBtn.setAttribute("aria-expanded", "false");
    });
  });
}

// ============================================================================
// Pure-Fero Ecosystem Explorer & Live IMUI + StylePainter WebAssembly Demo
// ============================================================================
const ECO_CAT_META = {
  graphics: {
    color: "#f59e0b",
    glow: "rgba(245, 158, 11, 0.22)",
    soft: "rgba(245, 158, 11, 0.12)",
    icon: `<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"><polygon points="10,2.2 17.2,6.2 17.2,13.8 10,17.8 2.8,13.8 2.8,6.2"/><path d="M2.8 6.2L10 10l7.2-3.8M10 10v7.8"/></svg>`,
  },
  runtime: {
    color: "#a78bfa",
    glow: "rgba(167, 139, 250, 0.22)",
    soft: "rgba(167, 139, 250, 0.12)",
    icon: `<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="5" width="10" height="10" rx="2"/><path d="M8 2v3M12 2v3M8 15v3M12 15v3M2 8h3M2 12h3M15 8h3M15 12h3"/></svg>`,
  },
  network: {
    color: "#38bdf8",
    glow: "rgba(56, 189, 248, 0.22)",
    soft: "rgba(56, 189, 248, 0.12)",
    icon: `<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.65"><circle cx="10" cy="10" r="7.2"/><ellipse cx="10" cy="10" rx="3.4" ry="7.2"/><path d="M3 10h14"/></svg>`,
  },
  data: {
    color: "#10b981",
    glow: "rgba(16, 185, 129, 0.22)",
    soft: "rgba(16, 185, 129, 0.12)",
    icon: `<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 5.5L3 10l3.5 4.5M13.5 5.5L17 10l-3.5 4.5M11.2 4L8.8 16"/></svg>`,
  },
  game: {
    color: "#fb7185",
    glow: "rgba(251, 113, 133, 0.22)",
    soft: "rgba(251, 113, 133, 0.12)",
    icon: `<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12.5c0-3 1.4-6 4-6h6c2.6 0 4 3 4 6 0 1.8-1 2.8-2.2 2.8-1 0-1.8-.8-2.4-1.8H7.6c-.6 1-1.4 1.8-2.4 1.8C4 15.3 3 14.3 3 12.5z"/><path d="M7 9.5v2.6M5.7 10.8h2.6"/><circle cx="13.2" cy="10" r="0.7" fill="currentColor"/><circle cx="14.6" cy="11.4" r="0.7" fill="currentColor"/></svg>`,
  },
};

let ecoConstellation = null;

function renderEcosystem(animate = false) {
  const grid = document.getElementById("eco-grid");
  const m1 = document.getElementById("eco-marquee-1");
  const m2 = document.getElementById("eco-marquee-2");
  if (!grid) return;

  grid.classList.toggle("is-filtering", animate);

  const q = currentEcoQuery.trim().toLowerCase();
  const list = ECOSYSTEM_CRATES.filter((c) => {
    if (currentEcoCat !== "all" && c.cat !== currentEcoCat) return false;
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.tag.toLowerCase().includes(q) ||
      c.en.toLowerCase().includes(q) ||
      c.zh.toLowerCase().includes(q)
    );
  });

  if (list.length === 0) {
    grid.innerHTML = `<div class="eco-empty metal-card">${escapeHtml(t("eco.empty"))}</div>`;
  } else {
    grid.innerHTML = list
      .map((c, idx) => {
        const meta = ECO_CAT_META[c.cat] || ECO_CAT_META.graphics;
        const isFlag = Boolean(c.featured);
        const delay = Math.min(idx * 16, 220);
        const docsUrl = `https://fero-lang.github.io/registry/docs/${c.name}/latest/`;
        return `
      <div class="eco-card metal-card${isFlag ? " is-flagship" : ""}" data-docs-url="${docsUrl}" style="--cat-color:${meta.color};--cat-glow:${meta.glow};--cat-soft:${meta.soft};--stagger:${delay}ms">
        <div class="eco-card-beam" aria-hidden="true"></div>
        <div class="eco-card-top">
          <div class="eco-ident">
            <span class="eco-emblem" aria-hidden="true">${meta.icon}</span>
            <div class="eco-name-group">
              <div class="eco-title-row">
                <div class="eco-title-left">
                  <a class="eco-name" href="${docsUrl}" target="_blank" rel="noopener">${c.name}</a>
                  <span class="eco-ver">v${c.ver}</span>
                </div>
                ${isFlag ? `<span class="eco-flag-pill">★ ${escapeHtml(t("eco.flagship"))}</span>` : ""}
              </div>
              <span class="eco-tag">${c.tag}</span>
            </div>
          </div>
        </div>
        <p class="eco-desc">${currentLang === "zh" ? c.zh : c.en}</p>
        <div class="eco-card-foot">
          <button class="eco-add-btn" type="button" data-crate="${c.name}" title="Copy dependency snippet">
            <code>${c.name} = "${c.ver}"</code>
            <span class="eco-add-state">⧉</span>
          </button>
          <a class="eco-repo-link" href="https://github.com/fero-crates/${c.name}" target="_blank" rel="noopener">
            GitHub ↗
          </a>
        </div>
      </div>`;
      })
      .join("");
  }

  // Populate dual opposing marquee tracks once
  if (m1 && m2 && !m1.childElementCount) {
    const half = Math.ceil(MORE_CRATES.length / 2);
    const rowA = MORE_CRATES.slice(0, half);
    const rowB = MORE_CRATES.slice(half);
    const buildTrack = (names) => {
      const items = names
        .map(
          (name) =>
            `<a class="eco-mini-pill" href="https://fero-lang.github.io/registry/docs/${name}/latest/" target="_blank" rel="noopener"><span class="eco-pill-dot"></span>${name}</a>`
        )
        .join("");
      return items + items; // duplicate for seamless infinite loop
    };
    m1.innerHTML = buildTrack(rowA);
    m2.innerHTML = buildTrack(rowB);
  }
}

function initEcosystem() {
  ecoConstellation = initEcoConstellationCanvas();
  const tabs = document.getElementById("eco-tabs");
  const search = document.getElementById("eco-search");
  const grid = document.getElementById("eco-grid");

  if (tabs) {
    tabs.querySelectorAll(".chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        tabs.querySelectorAll(".chip").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        currentEcoCat = btn.getAttribute("data-cat") || "all";
        if (ecoConstellation) ecoConstellation.setCategory(currentEcoCat);
        renderEcosystem(true);
      });
    });
  }
  if (search) {
    search.addEventListener("input", () => {
      currentEcoQuery = search.value || "";
      renderEcosystem();
    });
  }
  if (grid) {
    // Cursor-tracking metallic spotlight across ecosystem cards
    grid.addEventListener("pointermove", (e) => {
      const card = e.target.closest(".eco-card");
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${(e.clientX - r.left).toFixed(1)}px`);
      card.style.setProperty("--my", `${(e.clientY - r.top).toFixed(1)}px`);
    });
    // Click card -> open Registry API docs; click copy button -> copy `crate = "ver"`
    grid.addEventListener("click", async (e) => {
      const btn = e.target.closest(".eco-add-btn");
      if (btn) {
        const code = btn.querySelector("code");
        const state = btn.querySelector(".eco-add-state");
        if (!code || !state) return;
        try {
          await navigator.clipboard.writeText(code.textContent);
        } catch {
          // ignore clipboard permissions
        }
        btn.classList.add("is-copied");
        state.textContent = `✓ ${t("eco.add.copied")}`;
        setTimeout(() => {
          btn.classList.remove("is-copied");
          state.textContent = "⧉";
        }, 1500);
        return;
      }
      if (e.target.closest("a")) return;
      const card = e.target.closest(".eco-card");
      const url = card && card.getAttribute("data-docs-url");
      if (url) {
        window.open(url, "_blank", "noopener,noreferrer");
      }
    });
  }
  renderEcosystem();
}

// ============================================================================
// Quick Start Shell Syntax Highlighting & Copy Buttons
// ============================================================================
function highlightShell(raw) {
  const CMDS = new Set(["curl", "sh", "export", "fero", "cd"]);
  const SUBS = new Set(["new", "run", "test", "build", "check", "fmt", "doc", "publish"]);
  return raw
    .trim()
    .split("\n")
    .map((line) => {
      const tokens = line.match(/"[^"]*"|'[^']*'|https?:\/\/\S+|&&|\|\||\||--?[A-Za-z0-9_-]+|[A-Za-z_][A-Za-z0-9_]*=|\S+|\s+/g) || [];
      let cmdSeen = false;
      const html = tokens
        .map((tok) => {
          if (/^\s+$/.test(tok)) return tok;
          if (tok === "|" || tok === "&&" || tok === "||") {
            cmdSeen = false;
            return `<span class="sh-op">${escapeHtml(tok)}</span>`;
          }
          if (/^["']/.test(tok) || /^https?:\/\//.test(tok)) {
            return `<span class="sh-str">${escapeHtml(tok)}</span>`;
          }
          if (/^--?/.test(tok)) {
            return `<span class="sh-flag">${escapeHtml(tok)}</span>`;
          }
          if (/^[A-Za-z_][A-Za-z0-9_]*=$/.test(tok)) {
            return `<span class="sh-var">${escapeHtml(tok.slice(0, -1))}</span><span class="sh-op">=</span>`;
          }
          if (!cmdSeen && CMDS.has(tok)) {
            cmdSeen = true;
            return `<span class="sh-cmd">${escapeHtml(tok)}</span>`;
          }
          if (cmdSeen && SUBS.has(tok)) {
            return `<span class="sh-sub">${escapeHtml(tok)}</span>`;
          }
          cmdSeen = true;
          return escapeHtml(tok);
        })
        .join("");
      return `<span class="sh-prompt">$</span>${html}`;
    })
    .join("\n");
}

function initQuickStart() {
  document.querySelectorAll("code[data-shell]").forEach((el) => {
    const raw = el.textContent.trim();
    el.dataset.raw = raw;
    el.innerHTML = highlightShell(raw);
  });

  // Cursor-tracking spotlight on Quick Start cards
  const stepsGrid = document.getElementById("steps-grid");
  if (stepsGrid) {
    stepsGrid.addEventListener("pointermove", (e) => {
      const card = e.target.closest(".step-card");
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${(e.clientX - r.left).toFixed(1)}px`);
      card.style.setProperty("--my", `${(e.clientY - r.top).toFixed(1)}px`);
    });
  }

  document.querySelectorAll(".step-copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const targetId = btn.getAttribute("data-copy-target");
      const codeEl = targetId ? document.getElementById(targetId) : null;
      const text = codeEl ? (codeEl.dataset.raw || codeEl.textContent) : "";
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        // ignore clipboard permissions in non-HTTPS contexts
      }
      const span = btn.querySelector("span");
      if (span) {
        span.textContent = t("hero.install.copied");
        setTimeout(() => {
          span.textContent = t("hero.install.copy");
        }, 1600);
      }
    });
  });
}

// Serialize only the brief global canvas handoff so Wasm downloads & compilation run in parallel
let gpuInitQueue = Promise.resolve();
function withGpuCanvasSlot(fn) {
  const run = gpuInitQueue.then(fn, fn);
  gpuInitQueue = run.catch(() => {});
  return run;
}

async function initImuiWasm() {
  const stage = document.getElementById("imui-stage");
  let canvas = document.getElementById("imui-canvas");
  if (!stage || !canvas) return;

  const loadingEl = document.getElementById("imui-loading");
  const hideLoading = () => {
    if (loadingEl) loadingEl.classList.add("is-hidden");
  };
  const fallback = document.getElementById("imui-fallback");
  const engineEl = document.getElementById("imui-engine");
  const batchesEl = document.getElementById("imui-batches");
  const fpsEl = document.getElementById("imui-fps");

  // Wire "Inspect StylePainter Code" button to the shared Forged IDE modal
  const imuiSrcBtn = document.getElementById("imui-source-btn");
  if (imuiSrcBtn) {
    imuiSrcBtn.addEventListener("click", () => {
      if (window.__openFeroSourceModal) {
        window.__openFeroSourceModal({
          title: t("eco.imui.modal.title"),
          sub: t("eco.imui.modal.sub"),
          file: "imui-wasm/src/lib.fr",
          pills: ["WebGPU · WebGL2", "Native Fonts", "imui"],
          code: IMUI_SOURCE_EXCERPT,
        });
      }
    });
  }

  let demo = null;
  let usingWebGpu = false;
  let ctx2d = null;
  try {
    // Download & compile in parallel with physics3d; only serialize the brief GPU canvas binding
    const mod = await import("./wasm/fero_imui.js?v=13");
    await mod.default("./wasm/fero_imui.wasm?v=13");

    const rect = stage.getBoundingClientRect();
    const w = Math.max(280, Math.round(rect.width || 960));
    const h = Math.max(320, Math.round(rect.height || 446));
    demo = new mod.ImuiDemo(w, h);
    demo.set_site_theme(document.documentElement.getAttribute("data-theme") === "light");

    await withGpuCanvasSlot(async () => {
      // 1. Prefer real GPU-accelerated WebGPU via pure-Fero `gpu` + `canvas::CanvasRenderer`
      let fallbackReason = "no navigator.gpu";
      if (navigator.gpu) {
        try {
          const adapter = await navigator.gpu.requestAdapter({ powerPreference: "high-performance" });
          if (!adapter) {
            fallbackReason = "no WebGPU adapter";
          } else {
            const device = await adapter.requestDevice();
            if (!device) {
              fallbackReason = "no WebGPU device";
            } else {
              const dpr = Math.min(window.devicePixelRatio || 1, 2);
              canvas.width = Math.round(w * dpr);
              canvas.height = Math.round(h * dpr);
              globalThis.__fero_webgpu_device = device;
              globalThis.__fero_webgpu_canvas = canvas;
              const prefFmt = navigator.gpu.getPreferredCanvasFormat();
              device.pushErrorScope("validation");
              const gpuInitOk = demo.init_webgpu(prefFmt === "rgba8unorm");
              let gpuFrameOk = false;
              if (gpuInitOk) {
                gpuFrameOk = demo.render_webgpu(0.016, dpr);
              }
              const valErr = await device.popErrorScope();
              if (gpuInitOk && gpuFrameOk && !valErr) {
                usingWebGpu = true;
                engineEl.textContent = "WebGPU · CanvasRenderer ✓";
                engineEl.classList.add("tele-ok");
              } else {
                fallbackReason = valErr
                  ? `WebGPU validation: ${valErr.message}`
                  : !gpuInitOk
                  ? "init_webgpu failed"
                  : "render_webgpu failed";
                console.warn("WebGPU -> trying WebGL2:", fallbackReason);
              }
            }
          }
        } catch (e) {
          usingWebGpu = false;
          fallbackReason = e && e.message ? e.message : String(e);
          console.warn("WebGPU -> trying WebGL2:", fallbackReason);
        }
      }

      // 2. Try GPU-accelerated WebGL2 via pure-Fero `gpu` WebGL2 backend (GLSL ES 3.00)
      if (!usingWebGpu) {
        try {
          if (navigator.gpu) {
            const fresh = canvas.cloneNode(false);
            canvas.replaceWith(fresh);
            canvas = fresh;
          }
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          canvas.width = Math.round(w * dpr);
          canvas.height = Math.round(h * dpr);
          globalThis.__fero_webgl_canvas = canvas;
          if (demo.init_webgl() && demo.render_webgpu(0.016, dpr)) {
            usingWebGpu = true;
            engineEl.textContent = "WebGL2 · CanvasRenderer ✓";
            engineEl.classList.add("tele-ok");
            engineEl.title = `Active: WebGL2 (WebGPU skipped: ${fallbackReason})`;
          } else {
            fallbackReason += "; WebGL2 init failed";
          }
        } catch (e) {
          usingWebGpu = false;
          fallbackReason += `; WebGL2 error: ${e && e.message ? e.message : String(e)}`;
          console.warn("WebGL2 fallback:", fallbackReason);
        }
      }

      // 3. Final CPU SoftwareRenderer fallback only when neither WebGPU nor WebGL2 is available
      if (!usingWebGpu) {
        const fresh = canvas.cloneNode(false);
        canvas.replaceWith(fresh);
        canvas = fresh;
        ctx2d = canvas.getContext("2d");
        engineEl.textContent = "Software Fallback (CPU)";
        engineEl.title = `GPU unavailable: ${fallbackReason}`;
      }
    });

    // Attach pure-Fero `window::Window` to the active `<canvas>` for pointer, keyboard, cursor & IME
    demo.attach_window("imui-canvas");
    hideLoading();
  } catch (err) {
    hideLoading();
    engineEl.textContent = "HTTP required";
    engineEl.style.color = "#f59e0b";
    fallback.hidden = false;
    fallback.textContent = `Could not load ./wasm/fero_imui.wasm (${err.message}).`;
    return;
  }

  let activeUntil = performance.now() + 450;
  let lastRenderTs = performance.now();
  let lastBlinkTs = performance.now();
  let fpsWindowStart = performance.now();
  let fpsFrames = 0;
  let stageVisible = true;
  let lastW = 0;
  let lastH = 0;
  let imgData = null;

  function wake(ms = 480) {
    activeUntil = Math.max(activeUntil, performance.now() + ms);
  }

  function syncSize() {
    const rect = stage.getBoundingClientRect();
    const w = Math.max(380, Math.round(rect.width || 960));
    const h = Math.max(360, Math.round(rect.height || 446));
    if (w !== lastW || h !== lastH) {
      lastW = w;
      lastH = h;
      demo.resize(w, h);
      if (usingWebGpu) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      wake(350);
    }
  }
  syncSize();
  window.addEventListener("resize", syncSize);

  window.addEventListener("fero:theme-change", (e) => {
    demo.set_site_theme(e.detail.theme === "light");
    wake(450);
  });

  function renderOnce(dt) {
    if (usingWebGpu) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      demo.render_webgpu(dt, dpr);
    } else if (ctx2d) {
      const rgba = demo.render(dt, 1.0);
      const fw = demo.fb_width();
      const fh = demo.fb_height();
      if (fw > 0 && fh > 0 && rgba.byteLength === fw * fh * 4) {
        if (canvas.width !== fw || canvas.height !== fh) {
          canvas.width = fw;
          canvas.height = fh;
          imgData = ctx2d.createImageData(fw, fh);
        }
        imgData.data.set(rgba);
        ctx2d.putImageData(imgData, 0, 0);
      }
    }
    batchesEl.textContent = String(demo.batch_count());
    fpsFrames += 1;
    const now = performance.now();
    const elapsed = now - fpsWindowStart;
    if (elapsed >= 400) {
      const fps = Math.round((fpsFrames * 1000) / elapsed);
      fpsEl.textContent = `${fps} fps`;
      fpsFrames = 0;
      fpsWindowStart = now;
    }
  }

  // Immediate first paint + quick second frame for layout convergence
  renderOnce(0.016);
  requestAnimationFrame(() => renderOnce(0.016));

  // Smart mobile touch delegation powered by `imui::Context::wants_pointer_drag()`:
  // Only block native page scrolling on `touchmove` when the finger actually grabbed a draggable
  // widget (floating window titlebar/resize grip, slider, scrollbar, or text selection).
  let touchDragCaptured = false;
  canvas.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "touch") return;
    demo.poll_events();
    renderOnce(0.016);
    touchDragCaptured = Boolean(demo.wants_pointer_drag && demo.wants_pointer_drag());
  });
  canvas.addEventListener(
    "touchmove",
    (e) => {
      if (touchDragCaptured || (demo.wants_pointer_drag && demo.wants_pointer_drag())) {
        e.preventDefault();
      }
    },
    { passive: false }
  );
  const releaseTouchDrag = () => {
    touchDragCaptured = false;
  };
  canvas.addEventListener("touchend", releaseTouchDrag, { passive: true });
  canvas.addEventListener("touchcancel", releaseTouchDrag, { passive: true });

  new IntersectionObserver(
    (entries) => {
      stageVisible = entries[0].isIntersecting;
      if (stageVisible) {
        fpsFrames = 0;
        fpsWindowStart = performance.now();
        wake(450);
      }
    },
    { threshold: 0.1 }
  ).observe(stage);

  function loop(ts) {
    const minInterval = usingWebGpu ? 0 : 42;
    if (stageVisible) {
      if (demo.poll_events()) {
        wake(480);
      } else if (demo.wants_keyboard() && ts - lastBlinkTs >= 450) {
        lastBlinkTs = ts;
        wake(120);
      }
      const needFrame = demo.is_animating() || ts <= activeUntil;
      if (needFrame && ts - lastRenderTs >= minInterval) {
        const dt = Math.min(0.05, Math.max(0.004, (ts - lastRenderTs) / 1000));
        lastRenderTs = ts;
        renderOnce(dt);
      } else if (!needFrame && ts - fpsWindowStart >= 600) {
        fpsFrames = 0;
        fpsWindowStart = ts;
        fpsEl.textContent = "Idle";
      }
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}

// ============================================================================
// Real-Time 3D Rigid-Body Physics Arena (`wasm/fero_physics3d.js`)
// ============================================================================
async function initPhysics3dWasm() {
  const stage = document.getElementById("p3d-stage");
  let canvas = document.getElementById("p3d-canvas");
  if (!stage || !canvas) return;

  const loadingEl = document.getElementById("p3d-loading");
  const hideLoading = () => {
    if (loadingEl) loadingEl.classList.add("is-hidden");
  };
  const fallback = document.getElementById("p3d-fallback");
  const engineEl = document.getElementById("p3d-engine");
  const bodiesEl = document.getElementById("p3d-bodies");
  const fpsEl = document.getElementById("p3d-fps");

  const srcBtn = document.getElementById("p3d-source-btn");
  if (srcBtn) {
    srcBtn.addEventListener("click", () => {
      if (window.__openFeroSourceModal) {
        window.__openFeroSourceModal({
          title: t("eco.p3d.modal.title"),
          sub: t("eco.p3d.modal.sub"),
          file: "physics3d-wasm/src/lib.fr",
          pills: ["physics (3D)", "render3d PBR", "WebGPU · WebGL2"],
          code: PHYSICS3D_SOURCE_EXCERPT,
        });
      }
    });
  }

  let demo = null;
  let gpuActive = false;
  try {
    const mod = await import("./wasm/fero_physics3d.js?v=5");
    await mod.default("./wasm/fero_physics3d.wasm?v=5");
    demo = new mod.Physics3dDemo();
    demo.set_site_theme(document.documentElement.getAttribute("data-theme") === "light");

    const rect = stage.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const pw = Math.max(300, Math.round((rect.width || 960) * dpr));
    const ph = Math.max(280, Math.round((rect.height || 460) * dpr));
    canvas.width = pw;
    canvas.height = ph;

    const forceWebgl = new URLSearchParams(window.location.search).get("p3d") === "webgl";

    await withGpuCanvasSlot(async () => {
      // 1. Prefer WebGPU (unless ?p3d=webgl is explicitly requested for testing)
      if (navigator.gpu && !forceWebgl) {
        try {
          const adapter = await navigator.gpu.requestAdapter({ powerPreference: "high-performance" });
          const device = adapter ? await adapter.requestDevice() : null;
          if (device) {
            globalThis.__fero_webgpu_device = device;
            globalThis.__fero_webgpu_canvas = canvas;
            const prefFmt = navigator.gpu.getPreferredCanvasFormat();
            device.pushErrorScope("validation");
            const ok = demo.init_webgpu(prefFmt === "rgba8unorm", pw, ph) && demo.step_and_render(0.016, pw, ph);
            const err = await device.popErrorScope();
            if (ok && !err) {
              gpuActive = true;
              engineEl.textContent = "WebGPU · render3d PBR ✓";
              engineEl.classList.add("tele-ok");
            } else {
              console.warn("[p3d] WebGPU fallback:", err?.message || demo.last_error());
            }
          }
        } catch (e) {
          console.warn("[p3d] WebGPU exception:", e);
          gpuActive = false;
        }
      }

      // 2. Fallback seamlessly to WebGL2
      if (!gpuActive) {
        if (navigator.gpu) {
          const fresh = canvas.cloneNode(false);
          canvas.replaceWith(fresh);
          canvas = fresh;
        }
        canvas.width = pw;
        canvas.height = ph;
        globalThis.__fero_webgl_canvas = canvas;
        if (demo.init_webgl(pw, ph) && demo.step_and_render(0.016, pw, ph)) {
          gpuActive = true;
          engineEl.textContent = "WebGL2 · render3d PBR ✓";
          engineEl.classList.add("tele-ok");
        } else {
          console.warn("[p3d] WebGL2 init failed:", demo.last_error());
        }
      }
    });

    hideLoading();
    if (!gpuActive) {
      engineEl.textContent = "WebGL2 / WebGPU required";
      fallback.hidden = false;
      fallback.textContent = "Browser GPU context unavailable for 3D physics rendering.";
      return;
    }
  } catch (err) {
    hideLoading();
    engineEl.textContent = "HTTP required";
    fallback.hidden = false;
    fallback.textContent = `Could not load ./wasm/fero_physics3d.wasm (${err.message}).`;
    return;
  }

  // Scene preset tabs
  const scenesWrap = document.getElementById("p3d-scenes");
  if (scenesWrap) {
    scenesWrap.querySelectorAll(".chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        scenesWrap.querySelectorAll(".chip").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        demo.set_scene(Number(btn.getAttribute("data-scene") || 0));
      });
    });
  }
  const styleBtn = document.getElementById("p3d-style-btn");
  if (styleBtn) {
    styleBtn.addEventListener("click", () => {
      const next = styleBtn.getAttribute("data-style") === "1" ? 0 : 1;
      styleBtn.setAttribute("data-style", String(next));
      const key = next === 1 ? "eco.p3d.style.pbr" : "eco.p3d.style.cel";
      styleBtn.setAttribute("data-i18n", key);
      styleBtn.textContent = t(key);
      demo.set_render_style(next);
    });
  }
  document.getElementById("p3d-rain-btn")?.addEventListener("click", () => demo.drop_rain());
  document.getElementById("p3d-blast-btn")?.addEventListener("click", () => demo.blast());
  document.getElementById("p3d-reset-btn")?.addEventListener("click", () => demo.reset());

  window.addEventListener("fero:theme-change", (e) => {
    demo.set_site_theme(e.detail.theme === "light");
  });

  // Smooth 3D orbit drag vs click-to-launch molten sphere!
  let dragging = false;
  let movedDist = 0;
  let downX = 0;
  let downY = 0;
  let prevX = 0;
  let prevY = 0;

  canvas.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    dragging = true;
    movedDist = 0;
    downX = prevX = e.clientX;
    downY = prevY = e.clientY;
    canvas.setPointerCapture?.(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - prevX;
    const dy = e.clientY - prevY;
    prevX = e.clientX;
    prevY = e.clientY;
    movedDist += Math.hypot(dx, dy);
    if (movedDist >= 4) {
      demo.orbit(dx * 0.0085, dy * 0.0065);
    }
  });
  const endDrag = (e) => {
    if (!dragging) return;
    dragging = false;
    if (movedDist < 6) {
      const r = canvas.getBoundingClientRect();
      const ndcX = ((downX - r.left) / Math.max(1, r.width)) * 2 - 1;
      const ndcY = 1 - ((downY - r.top) / Math.max(1, r.height)) * 2;
      demo.launch_at(ndcX, ndcY);
    }
  };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", () => {
    dragging = false;
  });
  canvas.addEventListener(
    "wheel",
    (e) => {
      if (!e.shiftKey) return;
      e.preventDefault();
      demo.zoom(e.deltaY * 0.012);
    },
    { passive: false }
  );

  let visible = false;
  let lastTs = performance.now();
  let fpsStart = performance.now();
  let fpsCount = 0;
  let stagePw = canvas.width;
  let stagePh = canvas.height;

  const updateStageSize = () => {
    const r = stage.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(360, Math.round((r.width || 960) * dpr));
    const h = Math.max(300, Math.round((r.height || 460) * dpr));
    if (w !== stagePw || h !== stagePh) {
      stagePw = w;
      stagePh = h;
      canvas.width = w;
      canvas.height = h;
    }
  };
  if (typeof ResizeObserver !== "undefined") {
    new ResizeObserver(updateStageSize).observe(stage);
  } else {
    window.addEventListener("resize", updateStageSize, { passive: true });
  }

  new IntersectionObserver(
    (entries) => {
      visible = entries[0].isIntersecting;
      if (visible) {
        updateStageSize();
        lastTs = performance.now();
        fpsStart = performance.now();
        fpsCount = 0;
      }
    },
    { threshold: 0.08 }
  ).observe(stage);

  function frame(ts) {
    if (visible && gpuActive) {
      const dt = Math.min(0.033, Math.max(0.004, (ts - lastTs) / 1000));
      lastTs = ts;
      demo.step_and_render(dt, stagePw, stagePh);

      fpsCount += 1;
      const elapsed = ts - fpsStart;
      if (elapsed >= 400) {
        const fps = Math.round((fpsCount * 1000) / elapsed);
        fpsEl.textContent = `${fps} fps`;
        bodiesEl.textContent = `${demo.body_count()} (${demo.active_count()} active)`;
        fpsCount = 0;
        fpsStart = ts;
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// ============================================================================
// Boot
// ============================================================================
document.getElementById("lang-toggle").addEventListener("click", () => {
  applyLanguage(currentLang === "en" ? "zh" : "en");
});

initTheme();
initHero();
initArchitecture();
initBenchmarks();
initEcosystem();
initQuickStart();
initPolish();
applyLanguage(currentLang);
initWasmForge();
initPhysics3dWasm();
initImuiWasm();
