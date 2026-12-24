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

function openSettings(target) {
    app.menu?.remove();
    const choice = (name, value, text) => ({ text, checked: Progress.get(name) === value ? 1 : 0, onClick: () => {
        Progress.set({ [name]: value });
        // WHY later: the menu is still closing, and it belongs to the screen that goes
        setTimeout(draw);
    } });
    app.menu = ContextMenu({ styleName, ariaLabel: tx("Settings"), items: [
        choice("language", "tr", "Türkçe"), choice("language", "en", "English"), "-",
        choice("theme", "system", tx("As the system")), choice("theme", "minimal", tx("Light")), choice("theme", "minimalDark", tx("Dark")),
    ] });
    app.menu.openBelow(target);
}
