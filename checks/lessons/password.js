// Bismillah
// lessons/password.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

module.exports = {
    mistakes: [
        { step: "letter", what: "one too far", from: "LETTERS.length - 1", to: "LETTERS.length", fails: [0, 1] },
        { step: "letter", what: "never the first one", from: "random(0,", to: "random(1,", fails: [1], now: "24 / 25" },
        { step: "letter", what: "the number itself", from: "LETTERS[random(0, LETTERS.length - 1)]", to: "random(0, LETTERS.length - 1)", fails: [0] },
        { step: "eight", what: "the same letter eight times", from: /(let password = "";\n)([\s\S]*?)LETTERS\[random\(0, LETTERS\.length - 1\)\]/, to: (whole, first, between) => first + "    const letter = LETTERS[random(0, LETTERS.length - 1)];\n" + between + "letter", fails: [1, 2] },
        { step: "eight", what: "only the last one", from: "password = password + ", to: "password = ", fails: [0, 1, 2] },
        { step: "pick", what: "no answer", from: "return from[", to: "from[", fails: [0, 1, 2] },
        { step: "pick", what: "the digits are first", from: "password + pick(DIGITS) + pick(DIGITS)", to: "pick(DIGITS) + pick(DIGITS) + password", fails: [0, 1] },
        { step: "pick", what: "four digits", from: "pick(DIGITS) + pick(DIGITS)", to: "pick(DIGITS) + pick(DIGITS) + pick(DIGITS) + pick(DIGITS)", fails: [0] },
        { step: "pick", what: "always the same digits", from: "pick(DIGITS) + pick(DIGITS)", to: '"22"', fails: [2], now: "22" },
        { step: "length", what: "always eight", from: "i < length", to: "i < 8", fails: [0, 1] },
        { step: "strength", what: "the same number twice", from: "if (length < 8)", to: "if (length < 12)", fails: [0, 2], now: "Zayıf, Zayıf, Güçlü" },
        { step: "strength", what: "8 is weak", from: "length < 8", to: "length <= 8", fails: [0, 1, 2], now: "Zayıf, Zayıf, Güçlü" },
        { step: "strength", what: "one color", from: "darkorange", to: "tomato", fails: [2] },
    ],
    otherWays: [
        { step: "letter", what: "Math.random()", from: "random(0, LETTERS.length - 1)", to: "Math.floor(Math.random() * LETTERS.length)" },
        { step: "eight", what: "while", from: /for \(let i = 0; i < 8; i\+\+\)/, to: "while (password.length < 8)" },
        { step: "pick", what: "two steps", from: "return from[random(0, from.length - 1)];", to: "const number = random(0, from.length - 1);\n    return from[number];" },
        { step: "length", what: "the text of the box", from: "basic.num(txtLength.text)", to: "txtLength.text" },
        { step: "strength", what: "the length of the password", from: /length < 8\)([\s\S]*)length < 12\)/, to: (whole, between) => "password.length < 10)" + between + "password.length < 14)" },
    ],
    learners: [
        { what: "changes nothing", change: {} },
        { what: "names of its own", change: {
            eight: code => code.replace(/\bpassword\b/g, "sifre"),
        } },
        { what: "no comments, other quotes, no semicolons", change: {
            letter: code => code.replace(/^\s*\/\/.*\n/gm, "").replace(/"/g, "'").replace(/;$/gm, ""),
        } },
    ],
};
