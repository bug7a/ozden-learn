// Bismillah
// lessons/letters.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

module.exports = {
    mistakes: [
        { step: "message", what: "too narrow", from: "width: 400", to: "width: 200", fails: [1], now: "200 px" },
        { step: "message", what: "the label is over the box", from: "top: 150", to: "top: 20", fails: [2], now: "0 · top 20" },
        { step: "count", what: "the text itself", from: "txtMessage.text.length", to: "txtMessage.text", fails: [0, 1, 2], now: "abc" },
        { step: "count", what: "nobody calls it", from: '    txtMessage.on("input", countLetters);\n', to: "", fails: [0, 1], now: "0" },
        { step: "left", what: "not at the beginning", from: "    countLetters();\n", to: "", fails: [0], now: "0" },
        { step: "left", what: "the wrong way round", from: "MOST - txtMessage.text.length", to: "txtMessage.text.length - MOST", fails: [0, 1], now: "-40 harf kaldı" },
        { step: "line", what: "5 px for a letter", from: "txtMessage.text.length * 10", to: "txtMessage.text.length * 5", fails: [1, 2], now: "100 px" },
        { step: "line", what: "it grows downwards", from: "boxLine.width =", to: "boxLine.height =", fails: [1, 2], now: "0 px" },
        { step: "too-long", what: "no way back", from: /    \} else \{[\s\S]*?\n    \}/, to: "    }", fails: [3] },
        { step: "too-long", what: "one letter too early", from: "length > MOST", to: "length >= MOST", fails: [0] },
        { step: "too-long", what: "the line goes on", from: "        boxLine.width = 400;\n", to: "", fails: [2], now: "600 px" },
        { step: "too-long", what: "only the number", from: '        boxLine.color = "tomato";\n', to: "", fails: [1] },
    ],
    otherWays: [
        { step: "count", what: "at the end of every key", from: '"input"', to: '"keyup"' },
        { step: "left", what: "the word first", from: 'MOST - txtMessage.text.length + " harf kaldı"', to: '"Kalan: " + (MOST - txtMessage.text.length)' },
        { step: "line", what: "from the width of the box", from: "txtMessage.text.length * 10", to: "txtMessage.width * txtMessage.text.length / MOST" },
        { step: "too-long", what: "Math.min()", from: /boxLine\.width = txtMessage\.text\.length \* 10;([\s\S]*?)        boxLine\.width = 400;\n/, to: (whole, between) => "boxLine.width = Math.min(txtMessage.text.length, MOST) * 10;" + between },
    ],
    learners: [
        { what: "changes nothing", change: {} },
        { what: "names and words of its own", change: {
            message: code => code.replace(/\btxtMessage\b/g, "txtMesaj").replace(/\blblCount\b/g, "lblSayi"),
            left: code => code.replace(" harf kaldı", " tane daha"),
        } },
        { what: "no comments, other quotes, no semicolons", change: {
            count: code => code.replace(/^\s*\/\/.*\n/gm, "").replace(/"/g, "'").replace(/;$/gm, ""),
        } },
    ],
};
