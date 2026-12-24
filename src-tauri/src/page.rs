// Bismillah
// page.rs · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

// The page of the learner, on an address of its own (page://localhost/<number>): another origin than the app, no network,
// no command. ui/learner-page.js makes the page and its sandboxed frame. The files the page loads (the style, the fonts,
// the pictures of a lesson) come from the app too, and the pictures of the person.
use std::{
    collections::VecDeque,
    sync::{Arc, Mutex},
};
use tauri::http::{header, Request, Response, StatusCode};

pub const SCHEME: &str = "page";
#[cfg(windows)]
const ORIGIN: &str = "http://page.localhost";
#[cfg(not(windows))]
const ORIGIN: &str = "page://localhost";
// As the source of a rule. (WebKit matches an address of an own scheme by the scheme only)
#[cfg(windows)]
const SOURCE: &str = "http://page.localhost";
#[cfg(not(windows))]
const SOURCE: &str = "page:";

// The page that is seen, the one that comes and its hidden copy, with some room for a person who types fast
const KEPT: usize = 16;
// Only these folders of the app: the page has no business with the rest of the window
const SHARED: [&str; 3] = ["/basic/", "/lessons/", PICTURES];
// The pictures of the person (pictures.rs)
pub const PICTURES: &str = "/pictures/";

#[derive(Default)]
pub struct Pages {
    last: u64,
    pages: VecDeque<(u64, Arc<String>)>,
}

/// Keeps a page and gives its address
pub fn open(pages: &Mutex<Pages>, html: String) -> String {
    let mut pages = pages.lock().unwrap_or_else(|e| e.into_inner());
    pages.last += 1;
    let number = pages.last;
    pages.pages.push_back((number, Arc::new(html)));
    if pages.pages.len() > KEPT {
        pages.pages.pop_front();
    }
    format!("{ORIGIN}/{number}")
}

fn find(pages: &Mutex<Pages>, path: &str) -> Option<Arc<String>> {
    let number: u64 = path.strip_prefix('/')?.parse().ok()?;
    let pages = pages.lock().unwrap_or_else(|e| e.into_inner());
    let (_, html) = pages.pages.iter().find(|(key, _)| *key == number)?;
    Some(html.clone())
}

// What the code of the learner may do. WHY connect-src 'none' matters so much: a sandbox alone does not close the network,
// and on Windows Tauri gives its key for the commands to every frame. blob: the scripts the page makes itself
// (ui/learner-page.js); a worker would be such a script too, and the page needs none.
fn rules() -> String {
    format!(
        "default-src 'none'; script-src {SOURCE} blob: 'unsafe-inline' 'unsafe-eval'; style-src {SOURCE} 'unsafe-inline'; \
         img-src {SOURCE} data: blob:; font-src {SOURCE} data:; media-src data: blob:; connect-src 'none'; \
         worker-src 'none'; frame-src 'none'; object-src 'none'; form-action 'none'; base-uri {SOURCE}"
    )
}

/// asset: a file of the app or a picture of the person (its bytes and its type)
pub fn answer(
    pages: &Mutex<Pages>,
    asset: impl Fn(&str) -> Option<(Vec<u8>, String)>,
    request: &Request<Vec<u8>>,
) -> Response<Vec<u8>> {
    let path = request.uri().path();
    let page = find(pages, path).map(|html| {
        (
            html.as_bytes().to_vec(),
            "text/html; charset=utf-8".to_owned(),
        )
    });
    // WHY not text/html: Tauri gives the page of the window for a file that is not there
    let file = || {
        SHARED
            .iter()
            .any(|folder| path.starts_with(folder))
            .then(|| asset(path))
            .flatten()
            .filter(|(_, kind)| !kind.starts_with("text/html"))
    };
    let (status, (bytes, kind)) = match page.or_else(file) {
        Some(found) => (StatusCode::OK, found),
        None => (StatusCode::NOT_FOUND, (Vec::new(), "text/plain".to_owned())),
    };
    Response::builder()
        .status(status)
        .header(header::CONTENT_TYPE, kind)
        .header(header::CONTENT_SECURITY_POLICY, rules())
        .header(header::X_CONTENT_TYPE_OPTIONS, "nosniff")
        .header(header::REFERRER_POLICY, "no-referrer")
        .header(header::X_DNS_PREFETCH_CONTROL, "off")
        // WHY: the frame has no origin, and a font comes only with this
        .header(header::ACCESS_CONTROL_ALLOW_ORIGIN, "*")
        .body(bytes)
        .unwrap_or_default()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn ask(pages: &Mutex<Pages>, address: &str) -> Response<Vec<u8>> {
        let asset = |path: &str| {
            Some(match path {
                "/lessons/dice/images/dice1.png" | "/pictures/cat.png" => {
                    (b"a picture".to_vec(), "image/png".to_owned())
                }
                _ => (b"the window".to_vec(), "text/html".to_owned()),
            })
        };
        answer(pages, asset, &Request::get(address).body(vec![]).unwrap())
    }

    #[test]
    fn a_page_answers_under_its_number_only() {
        let pages = Mutex::new(Pages::default());
        let [first, second] = ["one", "two"].map(|text| open(&pages, text.into()));
        for (address, text) in [(&first, "one"), (&second, "two")] {
            let given = ask(&pages, address);
            assert_eq!(given.body(), text.as_bytes());
            let rules = given.headers()[header::CONTENT_SECURITY_POLICY]
                .to_str()
                .unwrap();
            assert!(rules.contains("connect-src 'none'"));
        }
        assert_eq!(
            ask(&pages, &format!("{ORIGIN}/3")).status(),
            StatusCode::NOT_FOUND
        );
        // The oldest one goes
        for _ in 0..KEPT {
            open(&pages, "more".into());
        }
        assert_eq!(ask(&pages, &first).status(), StatusCode::NOT_FOUND);
    }

    #[test]
    fn a_page_gets_the_files_of_its_lesson_and_no_other() {
        let pages = Mutex::new(Pages::default());
        let status = |path: &str| ask(&pages, &format!("{ORIGIN}{path}")).status();
        assert_eq!(status("/lessons/dice/images/dice1.png"), StatusCode::OK);
        assert_eq!(status("/pictures/cat.png"), StatusCode::OK);
        for path in [
            "/lessons/dice/images/dice9.png",
            "/app.js",
            "/",
            "/index.html",
        ] {
            assert_eq!(status(path), StatusCode::NOT_FOUND, "{path}");
        }
    }
}
