// Bismillah
// build.rs · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

fn main() {
    // WHY: the window icon is read while compiling, but cargo does not watch that folder
    println!("cargo:rerun-if-changed=icons");
    tauri_build::build()
}
