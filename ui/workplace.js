// Bismillah
// workplace.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// What a lesson and an own project share: the code in the middle, its page at the right, and what goes between them. The
// left column and what stands under the page are of the screen (lesson-screen.js, own-screen.js).
const TYPING_REST = 350;        // ms after the last letter: the code runs
const MISTAKE_REST = 1400;      // ms after the last letter: a mistake is shown. WHY later: half a word is no mistake yet
const LEFT_WIDTH = 292;
const NARROW_LEFT_WIDTH = 256;
const MOST_LEFT_PART = .3;      // of the window, also with larger texts
const RESULT_WIDTH = { least: 340, most: 636, part: .35 };
const EVERY_MEASURE = ["left", "top", "width", "height"];

// source: what the page of the code is made of (runner.js), and its size.
// drawLeft(place): makes the left column. drawUnder(): what stands under the page while the code runs.
// stepToCheck(): the step whose checks look at the page, or -1.
// on: { change(), shown(), checked(results, code), dragged(code), endDrag(isChanged), refreshLeft(), solution(isTaken), overObject(object), objects(rows) }
// The answer, place: { code, example, stop, slip, book, codeColumn, leftColumn, resultColumn, runner, ... }:
//     example: the word whose example is on the page, or "". stop: the mistake that is shown, or null. slip: a name that is
//     written wrong while the page runs (Spelling), or null: only a note under its line, nothing waits for it.
//     book: null, "" (the list of the words) or a word
function createWorkplace(root, { code, source, drawLeft, drawUnder, stepToCheck = () => -1, on }) {
    const place = { code, example: "", stop: null, slip: null, book: null, run, open, showObjects, hideObjects, openBook, closeBook, tryExample, leaveExample, refreshUnder };
    let typedAt = 0;
    let isExampleShown = false; // the page that is seen is the one of an example: also for a while after it is left
    let isExampleComing = false;
    let cancelRun = null;
    let cancelStop = null;
    let overNumber = 0;         // the last question about a measure: an older answer is dropped

    // *** THE COLUMNS
    const codeColumn = place.codeColumn = drawCodeColumn({ code, on: {
        change(newCode) {
            place.code = newCode;
            typedAt = Date.now();
            forgetNote();
            on.change();
            leaveExample();
            runSoon();
        },
        overNumber: showNumber,
        dragNumber: dragNumber,
        endDrag: isChanged => on.endDrag?.(isChanged),
        solution: isTaken => on.solution?.(isTaken),
    } });
    const leftColumn = place.leftColumn = drawLeft(place);
    const resultColumn = place.resultColumn = drawResultColumn({ size: source.size, on: { again: () => run(), settings: openSettings } });
    const runner = place.runner = Runner.create({ stage: resultColumn.stage, source, on: {
        shown() {
            isExampleShown = isExampleComing;
            forgetNote();
            codeColumn.clearStop();
            resultColumn.showOver({ isOld: false, hasRun: true, isExample: isExampleShown, measured: null });
            on.shown?.();
            refreshUnder();
            if (!place.example) whenTypingRests(showSlip);
        },
        stopped: (message, isOpening = false) => whenTypingRests(() => showStop(message, isOpening)),
        checked: (results, checkedCode) => on.checked?.(results, checkedCode),
        objects: rows => on.objects?.(rows),
        over(object) {
            const isMine = object && !isExampleShown;
            if (isMine) showObjects([object], object.line);
            else hideObjects();
            on.overObject?.(isMine ? object : null);
        },
    } });
    drawWindowButtons();

    // *** THE CODE RUNS
    function runSoon() {
        cancelRun?.();
        cancelRun = root.after(TYPING_REST, run);
    }

    function run() {
        cancelRun?.();
        const stepIndex = stepToCheck();
        isExampleComing = !!place.example;
        if (place.example) runner.run({ code: BookEntries.pageOf(place.example), stepIndex, folder: "handbook", isChecked: false });
        else runner.run({ code: place.code, stepIndex, isChecked: stepIndex >= 0 });
    }

    // Another code in the place of the one that is there
    function open(newCode) {
        place.code = newCode;
        codeColumn.open(newCode);
    }

    // *** WHAT IS WRONG IN THE CODE
    function whenTypingRests(show) {
        cancelStop?.();
        cancelStop = root.after(Math.max(0, MISTAKE_REST - (Date.now() - typedAt)), show);
    }

    function forgetNote() {
        cancelStop?.();
        place.stop = null;
        place.slip = null;
    }

    function showSlip() {
        const slip = Spelling.find(place.code);
        if (!slip || codeColumn.solution) return;
        const text = tx("`{name}` changes nothing: there is no such name. Is it `{meant}`?", slip);
        place.slip = { line: slip.line, name: slip.name, text, detail: "", tone: "amber" };
        codeColumn.showStop(place.slip);
    }

    function showStop(message, isOpening) {
        const stop = place.stop = stopOf(message, place.code, isOpening);
        codeColumn.showStop(stop);
        if (isExampleShown && !place.example) {
            // WHY: the example would be taken for the last page of the person's own code
            runner.clear();
            isExampleShown = false;
            resultColumn.showOver({ hasRun: false, isExample: false, measured: null });
        }
        resultColumn.showOver({ isOld: true });
        refreshUnder();
    }

    // *** THE NUMBERS OF THE CODE ON THE PAGE
    // What one line of the code has made, on the page and in the code
    function showObjects(objects, line) {
        const call = codeColumn.showCall(line);
        const props = call ? call.values.map(value => value.prop) : EVERY_MEASURE;
        resultColumn.showOver({ measured: objects.length ? { objects, props, name: call?.name || "" } : null });
    }
    function hideObjects() {
        codeColumn.hideCall();
        resultColumn.showOver({ measured: null });
    }

    async function showNumber(call, number, set = null) {
        const asked = ++overNumber;
        if (!call || isExampleShown) {
            resultColumn.showOver({ measured: null });
            return;
        }
        const object = await runner.measure({ first: call.line, last: call.endLine, set });
        if (asked !== overNumber) return;
        resultColumn.showOver({ measured: object ? { objects: [object], props: [number.prop], name: call.name } : null });
    }

    // The page follows the mouse; the code is written when the number is let go
    function dragNumber(call, number, value) {
        showNumber(call, number, { prop: number.prop, value });
        const lines = place.code.split("\n");
        const text = lines[number.line - 1];
        lines[number.line - 1] = text.slice(0, number.column - 1) + value + text.slice(number.column - 1 + number.length);
        on.dragged?.(lines.join("\n"));
    }

    // *** THE HANDBOOK. word: null (the one at the caret), "" (the list) or a word
    function openBook(word) {
        place.book = word === null ? BookEntries.keyIn(codeColumn.wordAtCaret()) : word;
        leaveExample({ runs: true });
        on.refreshLeft();
    }
    function closeBook() {
        place.book = null;
        leaveExample({ runs: true });
        on.refreshLeft();
    }
    function tryExample(word) {
        place.example = word;
        run();
        refreshUnder();
    }
    function leaveExample({ runs = false } = {}) {
        if (!place.example) return;
        place.example = "";
        refreshUnder();
        if (runs) run();
    }

    // *** UNDER THE PAGE
    function refreshUnder() {
        const { stop } = place;     // WHY: while the person writes there is none, and the words of the last one are still there
        if (place.example) resultColumn.showUnder(() => drawExampleUnder(place.example, () => leaveExample({ runs: true })));
        else if (stop) resultColumn.showUnder(() => drawStopUnder(stop, { goToLine: () => codeColumn.goToLine(stop.line), again: run }));
        else resultColumn.showUnder(drawUnder);
    }

    // *** THE SIZES AND THE KEYS
    function placeColumns() {
        const leftWidth = Math.min(sized(page.width < 1040 ? NARROW_LEFT_WIDTH : LEFT_WIDTH), Math.round(page.width * MOST_LEFT_PART));
        const resultWidth = Math.round(basic.clamp(page.width * RESULT_WIDTH.part, RESULT_WIDTH.least, RESULT_WIDTH.most));
        leftColumn.width = leftWidth;
        codeColumn.props({ left: leftWidth, width: page.width - leftWidth - resultWidth });
        resultColumn.place(page.width - resultWidth, resultWidth);
    }

    root.listenTo(window, "keydown", (self, event) => {
        if (event.key === "F1") {
            event.preventDefault();
            openBook(null);
        } else if (event.key === "Escape" && resultColumn.isLarge()) {
            resultColumn.closeLarge();
        }
    });
    root.onPageResize(placeColumns);
    root.fitText = () => {
        placeColumns();
        codeColumn.fitText(place.stop || place.slip);
        on.refreshLeft();
        refreshUnder();
    };
    Progress.onState(state => codeColumn.showSaved(state));
    root.whenRemoved = () => {
        Progress.onState(() => {});
        runner.close();
    };
    placeColumns();
    return place;
}

