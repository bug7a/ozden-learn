#!/bin/bash
# Bismillah
#
# make-msix-icons.sh - Ozden Learn
# The pictures of the MSIX package of the Microsoft Store (msix/Assets/), made from the drawing of the icon,
# src-tauri/icon.svg, with the Tauri CLI and ImageMagick. Run it again when the drawing changes.
#
#     tools/make-msix-icons.sh
#
# The sizes: the tile (Square150x150Logo), the icon of the Start menu, the taskbar and the list of apps
# (Square44x44Logo, by scale and by target size), the logo of the package (StoreLogo); 100 % and 200 % of each. The
# names with scale-* and targetsize-* are found by resources.pri, which tools/make-msix.ps1 makes.
#
# Started Date: December 2026
# Webpage: https://bug7a.github.io/
#
# Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
# Licensed under the Apache License, Version 2.0
# SPDX-License-Identifier: Apache-2.0

set -euo pipefail
cd "$(dirname "$0")/.."
command -v cargo > /dev/null || source "$HOME/.cargo/env"

OUT="msix/Assets"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

# WHY only the square for the small icons: Windows draws them without the room of the macOS icon grid (tools/make-icons.sh)
MAC_GRID='viewBox="0 0 1024 1024"'
SQUARE_ONLY='viewBox="100 100 824 824"'
grep -q "$MAC_GRID" src-tauri/icon.svg || { echo "The view box of src-tauri/icon.svg has changed: see $0" >&2; exit 1; }
sed "s/$MAC_GRID/$SQUARE_ONLY/" src-tauri/icon.svg > "$WORK/tight.svg"
cargo tauri icon src-tauri/icon.svg --png 512 -o "$WORK/full" > /dev/null 2>&1
cargo tauri icon "$WORK/tight.svg" --png 512 -o "$WORK/tight" > /dev/null 2>&1

rm -rf "$OUT"
mkdir -p "$OUT"
make_size() {
    magick "$WORK/$1/512x512.png" -filter Lanczos -resize "${2}x${2}" -strip "$OUT/$3"
}

make_size full 150 Square150x150Logo.scale-100.png
make_size full 300 Square150x150Logo.scale-200.png
make_size tight 44 Square44x44Logo.scale-100.png
make_size tight 88 Square44x44Logo.scale-200.png
for size in 16 24 32 48 256; do
    make_size tight "$size" "Square44x44Logo.targetsize-$size.png"
    cp "$OUT/Square44x44Logo.targetsize-$size.png" "$OUT/Square44x44Logo.targetsize-${size}_altform-unplated.png"
done
make_size tight 50 StoreLogo.scale-100.png
make_size tight 100 StoreLogo.scale-200.png

echo "The pictures of the MSIX package: $OUT ($(ls "$OUT" | wc -l | tr -d ' ') files)"
