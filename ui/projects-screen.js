// Bismillah
// projects-screen.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// The projects: the list at the left, the chosen one at the right with its finished page running.
const PROJECT_LIST_WIDTH = 372;
const PROJECT_EDGE = 34;
const PROJECT_STEPS_WIDTH = 226;

function drawProjectsScreen(root) {
    const kept = Progress.get("openProject");
    let chosen = Object.hasOwn(OzdenLessons, kept) ? kept : Object.keys(OzdenLessons)[0];
    let preview = null;

    // BOX: The list
    startBox({ left: 0, top: 0, width: PROJECT_LIST_WIDTH, height: "100%", color: colors.side, css: { borderRight: "1px solid " + colors.line, boxSizing: "border-box" } });
        dragsWindow(startBox({ left: 0, top: 0, width: "100%", height: HEAD_HEIGHT, color: "transparent" }));
            columnTitle(tx("Projects"), { left: WINDOW_LEAF.width + 14, top: 12 });
        endBox();
        ItemList({
            styleName, left: 0, top: HEAD_HEIGHT, width: "100%", height: "calc(100% - " + HEAD_HEIGHT + "px)", ariaLabel: tx("Projects"),
            items: PROJECTS.map((project, index) => ({ ...project, index, text: textOf(project.name), enabled: OzdenLessons[project.key] ? 1 : 0 })),
            selectedKeys: [chosen], createItemView: drawProjectRow,
            style: { box: { border: 0, padding: 10 }, row: { height: 48, padding: [8, 0] }, check: { visible: 0 }, disabled: { opacity: 1 },
                selected: { borderColor: "transparent", color: colors.selected } },
            onChange: (self, [item]) => {
                if (!item) return;
                chosen = item.key;
                refresh();
            },
        });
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

    function refresh() {
        preview?.close();
        preview = null;
        content.children.slice().forEach(child => child.remove());
        createIn(content, () => drawChosen(OzdenLessons[chosen]));
    }

    function drawChosen(lesson) {
        const progress = Progress.projectOf(lesson.key);
        const { width, height } = lesson.page;
        const room = place.width - 2 * PROJECT_EDGE - PROJECT_STEPS_WIDTH - 32;
        const scale = basic.clamp(room / width, .4, 1);
        ScrollArea({ styleName, gap: 0, padding: [PROJECT_EDGE, 14] });
            word(textOf(lesson.name), { fontSize: 26, lineHeight: "34px", fontFamily: FONT.bold });
            sentence(textOf(lesson.about), { css: { marginBottom: "22px" } });
            HGroup({ width: "100%", height: "auto", align: "left top", gap: 32, clipContent: 0 });
                // BOX: The finished page. It runs: its button can be pressed
                startBox({ width: width * scale, height: height * scale, position: "relative", shrink: 0, color: "whitesmoke", round: 4, clipContent: 1, css: { boxShadow: "0 0 0 1px " + colors.line } });
                    const stage = Box({ left: 0, top: 0, width, height, color: "transparent", css: { transformOrigin: "0 0", transform: "scale(" + scale + ")" } });
                endBox();
                drawProjectSteps(lesson, progress);
            endGroup();
            HGroup({ width: "100%", height: 36, align: "left center", gap: 10, clipContent: 0, css: { marginTop: "26px" } });
                drawProjectButtons(lesson, progress);
            endGroup();
        endGroup();
        const code = lesson.steps[lesson.steps.length - 1].solution(inLanguage);
        preview = Runner.create({ stage, lessonKey: lesson.key, on: { shown() {}, stopped() {}, checked() {}, over() {} } });
        preview.run({ code, stepIndex: lesson.steps.length, isChecked: false });
    }

    root.whenRemoved = () => preview?.close();
    // The size of the page of the project follows the window
    let cancelWait = null;
    let width = page.width;
    root.onPageResize(() => {
        if (page.width === width) return;
        width = page.width;
        cancelWait?.();
        cancelWait = root.after(150, refresh);
    });
    refresh();
}

function drawProjectRow(item) {
    const lesson = OzdenLessons[item.key];
    const progress = lesson && Progress.projectOf(item.key);
    word(String(item.index + 1), { width: 22, textAlign: "right", fontFamily: FONT.code, fontSize: 12, textColor: colors.soft });
    VGroup({ width: "100%", height: "auto", align: "left top", gap: 0, shrink: 1, css: { marginLeft: "6px", minWidth: "0" } });
        Label({ width: "100%", height: "auto", plainText: item.text, fontSize: 14, lineHeight: "20px", fontFamily: FONT.normal, textColor: lesson ? colors.text : colors.soft, ellipsis: 1 });
        Label({ width: "100%", height: "auto", plainText: textOf(item.learns), fontSize: 12, lineHeight: "16px", textColor: colors.soft, ellipsis: 1 });
    endGroup();
    if (!lesson) word(tx("Soon"), { fontSize: 12, textColor: colors.soft });
    else if (progress && progress.done >= lesson.steps.length) sign("check", colors.green, 16);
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
