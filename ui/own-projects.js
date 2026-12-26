// Bismillah
// own-projects.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// The projects of the person's own, the second list of the projects screen: the list, the chosen one with its page running,
// and the form of a new one.
const NEW_PROJECT = "new";
const START_SIZE = { width: 104, height: 73 };
const START_NAME = 118;         // a long name goes into the space after its drawing
const STARTS_IN_ROW = 6;
const EMPTY_PAGE = "const start = function () {\n\n    page.color = \"whitesmoke\";\n\n    \n\n};\n";
const EMPTY_PAGE_CARET = [5, 5];    // its line and column: where the first line is written

// on: { choose(id or NEW_PROJECT) }. chosen: the one that is open at the right
function drawOwnList({ chosen, on }) {
    const ids = Progress.ownIds();
    ItemList({
        styleName, left: 0, top: 0, width: "100%", height: "100%", ariaLabel: tx("My projects"),
        items: [{ key: NEW_PROJECT, text: tx("New project") }, ...ids.map(id => ({ key: id, text: Progress.ownOf(id).name }))],
        selectedKeys: [chosen], createItemView: drawOwnRow, style: PROJECT_LIST_STYLE(),
        onChange: (self, [item]) => { if (item) on.choose(item.key); },
    });
    if (!ids.length) sentence(tx("Your own projects will stand here."), { left: 48, top: 64, width: "calc(100% - 66px)", ...reading(13, 20), textColor: colors.soft });
}

function drawOwnRow(item) {
    const isNew = item.key === NEW_PROJECT;
    startBox({ width: 22, height: 20, position: "relative", shrink: 0, color: "transparent" });
        if (isNew) sign("plus", colors.text, 16, { left: 4, top: 2 });
    endBox();
    VGroup({ width: "100%", height: "auto", align: "left top", gap: 0, shrink: 1, css: { marginLeft: "6px", minWidth: "0" } });
        Label({ width: "100%", height: "auto", plainText: item.text, fontSize: 14, lineHeight: "20px", fontFamily: FONT.normal, textColor: colors.text, ellipsis: 1 });
        if (!isNew) Label({ width: "100%", height: "auto", plainText: aboutOwn(Progress.ownOf(item.key)), fontSize: 12, lineHeight: "16px", textColor: colors.soft, ellipsis: 1 });
    endGroup();
}

// "Today · 49 lines"
const aboutOwn = ({ changedAt, code }) => dayOf(changedAt) + " · " + tx("{count} lines", { count: linesIn(code) });

function dayOf(time) {
    const DAY = 24 * 60 * 60 * 1000;
    const dayNumber = date => Math.round(new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime() / DAY);
    const [date, now] = [new Date(time), new Date()];
    const age = dayNumber(now) - dayNumber(date);
    if (age <= 0) return tx("Today");
    if (age === 1) return tx("Yesterday");
    const isThisYear = date.getFullYear() === now.getFullYear();
    return date.toLocaleDateString(isTurkish() ? "tr" : "en-GB", { day: "numeric", month: "long", ...(isThisYear ? {} : { year: "numeric" }) });
}

// *** THE CHOSEN ONE. The answer: what ends its page
// on: { choose(id) }
function drawOwnProject({ id, room, on }) {
    const project = Progress.ownOf(id);
    const { width, height } = OWN_PAGE;
    const scale = basic.clamp(Math.min(room.width / width, (room.height - 78 - 62 - 24) / height), .4, 1);
    let preview = null;
    ScrollArea({ styleName, gap: 0, padding: [PROJECT_EDGE, 8] });
        word(project.name, { fontSize: 26, lineHeight: "34px", fontFamily: FONT.bold, width: "100%", ellipsis: 1 });
        sentence(aboutOwn(project), { textColor: colors.soft, css: { marginBottom: "14px" } });
        preview = drawRunningPage({ size: OWN_PAGE, scale, source: ownSource(), code: project.code });
        HGroup({ width: "100%", height: 36, align: "left center", gap: 10, shrink: 0, clipContent: 0, css: { marginTop: "26px" } });
            const btnOpen = button("Open", () => openProject(Progress.ownKey(id)), { look: "primary", iconAfter: "right", height: 36 });
            const btnCopy = button("Make a copy", () => on.choose(Progress.addOwn({ name: tx("Copy of {project}", { project: project.name }), code: project.code })), { height: 36 });
            const btnSave = button("Save as a file", async () => {
                const result = await saveOwnProject(id);
                if (btnSave.isRemoved == 1 || !result) return;
                lblSaved.plainText = result.name ? tx("Saved: `{name}`", { name: result.name }).split("`").join("") : result.fault;
            }, { icon: "save", height: 36 });
            const lblSaved = word("", { ...reading(12, 18), textColor: colors.soft, shrink: 1, ellipsis: 1, role: "status", css: { whiteSpace: "pre", minWidth: "0", flexGrow: 1 } });
            const btnDelete = button("Delete", () => {
                Progress.removeOwn(id);
                on.choose("");
            }, { height: 36, ask: tx("The project is deleted. Click again."), iconFile: lineIcon("trash", colors.danger), style: { label: { textColor: colors.danger }, icon: { width: 14, height: 14, filter: "none", opacity: 1 } } });
            // WHY: only the name of the file gives way when the row is full
            [btnOpen, btnCopy, btnSave, btnDelete].forEach(made => { made.shrink = 0; });
        endGroup();
    endGroup();
    return preview;
}

