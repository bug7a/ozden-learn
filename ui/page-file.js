// Bismillah
// page-file.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// The finished project as one .htm file: the library, the font, the pictures and the code are in it, so it opens in every
// browser with no other file and no internet.
const PageFile = (function () {

    // What is saved: { name, code, size, pictures }: size: the page it was written for. pictures: { "images/dice1.png": () => its data address }
    const ofLesson = (lesson, code) => ({
        name: textOf(lesson.name), code, size: lesson.page, pictures: Object.fromEntries((lesson.files || []).map(name => [name, () => dataAt("lessons/" + lesson.key + "/" + name)])),
    });

    const nameOf = ({ name }) => (plainName(name) || plainName(tx("My page"))) + ".htm";

    async function save(project) {
        return Backend.savePage(nameOf(project), await htmlOf(project));
    }

    async function htmlOf({ name, code, size = OWN_PAGE, pictures: files }) {
        const { script, style } = Runner.FILES;
        const [library, css, pictures] = await Promise.all([textAt(script), wholeStyle(style), dataOf(files)]);
        return [
            "<!DOCTYPE html>", '<html lang="' + Progress.get("language") + '">', "<head>", '<meta charset="UTF-8">',
            '<meta name="viewport" content="width=device-width, initial-scale=1">', "<script>(" + fitPhone + ")(" + JSON.stringify(size) + ");<\/script>", "<title>" + basic.escapeHtml(name) + "</title>",
            "<style>" + css + "</style>", "<script>" + inScript(library) + "<\/script>",
            "<script>", "// The pictures of this page: they are kept in this file", inScript(LearnerPage.picturesScript(pictures)), "<\/script>",
            "<script>", inScript(code.trimEnd()), "<\/script>", "</head>", "<body></body>", "</html>", "",
        ].join("\n");
    }

    // Runs in the saved page: a screen smaller than the page (a phone) shows all of it, smaller. WHY: a page of basic.js does
    // not scroll, so what stands outside of the screen could not be reached
    function fitPhone({ width, height }) {
        const BARS = 90;        // px: the bars of the browser over and under the page
        const isUpright = matchMedia("(orientation: portrait)");
        const fit = () => {
            // WHY sorted: on an iPhone that lies on its side the screen still has its upright sizes
            const [short, long] = [screen.width, screen.height].sort((one, other) => one - other);
            const [wide, high] = isUpright.matches ? [short, long - BARS] : [long, short - BARS];
            const isLarge = wide >= width && high >= height;
            document.querySelector("meta[name=viewport]").content = isLarge ? "width=device-width, initial-scale=1" : "width=" + Math.ceil(Math.max(width, height * wide / high));
        };
        isUpright.addEventListener("change", fit);
        fit();
    }

    // WHY: a closing tag in the text of a script would end it
    const inScript = text => text.replace(/<\/(script)/gi, "<\\/$1").split("<!--").join("<\\!--");

    async function textAt(file) {
        const answer = await fetch(file);
        if (!answer.ok) throw new Error(file);
        return answer.text();
    }

    async function dataAt(file) {
        const answer = await fetch(file);
        if (!answer.ok) throw new Error(file);
        const bytes = await answer.blob();
        return new Promise((done, fail) => {
            const reader = new FileReader();
            reader.onload = () => done(reader.result);
            reader.onerror = fail;
            reader.readAsDataURL(bytes);
        });
    }

    // The font files of the style, the small ones (woff2), go into it
    async function wholeStyle(file) {
        const base = new URL(file, document.baseURI);
        const css = await textAt(file);
        const files = [...new Set([...css.matchAll(/url\(["']?([^"')]+\.woff2)["']?\)/g)].map(match => match[1]))];
        const fonts = await Promise.all(files.map(async name => [name, await dataAt(new URL(name, base).href)]));
        const withFonts = fonts.reduce((text, [name, data]) => text.split(name).join(data), css);
        return withFonts.replace(/,\s*url\(["']?[^"')]+\.ttf["']?\)\s*format\(["']truetype["']\)/g, "");
    }

    async function dataOf(files) {
        return Object.fromEntries(await Promise.all(Object.entries(files).map(async ([name, read]) => [name, await read()])));
    }

    return { save, htmlOf, nameOf, ofLesson, dataAt };

})();
