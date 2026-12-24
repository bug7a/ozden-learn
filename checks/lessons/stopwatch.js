// Bismillah
// lessons/stopwatch.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

module.exports = {
    mistakes: [
        { step: "switch", what: "it is never turned around", from: "    isRunning = !isRunning;\n", to: "", fails: [0, 1], now: "Başlat" },
        { step: "switch", what: "it only goes on", from: "isRunning = !isRunning;", to: "isRunning = true;", fails: [1] },
        { step: "seconds", what: "it does not ask", from: /    if \(isRunning\) \{\n(        seconds[\s\S]*?)    \}/, to: (whole, lines) => lines, fails: [0, 1, 2], now: "18°" },
        { step: "seconds", what: "nothing is drawn", from: "        showTime();\n", to: "", fails: [0, 1, 2], now: "0°" },
        { step: "minutes", what: "the seconds turn it", from: "minutes * 6", to: "seconds * 6", fails: [0, 1, 2], now: "30°" },
        { step: "minutes", what: "an hour is a turn of sixty seconds", from: "seconds / 60", to: "seconds / 30", fails: [1, 2], now: "12°" },
        { step: "text", what: "one digit", from: "basic.twoDigitFormat(seconds % 60)", to: "seconds % 60", fails: [2, 3], now: "0:5" },
        { step: "text", what: "the seconds go over 60", from: "seconds % 60", to: "seconds", fails: [3], now: "1:65" },
        { step: "text", what: "empty at first", from: 'text: "0:00"', to: 'text: ""', fails: [1], now: "" },
        { step: "reset", what: "nothing is drawn", from: "    seconds = 0;\n    showTime();", to: "    seconds = 0;", fails: [2, 3], now: "30°, 12°" },
        { step: "reset", what: "one on the other", from: "left: 310", to: "left: 170", fails: [1] },
    ],
    otherWays: [
        { step: "switch", what: "the word is asked", isAlone: true, from: /    isRunning = !isRunning;\n    if \(isRunning\)/, to: '    if (btnStart.text === "Başlat")' },
        { step: "seconds", what: "return", from: /    if \(isRunning\) \{\n        (seconds.*)\n        (showTime\(\);)\n    \}/, to: (whole, one, other) => "    if (!isRunning) return;\n    " + one + "\n    " + other },
        { step: "minutes", what: "it goes slowly", from: "minutes * 6", to: "seconds / 10" },
        { step: "text", what: "two digits for the minutes too", from: 'minutes + ":"', to: 'basic.twoDigitFormat(minutes) + ":"' },
        { step: "reset", what: "the watch is stopped too", from: "    seconds = 0;\n    showTime();", to: "    if (isRunning) startOrStop();\n    seconds = 0;\n    showTime();" },
    ],
    learners: [
        { what: "changes nothing", change: {} },
        { what: "names of its own", change: {
            seconds: code => code.replace(/\bseconds\b/g, "saniye").replace(/showTime/g, "goster"),
        } },
        { what: "no comments, other quotes, no semicolons", change: {
            switch: code => code.replace(/^\s*\/\/.*\n/gm, "").replace(/"/g, "'").replace(/;$/gm, ""),
        } },
    ],
};
