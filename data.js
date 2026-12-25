// Authentic benchmark snapshots (fero-lang/benchmark, Apple M4, 20 benchmarks)
// and official crate catalog (fero-lang/registry, 61 official crates).

export const BENCH_META = {
  cpu: "Apple M4 (10-core)",
  os: "macOS 15.7.3 (arm64)",
  count: 20,
  feroVersion: "Fero 0.14.0",
};

export const LANG_COLORS = {
  fero: { name: "Fero", color: "#f59e0b", highlight: true },
  rust: { name: "Rust", color: "#ea580c" },
  go: { name: "Go", color: "#06b6d4" },
  cpp: { name: "C++ (-O3)", color: "#6366f1" },
  java: { name: "Java 25", color: "#ec4899" },
  node: { name: "Node.js 25", color: "#22c55e" },
};

// Geomean summary metrics across all 20 benchmarks
export const BENCH_SUMMARY = {
  compile: {
    unit: "ms",
    lowerIsBetter: true,
    items: [
      { lang: "fero", value: 68.9, label: "68.9 ms", note: "1.0×" },
      { lang: "go", value: 134.8, label: "134.8 ms", note: "2.0× slower" },
      { lang: "java", value: 201.8, label: "201.8 ms", note: "2.9× slower" },
      { lang: "rust", value: 297.2, label: "297.2 ms", note: "4.3× slower" },
      { lang: "cpp", value: 488.6, label: "488.6 ms", note: "7.1× slower" },
    ],
  },
  runtime: {
    unit: "×",
    lowerIsBetter: true,
    items: [
      { lang: "rust", value: 0.855, label: "0.86×", note: "LLVM -O3" },
      { lang: "fero", value: 1.0, label: "1.00×", note: "Zero LLVM" },
      { lang: "cpp", value: 1.004, label: "1.00×", note: "clang++ -O3" },
      { lang: "go", value: 1.164, label: "1.16×", note: "1.16× slower" },
      { lang: "java", value: 2.021, label: "2.02×", note: "2.02× slower" },
      { lang: "node", value: 2.545, label: "2.55×", note: "2.55× slower" },
    ],
  },
  binary: {
    unit: "KB",
    lowerIsBetter: true,
    items: [
      { lang: "cpp", value: 38.4, label: "38 KB", note: "Dynamic libc++" },
      { lang: "fero", value: 189.0, label: "189 KB", note: "Self-contained" },
      { lang: "rust", value: 406.4, label: "406 KB", note: "2.15× larger" },
      { lang: "go", value: 1692.3, label: "1,692 KB", note: "9.0× larger" },
    ],
  },
  memory: {
    unit: "MB",
    lowerIsBetter: true,
    items: [
      { lang: "cpp", value: 4.6, label: "4.6 MB", note: "No GC" },
      { lang: "fero", value: 5.3, label: "5.3 MB", note: "Zero GC" },
      { lang: "rust", value: 5.5, label: "5.5 MB", note: "No GC" },
      { lang: "go", value: 10.2, label: "10.2 MB", note: "1.9× more" },
      { lang: "java", value: 70.9, label: "70.9 MB", note: "13.4× more" },
      { lang: "node", value: 75.6, label: "75.6 MB", note: "14.3× more" },
    ],
  },
};

