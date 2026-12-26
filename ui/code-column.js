// Bismillah
// code-column.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// The code: the editor of the kit with the marks of the lesson over it. A number that is a measure can be dragged.
const CODE_LANGUAGE = "basicjs";
CodeEditor.languages[CODE_LANGUAGE] = {
    ...CodeEditor.languages.javascript,
    builtins: ["page", "basic", "random", "Box", "Button", "Icon", "Input", "Label", "HGroup", "VGroup", "startBox", "endBox", "endGroup", "println"],
};
const CODE_TEXT = { size: 12, line: 19, number: 11 };
const BIG_STEP = 10;            // a number dragged with Shift goes in these steps
const DRAG_STARTS_AT = 3;       // px: until then a press on a number is a click
const NAMING_NOTE = { column: 27, width: 172, gutter: 62 };     // gutter: the line numbers and an edge

function codeStyle() {
    return {
        box: { border: 0, round: 0 }, gutter: { lineColor: "transparent", fontSize: sized(CODE_TEXT.number) },
        text: { fontSize: sized(CODE_TEXT.size), lineHeight: sized(CODE_TEXT.line), fontFamily: FONT.code, paddingX: 6, paddingY: 12 },
    };
}

// on: { change(code), overNumber(call, number or null), dragNumber(call, number, value), endDrag(isChanged), solution(isTaken) }
function drawCodeColumn({ code, on }) {
    const column = startBox({ left: 0, top: 0, height: "100%", color: colors.ground });
        // BOX: The title bar
        dragsWindow(startBox({ left: 0, top: 0, width: "100%", height: HEAD_HEIGHT, color: "transparent", css: { borderBottom: "1px solid " + colors.line } }));
            columnTitle(tx("Code"), { left: EDGE, top: 12 });
            HGroup({ left: 0, top: 0, width: "100%", height: "100%", align: "right center", gap: 10, padding: [EDGE - 6, 0] });
                column.lblSaved = word("", { fontSize: 12, textColor: colors.soft, role: "status" });
                iconButton("undo", "Undo", () => column.editor.undo());
            endGroup();
        endBox();

        // CODE EDITOR: The code. WHY ownUndo: each run closes the frame of the page before it, and the window of macOS forgets
        // the undo of the browser then
        column.editor = CodeEditor({
            ownUndo: 1,
            styleName, left: 0, top: HEAD_HEIGHT, width: "100%", height: "calc(100% - " + HEAD_HEIGHT + "px)", language: CODE_LANGUAGE, value: code,
            ariaLabel: tx("Code"), completeWhileTyping: 0, style: codeStyle(), findTexts: findTexts(),
            onChange: () => {
                forgetMarks();
                if (!column.editor.isRenaming()) clearMarks("added", "naming");
                on.change(editor.getValue());
            },
            onCursorChange: () => placeNote(),
        });
    endBox();
    const { editor } = column;
    const marks = { call: [], number: [], stop: [], added: [], naming: [] };
    let numberAtMouse = null;   // { call, number, plate }
    let drag = null;            // { call, number, value, startX, hasMoved, tag }
    let note = null;            // { box, line }
    let calls = null;           // what CodeNumbers finds in the code of this moment

    const callsNow = () => calls ??= CodeNumbers.find(editor.getValue());
    const lineText = line => editor.getValue().split("\n")[line - 1] || "";
    const endOf = number => number.column + number.length;

    function clearMarks(...names) {
        for (const name of names) {
            marks[name].forEach(mark => mark.remove());
            marks[name] = [];
        }
    }

    function forgetMarks() {
        dropDrag();
        calls = null;
        numberAtMouse = null;
        note = null;
        clearMarks("call", "number", "stop");
    }

    const over = (group, make) => {
        const made = editor.createOverCode(make);
        marks[group].push(made);
        return made;
    };

    // *** A NUMBER THAT IS A MEASURE
    const measureColor = prop => colors.measure[prop] || colors.measure.size;

    // LABEL: The number on the color of its measure
    function drawPlate(group, number, value = number.value) {
        const place = editor.getPlaceOf(number.line, number.column);
        const end = editor.getPlaceOf(number.line, endOf(number));
        return over(group, () => Label({
            left: place.left - 2, top: place.top + 2, width: "auto", height: place.height - 4, plainText: String(value), textColor: colors.onInk, color: measureColor(number.prop),
            round: 2, fontFamily: FONT.code, fontSize: sized(CODE_TEXT.size), lineHeight: place.height - 4 + "px", css: { minWidth: end.left - place.left + 4 + "px", paddingLeft: "2px", whiteSpace: "pre", boxSizing: "border-box" },
        }));
    }

    // Every number of the call an object of the page was made with
    column.showCall = line => {
        clearMarks("call");
        const call = callsNow().find(item => line >= item.line && line <= item.endLine);
        if (!call) return null;
        const first = editor.getPlaceOf(call.line);
        over("call", () => Box({ left: -6, top: first.top, width: 3, height: (call.endLine - call.line + 1) * first.height, color: colors.focus }));
        call.values.forEach(value => drawPlate("call", value, value.text));
        return call;
    };
    column.hideCall = () => clearMarks("call");

    function numberUnder(event) {
        const letter = editor.getPositionAt(event.clientX, event.clientY);
        if (!letter) return null;
        for (const call of callsNow()) {
            const number = call.numbers.find(item => item.line === letter.line && letter.column >= item.column && letter.column < endOf(item));
            if (number) return { call, number };
        }
        return null;
    }

    function leaveNumber() {
        if (!numberAtMouse) return;
        numberAtMouse = null;
        clearMarks("number");
        on.overNumber(null, null);
    }

    editor.on("pointermove", (self, event) => {
        if (drag || event.buttons) return;
        if (numberAtMouse?.plate.elem.contains(event.target)) return;
        const found = numberUnder(event);
        if (!found) {
            leaveNumber();
            return;
        }
        clearMarks("number");
        const plate = drawPlate("number", found.number);
        plate.props({ clickable: 1, css: { cursor: "ew-resize", touchAction: "none" } });
        plate.on("pointerdown", (its, press) => startDrag(press));
        numberAtMouse = { ...found, plate };
        on.overNumber(found.call, found.number);
    });
    editor.on("pointerleave", () => { if (!drag) leaveNumber(); });
    editor.listenTo(editor.textareaElem, "scroll", () => { if (!drag) leaveNumber(); });

    function startDrag(event) {
        if (event.button !== 0) return;
        event.preventDefault();
        drag = { ...numberAtMouse, value: numberAtMouse.number.value, startX: event.clientX, startY: event.clientY, hasMoved: false, tag: null };
        numberAtMouse.plate.elem.setPointerCapture(event.pointerId);
    }

    function moveDrag(event) {
        if (!drag) return;
        const distance = Math.round(event.clientX - drag.startX);
        if (!drag.hasMoved && Math.abs(distance) < DRAG_STARTS_AT) return;
        drag.hasMoved = true;
        const { number, call } = drag;
        const exact = number.value + distance;
        const value = event.shiftKey ? Math.round(exact / BIG_STEP) * BIG_STEP : exact;
        if (value === drag.value) return;
        drag.value = value;
        drag.plate.plainText = String(value);
        showDragTag();
        on.dragNumber(call, number, value);
    }

    // GROUP: 325 → 290, and how to go back
    function showDragTag() {
        const { number, value } = drag;
        const place = editor.getPlaceOf(number.line, number.column);
        drag.tag?.remove();
        drag.tag = over("number", () => {
            const tag = HGroup({ left: place.left, top: place.top + place.height + 4, hug: 1, height: sized(28), align: "left center", gap: 12, padding: [10, 0], round: 4,
                color: colors.ground, border: 1, borderColor: colors.line, boxShadow: "0 4px 12px rgba(0,0,0,.14)" });
                word(number.value + " → " + value, { fontFamily: FONT.code, ...reading(12, 18) });
                word(tx("Esc: back to {value}", { value: number.value }), { ...reading(12, 18), textColor: colors.soft });
            endGroup();
            return tag;
        });
    }

    // WHY: the code has changed under a number that is still held, so its place is not the one of the number any more
    function dropDrag() {
        if (!drag) return;
        drag = null;
        on.endDrag(true);
    }

    function endDrag(isKept) {
        if (!drag) return;
        const { call, number, value, hasMoved, startX, startY } = drag;
        drag = null;
        if (!hasMoved) {
            const letter = editor.getPositionAt(startX, startY);
            leaveNumber();
            column.placeCaret(number.line, letter ? Math.min(letter.column, endOf(number)) : endOf(number));
            return;
        }
        const isChanged = isKept && value !== number.value;
        // WHY before the number is left: the page answers with its measure, which would stay over it
        if (!isChanged) on.dragNumber(call, number, number.value);
        leaveNumber();
        on.endDrag(isChanged);
        if (isChanged) column.replace(number, String(value));
    }

    column.listenTo(window, "pointermove", (self, event) => moveDrag(event));
    column.listenTo(window, "pointerup", () => endDrag(true));
    column.listenTo(window, "pointercancel", () => endDrag(false));
    column.listenTo(window, "keydown", (self, event) => {
        if (!drag || event.key !== "Escape") return;
        event.preventDefault();
        event.stopImmediatePropagation();
        endDrag(false);
    }, true);

    // *** WHAT WENT WRONG, under its line
    // stop: { line, name, text, detail, tone: "danger" or "amber" }; name: the word to mark, "": the whole line
    column.showStop = stop => {
        clearMarks("stop");
        note = null;
        if (!stop.line) return;
        const text = lineText(stop.line);
        const [start, length] = markedPart(text, stop.name);
        const from = editor.getPlaceOf(stop.line, start + 1);
        const to = editor.getPlaceOf(stop.line, start + length + 1);
        over("stop", () => Box({ left: from.left, top: from.top + from.height - 3, width: Math.max(7, to.left - from.left), height: 2, color: colors[stop.tone] }));
        const box = over("stop", () => drawNote(stop));
        note = { box, line: stop.line };
        placeNote();
    };
    column.clearStop = () => {
        note = null;
        clearMarks("stop");
    };

    function markedPart(text, name) {
        const trimmed = text.trim();
        const whole = [text.length - text.trimStart().length, trimmed.length];
        if (!name) return whole;
        const last = name.split(".").pop();
        const at = CodeTokens.of(text).find(token => token.text === last)?.at ?? text.indexOf(name);
        return at < 0 ? whole : [at, at === text.indexOf(name) ? name.length : last.length];
    }

    function drawNote({ text, detail, tone }) {
        const box = HGroup({ left: 0, top: 0, width: "calc(100% - " + EDGE + "px)", height: "auto", align: "left top", gap: 10, padding: [12, 9], round: 4, color: colors[tone + "Tint"], role: "alert" });
            sign("warning", colors[tone], 16).css = { marginTop: sized(21) / 2 - 8 + "px" };
            VGroup({ width: "100%", height: "auto", align: "left top", gap: 2, shrink: 1 });
                sentence(text, reading(13, 21));
                if (detail) Label({ width: "100%", height: "auto", plainText: detail, fontFamily: FONT.code, ...reading(11, 16), textColor: colors.soft });
            endGroup();
        endGroup();
        return box;
    }

    // Under its line; over it when the person may be writing in a line it covers, or when the code ends before it does
    // (WHY: the view scrolls to the last line and no further, so the rest of the note could never be seen)
    function placeNote() {
        if (!note) return;
        const place = editor.getPlaceOf(note.line);
        const { height } = note.box;
        const coveredLines = Math.ceil((height + 6) / place.height);
        const below = place.top + place.height + 4;
        const above = place.top - height - 4;
        const isCursorIn = (first, last) => editor.cursorLine >= first && editor.cursorLine <= last;
        const isOnCursor = isCursorIn(note.line + 1, note.line + coveredLines);
        const isCut = below + height > editor.textareaElem.scrollHeight - editor.style.text.paddingY;
        const isAboveFree = above >= 0 && !isCursorIn(note.line - coveredLines, note.line - 1);
        note.box.top = (isOnCursor || isCut) && isAboveFree ? above : below;
    }

    // *** A NEW PIECE
    // code: with the piece in it, lines: the numbers of its lines. name: the word the person writes now, or ""
    column.addPiece = ({ code: newCode, lines, name }) => {
        column.change(newCode);
        lines.forEach(line => over("added", () => markedLine(editor, line)));
        const places = name ? CodeInsert.placesOf(newCode, name, lines) : [];
        // WHY not its `let`: the name is written where the piece is made, its `let` may be far above
        const main = places.findIndex(({ line }) => !/^let\b/.test(lineText(line)));
        if (main >= 0) startNaming([...places.slice(main), ...places.slice(0, main)], name);
        else column.placeCaret(lines.at(-1), lineText(lines.at(-1)).length + 1);
    };

    function startNaming(places, name) {
        const isBegun = editor.startRename(places, name.length, () => clearMarks("added", "naming"));
        if (isBegun) over("naming", () => drawNamingNote(places));
    }

    // GROUP: What the selected name is for, at the right of the code under its line
    function drawNamingNote([{ line }, ...others]) {
        const place = editor.getPlaceOf(line, NAMING_NOTE.column);
        const text = others.length > 1 ? tx("Write its name: it changes everywhere") : tx("Write its name: it changes in both places");
        const note = VGroup({ left: 0, top: place.top + place.height + 6, width: sized(NAMING_NOTE.width), height: "auto", align: "left top", gap: 1, padding: [11, 8], round: 4,
            color: colors.ground, border: 1, borderColor: colors.line, boxShadow: "0 4px 12px rgba(0,0,0,.14)", role: "status" });
            Label({ width: "100%", height: "auto", plainText: text, ...reading(12, 18), textColor: colors.text });
            word(tx("Enter: done"), { ...reading(12, 18), textColor: colors.soft });
        endGroup();
        note.left = Math.max(0, Math.min(place.left, editor.width - sized(NAMING_NOTE.width) - NAMING_NOTE.gutter));
        return note;
    }

    // *** THE SOLUTION: the code as it would be, its new lines on a ground of their own, until it is taken or left
    column.showSolution = (merged, newLines, note = "") => {
        column.hideSolution();
        forgetMarks();
        column.solution = createIn(column, () => {
            const cover = startBox({ left: 0, top: HEAD_HEIGHT, width: "100%", height: "calc(100% - " + HEAD_HEIGHT + "px)", color: colors.ground, clickable: 1 });
                cover.view = CodeEditor({ styleName, left: 0, top: 0, width: "100%", height: "100%", language: CODE_LANGUAGE, value: merged, readOnly: 1, style: { ...codeStyle(), activeLine: { color: "transparent" } }, ariaLabel: tx("The solution") });
                cover.view.createOverCode(() => {
                    newLines.forEach(index => markedLine(cover.view, index + 1));
                });
                const foot = VGroup({ left: 0, bottom: 0, width: "100%", height: "auto", align: "left top", clipContent: 0, css: { borderTop: "1px solid " + colors.line } });
                    if (note) sentence(note, { ...reading(13, 20), role: "status", css: { padding: "10px " + EDGE + "px 0" } });
                    HGroup({ width: "100%", height: 56, align: "left center", justify: "space-between", padding: [EDGE, 0], gap: 8, clipContent: 0 });
                        button("I will write it", () => on.solution(false));
                        cover.btnTake = button("Put it into my code", () => on.solution(true), { look: "primary" });
                    endGroup();
                endGroup();
                const fitView = () => { cover.view.height = "calc(100% - " + foot.height + "px)"; };
                foot.onResize(fitView);
                fitView();
            endBox();
            return cover;
        });
        if (newLines.length) column.solution.view.scrollToLine(Math.max(1, newLines[0] - 3));
        column.solution.btnTake.elem.focus({ preventScroll: true });
    };
    column.hideSolution = () => {
        column.solution?.remove();
        column.solution = null;
    };

    // *** THE CODE
    const indexOf = (line, col) => editor.getValue().split("\n").slice(0, line - 1).reduce((sum, text) => sum + text.length + 1, 0) + col - 1;

    column.placeCaret = (line, col) => {
        const at = indexOf(line, col);
        editor.goToLine(line);
        editor.textareaElem.setSelectionRange(at, at);
    };
    // One step of undo
    column.replace = ({ line, column: col, length }, text) => {
        const at = indexOf(line, col);
        editor.focusEditor();
        editor.textareaElem.setSelectionRange(at, at + length);
        editor.insertText(text);
    };
    // The whole code, as one step of undo: only the part that differs is written
    column.change = newCode => {
        const old = editor.getValue();
        let start = 0;
        while (start < old.length && old[start] === newCode[start]) start++;
        let same = 0;
        while (same < Math.min(old.length, newCode.length) - start && old[old.length - 1 - same] === newCode[newCode.length - 1 - same]) same++;
        editor.focusEditor();
        editor.textareaElem.setSelectionRange(start, old.length - same);
        editor.insertText(newCode.slice(start, newCode.length - same));
    };
    // Another step: a new text with a new undo
    column.open = newCode => {
        column.hideSolution();
        forgetMarks();
        clearMarks("added", "naming");
        editor.setValue(newCode, 1);
        column.goToPlace();
    };
    // The empty line under the comment that says where to write
    column.goToPlace = () => {
        const index = editor.getValue().split("\n").findIndex(text => WRITE_HERE.test(text));
        if (index >= 0) column.placeCaret(index + 2, lineText(index + 2).length + 1);
        else editor.focusEditor();
    };
    // Another size of the texts: the undo of the code stays
    column.fitText = stop => {
        editor.setTextSize(sized(CODE_TEXT.size), sized(CODE_TEXT.line));
        leaveNumber();
        editor.endRename();
        clearMarks("call", "added", "naming");
        if (stop) column.showStop(stop);
    };
    column.goToLine = line => editor.goToLine(line);
    column.wordAtCaret = () => {
        const before = editor.getValue().slice(0, editor.textareaElem.selectionStart).split("\n");
        const text = lineText(before.length);
        const at = before.pop().length;
        return CodeTokens.of(text).find(token => CodeTokens.isName(token) && at >= token.at && at <= token.at + token.text.length)?.text || "";
    };
    column.showSaved = state => { column.lblSaved.plainText = { saved: tx("Saved"), saving: "", failed: tx("Not saved") }[state]; };
    return column;
}

// A line that has come into the code, on a ground of its own. One box, as createOverCode gives
function markedLine(editor, line) {
    const { top, height } = editor.getPlaceOf(line);
    return Box({ left: -6, top, width: 4000, height, color: Alpha(colors.focus, .16), css: { borderLeft: "3px solid " + colors.focus, boxSizing: "border-box" } });
}

function findTexts() {
    return { find: tx("Find"), replace: tx("Replace with"), matchCase: tx("Match case"), wholeWord: tx("Whole word"), previous: tx("Previous"), next: tx("Next"),
        showReplace: tx("Replace"), close: tx("Close"), replaceOne: tx("Replace"), replaceAll: tx("Replace all"), count: "{index} / {count}", none: tx("No results"), replaced: tx("{count} replaced") };
}
