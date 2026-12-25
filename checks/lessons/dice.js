// Bismillah
// lessons/dice.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

module.exports = {
    mistakes: [
        { step: "first-die", what: "another place", from: "left: 175", to: "left: 100", fails: [1], now: "100, 50" },
        { step: "first-die", what: "a folder that is not there", from: "images/dice1.png", to: "image/dice1.png", fails: [0, 3], now: "no picture" },
        { step: "first-die", what: "no picture is loaded", from: /    imgDice1\.load\(.*\n/, to: "", fails: [0, 3], now: "no picture" },
        { step: "second-die", what: "no picture is loaded", from: /    imgDice2\.load\(.*\n/, to: "", fails: [0, 3], now: "no picture" },
        { step: "second-die", what: "side by side", from: "left: 325", to: "left: 275", fails: [2], now: "0 px" },
        { step: "second-die", what: "one on the other", from: "left: 325", to: "left: 175", fails: [2], now: "-100 px" },
        { step: "second-die", what: "lower", from: /top: 50(?![\s\S]*top: 50)/, to: "top: 80", fails: [1], now: "50, 80" },
        { step: "button", what: "nothing calls the function", from: "btnRoll.on(\"click\", rollTheDice);", to: "", fails: [2], now: "6" },
        { step: "button", what: "the button over the dice", from: "top: 200", to: "top: 60", fails: [1] },
        { step: "random", what: "up to 9", from: /random\(1, 6\)/g, to: "random(1, 9)", fails: [1] },
        { step: "random", what: "one pick for both", from: "number2 = random(1, 6)", to: "number2 = number1", fails: [3] },
        { step: "pictures", what: "from 0", from: /random\(1, 6\)/g, to: "random(0, 6)", fails: [0], now: "dice0.png" },
        { step: "pictures", what: "the same number in both", from: "\" + number2", to: "\" + number1", fails: [3] },
        { step: "turn", what: "only one die turns", from: "imgDice2.rotate = random(0, 90);", to: "", fails: [1] },
        { step: "turn", what: "a whole turn", from: /random\(0, 90\)/g, to: "random(0, 360)", fails: [2] },
    ],
    otherWays: [
        { step: "turn", what: "a key rolls too", from: "btnRoll.on(\"click\", rollTheDice);", to: "btnRoll.on(\"click\", rollTheDice);\n    page.on(\"keydown\", rollTheDice);" },
        { step: "second-die", what: "other names", from: /imgDice/g, to: "zar" },
        { step: "second-die", what: "the place is calculated", from: "left: 325", to: "left: imgDice1.left + imgDice1.width + 50" },
        { step: "color", what: "another color", from: "whitesmoke", to: "gold" },
        { step: "turn", what: "a loop that ends", from: "const number1", to: "for (let i = 0; i < 3; i++) { random(1, 6); }\n    const number1" },
    ],
    learners: [
        { what: "changes nothing", change: {} },
        { what: "another color, one line for each die", change: {
            color: code => code.replace("whitesmoke", "gold"),
            "first-die": code => code.replace(/Icon\(\{\s+left: 175,\s+top: 50,\s+width: 100,\s+height: 100,\s+\}\)/, "Icon({ left: 175, top: 50, width: 100, height: 100 })"),
        } },
        { what: "no comments, other quotes, no semicolons", change: {
            "second-die": code => code.replace(/^\s*\/\/.*\n/gm, "").replace(/"/g, "'").replace(/;$/gm, ""),
        } },
        { what: "a title of its own over and under the code", change: {
            color: code => "// My first game\n\n" + code + "\n// The end\n",
            button: code => code.replace("top: 200", "top: 230").replace("    btnRoll.on(", "    btnRoll.color = \"gold\";\n    btnRoll.on("),
        } },
        { what: "keeps the line that says where to write", change: {
            "first-die": (code, opening) => code.replace("// Birinci zar", opening.match(/\/\/ Birinci zar.*/)[0]),
        } },
    ],
};