// Individual standout benchmarks from results/latest.json
export const BENCH_HIGHLIGHTS = [
  {
    id: "http_bench",
    nameEn: "HTTP/1.1 Keep-Alive",
    nameZh: "HTTP/1.1 长连接压测",
    run: { fero: 85.9, rust: 88.3, go: 90.6, cpp: 93.6, node: 211.7, java: 490.4 },
    compile: { fero: 93.2, rust: 3876.8, go: 139.4, cpp: 647.7 },
  },
  {
    id: "sha256_hash",
    nameEn: "SHA-256 (128 MiB)",
    nameZh: "SHA-256 哈希 (128 MiB)",
    run: { fero: 41.3, rust: 47.6, go: 43.4, cpp: 42.0, node: 89.7, java: 100.3 },
    compile: { fero: 104.1, rust: 1511.0, go: 401.8, cpp: 419.4 },
  },
  {
    id: "regex_match",
    nameEn: "Regex Log Scan",
    nameZh: "正则日志扫描",
    run: { fero: 13.0, rust: 10.5, go: 24.9, cpp: 91.0, node: 56.8, java: 95.4 },
    compile: { fero: 225.2, rust: 2888.1, go: 215.7, cpp: 884.7 },
  },
  {
    id: "sort_vec",
    nameEn: "Sort 2M Integers",
    nameZh: "200 万整数排序",
    run: { fero: 39.7, rust: 26.4, go: 118.6, cpp: 87.6, node: 137.1, java: 132.1 },
    compile: { fero: 63.4, rust: 158.5, go: 119.0, cpp: 573.9 },
  },
  {
    id: "mandelbrot",
    nameEn: "Mandelbrot (2000×2000)",
    nameZh: "Mandelbrot 分形 (2000²)",
    run: { fero: 131.1, rust: 130.4, go: 134.7, cpp: 130.0, node: 179.9, java: 158.5 },
    compile: { fero: 48.1, rust: 93.2, go: 126.7, cpp: 429.5 },
  },
  {
    id: "matmul",
    nameEn: "Matrix Multiply (512²)",
    nameZh: "矩阵乘法 (512²)",
    run: { fero: 24.5, rust: 18.5, go: 40.0, cpp: 18.1, node: 166.8, java: 66.4 },
    compile: { fero: 58.6, rust: 108.0, go: 129.4, cpp: 367.1 },
  },
];

export const TARGETS = [
  {
    id: "macos-arm64",
    label: "macOS arm64",
    format: "Mach-O 64-bit",
    out: "target/macos-arm64/app",
    size: "164 KB",
    time: "0.06s",
    linker: "Built-in Mach-O + ad-hoc codesign",
  },
  {
    id: "macos-x64",
    label: "macOS x64",
    format: "Mach-O 64-bit",
    out: "target/macos-x64/app",
    size: "172 KB",
    time: "0.07s",
    linker: "Built-in Mach-O linker",
  },
  {
    id: "linux-x64",
    label: "Linux x64",
    format: "ELF64 (glibc)",
    out: "target/linux-x64/app",
    size: "158 KB",
    time: "0.06s",
    linker: "Built-in ELF64 dynamic linker",
  },
  {
    id: "linux-arm64",
    label: "Linux arm64",
    format: "ELF64 (glibc)",
    out: "target/linux-arm64/app",
    size: "154 KB",
    time: "0.06s",
    linker: "Built-in ELF64 AArch64 linker",
  },
  {
    id: "windows-x64",
    label: "Windows x64",
    format: "PE32+ (.exe)",
    out: "target/windows-x64/app.exe",
    size: "168 KB",
    time: "0.07s",
    linker: "Built-in PE32+ (Console & GUI subsystem)",
  },
  {
    id: "android-arm64",
    label: "Android arm64",
    format: "ELF64 (bionic)",
    out: "target/android-arm64/app",
    size: "152 KB",
    time: "0.06s",
    linker: "Built-in Bionic ELF64 linker",
  },
  {
    id: "js-wasm32",
    label: "Browser Wasm",
    format: "Wasm32 + JS + .d.ts",
    out: "target/js-wasm32/app.wasm",
    size: "39 KB gz",
    time: "0.18s",
    linker: "Built-in Wasm linker + ES/TS bindings",
  },
];

