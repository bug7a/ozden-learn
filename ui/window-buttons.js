// Bismillah
// window-buttons.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// The buttons of the window, the same on every system: close, minimize, maximize or restore, one leaf in the upper left
// corner. A button goes up to the edge of the window, so the mouse thrown into the corner is on close.
// The leaf is a hint apart from the column under it: these are of the window, not of the app. WHY never stronger than a chosen
// row: a clear tone took the eye first. Behind another program it is the color of the column again.
// (from Ozden Files; the design: _designs/ozden-files-window-buttons.htm of OzdenUI)
// In a browser the corner has the mark of the app, which leads to the website.
const WINDOW_LEAF = { width: Backend.hasWindowButtons ? 94 : 48, round: 10 };
const WINDOW_KEYS = {
    close: { left: 0, width: 36, center: 22, move: "none", name: "Close window" },
    minimize: { left: 36, width: 28, center: 50, move: "translateY(2px)", name: "Minimize window" },
    maximize: { left: 64, width: 30, center: 78, move: "scale(1.2)", name: "Maximize window" },
};
const WINDOW_MARK = 16;
const WINDOW_MARKS = {
    close: "M3.5 3.5l9 9M12.5 3.5l-9 9",
    minimize: "M3 13h10",
    maximize: "M5.5 3h5q2.5 0 2.5 2.5v5q0 2.5-2.5 2.5h-5q-2.5 0-2.5-2.5v-5q0-2.5 2.5-2.5z",
    restore: "M5 6h3q2 0 2 2v3q0 2-2 2h-3q-2 0-2-2v-3q0-2 2-2zM6.5 3h4q2.500 0 2.500 2.500v4",
};
const CLOSE_RED = { over: "#C9463F", pressed: "#A93A34" };      // the same in every theme: its mark is white
const MARK_STRENGTH = { awake: 1, rest: .68, behind: .32 };
const WINDOW_STATE_WAIT = 150;  // ms after the last change of the size: maximized or not is asked

const APP_MARK = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="100 100 824 824" fill="none" stroke-width="56" stroke-linejoin="round" stroke-linecap="round"><rect x="100" y="100" width="824" height="824" rx="185" fill="#121212"/>' +
    '<path stroke="#f4f4f2" d="M382 292q-86 0-86 86v52q0 82-76 82q76 0 76 82v52q0 86 86 86M642 292q86 0 86 86v52q0 82 76 82q-76 0-76 82v52q0 86-86 86"/><path stroke="#ffda64" d="M414 512H610M472 454L414 512L472 570M552 454L610 512L552 570"/></svg>';

function drawWebsiteLink() {
    const box = startBox({ left: 0, top: 0, width: WINDOW_LEAF.width, height: HEAD_HEIGHT, color: "transparent", zIndex: 20 });
        const mark = Icon({ left: 14, top: 10, width: 24, height: 24, round: 5 });
        mark.load("data:image/svg+xml;utf8," + encodeURIComponent(APP_MARK));
    endBox();
    makePressable(box, Backend.openWebsite);
    box.props({ role: "link", aria: { label: tx("The website of Ozden Learn") } });
    box.tooltip = Tooltip({ target: box, hintText: tx("The website of Ozden Learn"), hintPosition: "bottom", styleName });
    return box;
}

