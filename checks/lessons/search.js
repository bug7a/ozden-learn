// Bismillah
// lessons/search.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

module.exports = {
    mistakes: [
        { step: "list", what: "all at one place", from: "130 + i * 36", to: "130", fails: [1] },
        { step: "list", what: "the text is forgotten", from: /text: fruits\[i\],?/, to: "", fails: [0, 2], now: "0" },
        { step: "list", what: "too far apart", from: "i * 36", to: "i * 60", fails: [0, 2], now: "5" },
        { step: "list", what: "one too far", from: "i < fruits.length", to: "i <= fruits.length", fails: [0], now: "8" },
        { step: "list", what: "from 1", from: "let i = 0", to: "let i = 1", fails: [0, 2], now: "6" },
        { step: "hide", what: "the wrong way round", from: "= fruits[i].includes(", to: "= !fruits[i].includes(", fails: [0, 1, 2] },
        { step: "hide", what: "only the whole name", from: "fruits[i].includes(txtSearch.text)", to: "fruits[i] === txtSearch.text", fails: [1, 2] },
        { step: "together", what: "the place does not move", from: "            top = top + 36;\n", to: "", fails: [1, 2] },
        { step: "together", what: "a hidden name takes a place too", from: /            top = top \+ 36;\n        \}\n/, to: "        }\n        top = top + 36;\n", fails: [0, 1], now: "top 346" },
        { step: "letters", what: "only the fruit", from: 'txtSearch.text.toLocaleLowerCase("tr")', to: "txtSearch.text", fails: [1, 2] },
        { step: "letters", what: "only the box", from: 'fruits[i].toLocaleLowerCase("tr")', to: "fruits[i]", fails: [0, 1, 2], now: "none" },
        { step: "count", what: "from 1", from: "let count = 0", to: "let count = 1", fails: [0, 1, 2], now: "2 tane" },
        { step: "count", what: "nothing is said", from: /    if \(count === 0\).*\n/, to: "", fails: [2], now: "0 tane" },
    ],
    otherWays: [
        { step: "list", what: "a name for the label", from: /        labels\.push\(Label\(\{([\s\S]*?)\}\)\);/, to: (whole, lines) => "        const label = Label({" + lines + "});\n        labels.push(label);" },
        { step: "hide", what: "if and else", from: "        labels[i].visible = fruits[i].includes(txtSearch.text);", to: "        if (fruits[i].indexOf(txtSearch.text) >= 0) {\n            labels[i].visible = 1;\n        } else {\n            labels[i].visible = 0;\n        }" },
        { step: "together", what: "the count gives the place", from: /            labels\[i\]\.top = top;\n            top = top \+ 36;/, to: "            labels[i].top = top;\n            top += 36;" },
        { step: "letters", what: "in capital letters", from: /toLocaleLowerCase/g, to: "toLocaleUpperCase" },
        { step: "letters", what: "the short way, as in the video of the lesson", from: /toLocaleLowerCase\("tr"\)/g, to: "toLowerCase()" },
        { step: "count", what: "the number of all beside it", from: 'count + " tane"', to: 'count + " / " + fruits.length' },
    ],
    learners: [
        { what: "changes nothing", change: {} },
        { what: "a list and names of its own", change: {
            list: code => code.replace(/const fruits = \[[^\]]*\];/, 'const fruits = ["Ankara", "Bursa", "Sivas", "Van", "Rize", "Mersin", "Tokat"];').replace(/\bfruits\b/g, "sehirler").replace(/\blabels\b/g, "etiketler"),
        } },
        { what: "a list whose names are in each other, with Turkish letters", change: {
            list: code => code.replace(/const fruits = \[[^\]]*\];/, 'const fruits = ["Işıl", "Ali", "Halil", "İnci", "Can", "Ceren", "Alican"];'),
        } },
        { what: "a list whose first names have an i or an ı", change: {
            list: code => code.replace(/const fruits = \[[^\]]*\];/, 'const fruits = ["Irmak", "Rize", "Sivas", "İzmir", "Mersin", "Van", "Isparta"];'),
        } },
        { what: "the same list, searched the short way", change: {
            list: code => code.replace(/const fruits = \[[^\]]*\];/, 'const fruits = ["Irmak", "Rize", "Sivas", "İzmir", "Mersin", "Van", "Isparta"];'),
            letters: code => code.replace(/toLocaleLowerCase\("tr"\)/g, "toLowerCase()"),
        } },
        { what: "no comments, other quotes, no semicolons", change: {
            hide: code => code.replace(/^\s*\/\/.*\n/gm, "").replace(/"/g, "'").replace(/;$/gm, ""),
        } },
    ],
};
