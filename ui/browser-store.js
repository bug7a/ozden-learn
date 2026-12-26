// Bismillah
// browser-store.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// Where the app keeps things when it runs in a browser: the progress in the storage of the page, the pictures in a database.
// WHY two places: a site has about 5 MB of storage. A few photos would fill it, and the code could not be kept any more.
const BrowserStore = (function () {

    const KEPT = "ozden-learn";
    const PICTURES = "pictures";
    const LARGEST = 8 * 1024 * 1024 * 4 / 3;    // letters: the 8 MB of the desktop app (pictures.rs), so a file with work fits there too
    const shown = new Map();        // the pictures by their names: a page that runs asks for them all at once
    let opening = null;

    function database() {
        opening ||= new Promise((done, fail) => {
            const asked = indexedDB.open(KEPT, 1);
            asked.onupgradeneeded = () => asked.result.createObjectStore(PICTURES);
            asked.onsuccess = () => done(asked.result);
            asked.onerror = () => {
                opening = null;     // WHY: the next call tries again
                fail(asked.error);
            };
        });
        return opening;
    }

    // make(store): what is asked of the pictures. The answer comes when it is written, not before
    async function ask(mode, make) {
        const work = (await database()).transaction(PICTURES, mode);
        return new Promise((done, fail) => {
            const asked = make(work.objectStore(PICTURES));
            work.oncomplete = () => done(asked.result);
            work.onabort = () => fail(work.error);
        });
    }

    async function pictureNames() {
        const [names, pictures] = await Promise.all([ask("readonly", store => store.getAllKeys()), ask("readonly", store => store.getAll())]);
        names.forEach((name, index) => shown.set(name, pictures[index]));
        return names;
    }

    async function writePicture(name, data) {
        if (data.length > LARGEST) throw new Error(tx("The picture is too large"));
        // WHY not put: it would take the place of a picture another tab has added under this name
        await ask("readwrite", store => store.add(data, name));
        shown.set(name, data);
    }

    async function removePicture(name) {
        await ask("readwrite", store => store.delete(name));
        shown.delete(name);
    }

    // Another tab of the app has written its progress: what this one holds is old
    function onOtherTab(run) {
        window.addEventListener("storage", event => { if (event.key === KEPT && event.newValue) run(); });
        // WHY: the way back of the browser can show this page as it was left, and it has heard of nothing since then
        window.addEventListener("pageshow", event => { if (event.persisted) location.reload(); });
    }

    // A text that is no longer JSON is kept beside, as in the desktop app: the next save does not replace what may still be mended
    async function read() {
        const text = localStorage.getItem(KEPT);
        if (text === null || isJson(text)) return text;
        localStorage.removeItem(KEPT);      // WHY first: there may be no room for it twice
        try {
            localStorage.setItem(KEPT + "-broken-" + Date.now(), text);
        } catch (error) {
            localStorage.setItem(KEPT, text);
            throw error;
        }
        return null;
    }

    function isJson(text) {
        try {
            JSON.parse(text);
            return true;
        } catch {
            return false;
        }
    }

    function download(name, text, type) {
        const link = document.createElement("a");
        link.href = URL.createObjectURL(new Blob([text], { type }));
        link.download = name;
        link.click();
        return name;
    }

    return {
        read,
        write: async text => localStorage.setItem(KEPT, text),
        pictureNames, writePicture, removePicture, picture: name => shown.get(name) || "",
        onOtherTab, download,
    };

})();
