// Bismillah
// snap.rs · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

// What is different in the snap of the Snap Store: where the work is kept, and how a second start finds the open window.
// WHY not tauri-plugin-single-instance there: it needs a D-Bus name of its own, which the store gives only after a review
// by people. Without any of the two, two windows would write over each other's code.
use std::{
    fs::{self, File, OpenOptions, TryLockError},
    io,
    path::{Path, PathBuf},
    time::Duration,
};

const NAME: &str = "ozden-learn";
const LOCK: &str = "open.lock";
const CALL: &str = "come-forward";
const LOOK_AGAIN: Duration = Duration::from_millis(400);

/// The folder of the snap that all its versions share; none outside of it. WHY the name: a program started from the
/// terminal of another snap has the variables of that one
pub fn folder() -> Option<PathBuf> {
    let is_here = cfg!(target_os = "linux") && std::env::var_os("SNAP_NAME")? == NAME;
    is_here
        .then(|| std::env::var_os("SNAP_USER_COMMON").map(PathBuf::from))
        .flatten()
}

/// The place of the only window: held as long as the file is. None: a window is open already, and was called forward
pub fn take_place(folder: &Path) -> io::Result<Option<File>> {
    fs::create_dir_all(folder)?;
    let lock = OpenOptions::new()
        .create(true)
        .truncate(false)
        .write(true)
        .open(folder.join(LOCK))?;
    match lock.try_lock() {
        Ok(()) => {
            is_called(folder);
            Ok(Some(lock))
        }
        Err(TryLockError::WouldBlock) => {
            fs::write(folder.join(CALL), "")?;
            Ok(None)
        }
        Err(TryLockError::Error(error)) => Err(error),
    }
}

/// Runs come_forward when a second start asks for it
pub fn listen(folder: PathBuf, come_forward: impl Fn() + Send + 'static) {
    std::thread::spawn(move || loop {
        std::thread::sleep(LOOK_AGAIN);
        if is_called(&folder) {
            come_forward();
        }
    });
}

/// Asks the desktop to show the file in its folder. WHY its portal: a snap may neither open a folder with xdg-open nor call
/// the file manager. WHY a thread: the blocking calls of zbus may not run in the threads of the commands
#[cfg(all(target_os = "linux", not(feature = "window-check")))]
pub fn show_in_folder(path: &Path) -> zbus::Result<()> {
    use std::collections::HashMap;
    use zbus::{blocking::Connection, zvariant};
    let file = File::open(path)?;
    let ask = move || {
        let options: HashMap<&str, zvariant::Value> = HashMap::new();
        Connection::session()?.call_method(
            Some("org.freedesktop.portal.Desktop"),
            "/org/freedesktop/portal/desktop",
            Some("org.freedesktop.portal.OpenURI"),
            "OpenDirectory",
            &("", zvariant::Fd::from(&file), options),
        )?;
        Ok(())
    };
    std::thread::spawn(ask)
        .join()
        .unwrap_or_else(|_| Err(zbus::Error::Failure("The desktop did not answer".into())))
}

fn is_called(folder: &Path) -> bool {
    fs::remove_file(folder.join(CALL)).is_ok()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_second_start_calls_the_open_window() {
        let folder = tempfile::tempdir().unwrap();
        let first = take_place(folder.path()).unwrap();
        assert!(first.is_some() && !is_called(folder.path()));
        assert!(take_place(folder.path()).unwrap().is_none());
        assert!(is_called(folder.path()) && !is_called(folder.path()));
        drop(first);
        assert!(take_place(folder.path()).unwrap().is_some());
    }
}
