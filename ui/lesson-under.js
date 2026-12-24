// Bismillah
// lesson-under.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// Under the page of a lesson: the task with what the checks see, or what comes after the last step.
const NEXT_KEYS = IS_MAC ? "⌘ Enter" : "Ctrl + Enter";

// on: { hint(), solution(), next() }
function drawTaskUnder({ step, results, hints, isPassed, on }) {
    return drawUnderParts({
        words() {
            sentence(textOf(step.task));
            VGroup({ width: "100%", height: "auto", align: "left top", gap: 9, role: "status" });
                step.checks.forEach((check, index) => drawCheck(textOf(check.text), results[index]));
                const how = isPassed && results.find(result => result?.how)?.how;
                if (how) word(how, { fontFamily: FONT.code, ...reading(12, 18), textColor: colors.soft, css: { whiteSpace: "pre", marginLeft: "26px", marginTop: "4px" } });
            endGroup();
        },
        left() {
            const hasMore = hints < step.hints.length;
            if (hasMore) button("Hint", on.hint, { icon: "hint", enabled: isPassed ? 0 : 1 });
            else button("Show the solution", on.solution, { enabled: isPassed ? 0 : 1 });
        },
        right() {
            const btnNext = button("Next step", on.next, { iconAfter: "right", look: isPassed ? "next" : "line", enabled: isPassed ? 1 : 0 });
            if (isPassed) btnNext.tooltip = Tooltip({ target: btnNext, hintText: NEXT_KEYS, hintPosition: "top", styleName });
            return btnNext;
        },
    });
}

// result: { isDone, now } or nothing yet. now: what the page shows, a value of it or { en, tr }
function drawCheck(text, result) {
    const nowText = result?.now?.en ? inLanguage(result.now.en, result.now.tr) : result?.now;
    const isNear = result && !result.isDone;
    HGroup({ width: "100%", height: "auto", align: "left top", gap: 10 });
        startBox({ width: 16, height: 16, position: "relative", round: 8, shrink: 0, color: result?.isDone ? colors.green : "transparent", css: { marginTop: sized(20) / 2 - 8 + "px" } });
            if (result?.isDone) sign("check", colors.onInk, 12, { left: 2, top: 2 });
            else Box({ left: 5, top: 5, width: 6, height: 6, round: 3, color: isNear && nowText ? colors.amber : colors.faint });
        endBox();
        const now = isNear && nowText ? ' <span style="font-size:' + sized(13) + 'px;font-family:' + FONT.bold + ";color:" + colors.amber + '">' + basic.escapeHtml(tx("now {value}", { value: nowText })) + "</span>" : "";
        const isWaiting = !result?.isDone && !now;
        Label({ width: "100%", height: "auto", shrink: 1, text: sentenceHtml(text, false) + now, ...reading(14, 20), fontFamily: FONT.normal, textColor: isWaiting ? colors.soft : colors.text });
    endGroup();
}

// next: the lesson that comes now, or null: isAllDone tells whether one is left before it.
// on: { save(), nextProject(), ownProject(), savedLabel(label) }
function drawFinishedUnder({ lesson, lineCount, next, isAllDone, on }) {
    const title = isAllDone ? tx("All the projects are finished") : tx("{project} is ready", { project: textOf(lesson.name) });
    const text = isAllDone ? tx("Now make one of your own. Start with an empty page, or with a copy of a project you finished.")
        : tx("You wrote {count} lines. Save them as one file: it opens in every browser, on every computer.", { count: lineCount });
    return drawUnderParts({
        words() {
            word(title, { ...reading(21, 28), fontFamily: FONT.bold });
            sentence(text);
            on.savedLabel(sentence("", { ...reading(13, 20), textColor: colors.soft, role: "status" }));
        },
        // WHY one word: the name of the next project needs the room, and the sentence over it says the rest
        left: () => button("Save", on.save, { icon: "save" }),
        right() {
            if (isAllDone) return button("My own project", on.ownProject, { iconAfter: "right", look: "next" });
            if (!next) return button("Projects", on.nextProject, { iconAfter: "right", look: "next" });
            return button("", on.nextProject, { labelText: tx("Next: {project}", { project: textOf(next.name) }), iconAfter: "right", look: "next" });
        },
    });
}
