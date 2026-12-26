// Bismillah
// loop-guard.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// Puts a question into every while and for of the learner's code, so a loop that never ends can be stopped.
// WHY in the code: a page can not stop its own script from outside, and in some web views the frame of the learner runs
// in the same thread as the window, which would freeze with it. The lines keep their numbers.
const LoopGuard = (function () {

    const { textBefore, nextIndex } = CodeTokens;
    // The words of the language: none of them is a variable
    const NOT_VALUES = ["true", "false", "null", "undefined", "this", "super", "arguments", "await", "async", "break", "case", "catch", "class", "const", "continue",
        "debugger", "default", "delete", "do", "else", "enum", "export", "extends", "finally", "for", "function", "if", "implements", "import", "in",
        "instanceof", "interface", "let", "new", "of", "package", "private", "protected", "public", "return", "static", "switch", "throw", "try", "typeof",
        "var", "void", "while", "with", "yield"];

    // tellsValues: the question carries its variables, for the words of the mistake
    function guard(code, { tellsValues = true } = {}) {
        const tokens = CodeTokens.of(code);
        const inserts = [];
        tokens.forEach((token, index) => {
            if (token.text !== "while" && token.text !== "for") return;
            if (textBefore(tokens, index) === ".") return;
            const line = code.slice(0, token.at).split("\n").length;
            const question = findQuestion(tokens, index);
            // WHY not into "while ()": it can not be read, and the question would make it a loop without an end
            const isMissing = token.text === "while" && question && isOnlySpace(tokens, question);
            if (isMissing) return;
            if (question?.isOfList) inserts.push(turnOfList(tokens, question.end, line));
            else if (question) inserts.push(...insertsOf(tokens, question, line, tellsValues));
        });
        return applyInserts(code, inserts);
    }

    // The tokens of the question: all of (...) in a while, the part between the two ; in a for. isOfList: a for of a list
    // has none, end is then its )
    function findQuestion(tokens, index) {
        const open = nextIndex(tokens, index);
        if (tokens[open]?.text !== "(") return null;
        const semicolons = [];
        let isOfList = false;
        let depth = 0;
        for (let i = open; i < tokens.length; i++) {
            const text = tokens[i].text;
            if ("([{".includes(text)) depth++;
            if (")]}".includes(text)) depth--;
            if (text === ";" && depth === 1) semicolons.push(i);
            if (text === "of" && depth === 1) isOfList = true;
            if (depth > 0) continue;
            if (tokens[index].text === "while") return { first: open + 1, end: i };
            if (semicolons.length === 2) return { first: semicolons[0] + 1, end: semicolons[1] };
            return isOfList && !semicolons.length ? { isOfList, end: i } : null;
        }
        return null;
    }

    // WHY also a for of a list: a list that grows in its own loop has no end.
    // WHY in its body: around the list, the mistake "... is not iterable" would not have the name the learner wrote
    function turnOfList(tokens, end, line) {
        const body = tokens[nextIndex(tokens, end)];
        const turn = "OzdenLearn.turn(" + line + ")";
        if (body?.text === "{") return { at: body.at + 1, text: " " + turn + ";" };
        // WHY not "if (turn) ...": an else that comes after the loop would belong to it
        return { at: tokens[end].at + 1, text: " if (!" + turn + "); else " };
    }

    function insertsOf(tokens, { first, end }, line, tellsValues) {
        const names = tellsValues ? namesIn(tokens.slice(first, end)) : [];
        const turn = "OzdenLearn.turn(" + line + ", () => ({ " + names.join(", ") + " }))";
        const start = tokens[first].at;
        if (isOnlySpace(tokens, { first, end })) return [{ at: start, text: turn }];
        return [{ at: start, text: turn + " && (" }, { at: tokens[end].at, text: ")" }];
    }

    // (a comment is no question)
    const isOnlySpace = (tokens, { first, end }) => tokens.slice(first, end).every(CodeTokens.isSpace);

    // The variables of the question: their values say why the loop went on
    function namesIn(tokens) {
        const names = tokens.filter((token, i) => {
            if (!CodeTokens.isName(token) || NOT_VALUES.includes(token.text)) return false;
            return textBefore(tokens, i) !== "." && tokens[nextIndex(tokens, i)]?.text !== "(";
        });
        return [...new Set(names.map(token => token.text))];
    }

    function applyInserts(code, inserts) {
        // WHY stable from the end: an insert must not move the place of the ones before it
        const ordered = inserts.map((insert, order) => ({ ...insert, order })).sort((a, b) => b.at - a.at || b.order - a.order);
        return ordered.reduce((text, { at, text: added }) => text.slice(0, at) + added + text.slice(at), code);
    }

    return { guard };

})();
