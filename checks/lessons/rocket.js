// Bismillah
// lessons/rocket.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

module.exports = {
    mistakes: [
        { step: "rocket", what: "another size", from: "width: 60", to: "width: 100", fails: [1], now: "100 × 60" },
        { step: "rocket", what: "another place", from: "left: 270", to: "left: 300", fails: [2], now: "300, 180" },
        { step: "rocket", what: "no picture", from: /    imgRocket\.load\(.*\n/, to: "", fails: [0, 1, 2] },
        { step: "key", what: "every key", from: /    if \(event\.key === "ArrowRight"\) \{\n(.*)\n    \}/, to: (whole, line) => line, fails: [1] },
        { step: "key", what: "always the same place", from: "imgRocket.left + STEP", to: "STEP", fails: [0, 1], now: "left -250, top 0" },
        { step: "key", what: "the event itself is asked", from: "event.key ===", to: "event ===", fails: [0, 1], now: "it does not move" },
        { step: "ways", what: "up is down", from: "imgRocket.top - STEP", to: "imgRocket.top + STEP", fails: [2], now: "left 0, top +20" },
        { step: "ways", what: "left is counted from top", from: "imgRocket.left - STEP", to: "imgRocket.top - STEP", fails: [1], now: "it does not move" },
        { step: "ways", what: "a key with another name", from: '"ArrowLeft"', to: '"Left"', fails: [1], now: "it does not move" },
        { step: "nose", what: "left looks down", from: "rotate = 270", to: "rotate = 180", fails: [2], now: "180°" },
        { step: "nose", what: "up has no turn", from: "        imgRocket.rotate = 0;\n", to: "", fails: [3], now: "270°" },
        { step: "edges", what: "only right and left", from: /    if \(imgRocket\.top .*\n/g, to: "", fails: [1, 3] },
        { step: "edges", what: "the bottom asks about left", from: "imgRocket.top > 360", to: "imgRocket.left > 360", fails: [1] },
        { step: "edges", what: "the width is forgotten", from: /540/g, to: "600", fails: [0], now: "600, 180" },
        { step: "star", what: "|| for &&", from: "&&", to: "||", fails: [0, 1, 3] },
        { step: "star", what: "only left is asked", from: " && distanceY < 40", to: "", fails: [0, 1, 3] },
        { step: "star", what: "only top is asked", from: "distanceX < 40 && ", to: "", fails: [0, 1, 3] },
        { step: "star", what: "the star stays", from: /        imgStar\.(left|top) = random.*\n/g, to: "", fails: [2], now: "100, 60" },
        { step: "star", what: "always 1", from: "score = score + 1", to: "score = 1", fails: [3], now: "1" },
    ],
    otherWays: [
        { step: "key", what: "event.code", from: "event.key", to: "event.code" },
        { step: "ways", what: "switch", from: /    if \(event[\s\S]*?\n    \}\n/, to: '    switch (event.key) {\n        case "ArrowRight": imgRocket.left += STEP; break;\n        case "ArrowLeft": imgRocket.left -= STEP; break;\n        case "ArrowUp": imgRocket.top -= STEP; break;\n        case "ArrowDown": imgRocket.top += STEP; break;\n    }\n' },
        { step: "nose", what: "left is -90", from: "rotate = 270", to: "rotate = -90" },
        { step: "edges", what: "Math.max(), Math.min()", from: /    if \(imgRocket\.left < 0\)[\s\S]*?top = 360;\n/, to: "    imgRocket.left = Math.max(0, Math.min(540, imgRocket.left));\n    imgRocket.top = Math.max(0, Math.min(360, imgRocket.top));\n" },
        { step: "star", what: "long steps", from: "const STEP = 20", to: "const STEP = 50" },
        { step: "star", what: "faster with every star", from: /const STEP = 20;([\s\S]*)score = score \+ 1;/, to: (whole, between) => "let step = 20;" + between.replace(/\bSTEP\b/g, "step") + "score = score + 1;\n        step = step + 10;" },
        { step: "star", what: "one distance", from: "distanceX < 40 && distanceY < 40", to: "Math.hypot(distanceX, distanceY) < 50" },
    ],
    learners: [
        { what: "changes nothing", change: {} },
        { what: "a name of its own and smaller steps", change: {
            rocket: code => code.replace(/\bimgRocket\b/g, "roket"),
            key: code => code.replace("const STEP = 20", "const STEP = 15"),
        } },
        { what: "no comments, other quotes, no semicolons", change: {
            key: code => code.replace(/^\s*\/\/.*\n/gm, "").replace(/"/g, "'").replace(/;$/gm, ""),
        } },
    ],
};
