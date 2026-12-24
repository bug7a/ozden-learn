// Bismillah
// lesson-check.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

// Runs every step of every lesson in the real frame of the learner, in headless Chrome:
//   - what a step opens with must run and not pass, its solution must pass, in both languages;
//   - a learner whose code differs from the lesson (LEARNERS) goes through every step: the lines of the lesson come into
//     that code, the opening runs and the solution passes;
//   - the usual mistakes (MISTAKES) must be seen, with what the page shows now;
//   - a mistake in the code is reported with its line, a loop that never ends is stopped and the window stays alive.
//
//     node checks/lesson-check.js            ends with LESSON CHECK: ALL PASS, or exit code 1
//
// It needs the repository of OzdenUI around it (../../test/_chrome.js).

"use strict";

const path = require("path");
const fs = require("fs");
const chrome = require(path.join(__dirname, "../../../test/_chrome.js"));
const { CodeMerge } = uiScripts(["code-merge.js"], ["CodeMerge"]);

const UI = "/__projects/ozden-learn/ui/";
const HOST = UI + "__lesson-check__.htm";
const TOGETHER = 8;                 // frames open at once
const LONGEST_CASE = 4000;          // ms: a case takes about 0.2 s, one that is stopped 1 s
const MOST_SILENT = 6;              // so many cases with no answer: the frame itself is broken, the rest would only wait
const LANGUAGES = ["en", "tr"];

// *** THE MISTAKES: what a learner writes, from the solution of a step. fails: the checks that must not pass (their
// order), now: what the first of them says
const MISTAKES = [
    { lesson: "dice", step: "first-die", what: "another place", from: "left: 175", to: "left: 100", fails: [1], now: "100, 50" },
    { lesson: "dice", step: "first-die", what: "a folder that is not there", from: "images/dice1.png", to: "image/dice1.png", fails: [3] },
    { lesson: "dice", step: "second-die", what: "side by side", from: "left: 325", to: "left: 275", fails: [2], now: "0 px" },
    { lesson: "dice", step: "second-die", what: "one on the other", from: "left: 325", to: "left: 175", fails: [2], now: "-100 px" },
    { lesson: "dice", step: "second-die", what: "lower", from: /top: 50(?![\s\S]*top: 50)/, to: "top: 80", fails: [1], now: "50, 80" },
    { lesson: "dice", step: "button", what: "nothing calls the function", from: "btnRoll.on(\"click\", rollTheDice);", to: "", fails: [2], now: "6" },
    { lesson: "dice", step: "button", what: "the button over the dice", from: "top: 200", to: "top: 60", fails: [1] },
    { lesson: "dice", step: "random", what: "up to 9", from: /random\(1, 6\)/g, to: "random(1, 9)", fails: [1] },
    { lesson: "dice", step: "random", what: "one pick for both", from: "number2 = random(1, 6)", to: "number2 = number1", fails: [3] },
    { lesson: "dice", step: "pictures", what: "from 0", from: /random\(1, 6\)/g, to: "random(0, 6)", fails: [0], now: "dice0.png" },
    { lesson: "dice", step: "pictures", what: "the same number in both", from: "\" + number2", to: "\" + number1", fails: [3] },
    { lesson: "dice", step: "turn", what: "only one die turns", from: "imgDice2.rotate = random(0, 90);", to: "", fails: [1] },
    { lesson: "dice", step: "turn", what: "a whole turn", from: /random\(0, 90\)/g, to: "random(0, 360)", fails: [2] },
];

// Another way of writing that works is right too
const OTHER_WAYS = [
    { lesson: "dice", step: "second-die", what: "other names", from: /imgDice/g, to: "zar" },
    { lesson: "dice", step: "second-die", what: "the place is calculated", from: "left: 325", to: "left: imgDice1.left + imgDice1.width + 50" },
    { lesson: "dice", step: "color", what: "another color", from: "whitesmoke", to: "gold" },
    { lesson: "dice", step: "turn", what: "a loop that ends", from: "const number1", to: "for (let i = 0; i < 3; i++) { random(1, 6); }\n    const number1" },
];

