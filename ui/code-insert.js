// Bismillah
// code-insert.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// A piece goes into the code of the person: its `let` under the others, its lines at the end of start(), its functions at
// the end of the code.
const CodeInsert = (function () {

    const INDENT = "    ";

    // parts: { tops, start, functions }: lists of lines, the ones of start without their indent. caretLine: where they go
    // when the code can not be read. The answer: { code, lines }: lines are the numbers of the new lines, from 1
    function add(code, { tops = [], start = [], functions = [] }, caretLine) {
        const lines = code.trim() ? code.trimEnd().split("\n").map(text => ({ text })) : [];
        const inside = start.map(text => text && INDENT + text);
        const { hasStart, body, letLine } = readCode(code);
        const isEmpty = lines.length === 0;
        if (functions.length) lines.push({ text: "" }, ...asNew(functions));
        if (inside.length && body) putAtEndOf(body, lines, inside);
        else if (inside.length && hasStart) lines.splice(caretLine, 0, ...asNew(inside));
        else if (inside.length) lines.push(...asNew([...(isEmpty ? [] : [""]), "const start = function () {", "", ...inside, "", "};"]));
        if (tops.length) putTops(lines, tops, letLine);
        return { code: lines.map(({ text }) => text).join("\n") + "\n", lines: lines.flatMap(({ isNew }, index) => isNew ? [index + 1] : []) };
    }

    const asNew = texts => texts.map(text => ({ text, isNew: text.trim() !== "" }));

    // Before the } of start(), with an empty line on both sides
    function putAtEndOf({ close }, lines, inside) {
        const text = lines[close.line - 1].text;
        const before = text.slice(0, close.column - 1);
        const isAlone = before.trim() === "";
        const first = isAlone ? close.line - 1 : close.line;
        if (!isAlone) lines.splice(close.line - 1, 1, { text: before.trimEnd() }, { text: text.slice(close.column - 1) });
        let from = first;
        while (from > 0 && lines[from - 1].text.trim() === "") from--;
        lines.splice(from, first - from, { text: "" }, ...asNew(inside), { text: "" });
    }

    function putTops(lines, tops, letLine) {
        lines.splice(letLine, 0, ...asNew(tops));
        const after = lines[letLine + tops.length];
        if (letLine === 0 && after?.text.trim()) lines.splice(tops.length, 0, { text: "" });
    }

    // hasStart: the word is there. body: { open, close, from, to } of start(), or null when its end is not found.
    // letLine: the last line of the last `let` over start(), 0: there is none
    function readCode(code) {
        const tokens = CodeTokens.of(code);
        const startIndex = tokens.findIndex((token, index) => isGiven("start", tokens, index));
        const opened = startIndex < 0 ? -1 : tokens.findIndex((token, index) => index > startIndex && token.text === "{");
        const closed = opened < 0 ? -1 : endOf(tokens, opened);
        const body = closed < 0 ? null : {
            open: CodeTokens.positionOf(code, tokens[opened].at), close: CodeTokens.positionOf(code, tokens[closed].at), from: opened, to: closed,
        };
        return { hasStart: startIndex >= 0, body, letLine: lastLetLine(code, tokens, startIndex < 0 ? tokens.length : startIndex), tokens };
    }

    // The place where a function gets its name: start = ... or function start
    function isGiven(name, tokens, index) {
        if (tokens[index].text !== name) return false;
        return tokens[CodeTokens.nextIndex(tokens, index)]?.text === "=" || CodeTokens.textBefore(tokens, index) === "function";
    }

    // The index of the bracket that closes the one at the index, or -1
    function endOf(tokens, index) {
        let depth = 0;
        for (let i = index; i < tokens.length; i++) {
            if ("([{".includes(tokens[i].text)) depth++;
            if (")]}".includes(tokens[i].text) && --depth === 0) return i;
        }
        return -1;
    }

    function lastLetLine(code, tokens, end) {
        let depth = 0;
        let isInLet = false;
        let line = 0;
        for (const { text, at } of tokens.slice(0, end)) {
            if ("([{".includes(text)) depth++;
            if (")]}".includes(text)) depth--;
            if (depth === 0 && text === "let") isInLet = true;
            if (depth !== 0 || !isInLet || text !== ";") continue;
            isInLet = false;
            line = CodeTokens.positionOf(code, at).line;
        }
        return line;
    }

    // The names of the objects start() makes itself, not in a loop or a function in it: [{ name, kind }]
    function namesInStart(code) {
        const { body, tokens } = readCode(code);
        if (!body) return [];
        const calls = new Map(CodeNumbers.find(code).filter(({ name }) => name).map(call => [call.at, call]));
        let depth = 0;
        return tokens.slice(body.from, body.to).flatMap(({ text, at }) => {
            if (text === "{") depth++;
            if (text === "}") depth--;
            return depth === 1 && calls.has(at) ? [calls.get(at)] : [];
        });
    }

    // btnName, or btnName2 when the code has that word already
    function freeName(code, name) {
        const words = new Set(CodeTokens.of(code).map(({ text }) => text));
        if (!words.has(name)) return name;
        let number = 2;
        while (words.has(name + number)) number++;
        return name + number;
    }

    // Every place of a word: [{ line, column }], the ones in these lines
    function placesOf(code, word, lines) {
        return CodeTokens.of(code).filter(({ text }) => text === word).map(({ at }) => CodeTokens.positionOf(code, at)).filter(({ line }) => lines.includes(line));
    }

    return { add, isGiven, namesInStart, freeName, placesOf };

})();
