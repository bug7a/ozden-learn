// Bismillah
// projects-screen.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// The projects: the ones of the app (the lessons) and the ones of the person's own (own-projects.js), each a list at the left; the chosen
// one at the right with its page running.
const PROJECT_LIST_WIDTH = 372;
const PROJECT_EDGE = 34;
const PROJECT_STEPS_WIDTH = 226;
const PROJECT_LIST_STYLE = () => ({ box: { border: 0, padding: 10 }, row: { height: 48, padding: [8, 0] }, check: { visible: 0 },
    selected: { borderColor: "transparent", color: colors.selected } });

function drawProjectsScreen(root) {
    const { projects } = app;       // { list, own }: which list is open, and the own project that is chosen in it
    let lesson = lessonToShow();
    let preview = null;
    const form = { name: "", start: "" };

    // BOX: The lists
    const side = startBox({ left: 0, top: 0, width: PROJECT_LIST_WIDTH, height: "100%", color: colors.side, css: { borderRight: "1px solid " + colors.line, boxSizing: "border-box" } });
        dragsWindow(startBox({ left: 0, top: 0, width: "100%", height: HEAD_HEIGHT, color: "transparent" }));
            // TABS: The two lists
            Tabs({
                styleName, left: WINDOW_LEAF.width + 4, top: 0, height: HEAD_HEIGHT, value: projects.list, scale: 1,
                tabs: [{ key: "lessons", text: tx("Lessons") }, { key: "own", text: tx("My projects") }],
                style: { bar: { dividerWidth: 0, gap: 0 }, tab: { fontSize: 15, padding: [10, 0], minHeight: HEAD_HEIGHT } },
                onChange: self => {
                    projects.list = self.value;
                    refreshList();
                    refresh();
                },
            });
        endBox();
        side.place = Box({ left: 0, top: HEAD_HEIGHT, width: "100%", height: "calc(100% - " + HEAD_HEIGHT + "px)", color: "transparent" });
    endBox();

    const place = startBox({ left: PROJECT_LIST_WIDTH, top: 0, width: "calc(100% - " + PROJECT_LIST_WIDTH + "px)", height: "100%", color: colors.ground });
        dragsWindow(startBox({ left: 0, top: 0, width: "100%", height: HEAD_HEIGHT, color: "transparent" }));
            HGroup({ left: 0, top: 0, width: "100%", height: "100%", align: "right center", gap: 6, padding: [EDGE - 6, 0] });
                const btnSettings = iconButton("settings", "Settings", () => openSettings(btnSettings));
            endGroup();
        endBox();
        const content = Box({ left: 0, top: HEAD_HEIGHT, width: "100%", height: "calc(100% - " + HEAD_HEIGHT + "px)", color: "transparent" });
    endBox();
    drawWindowButtons();

    // The own project that is chosen, or the form of a new one when there is none
    function chosenOwn() {
        if (projects.own !== NEW_PROJECT && !Progress.ownOf(projects.own)) projects.own = Progress.ownIds()[0] || NEW_PROJECT;
        return projects.own;
    }

    function refreshList() {
        side.place.children.slice().forEach(child => child.remove());
        createIn(side.place, () => {
            if (projects.list === "own") drawOwnList({ chosen: chosenOwn(), on: { choose: chooseOwn } });
            else drawLessonsList(lesson, key => {
                lesson = key;
                refresh();
            });
        });
    }

    // Another one of the list; one that is new or gone changes the list too
    function chooseOwn(id) {
        const isInList = id === NEW_PROJECT || id === projects.own || projects.ids.includes(id);
        projects.own = id;
        if (!isInList || !id) refreshList();
        refresh();
    }

    function refresh() {
        preview?.close();
        preview = null;
        projects.ids = Progress.ownIds();
        content.children.slice().forEach(child => child.remove());
        const room = { width: place.width - 2 * PROJECT_EDGE, height: page.height - HEAD_HEIGHT };
        createIn(content, () => {
            if (projects.list !== "own") preview = drawChosenLesson(OzdenLessons[lesson], room);
            else if (chosenOwn() === NEW_PROJECT) drawNewProject(form, room);
            else preview = drawOwnProject({ id: projects.own, room, on: { choose: chooseOwn } });
        });
    }

    root.whenRemoved = () => preview?.close();
    // The size of the page of the project follows the window
    let cancelWait = null;
    let shown = page.width + " " + page.height;
    root.onPageResize(() => {
        if (page.width + " " + page.height === shown) return;
        shown = page.width + " " + page.height;
        cancelWait?.();
        cancelWait = root.after(150, refresh);
    });
    refreshList();
    refresh();
}

// The lesson that was open last, else the first one that is not finished
function lessonToShow() {
    const kept = Progress.get("openProject");
    return Object.hasOwn(OzdenLessons, kept) ? kept : PROJECTS.find(key => !isLessonDone(key)) || PROJECTS[0];
}

