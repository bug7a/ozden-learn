// Bismillah
// menu.rs · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

// The menu of macOS, in the language of the window. Windows and Linux have no menu of the app.
use crate::frame::{self, MAIN};
use tauri::{
    menu::{Menu, MenuEvent, MenuItem, PredefinedMenuItem, Submenu},
    AppHandle, Emitter, Manager,
};

const ABOUT: &str = "about";
const QUIT: &str = "quit";
const CLOSE: &str = "close";
const UNDO: &str = "undo";
const REDO: &str = "redo";

pub fn make(app: &AppHandle, language: &str) -> tauri::Result<Menu<tauri::Wry>> {
    let say = |english: &'static str, turkish: &'static str| match language {
        "tr" => turkish,
        _ => english,
    };
    // WHY an item of our own: one About, the card of the window (ui/about.js), not the panel of the system beside it
    let about = MenuItem::with_id(
        app,
        ABOUT,
        say("About Ozden Learn", "Ozden Learn Hakkında"),
        true,
        None::<&str>,
    )?;
    let line = || PredefinedMenuItem::separator(app);
    // WHY items of our own for Quit and Close: the ones of the system end the app before the last letters are saved
    let quit = MenuItem::with_id(
        app,
        QUIT,
        say("Quit Ozden Learn", "Ozden Learn'den Çık"),
        true,
        Some("CmdOrCtrl+Q"),
    )?;
    let close = MenuItem::with_id(
        app,
        CLOSE,
        say("Close Window", "Pencereyi Kapat"),
        true,
        Some("CmdOrCtrl+W"),
    )?;
    // WHY items of our own for these two: the editor keeps its undo itself (ui/code-column.js), the system knows none
    let undo = MenuItem::with_id(app, UNDO, say("Undo", "Geri Al"), true, Some("CmdOrCtrl+Z"))?;
    let redo = MenuItem::with_id(
        app,
        REDO,
        say("Redo", "Yinele"),
        true,
        Some("CmdOrCtrl+Shift+Z"),
    )?;
    let of_app = Submenu::with_items(
        app,
        "Ozden Learn",
        true,
        &[
            &about,
            &line()?,
            &PredefinedMenuItem::hide(app, Some(say("Hide Ozden Learn", "Ozden Learn'ü Gizle")))?,
            &PredefinedMenuItem::hide_others(app, Some(say("Hide Others", "Diğerlerini Gizle")))?,
            &PredefinedMenuItem::show_all(app, Some(say("Show All", "Tümünü Göster")))?,
            &line()?,
            &quit,
        ],
    )?;
    let edit = Submenu::with_items(
        app,
        say("Edit", "Düzen"),
        true,
        &[
            &undo,
            &redo,
            &line()?,
            &PredefinedMenuItem::cut(app, Some(say("Cut", "Kes")))?,
            &PredefinedMenuItem::copy(app, Some(say("Copy", "Kopyala")))?,
            &PredefinedMenuItem::paste(app, Some(say("Paste", "Yapıştır")))?,
            &PredefinedMenuItem::select_all(app, Some(say("Select All", "Tümünü Seç")))?,
        ],
    )?;
    let window = Submenu::with_items(
        app,
        say("Window", "Pencere"),
        true,
        &[
            &PredefinedMenuItem::minimize(app, Some(say("Minimize", "Küçült")))?,
            &PredefinedMenuItem::fullscreen(app, Some(say("Full Screen", "Tam Ekran")))?,
            &line()?,
            &close,
        ],
    )?;
    Menu::with_items(app, &[&of_app, &edit, &window])
}

pub fn on_event(app: &AppHandle, event: MenuEvent) {
    match event.id().as_ref() {
        ABOUT => {
            frame::bring_forward(app);
            let _ = app.emit_to(MAIN, "show-about", ());
        }
        name @ (UNDO | REDO) => {
            let _ = app.emit_to(MAIN, "edit-menu", name);
        }
        QUIT | CLOSE => {
            if let Some(window) = app.get_webview_window(MAIN) {
                let _ = window.close();
            }
        }
        _ => {}
    }
}
