// Bismillah
// book.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// The handbook in the place of the lesson: a word on its own page, or the list of the words.
// on: { close(), open(key), tryExample(key) }
function drawBook({ key, backText = "Back to the lesson", on }) {
    HGroup({ width: "100%", height: "auto", align: "left center", gap: 8, wrap: 1, clipContent: 0 });
        button(backText, on.close, { icon: "back", height: 28 });
        if (key) button("All words", () => on.open(""), { height: 28 });
    endGroup();
    if (key) drawBookEntry(key, on);
    else drawBookList(on);
}

function drawBookList(on) {
    word(tx("Handbook"), { fontFamily: FONT.bold, ...reading(21, 28) });
    sentence(tx("The words of the lessons. A word in the code opens too: put the cursor on it and press F1."), { textColor: colors.soft, ...reading(13, 20) });
    for (const { name, keys } of BookEntries.groups()) {
        word(textOf(name), { fontFamily: FONT.bold, ...reading(13, 18), css: { marginTop: "6px" } });
        HGroup({ width: "100%", height: "auto", align: "left top", gap: 7, wrap: 1, clipContent: 0 });
            for (const key of keys) button("", () => on.open(key), { labelText: key, height: 28, style: { label: { fontFamily: FONT.code, fontSize: 12 } } });
        endGroup();
    }
}

function drawBookEntry(key, on) {
    const { about, example, points } = BookEntries.get(key);
    word(key, { fontFamily: FONT.bold, ...reading(21, 28) });
    sentence(textOf(about), { onWord: on.open });
    // LABEL: The example. WHY it wraps: the column is narrow and a code that is only read needs no scroll
    Label({ width: "100%", height: "auto", text: CodeEditor.colorHtml(example.join("\n"), CODE_LANGUAGE, styleName), fontFamily: FONT.code, ...reading(12, 19),
        textColor: colors.text, color: colors.ground, border: 1, borderColor: colors.grid, round: 4, padding: [11, 8], css: { whiteSpace: "pre-wrap", overflowWrap: "anywhere", boxSizing: "border-box" } });
    button("Try the example", () => on.tryExample(key), { iconAfter: "right" });
    word(tx("Good to know"), { fontFamily: FONT.bold, ...reading(14, 18) });
    points.forEach(point => sentence(textOf(point), { onWord: on.open }));
}
