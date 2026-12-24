// Bismillah
// lessons/counter.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

module.exports = {
    mistakes: [
        { step: "number", what: "small letters", from: /\n\s+fontSize: 80,/, to: "", fails: [2], now: "20 px" },
        { step: "number", what: "it starts at 1", from: 'text: "0"', to: 'text: "1"', fails: [1], now: "1" },
        { step: "loop", what: "the label is not written", from: "    lblCount.text = count;\n", to: "", fails: [0, 1], now: "0" },
        { step: "loop", what: "always 1", from: "count = count + 1;", to: "count = 0 + 1;", fails: [1], now: "1" },
        { step: "loop", what: "two at a time", from: "count + 1", to: "count + 2", fails: [0, 1], now: "2" },
        { step: "reset", what: "only the label", from: /(resetCount = function[\s\S]*?)    count = 0;\n    lblCount\.text = count;/, to: (whole, before) => before + '    lblCount.text = "0";', fails: [3], now: "12" },
        { step: "reset", what: "over the number", from: "top: 240", to: "top: 120", fails: [1], now: "top 120" },
        { step: "color", what: "too early", from: "count >= 10", to: "count > 5", fails: [0, 1] },
        { step: "color", what: "the color stays after the button", from: '    lblCount.textColor = "black";\n', to: "", fails: [2] },
    ],
    otherWays: [
        { step: "loop", what: "count++ and a text around it", from: "count = count + 1;", to: "count++;" },
        { step: "loop", what: "the number of the label itself", isAlone: true, from: /    count = count \+ 1;\n    lblCount\.text = count;/, to: "    lblCount.text = basic.num(lblCount.text) + 1;" },
        { step: "loop", what: "setInterval", from: /const loop = function \(\) \{([\s\S]*?)\};/, to: (whole, lines) => "setInterval(function () {" + lines + "}, 1000);" },
        { step: "color", what: "the loop gives both colors", from: /\n    if \(count >= 10\) \{[\s\S]*?\n    \}/, to: '\n    lblCount.textColor = count < 10 ? "black" : "red";' },
    ],
    learners: [
        { what: "changes nothing", change: {} },
        { what: "names of its own, another color", change: {
            loop: code => code.replace(/\bcount\b/g, "sayi"),
            color: code => code.replace("tomato", "purple"),
        } },
        { what: "no comments, other quotes, no semicolons", change: {
            number: code => code.replace(/^\s*\/\/.*\n/gm, "").replace(/"/g, "'").replace(/;$/gm, ""),
        } },
    ],
};
