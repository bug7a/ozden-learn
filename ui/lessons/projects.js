// Bismillah
// lessons/projects.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// The projects of the first list, in their order. One with a lesson of its own (OzdenLessons) can be opened, the others
// are still to be written.
const PROJECTS = [
    { key: "hello", name: { en: "Hello world", tr: "Merhaba dünya" }, learns: { en: "A button and a text box", tr: "Düğme ve metin kutusu" } },
    { key: "table", name: { en: "Multiplication table", tr: "Çarpım tablosu" }, learns: { en: "The same work, ten times", tr: "Aynı işi on kez yapmak" } },
    { key: "calculator", name: { en: "Calculator", tr: "Hesap makinesi" }, learns: { en: "Functions, numbers and texts", tr: "Fonksiyon, sayı ve metin" } },
    { key: "dice", name: { en: "Dice", tr: "Zar" }, learns: { en: "Pictures and random numbers", tr: "Resim ve rastgele sayı" } },
    { key: "tic-tac-toe", name: { en: "Tic-tac-toe", tr: "XOX" }, learns: { en: "Whose turn is it?", tr: "Sıra kimde?" } },
    { key: "counter", name: { en: "Counter", tr: "Sayaç" }, learns: { en: "Code that runs every second", tr: "Her saniye çalışan kod" } },
    { key: "clock", name: { en: "Wall clock", tr: "Duvar saati" }, learns: { en: "The time and the angles", tr: "Saat ve açılar" } },
    { key: "stopwatch", name: { en: "Stopwatch", tr: "Kronometre" }, learns: { en: "Start and stop", tr: "Başlatmak ve durdurmak" } },
    { key: "math-game", name: { en: "Math game", tr: "Matematik oyunu" }, learns: { en: "Ask, then check the answer", tr: "Sormak ve cevaba bakmak" } },
    { key: "colors", name: { en: "Color dictionary", tr: "Renk sözlüğü" }, learns: { en: "Search in a list", tr: "Listede aramak" } },
];

const lessonKeys = () => PROJECTS.map(({ key }) => key).filter(key => Object.hasOwn(OzdenLessons, key));
// The project after this one that is not finished yet, or null
function nextLesson(key) {
    const keys = lessonKeys();
    const isOpen = next => (Progress.projectOf(next)?.done || 0) < OzdenLessons[next].steps.length;
    return OzdenLessons[keys.slice(keys.indexOf(key) + 1).find(isOpen)] || null;
}
