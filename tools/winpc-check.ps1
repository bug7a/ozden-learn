# Bismillah
# winpc-check.ps1 · Ozden Learn v0.1
# Runs on winpc in %USERPROFILE%\claude\ozden-learn, sent there by tools/winpc-check.sh with source.tgz: unpacks, runs the
# Rust tests and Clippy, builds the window check.
#
# Started Date: December 2026
# Webpage: https://bug7a.github.io/
#
# Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
# Licensed under the Apache License, Version 2.0
# SPDX-License-Identifier: Apache-2.0

$ErrorActionPreference = "Continue"
Set-Location "$env:USERPROFILE\claude\ozden-learn"

function Step($log, $failure) {
    if ($LASTEXITCODE) {
        Get-Content $log -Tail 30
        $failure
        exit 1
    }
}

# WHY: a file deleted on the Mac must not stay here from an older round: it would go into the build
foreach ($folder in "src-tauri", "ui", "checks") {
    if (Test-Path -LiteralPath $folder) { cmd /c rmdir /s /q $folder }
}
tar -xzf source.tgz
if ($LASTEXITCODE) { "UNPACK FAILED"; exit 1 }
# WHY: the archive keeps the times of the Mac, and cargo could keep a newer artifact of an older build
$now = Get-Date
Get-ChildItem -Force | Where-Object { $_.Name -ne "target" } |
    ForEach-Object { if ($_.PSIsContainer) { Get-ChildItem $_.FullName -Recurse -File -Force } else { $_ } } |
    ForEach-Object { $_.LastWriteTime = $now }

cargo test --workspace --locked *> test.log
$code = $LASTEXITCODE
Select-String -Path test.log -Pattern "test result|FAILED|panicked" | ForEach-Object { "  " + $_.Line.Trim() }
if ($code) { Get-Content test.log -Tail 30; "TESTS FAILED"; exit 1 }
cargo clippy --workspace --all-targets --locked -- -D warnings *> clippy.log
Step clippy.log "CLIPPY FAILED"
cargo clippy --workspace --all-targets --locked --features window-check -- -D warnings *> clippy.log
Step clippy.log "CLIPPY OF THE WINDOW CHECK FAILED"
"  clippy: ok"
Push-Location src-tauri
cargo build --locked --features window-check *> ..\window-build.log
Step ..\window-build.log "WINDOW CHECK BUILD FAILED"
Pop-Location
"  window check build: ok"
exit 0
