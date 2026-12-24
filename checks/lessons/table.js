// Bismillah
// lessons/table.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

module.exports = {
    mistakes: [
        { step: "number", what: "no title", from: /\n\s+title: "Sayı:",/, to: "", fails: [1] },
        { step: "number", what: "a word in the box", from: 'text: "8"', to: 'text: "sekiz"', fails: [2], now: "sekiz" },
        { step: "label", what: "over the box", from: "left: 250", to: "left: 60", fails: [1], now: "left 60" },
        { step: "label", what: "a wrong line", from: "1 x 8 = 8", to: "1 x 8 = 9", fails: [2], now: "1 x 8 = 9" },
        { step: "one-line", what: "the same line for every number", from: /lblTable\.text = .*/, to: 'lblTable.text = "1 x 8 = 8";', fails: [0, 1], now: "1 x 8 = 8" },
        { step: "one-line", what: "the result is not written", from: ' + " = " + result', to: "", fails: [0, 1], now: "1 x 5" },
        { step: "ten-lines", what: "up to 9", from: "i <= 10", to: "i < 10", fails: [0, 1, 3], now: "9" },
        { step: "ten-lines", what: "from 0", from: "i = 1", to: "i = 0", fails: [0, 1, 3], now: "11" },
        { step: "ten-lines", what: "only the last line stays", from: "lblTable.text = lblTable.text + i", to: "lblTable.text = i", fails: [0, 1, 3], now: "1" },
        { step: "ten-lines", what: "the old table stays", from: 'lblTable.text = "";', to: 'if (lblTable.text === "1 x 8 = 8") lblTable.text = "";', fails: [3], now: "20" },
        { step: "ten-lines", what: "always the result of 1", from: "i * basic.num", to: "1 * basic.num", fails: [2], now: "2 x 7 = 7" },
        { step: "typing", what: "another event", from: '"input"', to: '"focus"', fails: [0], now: "1 x 8 = 8" },
        { step: "typing", what: "the button works no more", from: 'btnCreate.on("click", createTable);', to: "", fails: [1] },
    ],
    otherWays: [
        { step: "one-line", what: "in one line", from: /const result = .*\n\s+lblTable\.text = .*/, to: 'lblTable.text = "1 x " + txtNumber.text + " = " + txtNumber.text;' },
        { step: "ten-lines", what: "the number first", from: 'i + " x " + txtNumber.text', to: 'txtNumber.text + " x " + i' },
        { step: "ten-lines", what: "a list that is joined", from: /lblTable\.text = "";[\s\S]*?\n    \}/, to: "const lines = [];\n    for (let i = 1; i < 11; i++) {\n        lines.push(i + ' * ' + txtNumber.text + ' = ' + i * txtNumber.text);\n    }\n    lblTable.text = lines.join('<br>');" },
        { step: "typing", what: "when the box is left", from: '"input"', to: '"change"' },
    ],
    learners: [
        { what: "changes nothing", change: {} },
        { what: "another number and names of its own", change: {
            number: code => code.replace(/txtNumber/g, "txtSayi").replace('"8"', '"3"'),
        } },
        { what: "no comments, other quotes, no semicolons", change: {
            label: code => code.replace(/^\s*\/\/.*\n/gm, "").replace(/"/g, "'").replace(/;$/gm, ""),
        } },
    ],
};
