// Bismillah
// frame.rs · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

// The buttons of the window are the page's own, at its left corner on every system (close, minimize, maximize): Windows and
// Linux have no title bar (main() turns the decorations off), macOS hides its three buttons. The page asks for their work
// and for a drag of the window by events, as it keeps only core:default. (from Ozden Files)
#[cfg(windows)]
use crate::kept::theme_of;
use crate::kept::Kept;
use tauri::{window::Color, AppHandle, Listener, Manager, Theme};

pub const MAIN: &str = "main";

/// WebKit stops the frames of a window that another one covers, and the steps that wait for a drawing would wait for
/// good. Only in the check.
#[cfg(all(target_os = "macos", feature = "window-check"))]
pub fn draw_while_covered(view: *mut std::ffi::c_void) {
    use objc2::{msg_send, runtime::AnyObject, sel};
    // SAFETY: view is the WKWebView of the window, alive, on the main thread (with_webview runs there); the call is
    // made only when this WebKit has it.
    unsafe {
        let view = &*view.cast::<AnyObject>();
        let detection = sel!(_setWindowOcclusionDetectionEnabled:);
        let known: bool = msg_send![view, respondsToSelector: detection];
        if known {
            let _: () = msg_send![view, _setWindowOcclusionDetectionEnabled: false];
        }
    }
}

/// drag-title: a press on a free part of a title bar moves the window. window-control: close, minimize, maximize (or
/// restore). ground: the color of a new theme, seen behind the page while the window grows. theme: its name, for the
/// page that asks what the system has (Windows).
pub fn listen(app: &AppHandle) {
    let handle = app.clone();
    app.listen("drag-title", move |_| {
        if let Some(window) = handle.get_webview_window(MAIN) {
            let _ = window.start_dragging();
        }
    });
    let handle = app.clone();
    app.listen("window-control", move |event| {
        let Some(window) = handle.get_webview_window(MAIN) else {
            return;
        };
        let _ = match event.payload().trim_matches('"') {
            "close" => window.close(),
            "minimize" => window.minimize(),
            "maximize" if window.is_maximized().unwrap_or(false) => window.unmaximize(),
            "maximize" => window.maximize(),
            _ => Ok(()),
        };
    });
    let handle = app.clone();
    app.listen("ground", move |event| {
        let color = color_of(event.payload().trim_matches('"'));
        if let (Some(window), Some(color)) = (handle.get_webview_window(MAIN), color) {
            let _ = window.set_background_color(Some(color));
        }
    });
    // WHY the name from the page: the file has the theme before this one for another half a second
    #[cfg(windows)]
    {
        let handle = app.clone();
        app.listen("theme", move |event| {
            if let Some(window) = handle.get_webview_window(MAIN) {
                let _ = window.set_theme(theme_of(event.payload().trim_matches('"')));
            }
        });
    }
}

/// The window comes forward: the app was started a second time, or About is chosen in the menu of macOS
#[cfg(any(target_os = "macos", not(feature = "window-check")))]
pub fn bring_forward(app: &AppHandle) {
    if let Some(window) = app.get_webview_window(MAIN) {
        let _ = window.show();
        let _ = window.unminimize();
        let _ = window.set_focus();
    }
}

fn color_of(text: &str) -> Option<Color> {
    let is_hex = |hex: &&str| hex.len() == 6 && hex.bytes().all(|digit| digit.is_ascii_hexdigit());
    let digits = text.strip_prefix('#').filter(is_hex)?;
    let [_, red, green, blue] = u32::from_str_radix(digits, 16).ok()?.to_be_bytes();
    Some(Color(red, green, blue, 255))
}

/// The color the window opens in, before the page can draw. WHY: a second may pass until then, and a window with no color
/// of its own is white meanwhile, in a dark theme too.
pub fn first_ground(kept: &Kept) -> Option<Color> {
    kept.theme().or_else(system_theme).map(ground_of)
}

// The grounds of minimal and minimalDark (LOOKS in ui/look.js)
fn ground_of(theme: Theme) -> Color {
    match theme {
        Theme::Dark => Color(0x1A, 0x1A, 0x19, 255),
        _ => Color(255, 255, 255, 255),
    }
}

// WHY not the theme() of the window: the window is on the screen before it can be asked
#[cfg(target_os = "macos")]
fn system_theme() -> Option<Theme> {
    use objc2_foundation::{ns_string, NSUserDefaults};
    let style =
        NSUserDefaults::standardUserDefaults().stringForKey(ns_string!("AppleInterfaceStyle"));
    let is_dark = style.is_some_and(|style| style.to_string() == "Dark");
    Some(if is_dark { Theme::Dark } else { Theme::Light })
}
#[cfg(windows)]
fn system_theme() -> Option<Theme> {
    use windows_sys::{
        w,
        Win32::System::Registry::{RegGetValueW, HKEY_CURRENT_USER, RRF_RT_REG_DWORD},
    };
    let (mut is_light, mut size) = (1u32, 4u32);
    // (no such value on a Windows older than the dark look: it stays light)
    unsafe {
        RegGetValueW(
            HKEY_CURRENT_USER,
            w!("Software\\Microsoft\\Windows\\CurrentVersion\\Themes\\Personalize"),
            w!("AppsUseLightTheme"),
            RRF_RT_REG_DWORD,
            std::ptr::null_mut(),
            (&raw mut is_light).cast(),
            &mut size,
        );
    }
    Some(if is_light == 0 {
        Theme::Dark
    } else {
        Theme::Light
    })
}
#[cfg(not(any(target_os = "macos", windows)))]
fn system_theme() -> Option<Theme> {
    None
}

#[cfg(target_os = "macos")]
const SYSTEM_BUTTONS: [objc2_app_kit::NSWindowButton; 3] = [
    objc2_app_kit::NSWindowButton::CloseButton,
    objc2_app_kit::NSWindowButton::MiniaturizeButton,
    objc2_app_kit::NSWindowButton::ZoomButton,
];

/// macOS: the three buttons of the system go. WHY again at each resize: AppKit may make them anew (a full screen).
#[cfg(target_os = "macos")]
pub fn hide_system_buttons(ns_window: tauri::Result<*mut std::ffi::c_void>) {
    let Ok(pointer) = ns_window else {
        return;
    };
    // SAFETY: the NSWindow of this window, alive with it; the events of a window come on the main thread
    let window: &objc2_app_kit::NSWindow = unsafe { &*pointer.cast() };
    for kind in SYSTEM_BUTTONS {
        if let Some(button) = window.standardWindowButton(kind) {
            button.setHidden(true);
        }
    }
}

#[cfg(all(target_os = "macos", feature = "window-check"))]
pub fn system_buttons_hidden(ns_window: tauri::Result<*mut std::ffi::c_void>) -> bool {
    let Ok(pointer) = ns_window else {
        return false;
    };
    // SAFETY: as in hide_system_buttons
    let window: &objc2_app_kit::NSWindow = unsafe { &*pointer.cast() };
    SYSTEM_BUTTONS.into_iter().all(|kind| {
        window
            .standardWindowButton(kind)
            .is_none_or(|button| button.isHidden())
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_ground_is_six_hex_digits() {
        assert_eq!(color_of("#1A1A19"), Some(ground_of(Theme::Dark)));
        for text in ["1A1A19", "#FFF", "#GG0000", "red", ""] {
            assert_eq!(color_of(text), None);
        }
    }
}
