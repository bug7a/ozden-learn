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

    // folder: where the pictures of the code are, the one of the lesson or "handbook".
    // mode: "show" for the learner, "check" for the hidden copy the checks look at. basicFiles: the library, from the
    // address of the window. filesAt: where the frame finds the files of the app. openPage(html): gives the address the
    // page is at; without it the page is written into the frame. onMessage gets what page-side.js sends.
    function open({ mode = "check", lessonKey, folder = lessonKey, stepIndex, code, basicFiles, filesAt = document.baseURI, openPage, container = document.body, onMessage }) {
        const frame = document.createElement("iframe");
        frame.setAttribute("sandbox", "allow-scripts");
        const { width, height } = OzdenLessons[lessonKey].page;
        Object.assign(frame.style, { width: width + "px", height: height + "px", border: "0" });
        pageHtml({ mode, lessonKey, folder, stepIndex, code, basicFiles, filesAt }).then(async html => {
            if (openPage) frame.src = await openPage(html);
            else frame.srcdoc = html;
        });

        const listen = event => {
            if (event.source === frame.contentWindow && event.data?.ozdenLearn) onMessage(event.data);
        };
        window.addEventListener("message", listen);
        container.append(frame);
        return {
            frame,
            ask: question => frame.contentWindow?.postMessage(question, "*"),
            close() {
                window.removeEventListener("message", listen);
                frame.remove();
            },
        };
    }

    // WHY the files are written into the page: the frame has no origin, so a mistake that comes out in a file it loads
    // by an address is only "Script error." with no line
    async function inlineScript(file) {
        if (!fileTexts.has(file)) fileTexts.set(file, fetch(file).then(answer => answer.text()));
        const text = await fileTexts.get(file);
        return "<script>" + text.split("<\/script").join("<\\/script").split("<!--").join("<\\!--") + "<\/script>";
    }

    async function pageHtml({ mode, lessonKey, folder, stepIndex, code, basicFiles, filesAt }) {
        const address = file => new URL(file, filesAt).href;
        const scripts = await Promise.all([basicFiles.script, ...PAGE_FILES, "lessons/" + lessonKey + "/lesson.js"].map(inlineScript));
        // WHY \u003c: a closing tag in the code of the learner would end the script
        const facts = JSON.stringify({ mode, lessonKey, stepIndex, code }).split("<").join("\\u003c");
        return [
            "<!DOCTYPE html><html><head><meta charset=\"UTF-8\">",
            '<base href="' + address("lessons/" + folder + "/") + '">',
            '<link rel="stylesheet" href="' + address(basicFiles.style) + '">',
            ...scripts,
            "<script>OzdenLearn.startPage(" + facts + ")<\/script>",
            "</head><body></body></html>",
        ].join("\n");
    }

    return { open };

})();