function drawWindowButtons() {
    if (!Backend.hasWindowButtons) return drawWebsiteLink();
    const leaf = startBox({ left: 0, top: 0, width: WINDOW_LEAF.width, height: HEAD_HEIGHT, clickable: 1, zIndex: 20, role: "group",
        aria: { label: tx("Window") },
        css: { borderRight: "1px solid " + colors.line, borderBottom: "1px solid " + colors.line, borderBottomRightRadius: WINDOW_LEAF.round + "px" } });
        leaf.keys = Object.keys(WINDOW_KEYS).map(action => windowKey(leaf, action));
    endBox();
    let isMaximized = false;
    let cancelWait = null;

    const paint = () => {
        const isAwake = leaf.isOver || leaf.keys.some(key => key.elem.matches(":focus-visible"));
        const isBehind = !isAwake && !document.hasFocus();
        const strength = isAwake ? MARK_STRENGTH.awake : isBehind ? MARK_STRENGTH.behind : MARK_STRENGTH.rest;
        leaf.color = isBehind ? colors.side : colors.corner;
        leaf.keys.forEach(key => key.paint(strength));
    };
    const askState = async () => {
        const now = await Backend.isMaximized().catch(() => false);
        if (now === isMaximized || leaf.isRemoved == 1) return;
        isMaximized = now;
        leaf.keys[2].showMark(isMaximized ? "restore" : "maximize", isMaximized ? "Restore window" : "Maximize window");
        paint();
    };
    leaf.paint = paint;
    leaf.onHoverChange((self, isOver) => {
        leaf.isOver = !!isOver;
        paint();
    });
    for (const type of ["focus", "blur"]) leaf.listenTo(window, type, () => leaf.after(0, paint));
    leaf.onPageResize(() => {
        cancelWait?.();
        cancelWait = leaf.after(WINDOW_STATE_WAIT, askState);
    });
    if (!RESPECTS_MOTION.matches) leaf.setMotion("background-color 0.15s");
    paint();
    askState();
    return leaf;
}

function windowMark(shape, color) {
    return "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke="' + color +
        '" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="' + WINDOW_MARKS[shape] + '"/></svg>');
}

function windowKey(leaf, action) {
    const { left, width, center, move, name } = WINDOW_KEYS[action];
    const isClose = action === "close";
    let isOver = false;
    let isPressed = false;
    let shape = action;
    const key = startBox({ left, top: 0, width, height: HEAD_HEIGHT, color: "transparent", clickable: 1, role: "button", tabIndex: 0, aria: { label: tx(name) } });
        const mark = Icon({ left: center - left - WINDOW_MARK / 2, top: (HEAD_HEIGHT - WINDOW_MARK) / 2, width: WINDOW_MARK, height: WINDOW_MARK });
        mark.load(windowMark(shape, colors.text));
        mark.alt = "";
    endBox();
    if (!RESPECTS_MOTION.matches) mark.setMotion("opacity 0.15s, transform 0.15s");
    key.setFocusRing(colors.focus);
    key.tooltip = Tooltip({ target: key, hintText: tx(name), hintPosition: "bottom", styleName });

    key.showMark = (newShape, newName) => {
        shape = newShape;
        mark.load(windowMark(shape, colors.text));
        key.aria = { label: tx(newName) };
        key.tooltip.setHintText(tx(newName));
    };
    key.paint = strength => {
        const redGround = isPressed ? CLOSE_RED.pressed : CLOSE_RED.over;
        const ground = isClose ? redGround : colors.selected;
        key.color = isOver ? ground : "transparent";
        if (isClose) mark.load(windowMark(shape, isOver ? "#FFFFFF" : colors.text));
        mark.opacity = strength;
        mark.css = { transform: isOver ? move : "none" };
    };
    const press = () => {
        // WHY: a window that goes down takes the mouse with it, and no event says that it left the button
        if (action === "minimize") isOver = leaf.isOver = false;
        key.tooltip.hideHint();
        leaf.paint();
        Backend.windowControl(action);
    };
    key.onHoverChange((self, isOverNow) => {
        isOver = !!isOverNow;
        if (!isOver) isPressed = false;
        leaf.paint();
    });
    key.on("pointerdown", (self, event) => {
        isPressed = event.button === 0;
        leaf.paint();
    });
    key.on("pointerup", () => {
        isPressed = false;
        leaf.paint();
    });
    // WHY: as the buttons of the system, a click leaves the keyboard where it is: in the code
    key.on("mousedown", (self, event) => event.preventDefault());
    key.on("click", press);
    key.on("keydown", (self, event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        if (!event.repeat) press();
    });
    key.on("focus", () => leaf.paint());
    key.on("blur", () => leaf.paint());
    return key;
}
