// Bismillah
// page-side.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// The part of Ozden Learn that lives in the page of the learner: it runs the code, reports a mistake with its line,
// stops a loop that never ends and looks at the page for the checks of the step. It says all of it with postMessage.
// WHY one global name: every other name of the page belongs to the learner.
const OzdenLearn = (function () {

    const LONGEST_RUN = 1000;       // ms: code that goes on longer in one go is stopped
    const LONGEST_PICTURE = 2000;   // ms: a picture that has not come until then is taken as missing
    const CODE_NAME = "code.js";    // the name of the learner's code in the errors
    let runBegan = 0;
    let hasStopped = false;

    function send(type, more = {}) {
        // WHY "*": the frame has no origin of its own, and nothing secret is in these messages
        window.parent.postMessage({ ozdenLearn: type, ...more }, "*");
    }

    // *** THE CODE
    function startPage({ lessonKey, stepIndex, code }) {
        window.addEventListener("error", reportError);
        runCode(code);
        // After the listener of basic.js, which calls start()
        window.addEventListener("load", async () => {
            try {
                await picturesSettled();
                const { checks } = OzdenLessons[lessonKey].steps[stepIndex];
                send("checked", { results: hasStopped ? [] : checks.map(runCheck) });
            } catch (error) {
                // WHY: a fault of the app itself, not of the learner: without a word of it the window would wait forever
                send("broken", { text: String(error) });
            }
        });
    }

    function runCode(code) {
        const script = document.createElement("script");
        script.textContent = safeCode(code) + "\n//# sourceURL=" + CODE_NAME;
        document.head.append(script);
    }

    // WHY the code as it is when the guarded one can not be read: the mistake then has the words and the line of the learner
    function safeCode(code) {
        const guarded = LoopGuard.guard(code);
        try {
            new Function(guarded);
            return guarded;
        } catch {
            return code;
        }
    }

    function reportError(event) {
        if (hasStopped) return;
        hasStopped = true;
        send("error", { text: event.message.replace(/^Uncaught /, ""), line: lineOf(event) });
    }

    // A mistake may come out in basic.js: its line is then the one of the learner that called it
    function lineOf(event) {
        if (event.filename.endsWith(CODE_NAME)) return event.lineno;
        const called = String(event.error?.stack).split(CODE_NAME + ":")[1];
        if (called) return parseInt(called, 10);
        // WHY: code that can not be read never ran, so its mistake carries no name of a file, but its line is right
        return event.error instanceof SyntaxError ? event.lineno : 0;
    }

    // Asked at every turn of every loop (loop-guard.js). seen: the values of its question
    function turn(line, seen) {
        const now = performance.now();
        if (!runBegan) {
            runBegan = now;
            setTimeout(() => { runBegan = 0; });
        }
        if (!hasStopped && now - runBegan < LONGEST_RUN) return true;
        if (!hasStopped) {
            hasStopped = true;
            send("loop", { line, values: readValues(seen) });
        }
        throw new Error("The loop did not end");
    }

    function readValues(seen) {
        try {
            return Object.fromEntries(Object.entries(seen()).filter(([, value]) => typeof value !== "object").map(([name, value]) => [name, String(value)]));
        } catch {
            return {};
        }
    }

    // *** THE CHECKS: what is on the page, whatever its names are in the code
    function runCheck(check) {
        try {
            const answer = check.test(look);
            return typeof answer === "object" ? answer : { isDone: Boolean(answer) };
        } catch {
            return { isDone: false };
        }
    }

    const pictureOf = icon => icon.imageElement;

    // Every object of the page with its place from the corner of the page, also the ones inside a box
    function objectsIn(box, left = 0, top = 0) {
        return box.children.flatMap(object => {
            const placed = { object, left: left + object.left, top: top + object.top };
            return object._type === "box" ? [placed, ...objectsIn(object, placed.left, placed.top)] : [placed];
        });
    }

    // WHY _type: the classes of basic.js are not global. Its kinds: box, button, textbox, label, image
    const objectsOf = kind => objectsIn(page.mainBox).filter(({ object }) => object._type === kind);

    function icons() {
        return objectsOf("image").map(({ object: icon, left, top }) => ({
            left, top, width: icon.width, height: icon.height,
            file: pictureOf(icon).getAttribute("src") || "", turn: icon.rotate || 0,
            isShown: pictureOf(icon).complete && pictureOf(icon).naturalWidth > 0,
        }));
    }

    function buttons() {
        return objectsOf("button").map(({ object, left, top }) => ({ left, top, text: object.text, press: () => object.elem.click() }));
    }

    async function picturesSettled() {
        const waiting = objectsOf("image").map(({ object }) => pictureOf(object)).filter(picture => !picture.complete);
        const settled = waiting.map(picture => new Promise(done => ["load", "error"].forEach(name => picture.addEventListener(name, done, { once: true }))));
        await Promise.race([Promise.all(settled), new Promise(done => setTimeout(done, LONGEST_PICTURE))]);
    }

    // Presses the first button many times and answers what the page showed after each one. WHY kept: the checks of a
    // step ask the same presses
    let presses = null;
    function pressManyTimes(count) {
        if (presses) return presses;
        presses = [];
        for (let i = 0; i < count && buttons().length && !hasStopped; i++) {
            buttons()[0].press();
            presses.push({ icons: icons(), text: buttons()[0].text });
        }
        return presses;
    }

    const look = { icons, buttons, pressManyTimes, pageColor: () => getComputedStyle(document.body).backgroundColor };

    return { startPage, turn };

})();
