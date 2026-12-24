// Bismillah
// lesson-column.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// The steps of the project from top to bottom, the open one with its text; or the handbook in their place.
const STEP_MARK = 18;

// on: { back(), openBook(word), closeBook(), tryExample(word), openStep(index) }
function drawLessonColumn({ lesson, on }) {
    const column = startBox({ left: 0, top: 0, height: "100%", color: colors.side, css: { borderRight: "1px solid " + colors.line, boxSizing: "border-box" } });
        // BOX: The title bar, beside the buttons of the window
        dragsWindow(startBox({ left: 0, top: 0, width: "100%", height: HEAD_HEIGHT, color: "transparent", css: { borderBottom: "1px solid " + colors.line } }));
            HGroup({ left: WINDOW_LEAF.width, top: 0, width: "calc(100% - " + WINDOW_LEAF.width + "px)", height: "100%", align: "left center", gap: 2, padding: [8, 0] });
                iconButton("back", "Projects", on.back);
                columnTitle(textOf(lesson.name), { width: "100%", shrink: 1, ellipsis: 1 });
                iconButton("book", "Handbook (F1)", () => on.openBook(null));
            endGroup();
        endBox();
        column.place = Box({ left: 0, top: HEAD_HEIGHT, width: "100%", height: "calc(100% - " + HEAD_HEIGHT + "px)", color: "transparent" });
    endBox();
    let area = null;
    let drawnView = "";

    // state: { step, done, opened, hints, book }: book is null, "" (the list) or a word
    column.refresh = state => {
        const view = state.book === null ? "steps" : "book " + state.book;
        const top = view === drawnView ? area.getScrollTop() : 0;
        drawnView = view;
        area?.remove();
        area = createIn(column.place, () => {
            const made = ScrollArea({ styleName, gap: state.book === null ? 0 : 12, padding: [EDGE, 14] });
                if (state.book === null) drawSteps(lesson, state, on);
                else drawBook({ key: state.book, on: { close: on.closeBook, open: on.openBook, tryExample: on.tryExample } });
            endGroup();
            return made;
        });
        area.setScrollTop(top);
    };
    return column;
}

function drawSteps(lesson, state, on) {
    lesson.steps.forEach((step, index) => {
        drawStep({ index, title: textOf(step.title), isDone: index < state.done, isOpen: index === state.opened, isReached: index <= state.step, on }, () => {
            step.text.forEach(text => sentence(textOf(text), { onWord: on.openBook }));
            if (index === state.step) step.hints.slice(0, state.hints).forEach(drawHint);
        });
    });
    const own = lesson.steps.length;
    drawStep({ index: own, title: tx("Make it your own"), isDone: false, isOpen: state.opened === own, isReached: state.step === own, isLast: true, on }, () => {
        sentence(tx("The page works. Now change it as you like:"));
        lesson.ideas.forEach(drawIdea);
    });
}

function drawStep({ index, title, isDone, isOpen, isReached, isLast, on }, drawText) {
    HGroup({ width: "100%", height: "auto", align: "left top", gap: 12, clipContent: 0 });
        drawStepMark({ index, isDone, isOpen, isLast });
        VGroup({ width: "100%", height: "auto", align: "left top", gap: 10, shrink: 1, clipContent: 0, css: { paddingBottom: isOpen ? "18px" : "12px", minWidth: "0" } });
            const lblTitle = Label({ width: "100%", height: "auto", plainText: title, fontSize: 14, lineHeight: "18px", textColor: isOpen ? colors.text : colors.soft, fontFamily: isOpen ? FONT.bold : FONT.normal });
            if (isReached && !isOpen) makePressable(lblTitle, () => on.openStep(index));
            if (isOpen) drawText();
        endGroup();
    endGroup();
}

function makePressable(object, action) {
    object.props({ clickable: 1, cursor: "pointer", role: "button", tabIndex: 0 });
    object.setFocusRing(colors.focus);
    object.on("click", action);
    object.on("keydown", (self, event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        action();
    });
}

function drawStepMark({ index, isDone, isOpen, isLast }) {
    const edge = isOpen ? colors.text : colors.line;
    const ink = isOpen ? colors.text : colors.soft;
    startBox({ width: STEP_MARK, height: "auto", color: "transparent", position: "relative", shrink: 0, clipContent: 0, css: { alignSelf: "stretch" } });
        if (!isLast) Box({ left: STEP_MARK / 2 - 1, top: 0, width: 1, color: colors.line, css: { top: STEP_MARK + 4 + "px", bottom: "3px", height: "auto" } });
        startBox({ left: 0, top: 0, width: STEP_MARK, height: STEP_MARK, round: STEP_MARK / 2, color: isDone ? colors.ink : "transparent", border: 1, borderColor: isDone ? colors.ink : edge });
            if (isDone) sign("check", colors.onInk, STEP_MARK - 6, { left: 2, top: 2 });
            else if (isLast) sign("star", ink, STEP_MARK - 6, { left: 2, top: 2 });
            else Label({ left: 0, top: 0, width: STEP_MARK - 2, height: STEP_MARK - 2, plainText: String(index + 1), fontSize: 11, lineHeight: STEP_MARK - 2 + "px", textAlign: "center", textColor: ink });
        endBox();
    endBox();
}

function drawHint(hint, index) {
    VGroup({ width: "100%", height: "auto", align: "left top", gap: 3, padding: [11, 9], round: 4, color: colors.ground, border: 1, borderColor: colors.line });
        word(tx("Hint {number}", { number: index + 1 }), { fontSize: 12, textColor: colors.soft, fontFamily: FONT.bold });
        sentence(textOf(hint), { fontSize: 13, lineHeight: "20px" });
    endGroup();
}

function drawIdea(idea) {
    HGroup({ width: "100%", height: "auto", align: "left top", gap: 9 });
        Box({ width: 5, height: 5, round: 3, color: colors.soft, position: "relative", shrink: 0, css: { marginTop: "9px" } });
        sentence(textOf(idea), { shrink: 1 });
    endGroup();
}
