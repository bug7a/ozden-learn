// Bismillah
// mistakes.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// Says a mistake of the code in words for somebody who has never seen one. The words of the browser stay under it.
const Mistakes = (function () {

    const FARTHEST = 2;         // letters that may differ in a name that was meant
    // The names a beginner uses that are not in the code itself
    const KNOWN_NAMES = ["page", "basic", "random", "Box", "Button", "Icon", "Input", "Label", "HGroup", "VGroup", "startBox", "endBox", "endGroup", "println", "setLoopTimer"];
    // The names of the browser that no `let` outside of a function can take
    const NAMES_OF_BROWSER = ["top", "window", "document", "location"];
    // for (let i = 0, i < 5, i++)
    const FOR_WITH_COMMAS = /\bfor\s*\([^;)]*\)/;

    // Chrome and WebView2 say it in the first way, WebKit (macOS, Linux) in the second, Firefox in the last
    // WHY \p{L}: a name may have the letters of every language
    const UNKNOWN_NAME = [/([\p{L}\p{M}\p{N}_$]+) is not defined/u, /Can't find variable: ([\p{L}\p{M}\p{N}_$]+)/u];
    const NOT_A_FUNCTION = [/([\p{L}\p{M}\p{N}_$.]+) is not a function/u];
    const OF_NOTHING = [/Cannot (?:read|set) propert(?:y|ies) of (?:undefined|null)/, /(?:undefined|null) is not an object/, /before initialization/, /can't access property/, / is (?:undefined|null)$/];
    const NO_CHANGE = [/Assignment to constant variable/, /Attempted to assign to readonly property/, /invalid assignment to const/];
    const TWICE = [/Identifier '([\p{L}\p{M}\p{N}_$]+)' has already been declared/u, /Can't create duplicate variable[^']*'([\p{L}\p{M}\p{N}_$]+)'/u,
        /Cannot declare a \w+ variable twice: '([\p{L}\p{M}\p{N}_$]+)'/u, /redeclaration of (?:non-configurable global property|\w+) ([\p{L}\p{M}\p{N}_$]+)/u];
    const ENDLESS_CALL = [/Maximum call stack/, /too much recursion/];
    const SYNTAX = [/SyntaxError/];
    const OF_JSON = /JSON/;     // JSON.parse() says SyntaxError too, but of a text, while the code runs

    // Code that can not be read never begins: not one of its lines ran
    const isNeverBegun = ({ text }) => Boolean(matchOf(text, SYNTAX)) && !OF_JSON.test(text);

    const matchOf = (text, patterns) => patterns.map(pattern => text.match(pattern)).find(Boolean);

    // message: { text, line }. The answer: { text, name, line }: name is the word to mark in the line, or ""
    function explain({ text, line }, code) {
        const unknown = matchOf(text, UNKNOWN_NAME);
        if (unknown) return explainName(unknown[1], code, line);
        const noFunction = matchOf(text, NOT_A_FUNCTION);
        if (noFunction) return explainFunction(noFunction[1], line);
        const twice = matchOf(text, TWICE);
        if (twice) return explainTwice(twice[1], code, line);
        if (matchOf(text, OF_NOTHING)) return { text: tx("Something in this line is not there yet when it is used."), name: "", line };
        if (matchOf(text, NO_CHANGE)) return { text: tx("A `const` keeps its first value. A name that changes needs `let`."), name: "", line };
        if (matchOf(text, ENDLESS_CALL)) return { text: tx("This line calls a function that comes back here again and again, without an end."), name: "", line };
        if (matchOf(text, SYNTAX)) return explainSigns(text, code, line);
        return { text: tx("The code can not go on at this line."), name: "", line };
    }

    function explainName(name, code, line) {
        // WHY: basic.js makes the page when the file has been read, right before start()
        if (name === "page") return { text: tx("`page` is there only when `start` runs. Write this line inside `start`, between its `{` and `}`."), name, line };
        const meant = nearestName(name, code);
        const text = meant ? tx("There is nothing with the name `{name}`. Is it `{meant}`?", { name, meant })
            : tx("There is nothing with the name `{name}`. A text needs quotes, a name of your own needs `let`.", { name });
        return { text, name, line };
    }

    // WHY not always "twice": the browser says the same of a name it has itself, and of a `for` with commas
    function explainTwice(name, code, line) {
        const places = NAMES_OF_BROWSER.includes(name) ? placesOutsideFunctions(name, code) : [];
        // WHY the line from the code: Chrome says the first one, wherever the name is
        if (places.length === 1) return { text: tx("The browser uses the name `{name}` itself. Give yours another name.", { name }), name, line: CodeTokens.positionOf(code, places[0].at).line };
        if (FOR_WITH_COMMAS.test(code.split("\n")[line - 1])) return { text: tx("The three parts of a `for` need `;` between them, not a comma."), name: "", line };
        return { text: tx("The name `{name}` is given twice. One `let` or `const` is enough.", { name }), name, line };
    }

    // Where the name is given with a word like `let`, not between brackets
    function placesOutsideFunctions(name, code) {
        const tokens = CodeTokens.of(code);
        let depth = 0;
        return tokens.filter(({ text }, index) => {
            if ("([{".includes(text)) depth++;
            if (")]}".includes(text)) depth--;
            return !depth && text === name && ["let", "const", "var"].includes(CodeTokens.textBefore(tokens, index));
        });
    }

    function explainFunction(called, line) {
        const name = called.split(".").pop();
        return { text: tx("`{name}` is nothing that can be called with ( ). Is it written right?", { name: called }), name, line };
    }

    function explainSigns(text, code, line) {
        line = lineInCode(line, code);
        const sign = firstOpenSign(code);
        if (sign) return { text: tx("The `{sign}` opened at line {line} is not closed.", { sign: sign.text, line: sign.line }), name: "", line: line || sign.line };
        return { text: tx("The line can not be read. A comma, a quote or a bracket may be missing here or one line above."), name: "", line };
    }

    // WHY: when the last bracket is missing, the browser stops after the end of the code, at a line the learner does not have
    function lineInCode(line, code) {
        const lines = code.split("\n");
        if (line <= lines.length) return line;
        return lines.findLastIndex(text => text.trim()) + 1;
    }

    // The bracket that is left open, or null
    function firstOpenSign(code) {
        const open = [];
        for (const token of CodeTokens.of(code)) {
            if ("([{".includes(token.text)) open.push(token);
            if (!")]}".includes(token.text)) continue;
            const last = open[open.length - 1];
            if (!last || ")]}".indexOf(token.text) !== "([{".indexOf(last.text)) return last ? signAt(code, last) : null;
            open.pop();
        }
        return open.length ? signAt(code, open[open.length - 1]) : null;
    }

    const signAt = (code, token) => ({ text: token.text, line: CodeTokens.positionOf(code, token.at).line });

    function nearestName(name, code) {
        const names = CodeTokens.of(code).filter(CodeTokens.isName).map(token => token.text);
        return Spelling.nearest(name, [...new Set([...names, ...KNOWN_NAMES])], Math.min(FARTHEST, Math.floor(name.length / 3)));
    }

    // The loop that did not end: values are the ones of its question at that moment
    function explainLoop({ values }) {
        const [first] = Object.entries(values);
        const detail = first ? tx("{name} is still {value}: something in the loop must change it", { name: first[0], value: first[1] }) : "";
        return { text: tx("This loop did not end, so it was stopped."), detail };
    }

    return { explain, explainLoop, isNeverBegun };

})();
