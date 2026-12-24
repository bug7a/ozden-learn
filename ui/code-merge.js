// Bismillah
// code-merge.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// Brings the lines of a lesson into the code of the learner, which may differ from the code of the lesson.
// base: the code both started from, mine: what the learner made of it, theirs: what the lesson makes of it.
const CodeMerge = (function () {

    const LINE_WEIGHT = 20;     // WHY: a line with words is worth more than an empty one, which is the same everywhere
    const linesOf = code => code.split("\n");
    // The same line written in another way
    const formOf = line => line.trim().replace(/\s+/g, " ").replace(/'/g, '"').replace(/;$/, "");
    const isSame = (one, other) => one.length === other.length && one.every((line, i) => formOf(line) === formOf(other[i]));

    // The lines that stayed: a Map from the index of a line to its index in the other text
    function stayedLines(one, other) {
        const oneForms = one.map(formOf);
        const otherForms = other.map(formOf);
        const weights = Array.from({ length: one.length + 1 }, () => new Array(other.length + 1).fill(0));
        for (let i = one.length - 1; i >= 0; i--) {
            for (let j = other.length - 1; j >= 0; j--) {
                const isPair = oneForms[i] === otherForms[j];
                const weight = isPair ? weights[i + 1][j + 1] + (oneForms[i] ? LINE_WEIGHT : 1) : 0;
                weights[i][j] = Math.max(weight, weights[i + 1][j], weights[i][j + 1]);
            }
        }
        return readPairs(weights, oneForms, otherForms);
    }

    function readPairs(weights, one, other) {
        const pairs = new Map();
        let i = 0;
        let j = 0;
        while (i < one.length && j < other.length) {
            const isPair = one[i] === other[j] && weights[i][j] === weights[i + 1][j + 1] + (one[i] ? LINE_WEIGHT : 1);
            if (isPair) pairs.set(i++, j++);
            else if (weights[i + 1][j] >= weights[i][j + 1]) i++;
            else j++;
        }
        return pairs;
    }

    // Where the learner and the lesson changed the same place, keepMine: both stay, the learner's first; else the lesson's
    function merge(base, mine, theirs, { keepMine = false } = {}) {
        const [baseLines, mineLines, theirLines] = [base, mine, theirs].map(linesOf);
        const inMine = stayedLines(baseLines, mineLines);
        const inTheirs = stayedLines(baseLines, theirLines);
        const merged = [];
        let [baseAt, mineAt, theirAt] = [0, 0, 0];
        const closePart = (baseEnd, mineEnd, theirEnd) => {
            merged.push(...mergePart(baseLines.slice(baseAt, baseEnd), mineLines.slice(mineAt, mineEnd), theirLines.slice(theirAt, theirEnd), keepMine));
        };
        baseLines.forEach((line, index) => {
            if (!inMine.has(index) || !inTheirs.has(index)) return;
            closePart(index, inMine.get(index), inTheirs.get(index));
            // WHY: a line the learner left as it was takes the new indent of the lesson, when a loop comes around it
            const own = mineLines[inMine.get(index)];
            merged.push(own === line ? theirLines[inTheirs.get(index)] : own);
            [baseAt, mineAt, theirAt] = [index + 1, inMine.get(index) + 1, inTheirs.get(index) + 1];
        });
        closePart(baseLines.length, mineLines.length, theirLines.length);
        return merged.join("\n");
    }

    function mergePart(base, mine, theirs, keepMine) {
        if (isSame(base, theirs) || isSame(mine, theirs)) return mine;
        if (isSame(base, mine) || !keepMine) return theirs;
        const old = new Set(stayedLines(theirs, base).keys());
        return [...mine, ...theirs.filter((line, index) => !old.has(index))];
    }

    // The indexes of the lines of code that are not in the code before
    function newLines(before, code) {
        const stayed = stayedLines(linesOf(code), linesOf(before));
        return linesOf(code).map((line, index) => index).filter(index => !stayed.has(index));
    }

    return { merge, newLines };

})();
