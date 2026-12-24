// Bismillah
// backend.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// What the window asks of the app (src-tauri). In a browser, where there is no app, the storage of the page keeps the
// progress; the page of the learner is then written into its frame.
const Backend = (function () {

    const native = window.__TAURI__;
    const KEPT = "ozden-learn";
    const call = (name, args = {}) => native.core.invoke(name, args);

    const inBrowser = {
        read: async () => localStorage.getItem(KEPT),
        write: async text => localStorage.setItem(KEPT, text),
        savePage: async (name, html) => {
            const link = document.createElement("a");
            link.href = URL.createObjectURL(new Blob([html], { type: "text/html" }));
            link.download = name;
            link.click();
            return name;
        },
    };

    return {
        isDesktop: !!native,
        // Everything the app keeps, as one JSON text; null: nothing yet
        readProgress: () => native ? call("read_progress") : inBrowser.read(),
        writeProgress: text => native ? call("write_progress", { text }) : inBrowser.write(text),
        // Asks where to save a page. The answer: the name of the file, or null when the person gave it up
        savePage: (name, html) => native ? call("save_page", { name, html }) : inBrowser.savePage(name, html),
        // Where the frame of the learner gets its page and its files: an address of its own, with rules of its own
        frame: native ? {
            openPage: html => call("open_page", { html }),
            filesAt: navigator.platform.startsWith("Win") ? "http://page.localhost/" : "page://localhost/",
        } : {},
        // The buttons of the window in the page: "close", "minimize", "maximize" (again: restore)
        windowControl: action => native?.event.emit("window-control", action),
        dragTitle: () => native?.event.emit("drag-title"),
        isMaximized: () => native ? native.window.getCurrentWindow().isMaximized() : Promise.resolve(false),
        // The color of the theme, for the window behind the page
        ground: color => native?.event.emit("ground", color),
        // For the menu of macOS: its language, and its Undo and Redo (run("undo") or run("redo"))
        language: name => native?.event.emit("language", name),
        onEditMenu: run => native?.event.listen("edit-menu", ({ payload }) => run(payload)),
        // The window closes: save() has a second
        onClose: save => native?.event.listen("save-now", async () => {
            await save();
            native.event.emit("saved-now");
        }),
    };

})();
