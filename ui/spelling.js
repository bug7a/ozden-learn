// Bismillah
// spelling.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// A property that is written wrong ("lblCount.tet = 5;") is no mistake for JavaScript: the page runs, and nothing changes.
// This finds the first one of a code, and the name that was meant.
// WHY so careful: a learner may give an object a name of their own ("square.sign = 1;"). Only a name that is almost the one
// of a property is taken for a slip, and not when the code itself uses it as a name of its own.
const Spelling = (function () {

    // The word an object is made with -> its kind
    const MAKERS = new Map([["Box", "Box"], ["startBox", "Box"], ["HGroup", "HGroup"], ["VGroup", "HGroup"], ["Label", "Label"], ["Button", "Button"], ["Input", "Input"], ["Icon", "Icon"]]);
    // What a beginner writes with a point or into { }. WHY not every name of basic.js: "is it `_width`?" helps nobody
    const OFFERED = ["left", "top", "right", "bottom", "width", "height", "color", "text", "textColor", "fontSize", "textAlign", "bold", "border", "borderColor", "round", "opacity",
        "visible", "clickable", "rotate", "title", "placeholder", "maxLength", "enabled", "padding", "position", "zIndex", "scrollX", "scrollY", "clipContent", "flow", "align", "gap", "wrap"];
    const SHORTEST = 2;         // letters: a shorter name is near to everything
    const LONG = 8;             // letters: a name as long as this may have two wrong ones
    let known = null;           // the names the objects of each kind have

    // The first slip: { line, name, meant }, or null
    function find(code) {
        const tokens = CodeTokens.of(code);
        const uses = usesOf(tokens);
        const slip = uses.find(use => use.kind && !use.isCall && !isKnown(use) && !isOwn(use.name, uses) && meantBy(use));
        return slip ? { line: CodeTokens.positionOf(code, slip.at).line, name: slip.name, meant: meantBy(slip) } : null;
    }

    const isKnown = ({ name, kind }) => knownNames()[kind].has(name);
    function meantBy({ name, kind }) {
        if (name.length < SHORTEST) return "";
        return nearest(name, OFFERED.filter(offered => knownNames()[kind].has(offered)), name.length < LONG ? 1 : 2);
    }

    // Written at one place and read at another one: the learner has given it on purpose. So is a name that holds an object or a function
    function isOwn(name, uses) {
        const same = uses.filter(use => use.name === name);
        const written = same.filter(use => use.isWritten);
        if (written.some(use => use.holdsMore)) return true;
        return written.length > 0 && same.some(use => !use.isWritten && !written.some(({ row }) => row === use.row));
    }

    // Every name after a point, and every key between { }: { name, at, row, kind, isWritten, holdsMore, isCall }. kind: of the
    // object it belongs to, "" when the code does not say it
    function usesOf(tokens) {
        const kinds = kindsOf(tokens);
        const makerOf = makersOfKeys(tokens, kinds);
        const uses = [];
        let row = 0;
        tokens.forEach((token, index) => {
            row += token.text.split("\n").length - 1;
            if (!CodeTokens.isName(token)) return;
            const [before, after] = [CodeTokens.previousIndex(tokens, index), CodeTokens.nextIndex(tokens, index)];
            const next = tokens[after]?.text;
            if (tokens[before]?.text === ".") {
                const isWritten = isWrittenAt(tokens, after);
                uses.push({ name: token.text, at: token.at, row, kind: kindBefore(tokens, before, kinds), isWritten, holdsMore: isWritten && holdsMore(tokens, after), isCall: next === "(" });
            } else if (next === ":" && ["{", ","].includes(tokens[before]?.text)) {
                uses.push({ name: token.text, at: token.at, row, kind: makerOf.get(index) || "", isWritten: true, holdsMore: holdsMore(tokens, after), isCall: false });
            }
        });
        return uses;
    }

    // name = Label(...): the name of a variable -> "Label". list.push(Label(...)), list.push(name): "list[]" -> "Label"
    function kindsOf(tokens) {
        const kinds = new Map([["page", "page"]]);
        tokens.forEach((token, index) => {
            const kind = MAKERS.get(token.text);
            const equals = CodeTokens.previousIndex(tokens, index);
            if (!kind || tokens[equals]?.text !== "=") return;
            const name = CodeTokens.previousIndex(tokens, equals);
            if (CodeTokens.isName(tokens[name]) && CodeTokens.textBefore(tokens, name) !== ".") kinds.set(tokens[name].text, kind);
        });
        tokens.forEach(({ text }, index) => {
            const [list, point, bracket, item] = [index - 2, index - 1, index + 1, index + 2].map(at => tokens[at]?.text);
            const kind = MAKERS.get(item) || kinds.get(item);
            if (text === "push" && point === "." && bracket === "(" && kind) kinds.set(list + "[]", kind);
        });
        return kinds;
    }

    // The keys between the { } of Label({ ... }) and of lblCount.props({ ... }): the index of a token -> the kind
    function makersOfKeys(tokens, kinds) {
        const makers = new Map();
        const open = [];        // { sign, kind }: the brackets around the token
        tokens.forEach(({ text }, index) => {
            if (")]}".includes(text)) open.pop();
            else if ("([{".includes(text)) open.push({ sign: text, kind: text === "(" ? kindOfCall(tokens, index, kinds) : "" });
            else if (open.at(-1)?.sign === "{" && open.at(-2)?.kind) makers.set(index, open.at(-2).kind);
        });
        return makers;
    }

    function kindOfCall(tokens, index, kinds) {
        const called = CodeTokens.previousIndex(tokens, index);
        const before = CodeTokens.previousIndex(tokens, called);
        if (tokens[before]?.text !== ".") return MAKERS.get(tokens[called]?.text) || "";
        return tokens[called].text === "props" ? kindBefore(tokens, before, kinds) : "";
    }

    function kindBefore(tokens, point, kinds) {
        let owner = CodeTokens.previousIndex(tokens, point);
        const isItem = tokens[owner]?.text === "]";
        if (isItem) owner = CodeTokens.previousIndex(tokens, openingOf(tokens, owner));
        return CodeTokens.textBefore(tokens, owner) === "." ? "" : kinds.get(tokens[owner]?.text + (isItem ? "[]" : "")) || "";
    }

    // The index of the "[" of this "]"
    function openingOf(tokens, index) {
        let depth = 0;
        let at = index;
        do {
            if (tokens[at].text === "]") depth++;
            if (tokens[at].text === "[") depth--;
            if (depth) at--;
        } while (depth && at >= 0);
        return at;
    }

    // "x.left = 5", "x.left += 5", "x.left++". Not "x.left === 5"
    function isWrittenAt(tokens, index) {
        const [sign, next] = [tokens[index]?.text, tokens[index + 1]?.text];
        if (sign === "=") return next !== "=" && next !== ">";
        if (["*", "/"].includes(sign)) return next === "=";
        return ["+", "-"].includes(sign) && ["=", sign].includes(next);
    }

    function holdsMore(tokens, index) {
        const value = tokens[CodeTokens.nextIndex(tokens, index)]?.text;
        return MAKERS.has(value) || ["function", "[", "{", "("].includes(value);
    }

    // WHY from the objects themselves: a new basic.js brings its new names with it
    function knownNames() {
        if (known) return known;
        const made = createIn(page, () => {
            const group = HGroup();
            endGroup();
            return { HGroup: group, Box: Box(), Label: Label(), Button: Button(), Input: Input(), Icon: Icon() };
        });
        known = Object.fromEntries(Object.entries({ ...made, page }).map(([kind, object]) => [kind, namesOf(object)]));
        Object.values(made).forEach(object => object.remove());
        return known;
    }

    function namesOf(object) {
        const names = new Set();
        for (let at = object; at; at = Object.getPrototypeOf(at)) Object.getOwnPropertyNames(at).forEach(name => names.add(name));
        return names;
    }

    // The one of the names that is almost this one, or "". most: so many letters may differ
    function nearest(name, names, most) {
        const isBegunSo = text => text[0].toLowerCase() === name[0].toLowerCase();
        const distances = names.filter(text => text !== name).map(text => ({ text, distance: distanceOf(name.toLowerCase(), text.toLowerCase()) }));
        // WHY the first letter: "hight" is as near to "right" as to "height"
        distances.sort((one, other) => one.distance - other.distance || isBegunSo(other.text) - isBegunSo(one.text));
        return distances[0]?.distance <= most ? distances[0].text : "";
    }

    // How many letters are added, taken out or changed; two that changed places are one
    function distanceOf(one, other) {
        const rows = [Array.from({ length: other.length + 1 }, (_, i) => i)];
        for (let i = 1; i <= one.length; i++) {
            const row = [i];
            for (let j = 1; j <= other.length; j++) {
                const change = rows[i - 1][j - 1] + (one[i - 1] === other[j - 1] ? 0 : 1);
                const isSwapped = i > 1 && j > 1 && one[i - 1] === other[j - 2] && one[i - 2] === other[j - 1];
                row.push(Math.min(change, rows[i - 1][j] + 1, row[j - 1] + 1, isSwapped ? rows[i - 2][j - 2] + 1 : Infinity));
            }
            rows.push(row);
        }
        return rows[one.length][other.length];
    }

    return { find, nearest };

})();
