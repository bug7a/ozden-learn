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

    // [{ kind, name, at, line, endLine, numbers: [{ prop, value, line, column, length }], values }]: name is its variable, or "".
    // values: every measure the call says, also a calculated one: [{ prop, text, line, column, length }]
    function find(code) {
        const tokens = CodeTokens.of(code);
        const made = [];
        tokens.forEach((token, index) => {
            if (!MAKERS.includes(token.text) || CodeTokens.textBefore(tokens, index) === ".") return;
            const open = CodeTokens.nextIndex(tokens, index);
            if (tokens[open]?.text !== "(") return;
            const { numbers, values, end } = readCall(tokens, open);
            made.push({
                kind: token.text, name: nameOf(tokens, index), at: token.at, line: CodeTokens.positionOf(code, token.at).line,
                endLine: CodeTokens.positionOf(code, end).line,
                numbers: numbers.map(({ prop, value, first, last }) => numberAt(code, prop, value, first.at, last.at + last.text.length)),
                values: values.map(({ prop, first, last }) => valueAt(code, prop, first.at, last.at + last.text.length)).filter(({ text }) => !text.includes("\n")),
            });
        });
        return made;
    }

    function numberAt(code, prop, value, start, end) {
        return { prop, value, ...CodeTokens.positionOf(code, start), length: end - start };
    }

    const valueAt = (code, prop, start, end) => ({ prop, text: code.slice(start, end), ...CodeTokens.positionOf(code, start), length: end - start });

    function nameOf(tokens, index) {
        const equals = CodeTokens.previousIndex(tokens, index);
        if (tokens[equals]?.text !== "=") return "";
        const name = tokens[CodeTokens.previousIndex(tokens, equals)];
        return CodeTokens.isName(name) ? name.text : "";
    }

    // From the ( of the call to its ): the measures, by their place or by their name, and which of them are a number that
    // stands alone
    function readCall(tokens, open) {
        const numbers = [];
        const values = [];
        let depth = 0;
        let place = 0;
        for (let i = open; i < tokens.length; i++) {
            const { text } = tokens[i];
            if (OPENS.includes(text)) depth++;
            if (CLOSES.includes(text)) depth--;
            if (depth === 0) return { numbers, values, end: tokens[i].at };
            if (text === "," && depth === 1) place++;
            // WHY: a value can begin with a bracket, (600 - 60) / 2, which stands outside of itself
            const prop = propAt(tokens, i, text === "(" ? depth - 1 : depth, place);
            // (a bracket that closes comes after the last comma)
            if (!prop || CodeTokens.isSpace(tokens[i]) || CLOSES.includes(text)) continue;
            const number = aloneNumber(tokens, i);
            if (number) numbers.push({ prop, ...number });
            values.push({ prop, ...valueFrom(tokens, i) });
        }
        return { numbers, values, end: tokens[tokens.length - 1].at };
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

    // Up to the comma or the bracket after it
    function valueFrom(tokens, index) {
        let depth = 0;
        let last = index;
        for (let i = index; i < tokens.length; i++) {
            const { text } = tokens[i];
            if (depth === 0 && (text === "," || CLOSES.includes(text))) break;
            if (OPENS.includes(text)) depth++;
            if (CLOSES.includes(text)) depth--;
            if (!CodeTokens.isSpace(tokens[i])) last = i;
        }
        return { first: tokens[index], last: tokens[last] };
    }

    // 175 or -20 (also "- 20") with nothing calculated around it
    function aloneNumber(tokens, index) {
        const isNegative = tokens[index].text === "-";
        const number = isNegative ? CodeTokens.nextIndex(tokens, index) : index;
        if (!CodeTokens.isNumber(tokens[number])) return null;
        const after = tokens[CodeTokens.nextIndex(tokens, number)]?.text;
        if (![",", "}", ")"].includes(after)) return null;
        const size = Number(tokens[number].text);
        return { value: isNegative ? -size : size, first: tokens[index], last: tokens[number] };
    }

    return { find };

})();
