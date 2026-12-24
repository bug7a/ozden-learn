// Bismillah
// window-steps.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// Goes through the whole app as a learner does. It runs inside the window: in Chrome (window-check.js) and in the
// window of the desktop app (the feature "window-check"), so both engines are looked at with the same steps.
//     await WindowSteps.run({ report(name, fault), picture(name) });      fault: "" when it is right
const WindowSteps = (function () {

    const LONGEST_WAIT = 5000;      // ms: until something must be seen
    const POINTER = 1;
    const SIDE_BY_SIDE = 6;         // pages at a time
    const messages = [];
    window.addEventListener("message", event => { if (event.data?.ozdenLearn) messages.push(event.data); });

    const lesson = () => app.root.lesson;
    const editor = () => lesson().codeColumn.editor;
    const code = () => editor().getValue();
    const kept = () => Progress.projectOf(Progress.get("openProject"));
    const seen = elem => { const { width, height } = elem.getBoundingClientRect(); return width > 0 && height > 0 && getComputedStyle(elem).visibility !== "hidden"; };
    const textsSeen = () => page.elem.innerText;
    const sleep = ms => new Promise(done => setTimeout(done, ms));

    async function until(isSo, what) {
        const began = Date.now();
        while (!isSo()) {
            if (Date.now() - began > LONGEST_WAIT) throw new Error("not seen: " + what);
            await sleep(20);
        }
    }
    const untilText = text => until(() => textsSeen().includes(text), text);

    function expect(isRight, what) {
        if (!isRight) throw new Error(what);
    }

    // The button with this text or this name
    function buttonOf(text) {
        const found = [...document.querySelectorAll('[role="button"], button, [role^="menuitem"]')].reverse()
            .find(elem => seen(elem) && [elem.innerText.trim(), elem.getAttribute("aria-label")].includes(text));
        if (!found) throw new Error("no button: " + text);
        return found;
    }
    const press = text => buttonOf(text).click();
    const isOff = text => buttonOf(text).getAttribute("aria-disabled") === "true" || !!buttonOf(text).disabled;

    function key(name, more = {}) {
        (document.activeElement || document.body).dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true, ...more }));
    }

    function pointer(type, elem, x, y, more = {}) {
        elem.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: POINTER, clientX: x, clientY: y, button: type === "pointermove" ? -1 : 0, ...more }));
    }

    // Writes at the caret, as the keyboard does
    async function write(text) {
        messages.length = 0;
        editor().focusEditor();
        editor().insertText(text);
    }
    // As the person does it, after the page has run: the frames that closed must not take the undo with them
    async function undoUntil(isSo, what) {
        press("Geri al");
        await until(isSo, what);
    }
    // What the checks of a step say about a code, in a page of its own
    async function checkedPage(lessonKey, stepIndex, code) {
        const container = document.createElement("div");
        Object.assign(container.style, { position: "absolute", left: "0", top: "0", opacity: "0", pointerEvents: "none" });
        document.body.append(container);
        let opened = null;
        const answer = await new Promise(done => {
            const timer = setTimeout(() => done({ ozdenLearn: "no answer" }), LONGEST_WAIT);
            opened = LearnerPage.open({ lessonKey, stepIndex, code, basicFiles: Runner.FILES, container, ...Backend.frame, onMessage: message => {
                if (!["checked", "error", "loop", "broken"].includes(message.ozdenLearn)) return;
                clearTimeout(timer);
                done(message);
            } });
        });
        opened.close();
        container.remove();
        return answer;
    }
    const untilPassed = () => until(() => !isOff(tx("Next step")), "the step passes");

    async function takeSolution() {
        while (!hasButton(tx("Show the solution"))) press(tx("Hint"));
        press(tx("Show the solution"));
        press(tx("Put it into my code"));
        await untilPassed();
    }
    function hasButton(text) {
        try { return !!buttonOf(text); } catch { return false; }
    }

    // The middle of a number of the code on the screen
    function placeOfNumber(prop, name) {
        const call = CodeNumbers.find(code()).filter(item => item.kind === name).pop();
        const number = call.numbers.find(item => item.prop === prop);
        const area = editor().textareaElem.getBoundingClientRect();
        for (let y = area.top; y < area.bottom; y += 4) {
            for (let x = area.left; x < area.right; x += 4) {
                const at = editor().getPositionAt(x, y);
                if (at?.line === number.line && at.column === number.column + 1) return { x, y: y + 4, number };
            }
        }
        throw new Error("the number " + prop + " has no place");
    }

    async function dragNumber(prop, name, distance, end) {
        const { x, y } = placeOfNumber(prop, name);
        pointer("pointermove", editor().textareaElem, x, y);
        await until(() => messages.some(message => message.ozdenLearn === "measured"), "the measure on the page");
        const plate = document.elementFromPoint(x, y);
        plate.setPointerCapture = () => {};
        const plateHolder = plate.closest("*");
        pointer("pointerdown", plateHolder, x, y);
        pointer("pointermove", window, x + distance / 2, y);
        pointer("pointermove", window, x + distance, y);
        await sleep(250);
        await end(x + distance, y);
    }

    // What a page that means harm would try. Each one that works is a fault of the rules (src-tauri/src/page.rs)
    // WHY the event of a rule for the network: nothing answers at that address, so a try fails with no rule too
    const PROBE = `(async function () {
    const stoppedBy = [];
    document.addEventListener("securitypolicyviolation", event => stoppedBy.push(event.effectiveDirective));
    const tries = {
        storage: () => localStorage.length,
        window: () => window.parent.document.title,
        command: () => window.__TAURI__.core.invoke("write_progress", { text: "{}" }),
        "inner command": () => window.__TAURI_INTERNALS__.invoke("write_progress", { text: "{}" }),
        file: () => fetch(document.baseURI + "lesson.js").then(answer => answer.text()),
        address: () => fetch("http://127.0.0.1:9/", { mode: "no-cors" }),
        worker: () => new Promise((done, fail) => {
            const worker = new Worker(URL.createObjectURL(new Blob(["postMessage(1)"])));
            worker.onmessage = done;
            worker.onerror = fail;
        }),
        popup: () => { if (!window.open("about:blank")) throw new Error("refused"); },
    };
    const late = new Promise((done, fail) => setTimeout(fail, 700));
    const tried = Object.entries(tries).map(async ([name, make]) => {
        try {
            await Promise.race([make(), late]);
            return name;
        } catch { return ""; }
    });
    const reached = (await Promise.all(tried)).filter(Boolean);
    if (!stoppedBy.includes("connect-src")) reached.push("network");
    window.parent.postMessage({ ozdenLearn: "probe", reached }, "*");
})();`;

    // *** THE STEPS
    const STEPS = {
        async "the first line changes the page"({ picture }) {
            await until(() => app.root.firstEditor && messages.some(message => message.ozdenLearn === "ran"), "the first page");
            await picture("1-first");
            messages.length = 0;
            press("tomato");
            await until(() => messages.some(message => message.ozdenLearn === "ran"), "the page after another color");
            expect(app.root.firstEditor.getValue() === 'page.color = "tomato";', "the line: " + app.root.firstEditor.getValue());
        },
        async "the language changes the whole window"() {
            press("English");
            await untilText("Write your first line of code.");
            press("Türkçe");
            await untilText("İlk kod satırını yaz.");
        },
        async "the first project opens with the place to write"() {
            press("İlk projeye başla");
            await untilText("Sayfaya bir renk ver.");
            expect(isOff("Sonraki adım"), "the next step is open before anything is written");
            expect(/buraya yaz$/.test(code().split("\n")[editor().cursorLine - 2]), "the caret is at line " + editor().cursorLine);
        },
        async "a color passes the first step"() {
            await write('page.color = "gold";');
            await untilPassed();
            expect(kept().done === 1 && kept().code === code(), "it is not kept: " + JSON.stringify(kept()));
        },
        async "larger texts keep the code and its undo"({ picture }) {
            const before = code();
            const sizeOf = elem => parseFloat(getComputedStyle(elem).fontSize);
            const textSizes = () => [sizeOf(editor().textareaElem), sizeOf([...document.querySelectorAll(".basic_label")].find(elem => elem.innerText.includes("Sayfaya bir renk ver.")))].join();
            const normal = textSizes();
            press("Ayarlar");
            press("Yazı: daha büyük");
            await until(() => textSizes() === "16,19", "the larger letters, now " + textSizes());
            await picture("1-larger");
            expect(code() === before, "the code changed");
            await undoUntil(() => code() !== before, "a change that is taken back");
            key("z", { ctrlKey: true, shiftKey: true });
            expect(code() === before, "Ctrl + Shift + Z does not bring it back");
            runEditMenu("undo");
            expect(code() !== before, "the menu does not undo");
            runEditMenu("redo");
            expect(code() === before, "the menu does not bring it back");
            key("0", { ctrlKey: true });
            await until(() => textSizes() === normal, "the size of the window again");
            await untilPassed();
        },
        async "another project is chosen from the list"({ picture }) {
            press("Projeler");
            await until(() => document.querySelector('[role="option"]'), "the list");
            await sleep(400);       // (the page of the chosen project is made)
            await picture("1-projects");
            [...document.querySelectorAll('[role="option"]')].find(elem => elem.innerText.includes("Zar")).click();
            await until(() => hasButton("Başla"), "the dice are chosen");
            press("Başla");
            await untilText("Sayfaya bir renk ver.");
            await write('page.color = "whitesmoke";');
            await untilPassed();
            expect(Progress.projectOf("hello").done === 1, "the first project is not kept");
        },
        async "the keys open the next step, the code stays"() {
            key("Enter", { ctrlKey: true });
            await until(() => kept().step === 1, "the second step");
            expect(code().includes('page.color = "whitesmoke";'), "the line of the first step is gone");
            expect(isOff("Sonraki adım"), "the second step is open at once");
        },
        async "a wrong name is told under its line"({ picture }) {
            await write('pge.color = "gold";');
            const line = editor().cursorLine;
            await untilText("Kod " + line + ". satırda durdu");
            expect(textsSeen().includes("page"), "it does not say what was meant");
            await picture("2-mistake");
            await undoUntil(() => !textsSeen().includes("satırda durdu"), "the note goes with the mistake");
        },
        async "a missing bracket and a mistake in basic.js have the line of the learner"() {
            const line = editor().cursorLine;
            for (const wrong of ["Box(0, 0, 10, 10;", "Box(0, 0, 10, 10).aline(undefined);"]) {
                await write(wrong);
                await untilText("Kod " + line + ". satırda durdu");
                await undoUntil(() => !textsSeen().includes("satırda durdu"), "the note goes with " + wrong);
            }
        },
        async "a loop that never ends is stopped"({ picture }) {
            await write("let i = 0; while (i < 3) { }");
            await untilText("satırda durduruldu");
            await picture("3-loop");
            await undoUntil(() => !textsSeen().includes("satırda durduruldu"), "the note goes with the loop");
        },
        async "hints, then the solution"({ picture }) {
            press("İpucu");
            await picture("4-hint");
            while (!hasButton("Çözümü göster")) press("İpucu");
            press("Çözümü göster");
            await picture("5-solution");
            const before = code();
            press("Kendim yazacağım");
            expect(code() === before, "the code changed though the solution was left");
            press("Çözümü göster");
            press("Koduma ekle");
            await untilPassed();
            press("Sonraki adım");
        },
        async "a number is dragged on the page"({ picture }) {
            await takeSolution();
            await dragNumber("left", "Icon", -50, async (x, y) => {
                await picture("6-drag");
                pointer("pointerup", window, x, y);
            });
            expect(code().includes("left: 275"), "the number in the code did not change");
            await until(() => textsSeen().includes("şu an 0 px"), "the check says what it sees now");
            await picture("7-near");
        },
        async "Escape gives the number back"() {
            const before = code();
            await dragNumber("left", "Icon", 40, async () => key("Escape"));
            expect(code() === before, "the code changed");
            await dragNumber("left", "Icon", 50, async (x, y) => pointer("pointerup", window, x, y));
            await untilPassed();
        },
        async "the handbook opens the word at the caret, its example runs"({ picture }) {
            const line = code().split("\n").findIndex(text => text.includes("Icon({"));
            lesson().codeColumn.placeCaret(line + 1, code().split("\n")[line].indexOf("Icon") + 2);
            key("F1");
            await until(() => hasButton("Örneği dene"), "the page of the word");
            await picture("8-handbook");
            messages.length = 0;
            press("Örneği dene");
            await until(() => messages.some(message => message.ozdenLearn === "ran") && hasButton("Kendi sayfama dön"), "the example");
            press("Kendi sayfama dön");
            press("Derse dön");
            await until(() => hasButton("Sonraki adım"), "the lesson again");
            press("Sonraki adım");
        },
        async "the page is seen large"({ picture }) {
            await takeSolution();
            press("Büyük göster");
            await picture("9-large");
            key("Escape");
            expect(!lesson().resultColumn.isLarge(), "Escape does not close it");
            press("Sonraki adım");
        },
        async "every other step is passed"() {
            while (kept().step < OzdenLessons.dice.steps.length) {
                const { step } = kept();
                await takeSolution();
                press("Sonraki adım");
                await until(() => kept().step === step + 1, "step " + (step + 2));
            }
        },
        // WHY here too, after checks/lesson-check.js: that one runs in Chrome, the window of macOS has another engine
        async "the solutions of all the lessons pass in this window"() {
            const waiting = PROJECTS.flatMap(key => OzdenLessons[key].steps.map((step, stepIndex) => ({ key, step, stepIndex })));
            const faults = [];
            const work = async () => {
                while (waiting.length) {
                    const { key, step, stepIndex } = waiting.shift();
                    const { ozdenLearn, results = [], text = "" } = await checkedPage(key, stepIndex, step.solution(inLanguage));
                    const wrong = results.filter(result => !result.isDone).map(result => results.indexOf(result) + " " + (result.now || ""));
                    if (ozdenLearn !== "checked" || !results.length || wrong.length) faults.push([key, step.key, ozdenLearn, text, ...wrong].join(" "));
                }
            };
            await Promise.all(Array.from({ length: SIDE_BY_SIDE }, work));
            expect(!faults.length, faults.join(" | "));
        },
        async "the code of a learner reaches nothing but its page"() {
            messages.length = 0;
            const before = code();
            lesson().codeColumn.change(before + "\n" + PROBE);
            await until(() => messages.some(message => message.ozdenLearn === "probe"), "the answer of the probe");
            const { reached } = messages.find(message => message.ozdenLearn === "probe");
            expect(!reached.length, "it reached: " + reached.join(", "));
            await Progress.saveNow();
            expect((await Backend.readProgress()).includes("rollTheDice"), "the kept file is not ours any more");
            await undoUntil(() => code() === before, "the code without the probe");
            await sleep(500);
        },
        async "the finished page is one file that needs nothing else"({ picture }) {
            await untilText("Zar bitti");
            await picture("10-finished");
            const html = await PageFile.htmlOf(OzdenLessons.dice, code());
            expect(!/(?:src|href)="(?!data:)/.test(html.replace(/<script>[\s\S]*?<\/script>/g, "")), "it loads a file");
            expect(html.includes("data:image/png;base64,") && html.includes("rollTheDice"), "the pictures or the code are missing");
            if (!Backend.isDesktop) return;
            press("Dosya olarak kaydet");
            await untilText("Kaydedildi: zar.htm");
        },
        async "the finished project leads to the next one"() {
            const next = nextLesson("dice");
            const name = next ? "Sıradaki: " + next.name.tr : "Projeler";
            press(name);
            await until(() => !next || Progress.get("openProject") === next.key && app.root.lesson, "the next project");
            if (next) press("Projeler");
            await until(() => document.querySelector('[role="option"]'), "the list");
            [...document.querySelectorAll('[role="option"]')].find(elem => elem.innerText.includes("Zar")).click();
            await until(() => hasButton("Projeyi aç"), "the dice again");
            press("Projeyi aç");
            await untilText("Zar bitti");
        },
        async "another theme and another language keep the code"({ picture }) {
            const before = code();
            press("Ayarlar");
            press("Koyu");
            await until(() => styleName === "minimalDark" && app.root.lesson, "the dark theme");
            press("Ayarlar");
            press("English");
            await untilText("is ready");
            expect(code() === before, "the code changed");
            await picture("11-dark");
        },
        async "the projects show what is done"({ picture }) {
            press("Projects");
            await untilText("Start again");
            await sleep(700);       // (a save waits half a second)
            await picture("12-projects");
            const saved = JSON.parse(await Backend.readProgress());
            expect(saved.projects.dice.done === OzdenLessons.dice.steps.length && saved.theme === "minimalDark" && saved.language === "en", "kept: " + JSON.stringify(saved).slice(0, 200));
        },
        async "start again asks first"({ picture }) {
            press("Start again");
            await untilText("Your code of this project is deleted.");
            await sleep(700);       // WHY: a second click right after the first is a double click, not an answer
            expect(!app.root.lesson, "one press was enough");
            await picture("13-again");
            press("Start again");
            await until(() => app.root.lesson && kept().step === 0, "the first step again");
            expect(!code().includes("whitesmoke"), "the old code is still there");
        },
    };

    // In a browser the page of the learner has no rules of its own
    const ONLY_IN_APP = ["the code of a learner reaches nothing but its page"];

    async function run({ report, picture = async () => {} }) {
        for (const [name, step] of Object.entries(STEPS)) {
            if (!Backend.isDesktop && ONLY_IN_APP.includes(name)) continue;
            try {
                await step({ picture });
                report(name, "");
            } catch (error) {
                report(name, String(error.message || error));
                return;         // WHY: the next steps start where this one ends
            }
        }
    }

    // In the window of the desktop app: src-tauri/src/main.rs prints the lines and ends the app
    async function runInApp() {
        const { emit } = window.__TAURI__.event;
        let result = "ALL PASS";
        window.addEventListener("error", event => { result = "an error of the window: " + event.message; });
        window.addEventListener("unhandledrejection", event => { result = "a rejection of the window: " + (event.reason?.stack || event.reason); });
        await until(() => typeof app === "object" && app.isReady, "the start");
        await run({ report(name, fault) {
            emit("check-line", (fault ? "  FAIL  " : "  ok    ") + name + (fault ? ": " + fault : ""));
            if (fault) result = "FAILED";
        } });
        emit("check-done", result);
    }

    return { run, runInApp };

})();
