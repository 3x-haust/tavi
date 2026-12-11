#!/usr/bin/env bash
# Subsets Gowun Dodum (OFL) to the characters the page sets in it and writes public/fonts/.
set -euo pipefail
site="$(cd "$(dirname "$0")/.." && pwd)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
base="https://github.com/google/fonts/raw/main/ofl/gowundodum"
curl -fsSL -o "$work/GowunDodum-Regular.ttf" "$base/GowunDodum-Regular.ttf"
mkdir -p "$site/public/fonts"
curl -fsSL -o "$site/public/fonts/OFL.txt" "$base/OFL.txt"
cat "$site/src/Home.tsx" "$site/src/frames.json" "$site/project.json" > "$work/text.txt"
printf '%s' ' !"#$%&()*+,-./0123456789:;?@ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz「」·…→' >> "$work/text.txt"
uvx --from fonttools[woff] pyftsubset "$work/GowunDodum-Regular.ttf" \
  --text-file="$work/text.txt" --layout-features='*' --flavor=woff2 \
  --output-file="$site/public/fonts/gowun-dodum.woff2"
echo "wrote public/fonts/gowun-dodum.woff2 ($(wc -c < "$site/public/fonts/gowun-dodum.woff2") bytes)"
