// Bismillah
// lessons/projects.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// The projects in the order they are learned.
const PROJECTS = ["hello", "table", "calculator", "dice", "tic-tac-toe", "counter", "clock", "stopwatch", "math-game", "colors",
    "letters", "average", "password", "rocket", "search", "snake"];

const isLessonDone = key => (Progress.projectOf(key)?.done || 0) >= OzdenLessons[key].steps.length;

// The project after this one that is not finished yet, or null
function nextLesson(key) {
    return OzdenLessons[PROJECTS.slice(PROJECTS.indexOf(key) + 1).find(next => !isLessonDone(next))] || null;
}