export const CODE_SAMPLES = {
  ownership: {
    file: "src/main.fr",
    code: `// Ownership, move semantics & deterministic Drop — zero GC
struct Ingot {
    alloy: String,
    grams: u64,
}

impl Drop for Ingot {
    fn drop(&mut self) {
        println!("quenched {} ({}g)", self.alloy, self.grams);
    }
}

fn inspect(item: &Ingot) -> u64 {
    item.grams * 26 // Fe atomic mass motif
}

fn main() {
    let steel = Ingot { alloy: "Fe-C".to_string(), grams: 500 };
    println!("score: {}", inspect(&steel));
    let forged = steel; // moved — borrowck enforced
    println!("forged: {}", forged.alloy);
} // \`forged\` drops deterministically here`,
  },
  async: {
    file: "src/server.fr",
    code: `// Future-based async/await with native \`select\`
use std::{task, time::Duration};

async fn fetch_sensor(id: &str, ms: u64) -> String {
    task::sleep(Duration::from_millis(ms)).await;
    format!("furnace-{}: 1538°C", id)
}

fn main() {
    task::block_on(async {
        let a = fetch_sensor("north", 12);
        let b = fetch_sensor("south", 40);

        // Race futures natively without runtime macros
        select {
            res = a => println!("fastest -> {}", res),
            res = b => println!("fastest -> {}", res),
        }
    });
}`,
  },
  wasm: {
    file: "forge-wasm/src/lib.fr",
    code: `// Direct browser WebAssembly with typed JS/TS bindings
use std::js::wasm_export;

#[derive(Clone)]
#[wasm_export]
pub struct ForgeSim {
    width: f64,
    height: f64,
    particles: Vec<Particle>,
}

#[wasm_export]
impl ForgeSim {
    #[js(constructor)]
    pub fn new(width: f64, height: f64, count: i32) -> ForgeSim {
        // Allocates deterministically in Wasm linear memory
        ForgeSim::init(width, height, count)
    }

    pub fn strike(&mut self, x: f64, y: f64) { /* ... */ }
    pub fn step(&mut self, dt: f64, mx: f64, my: f64) -> Vec<u8> { /* ... */ }
}`,
  },
  gui: {
    file: "src/app.fr",
    code: `// Native Windows GUI app without console window
#![windows_subsystem = "windows"]

use gpu::Device;
use imui::Context;
use window::{Window, WindowConfig};

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let win = Window::open(WindowConfig::new("Fero Studio", 1280, 800))?;
    let mut gpu = Device::for_window(&win)?;
    let mut ui = Context::new();

    win.run(|frame| {
        ui.panel("Forge Inspector", |u| {
            u.heading("Pure Iron UI");
            if u.button("Compile Release") {
                println!("Built in 68 ms");
            }
        });
        gpu.present(ui.finish(frame));
    })
}`,
  },
};

export const TOOLCHAIN_CMDS = [
  {
    cmd: "fero build",
    en: "Compile native or cross-target binaries via built-in SSA backend & linker.",
    zh: "通过内置 SSA 后端与链接器编译原生或跨平台可执行文件。",
  },
  {
    cmd: "fero test --coverage",
    en: "Run unit, integration, and doctests with interactive HTML coverage reports.",
    zh: "运行单元测试、集成测试与文档测试，并生成交互式 HTML 覆盖率报告。",
  },
  {
    cmd: "fero doc --open",
    en: "Generate searchable HTML API docs for your crate, dependencies, and std.",
    zh: "为当前库、依赖与标准库生成可搜索的静态 HTML API 文档。",
  },
  {
    cmd: "fero check",
    en: "Fast type checking, borrow checking, and static lint diagnostics.",
    zh: "极速类型检查、借用检查与静态代码 Lint 诊断。",
  },
  {
    cmd: "fero fmt",
    en: "Zero-config canonical code formatter built right into the binary.",
    zh: "内置零配置统一代码格式化工具，保持仓库风格一致。",
  },
  {
    cmd: "fero lsp",
    en: "Built-in Language Server Protocol engine for IDE completions & go-to-def.",
    zh: "内置 LSP 语言服务器，为编辑器提供补全、跳转与实时诊断。",
  },
  {
    cmd: "fero publish",
    en: "Verify, package, and publish crates straight to the Fero Registry.",
    zh: "自动校验、打包并发布库到 Fero 官方包仓库。",
  },
  {
    cmd: "fero targets",
    en: "List all 7 supported OS/architecture & WebAssembly compilation targets.",
    zh: "查看全部 7 个内置支持的操作系统、架构与 WebAssembly 编译目标。",
  },
];

