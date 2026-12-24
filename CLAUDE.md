<!-- Bismillah
Ozden Learn · v0.1
Started Date: December 2026
Webpage: https://bug7a.github.io/
Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
Licensed under the Apache License, Version 2.0
SPDX-License-Identifier: Apache-2.0
-->

# Ozden Learn development

Read the current stage in [plan.md](plan.md) before working. **There is no app window yet: it starts after Buğra approves the draft**
(`_designs/ozden-learn.htm` of OzdenUI). For Buğra's checkout, read `/Users/bugraozden/my-computer/prompt/bugra-rules.md`, OzdenUI's
`CLAUDE.md` and `context/basic-js-code-rules.md` before changes. The dated decisions go to plan.md, in Turkish.

## Files

- `ui/learner-page.js` (`LearnerPage.open()`): the sandboxed frame the learner's code runs in.
- `ui/page-side.js` (`OzdenLearn`, the one global name in that frame): runs the code, reports a mistake with its line, runs the checks.
- `ui/loop-guard.js` (`LoopGuard.guard()`): puts a question into every loop, so one that never ends is stopped.
- `ui/lessons/<key>/lesson.js` (`OzdenLessons.<key>`): the texts, checks, hints and solutions of a lesson; its pictures in `images/`.
- `checks/lesson-check.js`: needs the repository of OzdenUI around this folder (`test/_chrome.js`, `basic/`).

## Rules

- The frame of the learner has `sandbox="allow-scripts"` only. Never add `allow-same-origin`, `allow-popups` or `allow-top-navigation`.
- basic.js and the scripts of the frame are written into it, not loaded by an address: else a mistake has no line ("Script error.").
- A guarded code keeps its lines: `LoopGuard` never adds or removes one.
- A check looks at the running page (`look`), never at the text of the code or at a name. When it can, it answers `now`: what is seen.
- A check over random numbers presses enough times that a right code practically never fails (`PRESSES`).
- Every text is `{ en, tr }`. The words are for somebody who has never written code: a new word is explained where it is first used.
- A new lesson brings its usual mistakes (`MISTAKES`) and other right ways (`OTHER_WAYS`) in `checks/lesson-check.js`.
- After a change in `ui/`: `node checks/lesson-check.js` must say ALL PASS.
- No network, no account, no telemetry.
