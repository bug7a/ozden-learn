// Bismillah
// web-check.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

// What only the version in a browser has: the address that opens a project, two tabs with the same work, what is kept when the
// page is opened again. The window itself: window-check.js.
//
//     node checks/web-check.js                      in headless Chrome; ends with WEB CHECK: ALL PASS, or exit code 1
//     node checks/web-check.js --browser firefox    in headless Firefox (_browser.js); safari: in the Safari of this Mac
//     --at https://bug7a.github.io/ozden-learn/app/index.html    the published one
//     --only website                                only the steps with this in their name
//     --page /_dist/webpage-ozden-learn/app/index.html    the copy for the web, with the way from the website into it
//
// It needs the repository of OzdenUI around it (../../test/_chrome.js).

"use strict";

const http = require("http");
const chrome = require("../../../test/_chrome.js");
const { launch, prepare, browserName } = require("./_browser.js");

const optionOf = name => { const at = process.argv.indexOf(name); return at < 0 ? "" : process.argv[at + 1]; };
const PAGE = optionOf("--page") || "/__projects/ozden-learn/ui/index.html";
const PUBLISHED = optionOf("--at");
const LONGEST_WAIT = PUBLISHED ? 15000 : 5000;      // ms
const DEMO_WAIT = 12000;        // ms
const UPRIGHT_TABLET = { width: 768, height: 1024, deviceScaleFactor: 1, isMobile: true, hasTouch: true };

// WHY: the ordinary Safari of a person (_safari.js) has no mouse and no size of the window to give to a check
const hasOwnWindow = browserName !== "safari";

const expect = (isSo, what) => { if (!isSo) throw new Error(what); };

