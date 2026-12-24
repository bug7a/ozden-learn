// Bismillah
// pictures.rs · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

// The pictures a person has added for the own projects: files in a folder beside progress.json, all projects share them.
// ui/pictures.js makes the names and makes a large photo smaller.
use std::{fs, io, io::Write, path::PathBuf};

const FOLDER: &str = "pictures";
const LARGEST: usize = 8 * 1024 * 1024;
const LONGEST_NAME: usize = 80;
const KINDS: [(&str, &str); 5] = [
    ("png", "image/png"),
    ("jpg", "image/jpeg"),
    ("gif", "image/gif"),
    ("webp", "image/webp"),
    ("svg", "image/svg+xml"),
];

pub struct Pictures {
    folder: PathBuf,
}

impl Pictures {
    pub fn new(folder: PathBuf) -> Self {
        Self {
            folder: folder.join(FOLDER),
        }
    }

    pub fn names(&self) -> io::Result<Vec<String>> {
        let entries = match fs::read_dir(&self.folder) {
            Ok(entries) => entries,
            Err(error) if error.kind() == io::ErrorKind::NotFound => return Ok(Vec::new()),
            Err(error) => return Err(error),
        };
        let mut names: Vec<String> = entries
            .filter_map(|entry| entry.ok()?.file_name().into_string().ok())
            .filter(|name| kind_of(name).is_some())
            .collect();
        names.sort();
        Ok(names)
    }

    pub fn read(&self, name: &str) -> io::Result<Vec<u8>> {
        fs::read(self.place_of(name)?)
    }

    /// Its bytes and its type, for the page of the learner
    pub fn file(&self, name: &str) -> Option<(Vec<u8>, String)> {
        Some((self.read(name).ok()?, kind_of(name)?.to_owned()))
    }

    /// Whole or not at all, and never over another picture
    pub fn write(&self, name: &str, bytes: &[u8]) -> io::Result<()> {
        let place = self.place_of(name)?;
        if bytes.is_empty() || bytes.len() > LARGEST {
            return Err(io::Error::other("The picture is too large"));
        }
        fs::create_dir_all(&self.folder)?;
        let mut file = tempfile::NamedTempFile::new_in(&self.folder)?;
        file.write_all(bytes)?;
        file.as_file().sync_all()?;
        file.persist_noclobber(place)?;
        Ok(())
    }

    pub fn remove(&self, name: &str) -> io::Result<()> {
        fs::remove_file(self.place_of(name)?)
    }

    fn place_of(&self, name: &str) -> io::Result<PathBuf> {
        match kind_of(name) {
            Some(_) => Ok(self.folder.join(name)),
            None => Err(io::Error::other("Not a name of a picture")),
        }
    }
}

// "cat-2.png" -> "image/png"; none for every other name. WHY so narrow: the name comes from the window, and it must never
// lead out of the folder
fn kind_of(name: &str) -> Option<&'static str> {
    let (stem, ending) = name.split_once('.')?;
    let is_plain =
        |letter: u8| letter.is_ascii_lowercase() || letter.is_ascii_digit() || letter == b'-';
    if stem.is_empty() || name.len() > LONGEST_NAME || !stem.bytes().all(is_plain) {
        return None;
    }
    KINDS
        .iter()
        .find(|(known, _)| *known == ending)
        .map(|(_, kind)| *kind)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_picture_is_kept_listed_and_removed() {
        let folder = tempfile::tempdir().unwrap();
        let pictures = Pictures::new(folder.path().into());
        assert!(pictures.names().unwrap().is_empty());
        for name in ["dog.svg", "cat-2.png"] {
            pictures.write(name, name.as_bytes()).unwrap();
        }
        assert_eq!(pictures.names().unwrap(), ["cat-2.png", "dog.svg"]);
        assert_eq!(
            pictures.file("cat-2.png"),
            Some((b"cat-2.png".to_vec(), "image/png".to_owned()))
        );
        // Another one never takes its place
        assert!(pictures.write("cat-2.png", b"another").is_err());
        assert_eq!(pictures.read("cat-2.png").unwrap(), b"cat-2.png");
        pictures.remove("cat-2.png").unwrap();
        assert_eq!(pictures.names().unwrap(), ["dog.svg"]);
        assert!(pictures.file("cat-2.png").is_none());
    }

    #[test]
    fn no_name_leads_out_of_the_folder() {
        let folder = tempfile::tempdir().unwrap();
        let pictures = Pictures::new(folder.path().into());
        fs::write(folder.path().join("progress.json"), "{}").unwrap();
        for name in [
            "",
            ".png",
            "../progress.json",
            "..\\x.png",
            "/x.png",
            "a/b.png",
            "c:x.png",
            "x.png.exe",
            "x.htm",
            "X.png",
            "x",
            "x .png",
        ] {
            assert!(pictures.write(name, b"1").is_err(), "{name}");
            assert!(pictures.read(name).is_err(), "{name}");
            assert!(pictures.remove(name).is_err(), "{name}");
        }
        assert!(!folder.path().join(FOLDER).exists());
    }

    #[test]
    fn an_empty_or_a_too_large_picture_is_refused() {
        let folder = tempfile::tempdir().unwrap();
        let pictures = Pictures::new(folder.path().into());
        assert!(pictures.write("x.png", &[]).is_err());
        assert!(pictures.write("x.png", &vec![1; LARGEST + 1]).is_err());
    }
}
