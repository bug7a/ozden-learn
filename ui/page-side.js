// Bismillah
// page-side.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// The part of Ozden Learn that lives in the page of the learner: it runs the code, reports a mistake with its line and
// stops a loop that never ends. It says all of it with postMessage. The page runs twice: the one the learner sees
// ("show") tells which object is under the mouse, a hidden copy of it ("check") is looked at and pressed by the checks.
// WHY one global name: every other name of the page belongs to the learner.
const OzdenLearn = (function () {

    const LONGEST_RUN = 1000;       // ms: code that goes on longer in one go is stopped
    const LONGEST_FILE = 2000;      // ms: a picture that has not come until then is taken as missing
    const CODE_NAME = "code.js";    // the name of the learner's code in the errors of Chrome
    let codeAddress = "";           // its name in the ones of WebKit
    const IS_ENDLESS_CALL = /call stack|recursion/;     // "Maximum call stack size exceeded", in Firefox "too much recursion"
    let runBegan = 0;
    let hasStopped = false;
    let clock = null;               // the time of the hidden copy
    const realTimeout = window.setTimeout.bind(window);
    const madeAt = new Map();       // object -> the line of the code that made it
    const kindOf = new Map();       // object -> the word it was made with: "Box"
    const OBJECTS_REST = 300;       // ms between two looks at the objects of the page
    const OBJECTS_PART = 20;        // a look takes at most one part of this many of the time: a page with thousands of objects
    const MOST_PLACES = 60;         // of one line: the page does not show more of them
    const NO_PLACE = -1000;         // the left and the top basic.js gives an object whose place is not written
    const skipped = new Set();      // lines of the code whose objects the checks do not see (step-check.js)
    const lost = new Set();         // the objects that stood outside of the page when it opened, for the checks

    function send(type, more = {}) {
        // WHY "*": the frame has no origin of its own, and nothing secret is in these messages
        window.parent.postMessage({ ozdenLearn: type, ...more }, "*");
    }

    // *** THE CODE
    function startPage({ mode, lessonKey, stepIndex, skips = [], code, tellsObjects }) {
        skips.forEach(line => skipped.add(line));
        window.addEventListener("error", reportError);
        ["dragover", "drop"].forEach(type => window.addEventListener(type, keepPage));
        rememberLines();
        if (mode === "check") clock = takeClock();
        runCode(code);
        if (mode === "show") {
            showPage(tellsObjects);
            return;
        }
        // After the listener of basic.js, which calls start()
        window.addEventListener("load", async () => {
            try {
                await filesSettled();
                const checks = OzdenLessons[lessonKey].steps[stepIndex]?.checks || [];
                objectsIn(page.mainBox).filter(isOutside).forEach(({ object }) => lost.add(object));
                const placeOfLost = textOfLost();
                const results = hasStopped ? [] : checks.map(runCheck);
                const firstOpen = results.find(({ isDone }) => !isDone);
                if (firstOpen && placeOfLost) firstOpen.now ??= placeOfLost;
                send("checked", { results, made: madeLines() });
            } catch (error) {
                // WHY: a fault of the app itself, not of the learner: without a word of it the window would wait forever
                send("broken", { text: String(error) });
            }
        });
    }

    function runCode(code) {
        // WHY a file of its own: see runScripts() of learner-page.js
        codeAddress = URL.createObjectURL(new Blob([safeCode(code) + "\n//# sourceURL=" + CODE_NAME], { type: "text/javascript" }));
        const script = document.createElement("script");
        script.async = false;
        script.src = codeAddress;
        document.head.append(script);
    }

    // WHY the code as it is when no guarded one can be read: the mistake then has the words and the line of the learner
    function safeCode(code) {
        const guarded = [LoopGuard.guard(code), LoopGuard.guard(code, { tellsValues: false })];
        return guarded.find(canBeRead) ?? code;
    }

    function canBeRead(code) {
        try {
            new Function(code);
            return true;
        } catch {
            return false;
        }
    }

    // Not a mistake: the browser says that a size changed again while it told of the sizes (onResize), and tells it a frame later
    const isNoticeOfSizes = event => !event.error && /ResizeObserver loop/.test(event.message);

    function reportError(event) {
        if (hasStopped || isNoticeOfSizes(event)) return;
        hasStopped = true;
        send("error", { text: withItsLetters(event.message.replace(/^Uncaught /, "")), line: lineOf(event) });
    }

    // WHY: a file or a link that is dropped on the page would open in its place, or in the one of the app (keepWindow() of app.js)
    function keepPage(event) {
        if (opensPage(event)) event.preventDefault();
    }

    // WHY try: Firefox does not let the page look into every drag
    function opensPage(event) {
        try {
            return ["Files", "text/uri-list"].some(type => event.dataTransfer?.types.includes(type));
        } catch {
            return false;
        }
    }

    // Firefox writes a name with letters like "ş" as yanl\u0131\u015F
    const withItsLetters = text => text.replace(/\\(?:u([0-9A-F]{4})|x([0-9A-F]{2}))/g, (whole, long, short) => String.fromCharCode(parseInt(long || short, 16)));

    // A mistake may come out in basic.js: its line is then the one of the learner that called it
    function lineOf(event) {
        if (IS_ENDLESS_CALL.test(event.message)) return lineOfCall(event.error?.stack) || event.lineno;
        if (event.filename.endsWith(CODE_NAME) || event.filename === codeAddress) return event.lineno;
        const called = lineInStack(event.error?.stack);
        if (called) return called;
        // WHY: code that can not be read never ran, so its mistake carries no name of a file, but its line is right
        return event.error instanceof SyntaxError ? event.lineno : 0;
    }

    // The line that calls again and again: the first one that stands in the stack twice. WHY not the line of the mistake: it is
    // where the room for one more call ended, in any line of the function or, in Chrome, in line 1
    function lineOfCall(stack) {
        const lines = [CODE_NAME, codeAddress].flatMap(name => String(stack).split(name + ":").slice(1).map(text => parseInt(text, 10)));
        return lines.find((line, index) => lines.indexOf(line) < index) || lines[0] || 0;
    }

    // Asked at every turn of every loop (loop-guard.js). seen: the values of its question; a for of a list has none
    function turn(line, seen) {
        const now = performance.now();
        if (!runBegan) {
            runBegan = now;
            realTimeout(() => { runBegan = 0; });
        }
        if (!hasStopped && now - runBegan < LONGEST_RUN) return true;
        if (!hasStopped) {
            hasStopped = true;
            send("loop", { line, values: readValues(seen), isOfList: !seen });
        }
        throw new Error("The loop did not end");
    }

    function readValues(seen = () => ({})) {
        try {
            return Object.fromEntries(Object.entries(seen()).filter(([, value]) => typeof value !== "object").map(([name, value]) => [name, String(value)]));
        } catch {
            return {};
        }
    }

    // *** THE CLOCK OF THE CHECKS
    // In the hidden copy the time stands still until a check lets it pass. WHY: a check can not wait for real seconds,
    // and a page that counts them must be the same at every look.
    function takeClock() {
        const FIRST_TIMER = 1e6;        // WHY: far from the numbers of the real timers that run already
        const RealDate = Date;
        const [clearRealTimeout, clearRealInterval] = [window.clearTimeout.bind(window), window.clearInterval.bind(window)];
        const jobs = new Map();
        let now = RealDate.now();
        let lastId = FIRST_TIMER;

        window.Date = new Proxy(RealDate, {
            construct: (target, values, made) => Reflect.construct(target, values.length ? values : [now], made),
            apply: () => new RealDate(now).toString(),
            get: (target, name) => name === "now" ? () => now : target[name],
        });
        const add = isRepeated => (run, wait = 0, ...values) => {
            const every = Math.max(1, Number(wait) || 0);
            jobs.set(++lastId, { run: () => run(...values), at: now + every, every: isRepeated ? every : 0 });
            return lastId;
        };
        window.setTimeout = add(false);
        window.setInterval = add(true);
        window.clearTimeout = window.clearInterval = id => {
            if (jobs.delete(id)) return;
            clearRealTimeout(id);
            clearRealInterval(id);
        };

        // Lets the time pass: what waits for it runs in its order
        function wait(ms) {
            const end = now + ms;
            while (!hasStopped) {
                const [next] = [...jobs].filter(([, job]) => job.at <= end).sort(([, one], [, other]) => one.at - other.at);
                if (!next) break;
                const [id, job] = next;
                now = job.at;
                if (job.every) job.at += job.every;
                else jobs.delete(id);
                actAsPerson(job.run);
            }
            now = end;
        }

        // Another time of the day; what waits goes on waiting as long as before
        function setTime(hour, minute, second) {
            const time = new RealDate(now);
            time.setHours(hour, minute, second, 0);
            const distance = time.getTime() - now;
            now += distance;
            jobs.forEach(job => { job.at += distance; });
        }

        const time = () => {
            const date = new RealDate(now);
            return { hour: date.getHours(), minute: date.getMinutes(), second: date.getSeconds() };
        };
        return { wait, setTime, time };
    }

    // One thing the checks do to the page. A mistake in it is told as one of the learner, and each has its own time to run
    function actAsPerson(run) {
        runBegan = 0;
        try {
            run();
        } catch (error) {
            window.reportError(error);
        }
    }

    // *** THE PAGE THE LEARNER SEES
    function showPage(tellsObjects) {
        window.addEventListener("load", async () => {
            await filesSettled();
            if (hasStopped) return;
            send("ran");
            if (tellsObjects) tellObjects("");
        });
        window.addEventListener("message", answerWindow);
        let last = null;
        const tellOver = object => {
            if (object === last) return;
            last = object;
            send("over", { object: object && measuresOf(object) });
        };
        document.addEventListener("mousemove", event => tellOver(objectAt(event.clientX, event.clientY)));
        document.documentElement.addEventListener("mouseleave", () => tellOver(null));
        document.addEventListener("mousedown", () => tellOver(null));
    }

    // What the window asks: the object made at a line, after a new value of one of its measures when set is given
    function answerWindow(event) {
        if (event.source !== window.parent || event.data?.ozdenLearnAsks !== "measure") return;
        const { ticket, first, last, set } = event.data;
        const isMadeThere = made => madeAt.get(made) >= first && madeAt.get(made) <= last;
        const object = [...madeAt.keys()].find(made => isMadeThere(made) && made.elem.isConnected);
        if (object && set) object[set.prop] = set.value;
        send("measured", { ticket, object: object ? measuresOf(object) : null });
    }

    // WHY from a stack: the line is known only while the object is being made
    function rememberLines() {
        for (const name of ["Box", "Button", "Label", "Input", "Icon", "startBox", "HGroup", "VGroup"]) {
            const make = window[name];
            window[name] = function (...params) {
                const line = lineInStack(new Error().stack);
                const object = make.apply(this, params);
                if (line && object) {
                    madeAt.set(object, line);
                    kindOf.set(object, name);
                }
                return object;
            };
        }
    }

    const lineInStack = stack => [CODE_NAME, codeAddress].map(name => parseInt(String(stack).split(name + ":")[1], 10)).find(Boolean) || 0;

    // The lines that made an object, with its word: a loop makes many at one line
    function madeLines() {
        const lines = new Map([...madeAt].map(([object, line]) => [line, kindOf.get(object)]));
        return [...lines].map(([line, kind]) => ({ line, kind }));
    }

    // left, top: from the corner of the page; startLeft, startTop: the corner its own left and top are counted from
    function measuresOf(object) {
        const placed = objectsIn(page.mainBox).find(item => item.object === object);
        return placed ? measuresAt(placed) : null;
    }

    function measuresAt({ object, left, top }) {
        return { line: madeAt.get(object), left, top, width: object.width, height: object.height, startLeft: left - object.left, startTop: top - object.top };
    }

    // What is on the page, for the list beside it: said again when something of it changes
    function tellObjects(lastTold) {
        const began = performance.now();
        const rows = objectRows();
        const told = JSON.stringify(rows);
        if (told !== lastTold) send("objects", { rows });
        realTimeout(() => tellObjects(told), Math.max(OBJECTS_REST, (performance.now() - began) * OBJECTS_PART));
    }

    // A row for each line of the code, as a loop makes many with one: { line, kind, count, places, least, most, isMissing }
    function objectRows() {
        const rows = new Map();
        for (const placed of objectsIn(page.mainBox).filter(({ object }) => madeAt.has(object))) {
            const line = madeAt.get(placed.object);
            const kind = kindOf.get(placed.object);
            const key = line + " " + kind;
            if (!rows.has(key)) rows.set(key, { line, kind, count: 0, places: [], least: null, most: null, isMissing: false });
            addToRow(rows.get(key), placed);
        }
        return [...rows.values()];
    }

    function addToRow(row, placed) {
        const { object } = placed;
        row.count++;
        if (row.places.length < MOST_PLACES) row.places.push(measuresAt(placed));
        for (const prop of ["left", "top", "width", "height"]) {
            row.least = { ...row.least, [prop]: Math.min(row.least?.[prop] ?? Infinity, object[prop]) };
            row.most = { ...row.most, [prop]: Math.max(row.most?.[prop] ?? -Infinity, object[prop]) };
        }
        if (object._type !== "image") return;
        const picture = pictureOf(object);
        if (picture.getAttribute("src") && picture.complete && !picture.naturalWidth) row.isMissing = true;
    }

    // The one on top
    function objectAt(x, y) {
        const isOver = ({ object, left, top }) => madeAt.has(object) && object.visible != 0 &&
            x >= left && y >= top && x < left + object.width && y < top + object.height;
        return objectsIn(page.mainBox).reverse().find(isOver)?.object || null;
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

    const isOutside = ({ object, left, top }) => left + object.width < 0 || top + object.height < 0 || left >= page.width || top >= page.height;

    // Why the first of the lost ones is not seen: "left 5000", or that its left was never written. null: none is lost
    function textOfLost() {
        const found = objectsIn(page.mainBox).find(({ object }) => lost.has(object));
        if (!found) return null;
        const prop = found.left + found.object.width < 0 || found.left >= page.width ? "left" : "top";
        const value = found.object[prop];
        return value === NO_PLACE ? { en: "no " + prop, tr: prop + " yok" } : prop + " " + value;
    }

    // WHY _type: the classes of basic.js are not global. Its kinds: box, button, textbox, label, image
    // WHY not a lost one: a button nobody can see is not on the page. One that comes in later is
    const objectsOf = kind => objectsIn(page.mainBox).filter(placed => placed.object._type === kind && !skipped.has(madeAt.get(placed.object)) && !(lost.has(placed.object) && isOutside(placed)));

    // What every object has. color: of its ground, textColor: of its letters, as the browser says them ("rgb(255, 0, 0)")
    function factsOf({ object, left, top }) {
        const elem = object.inputElement || object.elem;
        const { backgroundColor, color, pointerEvents } = getComputedStyle(elem);
        return {
            left, top, width: object.width, height: object.height, color: backgroundColor, textColor: color, isSeen: elem.getClientRects().length > 0,
            // WHY not always: a press on an object that takes none goes to nothing on the real page too
            press() { if (pointerEvents !== "none") actAsPerson(() => elem.click()); },
        };
    }

    const buttons = () => objectsOf("button").map(item => ({ ...factsOf(item), text: item.object.elem.innerText.trim() }));
    // put(): another text, so an old answer is not taken for a new one
    const labels = () => objectsOf("label").map(item => ({
        ...factsOf(item), text: item.object.elem.innerText.trim(), fontSize: item.object.fontSize, put: value => { item.object.text = value; },
    }));
    const boxes = () => objectsOf("box").map(factsOf);

    function icons() {
        return objectsOf("image").map(item => {
            const picture = pictureOf(item.object);
            return { ...factsOf(item), file: picture.getAttribute("src") || "", turn: item.object.rotate || 0, isShown: picture.complete && picture.naturalWidth > 0 };
        });
    }

    // The text boxes. write(): as a person who types it; put(): the page is not told, so only a press can bring it in
    function inputs() {
        return objectsOf("textbox").map(item => {
            const { object } = item;
            const put = value => { object.inputElement.value = value; };
            const write = value => actAsPerson(() => {
                put(value);
                for (const event of [new Event("input", { bubbles: true }), new KeyboardEvent("keyup", { key: value.slice(-1), bubbles: true }), new Event("change", { bubbles: true })]) {
                    object.inputElement.dispatchEvent(event);
                }
            });
            return { ...factsOf(item), text: object.text, title: object.titleElement.innerText.trim(), write, put };
        });
    }

    // The pictures and the letters of the page. WHY the letters too: the size of a text is another one before they come
    async function filesSettled() {
        const waiting = objectsOf("image").map(({ object }) => pictureOf(object)).filter(picture => !picture.complete);
        const settled = waiting.map(picture => new Promise(done => ["load", "error"].forEach(name => picture.addEventListener(name, done, { once: true }))));
        await Promise.race([Promise.all([document.fonts.ready, ...settled]), new Promise(done => realTimeout(done, LONGEST_FILE))]);
    }

    // A key of the keyboard, as when the page has it: "ArrowLeft"
    const key = name => actAsPerson(() => ["keydown", "keyup"].forEach(kind => {
        document.body.dispatchEvent(new KeyboardEvent(kind, { key: name, code: name, bubbles: true, cancelable: true }));
    }));

    // What a play on the page showed: it is played once for all the checks of the step
    const played = new Map();
    function once(name, play) {
        if (!played.has(name)) played.set(name, play());
        return played.get(name);
    }

    // Presses the first button many times and answers what the page showed after each one
    const pressManyTimes = count => once("presses", () => {
        const presses = [];
        for (let i = 0; i < count && buttons().length && !hasStopped; i++) {
            buttons()[0].press();
            presses.push({ icons: icons(), text: buttons()[0].text });
        }
        return presses;
    });

    const look = {
        icons, buttons, labels, inputs, boxes, key, once, pressManyTimes,
        pageColor: () => getComputedStyle(document.body).backgroundColor,
        wait: seconds => clock.wait(seconds * 1000), setTime: (...values) => clock.setTime(...values), time: () => clock.time(),
    };

    return { startPage, turn };

})();
