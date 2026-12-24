// Bismillah
// window-check.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

// Goes through the whole window in a headless browser with the steps of window-steps.js.
//
//     node checks/window-check.js                      ends with WINDOW CHECK: ALL PASS, or exit code 1
//     node checks/window-check.js --pictures <folder>  saves a picture of the screens it goes through
//     --size 1000x560                                  another size of the window (1140x642)
//     --group lessons (or own)                         only these steps (checks/window-steps.js)
//     --browser firefox                                in Firefox, not in Chrome (_browser.js); safari: in the Safari of
//                                                      this Mac, in a window as large as it is
//     --page /_dist/webpage-ozden-learn/app/index.html the copy for the web
//
// It needs the repository of OzdenUI around it (../../test/_chrome.js).

"use strict";

const path = require("path");
const fs = require("fs");
const chrome = require(path.join(__dirname, "../../../test/_chrome.js"));
const { launch, prepare, browserName } = require("./_browser.js");

const optionOf = name => { const at = process.argv.indexOf(name); return at < 0 ? "" : process.argv[at + 1]; };
const PAGE = optionOf("--page") || "/__projects/ozden-learn/ui/index.html";
const [width, height] = (optionOf("--size") || "1140x642").split("x").map(Number);
const folder = optionOf("--pictures");

// Every English text of the window has its Turkish in ui/texts.js
function untranslatedTexts() {
    const folder = path.join(__dirname, "../ui");
    const sources = fs.readdirSync(folder).filter(name => name.endsWith(".js")).map(name => fs.readFileSync(path.join(folder, name), "utf8"));
    const turkish = new Function(fs.readFileSync(path.join(folder, "texts.js"), "utf8") + "; return TURKISH;")();
    const patterns = [/\btx\("([^"]+)"/g, /\bbutton\("([^"]+)"/g, /\biconButton\("\w+", "([^"]+)"/g, /\bname: "([A-Z][^"]+)"/g];
    const used = sources.flatMap(text => patterns.flatMap(pattern => [...text.matchAll(pattern)].map(match => match[1])));
    return [...new Set(used)].filter(text => !Object.hasOwn(turkish, text));
}

async function main() {
    const began = Date.now();
    const browser = await launch();
    const server = await chrome.startServer({});
    const run = chrome.startRun("window-check");
    const faults = untranslatedTexts().map(text => "no Turkish in ui/texts.js: " + text);
    let count = 0;
    try {
        const page = await browser.newPage();
        await prepare(page);
        await page.setViewport({ width, height, deviceScaleFactor: folder ? 2 : 1 });
        await page.exposeFunction("reportStep", (name, fault) => {
            count++;
            if (fault) faults.push(name + ": " + fault);
        });
        await page.exposeFunction("takePicture", name => folder && page.screenshot({ path: path.join(folder, name + ".png"), captureBeyondViewport: false }));
        await page.exposeFunction("reportError", text => faults.push("an error of the window: " + text));
        await page.evaluateOnNewDocument(() => {
            // WHY only the window: in the frame of the learner a mistake is an error too, and that is what it is for
            if (window !== window.top) return;
            window.addEventListener("error", event => reportError(event.message));
            window.addEventListener("unhandledrejection", event => reportError(String(event.reason?.stack || event.reason)));
            localStorage.setItem("ozden-learn", JSON.stringify({ language: "tr", theme: "minimal" }));
        });
        await page.goto("http://127.0.0.1:" + server.address().port + PAGE, { waitUntil: "load" });
        await page.addScriptTag({ content: fs.readFileSync(path.join(__dirname, "window-steps.js"), "utf8") + ";window.WindowSteps = WindowSteps;" });
        await page.evaluate(group => WindowSteps.run({ report: reportStep, picture: takePicture, group }), optionOf("--group"));
        if (!count) faults.push("no step was reported");
        if (faults.length && folder) await page.screenshot({ path: path.join(folder, "fault.png"), captureBeyondViewport: false });
        faults.forEach(fault => console.log("FAIL  " + fault));
        console.log("WINDOW CHECK in " + browserName + ": " + (faults.length ? faults.length + " FAILED" : "ALL PASS") + " (" + count + " steps, " + Math.round((Date.now() - began) / 1000) + " s)");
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
