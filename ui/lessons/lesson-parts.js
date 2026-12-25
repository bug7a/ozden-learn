// Bismillah
// lessons/lesson-parts.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// What the lessons share: the way their code is written and the checks that ask the same thing. It is in the window and
// in the page of the checks. How a lesson is made: lessons/dice/lesson.js.
// say: the comments and the texts of the code in one language (inLanguage).
var LessonParts = (function () {

    const INDENT = "    ";

    // *** THE CODE
    // Where the learner writes: a comment that says it, and an empty line for the caret
    const place = (say, english, turkish, indent = INDENT) => ["", say(indent + "// " + english + ": write it here", indent + "// " + turkish + ": buraya yaz"), indent];

    // name = Kind({ left: 50, ... });    values: { prop: its text in the code }
    const make = (name, kind, values, indent = INDENT) => [
        indent + (name ? name + " = " : "") + kind + "({",
        ...Object.entries(values).map(([prop, value]) => indent + INDENT + prop + ": " + value + ","),
        indent + "});",
    ];

    // names: the variables at the top; one with a first value: "let count = 0;". data: the lines of a list under them.
    // functions: [{ about, name, params, lines }], or its lines alone (a place where the learner writes the whole of it)
    function program(say, { names = [], data = [], start, functions = [] }) {
        const lines = names.map(name => name.startsWith("let ") ? name : "let " + name + ";");
        if (names.length) lines.push("");
        if (data.length) lines.push(...data, "");
        lines.push(...functionLines("start", "", start));
        for (const part of functions) {
            if (Array.isArray(part)) lines.push(...part);
            else lines.push("", say(...part.about.map(text => "// " + text)), ...functionLines(part.name, part.params || "", part.lines));
        }
        return lines.join("\n") + "\n";
    }

    const functionLines = (name, params, lines) => ["const " + name + " = function (" + params + ") {", "", ...lines, "", "};"];

    // *** THE CHECKS: read(look) gives the object they ask about
    const there = (english, turkish, read) => ({ text: { en: english, tr: turkish }, test: look => Boolean(read(look)) });

    // For a picture. WHY not there() alone: an Icon whose file did not come, or was never asked for, is an empty place
    const isSeen = (english, turkish, read) => ({
        text: { en: english, tr: turkish },
        test: look => {
            const icon = read(look);
            return { isDone: Boolean(icon?.isShown), now: icon && !icon.isShown ? { en: "no picture", tr: "resim yok" } : undefined };
        },
    });

    const isAt = (read, left, top) => ({
        text: { en: "Its place is " + left + ", " + top, tr: "Yeri " + left + ", " + top },
        test: look => {
            const object = read(look);
            return { isDone: object.left === left && object.top === top, now: object.left + ", " + object.top };
        },
    });

    const isSized = (read, width, height) => ({
        text: { en: "Its size is " + width + " × " + height, tr: "Boyu " + width + " × " + height },
        test: look => {
            const object = read(look);
            return { isDone: object.width === width && object.height === height, now: object.width + " × " + object.height };
        },
    });

    // move: { left, top }, how far a thing went when a key was pressed
    const signed = number => (number > 0 ? "+" : "") + number;
    const moveText = ({ left, top }) => left || top ? "left " + signed(left) + ", top " + signed(top) : { en: "it does not move", tr: "yerinde duruyor" };

    const rightOf = object => object.left + object.width;
    const bottomOf = object => object.top + object.height;
    const isApart = (one, other) => rightOf(one) <= other.left || rightOf(other) <= one.left || bottomOf(one) <= other.top || bottomOf(other) <= one.top;
    // The numbers in a text, in their order
    const numbersIn = text => (String(text).match(/-?\d+(?:\.\d+)?/g) || []).map(Number);

    return { place, make, program, there, isSeen, isAt, isSized, rightOf, bottomOf, isApart, numbersIn, moveText };

})();
