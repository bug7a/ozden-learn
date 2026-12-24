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

    const TOKENS = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\[\s\S]|[^`\\])*`|[A-Za-z_$][\w$]*|\s+|[\s\S]/g;
    const IS_NAME = /^[A-Za-z_$]/;
    const IS_SPACE = /^(\s|\/\/|\/\*)/;
    const NOT_VALUES = ["true", "false", "null", "undefined", "typeof", "instanceof", "in", "new", "this", "await", "function"];

    function guard(code) {
        const tokens = [...code.matchAll(TOKENS)].map(match => ({ text: match[0], at: match.index }));
        const inserts = [];
        tokens.forEach((token, index) => {
            if (token.text !== "while" && token.text !== "for") return;
            if (textBefore(tokens, index) === ".") return;
            const question = findQuestion(tokens, index);
            if (question) inserts.push(...insertsOf(code, tokens, token, question));
        });
        return applyInserts(code, inserts);
    }

    function textBefore(tokens, index) {
        let i = index - 1;
        while (i >= 0 && IS_SPACE.test(tokens[i].text)) i--;
        return i < 0 ? "" : tokens[i].text;
    }

    function nextIndex(tokens, index) {
        let i = index + 1;
        while (i < tokens.length && IS_SPACE.test(tokens[i].text)) i++;
        return i;
    }

    // The tokens of the question: all of (...) in a while, the part between the two ; in a for
    function findQuestion(tokens, index) {
        const open = nextIndex(tokens, index);
        if (tokens[open]?.text !== "(") return null;
        const semicolons = [];
        let depth = 0;
        for (let i = open; i < tokens.length; i++) {
            const text = tokens[i].text;
            if ("([{".includes(text)) depth++;
            if (")]}".includes(text)) depth--;
            if (text === ";" && depth === 1) semicolons.push(i);
            if (depth > 0) continue;
            if (tokens[index].text === "while") return { first: open + 1, end: i };
            // A for of a list has no question: it ends with its list
            return semicolons.length === 2 ? { first: semicolons[0] + 1, end: semicolons[1] } : null;
        }
        return null;
    }

    function insertsOf(code, tokens, token, { first, end }) {
        const line = code.slice(0, token.at).split("\n").length;
        const names = namesIn(tokens.slice(first, end));
        const turn = "OzdenLearn.turn(" + line + ", () => ({ " + names.join(", ") + " }))";
        const start = tokens[first].at;
        const isEmpty = code.slice(start, tokens[end].at).trim() === "";
        if (isEmpty) return [{ at: start, text: turn }];
        return [{ at: start, text: turn + " && (" }, { at: tokens[end].at, text: ")" }];
    }

    // The variables of the question: their values say why the loop went on
    function namesIn(tokens) {
        const names = tokens.filter((token, i) => {
            if (!IS_NAME.test(token.text) || NOT_VALUES.includes(token.text)) return false;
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