function drawLessonsList(chosen, choose) {
    ItemList({
        styleName, left: 0, top: 0, width: "100%", height: "100%", ariaLabel: tx("Lessons"),
        items: PROJECTS.map((key, index) => ({ key, index, text: textOf(OzdenLessons[key].name) })),
        selectedKeys: [chosen], createItemView: drawProjectRow, style: PROJECT_LIST_STYLE(),
        onChange: (self, [item]) => { if (item) choose(item.key); },
    });
}

// The answer: what ends its page
function drawChosenLesson(lesson, room) {
    const progress = Progress.projectOf(lesson.key);
    const scale = basic.clamp((room.width - PROJECT_STEPS_WIDTH - 32) / lesson.page.width, .4, 1);
    let preview = null;
    ScrollArea({ styleName, gap: 0, padding: [PROJECT_EDGE, 14] });
        word(textOf(lesson.name), { fontSize: 26, lineHeight: "34px", fontFamily: FONT.bold });
        sentence(textOf(lesson.about), { css: { marginBottom: "22px" } });
        HGroup({ width: "100%", height: "auto", align: "left top", gap: 32, clipContent: 0 });
            preview = drawRunningPage({ size: lesson.page, scale, source: { lessonKey: lesson.key }, code: lesson.steps[lesson.steps.length - 1].solution(inLanguage) });
            drawProjectSteps(lesson, progress);
        endGroup();
        HGroup({ width: "100%", height: 36, align: "left center", gap: 10, clipContent: 0, css: { marginTop: "26px" } });
            drawProjectButtons(lesson, progress);
        endGroup();
    endGroup();
    return preview;
}

// The page of a project as it runs: its buttons can be pressed. The answer: its runner
function drawRunningPage({ size, scale, source, code }) {
    const { width, height } = size;
    // BOX: The page
    const box = startBox({ width: width * scale, height: height * scale, position: "relative", shrink: 0, color: "whitesmoke", round: 4, clipContent: 1, css: { boxShadow: "0 0 0 1px " + colors.line } });
        const stage = Box({ left: 0, top: 0, width, height, color: "transparent", css: { transformOrigin: "0 0", transform: "scale(" + scale + ")" } });
    endBox();
    const showStop = () => createIn(box, () => Label({ left: 0, top: height * scale / 2 - 12, width: "100%", height: "auto", plainText: tx("The code stops here. Open it to mend it."), textAlign: "center", fontSize: 14, textColor: Black(.6) }));
    const runner = Runner.create({ stage, source, on: { stopped: showStop } });
    runner.run({ code, stepIndex: -1, isChecked: false });
    return runner;
}

function drawProjectRow(item) {
    const lesson = OzdenLessons[item.key];
    const progress = Progress.projectOf(item.key);
    word(String(item.index + 1), { width: 22, textAlign: "right", fontFamily: FONT.code, fontSize: 12, textColor: colors.soft });
    VGroup({ width: "100%", height: "auto", align: "left top", gap: 0, shrink: 1, css: { marginLeft: "6px", minWidth: "0" } });
        Label({ width: "100%", height: "auto", plainText: item.text, fontSize: 14, lineHeight: "20px", fontFamily: FONT.normal, textColor: colors.text, ellipsis: 1 });
        Label({ width: "100%", height: "auto", plainText: textOf(lesson.learns), fontSize: 12, lineHeight: "16px", textColor: colors.soft, ellipsis: 1 });
    endGroup();
    if (progress && progress.done >= lesson.steps.length) sign("check", colors.green, 16);
    else if (progress) word(progress.done + " / " + lesson.steps.length, { fontSize: 13 });
}

function drawProjectSteps(lesson, progress) {
    VGroup({ width: PROJECT_STEPS_WIDTH, height: "auto", align: "left top", gap: 12, shrink: 1 });
        lesson.steps.forEach((step, index) => {
            const isDone = index < (progress?.done || 0);
            HGroup({ width: "100%", height: 20, align: "left center", gap: 10 });
                if (isDone) sign("check", colors.green, 15);
                else word(String(index + 1), { width: 15, textAlign: "center", fontSize: 12, textColor: colors.soft });
                word(textOf(step.title), { fontSize: 14, textColor: isDone ? colors.soft : colors.text });
            endGroup();
        });
    endGroup();
}

function drawProjectButtons(lesson, progress) {
    if (!progress) {
        button("Start", () => openProject(lesson.key), { look: "primary", iconAfter: "right", height: 36 });
        return;
    }
    const step = lesson.steps[progress.step];
    const text = step ? tx("Go on: {step}", { step: textOf(step.title) }) : tx("Open the project");
    button("", () => openProject(lesson.key), { labelText: text, look: "primary", iconAfter: "right", height: 36 });
    button("Start again", () => {
        Progress.setProject(lesson.key, { step: 0, done: 0, hints: 0, code: lesson.steps[0].opening(inLanguage) });
        openProject(lesson.key);
    }, { height: 36, ask: tx("Your code of this project is deleted. Click again.") });
}
