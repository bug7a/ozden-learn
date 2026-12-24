#!/bin/bash
# Bismillah
# winpc-check.sh · Ozden Learn v0.1
# Checks Ozden Learn on winpc (the Windows computer of the author, `ssh winpc`) in one command: it sends the build files
# of this checkout (committed or not) to %USERPROFILE%\claude\ozden-learn, runs the Rust tests and Clippy, and lets the
# window go through a whole project by itself in a real WebView2 window (checks/window-steps.js), through
# _ai-tools/winpc-window.sh of the OzdenUI repository around this project. The window writes only into a folder of its own.
#
#   tools/winpc-check.sh              tests, Clippy, the window check
#   tools/winpc-check.sh --no-window  without the window (nobody signed in at winpc, or no screen free)
#   tools/winpc-check.sh --no-build   only the window again, with the program built there last
#   tools/winpc-check.sh --install    the same, then the installer: it is made, installed for the user, the installed app
#                                     opens once with a folder of its own, then it is uninstalled again
#   tools/winpc-check.sh --installer <file>   only the installer, and this one (the -setup.exe of a draft release:
#                                     gh release download vX.Y.Z --pattern "*-setup.exe")
# The picture of the window goes to _screenshots/. The exit code is 0 only when every step passed.
#
# Started Date: December 2026
# Webpage: https://bug7a.github.io/
#
# Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
# Licensed under the Apache License, Version 2.0
# SPDX-License-Identifier: Apache-2.0

set -euo pipefail
cd "$(dirname "$0")/.."
WINDOW=1
BUILD=1
INSTALL=0
GIVEN=""
while [ $# -gt 0 ]; do
    option="$1"; shift
    case "$option" in
        --no-window) WINDOW=0 ;;
        --no-build) BUILD=0 ;;
        --install) INSTALL=1 ;;
        --installer) WINDOW=0; BUILD=0; INSTALL=1; GIVEN="${1:?--installer needs a file}"; shift ;;
        *) echo "unknown option: $option (see the top of $0)" >&2; exit 2 ;;
    esac
done
REMOTE='claude\ozden-learn'
OZDENUI="../.."
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

# The warnings of the SSH server of winpc about its key exchange, on every call
quiet() { grep -v -e "post-quantum" -e "store now, decrypt later" -e "openssh.com/pq" -e "may need to be upgraded" || true; }
# WHY LC_ALL=C: a letter in the code page of Windows is no UTF-8, and tr and grep of macOS stop at it
remote() { ssh -o BatchMode=yes -o ConnectTimeout=10 winpc "$1" 2>&1 | LC_ALL=C tr -d '\r' | LC_ALL=C quiet; }

if [ "$BUILD" = 1 ]; then
    echo "== build, tests and Clippy on winpc"
    git ls-files -z --cached --others --exclude-standard -- Cargo.lock Cargo.toml LICENSE NOTICE THIRD-PARTY-NOTICES.txt src-tauri ui checks/window-steps.js |
        COPYFILE_DISABLE=1 tar --null -T - -czf "$WORK/source.tgz"
    remote "New-Item -ItemType Directory -Force -Path \"\$env:USERPROFILE\\$REMOTE\" | Out-Null"
    scp -q "$WORK/source.tgz" tools/winpc-check.ps1 "winpc:$(echo "$REMOTE" | tr '\\' '/')/"
    remote "powershell -ExecutionPolicy Bypass -File \"\$env:USERPROFILE\\$REMOTE\\winpc-check.ps1\"" | tee "$WORK/build.txt"
    grep -q "window check build: ok" "$WORK/build.txt" || exit 1
fi

if [ "$WINDOW" = 1 ]; then
    echo "== window check (an Ozden Learn window on a free screen of winpc for half a minute)"
    HOME_THERE="$(remote 'Write-Output $env:USERPROFILE' | tail -1)"
    mkdir -p _screenshots
    status=0
    (cd "$OZDENUI" && _ai-tools/winpc-window.sh --title "Ozden Learn" --out "$OLDPWD/_screenshots/$(date +%Y-%m-%d-%H%M%S)-winpc-window.png" \
        --wait 6 --dir "$HOME_THERE\\$REMOTE\\src-tauri" --exe "$HOME_THERE\\$REMOTE\\target\\debug\\ozden-learn.exe" \
        --no-hide --exit-wait 100) > "$WORK/window.txt" 2>&1 || status=$?
    quiet < "$WORK/window.txt" | grep -E "^(screen |the window opens|moved|the keyboard)" || true
    quiet < "$WORK/window.txt" | sed -n '/what the program printed/,$p'
    if [ "$status" = 3 ]; then
        echo "no screen of winpc is free: run again later, or --no-window"
        exit 3
    fi
    grep -q "WINDOW CHECK: ALL PASS" "$WORK/window.txt" || { tail -20 "$WORK/window.txt"; exit 1; }
fi

if [ "$INSTALL" = 1 ]; then
    echo "== the installer on winpc"
    script() { remote "powershell -ExecutionPolicy Bypass -File \"\$env:USERPROFILE\\$REMOTE\\winpc-check.ps1\" $1"; }
    remote "Set-Location \"\$env:USERPROFILE\\$REMOTE\"; if (Test-Path given) { cmd /c rmdir /s /q given }"
    THERE="winpc:$(echo "$REMOTE" | tr '\\' '/')"
    scp -q tools/winpc-check.ps1 "$THERE/" 2> /dev/null
    if [ -n "$GIVEN" ]; then
        remote "New-Item -ItemType Directory \"\$env:USERPROFILE\\$REMOTE\\given\" | Out-Null"
        scp -q "$GIVEN" "$THERE/given/" 2> /dev/null
    fi
    script install | tee "$WORK/install.txt"
    grep -q "^installed: " "$WORK/install.txt" || exit 1
    FOLDER="$(sed -n 's/^folder: //p' "$WORK/install.txt")"
    PICTURE="$PWD/_screenshots/$(date +%Y-%m-%d-%H%M%S)-winpc-installed.png"
    mkdir -p _screenshots
    # WHY a folder of its own: the real one of the person at winpc is never opened
    (cd "$OZDENUI" && _ai-tools/winpc-window.sh --title "Ozden Learn" --out "$PICTURE" \
        --wait 5 --dir "$FOLDER" --exe "$FOLDER\\ozden-learn.exe" --env "OZDEN_LEARN_CONFIG_DIR=$(sed -n 's/^kept: //p' "$WORK/install.txt")" \
        --no-hide --exit-wait 1) > "$WORK/installed.txt" 2>&1 || true
    script uninstall | tee "$WORK/uninstall.txt"
    grep -q "^uninstalled" "$WORK/uninstall.txt" || exit 1
    # WHY the picture: it is taken only of a window that was found
    test -s "$PICTURE" && echo "picture: $PICTURE" || { tail -20 "$WORK/installed.txt"; echo "the installed app did not open"; exit 1; }
fi
echo "WINPC CHECK: ALL PASS"
