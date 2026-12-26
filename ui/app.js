// Bismillah
// app.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// Which screen is open, and the settings.
// projects: the projects screen: which list is open ("lessons" or "own") and which of the own projects is chosen in it
// isInOtherTab: the work goes on in another tab of the browser, this one only says so
// firstLine, newProject: what is written on the first screen and in the form of a new project. WHY here: the screen is drawn
// again with another size of the texts or another theme
const app = { root: null, menu: null, note: null, projects: { list: "lessons", own: "" }, isInOtherTab: false, firstLine: null, newProject: { name: "", start: "" } };
const LEAST_WIDTH = 900;        // px: a smaller screen (a tablet held upright) or window shows the page of this width, made smaller
const NOTE_TIME = 6000;         // ms

const start = async function () {
    await Progress.open();
    await Pictures.open();
    if (!Backend.isDesktop) startInBrowser();
    systemIsDark.addEventListener("change", () => { if (Progress.get("theme") === "system") draw(); });
    draw();
    page.onResize(fitText);
    window.addEventListener("keydown", onSizeKey);
    ["dragover", "drop"].forEach(type => window.addEventListener(type, keepWindow));
    Backend.onEditMenu(runEditMenu);
    Backend.onShowAbout(About.open);
    app.isReady = true;
};

// WHY: a file that is dropped beside its place (the tile of pieces-column.js), or a link, would open in the place of the app.
// A text field takes the address of a link as a text
function keepWindow(event) {
    const { hasFiles, hasLink } = whatIsDragged(event);
    const isInField = !!event.target.closest?.("input, textarea");
    if (hasFiles || hasLink && !isInField) event.preventDefault();
}

// WHY try: Firefox does not let the page look into every drag
function whatIsDragged(event) {
    try {
        const types = event.dataTransfer?.types || [];
        return { hasFiles: types.includes("Files"), hasLink: types.includes("text/uri-list") };
    } catch {
        return { hasFiles: false, hasLink: false };
    }
}

