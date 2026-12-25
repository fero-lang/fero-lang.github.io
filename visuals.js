// Bespoke 60fps Canvas & Scroll-Linked Visual Demonstrations for Fero
// Zero external dependencies · Dark & Light theme aware · Reduced-motion safe

function isLight() {
  return document.documentElement.getAttribute("data-theme") === "light";
}

function setupHiDPI(canvas, host) {
  const rect = host.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(280, Math.round(rect.width));
  const h = Math.max(48, Math.round(rect.height));
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
}

// ============================================================================
// 1. Hero Rotating 3D Forged Iron Octahedron Crystal + Rising Molten Sparks
// ============================================================================
export function initHeroCrystal() {
  const canvas = document.getElementById("ember-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let w = window.innerWidth;
  let h = window.innerHeight;
  let mx = 0;
  let my = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);
  window.addEventListener(
    "pointermove",
    (e) => {
      mx = (e.clientX / w - 0.5) * 2;
      my = (e.clientY / h - 0.5) * 2;
    },
    { passive: true }
  );

  // Nested 3D Fe BCC-inspired crystal: outer octahedron + inner cube
  const octVerts = [
    [0, 1.35, 0], [0, -1.35, 0],
    [1.15, 0, 0], [-1.15, 0, 0],
    [0, 0, 1.15], [0, 0, -1.15],
  ];
  const octEdges = [
    [0, 2], [0, 3], [0, 4], [0, 5],
    [1, 2], [1, 3], [1, 4], [1, 5],
    [2, 4], [4, 3], [3, 5], [5, 2],
  ];
  const cubeVerts = [
    [-0.55, -0.55, -0.55], [0.55, -0.55, -0.55], [0.55, 0.55, -0.55], [-0.55, 0.55, -0.55],
    [-0.55, -0.55, 0.55], [0.55, -0.55, 0.55], [0.55, 0.55, 0.55], [-0.55, 0.55, 0.55],
  ];
  const cubeEdges = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7],
  ];

  const embers = Array.from({ length: 65 }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    vy: 18 + Math.random() * 44,
    vx: (Math.random() - 0.5) * 20,
    r: 1 + Math.random() * 2.2,
    phase: Math.random() * Math.PI * 2,
    hot: Math.random() > 0.35,
  }));

  function project(v, ax, ay, cx, cy, scale) {
    let [x, y, z] = v;
    const cy1 = Math.cos(ay), sy1 = Math.sin(ay);
    const x1 = x * cy1 - z * sy1;
    const z1 = x * sy1 + z * cy1;
    const cx1 = Math.cos(ax), sx1 = Math.sin(ax);
    const y2 = y * cx1 - z1 * sx1;
    const z2 = y * sx1 + z1 * cx1;
    const persp = 4.2 / (4.2 + z2);
    return [cx + x1 * scale * persp, cy + y2 * scale * persp, z2];
  }

  let prev = performance.now();
  function draw(ts) {
    const dt = Math.min(0.05, (ts - prev) / 1000);
    prev = ts;
    ctx.clearRect(0, 0, w, h);

    // Only draw 3D crystal prominently near top of page (fades cleanly as you scroll)
    const scrollFade = Math.max(0, 1 - window.scrollY / (h * 0.95));
    const light = isLight();

    if (scrollFade > 0.02) {
      const cx = w * 0.52;
      const cy = h * 0.44 - window.scrollY * 0.18;
      const scale = Math.min(w, h) * 0.27;
      const ay = ts * 0.00038 + mx * 0.45;
      const ax = 0.38 + Math.sin(ts * 0.00025) * 0.22 + my * 0.32;

      // Furnace radial core halo behind crystal
      const core = ctx.createRadialGradient(cx, cy, 6, cx, cy, scale * 1.45);
      core.addColorStop(0, `rgba(245, 158, 11, ${(light ? 0.14 : 0.22) * scrollFade})`);
      core.addColorStop(0.5, `rgba(217, 119, 6, ${(light ? 0.05 : 0.08) * scrollFade})`);
      core.addColorStop(1, "rgba(245, 158, 11, 0)");
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(cx, cy, scale * 1.45, 0, Math.PI * 2);
      ctx.fill();

      // Orbiting atomic ring
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ay * 0.4);
      ctx.strokeStyle = `rgba(245, 158, 11, ${(light ? 0.16 : 0.18) * scrollFade})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, scale * 1.38, scale * 0.42, 0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      const po = octVerts.map((v) => project(v, ax, ay, cx, cy, scale));
      const pc = cubeVerts.map((v) => project(v, -ax * 0.8, -ay * 1.35, cx, cy, scale));

      // Draw inner BCC iron cube
      ctx.lineWidth = 1.25;
      for (const [i, j] of cubeEdges) {
        const a = pc[i], b = pc[j];
        const depth = Math.max(0.18, 0.55 - (a[2] + b[2]) * 0.16);
        ctx.strokeStyle = light
          ? `rgba(180, 83, 9, ${depth * 0.55 * scrollFade})`
          : `rgba(253, 230, 138, ${depth * 0.52 * scrollFade})`;
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(b[0], b[1]);
        ctx.stroke();
      }

      // Draw outer forged octahedron
      ctx.lineWidth = 1.65;
      for (const [i, j] of octEdges) {
        const a = po[i], b = po[j];
        const depth = Math.max(0.2, 0.72 - (a[2] + b[2]) * 0.18);
        ctx.strokeStyle = light
          ? `rgba(201, 106, 5, ${depth * 0.58 * scrollFade})`
          : `rgba(245, 158, 11, ${depth * 0.65 * scrollFade})`;
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(b[0], b[1]);
        ctx.stroke();
      }

      // Glowing vertex nodes
      for (const p of po) {
        ctx.fillStyle = light
          ? `rgba(217, 119, 6, ${0.7 * scrollFade})`
          : `rgba(254, 243, 199, ${0.85 * scrollFade})`;
        ctx.beginPath();
        ctx.arc(p[0], p[1], 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Rising molten embers across viewport
    for (const e of embers) {
      e.y -= e.vy * dt;
      e.x += (e.vx + Math.sin(ts * 0.0014 + e.phase) * 14) * dt;
      if (e.y < -12) {
        e.y = h + 12;
        e.x = Math.random() * w;
      }
      const flick = 0.55 + 0.45 * Math.sin(ts * 0.005 + e.phase);
      const a = (light ? 0.38 : 0.68) * flick;
      ctx.fillStyle = e.hot
        ? `rgba(251, 191, 36, ${a.toFixed(2)})`
        : `rgba(234, 88, 12, ${(a * 0.85).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
      ctx.fill();
    }

    requestAnimationFrame(draw);
  }
  draw(performance.now());

  // Subtle 3D perspective tilt on Hero code stage
  const stage = document.querySelector(".hero-stage");
  if (stage && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    stage.addEventListener("pointermove", (e) => {
      const r = stage.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      stage.style.transform = `perspective(1100px) rotateY(${(px * 6).toFixed(2)}deg) rotateX(${(-py * 5).toFixed(2)}deg)`;
    });
    stage.addEventListener("pointerleave", () => {
      stage.style.transform = "";
    });
  }
}

