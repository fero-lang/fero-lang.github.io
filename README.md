# Fero Official Website

Flagship website for the **Fero** programming language (`https://fero-lang.github.io/`).

- Zero frontend frameworks — pure HTML, CSS, and ES Modules.
- Bilingual (English / 中文) with Forged Iron Dark & Brushed Titanium Light themes.
- Embeds three live pure-Fero WebAssembly showcases compiled directly from Fero source at deploy time (no `.wasm` binaries committed to git):
  - `forge-wasm/` — Magnetic Iron & Molten Spark Physics (`wasm/fero_forge.wasm`)
  - `imui-wasm/` — Live `imui` + `canvas` + `window` GUI & Charts (`wasm/fero_imui.wasm`)
  - `physics3d-wasm/` — Live 3D Rigid-Body `physics` + `gpu` PBR Showcase (`wasm/fero_physics3d.wasm`)

## Local Preview

```sh
# 1. Build all Fero WebAssembly showcases into ./wasm/
bash scripts/build-wasm.sh

# 2. Serve locally
python3 -m http.server 8787
# Open http://127.0.0.1:8787/
```

## Deployment

Pushing to `main` runs `.github/workflows/deploy.yml`, which installs the latest `fero` toolchain, compiles all three Wasm crates from source, stages the static files + `wasm/` into `_site/`, and deploys to GitHub Pages.