export const FORGE_SOURCE_EXCERPT = `//! forge-wasm/src/lib.fr — Compiled with: fero build --target js-wasm32 -s (0.20s)
use std::js::wasm_export;

#[derive(Clone)]
#[wasm_export]
pub struct ForgeSim {
    width: f64,
    height: f64,
    time: f64,
    energy: f64,
    rng: Rng,
    particles: Vec<Particle>,
    frame_buf: Vec<u8>,
}

#[wasm_export]
impl ForgeSim {
    #[js(constructor)]
    pub fn new(width: f64, height: f64, count: i32) -> ForgeSim { ... }

    /// Strikes the anvil at (x, y), blasting nearby iron into glowing molten sparks.
    pub fn strike(&mut self, x: f64, y: f64) {
        for p in self.particles.iter_mut() {
            let dx = p.x - x;
            let dy = p.y - y;
            let dist2 = dx * dx + dy * dy + 160.0;
            let impulse = (52000.0 / dist2).min(920.0);
            p.vx += (dx / dist2.sqrt()) * impulse;
            p.vy += (dy / dist2.sqrt()) * impulse;
            p.temp = (p.temp + (1.15 - dist2.sqrt() / 340.0).max(0.0)).min(1.0);
        }
    }

    /// Advances physics & packs [x, y, px, py, temp, size] f32s into a Uint8Array.
    pub fn step(&mut self, dt: f64, mx: f64, my: f64, active: bool, mode: i32) -> Vec<u8> {
        // Pure Fero linear-memory physics — zero GC, deterministic Drop
        ...
        self.frame_buf.clone()
    }
}`;

export const IMUI_SOURCE_EXCERPT = `//! imui-wasm/src/lib.fr — Live in-browser imui + StylePainter (0.28s build)
use canvas::{Canvas, Color, Paint, Path, Rect, SoftwareRenderer, StrokeStyle};
use imui::prelude::*;

struct FeroForgePainter {
    rim_glow: bool,
    is_light: bool,
}

impl StylePainter for FeroForgePainter {
    fn paint_panel(&self, canvas: &mut Canvas, rect: Rect, theme: &Theme, title: Option<&str>) {
        let p = &theme.palette;
        let r = theme.metrics.panel_radius;
        canvas.fill_round_rect(
            rect, r,
            Paint::linear_gradient(rect.x, rect.y, rect.right(), rect.bottom(),
                p.bg_panel_top, p.bg_panel_bottom),
        );
        // Molten amber specular top rim matching fero-lang.github.io
        if self.rim_glow {
            canvas.save();
            canvas.clip_rect(Rect::new(rect.x, rect.y, rect.width, 2.5));
            canvas.fill_round_rect(rect, r,
                Paint::linear_gradient(rect.x, rect.y, rect.right(), rect.y,
                    p.accent_active, Color::hex(0xFDE68A)));
            canvas.restore();
        }
        canvas.stroke_round_rect(rect, r, Paint::Solid(p.border), 1.0);
        // ... titlebar molten pip, corner brackets, buttons, sliders, tabs
    }
}

// Swap StylePainter + Theme live without changing a single line of widget code:
ctx.set_theme(forged_iron_theme());
ctx.set_painter(FeroForgePainter { rim_glow: true, is_light: false });
let canvas = ctx.run_with_fonts(w, h, dt, renderer.fonts(), |ui| {
    ui.panel("forge_ctrl", rect, Some("FORGE CONTROL · StylePainter"), |ui| {
        ui.tabs("style_tabs", &["Forged Iron", "Titanium Light", "Minimal"], &mut style_tab);
        ui.slider("Furnace Temp (C)", &mut temp, 600.0, 1600.0);
        ui.text_input("ingot_tag", "Enter alloy tag...", &mut tag);
        if ui.primary_button("Forge Ingot").clicked { /* quench! */ }
    });
});`;

export const PHYSICS3D_SOURCE_EXCERPT = `//! physics3d-wasm/src/lib.fr — Pure-Fero 3D Physics + GPU Arena (0.21s build)
use gpu::{Device, Queue, RenderPassDescriptor, TextureFormat};
use math::{Mat4, Quat, Vec3};
use physics::{JointMotor, Material, d3::{Collider, Joint, RigidBody, Shape, World}};

// 1. Build a 3D physics world with BVH broadphase, GJK/EPA & motorized revolute joints:
let mut world = World::with_gravity(Vec3::new(0.0, -11.5, 0.0));
let pillar = world.add_body(RigidBody::static_body().with_position(Vec3::new(0.0, 1.05, 0.0)));
let hammer = world.add_body(
    RigidBody::dynamic()
        .with_position(Vec3::new(0.0, 1.15, 0.0))
        .with_gravity_scale(0.0),
);
world.add_collider(hammer, Collider::new(Shape::cuboid(3.8, 0.34, 0.36).unwrap()))?;
world.add_joint(
    Joint::revolute(pillar, hammer, Vec3::new(0.0, 0.1, 0.0), Vec3::ZERO, Vec3::Y, Vec3::Y)
        .with_motor(JointMotor::new(2.55, 220.0)),
)?;

// 2. Step 3D rigid bodies with 2 substeps & stream transforms to GPU instanced buffer:
world.step(dt * 0.5);
world.step(dt * 0.5);
for body in bodies.iter() {
    let b = world.body(body.handle).unwrap();
    let (pos, rot) = (b.position(), b.rotation()); // Vec3 + Quat -> 64-byte GPU instance
    pack_instance(&mut inst_bytes, pos, rot, body.half_extents, body.color);
}
queue.write_buffer(&inst_buf, 0, &inst_bytes)?;

// 3. Draw all 3D ingots & spheres in 2 instanced WebGPU / WebGL2 draw calls with depth buffer:
rpass.set_pipeline(&pbr_pipeline);
rpass.draw_indexed(cube_indices, box_count, 0, 0, 0);
rpass.draw_indexed(sphere_indices, sphere_count, 0, 0, box_count);`;

