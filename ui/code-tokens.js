// Bismillah
// code-tokens.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// The words, numbers, strings, comments and signs of a JavaScript code, each with its place.
const CodeTokens = (function () {

    const TOKENS = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\[\s\S]|[^`\\])*`|[\p{L}_$][\p{L}\p{N}_$]*|\d+(?:\.\d+)?|\s+|[\s\S]/gu;
    const IS_NAME = /^[\p{L}_$]/u;
    const IS_NUMBER = /^\d/;
    const IS_SPACE = /^(\s|\/\/|\/\*)/;

    const of = code => [...code.matchAll(TOKENS)].map(match => ({ text: match[0], at: match.index }));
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
