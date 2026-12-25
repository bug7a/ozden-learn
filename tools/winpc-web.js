#!/usr/bin/env node
// Bismillah
// winpc-web.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

// Runs the checks that need a browser on winpc (the Windows computer of the author, `ssh winpc`), not on this computer: it
// sends the window, the checks and the two tools of OzdenUI they use, runs them side by side and brings the pictures back.
//
//     node tools/winpc-web.js                        the lessons, the whole window (1140 x 642 and 1000 x 560) and
//                                                    what only the version in a browser has, in Chrome and in Firefox
//     node tools/winpc-web.js lesson [arguments]     only checks/lesson-check.js (Ex: --only hello, --only snake --repeat 20)
//     node tools/winpc-web.js window [arguments]     only checks/window-check.js; --pictures: they come to _screenshots/
//     node tools/winpc-web.js web [arguments]        only checks/web-check.js (Ex: --browser firefox); the copy for the web:
//                                                    --page /_dist/webpage-ozden-learn/app/index.html
//     node tools/winpc-web.js shot [arguments]       a picture: test/screenshot.js of OzdenUI with these arguments, the page
//                                                    is the window; --kept '{...}': what the app has kept (progress.js)
//     node tools/winpc-web.js draft <name> [arguments]   pictures of a draft of the window, _designs/<name>.htm of OzdenUI:
//                                                    draft ozden-learn "?state=typing&look=minimal" (more than one address) --cut
//     node tools/winpc-web.js rings [screens]        test/focus-rings.js of OzdenUI on the screens of the window (SCREENS
//                                                    below): a click leaves no ring, the Tab key shows where it is
//     node tools/winpc-web.js site [arguments]       pictures of the website (../webpage-ozden-learn, not in this repository) and its app:
//                                                    site "?lang=en" "?lang=tr&theme=dark" --width 390 --cut; "app/demo.html?scene=own";
//                                                    "https://bug7a.github.io/ozden-learn/?lang=tr": the published one
//     node tools/winpc-web.js site-copy [arguments]  the same of the copy for the web (_dist/webpage-ozden-learn, made by
//                                                    tools/make-site.sh of the website)
//     node tools/winpc-web.js site-rings [address]   test/focus-rings.js on the website, a click and the Tab key
//     node tools/winpc-web.js kit [arguments]        test/run-tests.js of OzdenUI there (Ex: kit behavior --only code-editor)
// The exit code is 0 only when every part passed.
//
// Firefox is a copy of its folder in claude/firefox of winpc. WHY not the one that is installed: a start of it, also a headless
// one, installs an update that waits, under the windows the person has open.

"use strict";

