// Bismillah
// lessons/tic-tac-toe.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

module.exports = {
    mistakes: [
        { step: "square", what: "another picture", from: "xox-empty.svg", to: "xox-x.svg", fails: [3] },
        { step: "square", what: "a file that is not there", from: "xox-empty.svg", to: "empty.svg", fails: [0, 3], now: "no picture" },
        { step: "press", what: "a folder that is not there", from: "images/xox-x", to: "image/xox-x", fails: [0] },
        { step: "turn", what: "a folder that is not there", from: '"images/xox-" + whoIsNext', to: '"image/xox-" + whoIsNext', fails: [0, 1, 2] },
        { step: "row", what: "one on the other", from: "60 + column * 110", to: "60", fails: [2], now: "-100 px" },
        { step: "row", what: "side by side with no room", from: "column * 110", to: "column * 100", fails: [2], now: "0 px" },
        { step: "row", what: "four of them", from: "column < 3", to: "column <= 3", fails: [0], now: "4" },
        { step: "board", what: "every row at the same place", from: "50 + row * 110", to: "50", fails: [1, 2], now: "1" },
        { step: "board", what: "too close", from: "row * 110", to: "row * 105", fails: [2], now: "5 px" },
        { step: "press", what: "nobody calls it", from: /\n\s+square\.on\("click", putSign\);/, to: "", fails: [0, 1], now: "" },
        { step: "press", what: "O instead of X", from: "xox-x.svg", to: "xox-o.svg", fails: [0], now: "O" },
        { step: "turn", what: "the turn never changes", from: 'whoIsNext = "o";\n', to: "\n", fails: [1], now: "X" },
        { step: "turn", what: "it does not come back", from: '        whoIsNext = "x";\n    }', to: "    }", fails: [2], now: "O" },
        { step: "turn", what: "one = in the question", from: 'whoIsNext === "x"', to: 'whoIsNext = "x"', fails: [2], now: "O" },
        { step: "full", what: "the sign is not kept", from: "    square.sign = whoIsNext;\n", to: "", fails: [0, 1], now: "O" },
        { step: "full", what: "the turn changes first", from: /    if \(square\.sign\) return;\n([\s\S]*?)(    if \(whoIsNext[\s\S]*?else[\s\S]*?\n    \})/, to: (whole, rest, question) => question + "\n    if (square.sign) return;\n" + rest, fails: [0, 1], now: "O" },
        { step: "full", what: "the turn changes all the same", from: /    if \(square\.sign\) return;\n([\s\S]*?square\.sign = whoIsNext;\n)/, to: (whole, puts) => "    if (!square.sign) {\n" + puts + "    }\n", fails: [1], now: "X" },
        { step: "next", what: "the old turn is said", from: /(    if \(whoIsNext[\s\S]*?\n    \}\n)(    lblNext.*\n)/, to: (whole, question, says) => says + question, fails: [2, 3], now: "Sıra: X" },
        { step: "next", what: "it says nothing at first", from: 'text: "Sıra: X"', to: 'text: ""', fails: [1], now: "" },
    ],
    otherWays: [
        { step: "row", what: "the last one gives the place", from: "60 + column * 110", to: "column === 0 ? 60 : that.left + that.width + 10" },
        { step: "board", what: "the columns first", from: /for \(let row = 0; row < 3; row\+\+\) \{\n\s+for \(let column = 0; column < 3; column\+\+\) \{/, to: "for (let column = 0; column < 3; column++) {\n        for (let row = 0; row < 3; row++) {" },
        { step: "turn", what: "a short question", from: /if \(whoIsNext === "x"\) \{[\s\S]*?\n    \} else \{[\s\S]*?\n    \}/, to: 'whoIsNext = whoIsNext === "x" ? "o" : "x";' },
        { step: "full", what: "it takes no press any more", from: /    if \(square\.sign\) return;\n([\s\S]*?)square\.sign = whoIsNext;/, to: (whole, rest) => rest + "square.clickable = 0;" },
        { step: "next", what: "only the letter", from: /"Sıra: " \+ /, to: "" },
    ],
    learners: [
        { what: "changes nothing", change: {} },
        { what: "another place and names of its own", change: {
            press: code => code.replace(/putSign/g, "isaretKoy"),
            next: code => code.replace("left: 420", "left: 400"),
        } },
        { what: "no comments, other quotes, no semicolons", change: {
            square: code => code.replace(/^\s*\/\/.*\n/gm, "").replace(/"/g, "'").replace(/;$/gm, ""),
        } },
    ],
};
