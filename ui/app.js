// Bismillah
// app.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// Which screen is open, and the settings.
const app = { root: null, menu: null };

const start = async function () {
    await Progress.open();
    systemIsDark.addEventListener("change", () => { if (Progress.get("theme") === "system") draw(); });
    draw();
    page.onResize(fitText);
    window.addEventListener("keydown", onSizeKey);
    Backend.onEditMenu(runEditMenu);
    app.isReady = true;
};

// The whole window again: another screen, another language or another theme
function draw() {
    app.root?.whenRemoved?.();
    app.root?.remove();
    Tooltip.closePopover();
    useLook();
    app.root = createIn(page, () => Box({ left: 0, top: 0, width: "100%", height: "100%", color: colors.ground }));
    createIn(app.root, () => {
        const key = Progress.get("openProject");
        if (!Progress.get("hasStarted")) drawFirstScreen(app.root);
        else if (Object.hasOwn(OzdenLessons, key) && app.isLessonOpen !== false) drawLessonScreen(app.root, key);
        else drawProjectsScreen(app.root);
    });
}

function openProject(key) {
    app.isLessonOpen = true;
    Progress.set({ openProject: key });
    draw();
}

function closeLesson() {
    app.isLessonOpen = false;
    draw();
}

// "undo" or "redo", from the menu of macOS. The other text fields (find and replace) have the undo of the browser
function runEditMenu(name) {
    const editor = app.root.lesson?.codeColumn.editor || app.root.firstEditor;
    const isInOtherField = document.activeElement?.tagName === "INPUT";
    if (editor && !isInOtherField) editor[name]();
    else document.execCommand(name);
}

// *** THE SIZE OF THE TEXTS
function setTextSize(value) {
    Progress.set({ textSize: value });
    fitText();
}

// The lesson goes on as it is, only its texts change; another screen is drawn again
function fitText() {
    if (textSizeNow() === textSize) return;
    if (!app.root.fitText) {
        draw();
        return;
    }
    textSize = textSizeNow();
    app.root.fitText();
}

// Ctrl (macOS: Cmd) with + and -: one size up or down, with 0: as the window
function onSizeKey(event) {
    if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
    const way = { "+": 1, "=": 1, "-": -1, "0": 0 }[event.key];
    if (way === undefined) return;
    event.preventDefault();
    const next = TEXT_SIZES[TEXT_SIZES.indexOf(textSize) + way] || textSize;
    setTextSize(way ? next.key : "window");
}

function openSettings(target) {
    app.menu?.remove();
    const choice = (name, value, text) => ({ text, checked: Progress.get(name) === value ? 1 : 0, onClick: () => {
        Progress.set({ [name]: value });
        // WHY later: the menu is still closing, and it belongs to the screen that goes
        setTimeout(draw);
    } });
    const sizeChoice = (value, text) => ({ text, checked: Progress.get("textSize") === value ? 1 : 0, onClick: () => setTimeout(() => setTextSize(value)) });
    app.menu = ContextMenu({ styleName, ariaLabel: tx("Settings"), items: [
        choice("language", "tr", "Türkçe"), choice("language", "en", "English"), "-",
        choice("theme", "system", tx("As the system")), choice("theme", "minimal", tx("Light")), choice("theme", "minimalDark", tx("Dark")), "-",
        sizeChoice("window", tx("Text as the window")), sizeChoice("normal", tx("Normal text")), sizeChoice("large", tx("Large text")), sizeChoice("larger", tx("Larger text")),
    ] });
    app.menu.openBelow(target);
}
