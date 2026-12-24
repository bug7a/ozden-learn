// Bismillah
// main.rs · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod frame;
mod kept;
#[cfg(target_os = "macos")]
mod menu;
mod page;

use kept::Kept;
use std::{
    path::PathBuf,
    sync::{
        atomic::{AtomicBool, Ordering},
        Mutex,
    },
    time::Duration,
};
use tauri::{AppHandle, Emitter, Listener, Manager, State};

type Reply<T> = Result<T, String>;

// The page is asked for its last letters before the window closes; a page that does not answer does not hold it
const LAST_SAVE: Duration = Duration::from_millis(1200);

#[tauri::command(async)]
fn read_progress(kept: State<Kept>) -> Reply<Option<String>> {
    kept.read().map_err(|error| error.to_string())
}

#[tauri::command(async)]
fn write_progress(kept: State<Kept>, text: String) -> Reply<()> {
    kept.write(&text).map_err(|error| error.to_string())
}

/// Gives the page of the learner an address (page.rs)
#[tauri::command]
fn open_page(pages: State<Mutex<page::Pages>>, html: String) -> String {
    page::open(&pages, html)
}

/// Asks where, then writes the finished project there. The answer is the name of the file, none when it was given up.
#[tauri::command(async)]
fn save_page(app: AppHandle, name: String, html: String) -> Reply<Option<String>> {
    let Some(path) = place_of(&app, &name)? else {
        return Ok(None);
    };
    std::fs::write(&path, html).map_err(|error| error.to_string())?;
    Ok(path
        .file_name()
        .map(|name| name.to_string_lossy().into_owned()))
}

#[cfg(not(feature = "window-check"))]
fn place_of(app: &AppHandle, name: &str) -> Reply<Option<PathBuf>> {
    use tauri_plugin_dialog::DialogExt;
    let mut dialog = app
        .dialog()
        .file()
        .add_filter("HTML", &["htm", "html"])
        .set_file_name(name);
    if let Some(window) = app.get_webview_window(frame::MAIN) {
        dialog = dialog.set_parent(&window);
    }
    match dialog.blocking_save_file() {
        Some(path) => path
            .into_path()
            .map(Some)
            .map_err(|error| error.to_string()),
        None => Ok(None),
    }
}

// The check opens no dialog and writes only into its own folder
#[cfg(feature = "window-check")]
fn place_of(app: &AppHandle, name: &str) -> Reply<Option<PathBuf>> {
    Ok(Some(app.state::<Kept>().folder().join(name)))
}

#[cfg(not(feature = "window-check"))]
fn folder() -> Option<PathBuf> {
    std::env::var_os("OZDEN_LEARN_CONFIG_DIR")
        .map(PathBuf::from)
        .or_else(|| Some(dirs::config_dir()?.join("io.github.bug7a.ozden-learn")))
}

// WHY never the folder of the person: the check goes through a whole project and writes at each step
#[cfg(feature = "window-check")]
fn folder() -> Option<PathBuf> {
    let folder = tempfile::Builder::new()
        .prefix("ozden-learn-check-")
        .tempdir()
        .ok()?
        .keep();
    std::fs::write(
        folder.join("progress.json"),
        r#"{"language":"tr","theme":"minimal"}"#,
    )
    .ok()?;
    Some(folder)
}

#[derive(Default)]
struct Closing(AtomicBool);

/// The window closes after its page has saved: it is asked once, with the event save-now, and answers with saved-now
fn save_then_exit(app: &AppHandle) {
    if app.state::<Closing>().0.swap(true, Ordering::SeqCst) {
        return;
    }
    let handle = app.clone();
    app.once("saved-now", move |_| handle.exit(0));
    let _ = app.emit("save-now", ());
    let handle = app.clone();
    std::thread::spawn(move || {
        std::thread::sleep(LAST_SAVE);
        handle.exit(0);
    });
}

