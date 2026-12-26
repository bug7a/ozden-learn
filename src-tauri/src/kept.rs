// Bismillah
// kept.rs · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

// What the app keeps: one file, progress.json, with the language, the theme and the code of each project. (The pictures of the
// person: pictures.rs)
use std::{
    fs, io,
    io::Write,
    path::{Path, PathBuf},
    sync::Mutex,
    time::{SystemTime, UNIX_EPOCH},
};
use tauri::Theme;

const NAME: &str = "progress.json";
// (the code of every project, many times over)
const LARGEST: usize = 8 * 1024 * 1024;

pub struct Kept {
    folder: PathBuf,
    // One write at a time
    writer: Mutex<()>,
}

impl Kept {
    pub fn new(folder: PathBuf) -> Self {
        Self {
            folder,
            writer: Mutex::default(),
        }
    }

    #[cfg(any(test, feature = "window-check"))]
    pub fn folder(&self) -> &Path {
        &self.folder
    }

    /// The kept text, or none before the first save. A file that is no longer JSON is put aside under another name, so
    /// the next save does not replace what may still be mended by hand.
    pub fn read(&self) -> io::Result<Option<String>> {
        let path = self.folder.join(NAME);
        let bytes = match fs::read(&path) {
            Ok(bytes) => bytes,
            Err(error) if error.kind() == io::ErrorKind::NotFound => return Ok(None),
            Err(error) => return Err(error),
        };
        match String::from_utf8(bytes) {
            Ok(text) if is_kept(&text) => Ok(Some(text)),
            _ => {
                let seconds = SystemTime::now()
                    .duration_since(UNIX_EPOCH)
                    .map_or(0, |time| time.as_secs());
                fs::rename(
                    &path,
                    self.folder.join(format!("progress-broken-{seconds}.json")),
                )?;
                Ok(None)
            }
        }
    }

    /// Whole or not at all: a new file takes the place of the old one
    pub fn write(&self, text: &str) -> io::Result<()> {
        if text.len() > LARGEST || !is_kept(text) {
            return Err(io::Error::other("Not a progress file"));
        }
        let _one = self.writer.lock().unwrap_or_else(|e| e.into_inner());
        fs::create_dir_all(&self.folder)?;
        let mut file = tempfile::NamedTempFile::new_in(&self.folder)?;
        file.write_all(text.as_bytes())?;
        file.as_file().sync_all()?;
        file.persist(self.folder.join(NAME))?;
        Ok(())
    }

    fn value(&self, key: &str) -> Option<String> {
        let text = fs::read_to_string(self.folder.join(NAME)).ok()?;
        let value: serde_json::Value = serde_json::from_str(&text).ok()?;
        value.get(key)?.as_str().map(str::to_owned)
    }

    /// The theme that was chosen; none: the one of the system
    pub fn theme(&self) -> Option<Theme> {
        theme_of(&self.value("theme")?)
    }

    #[cfg(target_os = "macos")]
    pub fn language(&self) -> Option<String> {
        self.value("language")
    }
}

/// A file the person saves (a page, all the work): when it can not be written, the one that was there comes back.
/// WHY not a new file that takes its place, as progress.json: the person has chosen this one file only. macOS asks before
/// the app makes another one in the same folder, and the permissions of the old one would be gone.
pub fn save(path: &Path, text: &str) -> io::Result<()> {
    save_with(path, |path| fs::write(path, text))
}

fn save_with(path: &Path, write: impl Fn(&Path) -> io::Result<()>) -> io::Result<()> {
    let before = match fs::read(path) {
        Ok(bytes) => Some(bytes),
        Err(error) if error.kind() == io::ErrorKind::NotFound => None,
        Err(error) => return Err(error),
    };
    write(path).inspect_err(|_| {
        let _ = match before {
            Some(bytes) => fs::write(path, bytes),
            None => fs::remove_file(path),
        };
    })
}

/// The name of a theme in ui/look.js; none: "system"
pub fn theme_of(name: &str) -> Option<Theme> {
    match name {
        "minimal" => Some(Theme::Light),
        "minimalDark" => Some(Theme::Dark),
        _ => None,
    }
}

fn is_kept(text: &str) -> bool {
    serde_json::from_str::<serde_json::Value>(text).is_ok_and(|value| value.is_object())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn what_is_written_is_read_again() {
        let folder = tempfile::tempdir().unwrap();
        let kept = Kept::new(folder.path().join("Ozden Learn"));
        assert_eq!(kept.read().unwrap(), None);
        for text in [
            r#"{"theme":"minimalDark"}"#,
            r#"{"theme":"ş","projects":{}}"#,
        ] {
            kept.write(text).unwrap();
            assert_eq!(kept.read().unwrap().as_deref(), Some(text));
        }
        assert!(kept.theme().is_none());
        // Nothing else stays in the folder
        assert_eq!(fs::read_dir(kept.folder()).unwrap().count(), 1);
    }

    #[test]
    fn a_text_that_is_not_ours_changes_nothing() {
        let folder = tempfile::tempdir().unwrap();
        let kept = Kept::new(folder.path().into());
        kept.write(r#"{"theme":"minimal"}"#).unwrap();
        for text in ["", "[]", "{", "null"] {
            assert!(kept.write(text).is_err());
        }
        assert_eq!(kept.theme(), Some(Theme::Light));
    }

    #[test]
    fn a_file_that_can_not_be_saved_leaves_the_old_one() {
        let folder = tempfile::tempdir().unwrap();
        let path = folder.path().join("work.json");
        // As a disk that is full
        let half = |path: &Path| {
            fs::write(path, "ha")?;
            Err(io::Error::other("full"))
        };
        assert!(save_with(&path, half).is_err());
        assert!(!path.exists());
        for text in ["the first, a longer one", "ş"] {
            save(&path, text).unwrap();
            assert_eq!(fs::read_to_string(&path).unwrap(), text);
        }
        assert!(save_with(&path, half).is_err());
        assert_eq!(fs::read_to_string(&path).unwrap(), "ş");
    }

    #[test]
    fn a_broken_file_is_put_aside() {
        let folder = tempfile::tempdir().unwrap();
        let kept = Kept::new(folder.path().into());
        let broken = r#"{"projects":{"dice":{"code":"let a"#;
        fs::write(folder.path().join(NAME), broken).unwrap();
        assert_eq!(kept.read().unwrap(), None);
        kept.write("{}").unwrap();
        let texts: Vec<String> = fs::read_dir(folder.path())
            .unwrap()
            .map(|entry| fs::read_to_string(entry.unwrap().path()).unwrap())
            .collect();
        assert!(texts.len() == 2 && texts.iter().any(|text| text == broken));
    }
}
