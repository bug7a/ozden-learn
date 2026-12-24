# Bismillah
# winpc-check.ps1 · Ozden Learn v0.1
# Runs on winpc in %USERPROFILE%\claude\ozden-learn, sent there by tools/winpc-check.sh with source.tgz: unpacks, runs the
# Rust tests and Clippy, builds the window check.
# "install": makes the NSIS installer and installs it for the user, silently. "uninstall": takes it out again.
#
# Started Date: December 2026
# Webpage: https://bug7a.github.io/
#
# Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
# Licensed under the Apache License, Version 2.0
# SPDX-License-Identifier: Apache-2.0

param([string]$Mode = "check")

$ErrorActionPreference = "Continue"
Set-Location "$env:USERPROFILE\claude\ozden-learn"

function Step($log, $failure) {
    if ($LASTEXITCODE) {
        Get-Content $log -Tail 30
        $failure
        exit 1
    }
}

function Entry {
    Get-ChildItem HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall | Get-ItemProperty |
        Where-Object { $_.DisplayName -eq "Ozden Learn" }
}

if ($Mode -eq "install") {
    # WHY: an app the person at winpc has installed is not changed and not taken out by a check
    if (Entry) { "OZDEN LEARN IS INSTALLED ON WINPC ALREADY: the check of the installer would change it"; exit 1 }
    if (Test-Path given) { $setup = Get-ChildItem given\*-setup.exe | Select-Object -First 1 } else {
        Push-Location src-tauri
        cargo tauri build --bundles nsis -- --locked *> ..\installer-build.log
        Step ..\installer-build.log "INSTALLER BUILD FAILED"
        Pop-Location
        $setup = Get-ChildItem target\release\bundle\nsis\*-setup.exe | Sort-Object LastWriteTime | Select-Object -Last 1
    }
    $run = Start-Process -FilePath $setup.FullName -ArgumentList "/S" -Wait -PassThru
    if ($run.ExitCode) { "INSTALL FAILED: exit code " + $run.ExitCode; exit 1 }
    $entry = Entry
    if (!$entry) { "NOT IN THE LIST OF THE APPS"; exit 1 }
    $folder = $entry.InstallLocation.Trim('"')
    foreach ($file in "ozden-learn.exe", "LICENSE.txt", "NOTICE.txt", "THIRD-PARTY-NOTICES.txt") {
        if (!(Test-Path -LiteralPath "$folder\$file")) { "NOT INSTALLED: $file"; exit 1 }
    }
    $kept = "$env:USERPROFILE\claude\ozden-learn\kept"
    if (Test-Path -LiteralPath $kept) { cmd /c rmdir /s /q $kept }
    New-Item -ItemType Directory $kept | Out-Null
    "installed: " + $setup.Name + " (" + [math]::Round($setup.Length / 1MB, 1) + " MB) -> " + $entry.DisplayVersion + ", " + $entry.Publisher
    "folder: $folder"
    "kept: $kept"
    exit 0
}

if ($Mode -eq "uninstall") {
    $entry = Entry
    $folder = $entry.InstallLocation.Trim('"')
    $run = Start-Process -FilePath "$folder\uninstall.exe" -ArgumentList "/S", "_?=$folder" -Wait -PassThru
    if ($run.ExitCode -or (Entry)) { "UNINSTALL FAILED: exit code " + $run.ExitCode; exit 1 }
    # WHY: with _? the uninstaller waits, and can not delete itself
    Remove-Item -LiteralPath "$folder\uninstall.exe" -ErrorAction SilentlyContinue
    if ((Test-Path -LiteralPath $folder) -and !(Get-ChildItem -LiteralPath $folder)) { Remove-Item -LiteralPath $folder }
    "uninstalled, left in the folder: " + $(if (Test-Path -LiteralPath $folder) { (Get-ChildItem -LiteralPath $folder).Count } else { 0 })
    exit 0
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
