// Bismillah
// lesson-check.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

// Runs every step of every lesson in the real frame of the learner, in headless Chrome:
//   - what a step opens with must run, not pass and not say "now undefined"; its solution must pass, in both languages;
//   - a learner whose code differs from the lesson (checks/lessons/) goes through every step: the lines of the lesson come into
//     that code, the opening runs and the solution passes; so does one who solved a step in another right way, one with names
//     and things of their own, one who takes the comments out;
//   - the usual mistakes must be seen, with what the page shows now; an object that stands outside of the page is not there;
//   - a mistake in the code is reported with its line, a loop that never ends is stopped and the window stays alive;
//   - every example of the handbook runs.
//
//     node checks/lesson-check.js            ends with LESSON CHECK: ALL PASS, or exit code 1
//     --part 1/3                             every third case, from the first one: three runs side by side do all of them
//     --green                                says which checks pass before anything is written: right for what the step
//                                            before has made ("12 + 3 is 15"), wrong for a check that looks at nothing yet
//     --only hello,table                     only these lessons (the examples of the handbook and the stops: not)
//     --repeat 20                            every case so many times: for a lesson with random numbers, whose checks must
//                                            not fail a right code once in a while
//
// It needs the repository of OzdenUI around it (../../test/_chrome.js).

"use strict";

const path = require("path");
const fs = require("fs");
const chrome = require(path.join(__dirname, "../../../test/_chrome.js"));
const { CodeMerge, CodeTokens } = uiScripts(["code-tokens.js", "code-merge.js"], ["CodeMerge", "CodeTokens"]);

const UI = "/__projects/ozden-learn/ui/";
const HOST = UI + "__lesson-check__.htm";
const TOGETHER = 8;                 // frames open at once
const LONGEST_CASE = 8000;          // ms: a case takes about 0.2 s, one that is stopped 1 s, a snake that is looked at again 2 s
const MOST_SILENT = 6;              // so many cases with no answer: the frame itself is broken, the rest would only wait
const LANGUAGES = ["en", "tr"];

// *** WHAT LEARNERS WRITE: checks/lessons/<key>.js of every lesson, { mistakes, otherWays, learners }
//   mistakes: [{ step, what, from, to, fails, now }], from the solution of a step. fails: the checks that must not pass
//             (their order), now: what the first of them says
//   otherWays: [{ step, what, from, to, isAlone }]: another way of writing that works is right too, and the steps after it can
//             be finished with it. isAlone: a later step does not fit into it, the window shows the code of the lesson then
//   learners: [{ what, change: { <step>: (code, opening) => code } }]: how a learner writes the same page in another way;
//             what is written stays until the end
const trialsOf = lesson => require(path.join(__dirname, "lessons", lesson + ".js"));

// *** WHAT ANY LEARNER MAY DO TO ANY CODE: their habits, in every step of every lesson
const HABITS = [
    { what: "every name is their own, and things of their own", change: code => withOwnThings(withOwnNames(code)) },
    { what: "no comments", change: code => code.split("\n").filter(line => line.trim() && !line.trim().startsWith("//")).join("\n") },
    { what: "a title and a box of their own over the others", change: withOwnTitle },
    { what: "arrow functions", change: code => code.replace(/^const (\w+) = function (\(.*?\)) \{/gm, "const $1 = $2 => {") },
];
const OWN_END = "Benim";
const OWN_THING = "ownThing";

function withOwnNames(code) {
    const tokens = CodeTokens.of(code);
    const before = index => CodeTokens.textBefore(tokens, index);
    const isDeclared = ({ text }, index) => ["let", "const"].includes(before(index)) && !["start", "loop"].includes(text) && !text.startsWith(OWN_THING) && !text.endsWith(OWN_END);
    const names = new Set(tokens.filter((token, index) => CodeTokens.isName(token) && isDeclared(token, index)).map(({ text }) => text));
    const isKey = index => tokens[CodeTokens.nextIndex(tokens, index)]?.text === ":" && ["{", ","].includes(before(index));
    return tokens.map(({ text }, index) => names.has(text) && before(index) !== "." && !isKey(index) ? text + OWN_END : text).join("");
}

// The first things of the page, before the ones of the lesson
function withOwnTitle(code) {
    const TITLE = '    Label({ left: 20, top: 300, text: "Benim sayfam" });\n    Box({ left: 500, top: 330, width: 40, height: 40, color: "red" });\n';
    return code.includes(TITLE) ? code : code.replace(/^const start = .*\n/m, line => line + TITLE);
}

// One more in each step: a name over start() and a function at the end
function withOwnThings(code) {
    const name = OWN_THING + code.split(OWN_THING).length;
    return code.replace(/^const start\b/m, "let " + name + " = 5;\n\nconst start").trimEnd() + "\n\n// " + name + "\nconst " + name + "Twice = function () {\n    return " + name + " * 2;\n};\n";
}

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
// isMade: the change is made by HABITS, it may find nothing to change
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
            if (mine === code && !learner.isMade) throw new Error("The change of the learner changes nothing: " + name);
            code = mine;
        }
        cases.push({ name: name + " · solution", lesson: learner.lesson, stepIndex, code, expect: "pass" });
    });
    return cases;
}

