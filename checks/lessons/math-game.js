// Bismillah
// lessons/math-game.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

module.exports = {
    mistakes: [
        { step: "question", what: "always the same question", from: /random\(1, 10\)/g, to: "4", fails: [1] },
        { step: "question", what: "up to 100", from: /random\(1, 10\)/g, to: "random(11, 100)", fails: [2] },
        { step: "question", what: "the sum is written", from: 'number1 + " + " + number2', to: "number1 + number2", fails: [0, 2] },
        { step: "answer", what: "the answer is not kept", from: "    answer = number1 + number2;\n", to: "", fails: [0, 1], now: "Bir daha dene" },
        { step: "answer", what: "a text is asked", from: "basic.num(txtAnswer.text)", to: "txtAnswer.text", fails: [0, 1], now: "Bir daha dene" },
        { step: "answer", what: "the same word for both", from: "Bir daha dene", to: "Doğru!", fails: [0, 1], now: "Doğru!" },
        { step: "score", what: "it is not written", from: /\n\s+lblScore\.text = .*/, to: "", fails: [0, 1, 2], now: "0" },
        { step: "score", what: "always 1", from: "score = score + 1", to: "score = 1", fails: [2], now: "1" },
        { step: "score", what: "every answer gives a point", from: /        score = score \+ 1;\n(.*)\n    \} else \{\n(.*)\n    \}/, to: (whole, says, other) => "    } else {\n" + other + "\n    }\n    score = score + 1;\n" + says, fails: [1, 2] },
        { step: "next", what: "the box stays full", from: '        txtAnswer.text = "";\n', to: "", fails: [1] },
        { step: "next", what: "every answer asks anew", from: /        askQuestion\(\);\n([\s\S]*?\n    \}\n)/, to: (whole, rest) => rest + "    askQuestion();\n", fails: [2] },
        { step: "signs", what: "only additions", from: "random(1, 2) === 1", to: "random(1, 2) < 3", fails: [0, 1], now: "+" },
        { step: "signs", what: "the answer of the addition for both", from: "answer = number1 - number2", to: "answer = number1 + number2", fails: [1] },
    ],
    otherWays: [
        { step: "answer", what: "== with a text", from: "basic.num(txtAnswer.text) === answer", to: "txtAnswer.text == answer" },
        { step: "next", what: "the focus goes back to the box", from: "        askQuestion();\n", to: "        askQuestion();\n        txtAnswer.inputElement.focus();\n" },
        { step: "signs", what: "a multiplication", from: /answer = number1 - number2;\n(.*)" - "/, to: (whole, before) => "answer = number1 * number2;\n" + before + '" x "' },
    ],
    learners: [
        { what: "changes nothing", change: {} },
        { what: "names and words of its own", change: {
            question: code => code.replace(/\bnumber1\b/g, "ilk").replace(/\bnumber2\b/g, "ikinci"),
            answer: code => code.replace("Doğru!", "Aferin!"),
        } },
        { what: "no comments, other quotes, no semicolons", change: {
            question: code => code.replace(/^\s*\/\/.*\n/gm, "").replace(/"/g, "'").replace(/;$/gm, ""),
        } },
    ],
};