// ============================================================================
// 2. Scroll-Scrubbed "Rust Stripped -> Pure Iron" Laser Transformation Canvas
// ============================================================================
export function initRustStripCanvas() {
  const host = document.getElementById("rust-strip-stage");
  const canvas = document.getElementById("rust-strip-canvas");
  if (!host || !canvas) return;

  let progress = 0.62;
  let targetProgress = 0.62;
  const sparks = [];

  function computeScrollProgress() {
    if (window.scrollY < 40) {
      targetProgress = 0.56;
      return;
    }
    const r = host.getBoundingClientRect();
    const vh = window.innerHeight || 900;
    // Maps smoothly from 0.08 (entering bottom) to 0.95 (upper viewport)
    const raw = (vh * 0.86 - r.top) / (vh * 0.68);
    targetProgress = Math.max(0.08, Math.min(0.95, raw));
  }
  computeScrollProgress();
  window.addEventListener("scroll", computeScrollProgress, { passive: true });

  // Also allow hovering horizontally across the bar to scrub manually!
  let manual = false;
  host.addEventListener("pointermove", (e) => {
    const r = host.getBoundingClientRect();
    manual = true;
    targetProgress = Math.max(0.04, Math.min(0.96, (e.clientX - r.left) / r.width));
  });
  host.addEventListener("pointerleave", () => {
    manual = false;
    computeScrollProgress();
  });

  let prev = performance.now();
  function draw(ts) {
    const dt = Math.min(0.05, (ts - prev) / 1000);
    prev = ts;
    const { ctx, w, h } = setupHiDPI(canvas, canvas);

    const prevProg = progress;
    progress += (targetProgress - progress) * Math.min(1, dt * 8);
    const beamX = w * progress;

    // Emit sparks when beam is moving or ambiently along the forge beam
    const speed = Math.abs(progress - prevProg) * w;
    const spawnCount = speed > 0.6 ? Math.min(8, Math.ceil(speed * 0.45)) : (Math.random() < 0.45 ? 1 : 0);
    for (let i = 0; i < spawnCount; i++) {
      sparks.push({
        x: beamX + (Math.random() - 0.5) * 4,
        y: 16 + Math.random() * (h - 32),
        vx: (Math.random() - 0.35) * 180,
        vy: -40 - Math.random() * 110,
        life: 0.4 + Math.random() * 0.45,
        maxLife: 0.85,
      });
    }

    ctx.fillStyle = "#080a0f";
    ctx.fillRect(0, 0, w, h);

    // Left side (beamX..0): Gleaming Pure Forged Iron (Fero)
    const ironGrad = ctx.createLinearGradient(0, 0, beamX, h);
    ironGrad.addColorStop(0, "#121722");
    ironGrad.addColorStop(0.5, "#1d2638");
    ironGrad.addColorStop(0.88, "#293548");
    ironGrad.addColorStop(1, "#3b2c16");
    ctx.fillStyle = ironGrad;
    ctx.fillRect(0, 0, beamX, h);

    // Brushed titanium horizontal micro-sheen lines on the pure iron side
    ctx.strokeStyle = "rgba(226, 232, 240, 0.06)";
    ctx.lineWidth = 1;
    for (let y = 10; y < h; y += 8) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(beamX, y);
      ctx.stroke();
    }

    // Specular metallic highlight sweeping inside pure iron
    const sheenX = ((ts * 0.14) % (beamX + 260)) - 130;
    const sheen = ctx.createLinearGradient(sheenX - 90, 0, sheenX + 90, 0);
    sheen.addColorStop(0, "rgba(255,255,255,0)");
    sheen.addColorStop(0.5, "rgba(253, 230, 138, 0.14)");
    sheen.addColorStop(1, "rgba(255,255,255,0)");
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, beamX, h);
    ctx.clip();
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, beamX, h);
    ctx.restore();

    // Right side (beamX..w): Oxidized Rust & Heavy Legacy Toolchain
    const rustGrad = ctx.createLinearGradient(beamX, 0, w, h);
    rustGrad.addColorStop(0, "#35170e");
    rustGrad.addColorStop(0.45, "#23120e");
    rustGrad.addColorStop(1, "#140c0a");
    ctx.fillStyle = rustGrad;
    ctx.fillRect(beamX, 0, w - beamX, h);

    // Coarse diagonal corrosion hatching on the right side
    ctx.save();
    ctx.beginPath();
    ctx.rect(beamX, 0, w - beamX, h);
    ctx.clip();
    ctx.strokeStyle = "rgba(194, 65, 12, 0.16)";
    ctx.lineWidth = 1.5;
    for (let x = beamX - h; x < w + h; x += 18) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + h * 0.7, h);
      ctx.stroke();
    }
    ctx.restore();

    // Left / Right engraved metal labels
    const zh = document.documentElement.lang === "zh-CN";
    ctx.font = '700 13px "JetBrains Mono", monospace';
    ctx.textBaseline = "middle";
    if (beamX > 180) {
      ctx.fillStyle = "#fde68a";
      ctx.fillText(zh ? "26 Fe · 纯净精铁 · 零 LLVM · 68.9ms" : "26 Fe · PURE IRON · ZERO LLVM · 68.9ms", 22, h * 0.5);
    }
    if (w - beamX > 210) {
      ctx.fillStyle = "rgba(251, 146, 60, 0.62)";
      const rTxt = zh ? "冗余锈层 · LLVM / Clang / 外部链接器" : "OXIDIZED BLOAT · LLVM / CLANG / LD";
      const tw = ctx.measureText(rTxt).width;
      ctx.fillText(rTxt, w - tw - 22, h * 0.5);
    }

    // Incandescent Molten Laser Scan Beam at beamX
    const beamGlow = ctx.createRadialGradient(beamX, h * 0.5, 2, beamX, h * 0.5, 90);
    beamGlow.addColorStop(0, "rgba(254, 243, 199, 0.85)");
    beamGlow.addColorStop(0.28, "rgba(245, 158, 11, 0.48)");
    beamGlow.addColorStop(1, "rgba(245, 158, 11, 0)");
    ctx.fillStyle = beamGlow;
    ctx.fillRect(beamX - 90, 0, 180, h);

    ctx.fillStyle = "#fef3c7";
    ctx.fillRect(beamX - 1.5, 0, 3, h);

    // Sparks flying off the laser beam
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life -= dt;
      if (s.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      s.vy += 320 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      const a = Math.min(1, s.life / s.maxLife);
      ctx.strokeStyle = `rgba(253, 230, 138, ${a.toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x - s.vx * 0.028, s.y - s.vy * 0.028);
      ctx.stroke();
    }

    requestAnimationFrame(draw);
  }
  draw(performance.now());
}

// ============================================================================
// 3. Live Animated Compiler Pipeline Circuit + Fero vs LLVM Speed Race Canvas
// ============================================================================
export function initPipelineCanvas() {
  const host = document.getElementById("pipeline-canvas-wrap");
  const canvas = document.getElementById("pipeline-canvas");
  if (!host || !canvas) return;

  let cycleStart = performance.now() - 480;
  let visible = false;
  let fmtLabel = "Mach-O + Codesign";

  window.addEventListener("fero:pipe-format", (e) => {
    fmtLabel = e.detail.out;
    cycleStart = performance.now();
  });

  const replayBtn = document.getElementById("pipe-replay-btn");
  if (replayBtn) {
    replayBtn.addEventListener("click", () => {
      cycleStart = performance.now();
    });
  }

  new IntersectionObserver(
    (entries) => {
      visible = entries[0].isIntersecting;
      if (visible) cycleStart = performance.now();
    },
    { threshold: 0.25 }
  ).observe(host);

  function draw(ts) {
    const { ctx, w, h } = setupHiDPI(canvas, canvas);
    ctx.fillStyle = "#080a0f";
    ctx.fillRect(0, 0, w, h);

    // Subtle circuit grid
    ctx.strokeStyle = "rgba(255, 255, 255, 0.035)";
    ctx.lineWidth = 1;
    for (let x = 24; x < w; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    const elapsed = ((ts - cycleStart) % 4400) / 1000; // 4.4s loop
    const feroP = Math.min(1, elapsed / 0.65); // Fero finishes in 0.65s!
    const llvmP = Math.min(1, elapsed / 3.4); // Legacy LLVM crawls for 3.4s!

    const padL = 22;
    const padR = 22;
    const trackW = w - padL - padR;
    const zh = document.documentElement.lang === "zh-CN";

    // --- Track 1: FERO Direct Pipeline (top half) ---
    const y1 = h * 0.33;
    const feroStages = zh
      ? ["源码 .fr", "借用检查", "SSA 优化", "原生机器码", fmtLabel]
      : ["Source .fr", "Borrowck", "SSA Opt", "Machine Code", fmtLabel];

    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.fillStyle = "#fbbf24";
    ctx.fillText(zh ? "FERO 自举零依赖管线" : "FERO ZERO-LLVM PIPELINE", padL, 20);

    // Base rail
    ctx.strokeStyle = "rgba(245, 158, 11, 0.22)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(padL, y1);
    ctx.lineTo(padL + trackW, y1);
    ctx.stroke();

    // Glowing molten progress rail
    const fx = padL + trackW * feroP;
    const fg = ctx.createLinearGradient(padL, y1, fx, y1);
    fg.addColorStop(0, "#d97706");
    fg.addColorStop(0.7, "#fbbf24");
    fg.addColorStop(1, "#fef3c7");
    ctx.strokeStyle = fg;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(padL, y1);
    ctx.lineTo(fx, y1);
    ctx.stroke();

    // Stage nodes along Fero rail
    feroStages.forEach((lbl, idx) => {
      const nx = padL + (trackW * idx) / (feroStages.length - 1);
      const lit = feroP >= idx / (feroStages.length - 1) - 0.02;
      ctx.fillStyle = lit ? "#fbbf24" : "#1e2433";
      ctx.strokeStyle = lit ? "#fef3c7" : "rgba(255,255,255,0.2)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(nx, y1, lit ? 7 : 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = lit ? "#f8fafc" : "#64748b";
      ctx.textAlign = idx === 0 ? "left" : idx === feroStages.length - 1 ? "right" : "center";
      ctx.fillText(lbl, nx, y1 + 22);
    });
    ctx.textAlign = "left";

    // Moving molten orb
    const orbG = ctx.createRadialGradient(fx, y1, 2, fx, y1, 22);
    orbG.addColorStop(0, "rgba(254, 243, 199, 1)");
    orbG.addColorStop(0.4, "rgba(245, 158, 11, 0.7)");
    orbG.addColorStop(1, "rgba(245, 158, 11, 0)");
    ctx.fillStyle = orbG;
    ctx.beginPath();
    ctx.arc(fx, y1, 22, 0, Math.PI * 2);
    ctx.fill();

    // Fero finish badge
    ctx.textAlign = "right";
    ctx.fillStyle = feroP >= 1 ? "#34d399" : "#fde68a";
    ctx.fillText(
      feroP >= 1 ? "✓ DONE · 61 ms" : `${Math.round(feroP * 61)} ms`,
      padL + trackW,
      20
    );
    ctx.textAlign = "left";

    // --- Track 2: Legacy LLVM + Clang + ld Toolchain (bottom half) ---
    const y2 = h * 0.77;
    const llvmStages = ["Frontend", "LLVM IR", "LLVM Opt", "LLC", "System ld / SDK"];

    ctx.fillStyle = "#64748b";
    ctx.fillText(zh ? "传统 LLVM + 系统链接器管线" : "LEGACY LLVM + SYSTEM LINKER", padL, y2 - 22);

    ctx.strokeStyle = "rgba(148, 163, 184, 0.18)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(padL, y2);
    ctx.lineTo(padL + trackW, y2);
    ctx.stroke();

    const lx = padL + trackW * llvmP;
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(padL, y2);
    ctx.lineTo(lx, y2);
    ctx.stroke();

    llvmStages.forEach((lbl, idx) => {
      const nx = padL + (trackW * idx) / (llvmStages.length - 1);
      const lit = llvmP >= idx / (llvmStages.length - 1);
      ctx.fillStyle = lit ? "#94a3b8" : "#171c26";
      ctx.beginPath();
      ctx.arc(nx, y2, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#64748b";
      ctx.textAlign = idx === 0 ? "left" : idx === llvmStages.length - 1 ? "right" : "center";
      ctx.fillText(lbl, nx, y2 + 18);
    });
    ctx.textAlign = "right";
    ctx.fillStyle = "#94a3b8";
    ctx.fillText(`${Math.round(llvmP * 488)} ms`, padL + trackW, y2 - 22);
    ctx.textAlign = "left";

    requestAnimationFrame(draw);
  }
  draw(performance.now());
}

// ============================================================================
// 4. Visual Stack & Heap Ownership / Borrow / Move / Deterministic Drop Canvas
// ============================================================================
export function initOwnershipCanvas() {
  const host = document.getElementById("own-canvas-wrap");
  const canvas = document.getElementById("own-canvas");
  const codeLine = document.getElementById("own-code-line");
  const dots = Array.from(document.querySelectorAll(".own-dot"));
  if (!host || !canvas || !codeLine) return;

  const STEPS = [
    { code: 'let steel = Ingot::new("Fe-C", 500);', label: "Alloc · Owner = steel" },
    { code: "inspect(&steel);  // zero-copy immutable borrow", label: "Borrow · &steel" },
    { code: "let forged = steel;  // compile-time move", label: "Move · steel ✕ -> forged" },
    { code: "} // scope exit -> forged.drop() (0.00ms GC)", label: "Deterministic Drop ✓" },
  ];

  let stepIdx = 0;
  let stepStart = performance.now();
  const dropParticles = [];

  function setStep(i) {
    stepIdx = i % STEPS.length;
    stepStart = performance.now();
    codeLine.textContent = STEPS[stepIdx].code;
    dots.forEach((d, k) => d.classList.toggle("is-active", k === stepIdx));
    if (stepIdx === 3) {
      dropParticles.length = 0;
      for (let k = 0; k < 28; k++) {
        dropParticles.push({
          ox: (Math.random() - 0.5) * 90,
          oy: (Math.random() - 0.5) * 34,
          vx: (Math.random() - 0.5) * 140,
          vy: -30 - Math.random() * 90,
        });
      }
    }
  }

  dots.forEach((d, k) => d.addEventListener("click", () => setStep(k)));
  setStep(0);

  let visible = false;
  new IntersectionObserver(
    (entries) => {
      visible = entries[0].isIntersecting;
      if (visible) stepStart = performance.now();
    },
    { threshold: 0.25 }
  ).observe(host);

  function draw(ts) {
    if (visible && ts - stepStart > 2400) {
      setStep(stepIdx + 1);
    }
    const p = Math.min(1, (ts - stepStart) / 650);
    const { ctx, w, h } = setupHiDPI(canvas, canvas);

    ctx.fillStyle = "#080a0f";
    ctx.fillRect(0, 0, w, h);

    // Column titles
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.fillStyle = "#64748b";
    ctx.fillText("STACK FRAME", 18, 18);
    ctx.fillText("HEAP (0ms GC)", w - 118, 18);

    // Stack slots: steel (top-left) and forged (bottom-left)
    const sx = 18;
    const sw = Math.min(138, w * 0.31);
    const sh = 38;
    const s1y = 32;
    const s2y = 86;

    // Heap ingot block (right)
    const hw = Math.min(148, w * 0.34);
    const hh = 56;
    const hx = w - hw - 18;
    const hy = 48;

    // Draw `steel` slot
    const steelMoved = stepIdx >= 2;
    ctx.fillStyle = steelMoved ? "rgba(255,255,255,0.02)" : "rgba(245, 158, 11, 0.14)";
    ctx.strokeStyle = steelMoved ? "rgba(248, 113, 113, 0.45)" : "#f59e0b";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(sx, s1y, sw, sh, 8);
    ctx.fill();
    ctx.stroke();

    ctx.font = '700 12px "JetBrains Mono", monospace';
    ctx.fillStyle = steelMoved ? "#64748b" : "#fde68a";
    ctx.fillText("steel", sx + 10, s1y + 16);
    ctx.font = '500 10px "JetBrains Mono", monospace';
    ctx.fillStyle = steelMoved ? "#f87171" : "#fbbf24";
    ctx.fillText(steelMoved ? "MOVED ✕" : stepIdx === 1 ? "BORROWED" : "OWNER", sx + 10, s1y + 30);

    // Draw `forged` / `&steel` slot
    const showBorrow = stepIdx === 1;
    const showMoved = stepIdx === 2;
    const showDrop = stepIdx === 3;
    ctx.fillStyle = showBorrow
      ? "rgba(56, 189, 248, 0.13)"
      : showMoved
      ? "rgba(245, 158, 11, 0.16)"
      : showDrop
      ? "rgba(16, 185, 129, 0.13)"
      : "rgba(255, 255, 255, 0.025)";
    ctx.strokeStyle = showBorrow
      ? "#38bdf8"
      : showMoved
      ? "#fbbf24"
      : showDrop
      ? "#34d399"
      : "rgba(255, 255, 255, 0.12)";
    ctx.beginPath();
    ctx.roundRect(sx, s2y, sw, sh, 8);
    ctx.fill();
    ctx.stroke();

    ctx.font = '700 12px "JetBrains Mono", monospace';
    ctx.fillStyle = showBorrow ? "#7dd3fc" : showMoved ? "#fde68a" : showDrop ? "#6ee7b7" : "#64748b";
    ctx.fillText(showBorrow ? "&steel" : "forged", sx + 10, s2y + 16);
    ctx.font = '500 10px "JetBrains Mono", monospace';
    ctx.fillText(
      showBorrow ? "SHARED REF" : showMoved ? "NEW OWNER" : showDrop ? "DROPPED ✓" : "uninit",
      sx + 10,
      s2y + 30
    );

    // Animated pointer Bezier arc from Stack -> Heap
    const targetX = hx;
    const targetY = hy + hh * 0.5;
    if (stepIdx === 0 || stepIdx === 1) {
      // Main owner beam from steel
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(sx + sw, s1y + sh * 0.5);
      ctx.bezierCurveTo(sx + sw + 44, s1y + 18, targetX - 44, targetY, targetX, targetY);
      ctx.stroke();
      // Traveling pulse dot along beam
      const t = (ts * 0.0012) % 1;
      const px = sx + sw + (targetX - sx - sw) * t;
      const py = s1y + sh * 0.5 + (targetY - (s1y + sh * 0.5)) * t;
      ctx.fillStyle = "#fef3c7";
      ctx.beginPath();
      ctx.arc(px, py, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    if (stepIdx === 1) {
      // Cyan dashed borrow arc from &steel
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx + sw, s2y + sh * 0.5);
      ctx.bezierCurveTo(sx + sw + 40, s2y + 16, targetX - 40, targetY + 10, targetX, targetY + 8);
      ctx.stroke();
      ctx.restore();
    }
    if (stepIdx === 2) {
      // Animated move: source Y smoothly snaps from s1y -> s2y!
      const ease = 1 - Math.pow(1 - p, 3);
      const fromY = (s1y + sh * 0.5) * (1 - ease) + (s2y + sh * 0.5) * ease;
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(sx + sw, fromY);
      ctx.bezierCurveTo(sx + sw + 46, fromY, targetX - 46, targetY, targetX, targetY);
      ctx.stroke();
    }

    // Heap Ingot Block (dissolves into green particles on step 3!)
    if (stepIdx < 3) {
      const pulse = 0.75 + 0.25 * Math.sin(ts * 0.004);
      ctx.fillStyle = `rgba(245, 158, 11, ${(0.14 * pulse).toFixed(2)})`;
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(hx, hy, hw, hh, 10);
      ctx.fill();
      ctx.stroke();
      ctx.font = '700 12px "JetBrains Mono", monospace';
      ctx.fillStyle = "#fde68a";
      ctx.fillText('Ingot("Fe-C")', hx + 12, hy + 24);
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.fillStyle = "#94a3b8";
      ctx.fillText("0x7f00 · 500g", hx + 12, hy + 42);
    } else {
      // Deterministic Drop particle dissolution!
      const dtSec = (ts - stepStart) / 1000;
      const alpha = Math.max(0, 1 - dtSec * 1.15);
      const cx = hx + hw * 0.5;
      const cy = hy + hh * 0.5;
      for (const dp of dropParticles) {
        const px = cx + dp.ox + dp.vx * dtSec;
        const py = cy + dp.oy + dp.vy * dtSec + 90 * dtSec * dtSec;
        ctx.fillStyle = `rgba(52, 211, 153, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(px, py, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.font = '700 12px "JetBrains Mono", monospace';
      ctx.fillStyle = "#34d399";
      ctx.fillText("FREED · 0ms GC", hx + 14, hy + 32);
    }

    // Flat-line 0ms GC heartbeat monitor along bottom
    const gy = h - 14;
    ctx.strokeStyle = "rgba(52, 211, 153, 0.35)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(18, gy);
    ctx.lineTo(w - 18, gy);
    ctx.stroke();
    const scanX = 18 + ((ts * 0.12) % (w - 36));
    ctx.fillStyle = "#34d399";
    ctx.beginPath();
    ctx.arc(scanX, gy, 3, 0, Math.PI * 2);
    ctx.fill();

    requestAnimationFrame(draw);
  }
  draw(performance.now());
}

