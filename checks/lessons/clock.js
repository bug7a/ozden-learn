// Bismillah
// lessons/clock.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

module.exports = {
    mistakes: [
        { step: "face", what: "in the corner", from: /left: 150,\n\s+top: 60/, to: "left: 0,\n        top: 0", fails: [1], now: "0, 0" },
        { step: "face", what: "smaller", from: /width: 300,\n\s+height: 300/, to: "width: 200,\n        height: 200", fails: [2], now: "200 × 200" },
        { step: "second-hand", what: "beside the face", from: /left: 150(?![\s\S]*left: 150)/, to: "left: 160", fails: [1], now: "160, 60" },
        { step: "second-hand", what: "smaller than the face", from: /width: 300(?![\s\S]*width: 300)/, to: "width: 30", fails: [1], now: "30 × 300" },
        { step: "second-hand", what: "a picture that is not there", from: "clock-second.svg", to: "second.svg", fails: [0, 1] },
        { step: "seconds", what: "a degree for a second", from: "second * 6", to: "second", fails: [0], now: "15°" },
        { step: "seconds", what: "it only goes on, whatever the time is", from: "basic.time.second * 6", to: "imgSecond.rotate + 6", fails: [0], now: "6°" },
        { step: "minutes", what: "the minutes of the second hand", from: "basic.time.minute", to: "basic.time.second", fails: [2], now: "6°" },
        { step: "minutes", what: "the second hand is forgotten", from: "    imgSecond.rotate = basic.time.second * 6;\n", to: "", fails: [3], now: "0°" },
        { step: "hours", what: "6 degrees for an hour", from: "hour * 30", to: "hour * 6", fails: [2], now: "18°" },
        { step: "half-past", what: "a degree for a minute", from: "minute / 2", to: "minute", fails: [0], now: "330°" },
        { step: "half-past", what: "nothing is added", from: " + basic.time.minute / 2", to: "", fails: [0], now: "300°" },
        { step: "at-once", what: "before the hands are made", from: /(const start = function \(\) \{\n)([\s\S]*?)\n    loop\(\);/, to: (whole, start, lines) => start + "    setTimeout(loop, 100);\n" + lines, fails: [0], now: "0°" },
    ],
    otherWays: [
        { step: "seconds", what: "the Date of JavaScript", from: "basic.time.second", to: "new Date().getSeconds()" },
        { step: "minutes", what: "the seconds move it too", from: "basic.time.minute * 6", to: "basic.time.minute * 6 + basic.time.second / 10" },
        { step: "half-past", what: "a sum in brackets", from: "basic.time.hour * 30 + basic.time.minute / 2", to: "(basic.time.hour % 12 + basic.time.minute / 60) * 30" },
        { step: "at-once", what: "a work with a name of its own", from: /    loop\(\);([\s\S]*?)const loop = /, to: (whole, rest) => "    showTime();" + rest + "const loop = function () { showTime(); };\nconst showTime = " },
    ],
    learners: [
        { what: "changes nothing", change: {} },
        { what: "names of its own, one line for each hand", change: {
            "second-hand": code => code.replace(/imgSecond/g, "saniye").replace(/saniye = Icon\(\{[\s\S]*?\}\)/, "saniye = Icon({ left: 150, top: 60, width: 300, height: 300 })"),
        } },
        { what: "no comments, other quotes, no semicolons", change: {
            seconds: code => code.replace(/^\s*\/\/.*\n/gm, "").replace(/"/g, "'").replace(/;$/gm, ""),
        } },
    ],
};