// What a stop of the code says: { line, name, text, detail, tone, title, advice }. isOpening: Runner.create()
function stopOf(message, code, isOpening) {
    if (message.ozdenLearn === "broken") return { line: 0, tone: "danger", title: tx("The app could not look at the page"), 
        advice: message.isFileMissing ? tx("A file of the app did not come. Look at your internet connection, then run it again.") : message.text };
    if (message.ozdenLearn === "loop") {
        const { text, detail } = Mistakes.explainLoop(message);
        return { line: message.line, name: "", text, detail, tone: "amber", title: tx("The code was stopped at line {line}", { line: message.line }),
            advice: message.isOfList ? tx("This loop goes through a list. When something in it adds to the same list, the loop has no end.")
                : tx("A loop goes on while its question is true. Something in it must change the answer.") };
    }
    const { text, name, line } = Mistakes.explain(message, code);
    return { line, name, text, detail: message.text, tone: "danger", title: line ? tx("The code stopped at line {line}", { line }) : tx("The code stopped"),
        advice: whatRan(message, isOpening) };
}

function whatRan(message, isOpening) {
    if (Mistakes.isNeverBegun(message)) return tx("No line ran: the code is read to its end before it begins. Mend it and it runs again by itself.");
    // WHY: the lines that ran are not seen, the page may even be empty
    if (isOpening) return tx("The lines before it ran, the ones after it did not. The page changes only when all of the code has run. Mend it and the code runs again by itself.");
    return tx("The lines before it ran, the ones after it did not. Mend it and the code runs again by itself.");
}

