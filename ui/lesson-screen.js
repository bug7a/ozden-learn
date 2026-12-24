// Bismillah
// lesson-screen.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// A project that is open: its lesson at the left, the code in the middle, the page at the right, and what goes between them.
const TYPING_REST = 350;        // ms after the last letter: the code runs
const MISTAKE_REST = 1400;      // ms after the last letter: a mistake is shown. WHY later: half a word is no mistake yet
const DRAG_REST = 120;          // ms: the checks look at a dragged number
const LESSON_WIDTH = 292;
const NARROW_LESSON_WIDTH = 256;
const MOST_LESSON_PART = .3;    // of the window, also with larger texts
const RESULT_WIDTH = { least: 340, most: 636, part: .35 };

function drawLessonScreen(root, key) {
    const lesson = OzdenLessons[key];
    const say = inLanguage;
    const ownStep = lesson.steps.length;
    const saved = Progress.projectOf(key) || { step: 0, done: 0, code: lesson.steps[0].opening(say), hints: 0 };
    let { step, done, code, hints } = saved;
    let opened = step;          // the step whose text is open: one that is done can be read again
    let book = null;            // null, "" (the list of the words) or a word
    let example = "";           // the word whose example is on the page
    let results = [];
    let stop = null;
    let typedAt = 0;
    let cancelRun = null;
    let cancelStop = null;
    let cancelDragCheck = null;
    let solution = "";
    let overNumber = 0;         // the last question about a measure: an older answer is dropped

    const keep = () => Progress.setProject(key, { step, done, code, hints });
    const stepNow = () => lesson.steps[step];
    // WHY not "done": a step that was right once and is broken now would go on with a broken page
    const isPassedNow = () => results.length > 0 && results.every(result => result.isDone);

    // *** THE COLUMNS
    const codeColumn = drawCodeColumn({ code, on: {
        change(newCode) {
            code = newCode;
            typedAt = Date.now();
            stop = null;
            keep();
            leaveExample();
            runSoon();
        },
        overNumber: showNumber,
        dragNumber: dragNumber,
        endDrag: () => cancelDragCheck?.(),
        solution: answerSolution,
    } });
    const lessonColumn = drawLessonColumn({ lesson, on: {
        back: closeLesson,
        openBook: openBook,
        closeBook: () => {
            book = null;
            leaveExample({ runs: true });
            refreshLesson();
        },
        tryExample(word) {
            example = word;
            runNow();
            refreshResult();
        },
        openStep(index) {
            opened = index;
            refreshLesson();
        },
    } });
    const resultColumn = drawResultColumn({ lesson, on: {
        again: () => runNow(),
        settings: openSettings,
        hint() {
            hints++;
            opened = step;
            book = null;
            keep();
            refreshLesson();
            refreshResult();
        },
        solution: showSolution,
        next: goToNextStep,
        goToLine: () => codeColumn.goToLine(stop.line),
        closeExample: () => leaveExample({ runs: true }),
        save: saveAsFile,
        nextProject: () => nextLesson(key) ? openProject(nextLesson(key).key) : closeLesson(),
    } });
    const runner = Runner.create({ stage: resultColumn.stage, lessonKey: key, on: {
        shown() {
            cancelStop?.();
            stop = null;
            codeColumn.clearStop();
            resultColumn.showOver({ isOld: false, measured: null });
            refreshResult();
        },
        stopped: message => {
            const rest = MISTAKE_REST - (Date.now() - typedAt);
            cancelStop?.();
            cancelStop = root.after(Math.max(0, rest), () => showStop(message));
        },
        checked: takeResults,
        over(object) {
            const call = object && !example ? codeColumn.showCall(object.line) : null;
            if (!object || example) codeColumn.hideCall();
            const props = call ? call.numbers.map(number => number.prop) : ["left", "top", "width", "height"];
            resultColumn.showOver({ measured: object && !example ? { object, props, name: call?.name || "" } : null });
        },
    } });
    drawWindowButtons();

    // *** THE CODE RUNS
    function runSoon() {
        cancelRun?.();
        cancelRun = root.after(TYPING_REST, runNow);
    }

    function runNow() {
        cancelRun?.();
        if (example) runner.run({ code: BookEntries.pageOf(example), stepIndex: step, folder: "handbook", isChecked: false });
        else runner.run({ code, stepIndex: step, isChecked: step < ownStep });
    }

    function takeResults(newResults) {
        results = newResults;
        if (isPassedNow() && done <= step) {
            done = step + 1;
            keep();
            refreshLesson();
        }
        showWhatIsSeen();
        refreshResult();
    }

    // The goal of the step until its thing is there, then what a check has measured
    function showWhatIsSeen() {
        if (step === ownStep) return;
        const isThere = results[0]?.isDone;
        const gap = results.find(result => result && !result.isDone && result.gap)?.gap || null;
        resultColumn.showOver({ goal: isThere ? null : stepNow().goal || null, gap: isThere ? gap : null });
    }

    function showStop(message) {
        if (message.ozdenLearn === "broken") {
            stop = { line: 0, tone: "danger", title: tx("The app could not look at the page"), advice: message.text };
        } else if (message.ozdenLearn === "loop") {
            const { text, detail } = Mistakes.explainLoop(message);
            stop = { line: message.line, name: "", text, detail, tone: "amber", title: tx("The code was stopped at line {line}", { line: message.line }),
                advice: tx("A loop goes on while its question is true. Something in it must change the answer.") };
        } else {
            const { text, name, line } = Mistakes.explain(message, code);
            stop = { line, name, text, detail: message.text, tone: "danger", title: line ? tx("The code stopped at line {line}", { line }) : tx("The code stopped"),
                advice: tx("The lines before it ran, the ones after it did not. Mend it and the code runs again by itself.") };
        }
        codeColumn.showStop(stop);
        resultColumn.showOver({ isOld: true });
        refreshResult();
    }

    // *** A NUMBER OF THE CODE ON THE PAGE
    async function showNumber(call, number, set = null) {
        const asked = ++overNumber;
        if (!call || example) {
            resultColumn.showOver({ measured: null });
            return;
        }
        const object = await runner.measure({ first: call.line, last: call.endLine, set });
        if (asked !== overNumber) return;
        resultColumn.showOver({ measured: object ? { object, props: [number.prop], name: call.name } : null });
    }

    // The page follows the mouse; the code is written when the number is let go
    function dragNumber(call, number, value) {
        showNumber(call, number, { prop: number.prop, value });
        cancelDragCheck?.();
        if (step === ownStep) return;
        const lines = code.split("\n");
        const text = lines[number.line - 1];
        lines[number.line - 1] = text.slice(0, number.column - 1) + value + text.slice(number.column - 1 + number.length);
        cancelDragCheck = root.after(DRAG_REST, () => runner.check({ code: lines.join("\n"), stepIndex: step }));
    }

    // *** THE WAY THROUGH THE LESSON
    function goToNextStep() {
        if (step === ownStep || stop || !isPassedNow()) return;
        const before = stepNow().solution(say);
        const own = code.split("\n").map(line => line.replace(WRITE_HERE, "")).join("\n");
        step++;
        opened = step;
        hints = 0;
        results = [];
        book = null;
        example = "";
        code = step < ownStep ? CodeMerge.merge(before, own, stepNow().opening(say), { keepMine: true }) : own;
        keep();
        codeColumn.open(code);
        resultColumn.showOver({ goal: stepNow()?.goal || null, gap: null, measured: null });
        refreshLesson();
        refreshResult();
        runNow();
    }

    function showSolution() {
        solution = CodeMerge.merge(stepNow().opening(say), code, stepNow().solution(say));
        codeColumn.showSolution(solution, CodeMerge.newLines(code, solution));
    }

    function answerSolution(isTaken) {
        codeColumn.hideSolution();
        if (isTaken) codeColumn.change(solution);
        else codeColumn.goToPlace();
    }

    async function saveAsFile() {
        await Progress.saveNow();
        try {
            const name = await PageFile.save(lesson, code);
            if (name) resultColumn.lblSavedFile.text = sentenceHtml(tx("Saved: `{name}`", { name }), false);
        } catch (error) {
            resultColumn.lblSavedFile.plainText = tx("The file could not be saved: {reason}", { reason: String(error.message || error) });
        }
    }

    // *** THE HANDBOOK
    function openBook(word) {
        const atCaret = word === null ? BookEntries.keyIn(codeColumn.wordAtCaret()) : word;
        book = atCaret;
        leaveExample({ runs: true });
        refreshLesson();
    }

    function leaveExample({ runs = false } = {}) {
        if (!example) return;
        example = "";
        refreshResult();
        if (runs) runNow();
    }

    // *** WHAT IS SHOWN
    function refreshLesson() {
        lessonColumn.refresh({ step, done, opened, hints, book });
    }

    function refreshResult() {
        if (example) resultColumn.refresh({ kind: "example", word: example });
        else if (stop) resultColumn.refresh({ kind: "stopped", stop });
        else if (step === ownStep) resultColumn.refresh({ kind: "finished", lineCount: code.split("\n").filter(line => line.trim()).length, next: nextLesson(key) });
        else resultColumn.refresh({ kind: "task", step: stepNow(), results, hints, isPassed: isPassedNow() });
    }

    function placeColumns() {
        const lessonWidth = Math.min(sized(page.width < 1040 ? NARROW_LESSON_WIDTH : LESSON_WIDTH), Math.round(page.width * MOST_LESSON_PART));
        const resultWidth = Math.round(basic.clamp(page.width * RESULT_WIDTH.part, RESULT_WIDTH.least, RESULT_WIDTH.most));
        lessonColumn.width = lessonWidth;
        codeColumn.props({ left: lessonWidth, width: page.width - lessonWidth - resultWidth });
        resultColumn.place(page.width - resultWidth, resultWidth);
    }

    root.listenTo(window, "keydown", (self, event) => {
        const isCommand = event.metaKey || event.ctrlKey;
        if (event.key === "Enter" && isCommand) {
            event.preventDefault();
            goToNextStep();
        } else if (event.key === "F1") {
            event.preventDefault();
            openBook(null);
        } else if (event.key === "Escape" && resultColumn.isLarge()) {
            resultColumn.closeLarge();
        }
    });
    root.onPageResize(placeColumns);
    root.fitText = () => {
        placeColumns();
        codeColumn.fitText(stop);
        refreshLesson();
        refreshResult();
    };
    Progress.onState(state => codeColumn.showSaved(state));
    root.whenRemoved = () => {
        Progress.onState(() => {});
        runner.close();
    };
    if (!Progress.projectOf(key)) keep();
    placeColumns();
    refreshLesson();
    refreshResult();
    showWhatIsSeen();
    codeColumn.goToPlace();
    runNow();
    root.lesson = { codeColumn, lessonColumn, resultColumn };
}
