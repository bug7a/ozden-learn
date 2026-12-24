// Bismillah
// code-numbers.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// The numbers of the code that are a measure on the page: left, top, width and height where an object is made.
const CodeNumbers = (function () {

    const MAKERS = ["Box", "Button", "Label", "Input", "Icon", "startBox", "HGroup", "VGroup"];
    const BY_PLACE = ["left", "top", "width", "height"];        // Box(20, 20, 100, 100)
    const OPENS = "([{";
    const CLOSES = ")]}";

    // [{ kind, name, line, endLine, numbers: [{ prop, value, line, column, length }] }]: name is its variable, or ""
    function find(code) {
        const tokens = CodeTokens.of(code);
        const made = [];
        tokens.forEach((token, index) => {
            if (!MAKERS.includes(token.text) || CodeTokens.textBefore(tokens, index) === ".") return;
            const open = CodeTokens.nextIndex(tokens, index);
            if (tokens[open]?.text !== "(") return;
            const { numbers, end } = readCall(tokens, open);
            made.push({
                kind: token.text, name: nameOf(tokens, index), line: CodeTokens.positionOf(code, token.at).line,
                endLine: CodeTokens.positionOf(code, end).line,
                numbers: numbers.map(({ prop, first, last }) => numberAt(code, prop, first.at, last.at + last.text.length)),
            });
        });
        return made;
    }

    function numberAt(code, prop, start, end) {
        return { prop, value: Number(code.slice(start, end)), ...CodeTokens.positionOf(code, start), length: end - start };
    }

    function nameOf(tokens, index) {
        const equals = CodeTokens.previousIndex(tokens, index);
        if (tokens[equals]?.text !== "=") return "";
        const name = tokens[CodeTokens.previousIndex(tokens, equals)];
        return CodeTokens.isName(name) ? name.text : "";
    }

    // From the ( of the call to its ): the numbers that stand alone, by their place or by their name
    function readCall(tokens, open) {
        const numbers = [];
        let depth = 0;
        let place = 0;
        for (let i = open; i < tokens.length; i++) {
            const { text } = tokens[i];
            if (OPENS.includes(text)) depth++;
            if (CLOSES.includes(text)) depth--;
            if (depth === 0) return { numbers, end: tokens[i].at };
            if (text === "," && depth === 1) place++;
            const prop = propAt(tokens, i, depth, place);
            const number = prop && aloneNumber(tokens, i);
            if (number) numbers.push({ prop, ...number });
        }
        return { numbers, end: tokens[tokens.length - 1].at };
    }

    // What a value that starts at the token would be: "left", or "" when it is no measure
    function propAt(tokens, index, depth, place) {
        const before = CodeTokens.previousIndex(tokens, index);
        const sign = tokens[before]?.text;
        if (depth === 1 && (sign === "(" || sign === ",")) return BY_PLACE[place] || "";
        if (depth !== 2 || sign !== ":") return "";
        const { text } = tokens[CodeTokens.previousIndex(tokens, before)];
        return BY_PLACE.includes(text) ? text : "";
    }

    // 175 or -20 with nothing calculated around it
    function aloneNumber(tokens, index) {
        const number = tokens[index].text === "-" ? CodeTokens.nextIndex(tokens, index) : index;
        if (!CodeTokens.isNumber(tokens[number])) return null;
        const after = tokens[CodeTokens.nextIndex(tokens, number)]?.text;
        return [",", "}", ")"].includes(after) ? { first: tokens[index], last: tokens[number] } : null;
    }

    return { find };

})();