// The solutions of the steps after another right way, and of every step for a learner with a habit
const solutionsOf = (learner, facts) => learnerCases(learner, facts).filter(({ expect }) => expect === "pass");

function carriedCases(way, facts) {
    const learner = { lesson: way.lesson, what: way.lesson + " · " + way.step + " · " + way.what, change: { [way.step]: code => changed(code, way) } };
    return solutionsOf(learner, facts).slice(facts.steps.findIndex(({ key }) => key === way.step) + 1);
}

function habitCases({ what, change }, lesson, facts) {
    return solutionsOf({ lesson, what: lesson + " · " + what, isMade: true, change: Object.fromEntries(facts.steps.map(({ key }) => [key, change])) }, facts);
}

// A new object without its left, or far to the right: nobody can see it, so the step must not pass. (The ones a loop places
// or a press makes: the checks of the lesson look at their places)
function lostCases(lesson, { steps }) {
    const cases = [];
    steps.forEach((step, stepIndex) => {
        const lines = step.solution.tr.split("\n");
        for (const at of CodeMerge.newLines(step.opening.tr, step.solution.tr)) {
            if (!/^        left: \d+,$/.test(lines[at])) continue;
            const name = lesson + " · " + step.key + " · line " + (at + 1);
            const withLeft = left => lines.flatMap((line, i) => i === at ? left : [line]).join("\n");
            cases.push({ name: name + " · no left", lesson, stepIndex, code: withLeft([]), expect: "lost" });
            cases.push({ name: name + " · left is 5000", lesson, stepIndex, code: withLeft(["        left: 5000,"]), expect: "lost" });
        }
    });
    return cases;
}

// *** WITHOUT A PAGE: the code alone
const NOTE = "    // benim notum";
const PLACE = /(?:write it here|buraya yaz)$/i;
const KNOWN_PLACE = /: (?:write it here|buraya yaz)$/;     // WRITE_HERE of code-merge.js: the caret goes there
const TASK = /(?:write it here|buraya yaz|değiştir)$|: change /i;

