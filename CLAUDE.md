<!-- Bismillah
Ozden Learn · v0.1
Started Date: December 2026
Webpage: https://bug7a.github.io/
Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
Licensed under the Apache License, Version 2.0
SPDX-License-Identifier: Apache-2.0
-->

# Ozden Learn development

Read the current stage in [plan.md](plan.md) before working. The window works (0.1.0-dev) with ten lessons; its design is the approved draft
`_designs/ozden-learn.htm` of OzdenUI: a change of the look goes there first. For Buğra's checkout, read `/Users/bugraozden/my-computer/prompt/bugra-rules.md`, OzdenUI's
`CLAUDE.md` and `context/basic-js-code-rules.md` before changes. The dated decisions go to plan.md, in Turkish.

## Files

- `src-tauri/`: `kept.rs` (progress.json), `page.rs` (the scheme `page`: the page of the learner and its rules), `frame.rs` (the window),
  `menu.rs` (macOS), `main.rs` (the commands; the module `check` is the window check). Only `ui/backend.js` may use `window.__TAURI__`: a
  command is a Rust function, its `generate_handler!` entry and a function there, with an answer for the browser.
- `ui/app.js` (which screen is open, the settings), `first-screen.js`, `projects-screen.js`, `lesson-screen.js` (the controller of a lesson: it
  joins the three columns `lesson-column.js`, `code-column.js` and `result-column.js`), `look.js` (`LOOKS`, icons, buttons, `sentence()`),
  `texts.js` (`tx()`, the Turkish of every English text), `progress.js` (what is kept), `measures.js` (the numbers on the page).
- `ui/runner.js`: two pages for each run, the one that is seen and a hidden copy for the checks. `ui/code-merge.js`: the lines of the lesson come
  into the code of the learner. `ui/mistakes.js`: an error of Chrome or WebKit in the words of a beginner. `ui/book-entries.js`: the handbook.
- `ui/basic/` and `ui/comp/` are copies: never edit them. After a change in OzdenUI, at its root:
  `./_make-standalone.sh __projects/ozden-learn/ui --in-place`. A new component first gets its `<script src="../../../comp/name.js">` in index.html.
- `ui/learner-page.js` (`LearnerPage.open()`): the sandboxed frame the learner's code runs in.
- `ui/page-side.js` (`OzdenLearn`, the one global name in that frame): runs the code, reports a mistake with its line, runs the checks.
- `ui/loop-guard.js` (`LoopGuard.guard()`): puts a question into every loop, so one that never ends is stopped.
- `ui/lessons/<key>/lesson.js` (`OzdenLessons.<key>`): the texts, checks, hints and solutions of a lesson; its pictures in `images/`.
  `lessons/projects.js`: the order of the projects. `lessons/lesson-parts.js` (`LessonParts`): what the lessons share (also in the frame).
  `lessons/handbook/images/`: the pictures of the examples of the handbook.
- `checks/`: need the repository of OzdenUI around this folder (`test/_chrome.js`). `checks/lessons/<key>.js`: the trials of a lesson.

## Rules

- The frame of the learner has `sandbox="allow-scripts"` only. Never add `allow-same-origin`, `allow-popups` or `allow-top-navigation`.
- Every script of the frame (basic.js, the ones of the app, the code of the learner) is a blob the frame makes itself (`runScripts`), never
  inline and never an address of the app: WebKit (inline) and Chrome (an address) give such a mistake no line ("Script error.").
- WebKit forgets the undo of the whole page when an iframe closes, and every run closes one: the code column keeps its own (`ownUndo: 1` of
  CodeEditor), and Undo / Redo of the macOS menu are items of the app (`menu.rs`) that ask the window (`runEditMenu`).
- A guarded code keeps its lines: `LoopGuard` never adds or removes one.
- A check looks at the running page (`look`), never at the text of the code or at a name. When it can, it answers `now`: what is seen.
  It is not green before its work is done, except for a thing the step before has made (`lesson --green` lists what is green at the start).
- The checks have a clock of their own (`look.wait(65)`, `look.setTime(10, 30)`): never wait for the real one. Only in the hidden copy.
- A check over random numbers presses enough times that a right code practically never fails (`PRESSES`).
- Every text is `{ en, tr }`. The words are for somebody who has never written code: a new word is explained where it is first used.
- A new lesson brings its usual mistakes, other right ways and learners with names of their own: `checks/lessons/<key>.js`. Its key goes into
  `projects.js`, its `<script>` into index.html, its new words into the handbook.
- A text size on a screen goes through `sized()` / `reading()` (`look.js`): it follows the setting and the window.
- No network, no account, no telemetry. Never relax the rules of `page.rs` or the CSP of `tauri.conf.json` to silence an error: on Windows Tauri
  gives its key for the commands to every frame, and only `connect-src 'none'` keeps the code of a learner from them.
- The code of the learner is never lost: a file that can not be read is not written over, a write is whole or not at all.
- What a screen starts outside its root (frames, the menu, listeners of `Progress`) ends in `root.whenRemoved`.
- The icon is `src-tauri/icon.svg`; after a change `tools/make-icons.sh`, never the PNG files by hand.

## Verification

- For Buğra every test runs on winpc, also the ones with Chrome; on the Mac only `node --check` and `cargo fmt`. The macOS window only
  after Buğra says so: `(cd src-tauri && cargo run --features window-check)` (a minute; ask for it after a change of the frame, the code
  column or the menu: WebKit differs there).
- After a change in `ui/`: `node tools/winpc-web.js` (20 s: the lessons in three parts, the window in two sizes) must end with
  `WINPC WEB: ALL PASS`; its other parts (`lesson --only hello`, `rings`, `shot`, `draft`, `kit`) are in its header. Without winpc: `node checks/lesson-check.js`
  and `node checks/window-check.js`.
- Before a commit of `src-tauri/`, and at the end of a larger job: `tools/winpc-check.sh` (the Rust tests, Clippy, the window check in WebView2)
  must end with `WINPC CHECK: ALL PASS`.
- The window check writes only into a folder of its own. Never start the installed app or `cargo tauri dev` as a check: it opens the real code of
  the person (`OZDEN_LEARN_CONFIG_DIR` names another folder).
- To try the window in a browser: Live Server, `/__projects/ozden-learn/ui/index.html` (it keeps its progress in localStorage).
- A new screen or button gets its step in `checks/window-steps.js`; a new screen also a line in `SCREENS` of `tools/winpc-web.js`.