fn main() {
    let mut context = tauri::generate_context!();
    let kept = Kept::new(folder().expect("The folder of the settings is not known"));
    let ground = frame::first_ground(&kept);
    for window in &mut context.config_mut().app.windows {
        // WHY: F5, Ctrl+F and F1 of the browser are not for this window
        window.browser_accelerator_keys = false;
        window.background_color = ground;
        #[cfg(windows)]
        {
            window.theme = kept.theme();
        }
        #[cfg(not(target_os = "macos"))]
        {
            window.decorations = false;
        }
        #[cfg(feature = "window-check")]
        if let Some([left, top, width, height]) = check::free_screen() {
            window.center = false;
            window.x = Some(left + (width - window.width) / 2.0);
            window.y = Some(top + (height - window.height) / 2.0);
            window.focus = std::env::var_os("WINPC_QUIET").is_none();
        }
    }
    #[cfg(target_os = "macos")]
    let language = kept.language().unwrap_or_else(system_language);
    let builder = tauri::Builder::default()
        .manage(kept)
        .manage(Closing::default())
        .manage(Mutex::new(page::Pages::default()));
    // WHY first: a second start gives way to the open window; two of them would write over each other's code
    #[cfg(not(feature = "window-check"))]
    let builder = builder.plugin(tauri_plugin_single_instance::init(|app, _, _| {
        frame::bring_forward(app)
    }));
    #[cfg(target_os = "macos")]
    let builder = builder
        .menu(move |app| menu::make(app, &language))
        .on_menu_event(menu::on_event);
    #[cfg(feature = "window-check")]
    let builder = builder.setup(check::listen).on_page_load(check::begin);
    let application = builder
        .plugin(tauri_plugin_dialog::init())
        .register_asynchronous_uri_scheme_protocol(page::SCHEME, |context, request, responder| {
            let app = context.app_handle().clone();
            tauri::async_runtime::spawn_blocking(move || {
                let assets = app.asset_resolver();
                let asset = |path: &str| {
                    assets
                        .get(path.to_owned())
                        .map(|asset| (asset.bytes, asset.mime_type))
                };
                responder.respond(page::answer(
                    &app.state::<Mutex<page::Pages>>(),
                    asset,
                    &request,
                ));
            });
        })
        .on_window_event(|window, event| {
            if let tauri::WindowEvent::CloseRequested { api, .. } = event {
                api.prevent_close();
                save_then_exit(window.app_handle());
            }
            #[cfg(target_os = "macos")]
            if let tauri::WindowEvent::Resized(_) = event {
                frame::hide_system_buttons(window.ns_window());
            }
        })
        .invoke_handler(tauri::generate_handler![
            read_progress,
            write_progress,
            open_page,
            save_page
        ])
        .build(context)
        .expect("Could not start Ozden Learn");
    application.run(|_app, _event| {
        if let tauri::RunEvent::Ready = _event {
            frame::listen(_app);
            #[cfg(target_os = "macos")]
            {
                let handle = _app.clone();
                _app.listen("language", move |event| {
                    let language = event.payload().trim_matches('"').to_owned();
                    let app = handle.clone();
                    let _ = handle.run_on_main_thread(move || {
                        if let Ok(menu) = menu::make(&app, &language) {
                            let _ = app.set_menu(menu);
                        }
                    });
                });
                if let Some(window) = _app.get_webview_window(frame::MAIN) {
                    frame::hide_system_buttons(window.ns_window());
                    #[cfg(feature = "window-check")]
                    let _ = window.with_webview(|view| frame::draw_while_covered(view.inner()));
                }
            }
        }
    });
}

#[cfg(target_os = "macos")]
fn system_language() -> String {
    use objc2_foundation::{ns_string, NSUserDefaults};
    let languages = NSUserDefaults::standardUserDefaults().stringForKey(ns_string!("AppleLocale"));
    languages.map_or_else(String::new, |name| {
        name.to_string().chars().take(2).collect()
    })
}

/// The window goes through checks/window-steps.js by itself and says how it went: cargo run --features window-check
#[cfg(feature = "window-check")]
mod check {
    use super::*;
    use std::{error::Error, sync::Arc, time::Instant};

    const LONGEST_STEP: Duration = Duration::from_secs(20);
    const LONGEST_RUN: Duration = Duration::from_secs(90);

    /// The screen of winpc nobody works at: left, top, width, height (_ai-tools/winpc-window.sh of OzdenUI)
    pub fn free_screen() -> Option<[f64; 4]> {
        let place = std::env::var("WINPC_SCREEN").ok()?;
        let numbers: Vec<f64> = place
            .split(',')
            .map(|part| part.trim().parse())
            .collect::<Result<_, _>>()
            .ok()?;
        numbers.try_into().ok()
    }

    pub fn listen(app: &mut tauri::App) -> Result<(), Box<dyn Error>> {
        let passed = Arc::new(Mutex::new(("the start".to_owned(), Instant::now())));
        let last = passed.clone();
        app.listen("check-line", move |event| {
            let line: String = serde_json::from_str(event.payload()).unwrap_or_default();
            println!("{line}");
            *last.lock().unwrap() = (line, Instant::now());
        });
        let handle = app.handle().clone();
        app.once("check-done", move |event| {
            let mut result: String = serde_json::from_str(event.payload()).unwrap_or_default();
            if let Some(fault) = frame_fault(&handle) {
                result = fault.into();
            }
            println!("WINDOW CHECK: {result}");
            let _ = std::fs::remove_dir_all(handle.state::<Kept>().folder());
            handle.exit(i32::from(result != "ALL PASS"));
        });
        std::thread::spawn(move || {
            let began = Instant::now();
            loop {
                std::thread::sleep(Duration::from_secs(1));
                let (step, at) = passed.lock().unwrap().clone();
                if at.elapsed() > LONGEST_STEP || began.elapsed() > LONGEST_RUN {
                    println!("WINDOW CHECK: timeout after \"{step}\"");
                    std::process::exit(1);
                }
            }
        });
        Ok(())
    }

    fn frame_fault(app: &AppHandle) -> Option<&'static str> {
        let window = app.get_webview_window(frame::MAIN)?;
        #[cfg(target_os = "macos")]
        return (!frame::system_buttons_hidden(window.ns_window()))
            .then_some("The buttons of macOS are shown");
        #[cfg(not(target_os = "macos"))]
        window
            .is_decorated()
            .unwrap_or(true)
            .then_some("The title bar of the system is shown")
    }

    pub fn begin(view: &tauri::Webview, payload: &tauri::webview::PageLoadPayload) {
        if payload.event() != tauri::webview::PageLoadEvent::Finished {
            return;
        }
        let steps = include_str!("../../checks/window-steps.js");
        let _ = view.eval(format!("{steps}\nWindowSteps.runInApp();"));
    }
}
