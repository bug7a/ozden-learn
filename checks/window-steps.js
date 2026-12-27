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
//     await WindowSteps.run({ report(name, fault), picture(name), group });      fault: "" when it is right
// group: "lessons" or "own" (the projects of the person's own); without it both, one after the other.
const WindowSteps = (function () {

    const LONGEST_WAIT = 5000;      // ms: until something must be seen
    const LOOKED = 1000;            // ms: the checks have looked at a code twice
    const POINTER = 1;
    const SIDE_BY_SIDE = 6;         // pages at a time
    const messages = [];
    window.addEventListener("message", event => { if (event.data?.ozdenLearn) messages.push(event.data); });

    const lesson = () => app.root.lesson || app.root.ownProject;       // the columns of the screen that is open
    const own = () => app.root.ownProject;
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
        const found = [...document.querySelectorAll('[role="button"], button, [role^="menuitem"], [role="tab"]')].reverse()
            .find(elem => seen(elem) && [elem.innerText.trim(), elem.getAttribute("aria-label")].includes(text));
        if (!found) throw new Error("no button: " + text);
        return found;
    }
    const press = text => buttonOf(text).click();
    const aboutRows = () => [...document.querySelectorAll('[role="dialog"] [aria-label*=": "]')];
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
        press(tx("Undo"));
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

    // What a page that means harm would try. Each one that works is a fault of the rules (src-tauri/src/page.rs, and
    // rules() of ui/learner-page.js in a browser)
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

    // *** AN OWN PROJECT
    const ownNow = () => Progress.ownOf(Progress.ownIdIn(Progress.get("openProject")));
    const rowOf = name => own().rows().find(row => row.name === name);
    const pieceButton = key => tx("Put it into my code") + ": " + textOf(Pieces.get(key).name);
    const untilRow = (name, isSo = () => true) => until(() => rowOf(name) && isSo(rowOf(name)), "the row " + name + " among " + own().rows().map(row => row.name).join(", "));
    const optionOf = text => [...document.querySelectorAll('[role="option"]')].find(elem => elem.innerText.includes(text));

    // The row of an object, or of a piece: it is pressed by its first word
    function rowElement(place, text) {
        const found = [...place.elem.querySelectorAll('[role="button"]')].find(elem => elem.innerText.trim().split(/\s*\n/)[0].startsWith(text));
        if (!found) throw new Error("no row: " + text);
        return found;
    }

    // As the keyboard writes: a letter at a time over what is selected
    function typeName(name) {
        for (const letter of name) editor().insertText(letter);
        key("Enter");
    }

    function fillField(elem, text) {
        elem.focus();
        elem.value = text;
        elem.dispatchEvent(new Event("input", { bubbles: true }));
    }

    // The alt texts of a saved page, opened in a frame of its own
    async function altsOf(html) {
        const frame = document.createElement("iframe");
        frame.style.cssText = "position: fixed; left: -1000px; width: 600px; height: 420px;";
        frame.srcdoc = html;
        const loaded = new Promise(done => frame.addEventListener("load", done, { once: true }));
        document.body.append(frame);
        await loaded;
        const pictures = () => [...frame.contentDocument.querySelectorAll("img")];
        await until(() => pictures().length, "the pictures of the saved page");
        const alts = pictures().map(picture => picture.alt);
        frame.remove();
        return alts;
    }

    async function pictureFile(name) {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 40;
        canvas.getContext("2d").fillRect(5, 5, 20, 20);
        return new File([await new Promise(done => canvas.toBlob(done, "image/png"))], name, { type: "image/png" });
    }

    // Runs a code as an own project does. The answer: the fault, or "" when it goes on for a while without one
    async function runOwnCode(code) {
        const RUNS_FOR = 1400;      // ms: loop() runs after a second
        const container = document.createElement("div");
        Object.assign(container.style, { position: "absolute", left: "0", top: "0", opacity: "0", pointerEvents: "none" });
        document.body.append(container);
        let fault = "it did not run";
        const opened = LearnerPage.open({ ...ownSource(), mode: "show", pictures: Pictures.addresses(), tellsObjects: true, code, basicFiles: Runner.FILES, container, ...Backend.frame, onMessage: message => {
            if (message.ozdenLearn === "ran") fault = "";
            if (["error", "loop", "broken"].includes(message.ozdenLearn)) fault = message.text || message.ozdenLearn;
            if (message.ozdenLearn === "objects" && message.rows.some(row => row.isMissing)) fault = "a picture is missing";
        } });
        await sleep(RUNS_FOR);
        opened.close();
        container.remove();
        return fault;
    }

    // *** THE STEPS OF THE LESSONS
    const LESSON_STEPS = {
        async "the first line changes the page"({ picture }) {
            await until(() => app.root.firstEditor && messages.some(message => message.ozdenLearn === "ran"), "the first page");
            await picture("1-first");
            messages.length = 0;
            press("tomato");
            await until(() => messages.some(message => message.ozdenLearn === "ran"), "the page after another color");
            const { firstEditor } = app.root;
            expect(firstEditor.getValue() === 'page.color = "tomato";', "the line: " + firstEditor.getValue());
            firstEditor.focusEditor();
            firstEditor.insertText(" ");
            runEditMenu("undo");
            expect(firstEditor.getValue() === 'page.color = "tomato";', "the menu does not undo here: " + firstEditor.getValue());
            draw();         // as with another size of the window
            expect(app.root.firstEditor.getValue() === 'page.color = "tomato";', "the line is lost with a new draw: " + app.root.firstEditor.getValue());
        },
        async "the language changes the whole window"() {
            press("English");
            await untilText("Write your first line of code.");
            press("Türkçe");
            await untilText("İlk kod satırını yaz.");
        },
        // WHY a leaf of its own: a browser draws the mark of the app in that corner
        async "the corner of the window is a little apart, behind another program it is not"() {
            const { hasWindowButtons } = Backend;
            const { hasFocus } = document;
            let leaf = null;
            // As the browser writes it: rgb(231, 233, 235)
            const written = color => { const { style } = document.createElement("i"); style.color = color; return style.color; };
            const colorOfCorner = async (isInFront, color, what) => {
                document.hasFocus = () => isInFront;
                window.dispatchEvent(new Event(isInFront ? "focus" : "blur"));
                await until(() => getComputedStyle(leaf.elem).backgroundColor === written(color), what + ": " + color);
            };
            try {
                Backend.hasWindowButtons = true;
                leaf = createIn(page, drawWindowButtons);
                await colorOfCorner(true, colors.corner, "the corner in front");
                await colorOfCorner(false, colors.side, "the corner behind another program");
                await colorOfCorner(true, colors.corner, "the corner in front again");
            } finally {
                Object.assign(Backend, { hasWindowButtons });
                document.hasFocus = hasFocus;
                leaf?.remove();
            }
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
        // WHY: gray around a sky blue page, or an edge between two pixels, looks blurred
        async "the edge of the page is a line over it, on whole pixels"() {
            const { stage } = lesson().resultColumn;
            const frame = stage.elem.parentElement;
            const looks = () => {
                const lines = [...frame.children].filter(elem => getComputedStyle(elem).boxShadow.includes("inset"));
                expect(lines.length === 1 && lines[0].offsetWidth === frame.offsetWidth && getComputedStyle(frame).boxShadow === "none", "the edge is not over the page");
                const { left, top, width, height } = frame.getBoundingClientRect();
                expect([left, top, width, height].every(Number.isInteger), "the edge is between two pixels: " + [left, top, width, height]);
            };
            looks();
            press("Büyük göster");
            looks();
            key("Escape");
            await until(() => !lesson().resultColumn.isLarge(), "the page is small again");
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
        async "About opens from the settings, and every row leads to a page the app knows"({ picture }) {
            const asked = [];
            const { open } = window;
            const { openLink } = Backend;
            try {
                window.open = () => null;       // (the desktop app opens nothing in this check either)
                Backend.openLink = async url => {
                    // WHY through the app: it refuses an address that is not in its list
                    const answer = await openLink(url).then(() => "", error => " refused: " + error);
                    asked.push(url + answer);
                };
                press("Ayarlar");
                const row = [...document.querySelectorAll('[role^="menuitem"]')].find(elem => elem.innerText.startsWith("Ozden Learn hakkında"));
                expect(row?.innerText.includes(APP_VERSION), "the settings do not end with About and the version: " + row?.innerText);
                row.click();
                await until(About.isOpen, "About");
                for (const text of ["Sürüm " + APP_VERSION, "Buğra Özden · bug7a.github.io", "Yardımcı", Backend.isDesktop ? "Web sitesi" : "Masaüstü"]) await untilText(text);
                await sleep(300);       // (the card has come)
                await picture("1-about");
                const links = aboutRows().filter(elem => elem.getAttribute("role") === "link");
                expect(aboutRows().length === 7 && aboutRows().every(elem => elem.tabIndex === 0), "the keyboard does not reach every row");
                links.forEach(elem => elem.click());
                await until(() => asked.length === links.length, "the pages of the rows");
                expect(links.length === (Backend.isDesktop ? 6 : 7) && asked.every(url => /^https:\/\/\S+$/.test(url)), "the rows lead to " + asked.join(", "));
                key("Escape");
                await until(() => !About.isOpen(), "About is closed");
            } finally {
                window.open = open;
                Backend.openLink = openLink;
            }
        },
        // In a browser the row leads to a page of the web: there the answer of the desktop app is a text of the step
        async "the licenses take the place of About, and the way back is one step"({ picture }) {
            const { isDesktop, licenses } = Backend;
            const card = () => document.querySelectorAll('[role="dialog"]');
            const openLicenses = async () => {
                aboutRows().at(-1).focus();
                aboutRows().at(-1).click();
                await until(() => card().length === 2 && textsSeen().includes("THE RUST CRATES"), "the licenses");
            };
            try {
                if (!isDesktop) Object.assign(Backend, { isDesktop: true, licenses: async () => "THE RUST CRATES (2)\n\n" + "- a crate: MIT\n".repeat(9000) });
                About.open();
                await sleep(300);       // (the card has come)
                await openLicenses();
                await sleep(300);
                await picture("1-licenses");
                const text = document.querySelector('[role="region"][aria-label="Lisanslar"]');
                expect(text.scrollHeight > 20 * text.clientHeight, "the licenses do not scroll: " + text.scrollHeight);
                key("Escape");
                await until(() => card().length === 1, "About again");
                expect(About.isOpen() && document.activeElement === aboutRows().at(-1), "the keyboard is not on the row it came from");
                await openLicenses();
                press("Kapat");
                await until(() => !card().length, "both are closed");
                expect(!About.isOpen(), "About thinks it is open");
            } finally {
                Object.assign(Backend, { isDesktop, licenses });
            }
        },
        async "About follows the size of the texts, and the menu does not write under it"() {
            const widthOfCard = () => document.querySelector('[role="dialog"]')?.offsetWidth;
            const before = code();
            setTextSize("normal");      // (Safari has the window of the person: a wide one has larger texts by itself)
            // (in the menu of macOS About is an event of the app)
            if (Backend.isDesktop) window.__TAURI__.event.emit("show-about");
            else About.open();
            await until(() => widthOfCard() === 480, "the card, " + widthOfCard() + " px wide");
            setTextSize("larger");
            await until(() => widthOfCard() === 640, "the larger card, " + widthOfCard() + " px wide");
            await sleep(300);
            const { bottom, top } = document.querySelector('[role="dialog"]').getBoundingClientRect();
            expect(top >= 0 && bottom <= innerHeight, "the larger card does not fit: " + top + " to " + bottom + " of " + innerHeight);
            runEditMenu("undo");
            expect(code() === before, "the undo of the menu changed the code under About");
            setTextSize("normal");
            await until(() => widthOfCard() === 480, "the smaller card again");
            press("Kapat");
            await until(() => !About.isOpen(), "About is closed");
            setTextSize("window");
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
            expect(getComputedStyle(lesson().resultColumn.stage.elem.parentElement).backgroundColor === "rgb(255, 255, 255)", "a page with no color is not white");
            await write('page.color = "skyblue";');
            await untilPassed();
            expect(Progress.projectOf("hello").done === 1, "the first project is not kept");
        },
        async "a name that is cut is told whole under the pointer"() {
            const { lblName } = lesson().lessonColumn;
            const whole = lblName.elem.innerText;
            const saysIt = () => [...document.querySelectorAll('[role="status"]')].some(elem => elem.innerText === whole);
            const point = type => lblName.elem.dispatchEvent(new MouseEvent(type));
            point("mouseenter");
            expect(!saysIt(), "a name that fits is told again");
            point("mouseleave");
            lblName.elem.style.width = "20px";
            point("mouseenter");
            expect(saysIt(), "the whole name is not told");
            point("mouseleave");
            expect(!saysIt(), "it stays when the pointer is gone");
            lblName.elem.style.width = "100%";
        },
        async "the keys open the next step, the code stays"() {
            key("Enter", { ctrlKey: true });
            await until(() => kept().step === 1, "the second step");
            expect(code().includes('page.color = "skyblue";'), "the line of the first step is gone");
            expect(isOff("Sonraki adım"), "the second step is open at once");
        },
        async "a wrong name is told under its line"({ picture }) {
            await write('pge.color = "gold";');
            const line = editor().cursorLine;
            await untilText("Kod " + line + ". satırda durdu");
            expect(textsSeen().includes("page"), "it does not say what was meant");
            await picture("2-mistake");
            await write(" ");
            await sleep(100);
            lesson().codeColumn.placeCaret(1, 1);
            press("Satıra git");
            expect(editor().cursorLine === line, "the button leads to line " + editor().cursorLine);
            press("Geri al");
            await undoUntil(() => !textsSeen().includes("satırda durdu"), "the note goes with the mistake");
        },
        async "a missing bracket and a mistake in basic.js have the line of the learner"() {
            const line = editor().cursorLine;
            const NO_NEW_PAGE = "Sayfa ancak kodun hepsi çalışınca değişir";
            const MISTAKES = [
                { wrong: "Box(0, 0, 10, 10;", advice: "Hiçbir satır çalışmadı", isPageOld: false },     // (its own words say it)
                { wrong: "Box(0, 0, 10, 10).aline(undefined);", advice: "Önceki satırlar çalıştı", isPageOld: true },
                { wrong: 'JSON.parse("a");', advice: "Önceki satırlar çalıştı", isPageOld: true },
                { wrong: 'setTimeout(() => page.nothing(), 300);', advice: "Önceki satırlar çalıştı", isPageOld: false },     // the page is there by then
            ];
            for (const { wrong, advice, isPageOld } of MISTAKES) {
                await write(wrong);
                await untilText("Kod " + line + ". satırda durdu");
                expect(textsSeen().includes(advice), "it does not say what ran: " + wrong);
                expect(textsSeen().includes(NO_NEW_PAGE) === isPageOld, "the page is told wrong: " + wrong);
                await undoUntil(() => !textsSeen().includes("satırda durdu"), "the note goes with " + wrong);
            }
        },
        async "without its last bracket the code stops at a line it has"() {
            const line = editor().cursorLine;
            const cut = code().trimEnd().replace(/\};?$/, "");
            lesson().codeColumn.change(cut);
            await untilText("Kod " + cut.trimEnd().split("\n").length + ". satırda durdu");
            await undoUntil(() => !textsSeen().includes("satırda durdu"), "the note goes with the bracket");
            lesson().codeColumn.placeCaret(line, code().split("\n")[line - 1].length + 1);     // the next steps write where the ones before did
        },
        async "a mistake is told in the right words, also of a name with Turkish letters"() {
            const MISTAKES = [
                ["let yılan; yılam();", "`yılam` adında bir şey yok. `yılan` olabilir mi?"],
                ["let düğme = Box(0, 0, 9, 9); düğme.yanlış();", "`düğme.yanlış` ( ) ile çağrılabilen bir şey değil."],
                ["let sayı; let sayı;", "`sayı` adı iki kez verilmiş."],
                ["for (let i = 0, i < 5, i++) { }", "`for` içindeki üç bölümün arasına virgül değil `;` gelir."],
                ["const renk = 1; renk = 2;", "`const` ilk değerini korur."],
                ["let kutu; kutu.left = 5;", "Bu satırda kullanılan bir şey henüz yok."],
            ];
            for (const [wrong, words] of MISTAKES) {
                await write(wrong);
                await untilText(words.replace(/`/g, ""));
                await undoUntil(() => !textsSeen().includes("satırda durdu"), "the note goes with " + wrong);
            }
        },
        async "a property that is written wrong gets a note, the page goes on"({ picture }) {
            const SLIPS = [
                ["page.colr = 1;", "colr", "color"],
                ["const lblOne = Label({ left: 9, tpo: 9 });", "tpo", "top"],
                ["const boxOne = Box({ left: 9 }); boxOne.hight = 30;", "hight", "height"],
                ["const list = []; list.push(Label({ left: 9 })); list[0].tetx = 5;", "tetx", "text"],
            ];
            const wordsOf = (name, meant) => name + " hiçbir şeyi değiştirmiyor: öyle bir ad yok. " + meant + " olabilir mi?";
            for (const [wrong, name, meant] of SLIPS) {
                await write(wrong);
                await untilText(wordsOf(name, meant));
                expect(!textsSeen().includes("satırda durdu") && !hasButton("Satıra git"), "the page is told as stopped: " + wrong);
                if (name === "hight") await picture("2-slip");
                setTextSize("larger");
                expect(textsSeen().includes(wordsOf(name, meant)), "the note is gone with another size of the texts");
                setTextSize("window");
                await undoUntil(() => !textsSeen().includes("öyle bir ad yok"), "the note goes with " + wrong);
            }
        },
        async "no right code gets a note of a name that is written wrong"() {
            const codes = PROJECTS.flatMap(key => OzdenLessons[key].steps).flatMap(step => [step.opening, step.solution]).flatMap(make => [make((english, turkish) => turkish), make(english => english)]);
            const ownNames = ["const boxBall = Box({ left: 1, speed: 4 });\nboxBall.colr = 2;\nprintln(boxBall.colr);", "const card = Box({ left: 1 });\ncard.txt = Label({ text: \"a\" });", "const day = { lef: 2 };\nday.tpo = 3;"];
            for (const code of [...codes, ...BookEntries.keys().map(BookEntries.pageOf), ...ownNames]) {
                const slip = Spelling.find(code);
                expect(!slip, JSON.stringify(slip) + " in " + code);
            }
        },
        async "a line outside of start is told where it belongs, a name of the browser as one"() {
            const before = code();
            lesson().codeColumn.change('page.color = "red";\n' + before);
            await untilText("Kod 1. satırda durdu");
            expect(textsSeen().includes("start içine"), "it does not say where the line belongs");
            await undoUntil(() => !textsSeen().includes("satırda durdu"), "the note goes with the line");
            // (an empty line first: the caret comes back to the start of the code, not into its first word)
            lesson().codeColumn.change("\nlet top = 40;\n" + before);
            await untilText("top adını tarayıcının kendisi kullanıyor");
            expect(textsSeen().includes("Kod 2. satırda durdu"), "the name of the browser has not its line");
            await undoUntil(() => !textsSeen().includes("satırda durdu"), "the note goes with the name");
        },
        async "the note of a mistake does not come while the person writes on"() {
            const before = code();
            // ms after the first ones: just before the note would come (MISTAKE_REST). WHY not earlier: the run of the next letter
            // (TYPING_REST after it) takes the old note away too, and nobody would see that it was not forgotten
            const NEXT_LETTER = 1200;
            const undoAll = () => until(() => {
                if (code() !== before) press(tx("Undo"));   // one step, or two when the letters came slowly
                return code() === before && !textsSeen().includes("satırda durdu");
            }, "the code without the word");

            // WHY more than once: on a busy computer the note may be right before the next letter is written
            for (let tries = 1; ; tries++) {
                const began = Date.now();
                await write("pge");
                await until(() => messages.some(message => message.ozdenLearn === "error"), "the mistake");
                await sleep(NEXT_LETTER - (Date.now() - began));
                if (!textsSeen().includes("satırda durdu")) break;
                expect(tries < 5, "the computer is too slow for this step: the note was always there before the next letter");
                await undoAll();
            }
            await write("x");
            const wroteAt = Date.now();
            while (Date.now() - wroteAt < 700) {
                expect(!textsSeen().includes("satırda durdu"), "the note came " + (Date.now() - wroteAt) + " ms after the last letter");
                await sleep(20);
            }
            await undoAll();
        },
        async "a loop that never ends is stopped"({ picture }) {
            await write("let i = 0; while (i < 3) { }");
            await untilText("satırda durduruldu");
            await picture("3-loop");
            await undoUntil(() => !textsSeen().includes("satırda durduruldu"), "the note goes with the loop");
        },
        async "every loop without an end is stopped, and the ones with an end run as they are"() {
            const inStart = lines => "const start = function () {\n" + lines + "\n};\n";
            const endless = {
                "a list that grows": "const list = [1];\nfor (const item of list) { list.push(item); }",
                "a list that grows, without brackets": "const list = [1];\nfor (const item of list) list.push(item);",
                "a small function in the question": "const list = [1];\nwhile (list.some(function (x) { return x > 0; })) { }",
                "a question that is only a comment": "const x = 1;\nfor (let i = 0; /* for ever */; i++) { }",
                "a pattern with a bracket and a quote": "const text = '(';\nwhile (/[(\"]/.test(text)) { }",
                "a loop after n-- / 2": "let n = 9;\nconst a = n-- / 2; while (n > 0) { const b = n / 2; }",
                "a loop beside price.new / 2": "const price = { new: 4 };\nwhile (price.new / 2 > 0) { const x = 4 / 2; }",
                "a loop beside a question that is hard to read": "const x = { if: 1 };\nwhile (x && { if: 1 }) { }",
            };
            for (const [name, lines] of Object.entries(endless)) {
                const { ozdenLearn, line } = await checkedPage("hello", 0, inStart(lines));
                expect(ozdenLearn === "loop" && line === 3, name + ": " + ozdenLearn + " at line " + line);
            }
            const withEnd = {
                "a loop over a list": "let sum = 0;\nfor (const n of [1, 2, 3]) { if (n === 2) continue; sum += n; }\nif (sum !== 4) throw new Error('it counts ' + sum);",
                "a division is no pattern": "let half = 8;\nwhile (half / 2 > 1 && 4 / 2) half = half / 2;\nif (half !== 2) throw new Error('it is ' + half);",
                "a division after ++": "let n = 4;\nconst half = n++ / 2; for (let i = 0; i < 2 / 1; i++) n--;\nif (half !== 2 || n !== 3) throw new Error(half + ' ' + n);",
                "an else after a loop": "let text = '';\nif (false) for (const n of [1]) text += n; else text = 'else';\nif (text !== 'else') throw new Error('it belongs to the loop');",
            };
            for (const [name, lines] of Object.entries(withEnd)) {
                const { ozdenLearn, text } = await checkedPage("hello", 0, inStart(lines));
                expect(ozdenLearn === "checked", name + ": " + ozdenLearn + " " + text);
            }
            const empty = await checkedPage("hello", 0, inStart("while () { }"));
            expect(empty.ozdenLearn === "error", "a while without a question: " + empty.ozdenLearn);
            const { text, line } = await checkedPage("hello", 0, inStart("const price = 5;\nfor (const item of price) { }"));
            // WebKit never says the name of the list, only that a number is none
            expect(/price|^TypeError: number is not iterable/.test(text) && line === 3, "the mistake does not name the list: " + text + ", line " + line);
        },
        async "a notice of the browser about sizes is no mistake"() {
            const { ozdenLearn, text } = await checkedPage("hello", 0, 'const start = function () { window.dispatchEvent(new ErrorEvent("error", { message: "ResizeObserver loop completed with undelivered notifications." })); };');
            expect(ozdenLearn === "checked", ozdenLearn + ": " + text);
        },
        async "a negative number with a space is a number"() {
            const [{ numbers }] = CodeNumbers.find("Box({ left: - 20, top: -5, width: 30 });");
            expect(numbers.map(({ value }) => value).join() === "-20,-5,30" && numbers[0].length === 4, "the numbers: " + JSON.stringify(numbers));
        },
        async "a measure that begins with a bracket is one the code says"() {
            const valuesOf = code => CodeNumbers.find(code)[0].values.map(({ prop, text }) => prop + " " + text).join();
            const byName = valuesOf("Box({ left: (600 - 60) / 2, top: 10, width: ((60)) });");
            expect(byName === "left (600 - 60) / 2,top 10,width ((60))", "by their names: " + byName);
            const byPlace = valuesOf("Box((600 - 60) / 2, f(20), 30, 40);");
            expect(byPlace === "left (600 - 60) / 2,top f(20),width 30,height 40", "by their places: " + byPlace);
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
            await sleep(LOOKED);        // (a page that comes while a number is held takes its measure away)
            const [right, step] = [code(), kept().step];
            const overlay = lesson().resultColumn.stage.elem.parentElement.lastElementChild;
            await dragNumber("left", "Icon", 50, async () => {
                expect(overlay.innerText, "the measure of the dragged number is not shown");
                key("Escape");
            });
            await sleep(200);       // (the page answers with its measure)
            await until(() => !overlay.innerText, "the page without the measure of the number that is given back");     // (gone when the checks have answered)
            await untilPassed();
            await write("}");
            key("Enter", { ctrlKey: true });
            expect(kept().step === step, "the keys went on with a code that nobody has checked");
            await undoUntil(() => code() === right, "the right code again");
            await untilPassed();
        },
        async "a number let go before the checks have answered leaves the ones of the code"() {
            const before = code();
            await untilPassed();
            await dragNumber("left", "Icon", 50, async () => {
                messages.length = 0;
                key("Escape");
            });
            await until(() => messages.some(message => message.ozdenLearn === "checked"), "the checks after the number is back");
            await sleep(200);
            expect(code() === before && !isOff("Sonraki adım"), "the checks are the ones of the dragged number");
        },
        async "a number that is only tried finishes no step, and an example has no goal of the lesson over it"() {
            const [before, was] = [code(), { ...kept() }];
            const overlay = () => lesson().resultColumn.stage.elem.parentElement.lastElementChild;
            Progress.setProject("dice", { done: was.step, code: before.replace("left: 325", "left: 275") });
            openProject("dice");
            messages.length = 0;
            await until(() => overlay().childElementCount && messages.some(message => message.ozdenLearn === "checked"), "what is missing, over the page");
            const line = code().split("\n").findIndex(text => text.includes("Icon({"));
            lesson().codeColumn.placeCaret(line + 1, code().split("\n")[line].indexOf("Icon") + 2);
            key("F1");
            await until(() => hasButton("Örneği dene"), "the page of the word");
            press("Örneği dene");
            await until(() => hasButton("Kendi sayfama dön") && !overlay().childElementCount, "the example without the goal of the lesson");
            press("Kendi sayfama dön");
            press("Derse dön");
            await until(() => overlay().childElementCount, "the goal again");
            await dragNumber("left", "Icon", 50, async () => {
                await until(() => !isOff("Sonraki adım"), "the tried number is right");
                key("Escape");
            });
            await until(() => isOff("Sonraki adım"), "the checks of the code");
            expect(kept().done === was.step, "a number that was put back has finished the step");
            await dragNumber("left", "Icon", 50, async (x, y) => {
                editor().focusEditor();
                editor().insertText(" ");
                const typed = code();
                pointer("pointerup", window, x, y);
                expect(code() === typed, "the number is written into another place: " + code());
            });
            Progress.setProject("dice", { done: was.done, code: before });
            openProject("dice");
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
        async "the undo of the menu leaves the code alone while the page has the keys"() {
            const before = code();
            document.querySelector("iframe").focus();
            await until(() => document.activeElement?.tagName === "IFRAME", "the page has the keys");
            runEditMenu("undo");
            expect(code() === before, "a change of the code is taken back");
            editor().focusEditor();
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
            const html = await PageFile.htmlOf(PageFile.ofLesson(OzdenLessons.dice, code()));
            expect(!/(?:src|href)="(?!data:)/.test(html.replace(/<script>[\s\S]*?<\/script>/g, "")), "it loads a file");
            expect(html.includes("data:image/png;base64,") && html.includes("rollTheDice"), "the pictures or the code are missing");
            if (!Backend.isDesktop) {
                // WHY not in the desktop app: its rules let no page run in this window but the one of the learner
                const alts = await altsOf(html);
                expect(alts.length && alts.every(alt => /^images\/[\w-]+\.png$/.test(alt)), "the alt texts of the pictures: " + alts.map(alt => alt.slice(0, 40)).join(", "));
                const own = await altsOf(await PageFile.htmlOf({ name: "Alt", code: 'const start = function () { const icon = Icon(0, 0, 50, 50); icon.alt = "a cat"; icon.load("images/cat.svg"); };', pictures: { "images/cat.svg": () => "data:image/svg+xml,<svg/>" } }));
                expect(own.join() === "a cat", "the alt text of the person: " + own.join());
                const withDot = await altsOf(await PageFile.htmlOf({ name: "Dot", code: 'const start = function () { Icon(0, 0, 50, 50).load("./images/cat.svg"); };', pictures: { "images/cat.svg": () => "data:image/svg+xml,<svg/>" } }));
                expect(withDot.join() === "images/cat.svg", "./images/cat.svg is not found in the saved page: " + withDot.join());
            }
            expect(Pictures.usedIn('icon.load("./images/sun.svg")')["images/sun.svg"], "./images/sun.svg does not go into the saved page");
            const withTags = await PageFile.htmlOf({ name: "Tags", code: 'const tags = "</script></SCRIPT><!--";', pictures: {} });
            expect(new DOMParser().parseFromString(withTags, "text/html").body.textContent.trim() === "", "a closing tag in a text of the code ends the script");
            if (!Backend.isDesktop) return;
            press("Kaydet");
            await untilText("Kaydedildi: zar.htm");
        },
        async "the names of all the projects have room under a finished one"() {
            const cut = [];
            for (const [language, textSize] of [["en", "window"], ["en", "larger"], ["tr", "larger"], ["tr", "window"]]) {
                Progress.set({ language });
                setTextSize(textSize);
                for (const key of PROJECTS) {
                    const box = createIn(lesson().resultColumn.under, () => Box({ left: 0, top: 0, width: "100%", height: "100%" }));
                    createIn(box, () => drawFinishedUnder({ lesson: OzdenLessons[key], lineCount: 40, next: OzdenLessons[key], on: { savedLabel() {} } }));
                    const isCut = elem => elem.scrollWidth > elem.clientWidth + 1 || elem.getBoundingClientRect().right > box.elem.getBoundingClientRect().right + 1;
                    cut.push(...[...box.elem.querySelectorAll(".basic_label")].filter(isCut).map(elem => elem.innerText));
                    box.remove();
                }
            }
            expect(!cut.length, "cut: " + cut.join(", "));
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
        async "the theme of the system comes back after a theme of one's own"() {
            const choose = async (name, isSo) => {
                press("Ayarlar");
                press(name);
                await until(() => isSo() && app.root.lesson, name);
                await sleep(1200);      // WHY no saveNow(): the window of the desktop app must not take the theme of the kept file, which is older
            };
            const looks = [];
            for (const [name, look] of [["Koyu", "minimalDark"], ["Açık", "minimal"]]) {
                await choose(name, () => styleName === look);
                await choose("Sistem gibi", () => Progress.get("theme") === "system");
                looks.push(styleName);
            }
            expect(looks[0] === looks[1], "after dark: " + looks[0] + ", after light: " + looks[1]);
            await choose("Açık", () => styleName === "minimal");
        },
        async "a code the lines of the lesson do not fit into gets the whole code of the lesson"({ picture }) {
            const { steps } = OzdenLessons.counter;
            const stepIndex = steps.findIndex(({ key }) => key === "color");
            const before = steps[stepIndex - 1].solution(inLanguage);
            const ownWay = before.replace(/    count = count \+ 1;\n    lblCount\.text = count;/, "    lblCount.text = basic.num(lblCount.text) + 1;");
            expect(ownWay !== before, "the code of the lesson is another one now");
            const ownCode = CodeMerge.merge(before, ownWay, steps[stepIndex].opening(inLanguage), { keepMine: true });
            Progress.setProject("counter", { step: stepIndex, done: stepIndex, hints: 0, code: ownCode });
            openProject("counter");
            while (!hasButton("Çözümü göster")) press("İpucu");
            press("Çözümü göster");
            await untilText("dersin bütün kodu");
            await picture("10-whole");
            press("Koduma ekle");
            await untilPassed();
            press("Geri al");
            expect(code() === ownCode, "Undo does not bring the code of the person back");
            openProject("dice");
            await untilText("Zar bitti");
        },
        async "the comment of a place that stayed empty does not go into the next step"() {
            const { steps } = OzdenLessons.clock;
            const stepIndex = steps.findIndex(({ key }) => key === "half-past");
            const passed = steps[stepIndex].opening(inLanguage).replace("basic.time.hour * 30;", "basic.time.hour * 30 + basic.time.minute / 2;");
            Progress.setProject("clock", { step: stepIndex, done: stepIndex, hints: 0, code: passed });
            openProject("clock");
            await untilPassed();
            press("Sonraki adım");
            expect(code() === steps[stepIndex + 1].opening(inLanguage), "the next step does not open as the lesson has it:\n" + code());
            openProject("dice");
            await untilText("Zar bitti");
        },
        async "a title of the person over the page of the lesson is left alone by the checks"() {
            const { steps } = OzdenLessons.counter;
            const title = '    Label({ left: 20, top: 300, text: "Benim sayfam" });';
            const withTitle = steps[0].opening(inLanguage).replace(/^const start = .*\n/m, line => line + title + "\n");
            Progress.setProject("counter", { step: 0, done: 0, hints: 0, code: withTitle });
            openProject("counter");
            while (!hasButton("Çözümü göster")) press("İpucu");
            press("Çözümü göster");
            await until(() => hasButton("Koduma ekle"), "the solution");
            await sleep(LOOKED);
            expect(!document.body.innerText.includes("dersin bütün kodu"), "the title made the solution a wrong one");
            press("Koduma ekle");
            await untilPassed();
            expect(code().includes(title), "the title of the person is gone");
            openProject("dice");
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
            expect(!code().includes("skyblue"), "the old code is still there");
        },
    };

    // *** THE STEPS OF THE OWN PROJECTS
    const OWN_STEPS = {
        async "a new project of one's own is an empty page"({ picture }) {
            await until(() => app.isReady, "the start");
            Progress.set({ hasStarted: true, language: "en", theme: "minimal" });
            closeLesson();
            press("My projects");
            await until(() => hasButton("Empty page"), "the form of a new project");
            await picture("14-new");
            const field = document.querySelector('input[aria-label="Its name"]');
            field.focus();
            document.execCommand("insertText", false, "Garden");
            runEditMenu("undo");
            expect(field.value === "", "the menu does not undo in the name: " + field.value);
            fillField(field, "Çiçek bahçesi");
            draw();         // as with another size of the window
            const drawnAgain = document.querySelector('input[aria-label="Its name"]').value;
            expect(drawnAgain === "Çiçek bahçesi", "the name is lost with a new draw: " + drawnAgain);
            press("Start");
            await until(own, "the own project");
            expect(ownNow().name === "Çiçek bahçesi" && code() === EMPTY_PAGE, "it is not kept: " + JSON.stringify(ownNow()));
            expect(isOff("Save as a file"), "an empty page can be saved");
        },
        async "a piece comes into the code, its name is written once"({ picture }) {
            press(pieceButton("button"));
            await picture("15-added");
            expect(editor().isRenaming(), "the name is not asked");
            typeName("btnÇal");
            expect((code().match(/btnÇal/g) || []).length === 2 && !code().includes("btnName") && !editor().isRenaming(), "the name: " + code());
            await untilRow("btnÇal", ({ count, least }) => count === 1 && least.left === 40 && least.top === 40);
            const named = code();
            await undoUntil(() => code().includes("btnName"), "the first name");
            press("Undo");
            expect(code() === EMPTY_PAGE, "the piece is still there");
            key("y", { ctrlKey: true });
            key("y", { ctrlKey: true });
            expect(code() === named, "Ctrl + Y does not bring it back");
        },
        async "what is pressed is the button that is there"() {
            await untilRow("btnÇal");
            press(pieceButton("press"));
            typeName("whenPlayed");
            expect(code().includes('btnÇal.on("click", whenPlayed);') && code().includes("const whenPlayed = function"), "the code: " + code());
        },
        async "a piece has a page of its own, a new object covers no other"({ picture }) {
            rowElement(own().piecesColumn.place, "Box").click();
            await until(() => hasButton("Put it into my code"), "the page of the piece");
            await picture("16-piece");
            press("Put it into my code");
            key("Enter");
            await untilRow("boxName");
            const [button, box] = [rowOf("btnÇal"), rowOf("boxName")];
            expect(box.least.top >= button.least.top + button.least.height, "the box is at " + JSON.stringify(box.least));
            press("Pieces");
        },
        async "what a loop makes is one row, the list shows it on the page and in the code"({ picture }) {
            press(pieceButton("again"));
            await untilRow("square", ({ count, least, most }) => count === 5 && most.left - least.left === 240);
            const row = rowElement(own().resultColumn.under, "square");
            row.focus();
            row.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
            await until(() => page.elem.innerText.includes("280"), "the last place of the loop on the page");
            await picture("17-loop");
            editor().goToLine(1);
            row.click();
            expect(editor().cursorLine === rowOf("square").line, "the line " + editor().cursorLine);
            row.dispatchEvent(new MouseEvent("mouseout", { bubbles: true }));
        },
        async "larger texts leave room for the names in the list"() {
            setTextSize("larger");
            const name = () => [...own().resultColumn.under.elem.querySelectorAll('[role="button"] .basic_label')].find(elem => elem.innerText === "btnÇal");
            expect(name(), "the name is not in the list");
            expect(name().scrollWidth <= name().clientWidth, "it is cut: " + name().clientWidth + " px of " + name().scrollWidth);
            setTextSize("window");
        },
        async "loop() is written only once"() {
            press(pieceButton("clock"));
            await untilRow("lblSeconds");
            const before = code();
            press(pieceButton("clock"));
            expect(code() === before, "a second loop came into the code");
            const inOtherWords = before.replace("const loop = function () {", "function loop() {");
            own().codeColumn.change(inOtherWords);
            press(pieceButton("clock"));
            expect(inOtherWords !== before && code() === inOtherWords, "a second loop beside function loop()");
            own().codeColumn.change(before);
            rowElement(own().piecesColumn.place, "Every second").click();
            await until(() => textsSeen().includes("Your code has it already."), "the page says that it is there");
            press("Pieces");
        },
        async "a picture of the person is on the page"({ picture }) {
            rowElement(own().piecesColumn.place, "Picture").click();
            await until(() => document.querySelector('input[type="file"]'), "the gallery");
            const files = new DataTransfer();
            const [file, link] = [new DataTransfer(), new DataTransfer()];
            file.items.add(new File(["a"], "a.txt"));
            link.setData("text/uri-list", "https://example.com/");
            const isLeft = (elem, dataTransfer) => ["dragover", "drop"].some(type => elem.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer })));
            expect(!isLeft(page.elem, file) && !isLeft(page.elem, link), "a file or a link that is dropped beside the tile takes the place of the app");
            expect(isLeft(editor().textareaElem, link), "the code does not take a link as a text");
            files.items.add(await pictureFile("Kedi Resmi.PNG"));
            const input = document.querySelector('input[type="file"]');
            input.files = files.files;
            input.dispatchEvent(new Event("change"));
            await until(() => hasButton("kedi-resmi.png"), "the picture in the gallery");
            await sleep(200);
            await picture("18-picture");
            press("Put it into my code");
            typeName("imgCat");
            expect(code().includes('imgCat.load("images/kedi-resmi.png");'), "the code: " + code());
            await untilRow("imgCat", ({ isMissing }) => !isMissing);
            const { html } = { html: await PageFile.htmlOf({ ...ownNow(), pictures: Pictures.usedIn(code()) }) };
            expect(html.includes('"images/kedi-resmi.png":"data:image/png;base64,') && !html.includes("images/sun.svg"), "the saved page has not the pictures of the code");
        },
        async "a picture that can not be deleted stays, and it is said"() {
            const { removePicture } = Backend;
            Backend.removePicture = async () => { throw new Error("it is open"); };
            press("Delete");
            await sleep(700);
            press("Delete");
            await untilText("The picture could not be deleted: it is open");
            Backend.removePicture = removePicture;
            expect(hasButton("kedi-resmi.png"), "it is gone from the gallery");
        },
        async "a picture that is gone is told in the list"() {
            press("Delete");
            await untilText("A project shows this picture.");
            await sleep(700);
            press("Delete");
            await untilRow("imgCat", ({ isMissing }) => isMissing);
            await untilText("no picture");
            expect(!Pictures.own().length && !hasButton("kedi-resmi.png"), "it is still in the gallery");
            press("Pieces");
        },
        async "a mistake takes the place of the list until it is mended"() {
            const line = editor().cursorLine;
            await write("\npge();");
            await untilText("The code stopped at line " + (line + 1));
            expect(textsSeen().includes("As it last ran"), "the page before the mistake is not told as old");
            await undoUntil(() => textsSeen().includes("On the page"), "the list again");
        },
        async "a function that calls itself without an end is told at the line of the call"() {
            const before = code();
            // [the code, the line that calls]
            const CASES = [
                ["const start = function () {\n\n    page.color = \"gold\";\n    start();\n\n};\n", 4],
                ["const start = function () {\n    draw(1);\n};\n\nconst draw = function (n) {\n    Box({ left: n, top: 0 });\n    draw(n + 1);\n};\n", 7],
            ];
            for (const [text, line] of CASES) {
                own().codeColumn.change(text);
                await untilText("The code stopped at line " + line);
                expect(textsSeen().includes("without an end"), "it does not say why");
            }
            own().codeColumn.change(before);
            await until(() => textsSeen().includes("On the page"), "the list again");
        },
        async "a project that opens with a mistake does not call its empty page the last one"() {
            const before = code();
            own().codeColumn.change(before + "\npge();");
            await untilText("The code stopped at line");
            openProject(Progress.get("openProject"));
            await until(own, "the own project again");
            await untilText("The code stopped at line");
            expect(textsSeen().includes("The page changes only when all of the code has run"), "it does not say why the page is empty");
            expect(!textsSeen().includes("As it last ran"), "a page that never ran is told as old");
            // Nor is the example of the handbook
            const line = code().split("\n").findIndex(text => text.includes("Button({"));
            own().codeColumn.placeCaret(line + 1, code().split("\n")[line].indexOf("Button") + 2);
            key("F1");
            await until(() => hasButton("Try the example"), "the page of the word");
            press("Try the example");
            await until(() => hasButton("Back to my page") && own().resultColumn.stage.elem.querySelector("iframe"), "the example");
            await sleep(400);
            press("Back to my page");
            await untilText("The code stopped at line");
            expect(!textsSeen().includes("As it last ran") && !own().resultColumn.stage.elem.querySelector("iframe"), "the example stays as the page of the person");
            press("Back to the pieces");
            own().codeColumn.change(before);
            await until(() => textsSeen().includes("On the page"), "the list again");
        },
        async "a mistake in the last line of a long code is told where it can be seen"() {
            const lines = code().split("\n");
            lesson().codeColumn.placeCaret(lines.length, lines.at(-1).length + 1);
            await write("\n".repeat(60) + "pge();");
            await untilText("The code stopped at line " + (lines.length + 60));
            editor().scrollToLine(editor().cursorLine);
            const note = document.querySelector('[role="alert"]').getBoundingClientRect();
            const view = editor().textareaElem.getBoundingClientRect();
            expect(note.top >= view.top && note.bottom <= view.bottom, "the note is cut: " + Math.round(note.bottom) + " of " + Math.round(view.bottom));
            await undoUntil(() => textsSeen().includes("On the page"), "the list again");
        },
        async "the handbook stands in the place of the pieces"() {
            const line = code().split("\n").findIndex(text => text.includes("Button({"));
            lesson().codeColumn.placeCaret(line + 1, code().split("\n")[line].indexOf("Button") + 2);
            key("F1");
            await until(() => hasButton("Try the example"), "the page of the word");
            press("Try the example");
            await until(() => hasButton("Back to my page"), "the example");
            press("Back to the pieces");
            await untilRow("imgCat");
            await until(() => hasButton(pieceButton("button")), "the pieces again");
        },
        async "the name is changed in its place"({ picture }) {
            const field = () => document.querySelector('input[aria-label="Its name"]');
            press("Çiçek bahçesi, Change the name");
            fillField(field(), "Nothing");
            key("Escape");
            await until(() => !field(), "the name again");
            expect(ownNow().name === "Çiçek bahçesi", "Escape has kept the new name");
            press("Çiçek bahçesi, Change the name");
            await picture("19-name");
            fillField(field(), "Kedili sayfa");
            key("Enter");
            await until(() => !field() && textsSeen().includes("Kedili sayfa"), "the new name");
            expect(ownNow().name === "Kedili sayfa", "the kept name: " + ownNow().name);
        },
        async "the own page is saved as a file"({ picture }) {
            expect(PageFile.nameOf(ownNow()) === "kedili-sayfa.htm", "the name of the file: " + PageFile.nameOf(ownNow()));
            if (!Backend.isDesktop) return;
            press("Save as a file");
            await untilText("is saved: it opens in every browser");
            press("Show in the folder");
            await picture("20-saved");
            const { showSavedPage } = Backend;
            Backend.showSavedPage = async () => { throw new Error("no file"); };
            press("Show in the folder");
            await untilText("The file is not there any more");
            Backend.showSavedPage = showSavedPage;
        },
        async "a copy is made, a deleted one is gone"({ picture }) {
            press("Projects");
            await until(() => optionOf("Kedili sayfa") && hasButton("Make a copy"), "the list of the own projects");
            await sleep(400);
            await picture("21-own");
            const { savePage } = Backend;
            press("Make a copy");
            await until(() => optionOf("Copy of Kedili sayfa"), "the copy");
            expect(Progress.ownIds().length === 2, "projects: " + Progress.ownIds().length);
            const widthsOf = names => names.map(name => Math.round(buttonOf(name).getBoundingClientRect().width)).join();
            const row = ["Open", "Make a copy", "Save as a file", "Delete"];
            const widths = widthsOf(row);
            Object.assign(Backend, { savePage: async () => "a-page-with-a-name-that-is-longer-than-its-place-in-the-row.htm" });
            press("Save as a file");
            await untilText("Saved: a-page");
            Object.assign(Backend, { savePage });
            expect(widthsOf(row) === widths, "the name of the file takes the room of the buttons: " + widths + " -> " + widthsOf(row));
            press("Delete");
            await untilText("The project is deleted.");
            await sleep(700);
            press("Delete");
            await until(() => !optionOf("Copy of Kedili sayfa"), "the list without the copy");
            expect(Progress.ownIds().length === 1 && hasButton("Open"), "the other one is gone too");
            await sleep(700);
            const saved = JSON.parse(await Backend.readProgress());
            expect(Object.values(saved.own).map(({ name }) => name).join() === "Kedili sayfa", "kept: " + JSON.stringify(saved.own));
        },
        async "the work of a file joins the work that is here, and nothing is lost"({ picture }) {
            const dataOf = async name => {
                const reader = new FileReader();
                reader.readAsDataURL(await pictureFile(name));
                await new Promise(done => reader.onload = done);
                return reader.result;
            };
            const other = "data:image/png;base64," + btoa("another picture");
            await Pictures.take("cat.png", await dataOf("cat.png"));
            Progress.setProject("dice", { step: 1, done: 1, hints: 0, code: "// here" });
            Progress.setProject("hello", { step: 2, done: 2, hints: 0, code: "// further here" });
            const [mine] = Progress.ownIds();
            const before = Progress.ownOf(mine).code;
            const file = {
                app: "Ozden Learn", form: 1,
                projects: { dice: { step: 3, done: 3, hints: 0, code: "// further there" }, hello: { step: 1, done: 1, hints: 0, code: "// there" } },
                own: { [mine]: { name: "The same key", code: 'x.load("images/cat.png"); y.load("images/cat-2.png");', changedAt: 1 }, other: { name: "From there", code: "// from there", changedAt: 2 } },
                pictures: { "cat.png": other, "cat-2.png": await dataOf("cat-2.png"), "../bad.png": other, "bad.png": "https://example.com/bad.png" },
            };
            const added = new File([JSON.stringify(file)], "ozden-learn.json", { type: "application/json" });
            const chooseFile = async chosen => {
                // WHY: the note of the file before would be taken for the one of this file, while it is still being added
                app.note?.remove();
                app.note = null;
                press("Settings");
                press("Add work from a file");
                const files = new DataTransfer();
                files.items.add(chosen);
                const input = document.querySelector("#workFile");
                input.files = files.files;
                input.dispatchEvent(new Event("change"));
            };
            await chooseFile(added);
            await untilText("The work of the file is here now");
            await picture("22-work");
            const codes = () => Progress.ownIds().map(id => Progress.ownOf(id).code);
            expect(Progress.projectOf("dice").code === "// further there" && Progress.projectOf("hello").code === "// further here", "the lessons: " + JSON.stringify([Progress.projectOf("dice"), Progress.projectOf("hello")]));
            expect(Progress.ownOf(mine).code === before, "an own project was written over");
            for (const code of ["// here", "// there", "// from there", 'x.load("images/cat-2.png"); y.load("images/cat-2-2.png");']) expect(codes().filter(one => one === code).length === 1, "not there once: " + code + " in " + codes().join(" | "));
            expect(Pictures.own().sort().join() === "images/cat-2-2.png,images/cat-2.png,images/cat.png", "the pictures: " + Pictures.own().join());

            // What is saved can be added again, and brings nothing new
            const { saveWork: saveWorkNow } = Backend;
            let saved = "";
            Backend.saveWork = async (name, text) => {
                expect(/^ozden-learn-\d{4}-\d\d-\d\d\.json$/.test(name), "the name of the file: " + name);
                saved = text;
                return name;
            };
            press("Settings");
            press("Save all my work as a file");
            await untilText("Your work is in the file ozden-learn-");
            Backend.saveWork = saveWorkNow;
            const count = codes().length;
            await chooseFile(added);
            await untilText("The work of the file is here now");
            expect(codes().length === count && Pictures.own().length === 3, "the first file came twice: " + codes().join(" | ") + " " + Pictures.own().join());
            await chooseFile(new File([saved], "again.json"));
            await untilText("The work of the file is here now");
            expect(codes().length === count && Pictures.own().length === 3, "the same work came twice: " + codes().join(" | "));
            if (Backend.isDesktop) expect(await Backend.saveWork("work.json", saved) === "work.json", "the file is not saved");

            // A picture can not be read: the code is saved all the same
            const { readPicture } = Backend;
            Backend.readPicture = name => name === "cat.png" ? Promise.reject(new Error("gone")) : readPicture(name);
            Backend.saveWork = async (name, text) => {
                saved = text;
                return name;
            };
            await saveWork();
            Object.assign(Backend, { readPicture, saveWork: saveWorkNow });
            await untilText("but these pictures could not be read: cat.png");
            expect(JSON.parse(saved).own[mine].code === before && !JSON.parse(saved).pictures["cat.png"], "what is saved without the picture: " + saved.slice(0, 200));

            // The pictures have no room: the code comes all the same
            const { writePicture } = Backend;
            Backend.writePicture = () => Promise.reject(new Error("full"));
            await chooseFile(new File([JSON.stringify({ app: "Ozden Learn", form: 1, projects: {}, own: { full: { name: "No room", code: 'x.load("images/cat.png"); y.load("images/cat-3.png");', changedAt: 3 } }, pictures: { "cat.png": "data:image/png;base64," + btoa("a third one"), "cat-3.png": "data:image/png;base64," + btoa("a fourth one") } })], "full.json"));
            await untilText("these pictures could not be added: cat.png, cat-3.png");
            Backend.writePicture = writePicture;
            expect(Progress.ownOf("full")?.code === 'x.load("images/cat-3.png"); y.load("images/cat-3-2.png");', "the code without its picture: " + Progress.ownOf("full")?.code);
            Progress.removeOwn("full");

            await chooseFile(new File(["{}"], "strange.json"));
            await untilText("The file could not be added: This is not a file of Ozden Learn");
            expect(codes().length === count, "a strange file has changed the work");

            // As it was: the next steps look at the one own project
            for (const id of Progress.ownIds()) if (id !== mine) Progress.removeOwn(id);
            for (const name of Pictures.own()) await Pictures.remove(name);
        },
        async "every lesson is finished: an own project can begin with a copy of one"({ picture }) {
            for (const name of PROJECTS) {
                const { steps } = OzdenLessons[name];
                Progress.setProject(name, { step: steps.length, done: steps.length, hints: 0, code: steps.at(-1).solution(inLanguage) });
            }
            openProject(PROJECTS.at(-1));
            messages.length = 0;
            await untilText("All the projects are finished");
            await until(() => messages.some(message => message.ozdenLearn === "ran"), "the page of the lesson");
            await sleep(200);
            await picture("22-last");
            press("My own project");
            await until(() => hasButton("Dice"), "the finished projects");
            press("Dice");
            await picture("23-start");
            press("Start");
            await until(own, "the own project");
            expect(ownNow().name === "My project" && code() === Progress.projectOf("dice").code, "it is no copy: " + code());
            await untilRow("imgDice1", ({ isMissing }) => !isMissing);
        },
        async "every piece runs, one after the other in one code, in both languages"() {
            const faults = await Promise.all(["en", "tr"].map(language => {
                Progress.set({ language });
                let code = EMPTY_PAGE;
                for (const key of [...Pieces.groups().flatMap(({ keys }) => keys), "press", "button"]) {
                    code = CodeInsert.add(code, Pieces.make(key, { code, place: { left: 40, top: 40 } }), 1).code;
                }
                return runOwnCode(code);
            }));
            Progress.set({ language: "en" });
            expect(!faults.join(""), "the faults: " + faults.join(" | "));
        },
    };

    async function run({ report, picture = async () => {}, group }) {
        await until(() => typeof app === "object" && app.isReady, "the start");
        const steps = { ...(group === "own" ? {} : LESSON_STEPS), ...(group === "lessons" ? {} : OWN_STEPS) };
        for (const [name, step] of Object.entries(steps)) {
            try {
                await step({ picture });
                // WHY awaited: the last line of a check must arrive before the browser closes
                await report(name, "");
            } catch (error) {
                await report(name, String(error.message || error));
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
        await run({ report(name, fault) {
            emit("check-line", (fault ? "  FAIL  " : "  ok    ") + name + (fault ? ": " + fault : ""));
            if (fault) result = "FAILED";
        } });
        emit("check-done", result);
    }

    return { run, runInApp };

})();