// ============================================================================
// 5. 4-Lane Live Compile Speed Race Track Canvas (Fero vs Go vs Rust vs C++)
// ============================================================================
export function initBenchRaceCanvas() {
  const host = document.getElementById("bench-race-wrap");
  const canvas = document.getElementById("bench-race-canvas");
  if (!host || !canvas) return;

  const RACERS = [
    { name: "Fero", ms: 68.9, color: "#fbbf24", glow: "rgba(245, 158, 11, 0.85)", fero: true },
    { name: "Go", ms: 134.8, color: "#06b6d4", glow: "rgba(6, 182, 212, 0.5)" },
    { name: "Rust", ms: 297.2, color: "#ea580c", glow: "rgba(234, 88, 12, 0.5)" },
    { name: "C++", ms: 488.6, color: "#6366f1", glow: "rgba(99, 102, 241, 0.5)" },
  ];
  const DURATION_MS = 2800; // 488.6ms scaled to 2.8s dramatic race!

  let raceStart = performance.now() - 420;
  let raceVisible = false;
  let fireworkSpawned = false;
  const sparks = [];

  function restartRace() {
    raceStart = performance.now();
    fireworkSpawned = false;
    sparks.length = 0;
  }

  const btn = document.getElementById("race-replay-btn");
  if (btn) btn.addEventListener("click", restartRace);

  new IntersectionObserver(
    (entries) => {
      raceVisible = entries[0].isIntersecting;
      if (raceVisible) restartRace();
    },
    { threshold: 0.3 }
  ).observe(host);

  let prev = performance.now();
  function draw(ts) {
    const dt = Math.min(0.05, (ts - prev) / 1000);
    prev = ts;
    if (raceVisible && ts - raceStart > DURATION_MS + 3200) {
      restartRace();
    }
    const { ctx, w, h } = setupHiDPI(canvas, canvas);

    ctx.fillStyle = "#080a0f";
    ctx.fillRect(0, 0, w, h);

    const padL = 74;
    const padR = 96;
    const trackW = Math.max(120, w - padL - padR);
    const finishX = padL + trackW;
    const elapsed = ts - raceStart;
    const simMs = (elapsed / DURATION_MS) * 488.6;

    // Finish line checkered glow
    ctx.strokeStyle = "rgba(253, 230, 138, 0.35)";
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(finishX, 14);
    ctx.lineTo(finishX, h - 14);
    ctx.stroke();
    ctx.setLineDash([]);

    const laneH = (h - 24) / RACERS.length;
    RACERS.forEach((r, idx) => {
      const y = 12 + laneH * idx + laneH * 0.5;
      const p = Math.min(1, simMs / r.ms);
      const x = padL + trackW * p;

      // Lane guide
      ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(finishX, y);
      ctx.stroke();

      // Name label
      ctx.font = `${r.fero ? 700 : 600} 12px "Space Grotesk", monospace`;
      ctx.fillStyle = r.fero ? "#fbbf24" : "#94a3b8";
      ctx.textBaseline = "middle";
      ctx.fillText(r.name, 16, y);

      // Trail beam
      const tg = ctx.createLinearGradient(padL, y, x, y);
      tg.addColorStop(0, "rgba(255,255,255,0.03)");
      tg.addColorStop(1, r.color);
      ctx.strokeStyle = tg;
      ctx.lineWidth = r.fero ? 6 : 3.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(x, y);
      ctx.stroke();

      // Meteor head
      const hg = ctx.createRadialGradient(x, y, 1, x, y, r.fero ? 18 : 10);
      hg.addColorStop(0, r.fero ? "#fef3c7" : r.color);
      hg.addColorStop(0.5, r.glow);
      hg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(x, y, r.fero ? 18 : 10, 0, Math.PI * 2);
      ctx.fill();

      // Firework burst when Fero crosses finish line!
      if (r.fero && p >= 1 && !fireworkSpawned) {
        fireworkSpawned = true;
        for (let k = 0; k < 26; k++) {
          const ang = (Math.PI * 2 * k) / 26 + Math.random() * 0.2;
          const spd = 55 + Math.random() * 140;
          sparks.push({
            x: finishX,
            y,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            life: 0.55 + Math.random() * 0.4,
          });
        }
      }

      // Live ms readout
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.fillStyle = p >= 1 ? (r.fero ? "#34d399" : "#cbd5e1") : "#64748b";
      const curMs = Math.min(r.ms, simMs);
      ctx.fillText(
        p >= 1 ? `${r.ms.toFixed(1)} ms${r.fero ? " ★" : ""}` : `${curMs.toFixed(0)} ms`,
        finishX + 12,
        y
      );
    });

    // Fero finish sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life -= dt;
      if (s.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= 0.94;
      s.vy *= 0.94;
      ctx.fillStyle = `rgba(253, 230, 138, ${Math.min(1, s.life * 1.6).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    requestAnimationFrame(draw);
  }
  draw(performance.now());
}

// ============================================================================
// 6. ECOSYSTEM: Interactive Pure-Fero Crate Constellation Canvas
// ============================================================================
export function initEcoConstellationCanvas() {
  const host = document.getElementById("eco-constellation-wrap");
  const canvas = document.getElementById("eco-constellation-canvas");
  if (!host || !canvas) return { setCategory() {} };

  const CAT_COLOR = {
    graphics: { hex: "#f59e0b", rgb: "245, 158, 11", bright: "#fde68a" },
    runtime: { hex: "#a78bfa", rgb: "167, 139, 250", bright: "#ddd6fe" },
    network: { hex: "#38bdf8", rgb: "56, 189, 248", bright: "#bae6fd" },
    data: { hex: "#10b981", rgb: "16, 185, 129", bright: "#a7f3d0" },
    game: { hex: "#fb7185", rgb: "251, 113, 133", bright: "#fecdd3" },
  };

  // Curated layered pure-Fero dependency constellation (normalized 0..1 coords, spaced cleanly above bottom legend)
  const NODES = [
    // Graphics & GUI cluster (left-center)
    { id: "imui", cat: "graphics", x: 0.15, y: 0.22, star: true },
    { id: "canvas", cat: "graphics", x: 0.26, y: 0.48, star: true },
    { id: "gpu", cat: "graphics", x: 0.16, y: 0.72, star: true },
    { id: "layout", cat: "graphics", x: 0.055, y: 0.44 },
    { id: "window", cat: "graphics", x: 0.055, y: 0.74 },
    { id: "font", cat: "graphics", x: 0.36, y: 0.68 },
    { id: "image", cat: "graphics", x: 0.36, y: 0.24 },
    // Compiler & Runtime cluster (upper center)
    { id: "codegen", cat: "runtime", x: 0.50, y: 0.22, star: true },
    { id: "lua", cat: "runtime", x: 0.50, y: 0.54, star: true },
    { id: "i18n", cat: "runtime", x: 0.44, y: 0.80 },
    // Data & Text cluster (center-right)
    { id: "serde", cat: "data", x: 0.65, y: 0.28, star: true },
    { id: "json", cat: "data", x: 0.60, y: 0.60 },
    { id: "syntax", cat: "data", x: 0.66, y: 0.82 },
    { id: "zip", cat: "data", x: 0.74, y: 0.48 },
    // Network & Crypto cluster (right)
    { id: "http", cat: "network", x: 0.84, y: 0.22, star: true },
    { id: "tls", cat: "network", x: 0.88, y: 0.48 },
    { id: "crypto", cat: "network", x: 0.94, y: 0.74 },
    // Game & Audio cluster (lower right-center)
    { id: "physics", cat: "game", x: 0.77, y: 0.74, star: true },
    { id: "audio", cat: "game", x: 0.86, y: 0.84, star: true },
    { id: "math", cat: "game", x: 0.28, y: 0.82 },
  ];

  const byId = Object.fromEntries(NODES.map((n) => [n.id, n]));
  const EDGES = [
    ["imui", "canvas"],
    ["imui", "layout"],
    ["imui", "window"],
    ["canvas", "gpu"],
    ["canvas", "font"],
    ["canvas", "image"],
    ["canvas", "math"],
    ["window", "gpu"],
    ["lua", "codegen"],
    ["codegen", "math"],
    ["serde", "json"],
    ["serde", "syntax"],
    ["serde", "zip"],
    ["http", "tls"],
    ["tls", "crypto"],
    ["http", "serde"],
    ["http", "zip"],
    ["physics", "math"],
    ["physics", "gpu"],
    ["audio", "math"],
    ["font", "i18n"],
    ["image", "zip"],
  ];

  const pulses = EDGES.map((e, i) => ({
    a: e[0],
    b: e[1],
    t: (i * 0.27) % 1,
    speed: 0.22 + (i % 4) * 0.06,
  }));

  let activeCat = "all";
  let hoverId = null;
  let visible = false;
  let mx = -999;
  let my = -999;

  canvas.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    mx = e.clientX - r.left;
    my = e.clientY - r.top;
  });
  canvas.addEventListener("pointerleave", () => {
    mx = -999;
    my = -999;
    hoverId = null;
    canvas.style.cursor = "default";
  });
  canvas.addEventListener("click", () => {
    if (hoverId) {
      window.open(`https://fero-lang.github.io/registry/docs/${hoverId}/latest/`, "_blank", "noopener,noreferrer");
    }
  });

  new IntersectionObserver(
    (entries) => {
      visible = entries[0].isIntersecting;
    },
    { threshold: 0.05 }
  ).observe(host);

  let prev = performance.now();
  function draw(ts) {
    const dt = Math.min(0.05, (ts - prev) / 1000);
    prev = ts;
    if (!visible) {
      requestAnimationFrame(draw);
      return;
    }

    const { ctx, w, h } = setupHiDPI(canvas, canvas);
    const t = ts * 0.001;
    const isLight = document.documentElement.getAttribute("data-theme") === "light";

    // Deep forged-iron or brushed-titanium backdrop
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 10, w * 0.5, h * 0.5, w * 0.65);
    if (isLight) {
      bg.addColorStop(0, "#f8fafc");
      bg.addColorStop(1, "#e8edf5");
    } else {
      bg.addColorStop(0, "#101521");
      bg.addColorStop(1, "#07090f");
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle machined blueprint grid
    ctx.strokeStyle = isLight ? "rgba(15, 23, 42, 0.045)" : "rgba(148, 163, 184, 0.045)";
    ctx.lineWidth = 1;
    for (let x = 28; x < w; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 24; y < h; y += 44) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Compute gently floating positions + hover detection (extra horizontal margin so edge pills never clip)
    const pos = {};
    let nearest = null;
    let nearestD = 42;
    const padX = Math.min(54, w * 0.06);
    const padTop = 24;
    const padBot = 54;
    for (let i = 0; i < NODES.length; i++) {
      const n = NODES[i];
      const px = padX + n.x * (w - padX * 2) + Math.cos(t * 0.7 + i * 1.3) * 2.5;
      const py = padTop + n.y * (h - padTop - padBot) + Math.sin(t * 0.85 + i * 1.7) * 2.5;
      pos[n.id] = { x: px, y: py };
      const d = Math.hypot(mx - px, my - py);
      if (d < nearestD) {
        nearestD = d;
        nearest = n.id;
      }
    }
    hoverId = nearest;
    canvas.style.cursor = hoverId ? "pointer" : "default";

    // Edges & traveling energy pulses
    for (let i = 0; i < pulses.length; i++) {
      const p = pulses[i];
      p.t = (p.t + dt * p.speed) % 1;
      const na = byId[p.a];
      const nb = byId[p.b];
      const pa = pos[p.a];
      const pb = pos[p.b];
      const litByHover = hoverId && (hoverId === p.a || hoverId === p.b);
      const litByCat = activeCat === "all" || na.cat === activeCat || nb.cat === activeCat;
      const alpha = litByHover ? 0.78 : litByCat ? (isLight ? 0.34 : 0.28) : 0.07;
      const col = CAT_COLOR[na.cat];

      const cx = (pa.x + pb.x) * 0.5;
      const cy = (pa.y + pb.y) * 0.5 - 12;

      ctx.strokeStyle = `rgba(${col.rgb}, ${alpha.toFixed(2)})`;
      ctx.lineWidth = litByHover ? 2.0 : 1.1;
      ctx.beginPath();
      ctx.moveTo(pa.x, pa.y);
      ctx.quadraticCurveTo(cx, cy, pb.x, pb.y);
      ctx.stroke();

      if (litByCat || litByHover) {
        const u = p.t;
        const inv = 1 - u;
        const qx = inv * inv * pa.x + 2 * inv * u * cx + u * u * pb.x;
        const qy = inv * inv * pa.y + 2 * inv * u * cy + u * u * pb.y;
        const pg = ctx.createRadialGradient(qx, qy, 0.5, qx, qy, litByHover ? 7 : 5);
        pg.addColorStop(0, col.bright);
        pg.addColorStop(0.5, `rgba(${col.rgb}, 0.65)`);
        pg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(qx, qy, litByHover ? 7 : 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Draw auto-sized forged chamfered hexagonal badges (text ALWAYS fits cleanly inside!)
    for (let i = 0; i < NODES.length; i++) {
      const n = NODES[i];
      const p = pos[n.id];
      const col = CAT_COLOR[n.cat];
      const isHov = hoverId === n.id;
      const connectedToHov =
        hoverId &&
        EDGES.some(([a, b]) => (a === hoverId && b === n.id) || (b === hoverId && a === n.id));
      const inCat = activeCat === "all" || n.cat === activeCat;
      const dim = hoverId ? !(isHov || connectedToHov) : !inCat;

      const fontSize = n.star ? 11 : 10;
      ctx.font = `${n.star || isHov ? 700 : 600} ${fontSize}px "JetBrains Mono", monospace`;
      const tw = ctx.measureText(n.id).width;
      const bh = (n.star ? 26 : 22) + (isHov ? 2 : 0);
      const halfH = bh * 0.5;
      const bevel = Math.min(8, halfH * 0.65);
      const bw = Math.max(tw + (n.star ? 24 : 20), n.star ? 54 : 44) + (isHov ? 4 : 0);
      const halfW = bw * 0.5;

      // Halo glow for flagship or hovered nodes
      if ((n.star && !dim) || isHov) {
        const glowR = Math.max(halfW, halfH) * 1.45;
        const g = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, glowR);
        g.addColorStop(0, `rgba(${col.rgb}, ${isHov ? 0.42 : 0.22})`);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, glowR, 0, Math.PI * 2);
        ctx.fill();
      }

      // Precision-machined 6-point chamfered hexagonal ingot badge
      ctx.beginPath();
      ctx.moveTo(p.x - halfW + bevel, p.y - halfH);
      ctx.lineTo(p.x + halfW - bevel, p.y - halfH);
      ctx.lineTo(p.x + halfW, p.y);
      ctx.lineTo(p.x + halfW - bevel, p.y + halfH);
      ctx.lineTo(p.x - halfW + bevel, p.y + halfH);
      ctx.lineTo(p.x - halfW, p.y);
      ctx.closePath();
      ctx.fillStyle = isLight
        ? dim
          ? "rgba(226, 232, 240, 0.78)"
          : "rgba(255, 255, 255, 0.96)"
        : dim
        ? "rgba(15, 19, 28, 0.68)"
        : "rgba(16, 21, 33, 0.94)";
      ctx.fill();
      ctx.strokeStyle = `rgba(${col.rgb}, ${dim ? 0.22 : isHov ? 1.0 : n.star ? 0.88 : 0.58})`;
      ctx.lineWidth = isHov ? 2.0 : n.star ? 1.55 : 1.15;
      ctx.stroke();

      // Label centered cleanly inside the chamfered badge
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = dim
        ? isLight
          ? "rgba(100, 116, 139, 0.48)"
          : "rgba(148, 163, 184, 0.36)"
        : isLight
        ? "#0f172a"
        : isHov || n.star
        ? col.bright
        : "#dbe3f0";
      ctx.fillText(n.id, p.x, p.y + 0.5);
    }

    requestAnimationFrame(draw);
  }
  draw(performance.now());

  return {
    setCategory(cat) {
      activeCat = cat || "all";
    },
  };
}
