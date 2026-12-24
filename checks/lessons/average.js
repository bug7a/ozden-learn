// Bismillah
// lessons/average.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

module.exports = {
    mistakes: [
        { step: "add", what: "only the last one", from: 'grades.join(", ")', to: "txtGrade.text", fails: [1, 2], now: "70" },
        { step: "add", what: "at the beginning", from: "grades.push(", to: "grades.unshift(", fails: [1, 2], now: "70, 80" },
        { step: "total", what: "texts are joined", from: "basic.num(txtGrade.text)", to: "txtGrade.text", fails: [0, 1], now: "Toplam: 08070" },
        { step: "total", what: "it is not added", from: "total = total + grades[i]", to: "total = grades[i]", fails: [0, 1], now: "Toplam: 70" },
        { step: "total", what: "without the last one", from: "i < grades.length", to: "i < grades.length - 1", fails: [0, 1], now: "Toplam: 80" },
        { step: "average", what: "always divided by 2", from: "total / grades.length", to: "total / 2", fails: [0, 2], now: "Ortalama: 40" },
        { step: "round", what: "no digit at all", from: "Math.round(average * 10) / 10", to: "Math.round(average)", fails: [0], now: "Ortalama: 80" },
        { step: "round", what: "not divided again", from: "Math.round(average * 10) / 10", to: "Math.round(average * 10)", fails: [0, 1], now: "Ortalama: 803" },
        { step: "word", what: "the lowest first", from: "if (average >= 85)", to: "if (average >= 50)", fails: [1, 2], now: "Çok iyi" },
        { step: "word", what: "85 is left out", from: "average >= 85", to: "average > 85", fails: [0, 1], now: "İyi" },
        { step: "only-grades", what: "|| for &&", from: "&&", to: "||", fails: [0], now: "80, 150" },
        { step: "only-grades", what: "0 is no grade", from: "grade >= 0", to: "grade > 0", fails: [1], now: "80, 100" },
    ],
    otherWays: [
        { step: "add", what: "the list itself", from: 'grades.join(", ")', to: "grades" },
        { step: "total", what: "for ... of", from: /for \(let i = 0; i < grades\.length; i\+\+\) \{\n.*/, to: "for (const grade of grades) {\n        total += grade;" },
        { step: "round", what: "toFixed()", from: "Math.round(average * 10) / 10", to: "average.toFixed(1)" },
        { step: "only-grades", what: "it leaves early", from: /    if \(grade >= 0 && grade <= 100\) \{\n([\s\S]*?)    \}\n/, to: (whole, lines) => "    if (isNaN(grade) || grade < 0 || grade > 100) return;\n" + lines },
    ],
    learners: [
        { what: "changes nothing", change: {} },
        { what: "names and words of its own", change: {
            add: code => code.replace(/\bgrades\b/g, "notlar"),
            total: code => code.replace(/\btotal\b/g, "toplam"),
            word: code => code.replace("Çok iyi", "Harika!"),
        } },
        { what: "no comments, other quotes, no semicolons", change: {
            add: code => code.replace(/^\s*\/\/.*\n/gm, "").replace(/"/g, "'").replace(/;$/gm, ""),
        } },
    ],
};
