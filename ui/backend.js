// Bismillah
// backend.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// What the window asks of the app (src-tauri). In a browser, where there is no app, browser-store.js keeps the progress and the
// pictures; the page of the learner is then written into its frame.
const APP_VERSION = "0.1.2";     // the one of Cargo.toml (a test of main.rs compares them): a browser has nobody to ask
const Backend = (function () {

    const native = window.__TAURI__;
    const BYTES_AT_ONCE = 8192;     // WHY: a function takes only so many values in one call
    const FRAME_FILES = navigator.platform.startsWith("Win") ? "http://page.localhost/" : "page://localhost/";
    const call = (name, args = {}) => native.core.invoke(name, args);

    // A picture of the person goes over as its bytes, and is a data address in the page
    const bytesOf = data => Array.from(atob(data.split(",")[1]), letter => letter.charCodeAt(0));
    const PICTURE_KINDS = { png: "image/png", jpg: "image/jpeg", gif: "image/gif", webp: "image/webp", svg: "image/svg+xml" };
    async function nativePicture(name) {
        const bytes = new Uint8Array(await call("read_picture", { name }));
        let letters = "";
        for (let i = 0; i < bytes.length; i += BYTES_AT_ONCE) letters += String.fromCharCode(...bytes.subarray(i, i + BYTES_AT_ONCE));
        return "data:" + PICTURE_KINDS[name.split(".").pop()] + ";base64," + btoa(letters);
    }

    return {
        isDesktop: !!native,
        // Close, minimize and maximize in the corner. In a browser the corner leads to the website
        hasWindowButtons: !!native,
        openWebsite: () => { location.href = new URL("../?lang=" + Progress.get("language"), location.href).href; },
        // Opens a page of the web beside the app: in the desktop app only the ones it knows (LINKS of main.rs)
        openLink: async url => native ? call("open_link", { url }) : window.open(url, "_blank", "noopener"),
        // The licenses of the parts of the desktop app, as one text
        licenses: () => call("licenses"),
        // Everything the app keeps, as one JSON text; null: nothing yet
        readProgress: () => native ? call("read_progress") : BrowserStore.read(),
        writeProgress: text => native ? call("write_progress", { text }) : BrowserStore.write(text),
        // Asks where to save a page. The answer: the name of the file, or null when the person gave it up
        savePage: (name, html) => native ? call("save_page", { name, html }) : Promise.resolve(BrowserStore.download(name, html, "text/html")),
        // The same for a file with all the work of the person
        saveWork: async (name, text) => native ? call("save_work", { name, text }) : BrowserStore.download(name, text, "application/json"),
        // run(): another tab of the browser goes on with the same work
        onOtherTab: run => { if (!native) BrowserStore.onOtherTab(run); },
        // Opens the folder of the page that was saved last
        showSavedPage: () => native ? call("show_saved_page") : Promise.resolve(),
        // The pictures the person has added: a name is "cat.png", data its data address (data:image/png;base64,...)
        pictureNames: () => native ? call("picture_names") : BrowserStore.pictureNames(),
        readPicture: name => native ? nativePicture(name) : Promise.resolve(BrowserStore.picture(name)),
        writePicture: async (name, data) => native ? call("write_picture", { name, bytes: bytesOf(data) }) : BrowserStore.writePicture(name, data),
        removePicture: async name => native ? call("remove_picture", { name }) : BrowserStore.removePicture(name),
        // For the frame of the learner
        pictureAddress: name => native ? FRAME_FILES + "pictures/" + name : BrowserStore.picture(name),
        // Where the frame of the learner gets its page and its files: an address of its own, with rules of its own
        frame: native ? {
            openPage: html => call("open_page", { html }),
            filesAt: FRAME_FILES,
        } : {},
        // The buttons of the window in the page: "close", "minimize", "maximize" (again: restore)
        windowControl: action => native?.event.emit("window-control", action),
        dragTitle: () => native?.event.emit("drag-title"),
        isMaximized: () => native ? native.window.getCurrentWindow().isMaximized() : Promise.resolve(false),
        // The color of the theme, for the window behind the page
        ground: color => native?.event.emit("ground", color),
        // The chosen theme: with "system" the page is asked what the system has
        theme: name => native?.event.emit("theme", name),
        // For the menu of macOS: its language, and its Undo and Redo (run("undo") or run("redo"))
        language: name => native?.event.emit("language", name),
        onEditMenu: run => native?.event.listen("edit-menu", ({ payload }) => run(payload)),
        // About is chosen in the menu of macOS
        onShowAbout: run => native?.event.listen("show-about", () => run()),
        // The window closes: save() has a second
        onClose: save => native?.event.listen("save-now", async () => {
            await save();
            native.event.emit("saved-now");
        }),
    };

})();
