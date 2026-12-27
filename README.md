<!-- Bismillah
Ozden Learn · v0.1.6
Started Date: December 2026
Webpage: https://bug7a.github.io/
Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
Licensed under the Apache License, Version 2.0
SPDX-License-Identifier: Apache-2.0
-->

<img src="src-tauri/icons/128x128.png" width="72" alt="The logo of Ozden Learn">

# Ozden Learn

Free, open source lessons for people who have never written code. You make sixteen small projects, from a button that writes
"Hello world" to a snake game, and the page you make runs beside your code while you type. In English and Turkish, in your
browser or as a desktop app for macOS (12.3 or newer), Windows and Linux.

**[Start in the browser](https://bug7a.github.io/ozden-learn/app/)**, nothing to install ·
**[Download](https://github.com/bug7a/ozden-learn/releases/latest)** · **[Website](https://bug7a.github.io/ozden-learn/)**

![A lesson: the steps at the left, the code in the middle, the running page and its checks at the right](docs/images/lesson-light.png)

## How it teaches

- **A number in the code is a measure on the page, in the same color.** Put the mouse on a thing you made, and its `left`,
  `top`, `width` and `height` are drawn on it. Drag a number, and the thing moves.
- **It looks at your page, not at your words.** A step is done when the page does what it should. Your names may be other
  ones and your way may be another one.
- **It says what it sees.** Not "wrong", but "There are 50 px between them · now 25 px".
- **Mistakes are told in plain words**, under the line they are in. A loop that never ends is stopped, and you see the
  values it had.
- **Hints before the solution.** The solution comes last, and only when you ask for it.
- **A handbook for every word.** Press F1 on a word of the code: what it does, with an example that runs.

## The projects

Hello world, multiplication table, calculator, dice, tic-tac-toe, counter, wall clock, stopwatch, math game, color
dictionary, letter counter, grade average, password maker, drive the rocket, searchable list, snake: 89 steps. You can start
with any of them.

Then make your own: ready pieces (a button, a picture, what happens when it is pressed, what happens every second) put a
few lines into your code, which you then change. Every finished page is saved as one `.htm` file that opens in any browser, on any computer.

![A page of your own: the pieces at the left, the objects of the page under it](docs/images/own-dark.png)

## In the browser

[bug7a.github.io/ozden-learn/app](https://bug7a.github.io/ozden-learn/app/) is the same app. It needs the screen of a computer or a
tablet. Every step was tried in Chrome, Firefox and Safari, on a computer.

Your code and your pictures are kept in that browser, on that computer. Clearing the data of the browser deletes them, and
Safari may do that by itself after a week without a visit. **Settings → Save all my work as a file** keeps a copy, and
**Add work from a file** brings it into the desktop app or another browser. It joins the work that is there and deletes nothing.

## Install

Download the file of your system from the [latest release](https://github.com/bug7a/ozden-learn/releases/latest):

| System | File |
|---|---|
| macOS (Apple Silicon) | the `.dmg` that ends with `_aarch64.dmg` |
| macOS (Intel) | the `.dmg` that ends with `_x64.dmg` |
| Windows | the file that ends with `_x64-setup.exe`, or the `.msi` |
| Linux | the [Snap Store](https://snapcraft.io/ozden-learn) (it updates by itself), or the `.deb`, the `.rpm` or the `.AppImage` |

The apps are not signed with a certificate yet, so the system asks once:

- **macOS**: when it says that the app can not be opened, open System Settings → Privacy & Security and press
  **Open Anyway**.
- **Windows**: when SmartScreen says "Windows protected your PC", press **More info**, then **Run anyway**.
- **Linux**: the snap saves on a USB drive after `sudo snap connect ozden-learn:removable-media`. Removing the snap removes your work
  too: first save it as a file. The AppImage carries its own WebKitGTK, so it is larger. Give it the right to run:
  `chmod +x Ozden*.AppImage`.

All the lessons were tried in the window of the app on macOS (Apple Silicon), Windows 11 and Ubuntu 24.04 (the snap). Of the `.deb` only the
start was tried (Ubuntu 22.04 and 24.04), the build for Intel Macs not yet: tell me [what you see](https://github.com/bug7a/ozden-learn/issues).

## Your code stays with you

No account and no telemetry; the desktop app needs no internet connection. What you write is kept on your computer: [privacy](PRIVACY.md). The page
you make runs in a closed frame: its code reaches neither your files nor the network.

## What you learn

The code is plain JavaScript with [basic.js](https://github.com/bug7a/js-components), a small library that needs no HTML and
no CSS: `Button({ left: 50, top: 80, text: "Roll" })` is a button on the page. Variables, functions, conditions, loops and
lists are the ones of JavaScript, and go with you to any other tool.

## Build it

You need Rust 1.90 or newer, a C compiler and the [system packages of Tauri 2](https://v2.tauri.app/start/prerequisites/).

```sh
git clone https://github.com/bug7a/ozden-learn.git
cd ozden-learn
cargo run -p ozden-learn --locked
```

An installer for your system, with the Tauri CLI (`cargo install tauri-cli --locked`):

```sh
cd src-tauri
cargo tauri build -- --locked
```

The version in the browser is the `ui` folder as it is: serve it with any web server and open `index.html`.

| Folder | What is in it |
|---|---|
| `ui/` | The window (JavaScript, [basic.js and OzdenUI](https://github.com/bug7a/js-components)): no npm, no bundler |
| `ui/lessons/` | The lessons: their texts, steps, checks, hints and solutions |
| `src-tauri/` | The app around it: the window, what is kept, the closed frame of your page (Rust, Tauri 2) |
| `checks/`, `tools/` | The checks of the lessons and of the window, and the scripts that build |

- [The rules of the code and the checks](CLAUDE.md), for people and for coding assistants
- [The plan and the decisions](plan.md), in Turkish

## License

Apache 2.0 · [LICENSE](LICENSE) · [NOTICE](NOTICE) · [licenses of the components](THIRD-PARTY-NOTICES.txt). A page you make
is yours; the copy of basic.js inside it keeps the Apache 2.0 license.

Made by **Buğra Özden** with **Claude** (Claude Code by Anthropic).
