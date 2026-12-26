// Bismillah
// runner.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// Runs the code of the learner. The page that is seen changes only when the new one is ready, so nothing blinks while a
// person types, and after a mistake the page stays as it last ran. A second, hidden copy is looked at by the checks.
// WHY a copy: a check presses the buttons of the page many times; the page of the learner must not play by itself.
const Runner = (function () {

    const FILES = { script: document.querySelector('script[src*="basic/basic"]').getAttribute("src"), style: document.querySelector('link[href*="basic/basic"]').getAttribute("href") };

    // stage: the box the page is seen in. source: what the page is made of (LearnerPage.open): { lessonKey } for a lesson,
    // { folder, size, pictures(), tellsObjects } for an own project.
    // on: { shown(), stopped(message, isOpening), checked(results, code), over(object), objects(rows) }
    //     isOpening: the code stopped before its page was ready, so the page before it is still there, or none
    function create({ stage, source, on = {} }) {
        let shown = null;
        let coming = null;
        let checking = null;
        let trying = null;
        let ticket = 0;
        const answers = new Map();
        // BOX: The hidden copy. WHY not visible: 0: a page that is not laid out has no sizes to look at
        const hiddenBox = createIn(page, () => Box({ left: 0, top: 0, width: 1, height: 1, opacity: 0, zIndex: -1, aria: { hidden: true } }));

        function openPage(mode, { code, stepIndex, skips, folder, container }, onMessage) {
            const pictures = source.pictures?.() || null;
            return LearnerPage.open({ ...source, mode, folder: folder || source.folder, pictures, stepIndex, skips, code, basicFiles: FILES, container, onMessage, ...Backend.frame });
        }

        // folder: "handbook" for an example, which is not checked
        function run({ code, stepIndex, folder, isChecked = true }) {
            coming?.close();
            checking?.close();
            checking = null;
            const next = openPage("show", { code, stepIndex, folder, container: stage.elem }, message => {
                if (next === coming) onComing(message, () => { if (isChecked) check({ code, stepIndex }); });
                else if (next === shown) onShown(message);
            });
            Object.assign(next.frame.style, { position: "absolute", left: "0", top: "0", opacity: "0", pointerEvents: "none" });
            next.frame.setAttribute("title", tx("The page of your code"));
            next.frame.tabIndex = -1;
            coming = next;
        }

        function onComing(message, whenShown) {
            if (message.ozdenLearn === "ran") {
                shown?.close();
                shown = coming;
                coming = null;
                Object.assign(shown.frame.style, { opacity: "1", pointerEvents: "auto" });
                on.shown?.();
                whenShown();
                return;
            }
            if (!isStop(message)) return;
            coming.close();
            coming = null;
            on.stopped?.(message, true);
        }

        function onShown(message) {
            if (message.ozdenLearn === "over") on.over?.(message.object);
            if (message.ozdenLearn === "objects") on.objects?.(message.rows);
            if (message.ozdenLearn === "measured") {
                answers.get(message.ticket)?.(message.object);
                answers.delete(message.ticket);
            }
            if (isStop(message)) on.stopped?.(message);
        }

        const isStop = message => ["error", "loop", "broken"].includes(message.ozdenLearn);

        // The checks of a step look at a hidden copy of the page
        const openCheck = ({ code, stepIndex }, onMessage) => StepCheck.open({
            lessonKey: source.lessonKey, code, stepIndex, onMessage,
            openPage: (skips, onEach) => openPage("check", { code, stepIndex, skips, container: hiddenBox.elem }, onEach),
        });

        function check({ code, stepIndex }) {
            checking?.close();
            const copy = openCheck({ code, stepIndex }, message => {
                if (copy !== checking) return;
                if (isStop(message)) on.stopped?.(message);
                else if (message.ozdenLearn === "checked" && message.results.length) on.checked(message.results, code);
                else return;
                checking.close();
                checking = null;
            });
            checking = copy;
        }

        // The checks of a step look at a code that is not the one of the learner yet. onWrong(): it does not pass them
        function tryOut({ code, stepIndex, onWrong }) {
            trying?.close();
            const copy = openCheck({ code, stepIndex }, message => {
                if (copy !== trying || !(isStop(message) || message.ozdenLearn === "checked")) return;
                trying.close();
                trying = null;
                const isWrong = message.ozdenLearn !== "checked" || message.results.some(result => !result.isDone);
                if (isWrong && message.ozdenLearn !== "broken") onWrong();
            });
            trying = copy;
        }

        // Where the object made at these lines of the code is now, or null. set: { prop, value }: a new value first
        function measure({ first, last, set }) {
            return new Promise(answer => {
                if (!shown) {
                    answer(null);
                    return;
                }
                answers.set(++ticket, answer);
                shown.ask({ ozdenLearnAsks: "measure", ticket, first, last, set });
            });
        }

        // The page that is seen goes, with no other in its place
        function clear() {
            shown?.close();
            shown = null;
        }

        function close() {
            [shown, coming, checking, trying].forEach(opened => opened?.close());
            shown = coming = checking = trying = null;
            answers.clear();
            hiddenBox.remove();
        }

        return { run, check, tryOut, measure, clear, close };
    }

    return { create, FILES };

})();
