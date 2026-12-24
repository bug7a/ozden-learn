#!/bin/bash
# Bismillah
# make-icons.sh · Ozden Learn v0.1
# Makes every icon of the app from its drawing, src-tauri/icon.svg. Run it after a change of it, from anywhere.
# icon.icns keeps the room macOS wants around the square; every other file (icon.ico of Windows, the PNG files of Linux)
# is the same drawing with the square from edge to edge.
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
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

# WHY: Windows and Linux draw an icon as large as its picture; with the room of the macOS grid (100 of 1024 at each
# side) it was a fifth smaller than the ones beside it. The view box is the square of the drawing.
MAC_GRID='viewBox="0 0 1024 1024"'
SQUARE_ONLY='viewBox="100 100 824 824"'
grep -q "$MAC_GRID" src-tauri/icon.svg && grep -q '<rect x="100" y="100" width="824" height="824"' src-tauri/icon.svg ||
    { echo "the square of src-tauri/icon.svg has moved: change SQUARE_ONLY in $0" >&2; exit 1; }
sed "s/$MAC_GRID/$SQUARE_ONLY/" src-tauri/icon.svg > "$WORK/full.svg"

cargo tauri icon src-tauri/icon.svg -o "$WORK/mac" > /dev/null 2>&1
cargo tauri icon "$WORK/full.svg" -o "$WORK/full" > /dev/null 2>&1
mkdir -p src-tauri/icons
for name in 32x32.png 128x128.png 128x128@2x.png icon.ico; do cp "$WORK/full/$name" src-tauri/icons/; done
cp "$WORK/mac/icon.icns" src-tauri/icons/
echo "Icons made: $(ls src-tauri/icons | tr '\n' ' ')"
