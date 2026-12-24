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

    const nameOf = lesson => textOf(lesson.name).toLowerCase().replace(/\s+/g, "-") + ".htm";

    async function save(lesson, code) {
        return Backend.savePage(nameOf(lesson), await htmlOf(lesson, code));
    }

    async function htmlOf(lesson, code) {
        const { script, style } = Runner.FILES;
        const [library, css, pictures] = await Promise.all([textAt(script), wholeStyle(style), picturesOf(lesson)]);
        return [
            "<!DOCTYPE html>", '<html lang="' + Progress.get("language") + '">', "<head>", '<meta charset="UTF-8">',
            '<meta name="viewport" content="width=device-width, initial-scale=1">', "<title>" + basic.escapeHtml(textOf(lesson.name)) + "</title>",
            "<style>" + css + "</style>", "<script>" + inScript(library) + "<\/script>",
            "<script>" + picturesScript(pictures) + "<\/script>",
            "<script>", inScript(code.trimEnd()), "<\/script>", "</head>", "<body></body>", "</html>", "",
        ].join("\n");
    }

    // WHY: a closing tag in the text of a script would end it
    const inScript = text => text.split("<\/script").join("<\\/script").split("<!--").join("<\\!--");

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

    async function picturesOf(lesson) {
        const entries = await Promise.all((lesson.files || []).map(async name => [name, await dataAt("lessons/" + lesson.key + "/" + name)]));
        return Object.fromEntries(entries);
    }

    // The code goes on asking for "images/dice1.png": the file has no folder beside it, the picture comes from here
    function picturesScript(pictures) {
        return [
            "// The pictures of this page, kept in this file: an Icon that loads one of these names gets it from here",
            "const PAGE_PICTURES = " + JSON.stringify(pictures) + ";",
            "const makeIcon = window.Icon;",
            "window.Icon = function (...params) {",
            "    const icon = makeIcon(...params);",
            "    const load = icon.load.bind(icon);",
            "    icon.load = file => load(PAGE_PICTURES[file] || file);",
            "    return icon;",
            "};",
        ].join("\n");
    }

    return { save, htmlOf, nameOf };

})();