function codeFaults(facts) {
    const asked = Object.entries(facts.lessons).filter(([lesson]) => !only.length || only.includes(lesson));
    return LANGUAGES.flatMap(language => asked.flatMap(([lesson, { steps }]) => steps.flatMap((step, stepIndex) => {
        const name = lesson + " · " + step.key + " · " + language + " · ";
        const opening = step.opening[language];
        const unknown = opening.split("\n").filter(line => PLACE.test(line) && !KNOWN_PLACE.test(line));
        const left = stepIndex ? leftNotes(steps[stepIndex - 1].solution[language], opening) : [];
        const asking = CodeMerge.withoutTasks(opening, opening).split("\n").filter(line => /^\s*\/\//.test(line) && TASK.test(line));
        return [...asking.map(line => name + "this comment still asks for work in the next step: " + line.trim()),
            ...unknown.map(line => name + "the caret does not find this place: " + line.trim()), ...left.map(line => name + "a note does not stay over its line: " + line)];
    })));
}

// A note of the learner over any line of a step stands over the same line in the next step, when that line is still there
function leftNotes(solution, opening) {
    const [lines, nextLines] = [solution, opening].map(code => code.split("\n").map(line => line.trim()));
    const isOneIn = (list, line) => list.filter(other => other === line).length === 1;
    return lines.filter((line, index) => {
        if (!/\w/.test(line) || line.startsWith("//") || !isOneIn(lines, line) || !isOneIn(nextLines, line)) return false;
        const withNote = solution.split("\n").toSpliced(index, 0, NOTE).join("\n");
        const merged = CodeMerge.merge(solution, withNote, opening, { keepMine: true }).split("\n");
        return merged[merged.indexOf(NOTE) + 1].trim() !== line;
    });
}

// facts: { lessons: { dice: { steps: [{ key, checkCount, opening: { en, tr }, solution: { en, tr } }] } }, examples: [{ word, code }] }
function casesOf(facts) {
    const cases = [];
    const isAsked = lesson => !only.length || only.includes(lesson);
    for (const [lesson, { steps }] of Object.entries(facts.lessons)) {
        if (!isAsked(lesson)) continue;
        for (const language of LANGUAGES) {
            steps.forEach((step, stepIndex) => {
                const name = lesson + " · " + step.key + " · " + language;
                cases.push({ name: name + " · as it opens", lesson, stepIndex, code: step.opening[language], expect: "open" });
                cases.push({ name: name + " · solution", lesson, stepIndex, code: step.solution[language], expect: "pass", count: step.checkCount });
            });
        }
    }
    const trials = kind => PROJECTS.filter(isAsked).flatMap(lesson => trialsOf(lesson)[kind].map(trial => ({ lesson, ...trial })));
    const fromSolution = ({ lesson, step }) => {
        const stepIndex = facts.lessons[lesson].steps.findIndex(({ key }) => key === step);
        return { lesson, stepIndex, solution: facts.lessons[lesson].steps[stepIndex].solution.tr, count: facts.lessons[lesson].steps[stepIndex].checkCount };
    };
    for (const mistake of trials("mistakes")) {
        const { solution, ...place } = fromSolution(mistake);
        cases.push({ ...place, name: mistake.lesson + " · " + mistake.step + " · " + mistake.what, code: changed(solution, mistake), expect: "fails", fails: mistake.fails, now: mistake.now });
    }
    for (const way of trials("otherWays")) {
        const { solution, ...place } = fromSolution(way);
        cases.push({ ...place, name: way.lesson + " · " + way.step + " · " + way.what, code: changed(solution, way), expect: "pass" });
    }
    for (const learner of trials("learners")) cases.push(...learnerCases(learner, facts.lessons[learner.lesson]));
    for (const way of trials("otherWays")) if (!way.isAlone) cases.push(...carriedCases(way, facts.lessons[way.lesson]));
    for (const lesson of PROJECTS.filter(isAsked)) HABITS.forEach(habit => cases.push(...habitCases(habit, lesson, facts.lessons[lesson])));
    for (const lesson of PROJECTS.filter(isAsked)) cases.push(...lostCases(lesson, facts.lessons[lesson]));
    if (only.length) return cases;
    for (const { word, code } of facts.examples) cases.push({ name: "handbook · " + word, lesson: "dice", folder: "handbook", stepIndex: NO_STEP, code, expect: "run" });
    for (const stop of STOPS) {
        const { solution, ...place } = fromSolution({ lesson: "dice", step: "turn" });
        const code = changed(solution, stop);
        cases.push({ ...place, name: "stop · " + stop.what, code, expect: "stop", stop: { ...stop, line: lineOf(code, stop.at) } });
    }
    return cases;
}

// *** THE ANSWERS: "" when the case went as it should
const NO_ANSWER = "no answer";
const BLANK = /undefined|null|\[object|^[\s,·–-]+$/;
const saidNow = now => now?.en ?? now ?? "";     // a value of the page, or a text of the lesson in two languages
const NO_STEP = 1000;               // a step that is not there: the page runs, nothing is checked

function faultOf(testCase, messages) {
    const broken = messages.find(message => message.ozdenLearn === "broken");
    if (broken) return "a fault of page-side.js: " + broken.text;
    const checked = messages.find(message => message.ozdenLearn === "checked");
    const stopped = messages.find(message => ["error", "loop"].includes(message.ozdenLearn));
    if (testCase.expect === "stop") return stopFault(testCase.stop, stopped);
    if (stopped) return "it stopped: " + JSON.stringify(stopped);
    if (!checked) return NO_ANSWER;
    if (testCase.expect === "run") return "";
    const failed = checked.results.flatMap((result, index) => result.isDone ? [] : [index]);
    if (testCase.expect === "open") {
        // WHY only here: later the page itself may say "undefined", by the mistake of the learner
        const blank = checked.results.find(({ isDone, now }) => !isDone && BLANK.test(saidNow(now)));
        if (blank) return "says nothing to a learner: now " + saidNow(blank.now);
        return failed.length ? "" : "every check passes before anything is written";
    }
    if (testCase.expect === "pass") {
        if (testCase.count && checked.results.length !== testCase.count) return "checks: " + checked.results.length + ", not " + testCase.count;
        return failed.length ? "failed checks: " + JSON.stringify(checked.results) : "";
    }
    if (testCase.expect === "lost") {
        const isTold = checked.results.some(({ isDone, now }) => !isDone && saidNow(now) !== "");
        return isTold ? "" : (failed.length ? "it does not say why" : "a thing nobody can see passes") + ": " + JSON.stringify(checked.results);
    }
    if (failed.join() !== testCase.fails.join()) return "failed: [" + failed + "], not [" + testCase.fails + "] " + JSON.stringify(checked.results);
    const now = saidNow(checked.results[failed[0]].now);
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

function sayGreen({ name, lesson, stepIndex }, messages, facts) {
    if (!name.endsWith("tr · as it opens")) return;
    const { results } = messages.find(message => message.ozdenLearn === "checked");
    results.forEach((result, index) => { if (result.isDone) console.log("green  " + name + ": " + facts.lessons[lesson].steps[stepIndex].checkTexts[index]); });
}

// *** IN THE WINDOW
const { PROJECTS } = uiScripts(["lessons/projects.js"], ["PROJECTS"]);
const only = process.argv.includes("--only") ? process.argv[process.argv.indexOf("--only") + 1].split(",") : [];
const repeat = process.argv.includes("--repeat") ? Number(process.argv[process.argv.indexOf("--repeat") + 1]) : 1;
const [part, partCount] = (process.argv.includes("--part") ? process.argv[process.argv.indexOf("--part") + 1] : "1/1").split("/").map(Number);
const LESSONS_FOLDER = path.join(__dirname, "../ui/lessons");
const HOST_FILES = ["learner-page.js", "code-tokens.js", "step-check.js", "book-entries.js", "lessons/lesson-parts.js", ...PROJECTS.map(key => "lessons/" + key + "/lesson.js")];
const HOST_HTML = '<!DOCTYPE html><meta charset="UTF-8">' + HOST_FILES.map(file => '<script src="' + file + '"><\/script>').join("") + "<body></body>";

function readFacts() {
    const languages = { en: (english, turkish) => english, tr: (english, turkish) => turkish };
    const inBoth = make => Object.fromEntries(Object.entries(languages).map(([name, say]) => [name, make(say)]));
    const lessons = Object.fromEntries(Object.values(OzdenLessons).map(lesson => [lesson.key, {
        steps: lesson.steps.map(step => ({ key: step.key, checkCount: step.checks.length, checkTexts: step.checks.map(check => check.text.tr), opening: inBoth(step.opening), solution: inBoth(step.solution) })),
    }]));
    return { lessons, examples: BookEntries.keys().map(word => ({ word, code: BookEntries.pageOf(word) })) };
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

function runCase({ lesson, folder, stepIndex, code }, longest) {
    return new Promise(resolve => {
        const messages = [];
        const end = () => {
            clearTimeout(timer);
            opened.close();
            resolve(messages);
        };
        const timer = setTimeout(end, longest);
        const basicFiles = { script: "basic/basic.min.js", style: "basic/basic.min.css" };
        const opened = StepCheck.open({
            lessonKey: lesson, stepIndex, code,
            openPage: (skips, onMessage) => LearnerPage.open({ lessonKey: lesson, folder, stepIndex, skips, code, basicFiles, onMessage }),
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

        const facts = await page.evaluate(readFacts);
        for (const { word, code } of facts.examples) {
            const pictures = (code.match(/images\/[\w.-]+/g) || []).filter(file => !fs.existsSync(path.join(LESSONS_FOLDER, "handbook", file)));
            if (pictures.length) faults.push("handbook · " + word + ": a picture is missing: " + pictures.join(", "));
        }
        if (part === 1) faults.push(...codeFaults(facts));
        const cases = Array.from({ length: repeat }, () => casesOf(facts)).flat().filter((testCase, index) => index % partCount === part - 1);
        let silentCount = 0;
        const runAll = async (waiting, together) => {
            const work = async () => {
                while (waiting.length && silentCount < MOST_SILENT) {
                    const testCase = waiting.shift();
                    const messages = await page.evaluate(runCase, testCase, LONGEST_CASE);
                    const fault = faultOf(testCase, messages);
                    if (testCase.expect === "open" && !fault && process.argv.includes("--green")) sayGreen(testCase, messages, facts);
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