// How a learner writes the same page in another way, at the step named; what is written stays until the end
const LEARNERS = [
    { lesson: "dice", what: "changes nothing", change: {} },
    { lesson: "dice", what: "another color, one line for each die", change: {
        color: code => code.replace("whitesmoke", "gold"),
        "first-die": code => code.replace(/Icon\(\{\s+left: 175,\s+top: 50,\s+width: 100,\s+height: 100,\s+\}\)/, "Icon({ left: 175, top: 50, width: 100, height: 100 })"),
    } },
    { lesson: "dice", what: "no comments, other quotes, no semicolons", change: {
        "second-die": code => code.replace(/^\s*\/\/.*\n/gm, "").replace(/"/g, "'").replace(/;$/gm, ""),
    } },
    { lesson: "dice", what: "a title of its own over and under the code", change: {
        color: code => "// My first game\n\n" + code + "\n// The end\n",
        button: code => code.replace("top: 200", "top: 230").replace("    btnRoll.on(", "    btnRoll.color = \"gold\";\n    btnRoll.on("),
    } },
    { lesson: "dice", what: "keeps the line that says where to write", change: {
        "first-die": (code, opening) => code.replace("// Birinci zar", opening.match(/\/\/ Birinci zar.*/)[0]),
    } },
];

const ROLL_END = "    imgDice2.rotate = random(0, 90);\n";
const STOPS = [
    { what: "a name that is not there", from: "btnRoll.on(", to: "btnRol.on(", type: "error", text: "btnRol is not defined", at: "btnRol.on(" },
    { what: "a bracket is missing", from: "random(1, 6);", to: "random(1, 6;", type: "error", text: "SyntaxError", at: "random(1, 6;" },
    { what: "a mistake that comes out in basic.js", from: "btnRoll.on(\"click\", rollTheDice);", to: "imgDice2.aline(undefined);", type: "error", text: "TypeError", at: "imgDice2.aline(" },
    { what: "while", from: ROLL_END, to: ROLL_END + "    let count = 0;\n    while (count < 10) {\n        random(1, 6);\n    }\n", type: "loop", values: { count: "0" }, at: "while (" },
    { what: "while with no braces", from: ROLL_END, to: ROLL_END + "    let count = 5;\n    while (count) random(1, 6);\n", type: "loop", values: { count: "5" }, at: "while (" },
    { what: "do ... while", from: ROLL_END, to: ROLL_END + "    let i = 1;\n    do {\n        random(1, 6);\n    } while (i > 0);\n", type: "loop", values: { i: "1" }, at: "while (" },
    { what: "for with no question", from: ROLL_END, to: ROLL_END + "    for (;;) { }\n", type: "loop", values: {}, at: "for (" },
    { what: "for that goes the wrong way", from: ROLL_END, to: ROLL_END + "    for (let i = 1; i > 0; i++) { } // while (1)\n", type: "loop", at: "for (" },
];

// The scripts of the window declare names, they export nothing
function uiScripts(files, names) {
    const text = files.map(file => fs.readFileSync(path.join(__dirname, "../ui", file), "utf8")).join("\n");
    return new Function(text + "\nreturn { " + names.join(", ") + " };")();
}

// *** THE CASES
function changed(code, { from, to, what }) {
    const result = code.replace(from, typeof to === "string" ? () => to : to);
    if (result === code) throw new Error("The mistake changes nothing: " + what);
    return result;
}

function lineOf(code, text) {
    return code.slice(0, code.lastIndexOf(text)).split("\n").length;
}

// A learner goes from step to step: the opening comes into the code, then the solution, then the learner's own change
function learnerCases(learner, { steps }) {
    const inTurkish = steps.map(step => ({ key: step.key, opening: step.opening.tr, solution: step.solution.tr }));
    const cases = [];
    let code = "";
    inTurkish.forEach(({ key, opening, solution }, stepIndex) => {
        const name = "learner · " + learner.what + " · " + key;
        const opened = stepIndex ? CodeMerge.merge(inTurkish[stepIndex - 1].solution, code, opening, { keepMine: true }) : opening;
        cases.push({ name: name + " · as it opens", lesson: learner.lesson, stepIndex, code: opened, expect: "open" });
        code = CodeMerge.merge(opening, opened, solution);
        const change = learner.change[key];
        if (change) {
            const mine = change(code, opening);
            if (mine === code) throw new Error("The change of the learner changes nothing: " + name);
            code = mine;
        }
        cases.push({ name: name + " · solution", lesson: learner.lesson, stepIndex, code, expect: "pass" });
    });
    return cases;
}

// facts: { dice: { steps: [{ key, checkCount, opening: { en, tr }, solution: { en, tr } }] } }
function casesOf(facts) {
    const cases = [];
    for (const [lesson, { steps }] of Object.entries(facts)) {
        for (const language of LANGUAGES) {
            steps.forEach((step, stepIndex) => {
                const name = lesson + " · " + step.key + " · " + language;
                cases.push({ name: name + " · as it opens", lesson, stepIndex, code: step.opening[language], expect: "open" });
                cases.push({ name: name + " · solution", lesson, stepIndex, code: step.solution[language], expect: "pass", count: step.checkCount });
            });
        }
    }
    const fromSolution = ({ lesson, step }) => {
        const stepIndex = facts[lesson].steps.findIndex(({ key }) => key === step);
        return { lesson, stepIndex, solution: facts[lesson].steps[stepIndex].solution.tr, count: facts[lesson].steps[stepIndex].checkCount };
    };
    for (const mistake of MISTAKES) {
        const { solution, ...place } = fromSolution(mistake);
        cases.push({ ...place, name: mistake.lesson + " · " + mistake.step + " · " + mistake.what, code: changed(solution, mistake), expect: "fails", fails: mistake.fails, now: mistake.now });
    }
    for (const way of OTHER_WAYS) {
        const { solution, ...place } = fromSolution(way);
        cases.push({ ...place, name: way.lesson + " · " + way.step + " · " + way.what, code: changed(solution, way), expect: "pass" });
    }
    for (const learner of LEARNERS) cases.push(...learnerCases(learner, facts[learner.lesson]));
    for (const stop of STOPS) {
        const { solution, ...place } = fromSolution({ lesson: "dice", step: "turn" });
        const code = changed(solution, stop);
        cases.push({ ...place, name: "stop · " + stop.what, code, expect: "stop", stop: { ...stop, line: lineOf(code, stop.at) } });
    }
    return cases;
}

// *** THE ANSWERS: "" when the case went as it should
const NO_ANSWER = "no answer";

function faultOf(testCase, messages) {
    const broken = messages.find(message => message.ozdenLearn === "broken");
    if (broken) return "a fault of page-side.js: " + broken.text;
    const checked = messages.find(message => message.ozdenLearn === "checked");
    const stopped = messages.find(message => ["error", "loop"].includes(message.ozdenLearn));
    if (testCase.expect === "stop") return stopFault(testCase.stop, stopped);
    if (stopped) return "it stopped: " + JSON.stringify(stopped);
    if (!checked) return NO_ANSWER;
    const failed = checked.results.flatMap((result, index) => result.isDone ? [] : [index]);
    if (testCase.expect === "open") return failed.length ? "" : "every check passes before anything is written";
    if (testCase.expect === "pass") {
        if (testCase.count && checked.results.length !== testCase.count) return "checks: " + checked.results.length + ", not " + testCase.count;
        return failed.length ? "failed checks: " + JSON.stringify(checked.results) : "";
    }
    if (failed.join() !== testCase.fails.join()) return "failed: [" + failed + "], not [" + testCase.fails + "] " + JSON.stringify(checked.results);
    const { now } = checked.results[failed[0]];
    return testCase.now === undefined || now === testCase.now ? "" : "now: " + now + ", not " + testCase.now;
}

function stopFault(stop, stopped) {
    if (!stopped) return "it was not stopped";
    if (stopped.ozdenLearn !== stop.type) return "type: " + JSON.stringify(stopped);
    if (stopped.line !== stop.line) return "line: " + stopped.line + ", not " + stop.line;
    if (stop.text && !stopped.text.includes(stop.text)) return "text: " + stopped.text;
    if (stop.values && JSON.stringify(stopped.values) !== JSON.stringify(stop.values)) return "values: " + JSON.stringify(stopped.values);
    return "";
}

// *** IN THE WINDOW
const HOST_HTML = '<!DOCTYPE html><meta charset="UTF-8"><script src="learner-page.js"><\/script><script src="lessons/dice/lesson.js"><\/script><body></body>';

function readFacts() {
    const languages = { en: (english, turkish) => english, tr: (english, turkish) => turkish };
    const inBoth = make => Object.fromEntries(Object.entries(languages).map(([name, say]) => [name, make(say)]));
    return Object.fromEntries(Object.values(OzdenLessons).map(lesson => [lesson.key, {
        steps: lesson.steps.map(step => ({ key: step.key, checkCount: step.checks.length, opening: inBoth(step.opening), solution: inBoth(step.solution) })),
    }]));
}

// Every text of a lesson stands in both languages
function findMissingTexts() {
    const missing = [];
    const walk = (value, where) => {
        if (!value || typeof value !== "object") return;
        if ("en" in value || "tr" in value) {
            if (!value.en || !value.tr) missing.push(where);
            return;
        }
        Object.entries(value).forEach(([key, inner]) => walk(inner, where + "." + key));
    };
    Object.values(OzdenLessons).forEach(lesson => walk(lesson, lesson.key));
    return missing;
}

function runCase({ lesson, stepIndex, code }, longest) {
    return new Promise(resolve => {
        const messages = [];
        const end = () => {
            clearTimeout(timer);
            opened.close();
            resolve(messages);
        };
        const timer = setTimeout(end, longest);
        const opened = LearnerPage.open({
            lessonKey: lesson, stepIndex, code, basicFiles: { script: "basic/basic.min.js", style: "basic/basic.min.css" },
            onMessage(message) {
                messages.push(message);
                if (["checked", "broken"].includes(message.ozdenLearn)) end();
            },
        });
    });
}

async function main() {
    const began = Date.now();
    const server = await chrome.startServer({ pages: { [HOST]: HOST_HTML } });
    const browser = await chrome.launchChrome();
    const run = chrome.startRun("lesson-check");
    const faults = [];
    try {
        const page = await browser.newPage();
        await chrome.guardPage(page);
        await page.goto("http://127.0.0.1:" + server.address().port + HOST, { waitUntil: "load" });
        for (const where of await page.evaluate(findMissingTexts)) faults.push("a text is missing in one language: " + where);

        const cases = casesOf(await page.evaluate(readFacts));
        let silentCount = 0;
        const runAll = async (waiting, together) => {
            const work = async () => {
                while (waiting.length && silentCount < MOST_SILENT) {
                    const testCase = waiting.shift();
                    const fault = faultOf(testCase, await page.evaluate(runCase, testCase, LONGEST_CASE));
                    if (fault) faults.push(testCase.name + ": " + fault);
                    if (fault === NO_ANSWER) silentCount++;
                }
            };
            await Promise.all(Array.from({ length: together }, work));
        };
        // WHY the ones that are stopped alone, after the others: a loop holds the thread for a second, and the time of a
        // case beside it would run out
        await runAll(cases.filter(testCase => testCase.expect !== "stop"), TOGETHER);
        await runAll(cases.filter(testCase => testCase.expect === "stop"), 1);
        if (silentCount >= MOST_SILENT) faults.push("the check ended early: " + silentCount + " cases gave no answer");
        faults.forEach(fault => console.log("FAIL  " + fault));
        console.log("LESSON CHECK: " + (faults.length ? faults.length + " FAILED" : "ALL PASS") + " (" + cases.length + " cases, " + Math.round((Date.now() - began) / 1000) + " s)");
    } finally {
        run.end();
        await browser.close();
        server.close();
    }
    process.exitCode = faults.length ? 1 : 0;
}

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