// *** A NEW ONE: its name, and what it starts with
// form: { name, start }: what is written and chosen so far (app.newProject): it stays when the window gets another size
function drawNewProject(form, room) {
    const starts = ["", ...PROJECTS.filter(isLessonDone)];
    if (!starts.includes(form.start)) form.start = "";
    const defaultName = freeProjectName();
    const begin = () => {
        const code = form.start ? Progress.projectOf(form.start).code : EMPTY_PAGE;
        openProject(Progress.ownKey(Progress.addOwn({ name: form.name.trim() || defaultName, code })));
    };
    let tiles = [];
    let field = null;
    ScrollArea({ styleName, gap: 0, padding: [PROJECT_EDGE, 8] });
        word(tx("New project"), { fontSize: 26, lineHeight: "34px", fontFamily: FONT.bold });
        word(tx("Its name"), { fontFamily: FONT.bold, css: { marginTop: "18px", marginBottom: "6px" } });
        // INPUT: The name; Enter begins
        field = TextField({ styleName, width: 320, titleText: "", placeholder: defaultName, value: form.name, maxLength: LONGEST_NAME, onChange: self => { form.name = self.getValue(); } });
        word(tx("What does it start with?"), { fontFamily: FONT.bold, css: { marginTop: "22px" } });
        sentence(tx("A copy of a project you finished: the project itself does not change."), { ...reading(13, 20), textColor: colors.soft });
        HGroup({ width: "100%", height: "auto", align: "left top", gap: 0, wrap: 1, clipContent: 0, role: "group", aria: { label: tx("What does it start with?") },
            css: { marginTop: "14px", rowGap: "16px", columnGap: Math.max(12, Math.floor((room.width - STARTS_IN_ROW * START_SIZE.width) / (STARTS_IN_ROW - 1)) - 1) + "px" } });
            tiles = starts.map(key => drawStart(key, () => {
                form.start = key;
                tiles.forEach(tile => tile.showChosen(form.start));
            }));
        endGroup();
        button("Start", begin, { look: "primary", iconAfter: "right", height: 36 }).css = { marginTop: "28px", flexShrink: "0" };
    endGroup();
    tiles.forEach(tile => tile.showChosen(form.start));
    const input = field.input.inputElement;
    input.setAttribute("aria-label", tx("Its name"));
    input.addEventListener("keydown", event => { if (event.key === "Enter" && !event.isComposing) begin(); });
    input.focus({ preventScroll: true });
}

function drawStart(key, onClick) {
    const name = key ? textOf(OzdenLessons[key].name) : tx("Empty page");
    // WHY the ring of the keyboard outside: the drawing covers it at the edge, and the ring of the chosen one is 4 px wide
    const box = VGroup({ width: START_SIZE.width, height: "auto", align: "left top", gap: 7, shrink: 0, round: 4, clipContent: 0, css: { outlineOffset: "5px" } });
        const frame = startBox({ ...START_SIZE, position: "relative", round: 4, color: "whitesmoke", border: 1, borderColor: colors.line });
            StartDrawings.draw(key, START_SIZE.width / OWN_PAGE.width);
        endBox();
        const lblName = word(name, { width: START_NAME, fontSize: 12, lineHeight: "16px" });
    endGroup();
    makePressable(box, onClick);
    box.showChosen = chosen => {
        const isChosen = chosen === key;
        frame.boxShadow = isChosen ? "0 0 0 2px " + colors.ground + ", 0 0 0 4px " + colors.focus : "none";
        lblName.fontFamily = isChosen ? FONT.bold : FONT.normal;
        box.aria = { label: name, pressed: isChosen };
    };
    return box;
}

// "My project", or "My project 2" when there is one with that name
function freeProjectName() {
    const names = Progress.ownIds().map(id => Progress.ownOf(id).name);
    const name = tx("My project");
    if (!names.includes(name)) return name;
    let number = 2;
    while (names.includes(name + " " + number)) number++;
    return name + " " + number;
}