const { execFileSync, spawnSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

const PROJECT = path.join(__dirname, "..");
const OZDENUI = path.join(PROJECT, "../..");
const PLACE = "__projects/ozden-learn/";
const PAGE = PLACE + "ui/index.html";
const SITE = "__projects/webpage-ozden-learn/";
const SITE_COPY = "_dist/webpage-ozden-learn/";
// WHY a folder for each kind: a picture can be taken while the lessons are checked; the same kind twice at once can not run
const REMOTE = "claude/ozden-learn-web" + (process.argv[2] ? "-" + process.argv[2] : "");
const PICTURES = "_screenshots/winpc" + (process.argv[2] ? "-" + process.argv[2] : "");
const KIT_FOLDERS = ["basic", "comp", "test", "index", "02-comp-examples", "context", "index.htm", "_api-summary.js", "__handbook", "_starter"];
// The screens of the window for "rings", opened with these lines
const OPEN_LESSON = "Progress.set({ theme: 'minimal', hasStarted: true, openProject: 'dice' }); Progress.setProject('dice', { step: 1, done: 1, hints: 0, code: OzdenLessons.dice.steps[1].solution(inLanguage) }); app.isLessonOpen = true; draw();";
const OPEN_OWN = "Progress.set({ theme: 'minimal', hasStarted: true }); const id = Progress.addOwn({ name: 'Dice', code: OzdenLessons.dice.steps.at(-1).solution(inLanguage) }); openProject(Progress.ownKey(id));";
const OPEN_PIECE = " [...app.root.ownProject.piecesColumn.place.elem.querySelectorAll('[role=button]')].find(elem => elem.innerText.trim().startsWith('Picture')).click();";
const OPEN_ABOUT = " About.open();";
const SCREENS = {
    first: "Progress.set({ theme: 'minimal' }); draw();",
    lesson: OPEN_LESSON,
    "lesson-dark": OPEN_LESSON.replace("'minimal'", "'minimalDark'"),
    about: OPEN_LESSON + OPEN_ABOUT,
    "about-dark": OPEN_LESSON.replace("'minimal'", "'minimalDark'") + OPEN_ABOUT,
    projects: OPEN_LESSON + " closeLesson();",
    own: OPEN_OWN,
    "own-dark": OPEN_OWN.replace("'minimal'", "'minimalDark'"),
    "own-piece": OPEN_OWN + OPEN_PIECE,
    "own-list": OPEN_OWN + " closeLesson();",
    "own-new": OPEN_OWN + " openNewProject();",
};
// Two stops of the Tab key with no ring that are right: the code (its caret shows) and a text that scrolls (Chrome stops at it)
const KNOWN_STOPS = "only the caret|the browser stops at it";
const DRAFT_PICTURES = "01-basic-js-by-example/_first-coding-projects/images";
const SCREEN_WAIT = 2600;       // ms: the page of the learner has run and its checks have answered
// The warnings of the SSH server of winpc about its key exchange, on every call
const NOISE = /post-quantum|store now, decrypt later|openssh\.com\/pq|may need to be upgraded/;

function partsOf([kind, ...rest]) {
    // WHY in parts: all the lessons, or many repeats, take longer than one part may
    if (kind === "lesson" && (rest.includes("--repeat") || !rest.includes("--only"))) return ["1/5", "2/5", "3/5", "4/5", "5/5"].map(part => ({ name: "lesson " + part, args: [PLACE + "checks/lesson-check.js", "--part", part, ...rest] }));
    if (kind === "lesson") return [{ name: "lesson", args: [PLACE + "checks/lesson-check.js", ...rest] }];
    if (kind === "window") {
        const args = rest.flatMap(option => option === "--pictures" ? [option, "_screenshots"] : [option]);
        return [{ name: "window", args: [PLACE + "checks/window-check.js", ...args] }];
    }
    if (kind === "web") return [{ name: "web", args: [PLACE + "checks/web-check.js", ...rest], site: rest.some(option => option.includes(SITE_COPY)) ? SITE_COPY : "" }];
    if (kind === "shot") {
        const at = rest.indexOf("--kept");
        const kept = at < 0 ? [] : rest.splice(at, 2);
        const keeps = kept.length ? ["--init", "try { localStorage.setItem('ozden-learn', " + JSON.stringify(kept[1]) + ") } catch (error) {}"] : [];
        return [{ name: "shot", args: ["test/screenshot.js", PAGE, ...keeps, ...rest] }];
    }
    if (kind === "draft") {
        const [name, ...options] = rest;
        const draft = "_designs/" + name + ".htm";
        const asked = options.filter(option => option.startsWith("?"));
        const others = options.filter(option => !option.startsWith("?"));
        return [{ name: "draft", args: ["test/screenshot.js", ...(asked.length ? asked : [""]).map(address => draft + address), ...others], files: [draft, DRAFT_PICTURES] }];
    }
    if (kind === "site" || kind === "site-copy") {
        const folder = kind === "site" ? SITE : SITE_COPY;
        const isPublished = option => option.startsWith("https://");
        const isPage = option => option.startsWith("?") || option.startsWith("app/") || isPublished(option);
        const placeOf = address => folder + (address.startsWith("?") ? "index.html" : "") + address;
        const pages = rest.filter(isPage).map(address => isPublished(address) ? address : placeOf(address));
        return [{ name: "site", args: ["test/screenshot.js", ...(pages.length ? pages : [folder + "index.html"]), ...rest.filter(option => !isPage(option))], site: folder }];
    }
    if (kind === "site-rings") {
        const page = SITE + "index.html" + (rest[0] || "?lang=en");
        return [
            { name: "a click", args: ["test/focus-rings.js", page], site: SITE },
            { name: "the Tab key", args: ["test/focus-rings.js", "--keyboard", page], site: SITE },
        ];
    }
    if (kind === "rings") {
        const names = rest.length ? rest : Object.keys(SCREENS);
        const run = name => ["--run", SCREENS[name] + " await new Promise(done => setTimeout(done, " + SCREEN_WAIT + "));"];
        // WHY a Chrome for each screen: two tabs of one Chrome wait for each other for ever, each has a page of a learner in it
        return names.flatMap(name => [
            { name: name + ", a click", args: ["test/focus-rings.js", PAGE, ...run(name)], needsBasic: true },
            { name: name + ", the Tab key", args: ["test/focus-rings.js", "--keyboard", PAGE, ...run(name)], needsBasic: true, known: KNOWN_STOPS },
        ]);
    }
    if (kind === "kit") return [{ name: "kit", args: ["test/run-tests.js", ...rest], needsKit: true }];
    if (kind) throw new Error("unknown part: " + kind + " (see the top of tools/winpc-web.js)");
    return [
        ...["1/3", "2/3", "3/3"].map(part => ({ name: "lesson " + part, args: [PLACE + "checks/lesson-check.js", "--part", part] })),
        ...["lessons", "own"].flatMap(group => ["1140x642", "1000x560"].map(size => ({ name: "window " + group + " " + size, args: [PLACE + "checks/window-check.js", "--group", group, "--size", size] }))),
        ...["lessons", "own"].map(group => ({ name: "window " + group + " in Firefox", args: [PLACE + "checks/window-check.js", "--group", group, "--browser", "firefox"] })),
        ...["chrome", "firefox"].map(browser => ({ name: "web in " + browser, args: [PLACE + "checks/web-check.js", "--browser", browser] })),
    ];
}

// Runs on winpc: the parts side by side, what each one printed after the other. WHY a file: the quotes of the arguments break
// on their way through ssh and PowerShell
function runThere() {
    const { spawn, spawnSync } = require("child_process");
    const SIDE_BY_SIDE = 5;
    const LONGEST_PART = 90000;    // ms: a part that hangs is ended with its Chrome, and what it has printed is shown
    const parts = JSON.parse(require("fs").readFileSync("parts.json", "utf8"));
    // A part whose faults are all known ones has passed
    const codeOf = (code, text, known) => {
        const faults = text.split("\n").filter(line => /^ +(NONE|WEAK|CUT) /.test(line));
        return code === 1 && known && faults.length && faults.every(line => new RegExp(known).test(line)) ? 0 : code;
    };
    const run = ({ name, args, known }) => new Promise(done => {
        const program = spawn(process.execPath, args);
        let text = "";
        program.stdout.on("data", data => text += data);
        program.stderr.on("data", data => text += data);
        const timer = setTimeout(() => {
            text += "\nNO END in " + LONGEST_PART / 1000 + " s";
            spawnSync("taskkill", ["/T", "/F", "/PID", String(program.pid)]);
        }, LONGEST_PART);
        program.on("close", code => {
            clearTimeout(timer);
            done({ name, code: codeOf(code, text, known), text });
        });
    });
    const answers = [];
    const waiting = [...parts.entries()];
    const work = async () => {
        while (waiting.length) {
            const [index, part] = waiting.shift();
            answers[index] = await run(part);
        }
    };
    Promise.all(Array.from({ length: SIDE_BY_SIDE }, work)).then(() => {
        for (const { name, code, text } of answers) console.log(text.trimEnd().split("\n").map(line => name + ": " + line).join("\n") + (code ? "\n" + name + ": exit code " + code : ""));
        process.exitCode = answers.some(({ code }) => code) ? 1 : 0;
    });
}

// WHY: one connection for all the calls, kept for the next run too: each new one takes a second or two.
// ServerAlive: without it a connection that is lost on the way is waited for without an end; so the run fails after 30 s
const CONNECTION = ["BatchMode=yes", "ConnectTimeout=10", "ServerAliveInterval=10", "ServerAliveCountMax=3", "ControlMaster=auto", "ControlPath=~/.ssh/ozden-learn-%C", "ControlPersist=120"].flatMap(option => ["-o", option]);

function remote(command) {
    const { status, stdout, stderr } = spawnSync("ssh", [...CONNECTION, "winpc", "[Console]::OutputEncoding = [Text.Encoding]::UTF8; " + command], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(stdout.replace(/\r/g, ""));
    const errors = stderr.split("\n").filter(line => line.trim() && !NOISE.test(line));
    if (errors.length) console.error(errors.join("\n"));
    return status;
}

// What git knows or would take, as it is now
function filesIn(root, folders) {
    return execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard", "--", ...folders], { cwd: root, encoding: "utf8", maxBuffer: 16 * 1024 * 1024 })
        .split("\0").filter(file => file && fs.existsSync(path.join(root, file)));
}

// Every file of a folder that is not in git
function allFilesIn(root, folder) {
    return fs.readdirSync(path.join(root, folder), { recursive: true }).map(name => path.join(folder, name))
        .filter(file => !path.basename(file).startsWith(".") && fs.statSync(path.join(root, file)).isFile());
}

function main() {
    const parts = partsOf(process.argv.slice(2));
    const work = fs.mkdtempSync(path.join(os.tmpdir(), "ozden-learn-web-"));
    try {
        const files = parts.some(({ needsKit }) => needsKit) ? filesIn(OZDENUI, KIT_FOLDERS) : filesIn(PROJECT, ["ui", "checks"]).map(file => PLACE + file);
        for (const { files: ofPart } of parts) if (ofPart) files.push(...filesIn(OZDENUI, ["basic", ...ofPart]));
        const { site } = parts.find(part => part.site) || {};
        if (site) files.push(...allFilesIn(OZDENUI, site), ...filesIn(OZDENUI, ["basic", "comp"]));
        // The page on which focus-rings.js checks itself
        if (parts.some(({ needsBasic }) => needsBasic)) files.push(...filesIn(OZDENUI, ["basic"]));
        fs.writeFileSync(path.join(work, "parts.json"), JSON.stringify(parts));
        fs.writeFileSync(path.join(work, "run.js"), "(" + runThere + ")();\n");
        fs.writeFileSync(path.join(work, "files"), [...new Set([...files, "test/_chrome.js", "test/screenshot.js", "test/focus-rings.js", "test/_keyboard-rings.js"])].join("\n") + "\n");
        execFileSync("tar", ["-czf", path.join(work, "web.tgz"), "-T", path.join(work, "files")], { cwd: OZDENUI, env: { ...process.env, COPYFILE_DISABLE: "1" } });
        remote("New-Item -ItemType Directory -Force -Path \"$HOME\\" + REMOTE.replace("/", "\\") + "\" | Out-Null");
        execFileSync("scp", ["-q", ...CONNECTION, ...["web.tgz", "parts.json", "run.js"].map(name => path.join(work, name)), "winpc:" + REMOTE + "/"], { stdio: ["ignore", "inherit", "ignore"] });
        // WHY the folders go first: a file deleted here must not stay there, nor a picture of an older run
        const status = remote("Set-Location \"$HOME\\" + REMOTE.replace("/", "\\") + "\"; foreach ($folder in '__projects', '_dist', '_designs', '01-basic-js-by-example', 'test', 'basic', 'comp', 'index', 'context', '02-comp-examples', '__handbook', '_starter', '_screenshots') { if (Test-Path $folder) { cmd /c rmdir /s /q $folder } }; " +
            "New-Item -ItemType Directory _screenshots | Out-Null; tar -xzf web.tgz; $env:NODE_PATH = \"$HOME\\claude\\js-components\\__video\\node_modules\"; " +
            "$env:CHROME_PATH = \"$env:ProgramFiles\\Google\\Chrome\\Application\\chrome.exe\"; $env:FIREFOX_PATH = \"$HOME\\claude\\firefox\\firefox.exe\"; node run.js; $code = $LASTEXITCODE; " +
            "if (Get-ChildItem _screenshots) { tar -czf pictures.tgz -C _screenshots . } elseif (Test-Path pictures.tgz) { Remove-Item pictures.tgz }; exit $code");
        const hasPictures = spawnSync("scp", ["-q", ...CONNECTION, "winpc:" + REMOTE + "/pictures.tgz", work + "/"], { stdio: "ignore" }).status === 0;
        if (hasPictures) {
            const folder = path.join(PROJECT, PICTURES);
            fs.rmSync(folder, { recursive: true, force: true });
            fs.mkdirSync(folder, { recursive: true });
            execFileSync("tar", ["-xzf", path.join(work, "pictures.tgz"), "-C", folder]);
            console.log("pictures: " + fs.readdirSync(folder).map(name => PICTURES + "/" + name).join(" "));
        }
        console.log("WINPC WEB: " + (status ? "FAILED" : "ALL PASS"));
        process.exitCode = status ? 1 : 0;
    } finally {
        fs.rmSync(work, { recursive: true, force: true });
    }
}

main();
