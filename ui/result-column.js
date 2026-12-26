// Bismillah
// result-column.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// The page of the learner as it runs, and room under it for what the screen says (workplace.js, lesson-under.js, objects-list.js).
const LARGE_ROOM = { width: 48, height: 120 };  // around the page when it is shown large

// size: of the page of the learner. on: { again(), settings(button) }
function drawResultColumn({ size, on }) {
    const { width: pageWidth, height: pageHeight } = size;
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
    // BOX: The page of the learner, always its own size, shown smaller or larger. WHY white: a page with no color is white in
    // the browser too, where the saved file opens
    const frameBox = column.own(createIn(page, () => {
        const made = startBox({ left: 0, top: 0, width: 0, height: 0, color: "white", round: 4, clipContent: 1, clickable: 1, zIndex: 1 });
            made.stage = Box({ left: 0, top: 0, width: pageWidth, height: pageHeight, color: "transparent", css: { transformOrigin: "0 0" } });
            drawPageEdge();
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
        // WHY whole numbers: an edge between two pixels is drawn soft
        const [shownWidth, shownHeight] = [Math.floor(pageWidth * scale), Math.floor(pageHeight * scale)];
        frameBox.props({
            left: isLarge ? Math.round((page.width - shownWidth) / 2) : left + EDGE, top: isLarge ? Math.round((page.height - shownHeight) / 2) : HEAD_HEIGHT + EDGE,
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
    let overlayState = { goal: null, gap: null, measured: null, isOld: false, hasRun: false, isExample: false };
    column.showOver = values => {
        overlayState = { ...overlayState, ...values };
        drawOverlay();
    };

    function drawOverlay() {
        const { goal, gap, measured, isOld, hasRun, isExample } = overlayState;
        frameBox.overlay.children.slice().forEach(child => child.remove());
        frameBox.stage.opacity = isOld ? .4 : 1;
        if (isOld && !hasRun) return;     // the code has not run once: the page is empty, not old
        if (isOld) createIn(frameBox.overlay, () => Label({ left: 0, bottom: 14, width: "100%", height: "auto", plainText: tx("As it last ran"), textAlign: "center", fontSize: 12, textColor: Black(.6) }));
        else if (measured) Measures.draw(frameBox.overlay, scale, measured.objects, measured.props, measured.name);
        else if (isExample) return;       // the goal and the gap are the ones of the lesson
        else if (gap) Measures.drawGap(frameBox.overlay, scale, gap);
        else if (goal) Measures.drawGoal(frameBox.overlay, scale, goal);
    }

    // *** UNDER THE PAGE. draw(): makes it and answers its main button
    column.showUnder = draw => {
        const hadFocus = column.under.elem.contains(document.activeElement);
        column.under.children.slice().forEach(child => child.remove());
        column.btnMain = createIn(column.under, draw);
        if (hadFocus) column.btnMain?.elem.focus({ preventScroll: true });
    };

    return column;
}
