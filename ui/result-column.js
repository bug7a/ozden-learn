// Bismillah
// result-column.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// The page of the learner as it runs, and under it the task with what the checks see.
const LARGE_ROOM = { width: 48, height: 120 };  // around the page when it is shown large

// on: { again(), settings(button), hint(), solution(), next(), goToLine(), closeExample(), save(), nextProject() }
function drawResultColumn({ lesson, on }) {
    const { width: pageWidth, height: pageHeight } = lesson.page;
    let scale = .6;
    let isLarge = false;
    const column = startBox({ left: 0, top: 0, height: "100%", color: colors.ground, css: { borderLeft: "1px solid " + colors.line, boxSizing: "border-box" } });
        // BOX: The title bar
        dragsWindow(startBox({ left: 0, top: 0, width: "100%", height: HEAD_HEIGHT, color: "transparent", css: { borderBottom: "1px solid " + colors.line } }));
            columnTitle(tx("Result"), { left: EDGE - 1, top: 12 });
            HGroup({ left: 0, top: 0, width: "100%", height: "100%", align: "right center", gap: 6, padding: [EDGE - 6, 0] });
                iconButton("again", "Run again", on.again);
                iconButton("large", "Show it large", () => setLarge(true));
                column.btnSettings = iconButton("settings", "Settings", () => on.settings(column.btnSettings));
            endGroup();
        endBox();
        column.under = Box({ left: EDGE - 1, top: 0, width: "calc(100% - " + 2 * EDGE + "px)", height: 0, color: "transparent", clipContent: 0 });
    endBox();

    // WHY the page of the learner is not in the column: a frame that moves to another box loads again
    // BOX: What is behind the large page
    const cover = column.own(createIn(page, () => {
        const made = startBox({ left: 0, top: 0, width: "100%", height: "100%", color: Alpha(colors.ground, .94), visible: 0, clickable: 1, zIndex: 30 });
            made.btnClose = button("Close", () => setLarge(false), { icon: "close" });
        endBox();
        made.btnClose.props({ right: EDGE, top: EDGE });
        made.on("click", (self, event) => { if (event.target === made.elem) setLarge(false); });
        return made;
    }));
    // BOX: The page of the learner, always its own size, shown smaller or larger
    const frameBox = column.own(createIn(page, () => {
        const made = startBox({ left: 0, top: 0, width: 0, height: 0, color: "whitesmoke", round: 4, clipContent: 1, clickable: 1, zIndex: 1, css: { boxShadow: "0 0 0 1px " + colors.line } });
            made.stage = Box({ left: 0, top: 0, width: pageWidth, height: pageHeight, color: "transparent", css: { transformOrigin: "0 0" } });
            made.overlay = Box({ left: 0, top: 0, width: "100%", height: "100%", color: "transparent" });
        endBox();
        return made;
    }));
    column.stage = frameBox.stage;

    // *** THE SIZES
    column.place = (left, width) => {
        column.props({ left, width });
        const room = width - 2 * EDGE;
        const [mostWidth, mostHeight] = [page.width - 2 * LARGE_ROOM.width, page.height - LARGE_ROOM.height];
        scale = isLarge ? Math.min(mostWidth / pageWidth, mostHeight / pageHeight) : room / pageWidth;
        const [shownWidth, shownHeight] = [pageWidth * scale, pageHeight * scale];
        frameBox.props({
            left: isLarge ? (page.width - shownWidth) / 2 : left + EDGE, top: isLarge ? (page.height - shownHeight) / 2 : HEAD_HEIGHT + EDGE,
            width: shownWidth, height: shownHeight, zIndex: isLarge ? 31 : 1,
        });
        frameBox.stage.css = { transform: "scale(" + scale + ")" };
        const underTop = HEAD_HEIGHT + 2 * EDGE + pageHeight * room / pageWidth;
        column.under.props({ top: underTop, height: Math.max(0, page.height - underTop - EDGE) });
        drawOverlay();
    };

    function setLarge(isOn) {
        isLarge = isOn;
        cover.visible = Number(isOn);
        column.place(column.left, column.width);
        if (isOn) cover.btnClose.elem.focus({ preventScroll: true });
    }
    column.isLarge = () => isLarge;
    column.closeLarge = () => setLarge(false);

    // *** OVER THE PAGE: only one of them at a time, the last thing asked for
    let overlayState = { goal: null, gap: null, measured: null, isOld: false };
    column.showOver = values => {
        overlayState = { ...overlayState, ...values };
        drawOverlay();
    };

    function drawOverlay() {
        const { goal, gap, measured, isOld } = overlayState;
        frameBox.overlay.children.slice().forEach(child => child.remove());
        frameBox.stage.opacity = isOld ? .4 : 1;
        if (isOld) createIn(frameBox.overlay, () => Label({ left: 0, bottom: 14, width: "100%", height: "auto", plainText: tx("As it last ran"), textAlign: "center", fontSize: 12, textColor: Black(.6) }));
        else if (measured) Measures.drawObject(frameBox.overlay, scale, measured.object, measured.props, measured.name);
        else if (gap) Measures.drawGap(frameBox.overlay, scale, gap);
        else if (goal) Measures.drawGoal(frameBox.overlay, scale, goal);
    }

    // *** UNDER THE PAGE
    // state: { kind: "task", step, results, hints, isPassed } or { kind: "stopped", stop } or { kind: "example", word } or { kind: "finished", lineCount, next }
    column.refresh = state => {
        const hadFocus = column.under.elem.contains(document.activeElement);
        column.under.children.slice().forEach(child => child.remove());
        createIn(column.under, () => UNDER[state.kind](state));
        if (hadFocus) column.btnMain?.elem.focus({ preventScroll: true });
    };

    const UNDER = {
        task({ step, results, hints, isPassed }) {
            drawUnder(() => {
                sentence(textOf(step.task));
                VGroup({ width: "100%", height: "auto", align: "left top", gap: 9, role: "status" });
                    step.checks.forEach((check, index) => drawCheck(textOf(check.text), results[index]));
                    const how = isPassed && results.find(result => result?.how)?.how;
                    if (how) word(how, { fontFamily: FONT.code, fontSize: 12, textColor: colors.soft, css: { whiteSpace: "pre", marginLeft: "26px", marginTop: "4px" } });
                endGroup();
            }, () => {
                const hasMore = hints < step.hints.length;
                if (hasMore) button("Hint", on.hint, { icon: "hint", enabled: isPassed ? 0 : 1 });
                else button("Show the solution", on.solution, { enabled: isPassed ? 0 : 1 });
            }, () => {
                column.btnMain = button("Next step", on.next, { iconAfter: "right", look: isPassed ? "next" : "line", enabled: isPassed ? 1 : 0 });
                if (isPassed) column.btnMain.tooltip = Tooltip({ target: column.btnMain, hintText: NEXT_KEYS, hintPosition: "top", styleName });
            });
        },
        stopped({ stop }) {
            drawUnder(() => {
                word(stop.title, { fontSize: 15, lineHeight: "20px", fontFamily: FONT.bold, textColor: colors[stop.tone] });
                sentence(stop.advice);
            }, () => { if (stop.line) button("Go to the line", on.goToLine); }, () => {
                column.btnMain = button("Run again", on.again, { icon: "again" });
            });
        },
        example({ word: name }) {
            drawUnder(() => {
                word(tx("The example of {word}", { word: name }), { fontSize: 15, lineHeight: "20px", fontFamily: FONT.bold });
                sentence(tx("Your own code waits as it is."));
            }, () => {}, () => { column.btnMain = button("Back to my page", on.closeExample, { icon: "back" }); });
        },
        finished({ lineCount, next }) {
            drawUnder(() => {
                word(tx("{project} is ready", { project: textOf(lesson.name) }), { fontSize: 21, lineHeight: "28px", fontFamily: FONT.bold });
                sentence(tx("You wrote {count} lines. Save them as one file: it opens in every browser, on every computer.", { count: lineCount }));
                column.lblSavedFile = sentence("", { fontSize: 13, lineHeight: "20px", textColor: colors.soft, role: "status" });
            }, () => button("Save as a file", on.save, { icon: "save" }), () => {
                column.btnMain = next ? button("", on.nextProject, { labelText: tx("Next: {project}", { project: textOf(next.name) }), iconAfter: "right", look: "next" })
                    : button("Projects", on.nextProject, { iconAfter: "right", look: "next" });
            });
        },
    };

    // The words scroll when the window is low; the buttons stay at the bottom
    function drawUnder(drawWords, drawLeft, drawRight) {
        startBox({ left: 0, top: 0, width: "100%", height: "calc(100% - 42px)", color: "transparent" });
            ScrollArea({ styleName, gap: 14 });
                drawWords();
            endGroup();
        endBox();
        HGroup({ left: 0, bottom: 0, width: "100%", height: 30, align: "left center", justify: "space-between", clipContent: 0 });
            HGroup({ hug: 1, gap: 8, align: "left center", clipContent: 0 });
                drawLeft();
            endGroup();
            drawRight();
        endGroup();
    }

    return column;
}

const NEXT_KEYS = IS_MAC ? "⌘ Enter" : "Ctrl + Enter";

// result: { isDone, now } or nothing yet
function drawCheck(text, result) {
    const isNear = result && !result.isDone;
    HGroup({ width: "100%", height: "auto", align: "left top", gap: 10 });
        startBox({ width: 16, height: 16, position: "relative", round: 8, shrink: 0, color: result?.isDone ? colors.green : "transparent", css: { marginTop: "2px" } });
            if (result?.isDone) sign("check", colors.onInk, 12, { left: 2, top: 2 });
            else Box({ left: 5, top: 5, width: 6, height: 6, round: 3, color: isNear && result.now ? colors.amber : colors.faint });
        endBox();
        const now = isNear && result.now ? ' <span style="font-size:13px;font-family:' + FONT.bold + ";color:" + colors.amber + '">' + basic.escapeHtml(tx("now {value}", { value: result.now })) + "</span>" : "";
        const isWaiting = !result?.isDone && !now;
        Label({ width: "100%", height: "auto", shrink: 1, text: sentenceHtml(text, false) + now, fontSize: 14, lineHeight: "20px", fontFamily: FONT.normal, textColor: isWaiting ? colors.soft : colors.text });
    endGroup();
}
