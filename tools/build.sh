#!/usr/bin/env bash
# build.sh - export the Godot project (Linux / macOS / Git Bash).
#   ./tools/build.sh
#   ./tools/build.sh "Linux/X11" build/linux
set -euo pipefail

PRESET="${1:-Linux/X11}"
OUT_DIR="${2:-build/linux}"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

GODOT="${GODOT:-godot}"
if ! command -v "$GODOT" >/dev/null 2>&1; then
  echo "[ERROR] '$GODOT' not found. Install Godot or set GODOT=/path/to/godot" >&2
  exit 1
fi

echo "[1/4] engine: $GODOT"
"$GODOT" --version

if [ ! -f export_presets.cfg ]; then
  echo "[ERROR] export_presets.cfg not found." >&2
  echo "        In the editor: Project > Export > Add... > (platform), name it '$PRESET'." >&2
  exit 1
fi

mkdir -p "$OUT_DIR"
echo "[2/4] exporting to $OUT_DIR"
"$GODOT" --headless --path . --export-release "$PRESET" "$OUT_DIR/game"

echo "[3/4] output:"
ls -lh "$OUT_DIR"
echo "[4/4] done."
