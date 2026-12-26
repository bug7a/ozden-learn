// Bismillah
// code-tokens.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// The words, numbers, strings, patterns, comments and signs of a JavaScript code, each with its place.
const CodeTokens = (function () {

    const TOKENS = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\[\s\S]|[^`\\])*`|[\p{L}_$][\p{L}\p{N}_$]*|\d+(?:\.\d+)?|\s+|[\s\S]/gu;
    const IS_NAME = /^[\p{L}_$]/u;
    const IS_NUMBER = /^\d/;
    const IS_SPACE = /^(\s|\/\/|\/\*)/;

    const PATTERN = /\/(?![*/])(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\[\n])+\/[a-z]*/y;      // /[(]/g
    // (not "of", "await" and "yield": a variable can have these names)
    const BEFORE_PATTERN = ["return", "typeof", "case", "in", "delete", "void", "throw", "new", "else", "do"];

    function of(code) {
        const tokens = [];
        let last = "";          // the last token that is no space and no comment
        for (let at = 0; at < code.length; at += tokens.at(-1).text.length) {
            const text = (code[at] === "/" && isPatternAfter(last) && matchAt(PATTERN, code, at)) || matchAt(TOKENS, code, at);
            tokens.push({ text, at });
            // (the "new" of price.new is a name, not the word of the language)
            if (!IS_SPACE.test(text)) last = last === "." && IS_NAME.test(text) ? "name" : text;
        }
        return tokens;
    }

    function matchAt(pattern, code, at) {
        pattern.lastIndex = at;
        return pattern.exec(code)?.[0] || "";
    }

    // Is a / after this token the beginning of a pattern? After a value it divides, also after n++ and n--.
    // WHY it matters: a bracket or a quote in a pattern is none of the code
    const isPatternAfter = last => IS_NAME.test(last) ? BEFORE_PATTERN.includes(last) : !/^[\d"'`)\]}+-]/.test(last);

    const isName = token => IS_NAME.test(token?.text);
    const isNumber = token => IS_NUMBER.test(token?.text);
    const isSpace = token => IS_SPACE.test(token?.text);       // a comment too

    // The index of the token before or after, over the spaces and the comments
    function previousIndex(tokens, index) {
        let i = index - 1;
        while (i >= 0 && IS_SPACE.test(tokens[i].text)) i--;
        return i;
    }

    function nextIndex(tokens, index) {
        let i = index + 1;
        while (i < tokens.length && IS_SPACE.test(tokens[i].text)) i++;
        return i;
    }

    const textBefore = (tokens, index) => tokens[previousIndex(tokens, index)]?.text || "";

    // { line, column } of a place in the code, both from 1
    function positionOf(code, at) {
        const before = code.slice(0, at);
        return { line: before.split("\n").length, column: at - before.lastIndexOf("\n") };
    }

    return { of, isName, isNumber, isSpace, previousIndex, nextIndex, textBefore, positionOf };

})();
