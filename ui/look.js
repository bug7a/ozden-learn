// Bismillah
// look.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// The looks of the window and its small parts (the design: _designs/ozden-learn.htm of OzdenUI).
// measure: the colors of a number in the code and of its measure on the page. Not green, amber or red: those say how a
// check went.
const LOOKS = {
    minimal: {
        ground: "#FFFFFF", side: "#F6F7F8", corner: "#E7E9EB", ink: "#1F1F1F", onInk: "#FFFFFF",
        text: Black(.85), soft: Black(.58), faint: Black(.42), line: Black(.20), grid: Black(.08),
        focus: "#3D8BD9", selected: Black(.06), tint: "#E2EFFC",
        green: "#187958", greenOver: "#126548", amber: "#925906", amberTint: "#FFF3DC", danger: "#C24A36", dangerTint: "#FCEBE8",
        measure: { left: "#2467B8", top: "#7A45B0", size: "#B0386F" },
    },
    minimalDark: {
        ground: "#1A1A19", side: "#232423", corner: "#333533", ink: "#EDEDEB", onInk: "#1A1A19",
        text: White(.88), soft: White(.60), faint: White(.42), line: White(.18), grid: White(.08),
        focus: "#7FB6DE", selected: White(.08), tint: "#263E54",
        green: "#7FE3B5", greenOver: "#9BEBC6", amber: "#F0B56A", amberTint: "#3A2E1B", danger: "#FF9F93", dangerTint: "#402421",
        measure: { left: "#8CC4EE", top: "#C9A8F5", size: "#F29AC4" },
    },
};
const FONT = { normal: "opensans", bold: "opensans-bold", code: "Menlo, Consolas, 'DejaVu Sans Mono', monospace" };
const HEAD_HEIGHT = 44;         // the title bar of every column, on one line with the buttons of the window
const EDGE = 18;                // from the edge of a column to what is in it
const IS_MAC = navigator.platform.startsWith("Mac");
const RESPECTS_MOTION = matchMedia("(prefers-reduced-motion: reduce)");

// How large the texts to read and the code are. "window": it follows the width of the window (from: px)
const TEXT_SIZES = [{ key: "normal", scale: 1, from: 0 }, { key: "large", scale: 7 / 6, from: 1440 }, { key: "larger", scale: 4 / 3, from: 1900 }];

let styleName = "minimal";
let colors = LOOKS.minimal;
let textSize = TEXT_SIZES[0];

const systemIsDark = matchMedia("(prefers-color-scheme: dark)");

function useLook() {
    const theme = Progress.get("theme");
    const ofSystem = systemIsDark.matches ? "minimalDark" : "minimal";
    styleName = theme === "system" ? ofSystem : theme;
    colors = LOOKS[styleName];
    textSize = textSizeNow();
    page.color = colors.ground;
    document.documentElement.lang = Progress.get("language");
    Backend.ground(colors.ground);
    Backend.theme(theme);
    Backend.language(Progress.get("language"));
}

// *** THE SIZE OF THE TEXTS
function textSizeNow() {
    const chosen = Progress.get("textSize");
    return TEXT_SIZES.find(({ key }) => key === chosen) || TEXT_SIZES.findLast(({ from }) => page.width >= from);
}

const sized = value => Math.round(value * textSize.scale);
// The size of a text that is read, and of its line
const reading = (fontSize, lineHeight) => ({ fontSize: sized(fontSize), lineHeight: sized(lineHeight) + "px" });

