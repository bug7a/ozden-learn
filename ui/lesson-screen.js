// Bismillah
// lesson-screen.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// A project of the app that is open: the way through its steps. The code, its page and the handbook are in workplace.js.
const DRAG_REST = 120;          // ms: the checks look at a dragged number

function drawLessonScreen(root, key) {
    const lesson = OzdenLessons[key];
    const say = inLanguage;
    const ownStep = lesson.steps.length;
    const saved = Progress.projectOf(key) || { step: 0, done: 0, code: lesson.steps[0].opening(say), hints: 0 };
    let { done, hints } = saved;
    let step = basic.clamp(saved.step, 0, ownStep);     // WHY: a lesson may have had more steps when it was kept
    let opened = step;          // the step whose text is open: one that is done can be read again
    let results = [];
    let checkedCode = "";      // the code the results are of: while a person types or drags a number it is not the one that is there
    let cancelDragCheck = null;
    let solution = "";
    let lblSavedFile = null;

    const stepNow = () => lesson.steps[step];
    // WHY not "done": a step that was right once and is broken now would go on with a broken page
    const isPassedNow = () => results.length > 0 && results.every(result => result.isDone);

    const place = createWorkplace(root, {
        code: saved.code, source: { lessonKey: key, size: lesson.page },
        stepToCheck: () => step < ownStep ? step : -1,
        drawLeft: made => drawLessonColumn({ lesson, on: {
            back: closeLesson, openBook: made.openBook, closeBook: made.closeBook, tryExample: made.tryExample,
            openStep(index) {
                opened = index;
                refreshLesson();
            },
        } }),
        drawUnder,
        on: {
            change: keep,
            checked: takeResults,
            dragged(code) {
                cancelDragCheck?.();
                if (step < ownStep) cancelDragCheck = root.after(DRAG_REST, () => place.runner.check({ code, stepIndex: step }));
            },
            endDrag(isChanged) {
                cancelDragCheck?.();
                // WHY: a number that is let go where it began changes nothing, so nothing else would look at the code again; and
                // the answer about the dragged number may still be on its way
                if (!isChanged && step < ownStep) place.runner.check({ code: place.code, stepIndex: step });
            },
            solution: answerSolution,
            refreshLeft: refreshLesson,
        },
    });
    const { codeColumn, leftColumn, resultColumn } = place;

    function keep() {
        Progress.setProject(key, { step, done, code: place.code, hints });
    }

    function takeResults(newResults, code) {
        results = newResults;
        checkedCode = code;
        // WHY the same code: a dragged number is looked at before it is written, and may be put back
        if (isPassedNow() && done <= step && code === place.code) {
            done = step + 1;
            keep();
            refreshLesson();
        }
        showWhatIsSeen();
        place.refreshUnder();
    }

    // The goal of the step until its thing is there, then what a check has measured
    function showWhatIsSeen() {
        if (step === ownStep) return;
        const isThere = results[0]?.isDone;
        const gap = results.find(result => result && !result.isDone && result.gap)?.gap || null;
        resultColumn.showOver({ goal: isThere ? null : stepNow().goal || null, gap: isThere ? gap : null });
    }

    // *** THE WAY THROUGH THE LESSON
    function goToNextStep() {
        if (step === ownStep || place.stop || !isPassedNow() || checkedCode !== place.code) return;
        const before = stepNow().solution(say);
        const own = CodeMerge.withoutTasks(place.code, stepNow().opening(say));
        step++;
        opened = step;
        hints = 0;
        results = [];
        place.book = null;
        place.example = "";
        place.open(step < ownStep ? CodeMerge.merge(before, own, stepNow().opening(say), { keepMine: true }) : own);
        keep();
        resultColumn.showOver({ goal: stepNow()?.goal || null, gap: null, measured: null });
        refreshLesson();
        place.refreshUnder();
        place.run();
    }

    function openHint() {
        hints++;
        opened = step;
        place.book = null;
        keep();
        refreshLesson();
        place.refreshUnder();
    }

    function showSolution() {
        const whole = stepNow().solution(say);
        solution = CodeMerge.merge(stepNow().opening(say), place.code, whole);
        codeColumn.showSolution(solution, CodeMerge.newLines(place.code, solution));
        // WHY: a learner may have written the page in a way the lines of the lesson do not fit into; nobody stays at a step
        place.runner.tryOut({ code: solution, stepIndex: step, onWrong() {
            if (!codeColumn.solution) return;
            solution = whole;
            codeColumn.showSolution(whole, CodeMerge.newLines(place.code, whole), tx("This is the whole code of the lesson: with yours it did not work. Undo brings yours back."));
        } });
    }

    function answerSolution(isTaken) {
        codeColumn.hideSolution();
        if (isTaken) codeColumn.change(solution);
        else codeColumn.goToPlace();
    }

    async function saveAsFile() {
        await Progress.saveNow();
        try {
            const name = await PageFile.save(PageFile.ofLesson(lesson, place.code));
            if (name) lblSavedFile.text = sentenceHtml(tx("Saved: `{name}`", { name }), false);
        } catch (error) {
            lblSavedFile.plainText = tx("The file could not be saved: {reason}", { reason: String(error.message || error) });
        }
    }

    // *** WHAT IS SHOWN
    function refreshLesson() {
        leftColumn.refresh({ step, done, opened, hints, book: place.book });
    }

    function drawUnder() {
        if (step < ownStep) return drawTaskUnder({ step: stepNow(), results, hints, isPassed: isPassedNow(), on: { hint: openHint, solution: showSolution, next: goToNextStep } });
        const next = nextLesson(key);
        return drawFinishedUnder({ lesson, lineCount: linesIn(place.code), next, isAllDone: !next && PROJECTS.every(isLessonDone), on: {
            save: saveAsFile,
            savedLabel: label => { lblSavedFile = label; },
            nextProject: () => next ? openProject(next.key) : closeLesson(),
            ownProject: openNewProject,
        } });
    }

    // WHY before the editor gets it (true): it would open a new line, and the code would not be the one that was checked
    root.listenTo(window, "keydown", (self, event) => {
        if (event.key !== "Enter" || !(event.metaKey || event.ctrlKey)) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        goToNextStep();
    }, true);
    if (!Progress.projectOf(key)) keep();
    refreshLesson();
    place.refreshUnder();
    showWhatIsSeen();
    codeColumn.goToPlace();
    place.run();
    root.lesson = { codeColumn, lessonColumn: leftColumn, resultColumn };
}

const linesIn = code => code.split("\n").filter(line => line.trim()).length;
