// Bismillah
// lessons/calculator.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

module.exports = {
    mistakes: [
        { step: "boxes", what: "the second number over the first one", from: "left: 190", to: "left: 100", fails: [1], now: "100, 60" },
        { step: "boxes", what: "the result too close", from: "top: 240", to: "top: 120", fails: [2], now: "10 px" },
        { step: "add", what: "two texts are joined", from: /basic\.num\((txtNumber\d\.text)\)/g, to: (whole, text) => text, fails: [0], now: "123" },
        { step: "add", what: "the first number twice", from: "basic.num(txtNumber2.text)", to: "basic.num(txtNumber1.text)", fails: [0], now: "24" },
        { step: "subtract", what: "the sign is not changed", from: "txtNumber1.text) - ", to: "txtNumber1.text) + ", fails: [2], now: "15" },
        { step: "subtract", what: "one on the other", from: "left: 120", to: "left: 50", fails: [1] },
        { step: "subtract", what: "the button calls the addition", from: 'btnSubtract.on("click", subtract);', to: 'btnSubtract.on("click", add);', fails: [2], now: "15" },
        { step: "multiply-divide", what: "one button", from: /\n    btnDivide = Button[\s\S]*?divide\);/, to: "", fails: [0, 1, 3] },
        { step: "multiply-divide", what: "the first button gets the new work", from: 'btnMultiply.on("click"', to: 'btnAdd.on("click"', fails: [4], now: "36, 9" },
        { step: "multiply-divide", what: "the second button gets the new work", from: 'btnDivide.on("click"', to: 'btnSubtract.on("click"', fails: [4], now: "15, 4" },
        { step: "multiply-divide", what: "the other way around", from: ") / basic.num(txtNumber2.text)", to: ") % basic.num(txtNumber2.text)", fails: [3], now: "0" },
        { step: "zero", what: "the first number is asked", from: "if (basic.num(txtNumber2.text) === 0)", to: "if (basic.num(txtNumber1.text) === 0)", fails: [0, 2], now: "Infinity" },
        { step: "zero", what: "nothing is divided any more", from: /    \} else \{[\s\S]*?\n    \}/, to: "    }", fails: [1, 2] },
    ],
    otherWays: [
        { step: "add", what: "Number() and names of its own", from: /txtResult\.text = .*/, to: "const one = Number(txtNumber1.text);\n    const other = Number(txtNumber2.text);\n    txtResult.text = one + other;" },
        { step: "subtract", what: "under the first button", from: /left: 120,\n\s+top: 130/, to: "left: 50,\n        top: 185" },
        { step: "zero", what: "the question is asked the other way", from: /if \(basic\.num\(txtNumber2\.text\) === 0\) \{[\s\S]*?else \{[\s\S]*?\n    \}/, to: 'txtResult.text = "?";\n    if (basic.num(txtNumber2.text) !== 0) txtResult.text = basic.num(txtNumber1.text) / basic.num(txtNumber2.text);' },
        { step: "zero", what: "the text is asked", from: "basic.num(txtNumber2.text) === 0", to: 'txtNumber2.text === "0"' },
    ],
    learners: [
        { what: "changes nothing", change: {} },
        { what: "words on the buttons, other places", change: {
            boxes: code => code.replace("top: 240", "top: 300"),
            subtract: code => code.replace('text: "-"', 'text: "Çıkar"').replace(/left: 120,\n\s+top: 130,\n\s+width: 60/, "left: 120,\n        top: 130,\n        width: 65"),
        } },
        { what: "no comments, other quotes, no semicolons", change: {
            add: code => code.replace(/^\s*\/\/.*\n/gm, "").replace(/"/g, "'").replace(/;$/gm, ""),
        } },
    ],
};