// *** ICONS: lines on a paper of 24 x 24
const PATHS = {
    check: "M4 12l5 5L20 6", right: "M4 12h16m-6-6 6 6-6 6", back: "M15 5l-7 7 7 7", down: "M6 9l6 6 6-6", close: "M6 6l12 12M18 6L6 18",
    settings: "M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7zM13 15h4v4h-4z", warning: "M12 3.5L2.5 20h19zM12 10v4.5M12 17v.2",
    book: "M12 6.5Q9 4 3 4.5v14q6-.5 9 2 3-2.500 9-2v-14q-6-.5-9 2zM12 6.500v14", again: "M20 5v5h-5M20 10a8.200 8.200 0 1 0 .5 4",
    large: "M14 4h6v6M20 4l-6 6M10 20H4v-6M4 20l6-6", undo: "M9 14l-5-5 5-5M4 9h10q6 0 6 6t-6 6h-3",
    hint: "M9 18h6M10 21h4M8.500 15q-2.500-2-2.500-5.500a6 6 0 0 1 12 0q0 3.500-2.500 5.500z", save: "M12 4v11m-5-5 5 5 5-5M4 20h16",
    star: "M12 4v16M4 12h16M6.500 6.500l11 11M17.500 6.500l-11 11",
    // The pieces of a page (pieces.js)
    box: "M4 6h16v12H4z", label: "M5 8V5h14v3M12 5v14M9 19h6", button: "M6.500 7h11a4 4 0 0 1 4 4v2a4 4 0 0 1-4 4h-11a4 4 0 0 1-4-4v-2a4 4 0 0 1 4-4zM8.500 12h7",
    input: "M3 7h18v10H3zM7 10v4", picture: "M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 4M15.500 9v.1", press: "M5 4l13.500 8-6 1.500L9 19.500z",
    clock: "M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 1 0 0-17zM12 7.500V12l3 2", branch: "M12 4v5M12 9l-6 6v5M12 9l6 6v5",
    die: "M5 5h14v14H5zM9 9v.1M12 12v.1M15 15v.1", plus: "M12 5v14M5 12h14", trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13", folder: "M3 6h6l2 2h10v11H3z",
    // About (about.js)
    open: "M14 4h6v6M20 4L10 14M10 5H4v15h15v-6", next: "M9 5l7 7-7 7", lock: "M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3M12 14v3",
};

function lineIcon(name, color) {
    return "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="' + color +
        '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + PATHS[name] + '"/></svg>');
}

// An icon; in a group it takes no left and top
function sign(name, color, size = 16, place = {}) {
    const icon = Icon({ width: size, height: size, shrink: 0, ...place });
    icon.load(lineIcon(name, color));
    icon.alt = "";
    return icon;
}

// *** TEXTS
// A text in a group: as wide as its words
function word(value, props = {}) {
    return Label({ plainText: value, width: "auto", height: "auto", fontSize: 13, lineHeight: "18px", fontFamily: FONT.normal, textColor: colors.text, shrink: 0,
        css: { whiteSpace: "pre" }, ...props });
}

// A title as wide as its box: a long one goes on in a second line
function heading(value, props = {}) {
    return word(value, { width: "100%", fontFamily: FONT.bold, css: { whiteSpace: "pre-wrap", overflowWrap: "anywhere" }, ...props });
}

// A sentence as wide as its box, its `code` in a soft plate. A word the handbook knows opens it there.
function sentence(value, { onWord = null, ...props } = {}) {
    const label = Label({ text: sentenceHtml(value, !!onWord), width: "100%", height: "auto", ...reading(14, 22), fontFamily: FONT.normal, textColor: colors.text, ...props });
    if (onWord) label.on("click", (self, event) => openWordAt(event, onWord));
    if (onWord) label.on("keydown", (self, event) => { if (event.key === "Enter") openWordAt(event, onWord); });
    return label;
}

function openWordAt(event, onWord) {
    const plate = event.target.closest("[data-word]");
    if (plate) onWord(plate.dataset.word);
}

