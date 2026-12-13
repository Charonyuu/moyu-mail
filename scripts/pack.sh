#!/bin/bash
# 打包 Chrome 線上應用程式商店版：只包 src/（擴充本體）。
# 用法：bash scripts/pack.sh [輸出資料夾]   → 產生 moyu-mail-<版本>.zip，並留下解開的 store-build/ 給截圖用
set -euo pipefail
root=$(cd "$(dirname "$0")/.." && pwd)
out=${1:-$root/dist}
ver=$(python3 -c "import json;print(json.load(open('$root/src/manifest.json'))['version'])")
build=$out/store-build
rm -rf "$build" && mkdir -p "$build" && cp -R "$root/src/." "$build/"
find "$build" -name .DS_Store -delete
zip="$out/moyu-mail-$ver.zip"
rm -f "$zip" && (cd "$build" && zip -qr -X "$zip" .)
echo "$zip"
