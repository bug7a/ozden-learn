// Bismillah
// learner-page.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// Opens the code of the learner as a page of its own, in a sandboxed frame.
// WHY the sandbox has only allow-scripts: the frame gets no origin, so the code can not reach the window, its storage or
// the commands of the app.
const LearnerPage = (function () {

    const PAGE_FILES = ["code-tokens.js", "loop-guard.js", "page-side.js", "lessons/lesson-parts.js"];
    const fileTexts = new Map();

    // lessonKey: the lesson with its checks; an own project has none, but a size. folder: where the pictures of the code
    // are, the one of the lesson or "handbook". pictures: { "images/sun.svg": its address }: the ones that are somewhere
    // else. tellsObjects: the page tells what is on it, again when it changes.
    // mode: "show" for the learner, "check" for the hidden copy the checks look at. skips: see step-check.js. basicFiles: the library, from the
    // address of the window. filesAt: where the frame finds the files of the app. openPage(html): gives the address the
    // page is at; without it the page is written into the frame. onMessage gets what page-side.js sends.
    function open({ mode = "check", lessonKey, size, folder = lessonKey, pictures = null, tellsObjects = false, stepIndex, skips = [], code, basicFiles, filesAt = document.baseURI, openPage, container = document.body, onMessage }) {
        if (!openPage) keepFramesHere();
        const frame = document.createElement("iframe");
        frame.setAttribute("sandbox", "allow-scripts");
        const { width, height } = size || OzdenLessons[lessonKey].page;
        let isClosed = false;
        Object.assign(frame.style, { width: width + "px", height: height + "px", border: "0" });
        pageHtml({ mode, lessonKey, folder, pictures, tellsObjects, stepIndex, skips, code, basicFiles, filesAt, hasRules: !openPage }).then(async html => {
            if (openPage) frame.src = await openPage(html);
            else frame.srcdoc = html;
        }).catch(error => { if (!isClosed) onMessage({ ozdenLearn: "broken", isFileMissing: true, text: String(error) }); });

        const listen = event => {
            if (event.source === frame.contentWindow && event.data?.ozdenLearn) onMessage(event.data);
        };
        window.addEventListener("message", listen);
        container.append(frame);
        return {
            frame,
            ask: question => frame.contentWindow?.postMessage(question, "*"),
            close() {
                isClosed = true;
                window.removeEventListener("message", listen);
                frame.remove();
            },
        };
    }

    // What the code of the learner may do in a browser: the rules of the desktop app (rules() of src-tauri/src/page.rs), which
    // gives them with the address of the page. A page that is written into its frame has them in itself
    function rules(filesAt) {
        const { origin } = new URL(filesAt);
        const content = "default-src 'none'; script-src " + origin + " blob: 'unsafe-inline' 'unsafe-eval'; style-src " + origin + " 'unsafe-inline'; img-src " + origin + " data: blob:; font-src " + origin
            + " data:; media-src data: blob:; connect-src 'none'; worker-src 'none'; frame-src 'none'; object-src 'none'; form-action 'none'; base-uri " + origin;
        return '<meta http-equiv="Content-Security-Policy" content="' + content + '">';
    }

    // WHY a rule of the window too: the ones of the frame do not stop its page from going to another address, which would take
    // with it what stands in the page (the pictures of the person). The desktop app has this rule in tauri.conf.json.
    // about: is the page that is written into its frame
    function keepFramesHere() {
        if (document.querySelector("#frameRule")) return;
        const rule = document.createElement("meta");
        Object.assign(rule, { id: "frameRule", httpEquiv: "Content-Security-Policy", content: "frame-src about:" });
        document.head.append(rule);
    }

    function textOfFile(file) {
        if (!fileTexts.has(file)) fileTexts.set(file, readFile(file));
        return fileTexts.get(file);
    }

    async function readFile(file) {
        try {
            const answer = await fetch(file);
            if (!answer.ok) throw new Error(file + ": " + answer.status);
            return await answer.text();
        } catch (error) {
            fileTexts.delete(file);     // WHY: the next run asks for it again
            throw error;
        }
    }

    // Runs in the frame: each text as a file the frame has made itself, one after the other, before "load".
    // WHY: the frame has no origin. A mistake in a file of an address, and in WebKit also in a script written into the page,
    // is only "Script error." with no line; what the frame made itself is its own
    function runScripts(texts) {
        const LONGEST_WAIT = 2000;      // ms
        const addScript = text => {
            const script = document.createElement("script");
            script.async = false;
            script.src = URL.createObjectURL(new Blob([text], { type: "text/javascript" }));
            document.head.append(script);
            return script;
        };
        if (window.innerWidth) {
            texts.forEach(addScript);
            return;
        }
        // WHY: Firefox sometimes gives a frame its size only after "load". Until then the page is 0 px wide, and everything
        // on it stands outside. The scripts wait for the size, and get a "load" of their own after the last one
        window.addEventListener("load", () => {
            const began = performance.now();
            const lookAtSize = () => {
                if (!window.innerWidth && performance.now() - began < LONGEST_WAIT) {
                    setTimeout(lookAtSize, 10);
                    return;
                }
                const last = texts.map(addScript).at(-1);
                // WHY in a script: the last one has put the code of the learner behind it, which must run before
                last.addEventListener("load", () => addScript('window.dispatchEvent(new Event("load"));'));
            };
            lookAtSize();
        }, { once: true });
    }

    // The code asks for "images/sun.svg" wherever that file is: an Icon that loads one of these names gets it from its place.
    // WHY in a block: every other name of the page belongs to the person
    // WHY the ./ goes: "./images/sun.svg" is the same file
    // WHY the alt: a picture that has none gets its address from basic.js, and here that is the whole data of the picture
    function picturesScript(pictures) {
        return [
            "{",
            "    const pictures = " + JSON.stringify(pictures) + ";",
            "    const makeIcon = window.Icon;",
            "    window.Icon = function (...params) {",
            "        const icon = makeIcon(...params);",
            "        const load = icon.load.bind(icon);",
            "        icon.load = file => {",
            "            const name = String(file).replace(/^(\\.\\/)+/, \"\");",
            "            load(pictures[name] || file);",
            "            if (pictures[name] && icon.alt === undefined) icon.imageElement.alt = name;",
            "        };",
            "        return icon;",
            "    };",
            "}",
        ].join("\n");
    }

    async function pageHtml({ mode, lessonKey, folder, pictures, tellsObjects, stepIndex, skips, code, basicFiles, filesAt, hasRules }) {
        const address = file => new URL(file, filesAt).href;
        const lessonFiles = lessonKey ? ["lessons/" + lessonKey + "/lesson.js"] : [];
        const files = await Promise.all([basicFiles.script, ...PAGE_FILES, ...lessonFiles].map(textOfFile));
        if (pictures) files.push(picturesScript(pictures));
        const scripts = [...files, "OzdenLearn.startPage(" + JSON.stringify({ mode, lessonKey, stepIndex, skips, code, tellsObjects }) + ");"];
        return [
            "<!DOCTYPE html><html><head><meta charset=\"UTF-8\">" + (hasRules ? rules(filesAt) : ""),
            '<base href="' + address("lessons/" + folder + "/") + '">',
            '<link rel="stylesheet" href="' + address(basicFiles.style) + '">',
            // WHY \u003c: a closing tag in one of the texts would end the script
            "<script>(" + runScripts + ")(" + JSON.stringify(scripts).split("<").join("\\u003c") + ")<\/script>",
            "</head><body></body></html>",
        ].join("\n");
    }

    return { open, picturesScript };

})();
