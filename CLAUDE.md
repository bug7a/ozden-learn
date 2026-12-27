<!-- Bismillah
Ozden Learn · v0.1
Started Date: December 2026
Webpage: https://bug7a.github.io/
Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
Licensed under the Apache License, Version 2.0
SPDX-License-Identifier: Apache-2.0
-->

# Ozden Learn development

Read the current stage in [plan.md](plan.md) before working. The app (0.1.6) has sixteen lessons and the person's own projects,
and runs in a browser (the same `ui/`, on the website, https://bug7a.github.io/ozden-learn/) and as a desktop app (the releases of this repository, public since 2026-12-24);
its design is in three approved drafts of OzdenUI, `_designs/ozden-learn.htm`, `_designs/ozden-learn-own-project.htm` and `_designs/ozden-learn-about.htm`:
a change of the look goes there first. For Buğra's checkout, read `/Users/bugraozden/my-computer/prompt/bugra-rules.md`, OzdenUI's `CLAUDE.md` and
`context/basic-js-code-rules.md` before changes. The dated decisions go to plan.md, in Turkish.

## Files

- `src-tauri/`: `kept.rs` (progress.json), `pictures.rs` (the pictures of the person, a folder beside it), `page.rs` (the scheme
  `page`: the page of the learner and its rules), `frame.rs` (the window), `menu.rs` (macOS), `snap.rs` (what is different in the snap: its folder,
  one window without a D-Bus name, "Show in the folder" by the portal), `main.rs` (the commands; the module `check` is the window check). Only `ui/backend.js` may use `window.__TAURI__`: a
  command is a Rust function, its `generate_handler!` entry and a function there, with an answer for the browser.
- `ui/browser-store.js` (`BrowserStore`): what is kept in a browser: the progress in localStorage, the pictures in IndexedDB. `ui/work-file.js`
  (`WorkFile`): all the work of a person as one file, saved and added, in the browser and in the desktop app.
- `ui/app.js` (which screen is open, the settings), `first-screen.js`, `projects-screen.js` (its two lists; the one of the own projects:
  `own-projects.js`), `look.js` (`LOOKS`, icons, buttons, `sentence()`, `makePressable()`),
  `texts.js` (`tx()`, the Turkish of every English text), `progress.js` (what is kept), `measures.js` (the numbers on the page).
- `ui/about.js` (`About`): who made it, the version, the pages of the web, the licenses; from the settings and the menu of macOS. A new address of a
  row goes into `LINKS` of `main.rs` too. The version is written twice, in Cargo.toml and in `APP_VERSION` of `ui/backend.js` (a Rust test compares them).
- `ui/workplace.js` (`createWorkplace()`): what a lesson and an own project share: the code (`code-column.js`), its page (`result-column.js`), the
  handbook, the mistakes. `lesson-screen.js` puts the steps at its left (`lesson-column.js`) and the checks under the page (`lesson-under.js`);
  `own-screen.js` the pieces (`pieces-column.js`) and the list of what is on the page (`objects-list.js`).
- `ui/pieces.js` (`Pieces`: the lines of each piece; `FreePlace`), `ui/code-insert.js` (`CodeInsert`: where they go into the code, a name that is
  free), `ui/pictures.js` (`Pictures`: the ones of the app and of the person), `ui/start-drawings.js` (the small drawings of the projects).
- `ui/runner.js`: two pages for each run, the one that is seen and a hidden copy for the checks. `ui/step-check.js` (`StepCheck`): the checks
  look again without the things a learner put on the page beside the ones of the lesson. `ui/code-merge.js`: the lines of the lesson come
  into the code of the learner. `ui/mistakes.js`: an error of Chrome or WebKit in the words of a beginner. `ui/spelling.js`
  (`Spelling.find()`): a property that is written wrong, which is no error for JavaScript. `ui/book-entries.js`: the handbook.
- `ui/basic/` and `ui/comp/` are copies: never edit them. After a change in OzdenUI, at its root:
  `./_make-standalone.sh __projects/ozden-learn/ui --in-place`. A new component first gets its `<script src="../../../comp/name.js">` in index.html.
- `ui/learner-page.js` (`LearnerPage.open()`): the sandboxed frame the learner's code runs in.
- `ui/page-side.js` (`OzdenLearn`, the one global name in that frame): runs the code, reports a mistake with its line, runs the checks.
- `ui/loop-guard.js` (`LoopGuard.guard()`): puts a question into every loop, so one that never ends is stopped.
- `ui/lessons/<key>/lesson.js` (`OzdenLessons.<key>`): the texts, checks, hints and solutions of a lesson; its pictures in `images/`.
  `lessons/projects.js`: the order of the projects. `lessons/lesson-parts.js` (`LessonParts`): what the lessons share (also in the frame).
  `lessons/handbook/images/`: the pictures of the examples of the handbook.
- `README.md`, `PRIVACY.md` (English, for the people who download it), `docs/images/` (two pictures of the window, taken with `winpc-web.js shot`).
- `tools/make-notices.py` writes `THIRD-PARTY-NOTICES.txt` from Cargo.lock: run it when Cargo.lock changes.
- `.github/workflows/build.yml`: a tag `v<version of Cargo.toml>` builds the installers of every system into a draft release.
  `try-deb.yml` tries the `.deb` on two versions of Ubuntu.
- `snap/`, `tools/snap-check.sh`, `.github/workflows/snap.yml`: the snap of the Snap Store (`ozden-learn`), built from the code and tried, with the
  window check inside it. `msix/` (`Assets/`: `tools/make-msix-icons.sh`), `tools/make-msix.ps1`, `.github/workflows/msix.yml`: the package of the
  Microsoft Store, made from the setup of a release. The steps of both: plan.md, "Mağazalar".
- `../webpage-ozden-learn/` (not in this repository, its own `readme.md`): the website; its `app/` (the version in the browser, and the demo) is this `ui/`.
  A new or renamed project, or another name that `app/scenes.js` uses, changes it too: `tools/make-site.sh` there stops and says which.
- `checks/`: need the repository of OzdenUI around this folder (`test/_chrome.js`). `checks/lessons/<key>.js`: the trials of a lesson.

## Rules

- The frame of the learner has `sandbox="allow-scripts"` only. Never add `allow-same-origin`, `allow-popups` or `allow-top-navigation`.
- Every script of the frame (basic.js, the ones of the app, the code of the learner) is a blob the frame makes itself (`runScripts`), never
  inline and never an address of the app: WebKit (inline) and Chrome (an address) give such a mistake no line ("Script error.").
- Firefox may give a frame its size after "load" (1 of 70 pages on a busy computer). `runScripts` waits for it: on a page of 0 px everything stands
  outside, and a right step stayed red.
- WebKit forgets the undo of the whole page when an iframe closes, and every run closes one: the code column keeps its own (`ownUndo: 1` of
  CodeEditor), and Undo / Redo of the macOS menu are items of the app (`menu.rs`) that ask the window (`runEditMenu`).
- A piece only writes lines into the code, through `CodeInsert`; the list of the objects only shows. Nothing of a page is kept anywhere but in its code.
- A picture of the person has a name of small letters, digits and `-` (`plainName`, `pictures.rs`), never the name of another one; it is `images/<name>`
  in the code, and goes into the saved page.
- A guarded code keeps its lines: `LoopGuard` never adds or removes one.
- A check looks at the running page (`look`), never at the text of the code or at a name. When it can, it answers `now`: what is seen.
  `now` is a value of the page, or `{ en, tr }` when it is said in words (`moveText`); never "undefined" while nothing is written yet.
  It is not green before its work is done, except for a thing the step before has made (`lesson --green` lists what is green at the start).
- The note of a name that is written wrong (`Spelling`) is only for a name that is sure to be a slip: a learner may give an object a name of
  their own (`square.sign`). A wrong note is worse than none; no right code of the lessons may get one (a step of `window-steps.js` looks at all).
- The checks have a clock of their own (`look.wait(65)`, `look.setTime(10, 30)`): never wait for the real one. Only in the hidden copy.
- A check over random numbers presses enough times that a right code practically never fails (`PRESSES`). A lesson with random places is tried
  many times: `node tools/winpc-web.js lesson --only snake --repeat 20`.
- A check presses a key with `look.key("ArrowRight")`. The learner clicks the page once before the keys reach it: the text of the step says so.
- Every text is `{ en, tr }`. The words are for somebody who has never written code: a new word is explained where it is first used.
- A new lesson brings its usual mistakes, other right ways and learners with names of their own: `checks/lessons/<key>.js`. Its key goes into
  `projects.js`, its `<script>` into index.html, its new words into the handbook.
- A text size on a screen goes through `sized()` / `reading()` (`look.js`): it follows the setting and the window.
- In a browser two tabs share one work: the one that is worked in goes on, the other one stops writing (`Progress.stop`) and says so.
- What the frame of the learner may do is written twice, and must stay the same: `rules()` of `page.rs` (the desktop app) and `rules()` of
  `ui/learner-page.js` (a browser). The probe of the window check tries both. That the page of a frame goes to no other address is a rule of the
  window around it: `frame-src` in `tauri.conf.json`, `keepFramesHere()` of `ui/learner-page.js` in a browser (a step of `web-check.js`).
- `Progress.addWork` deletes nothing: of two codes of a lesson the one that is further on stays, the other one becomes an own project.
- No network, no account, no telemetry. Never relax the rules of `page.rs` or the CSP of `tauri.conf.json` to silence an error: on Windows Tauri
  gives its key for the commands to every frame, and only `connect-src 'none'` keeps the code of a learner from them.
- The code of the learner is never lost: a file that can not be read is not written over, a write is whole or not at all.
- Two windows never write into one folder: the plugin for a single window, in the snap the lock of `snap.rs`. A store deletes the folder with the app
  (PRIVACY.md says so).
- What a screen starts outside its root (frames, the menu, listeners of `Progress`) ends in `root.whenRemoved`.
- The icon is `src-tauri/icon.svg`; after a change `tools/make-icons.sh`, never the PNG files by hand.

## Verification

- For Buğra every test runs on winpc, also the ones with Chrome; on the Mac only `node --check` and `cargo fmt`. The macOS window only
  after Buğra says so: `(cd src-tauri && cargo run --features window-check)` (a minute; ask for it after a change of the frame, the code
  column or the menu: WebKit differs there).
- After a change in `ui/`: `node tools/winpc-web.js` (a minute and a half: the lessons in three parts, the window in two sizes and two groups
  of steps: `window --group own` is only the own projects, the same window in Firefox, and `checks/web-check.js`: the address, two tabs, what is
  kept in a browser) must end with
  `WINPC WEB: ALL PASS`; its other parts (`lesson --only hello`, `rings`, `shot`, `draft`, `kit`) are in its header.
  Two runs of different kinds (`shot` beside `lesson`) may go side by side, two of the same kind not: they share a folder there.
  Without winpc: `node checks/lesson-check.js` and `node checks/window-check.js`.
- Before a commit of `src-tauri/`, and at the end of a larger job: `tools/winpc-check.sh` (the Rust tests, Clippy, the window check in WebView2)
  must end with `WINPC CHECK: ALL PASS`.
- Before a release, and after a change of `tauri.conf.json`: `tools/winpc-check.sh --install` (the same, then the installer is made, installed for
  the user, opened once with a folder of its own and taken out). The Mac package, without opening it:
  `(cd src-tauri && CI=true cargo tauri build --bundles app,dmg -- --locked)`.
- Safari is on the Mac only, so like the macOS window only after Buğra says so: `node checks/web-check.js --browser safari` and
  `node checks/window-check.js --browser safari --group own` (then `lessons`), one after the other (`checks/_safari.js`: ordinary tabs that open and
  close in front; no setting of Safari is changed; it has no mouse and no window size to give, so three steps of web-check are left out there). The published copy: `web-check.js --at https://bug7a.github.io/ozden-learn/app/index.html`.
- Firefox on winpc is a copy of its folder (`claude/firefox`), never the installed one: its start installs an update that waits.
- The website: `node tools/winpc-web.js site "?lang=tr" --width 390 --cut`, `site-rings`, and `site-copy` for the copy that goes on the web;
  the app in that copy: `web --page /_dist/webpage-ozden-learn/app/index.html`.
- The window check writes only into a folder of its own. Never start the installed app or `cargo tauri dev` as a check: it opens the real code of
  the person (`OZDEN_LEARN_CONFIG_DIR` names another folder).
- Nothing is published without Buğra's word: no tag, no release, no renewed page (a change of `ui/` does not reach the website by itself). The
  steps: plan.md, "Yeni bir sürüm", and the readme.md of the website.
- To try the window in a browser: Live Server, `/__projects/ozden-learn/ui/index.html` (what it keeps: `browser-store.js`).
- A new screen or button gets its step in `checks/window-steps.js`; a new screen also a line in `SCREENS` of `tools/winpc-web.js`.
