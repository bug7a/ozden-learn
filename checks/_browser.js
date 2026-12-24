// Bismillah
// _browser.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

// The browser of a check: headless Chrome, or with --browser firefox headless Firefox (FIREFOX_PATH: its program, a copy and
// never the installed one: its start would install an update that waits) with a new empty profile.

"use strict";

const chrome = require("../../../test/_chrome.js");

const at = process.argv.indexOf("--browser");
const browserName = at < 0 ? "chrome" : process.argv[at + 1];
const isFirefox = browserName === "firefox";

// WHY: at its end Puppeteer still waits for an answer of a page of Firefox that is gone
if (isFirefox) process.on("unhandledRejection", error => { if (error?.name !== "TargetCloseError") throw error; });

const launch = () => isFirefox ? require("puppeteer-core").launch({ browser: "firefox", executablePath: process.env.FIREFOX_PATH, headless: true }) : chrome.launchChrome();
// WHY not in Firefox: the guard of the network needs the protocol of Chrome. The rules of the page let nothing out there too
const prepare = page => isFirefox ? Promise.resolve() : chrome.guardPage(page);

module.exports = { launch, prepare, browserName };
