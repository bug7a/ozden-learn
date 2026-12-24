// Bismillah
// start-drawings.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// What a new project can start with, as a small drawing of its page: an empty one, or a project of the app.
// WHY not the page itself, made small: ten pages would run side by side, each in a frame of its own.
const StartDrawings = (function () {

    const GRAY = Black(.22);
    const BLUE = "#689BD2";
    const lines = (left, top, width, count, step) => Array.from({ length: count }, (none, i) => ["box", left, top + i * step, width, 16, GRAY]);
    const grid = (left, top, size, step, columns, rows) => Array.from({ length: columns * rows }, (none, i) =>
        ["box", left + (i % columns) * step, top + Math.floor(i / columns) * step, size, size, "#FFFFFF"]);
    const dial = (name, left, top, size, turns) => [["picture", left, top, size, size, name + "-face.svg"], ...turns.map(([hand, turn]) => ["picture", left, top, size, size, name + "-" + hand + ".svg", turn])];

    // The key of a lesson -> its parts on a page of 600 x 420: [kind, left, top, width, height, color, text or picture, turn]
    const PARTS = {
        hello: [["box", 150, 90, 300, 56, "#FFFFFF"], ["box", 225, 180, 150, 60, BLUE], ["box", 190, 300, 220, 24, GRAY]],
        table: [...lines(110, 70, 150, 6, 50), ...lines(340, 70, 150, 6, 50)],
        calculator: [["box", 180, 40, 240, 60, "#FFFFFF"], ...grid(180, 120, 52, 62, 4, 4)],
        dice: [["picture", 165, 80, 120, 120, "dice5.png"], ["picture", 315, 80, 120, 120, "dice2.png"], ["box", 225, 270, 150, 60, BLUE]],
        "tic-tac-toe": [...grid(150, 60, 92, 104, 3, 3), ["picture", 150, 60, 92, 92, "xox-x.svg"], ["picture", 254, 164, 92, 92, "xox-o.svg"], ["picture", 358, 60, 92, 92, "xox-x.svg"]],
        counter: [["text", 0, 90, 600, 150, "12"], ["box", 225, 290, 150, 60, BLUE]],
        clock: dial("clock", 150, 60, 300, [["hour", 60], ["minute", 0]]),
        stopwatch: [...dial("watch", 185, 40, 230, [["second", 36]]), ["box", 150, 310, 140, 56, BLUE], ["box", 310, 310, 140, 56, BLUE]],
        "math-game": [["text", 0, 70, 600, 110, "7 × 8"], ["box", 170, 260, 150, 60, "#FFFFFF"], ["box", 340, 260, 90, 60, BLUE]],
        colors: [["box", 60, 60, 180, 50, "#FFFFFF"], ["box", 256, 60, 100, 50, BLUE], ["box", 60, 210, 300, 150, "#D9573F"], ...lines(420, 66, 120, 5, 44)],
        letters: [["box", 90, 90, 420, 60, "#FFFFFF"], ["text", 90, 170, 130, 90, "26"], ["box", 90, 290, 420, 20, "#E3E3E3"], ["box", 90, 290, 273, 20, "#3CB371"]],
        average: [["box", 90, 60, 190, 56, "#FFFFFF"], ["box", 296, 60, 110, 56, BLUE], ...[80, 165, 250].map(left => ["box", left + 10, 160, 60, 16, GRAY]), ["text", 90, 210, 420, 130, "80.3"]],
        password: [["text", 0, 80, 600, 110, "k7m2x9"], ["box", 225, 250, 150, 60, BLUE]],
        rocket: [["box", 0, 0, 600, 420, "#191970"], ["picture", 170, 200, 130, 130, "rocket.svg", 45], ["picture", 380, 70, 110, 110, "star.svg"]],
        search: [["box", 90, 50, 420, 60, "#FFFFFF"], ...lines(90, 160, 200, 4, 56)],
        snake: [...[150, 210, 270].map(left => ["box", left, 240, 56, 56, "#2E8B57"]), ["box", 270, 180, 56, 56, "#2E8B57"], ["box", 270, 120, 56, 56, "#2E8B57"], ["box", 420, 120, 56, 56, "#D9573F"]],
    };

    function drawPart([kind, ...part], scale) {
        const [left, top, width, height] = part.slice(0, 4).map(number => number * scale);
        const [value, turn = 0] = part.slice(4);
        if (kind === "picture") drawPicture({ left, top, width, height, rotate: turn }, "images/" + value);
        else if (kind === "text") Label({ left, top, width, height, plainText: value, textAlign: "center", fontSize: height * .72, lineHeight: height + "px", textColor: Black(.75) });
        else Box({ left, top, width, height, color: value, round: 1 });
    }

    function drawPicture(place, name) {
        const icon = Icon(place);
        icon.alt = "";
        Pictures.sourceOf(name).then(source => { if (icon.isRemoved != 1) icon.load(source); });
    }

    // key: "" is the empty page
    const draw = (key, scale) => (PARTS[key] || []).forEach(part => drawPart(part, scale));

    return { draw };

})();
