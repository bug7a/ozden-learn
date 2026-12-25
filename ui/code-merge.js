// Bismillah
// code-merge.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// Brings the lines of a lesson into the code of the learner, which may differ from the code of the lesson.
// A name the learner has changed is changed in those lines too.
// base: the code both started from, mine: what the learner made of it, theirs: what the lesson makes of it.
const WRITE_HERE = /: (?:write it here|buraya yaz)$/;       // the end of the comment over the place of a step
const CHANGE_LINE = /: (?:change (?:this line|the line of \w+)|(?:bu|\w+) satır(?:ı|ını) değiştir)$/;   // the end of the comment over a line to change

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

    // *** THE NAMES OF THE LEARNER
    const DECLARES = ["let", "const", "var", "function"];

    function declaredNames(code) {
        const tokens = CodeTokens.of(code);
        return [...new Set(tokens.filter((token, index) => CodeTokens.isName(token) && DECLARES.includes(CodeTokens.textBefore(tokens, index))).map(({ text }) => text))];
    }

    // Not a property (x.left) and not the name of a value ({ left: 40 })
    function isVariable(tokens, index) {
        if (!CodeTokens.isName(tokens[index])) return false;
        const before = CodeTokens.textBefore(tokens, index);
        const isKey = tokens[CodeTokens.nextIndex(tokens, index)]?.text === ":" && ["{", ","].includes(before);
        return before !== "." && !isKey;
    }

    // The name of the lesson -> the name the learner gave to the same thing
    function ownNames(base, mine) {
        const [lesson, own] = [base, mine].map(declaredNames);
        const inBoth = lesson.filter(name => own.includes(name));
        const tokens = CodeTokens.of(mine);
        const stillUsed = new Set(tokens.filter((token, index) => isVariable(tokens, index)).map(({ text }) => text));
        const lost = lesson.filter(name => !inBoth.includes(name) && !stillUsed.has(name));
        if (!lost.length) return new Map();
        const pairs = namesByLines(base, mine, lost, own.filter(name => !inBoth.includes(name)));
        for (const [name, ownName] of namesByOrder(lesson, own, inBoth)) {
            if (lost.includes(name) && !pairs.has(name) && ![...pairs.values()].includes(ownName)) pairs.set(name, ownName);
        }
        return pairs;
    }

    // The same line with another name in it: the name that stands there in the most lines. WHY a long line is worth more:
    // "let x;" is the same for every name
    function namesByLines(base, mine, lost, added) {
        const [baseLines, mineLines] = [linesWithout(base, lost), linesWithout(mine, added)];
        const votes = new Map();
        for (const [baseAt, mineAt] of stayedLines(baseLines.map(({ form }) => form), mineLines.map(({ form }) => form))) {
            const { form, names } = baseLines[baseAt];
            names.forEach((name, i) => {
                const pair = name + " " + mineLines[mineAt].names[i];
                votes.set(pair, (votes.get(pair) || 0) + form.trim().length);
            });
        }
        const pairs = new Map();
        for (const [pair] of [...votes].sort(([, one], [, other]) => other - one)) {
            const [name, ownName] = pair.split(" ");
            if (!pairs.has(name) && ![...pairs.values()].includes(ownName)) pairs.set(name, ownName);
        }
        return pairs;
    }

    // The lines of a code with a sign in the place of these names: [{ form, names }]
    function linesWithout(code, names) {
        const tokens = CodeTokens.of(code);
        const lines = [{ form: "", names: [] }];
        tokens.forEach(({ text }, index) => {
            const isOne = names.includes(text) && isVariable(tokens, index);
            if (isOne) lines.at(-1).names.push(text);
            const [first, ...others] = (isOne ? "\u0000" : text).split("\n");
            lines.at(-1).form += first;
            others.forEach(form => lines.push({ form, names: [] }));
        });
        return lines;
    }

    // Between two names that both codes have, the others stand in the same order; where their counts differ, nobody can
    // say which is which
    function namesByOrder(lesson, own, inBoth) {
        if (inBoth.join() !== own.filter(name => inBoth.includes(name)).join()) return [];
        const partsOf = names => names.reduce((parts, name) => {
            if (inBoth.includes(name)) parts.push([]);
            else parts.at(-1).push(name);
            return parts;
        }, [[]]);
        const ownParts = partsOf(own);
        return partsOf(lesson).flatMap((part, i) => part.length === ownParts[i].length ? part.map((name, at) => [name, ownParts[i][at]]) : []);
    }

    function renamed(code, names) {
        const tokens = CodeTokens.of(code);
        return tokens.map(({ text }, index) => names.has(text) && isVariable(tokens, index) ? names.get(text) : text).join("");
    }

    // Where the learner and the lesson changed the same place, keepMine: both stay, the learner's first; else the lesson's
    function merge(base, mine, theirs, { keepMine = false } = {}) {
        const names = ownNames(base, mine);
        const [baseLines, mineLines, theirLines] = [renamed(base, names), mine, renamed(theirs, names)].map(linesOf);
        const inMine = stayedLines(baseLines, mineLines);
        const inTheirs = stayedLines(baseLines, theirLines);
        const merged = [];
        let [baseAt, mineAt, theirAt] = [0, 0, 0];
        const closePart = (baseEnd, mineEnd, theirEnd) => {
            merged.push(...mergePart(baseLines.slice(baseAt, baseEnd), mineLines.slice(mineAt, mineEnd), theirLines.slice(theirAt, theirEnd), keepMine, mineLines[mineEnd]));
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

    // below: the line of the learner that stands under this part
    function mergePart(base, mine, theirs, keepMine, below = "") {
        if (isSame(base, theirs) || isSame(mine, theirs)) return mine;
        if (isSame(base, mine) || !keepMine || isOnlyTidied(base, mine)) return theirs;
        const old = [...stayedLines(theirs, base).keys()].filter(index => hasWords(theirs[index]));
        if (!old.length && isRewritten(base, mine)) return theirs;
        const firstOld = old.length ? Math.min(...old) : 0;
        const rest = theirs.slice(firstOld).filter((line, index) => !old.includes(firstOld + index));
        // WHY: a comment speaks of the line under it, so the lines of the lesson come over the two, not between them
        const ownEnd = isClosing(below) ? mine.length : mine.findLastIndex(line => !isComment(line)) + 1;
        return [...theirs.slice(0, firstOld), ...mine.slice(0, ownEnd), ...rest, ...mine.slice(ownEnd)];
    }

    const hasWords = line => line.trim() !== "";
    const isComment = line => line.trim().startsWith("//");
    const isWork = line => hasWords(line) && !isComment(line);
    const isClosing = line => /^[\s})\];,]*$/.test(line);      // also an empty one: nothing a comment could speak of

    // The learner took out comments and empty lines, and wrote nothing
    function isOnlyTidied(base, mine) {
        const isNothingNew = mine.filter(hasWords).every(line => base.some(other => formOf(other) === formOf(line)));
        return isNothingNew && isSame(base.filter(isWork), mine.filter(isWork));
    }

    // The learner's own way of the lines that the lesson takes away now
    function isRewritten(base, mine) {
        const count = base.filter(isWork).length;
        return count > 0 && mine.filter(isWork).length === count;
    }

    // The code of a step that is passed, for the next one: its comments only name what stands under them. A place where nothing
    // was written goes with its comment (the work was in another line, or the learner has another way)
    function withoutTasks(code, opening) {
        const [lines, openingLines] = [code, opening].map(text => linesOf(text).map(line => line.trim()));
        const under = (all, index) => all.findIndex((line, at) => at > index && hasWords(line));
        const isStillEmpty = index => {
            const at = openingLines.indexOf(lines[index]);
            return at >= 0 && WRITE_HERE.test(lines[index]) && lines[under(lines, index)] === openingLines[under(openingLines, at)];
        };
        let emptyUntil = 0;
        return linesOf(code).filter((line, index) => {
            if (isStillEmpty(index)) emptyUntil = under(lines, index);
            return index >= emptyUntil;
        }).map(line => line.replace(WRITE_HERE, "").replace(CHANGE_LINE, "")).join("\n");
    }

    // The indexes of the lines of code that are not in the code before
    function newLines(before, code) {
        const stayed = stayedLines(linesOf(code), linesOf(before));
        return linesOf(code).map((line, index) => index).filter(index => !stayed.has(index));
    }

    return { merge, withoutTasks, newLines };

})();