// *** IN A BROWSER
function startInBrowser() {
    if (screen.width < LEAST_WIDTH) document.querySelector('meta[name="viewport"]').content = "width=" + LEAST_WIDTH;
    fitNarrowWindow();
    page.onResize(fitNarrowWindow);
    readAddress();
    Backend.onOtherTab(() => {
        Progress.stop();
        app.isInOtherTab = true;
        draw();
    });
    // WHY: the hand of a person who writes knows these keys, and the browser would save the page of the app
    window.addEventListener("keydown", event => { if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") event.preventDefault(); });
}

// WHY: a window on one half of the screen has no room for three columns
function fitNarrowWindow() {
    const zoom = Math.min(1, document.documentElement.clientWidth / LEAST_WIDTH);
    if (zoom !== page.zoom) page.zoom = zoom;
}

// The website opens the app in the language it is read in, and at a project: ?lang=tr&project=dice
function readAddress() {
    const asked = new URLSearchParams(location.search);
    const [language, key] = [asked.get("lang"), asked.get("project")];
    // WHY not later: a person who has started has the language they have chosen in the app
    if (["en", "tr"].includes(language) && !Progress.get("hasStarted")) Progress.set({ language });
    if (Object.hasOwn(OzdenLessons, key)) Progress.set({ hasStarted: true, openProject: key });
    // WHY: the page that is opened again later goes on where it was left
    history.replaceState(null, "", location.pathname);
}

// WHY not both tabs: each would write its own old code over the new one of the other
function drawOtherTab() {
    drawMessage(tx("Ozden Learn goes on in another tab"), tx("What you wrote last is there. You can go on here too."), "Go on here");
}

// WHY said before anything is written: what is written now can not be kept, so the work that is there is not written over
function drawUnread() {
    drawMessage(tx("Your work could not be read"), tx("It is still there. Another program may be holding its file: wait a little and read it again."), "Read it again");
}

// In the place of the whole app; its button opens the app again
function drawMessage(title, text, buttonText) {
    dragsWindow(startBox({ left: 0, top: 0, width: "100%", height: HEAD_HEIGHT, color: "transparent" }));
    endBox();
    VGroup({ left: 0, top: HEAD_HEIGHT, width: "100%", height: "calc(100% - " + 2 * HEAD_HEIGHT + "px)", align: "center center", gap: 8 });
        word(title, { fontSize: 20, lineHeight: "28px", fontFamily: FONT.bold });
        word(text, { fontSize: 14, lineHeight: "22px", textColor: colors.soft });
        button(buttonText, () => location.reload(), { look: "primary", height: 36 }).css = { marginTop: "14px" };
    endGroup();
    drawWindowButtons();
}

// The whole window again: another screen, another language or another theme
function draw() {
    app.root?.whenRemoved?.();
    app.root?.remove();
    Tooltip.closePopover();
    useLook();
    app.root = createIn(page, () => Box({ left: 0, top: 0, width: "100%", height: "100%", color: colors.ground }));
    createIn(app.root, () => {
        const key = Progress.get("openProject");
        const isOpen = app.isLessonOpen !== false;
        const own = Progress.ownIdIn(key);
        if (app.isInOtherTab) drawOtherTab();
        else if (Backend.isDesktop && Progress.isUnread()) drawUnread();
        else if (!Progress.get("hasStarted")) drawFirstScreen(app.root);
        else if (isOpen && Object.hasOwn(OzdenLessons, key)) drawLessonScreen(app.root, key);
        else if (isOpen && own) drawOwnScreen(app.root, own);
        else drawProjectsScreen(app.root);
    });
    About.refresh();
}

// key: of a lesson, or of an own project (Progress.ownKey)
function openProject(key) {
    app.isLessonOpen = true;
    app.newProject = { name: "", start: "" };
    Progress.set({ openProject: key });
    draw();
}

// Back to the projects, to the list this one is in
function closeLesson() {
    const own = Progress.ownIdIn(Progress.get("openProject"));
    showProjects(own ? { list: "own", own } : { list: "lessons" });
}

function openNewProject() {
    showProjects({ list: "own", own: NEW_PROJECT });
}

function showProjects(values) {
    app.isLessonOpen = false;
    Object.assign(app.projects, values);
    draw();
}

// "undo" or "redo", from the menu of macOS. The other text fields (find and replace) have the undo of the browser
function runEditMenu(name) {
    // WHY: a person who writes in the page of the code means what is written there, not the code
    if (About.isOpen() || document.activeElement?.tagName === "IFRAME") return;
    const editor = (app.root.lesson || app.root.ownProject)?.codeColumn.editor || app.root.firstEditor;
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
    About.refresh();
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

// *** ALL THE WORK AS A FILE
async function saveWork() {
    try {
        const { name, missing } = await WorkFile.save();
        if (name && missing.length) tellNote(tx("Your work is in the file {name}, but these pictures could not be read: {names}", { name, names: missing.join(", ") }));
        else if (name) tellNote(tx("Your work is in the file {name}", { name }));
    } catch (error) {
        tellNote(tx("The file could not be saved: {reason}", { reason: error.message || error }));
    }
}

function askWorkFile() {
    document.querySelector("#workFile")?.remove();
    const input = document.createElement("input");
    Object.assign(input, { type: "file", accept: ".json,application/json", id: "workFile", hidden: true });
    input.addEventListener("change", async () => {
        input.remove();
        if (input.files[0]) await addWork(input.files[0]);
    });
    document.body.append(input);
    input.click();
}

async function addWork(file) {
    try {
        const missing = await WorkFile.add(await file.text());
        // WHY at once: a lesson that is still open would write its old code over the one that came
        showProjects({ list: "lessons" });
        const isKept = await Progress.saveNow();
        if (!isKept) tellNote(tx("The work of the file is open, but it could not be saved: it is gone when the window closes. Do not delete the file."));
        else if (missing.length) tellNote(tx("The work of the file is here now, but these pictures could not be added: {names}", { names: missing.join(", ") }));
        else tellNote(tx("The work of the file is here now"));
    } catch (error) {
        tellNote(tx("The file could not be added: {reason}", { reason: error.message || error }));
    }
}

// A line at the bottom of the window, for a while
function tellNote(text) {
    app.note?.remove();
    const note = app.note = createIn(page, () => Label({
        left: "50%", top: "calc(100% - 58px)", width: "auto", height: "auto", plainText: text, ...reading(13, 20), fontFamily: FONT.normal, textColor: colors.onInk, color: colors.ink, round: 6,
        role: "status", zIndex: 1000, css: { transform: "translateX(-50%)", padding: "8px 14px", maxWidth: "80%" },
    }));
    note.after(NOTE_TIME, () => {
        note.remove();
        if (app.note === note) app.note = null;
    });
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
        "-", { text: tx("Save all my work as a file"), onClick: saveWork }, { text: tx("Add work from a file"), onClick: askWorkFile },
        "-", { text: tx("About Ozden Learn"), shortcut: APP_VERSION, onClick: About.open },
    ] });
    app.menu.openBelow(target);
}
