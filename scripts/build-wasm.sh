#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
FERO_BIN="${FERO:-fero}"

mkdir -p "$ROOT_DIR/wasm"

build_wasm_crate() {
  local crate_dir="$1"
  local out_name="$2"
  echo "==> Building ${crate_dir} -> wasm/${out_name}.wasm"
  (
    cd "$ROOT_DIR/$crate_dir"
    "$FERO_BIN" build --target js-wasm32 -s --check -D warnings -o "$ROOT_DIR/wasm/${out_name}.wasm"
  )
}

build_wasm_crate "forge-wasm" "fero_forge"
build_wasm_crate "imui-wasm" "fero_imui"
build_wasm_crate "physics3d-wasm" "fero_physics3d"

echo "==> Built WebAssembly artifacts:"
ls -lh "$ROOT_DIR/wasm/"*.wasm "$ROOT_DIR/wasm/"*.js