// Curated showcase of the 62 official pure-Fero crates (fero-crates)
export const ECOSYSTEM_CRATES = [
  // Graphics & GUI
  {
    name: "imui",
    ver: "0.3.1",
    cat: "graphics",
    tag: "GUI",
    featured: true,
    en: "Immediate-mode UI with CSS Flexbox/Grid layouts, cross-frame memory, and pluggable StylePainter.",
    zh: "即时模式 GUI 框架：内置 CSS Flexbox/Grid 布局、跨帧状态与可插拔 StylePainter 皮肤。",
  },
  {
    name: "gpu",
    ver: "0.3.9",
    cat: "graphics",
    tag: "Metal · DX12 · Vulkan · WebGPU · WebGL2",
    featured: true,
    en: "Safe cross-platform GPU compute & rendering abstraction with WGSL 1.0 across 5 backends.",
    zh: "跨平台安全 GPU 计算与渲染库，一套 WGSL 1.0 直通 Metal、DX12、Vulkan、WebGPU 与 WebGL2。",
  },
  {
    name: "canvas",
    ver: "0.2.2",
    cat: "graphics",
    tag: "2D Vector · Charts",
    featured: true,
    en: "2D vector graphics, SDF shapes, gradients, charts, and both GPU & pure-CPU SoftwareRenderer.",
    zh: "类 HTML5 Canvas 2D 矢量绘图与图表库，同时提供 GPU 渲染与零依赖纯 CPU 软件光栅化。",
  },
  {
    name: "font",
    ver: "0.3.0",
    cat: "graphics",
    tag: "TrueType · SDF",
    en: "Pure-Fero TrueType/OpenType/TTC parser, analytic AA & SDF glyph rasterizer, and text layout.",
    zh: "纯 Fero 实现的 TrueType/OpenType/TTC 字体解析、抗锯齿/SDF 字形光栅化与排版引擎。",
  },
  {
    name: "layout",
    ver: "0.2.0",
    cat: "graphics",
    tag: "Flexbox · Grid",
    en: "Zero-dependency CSS Flexbox, Grid, and Block layout solver for immediate and retained GUIs.",
    zh: "零依赖 CSS Flexbox、Grid 与 Block 布局求解器，同时适用于即时与保留模式 UI。",
  },
  {
    name: "window",
    ver: "0.2.2",
    cat: "graphics",
    tag: "Native OS",
    en: "Native windowing, HiDPI scaling, IME input, clipboard, and raw graphics surface handles.",
    zh: "跨平台原生窗口创建、高分屏缩放、中文 IME 输入法与原生图形渲染句柄。",
  },
  {
    name: "image",
    ver: "0.3.0",
    cat: "graphics",
    tag: "9 Codecs",
    en: "Pure-Fero PNG, JPEG, WebP, OpenEXR, HDR, QOI, BMP, TGA, and PPM decoding/encoding & resizing.",
    zh: "纯 Fero 编解码 PNG、JPEG、WebP、OpenEXR、HDR、QOI、BMP、TGA 与 PPM 图像。",
  },
  {
    name: "tui",
    ver: "0.2.0",
    cat: "graphics",
    tag: "Terminal UI",
    en: "Double-buffered cell-grid terminal UI framework with Unicode width awareness and core widgets.",
    zh: "双缓冲终端网格 UI 框架，完整支持 Unicode 宽字符与核心交互组件。",
  },

  // Compiler & Runtime
  {
    name: "codegen",
    ver: "0.2.4",
    cat: "runtime",
    tag: "SSA · AOT · JIT",
    featured: true,
    en: "Zero-dependency SSA IR, optimizer, ARM64/AMD64/Wasm32 emitters, Mach-O/ELF/PE/Wasm linkers & JIT.",
    zh: "零依赖原生代码生成库：SSA IR、优化器、三架构发射器、内置链接器与跨平台 JIT 引擎。",
  },
  {
    name: "lua",
    ver: "0.3.1",
    cat: "runtime",
    tag: "Lua 5.4 + JIT",
    featured: true,
    en: "Pure-Fero sandboxed Lua 5.4 bytecode VM with optional native JIT compiler & generic host bindings.",
    zh: "纯 Fero 沙箱化 Lua 5.4 虚拟机，支持可选原生 JIT 加速、协程与泛型宿主绑定。",
  },
  {
    name: "i18n",
    ver: "0.2.0",
    cat: "runtime",
    tag: "Fluent · CLDR",
    en: "BCP 47 locale negotiation, CLDR plural/number/date formatting, and binary-compiled Fluent (FTL).",
    zh: "完整国际化库：BCP 47 语言协商、CLDR 复数与日期格式化、以及二进制编译 Fluent 引擎。",
  },
  {
    name: "cli",
    ver: "0.2.0",
    cat: "runtime",
    tag: "Args Parser",
    en: "Declarative and builder-style command-line argument, subcommand, and help generator.",
    zh: "声明式与构建器风格的命令行参数、子命令解析与自动帮助生成库。",
  },

  // Network & Crypto
  {
    name: "http",
    ver: "0.2.0",
    cat: "network",
    tag: "HTTP/1.1 · HTTP/2",
    featured: true,
    en: "Native async HTTP/1.1 and HTTP/2 client & server built on Fero's zero-overhead Future runtime.",
    zh: "基于 Fero 原生异步运行时打造的 HTTP/1.1 与 HTTP/2 客户端及服务端。",
  },
  {
    name: "tls",
    ver: "0.2.0",
    cat: "network",
    tag: "TLS 1.3",
    en: "Pure-Fero async TLS 1.3 client and server — zero OpenSSL or C library dependencies.",
    zh: "纯 Fero 异步 TLS 1.3 客户端与服务端实现，彻底摆脱 OpenSSL 与 C 依赖。",
  },
  {
    name: "crypto",
    ver: "0.2.0",
    cat: "network",
    tag: "AEAD · X25519 · Ed25519",
    en: "Pure-Fero SHA-2, HMAC, HKDF, AES-GCM, ChaCha20-Poly1305, X25519, Ed25519, P-256, RSA & X.509.",
    zh: "纯 Fero 密码学套件：SHA-2、AES-GCM、ChaCha20、X25519、Ed25519、P-256、RSA 与 X.509。",
  },
  {
    name: "websocket",
    ver: "0.2.0",
    cat: "network",
    tag: "RFC 6455",
    en: "Async RFC 6455 WebSocket client and server seamlessly running over TCP and TLS 1.3.",
    zh: "基于 TCP 与 TLS 1.3 的异步 RFC 6455 WebSocket 客户端与服务端。",
  },

  // Data & Text
  {
    name: "serde",
    ver: "0.1.6",
    cat: "data",
    tag: "Derive Macros",
    featured: true,
    en: "Generic serialization & deserialization framework with compile-time derive macros.",
    zh: "带编译期派生宏的通用序列化与反序列化框架，无缝对接 JSON/TOML/CSV/JSON5。",
  },
  {
    name: "regex",
    ver: "0.2.0",
    cat: "data",
    tag: "NFA · DFA",
    en: "Fast regular expression engine with capture groups, Unicode classes, and replacements.",
    zh: "高性能正则表达式引擎，支持捕获组、替换与高速日志扫描。",
  },
  {
    name: "markdown",
    ver: "0.3.0",
    cat: "data",
    tag: "CommonMark",
    en: "CommonMark-inspired Markdown to HTML renderer with tables and multi-language highlighting.",
    zh: "支持表格与多语言代码高亮的 CommonMark 风格 Markdown 转 HTML 渲染器。",
  },
  {
    name: "syntax",
    ver: "0.3.0",
    cat: "data",
    tag: "Highlighter · Outline",
    en: "Pure-Fero declarative syntax highlighting, language injection, bracket matching & symbol outline.",
    zh: "纯 Fero 声明式语法高亮、嵌套语言注入、括号匹配与符号大纲引擎。",
  },
  {
    name: "zip",
    ver: "0.3.0",
    cat: "data",
    tag: "Store · Deflate",
    en: "Deterministic pure-Fero ZIP archive reader and writer backed by pure-Fero DEFLATE.",
    zh: "基于纯 Fero DEFLATE 的确定性 ZIP 归档读取与打包库。",
  },
  {
    name: "json",
    ver: "0.1.7",
    cat: "data",
    tag: "DOM · Streaming",
    en: "Fast JSON parser, serializer, streaming reader/writer, and dynamic Value DOM.",
    zh: "高速 JSON 解析、序列化、流式读写与动态 Value DOM 操作库。",
  },

  // Game & Audio
  {
    name: "physics",
    ver: "0.1.0",
    cat: "game",
    tag: "2D/3D · BVH · GJK/EPA · Joints",
    featured: true,
    en: "Pure-Fero 2D & 3D rigid-body physics engine with BVH, GJK/EPA, PGS solver, joints, CCD & raycasts.",
    zh: "纯 Fero 2D/3D 刚体物理引擎：BVH 粗检、GJK/EPA 窄检、冲量求解器、关节马达、CCD 与射线查询。",
  },
  {
    name: "audio",
    ver: "0.1.1",
    cat: "game",
    tag: "Spatial · FLAC/WAV/QOA",
    featured: true,
    en: "Real-time audio playback, multi-bus mixing, spatial sound, synth, and WAV/QOA/FLAC codecs.",
    zh: "跨平台实时音频播放、多总线混音、3D 空间音效、合成器与纯 Fero WAV/QOA/FLAC 解码。",
  },
  {
    name: "math",
    ver: "0.2.1",
    cat: "game",
    tag: "Vec · Mat · Quat",
    en: "Zero-dependency 2D/3D linear algebra, quaternions, rays, and geometric primitives.",
    zh: "零依赖 2D/3D 线性代数、四元数、矩阵与几何碰撞基础库。",
  },
  {
    name: "pathfind",
    ver: "0.1.0",
    cat: "game",
    tag: "A* · JPS · FlowField",
    en: "Game grid navigation with A*, Jump Point Search, and incremental weighted flow fields.",
    zh: "面向游戏的网格寻路引擎：A*、跳点搜索（JPS）与增量加权流场。",
  },
  {
    name: "tilemap",
    ver: "0.1.0",
    cat: "game",
    tag: "Auto-Tile · GPU",
    en: "Layered tile maps with 16/47-tile auto-tiling, dirty chunk tracking, and GPU instancing.",
    zh: "多层瓦片地图引擎，支持 16/47 格自动拼接、脏块更新与 GPU 实例化渲染。",
  },
  {
    name: "noise",
    ver: "0.2.0",
    cat: "game",
    tag: "Simplex · Worley · FBM",
    en: "Pure-Fero 2D/3D Simplex, Perlin, Worley cellular, and seamless tileable FBM fractal noise.",
    zh: "纯 Fero 2D/3D Simplex、Perlin、Worley 与无缝平铺 FBM 分形噪声库。",
  },
  {
    name: "atlas",
    ver: "0.2.0",
    cat: "game",
    tag: "Texture Packer",
    en: "Zero-dependency 2D texture atlas packing with dynamic shelf & guillotine allocators.",
    zh: "零依赖 2D 纹理图集打包库，内置动态货架与断头台矩形分配器。",
  },
];

export const MORE_CRATES = [
  "adler32", "base64", "chrono", "compress", "crc32", "csv", "diff", "dirs",
  "fuzzy", "glob", "hex", "ignore", "jobserver", "json5", "log", "lru",
  "notify", "open", "pbar", "pem", "rand", "rope", "semver", "slotmap",
  "sysinfo", "tempfile", "term", "text", "tmpl", "toml", "unicode", "url", "which",
];