// *** UNDER THE PAGE: each of them answers its main button
// The words scroll when the window is low; the buttons stay at the bottom, note (when there is one) over them
const UNDER_FOOT = 42;
const UNDER_NOTE = 28;
function drawUnderParts({ words, left = () => {}, right = () => null, note = null, gap = 14 }) {
    const foot = UNDER_FOOT + (note ? UNDER_NOTE : 0);
    startBox({ left: 0, top: 0, width: "100%", height: "calc(100% - " + foot + "px)", color: "transparent" });
        ScrollArea({ styleName, gap });
            words();
        endGroup();
    endBox();
    if (note) note({ left: 0, bottom: UNDER_FOOT - 4, width: "100%", height: UNDER_NOTE - 6 });
    HGroup({ left: 0, bottom: 0, width: "100%", height: 30, align: "left center", justify: "space-between", clipContent: 0 });
        HGroup({ hug: 1, gap: 8, align: "left center", clipContent: 0 });
            left();
        endGroup();
        const btnMain = right();
    endGroup();
    return btnMain;
}

function drawStopUnder(stop, { goToLine, again }) {
    return drawUnderParts({
        words() {
            heading(stop.title, { ...reading(15, 20), textColor: colors[stop.tone] });
            sentence(stop.advice);
        },
        left: () => { if (stop.line) button("Go to the line", goToLine); },
        right: () => button("Run again", again, { icon: "again" }),
    });
}

function drawExampleUnder(name, close) {
    return drawUnderParts({
        words() {
            heading(tx("The example of {word}", { word: name }), reading(15, 20));
            sentence(tx("Your own code waits as it is."));
        },
        right: () => button("Back to my page", close, { icon: "back" }),
    });
}
