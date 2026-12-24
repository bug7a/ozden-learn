// Bismillah
// step-check.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// The checks of a step look at the hidden copy of a page. A learner may have put more on the page than the lesson has (a title
// over it, a box): the checks would take that title for the number they look for. When they do not pass on such a page, they
// look again at a new copy, with the things that are more left out; the look that finds the most is the answer.
const StepCheck = (function () {

    const BOXES = ["Box", "startBox", "HGroup", "VGroup"];
    const KINDS = [BOXES, ["Label"], ["Button"], ["Input"], ["Icon"]];
    const MOST_LOOKS = 12;          // more ways to leave something out are not tried

    // openPage(skips, onMessage): opens a hidden copy (LearnerPage.open). skips: the lines whose objects the checks do not see.
    // onMessage gets what the first copy sends; "checked" comes once, with the best answer
    function open({ lessonKey, stepIndex, code, openPage, onMessage }) {
        let isClosed = false;
        let opened = openPage([], message => {
            if (message.ozdenLearn !== "checked" || doneOf(message) === message.results.length) onMessage(message);
            else lookAgain(message);
        });

        async function lookAgain(first) {
            const looks = [];
            for (const skips of waysToSkip(first.made, code, solutionOf(lessonKey, stepIndex))) {
                looks.push(await lookWithout(skips));
                if (isClosed) return;
                if (doneOf(looks.at(-1)) === first.results.length) break;
            }
            // WHY the first one last: of two that find the same, the one that does not see the learner's own title says it better
            onMessage([...looks, first].reduce((best, look) => doneOf(look) > doneOf(best) ? look : best));
        }

        const lookWithout = skips => new Promise(answer => {
            opened.close();
            opened = openPage(skips, message => {
                if (message.ozdenLearn === "checked") answer(message);
                if (message.ozdenLearn === "broken") answer({ ...message, results: [] });
            });
        });

        return {
            close() {
                isClosed = true;
                opened.close();
            },
        };
    }

    const doneOf = ({ results }) => results.filter(result => result.isDone).length;
    const solutionOf = (lessonKey, stepIndex) => OzdenLessons[lessonKey]?.steps[stepIndex]?.solution(english => english) || "";

    // [[3], [9]]: the page has one label more than the lesson: the one of line 3 or the one of line 9.
    // made: [{ line, kind }], the lines that made an object
    function waysToSkip(made, code, solution) {
        const lines = code.split("\n");
        const lessonLines = new Set(solution.split("\n"));
        let ways = [[]];
        for (const kinds of KINDS) {
            const own = made.filter(({ kind }) => kinds.includes(kind)).map(({ line }) => line);
            const extraCount = own.length - countIn(solution, kinds);
            if (extraCount <= 0) continue;
            const strange = own.filter(line => !lessonLines.has(lines[line - 1]));
            const groups = groupsOf(strange.length >= extraCount ? strange : own, extraCount);
            ways = ways.flatMap(way => groups.map(group => [...way, ...group])).slice(0, MOST_LOOKS);
        }
        return ways.filter(way => way.length);
    }

    function countIn(code, kinds) {
        const tokens = CodeTokens.of(code);
        return tokens.filter((token, index) => kinds.includes(token.text) && tokens[index + 1]?.text === "(").length;
    }

    // Every group of so many of them: 2 of [1, 2, 3] are [1, 2], [1, 3], [2, 3]
    function groupsOf(items, count) {
        if (!count) return [[]];
        const groups = [];
        for (let i = 0; i <= items.length - count && groups.length < MOST_LOOKS; i++) {
            groups.push(...groupsOf(items.slice(i + 1), count - 1).map(rest => [items[i], ...rest]));
        }
        return groups;
    }

    return { open, waysToSkip };

})();