const STEPS = {
    async "the website gives the language of the first visit"({ open }) {
        const page = await open("?lang=tr");
        await seen(page, "İlk kod satırını yaz.");
        await seen(page, "Kodun bu tarayıcıda kalır.");
        expect(!page.url().includes("?"), "the address: " + page.url());
        await page.evaluate(() => Progress.saveNow());
        await seen(await open(), "İlk kod satırını yaz.");
        const inEnglish = await open("?lang=en");
        await seen(inEnglish, "Write your first line of code.");
        await inEnglish.close();
        await (await open("?lang=tr")).evaluate(() => Progress.saveNow());
    },
    async "the address opens a project, and who has started keeps the language"({ open }) {
        await open("?lang=tr&project=dice").then(page => page.evaluate(() => Progress.saveNow()));
        const page = await open("?lang=en&project=dice");
        await seen(page, "Sayfaya bir renk ver.");
        const kept = JSON.parse(await page.evaluate(async () => {
            await Progress.saveNow();
            return Backend.readProgress();
        }));
        expect(kept.openProject === "dice" && kept.hasStarted, "it is not kept as the open one: " + JSON.stringify(kept));
    },
    async "an address of no project opens the app where it was left"({ open }) {
        const page = await open("?project=constructor");
        await seen(page, "Sayfaya bir renk ver.");
    },
    async "the code and the pictures are there again"({ open }) {
        const page = await open();
        const picture = "data:image/png;base64," + Buffer.from("a picture").toString("base64");
        await page.evaluate(async data => {
            await Pictures.take("cat.png", data);
            app.root.lesson.codeColumn.change("// gold");
            await Progress.saveNow();
        }, picture);
        const again = await open();
        await seen(again, "Sayfaya bir renk ver.");
        const kept = await again.evaluate(async () => ({ code: app.root.lesson.codeColumn.editor.getValue(), own: Pictures.own(), data: await Backend.readPicture("cat.png"), text: await Backend.readProgress() }));
        expect(kept.code === "// gold", "the code: " + kept.code);
        expect(kept.own.join() === "images/cat.png" && kept.data === picture, "the picture: " + kept.own.join());
        expect(!kept.text.includes("data:image"), "the picture takes the room of the code");
        await again.evaluate(() => Pictures.remove("images/cat.png"));
        expect(await (await open()).evaluate(() => Pictures.own().length === 0), "a deleted picture is there again");
    },
    // WHY a server: a frame that went away leaves nothing in the window to look at
    async "the page of a code can not go to another address"({ open }) {
        const asked = [];
        const server = http.createServer((request, answer) => {
            asked.push(request.url);
            answer.end("here");
        });
        await new Promise(done => server.listen(0, "127.0.0.1", done));
        const page = await open();
        const ways = ["location.href = address;", "const link = document.createElement('a'); link.href = address; document.body.append(link); link.click();"];
        for (const [index, way] of ways.entries()) {
            const address = "http://127.0.0.1:" + server.address().port + "/way" + index;
            await page.evaluate(async code => {
                const hasRun = new Promise(done => { window.addEventListener("message", event => { if (event.data === "it goes") done(); }); });
                const container = document.createElement("div");
                document.body.append(container);
                LearnerPage.open({ ...ownSource(), mode: "show", pictures: Pictures.addresses(), code, basicFiles: Runner.FILES, container, onMessage() {} });
                await hasRun;
                await new Promise(done => setTimeout(done, 700));
                container.remove();
            }, "const start = function () { const address = " + JSON.stringify(address) + "; window.parent.postMessage('it goes', '*'); " + way + " };");
        }
        server.close();
        expect(!asked.length, "it reached " + asked.join(", "));
    },
    async "two tabs add a picture with the same name, and both are kept"({ open }) {
        const [first, second] = [await open(), await open()];
        const add = (page, text) => page.evaluate(data => Pictures.take("two-tabs.png", data), "data:image/png;base64," + Buffer.from(text).toString("base64"));
        expect(await add(first, "one") === "two-tabs.png" && await add(second, "other") === "two-tabs-2.png", "the second one has the name of the first");
        const kept = await (await open()).evaluate(async () => {
            const texts = ["two-tabs.png", "two-tabs-2.png"].map(name => atob(BrowserStore.picture(name).split(",")[1]));
            for (const name of Pictures.own()) await Pictures.remove(name);
            return texts.join();
        });
        expect(kept === "one,other", "what is kept: " + kept);
    },
    async "of two tabs only the one that is worked in goes on"({ open }) {
        const [first, second] = [await open(), await open()];
        const write = (page, code) => page.evaluate(async code => {
            app.root.lesson.codeColumn.change(code);
            await Progress.saveNow();
        }, code);
        await write(second, "// the second tab");
        await seen(first, "Ozden Learn başka bir sekmede sürüyor");
        // Neither what waits in it nor a change of the theme may bring the old code back
        await first.evaluate(async () => {
            Progress.set({ theme: "minimalDark" });
            draw();
            await Progress.saveNow();
        });
        await seen(first, "Ozden Learn başka bir sekmede sürüyor");
        const kept = JSON.parse(await second.evaluate(() => Backend.readProgress()));
        expect(kept.projects.dice.code === "// the second tab" && kept.theme !== "minimalDark", "the old tab has written: " + JSON.stringify(kept));

        await Promise.all([first.waitForNavigation(), first.evaluate(() => { [...document.querySelectorAll("button, [role=button]")].find(elem => elem.innerText.trim() === "Burada devam et").click(); })]);
        await ready(first);
        expect(await first.evaluate(() => app.root.lesson.codeColumn.editor.getValue()) === "// the second tab", "the code of the other tab is not here");
        await write(first, "// the first tab");
        await seen(second, "Ozden Learn başka bir sekmede sürüyor");
    },
    async "a page the browser shows again on the way back is read again"({ open }) {
        const page = await open();
        await Promise.all([page.waitForNavigation(), page.evaluate(() => { window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true })); })]);
        await ready(page);
    },
    async "the keys of saving do not open the window of the browser"({ open }) {
        const page = await open();
        const isLeft = await page.evaluate(() => [{ ctrlKey: true }, { metaKey: true }].map(more => document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "s", bubbles: true, cancelable: true, ...more }))));
        expect(!isLeft.includes(true), "the browser gets the key");
    },
    async "a press in a field or on a tab of a title bar does not move the window"({ open }) {
        if (!hasOwnWindow) return;
        const page = await open();
        // (what the desktop app does for them)
        await page.evaluate(() => {
            window.asked = [];
            Object.assign(Backend, { dragTitle: () => asked.push("a drag"), windowControl: name => asked.push(name) });
            openProject(Progress.ownKey(Progress.addOwn({ name: "A page with a long name", code: "" })));
        });
        const middleOf = selector => page.evaluate(selector => {
            const { left, top, width, height } = [...document.querySelectorAll(selector)].at(-1).getBoundingClientRect();
            return [left + width / 2, top + height / 2];
        }, selector);
        const asked = () => page.evaluate(() => asked.splice(0).join());
        const drag = async ([x, y]) => {
            await page.mouse.move(x, y);
            await page.mouse.down();
            await page.mouse.move(x - 30, y, { steps: 5 });
            await page.mouse.up();
        };
        await page.evaluate(() => document.querySelector('[aria-label="A page with a long name, Adını değiştir"]').click());
        await page.waitForSelector('input[aria-label="Adı"]', { timeout: LONGEST_WAIT });
        await drag(await middleOf('input[aria-label="Adı"]'));
        await page.mouse.click(...await middleOf('input[aria-label="Adı"]'), { count: 2 });
        const inField = await asked();
        expect(!inField, "the field of the name asks for: " + inField);
        await page.evaluate(() => closeLesson());
        await page.mouse.click(...await middleOf('[role="tab"]'), { count: 2 });
        const onTab = await asked();
        expect(!onTab, "a tab asks for: " + onTab);
        await drag([560, 22]);
        const onFreePart = await asked();
        expect(onFreePart === "a drag", "the free part of a title bar asks for: " + onFreePart);
    },
    async "a file of the app that does not come is said, and comes when it is asked again"({ open }) {
        const page = await open();
        await page.evaluate(() => {
            const fetchNow = window.fetch;
            window.isOffline = true;
            // WHY options: the check itself speaks to a page of Safari with fetch
            window.fetch = (file, options) => isOffline && String(file).includes("snake") ? Promise.reject(new TypeError("Failed to fetch")) : fetchNow(file, options);
            openProject("snake");
        });
        await seen(page, "İnternet bağlantına bak");
        await page.evaluate(() => {
            isOffline = false;
            [...document.querySelectorAll("button, [role=button]")].find(elem => elem.innerText.trim() === "Yeniden çalıştır").click();
        });
        await page.waitForFunction(() => !document.body.innerText.includes("İnternet bağlantına bak") && [...document.querySelectorAll("iframe")].some(frame => frame.style.opacity === "1"), WAIT).catch(() => { throw new Error("the page does not come after it"); });
    },
    // Firefox gives one now and then by itself: everything on a page of 0 px stands outside
    async "a page that gets its size late is checked right"({ open }) {
        const page = await open();
        const wrong = await page.evaluate(async () => {
            const container = document.createElement("div");
            container.style.display = "none";
            document.body.append(container);
            setTimeout(() => { container.style.display = "block"; }, 500);
            const stepIndex = OzdenLessons.dice.steps.length - 1;
            const { ozdenLearn, results = [] } = await new Promise(done => {
                LearnerPage.open({ lessonKey: "dice", stepIndex, code: OzdenLessons.dice.steps[stepIndex].solution(inLanguage), basicFiles: Runner.FILES, container, onMessage: done });
            });
            container.remove();
            return ozdenLearn === "checked" && results.length ? results.filter(({ isDone }) => !isDone).map(({ now }) => String(now)).join() : ozdenLearn;
        });
        expect(!wrong, "the right code is wrong: " + wrong);
    },
    async "work that can not be read is said before anything is written, and stays as it is"({ open }) {
        const page = await open();
        const before = await page.evaluate(() => Backend.readProgress());
        await page.evaluate(async () => {
            // (the desktop app, whose file another program holds)
            Object.assign(Backend, { isDesktop: true, readProgress: () => Promise.reject(new Error("held")) });
            await Progress.open();
            Progress.set({ language: "en" });
            draw();
        });
        await seen(page, "Your work could not be read");
        await page.evaluate(async () => {
            Progress.set({ theme: "minimalDark" });
            await Progress.saveNow();
        });
        expect(await page.evaluate(() => localStorage.getItem("ozden-learn")) === before, "the work that could not be read is written over");
        await Promise.all([page.waitForNavigation(), page.evaluate(() => { [...document.querySelectorAll("button, [role=button]")].find(elem => elem.innerText.trim() === "Read it again").click(); })]);
        await ready(page);
        expect(await page.evaluate(() => Progress.get("hasStarted") && !Progress.isUnread()), "the work is not here when it is read again");
    },
    async "a broken text is kept beside the new one"({ open }) {
        const page = await open();
        const before = await page.evaluate(() => {
            const text = localStorage.getItem("ozden-learn");
            localStorage.setItem("ozden-learn", '{"projects":{"dice"');
            return text;
        });
        const again = await open();
        const kept = await again.evaluate(before => {
            const [name] = Object.keys(localStorage).filter(key => key.startsWith("ozden-learn-broken-"));
            const text = localStorage.getItem(name);
            Progress.stop();
            localStorage.removeItem(name);
            localStorage.setItem("ozden-learn", before);
            return text;
        }, before);
        expect(kept === '{"projects":{"dice"', "what is kept beside: " + kept);
    },
    async "a kept step the lesson has not is no blank window"({ open }) {
        const page = await open();
        await page.evaluate(async () => {
            Progress.setProject("table", { step: 40, done: 40, hints: 0, code: "// mine" });
            Progress.set({ openProject: "table" });
            await Progress.saveNow();
        });
        const again = await open();
        expect(await again.evaluate(() => app.root.lesson?.codeColumn.editor.getValue()) === "// mine", "the lesson does not open");
        await again.evaluate(async () => {
            Progress.set({ openProject: "dice" });
            await Progress.saveNow();
        });
    },
    async "a narrow window shows the whole app, smaller"({ open }) {
        if (!hasOwnWindow) return;
        const page = await open("", { width: 700, height: 700 });
        const codeWidth = () => page.evaluate(() => app.root.lesson.codeColumn.width);
        expect(await codeWidth() > 280, "the code has " + await codeWidth() + " px");
        await page.setViewport({ width: 1140, height: 642 });
        await page.waitForFunction(() => window.page.zoom === 1 && window.page.width === 1140, WAIT).catch(() => { throw new Error("it stays small in a wide window"); });
        expect(await codeWidth() > 400, "the code has only " + await codeWidth() + " px in a wide window");
    },
    async "the names in the list of the objects have room when the window gets smaller"({ open }) {
        if (!hasOwnWindow) return;
        const page = await open("", { width: 1500, height: 800 });
        await page.evaluate(() => {
            Progress.set({ hasStarted: true, textSize: "larger" });
            openProject(Progress.ownKey(Progress.addOwn({ name: "A page", code: OzdenLessons.dice.steps.at(-1).solution(inLanguage) })));
        });
        const untilList = most => page.waitForFunction(most => {
            const { under } = app.root.ownProject.resultColumn;
            return under.width < most && [...under.elem.querySelectorAll('[role="button"] .basic_label')].some(elem => elem.innerText === "imgDice2");
        }, WAIT, most).catch(() => { throw new Error("no list in a room under " + most + " px"); });
        await untilList(600);
        await page.setViewport({ width: 1000, height: 560 });
        await untilList(330);
        const cut = await page.evaluate(() => [...app.root.ownProject.resultColumn.under.elem.querySelectorAll('[role="button"] .basic_label')].filter(elem => elem.scrollWidth > elem.clientWidth).map(elem => elem.innerText));
        expect(!cut.length, "cut: " + cut.join(", "));
        await page.evaluate(async () => {
            Progress.removeOwn(Progress.ownIds()[0]);
            Progress.set({ textSize: "window", openProject: "dice" });
            await Progress.saveNow();
        });
    },
    async "all the work comes as a file"({ open }) {
        const page = await open();
        const { name, text } = await page.evaluate(async () => {
            let link = null;
            HTMLAnchorElement.prototype.click = function () { link = this; };
            await saveWork();
            return { name: link.download, text: await (await fetch(link.href)).text() };
        });
        expect(/^ozden-learn-\d{4}-\d\d-\d\d\.json$/.test(name), "its name: " + name);
        expect(JSON.parse(text).projects.dice.code === "// the first tab", "what is in it: " + text);
        await seen(page, "Çalışmaların " + name + " dosyasında");
    },
    async "pictures whose names can not be read are told when all the work is saved, only when there are some"({ open }) {
        const page = await open();
        const missing = await page.evaluate(async () => {
            Backend.pictureNames = () => Promise.reject(new Error("blocked"));
            Backend.saveWork = async name => name;
            await Pictures.open();
            // (as at a start: nothing is known)
            const missingWith = async code => {
                Progress.setProject("dice", { code });
                return (await WorkFile.save()).missing.length;
            };
            const before = Progress.projectOf("dice").code;
            const counts = [await missingWith('icon.load("images/sun.svg");'), await missingWith('icon.load("images/my-cat.png");')];
            await missingWith(before);
            await Progress.saveNow();
            return counts.join();
        });
        expect(missing === "0,1", "told as missing: " + missing);
    },
    async "a storage that is full is said, and the code stays on the screen"({ open }) {
        const page = await open();
        await page.evaluate(async () => {
            Storage.prototype.setItem = () => { throw new DOMException("full", "QuotaExceededError"); };
            app.root.lesson.codeColumn.change("// not kept");
            await Progress.saveNow();
        });
        await seen(page, "Kaydedilemedi");
        await page.evaluate(() => addWork(new File([JSON.stringify({ app: "Ozden Learn", form: 1, projects: {}, own: { other: { name: "From there", code: "", changedAt: 1 } }, pictures: {} })], "work.json")));
        await seen(page, "Dosyadaki çalışmalar açıldı ama kaydedilemedi");
        await page.evaluate(() => openProject("dice"));
        expect(await page.evaluate(() => app.root.lesson.codeColumn.editor.getValue()) === "// not kept", "the code is gone");
    },
    async "a tablet that is held upright shows the whole window, smaller"({ open }) {
        if (browserName !== "chrome") return;       // the others have no such screen to try
        const page = await open("", UPRIGHT_TABLET);
        const [width, zoom] = await page.evaluate(() => [window.innerWidth, window.page.zoom]);
        expect(width === 900 && zoom === 1, "the page is " + width + " px wide, its zoom " + zoom);
    },
    // WHY only in Chrome: the others have no phone to give to a check
    async "a saved page is whole on a phone"({ open }) {
        if (browserName !== "chrome") return;
        const html = await (await open()).evaluate(() => PageFile.htmlOf(PageFile.ofLesson(OzdenLessons.calculator, OzdenLessons.calculator.steps.at(-1).solution(inLanguage))));
        for (const [width, height] of [[390, 844], [844, 390], [360, 640]]) {
            const page = await open("", { width, height, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
            await page.goto("about:blank");       // the line of the app for the width would stay
            await page.setContent(html, { waitUntil: "load" });
            const [seenWidth, seenHeight] = await page.evaluate(() => [window.innerWidth, window.innerHeight]);
            expect(seenWidth >= 600 && seenHeight >= 420, "on " + width + " x " + height + " only " + seenWidth + " x " + seenHeight + " px of the page are seen");
        }
    },
    async "the website opens the app, and a card its lesson"({ open, openSite }) {
        if (!PUBLISHED && !PAGE.includes("webpage-ozden-learn")) return;
        const press = async (page, name) => {
            await Promise.all([page.waitForNavigation(), page.evaluate(name => {
                const found = [...document.querySelectorAll("button, [role=button], [role=link]")].find(elem => [elem.innerText.trim(), elem.getAttribute("aria-label")].includes(name));
                setTimeout(() => found.click(), 100);       // after the answer of this line: the page goes with the click
            }, name)]);
            await ready(page);
        };
        const site = await openSite("?lang=tr");
        await site.waitForFunction(() => document.querySelector("iframe")?.style.opacity === "1", { ...WAIT, timeout: DEMO_WAIT }).catch(() => { throw new Error("the demo does not open"); });
        await press(site, "Tarayıcıda başla");
        expect(await site.evaluate(() => Progress.get("language")) === "tr", "it is not in the language of the website");
        const again = await openSite("?lang=tr");
        await press(again, "Merhaba dünya: dersi aç");
        expect(await again.evaluate(() => Progress.get("openProject")) === "hello", "another lesson is open");
    },
    async "the mark in the corner leads to the website"({ open }) {
        const page = await open();
        const site = new URL("../?lang=tr", page.url()).href;
        const asked = page.waitForRequest(request => request.url() === site, { timeout: LONGEST_WAIT });
        await page.evaluate(() => { setTimeout(() => document.querySelector('[role="link"][aria-label="Ozden Learn\'ün sitesi"]').click()); });
        await asked;
    },
};

// WHY not at each frame, as Puppeteer does it: Firefox draws none in a tab that is behind
const WAIT = { timeout: LONGEST_WAIT, polling: 50 };
const seen = (page, text) => page.waitForFunction(text => document.body.innerText.includes(text), WAIT, text).catch(() => { throw new Error("not seen: " + text); });
const ready = page => page.waitForFunction(() => typeof app === "object" && app.isReady, WAIT);

async function main() {
    const began = Date.now();
    const browser = await launch();
    const server = await chrome.startServer({});
    const run = chrome.startRun("web-check");
    const address = PUBLISHED || "http://127.0.0.1:" + server.address().port + PAGE;
    const faults = [];
    let count = 0;
    try {
        for (const [name, step] of Object.entries(STEPS).filter(([name]) => name.includes(optionOf("--only")))) {
            const pages = [];
            const openPage = async (url, viewport = { width: 1140, height: 642 }) => {
                const page = await browser.newPage();
                pages.push(page);
                await prepare(page);
                await page.setViewport(viewport);
                await page.exposeFunction("reportError", text => faults.push(name + ": an error of the window: " + text));
                // WHY only the window: in the frame of the learner a mistake is an error too
                await page.evaluateOnNewDocument(() => { if (window === window.top) window.addEventListener("error", event => reportError(event.message)); });
                await page.goto(url, { waitUntil: "load" });
                return page;
            };
            const open = async (query = "", viewport) => {
                const page = await openPage(address + query, viewport);
                await ready(page);
                return page;
            };
            const openSite = query => openPage(new URL("../index.html" + query, address).href);
            count++;
            await step({ open, openSite }).catch(error => faults.push(name + ": " + error.message));
            for (const page of pages) if (!page.isClosed()) await page.close();
        }
        faults.forEach(fault => console.log("FAIL  " + fault));
        console.log("WEB CHECK in " + browserName + ": " + (faults.length ? faults.length + " FAILED" : "ALL PASS") + " (" + count + " steps, " + Math.round((Date.now() - began) / 1000) + " s)");
    } finally {
        run.end();
        await browser.close();
        server.close();
    }
    process.exitCode = faults.length ? 1 : 0;
}

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