const SHORT_CODE = 16;          // letters: a code up to here stays on one line, as { }
function sentenceHtml(value, opensWords) {
    const plate = "font-family:" + FONT.code + ";font-size:.9em;padding:1px 4px;border-radius:3px;background:" + colors.selected;
    // WHY a space that does not break: "50 px" and "5 + 2 = 7" are read as one thing
    const kept = basic.escapeHtml(value).replace(/(\d) (px\b|[+=×] )/g, "$1\u00a0$2").replace(/([+=×]) (\d)/g, "$1\u00a0$2");
    return kept.replace(/`([^`]+)`/g, (whole, code) => {
        const entry = opensWords ? BookEntries.keyIn(code) : "";
        const link = entry ? ' data-word="' + entry + '" role="link" tabindex="0"' : "";
        return "<span" + link + ' style="' + plate + (entry ? ";cursor:pointer;pointer-events:auto" : "") + (code.length <= SHORT_CODE ? ";white-space:nowrap" : ";overflow-wrap:anywhere") + '">' + code + "</span>";
    });
}

function columnTitle(value, props = {}) {
    return word(value, { fontSize: 15, lineHeight: "20px", fontFamily: FONT.bold, ...props });
}

// A text that ends with "..." says the whole of it when the pointer is over it
function tellsWholeText(label, value) {
    let bubble = null;
    label.clickable = 1;
    label.onHoverChange((self, isOver) => {
        bubble?.remove();
        bubble = isOver && label.elem.scrollWidth > label.elem.clientWidth ? label.own(Tooltip.show(label, value, Tooltip.looks[styleName], "bottom")) : null;
    });
}

// An object of the page that is pressed as a button is, also with the keyboard
function makePressable(object, action, { role = "button" } = {}) {
    object.props({ clickable: 1, cursor: "pointer", role, tabIndex: 0 });
    object.setFocusRing(colors.focus);
    object.on("click", action);
    object.on("keydown", (self, event) => {
        if (event.target !== object.elem || event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        action();
    });
}

// *** BUTTONS
const BUTTON_LOOKS = {
    line: () => ({}),
    primary: () => ({ tone: styleName === "minimal" ? "ink" : "inkDark" }),
    // The one green button: the way to the next step
    next: () => ({ style: {
        box: { color: colors.green, borderColor: colors.green }, hover: { color: colors.greenOver, borderColor: colors.greenOver }, label: { textColor: colors.onInk },
    } }),
};

// look: a key of BUTTON_LOOKS. iconAfter: the icon stands after the text
function button(text, onClick, { icon = "", iconAfter = "", look = "line", height = 30, ...params } = {}) {
    const ink = look === "line" ? colors.text : colors.onInk;
    const { style = {}, ...ofLook } = BUTTON_LOOKS[look]();
    const name = icon || iconAfter;
    const made = SmartButton({
        styleName, height, labelText: tx(text), onClick, iconFile: name ? lineIcon(name, ink) : "",
        style: { ...style, icon: { width: 14, height: 14, filter: "none", opacity: 1 } }, ...ofLook, ...params,
    });
    if (iconAfter) made.layout.css = { flexDirection: "row-reverse" };
    return made;
}

// A button of a title bar: an icon with its name in a hint
function iconButton(icon, name, onClick, params = {}) {
    const made = SmartButton({
        styleName, width: 28, height: 28, labelText: "", ariaLabel: tx(name), iconFile: lineIcon(icon, colors.soft), onClick,
        style: { box: { borderColor: "transparent" }, disabled: { borderColor: "transparent" }, icon: { width: 17, height: 17, filter: "none", opacity: 1 } }, ...params,
    });
    made.tooltip = Tooltip({ target: made, hintText: tx(name), hintPosition: "bottom", styleName });
    return made;
}

// A part of a title bar that moves the window; a second press makes it large or gives its size back
const DOUBLE_PRESS = 400;       // ms
const TITLE_DRAG_START = 4;     // px
const HAS_OWN_PRESS = 'button, input, [role="button"], [role="tab"], [role="link"]';
function dragsWindow(box) {
    let pressedAt = -Infinity;     // WHY not 0: the first press of a page that has just opened would be the second one
    let start = null;
    box.clickable = 1;
    box.on("mousedown", (self, event) => {
        if (event.button !== 0 || event.target.closest(HAS_OWN_PRESS)) return;
        // WHY a time of its own: the system takes the release of the first press for the drag, so no dblclick comes
        if (event.timeStamp - pressedAt < DOUBLE_PRESS) {
            pressedAt = -Infinity;
            start = null;
            Backend.windowControl("maximize");
            return;
        }
        pressedAt = event.timeStamp;
        start = { x: event.clientX, y: event.clientY };
        if (IS_MAC) beginDrag();
    });
    // WHY not at the press on the other systems: a drag that begins there takes the next press too
    box.listenTo(window, "mousemove", (self, event) => {
        if (!start) return;
        if (!(event.buttons & 1)) start = null;
        else if (Math.abs(event.clientX - start.x) + Math.abs(event.clientY - start.y) >= TITLE_DRAG_START) beginDrag();
    });
    const beginDrag = () => {
        start = null;
        Backend.dragTitle();
    };
    return box;
}

// The edge of a page of a learner, over the page. WHY not a line around it: gray between sky blue and white is a tone between the
// two, and the edge looks blurred. Over the page it is a darker tone of its color (a lighter one in the dark window)
function drawPageEdge(round = 4) {
    return Box({ left: 0, top: 0, width: "100%", height: "100%", color: "transparent", round, boxShadow: "inset 0 0 0 1px " + colors.line });
}

function rule(place) {
    return Box({ color: colors.line, ...place });
}
