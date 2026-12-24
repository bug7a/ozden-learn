// Bismillah
// lessons/snake.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

module.exports = {
    mistakes: [
        { step: "head", what: "another size", from: "width: SIZE", to: "width: 20", fails: [1], now: "20 × 30" },
        { step: "head", what: "top for left", from: "left: left", to: "left: top", fails: [2], now: "210, 210" },
        { step: "walk", what: "a small step", from: "snake[0].left + SIZE", to: "snake[0].left + 10", fails: [0, 1], now: "left +10, top 0" },
        { step: "walk", what: "always the same place", from: "snake[0].left + SIZE", to: "SIZE", fails: [0, 1], now: "left -270, top 0" },
        { step: "keys", what: "up is down", from: "top = top - SIZE", to: "top = top + SIZE", fails: [3], now: "left 0, top +30" },
        { step: "keys", what: "the arrow is not kept", from: "        direction = event.key;\n", to: "", fails: [0, 1, 2, 3, 4], now: "it does not move" },
        { step: "keys", what: "it does not wait", from: 'let direction = "";', to: 'let direction = "ArrowRight";', fails: [4] },
        { step: "body", what: "only the head goes", from: /    const last = snake\.pop\(\);[\s\S]*?unshift\(last\);\n/, to: "    snake[0].left = left;\n    snake[0].top = top;\n", fails: [1] },
        { step: "body", what: "the first one is taken", from: "snake.pop()", to: "snake.shift()", fails: [1] },
        { step: "body", what: "it goes to the end again", from: "snake.unshift(last)", to: "snake.push(last)", fails: [1] },
        { step: "apple", what: "it does not grow", from: "        addPart(left, top);\n", to: "", fails: [0, 1], now: "3" },
        { step: "apple", what: "between two places", from: "random(0, 19) * SIZE", to: "random(0, 18) * SIZE + 5", fails: [1, 2] },
        { step: "apple", what: "the apple stays", from: /        boxApple\.(left|top) = random.*\n/g, to: "", fails: [2], now: "450, 210" },
        { step: "apple", what: "or in the place of and", from: "left === boxApple.left && top", to: "left === boxApple.left || top", fails: [0, 1], now: "it grows before it is there" },
        { step: "wall", what: "the wrong sign at the left", from: "left < 0", to: "left > 0", fails: [0], now: "it ends at 300, 210" },
        { step: "wall", what: "the wrong sign at the top", from: "top < 0", to: "top > 0", fails: [0], now: "it ends at 300, 210" },
        { step: "wall", what: "the last places are taken for the wall", from: "top < 0", to: "top <= 0", fails: [0], now: "it ends at 0, 30" },
        { step: "wall", what: "the top and the bottom are forgotten", from: " || top < 0 || top > 390", to: "", fails: [1], now: "it goes out at the bottom" },
        { step: "wall", what: "the top is forgotten", from: " || top < 0", to: "", fails: [1], now: "it goes out at the top" },
        { step: "wall", what: "one place too far", from: "left > 570", to: "left > 600", fails: [1] },
        { step: "wall", what: "the step is made anyway", from: "        endGame();\n        return;\n", to: "        endGame();\n", fails: [1] },
        { step: "wall", what: "the loop goes on", from: "    setLoopTimer(0);\n", to: "", fails: [2] },
        { step: "wall", what: "nothing is said", from: /    lblEnd\.text = .*\n/, to: "", fails: [0, 2], now: "" },
        { step: "itself", what: "only two parts are asked", from: "i < snake.length", to: "i < 2", fails: [1, 2], now: "" },
        { step: "itself", what: "the loop only says it", from: /(snake\[i\]\.top === top\) \{\n)            endGame\(\);\n            return;/, to: (whole, before) => before + '            lblEnd.text = "Oyun bitti";', fails: [2] },
    ],
    otherWays: [
        { step: "keys", what: "else if", from: /\n    if \(direction === "Arrow(Left|Up|Down)"\)/g, to: (whole, name) => '\n    else if (direction === "Arrow' + name + '")' },
        { step: "body", what: "every part goes to the place before it", from: /    const last = snake\.pop\(\);[\s\S]*?unshift\(last\);\n/, to: "    for (let i = snake.length - 1; i > 0; i--) {\n        snake[i].left = snake[i - 1].left;\n        snake[i].top = snake[i - 1].top;\n    }\n    snake[0].left = left;\n    snake[0].top = top;\n" },
        { step: "wall", what: "two questions", from: /    if \(left < 0 .*\n        endGame\(\);\n        return;\n    \}\n/, to: "    const isOutside = left < 0 || left + SIZE > page.width && left + SIZE > 600;\n    if (isOutside || top < 0 || top + SIZE > 420) {\n        endGame();\n        return;\n    }\n" },
        { step: "itself", what: "some()", from: /    for \(let i = 0; i < snake\.length; i\+\+\) \{\n[\s\S]*?\n    \}\n/, to: "    if (snake.some(part => part.left === left && part.top === top)) {\n        endGame();\n        return;\n    }\n" },
    ],
    learners: [
        { what: "changes nothing", change: {} },
        { what: "a name of its own, another color, faster", change: {
            head: code => code.replace(/\bsnake\b/g, "yilan").replace("seagreen", "purple"),
            walk: code => code.replace("setLoopTimer(200)", "setLoopTimer(150)"),
        } },
        { what: "every part goes to the place before it", change: {
            body: code => code.replace(/    const last = snake\.pop\(\);[\s\S]*?unshift\(last\);\n/, "    for (let i = snake.length - 1; i > 0; i--) {\n        snake[i].left = snake[i - 1].left;\n        snake[i].top = snake[i - 1].top;\n    }\n    snake[0].left = left;\n    snake[0].top = top;\n"),
        } },
        { what: "no comments, other quotes, no semicolons", change: {
            head: code => code.replace(/^\s*\/\/.*\n/gm, "").replace(/"/g, "'").replace(/;$/gm, ""),
        } },
    ],
};
