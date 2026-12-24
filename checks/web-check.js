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

const chrome = require("../../../test/_chrome.js");
const { launch, prepare, browserName } = require("./_browser.js");

const optionOf = name => { const at = process.argv.indexOf(name); return at < 0 ? "" : process.argv[at + 1]; };
const PAGE = optionOf("--page") || "/__projects/ozden-learn/ui/index.html";
const PUBLISHED = optionOf("--at");
const LONGEST_WAIT = PUBLISHED ? 15000 : 5000;      // ms
const DEMO_WAIT = 12000;        // ms
const UPRIGHT_TABLET = { width: 768, height: 1024, deviceScaleFactor: 1, isMobile: true, hasTouch: true };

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
    async "a storage that is full is said, and the code stays on the screen"({ open }) {
        const page = await open();
        await page.evaluate(async () => {
            Storage.prototype.setItem = () => { throw new DOMException("full", "QuotaExceededError"); };
            app.root.lesson.codeColumn.change("// not kept");
            await Progress.saveNow();
        });
        await seen(page, "Kaydedilemedi");
        expect(await page.evaluate(() => app.root.lesson.codeColumn.editor.getValue()) === "// not kept", "the code is gone");
    },
    async "a tablet that is held upright shows the whole window, smaller"({ open }) {
        if (browserName !== "chrome") return;       // the others have no such screen to try
        const page = await open("", UPRIGHT_TABLET);
        const width = await page.evaluate(() => window.innerWidth);
        expect(width === 900, "the page is " + width + " px wide");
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
