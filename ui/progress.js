// Bismillah
// progress.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// What the app keeps of the learner: the language, the theme, the size of the texts, and for each project the open step and the code.
const Progress = (function () {

    const FORM = 1;             // the form of the kept text
    const SAVE_DELAY = 500;     // ms after the first change that is not saved yet
    const TELL_DELAY = 600;     // ms without a change: the word "Saved" shows. WHY: it would blink while a person types
    const THEMES = ["system", "minimal", "minimalDark"];
    const LANGUAGES = ["en", "tr"];
    const TEXT_SIZES = ["window", "normal", "large", "larger"];

    let kept = null;
    let timer = 0;
    let tellTimer = 0;
    let writing = Promise.resolve();
    let canSave = true;
    let tellState = () => {};   // "saving", "saved", "failed"

    async function open() {
        // WHY nothing is saved after a file that could not be read: it still holds the code of the learner
        const text = await Backend.readProgress().catch(() => {
            canSave = false;
            return null;
        });
        kept = readKept(text);
        Backend.onClose(async () => { if (timer) await saveNow(); });
    }

    // WHY each part by itself: a strange value must not take the code of the learner with it
    function readKept(text) {
        let value = null;
        try {
            value = JSON.parse(text);
        } catch {
            value = null;       // (the app has put such a file aside)
        }
        const language = LANGUAGES.includes(value?.language) ? value.language : systemLanguage();
        const theme = THEMES.includes(value?.theme) ? value.theme : "system";
        const textSize = TEXT_SIZES.includes(value?.textSize) ? value.textSize : "window";
        const projects = Object.fromEntries(Object.entries(value?.projects || {}).filter(([, project]) => isProject(project)));
        return { form: FORM, language, theme, textSize, hasStarted: value?.hasStarted === true, openProject: String(value?.openProject || ""), projects };
    }

    const isProject = project => Number.isInteger(project?.step) && Number.isInteger(project?.done) && typeof project?.code === "string";
    const systemLanguage = () => navigator.language.startsWith("tr") ? "tr" : "en";

    function saveSoon() {
        tellState("saving");
        clearTimeout(tellTimer);
        // WHY not after the last change: a person who types without a rest would have nothing saved
        timer ||= setTimeout(saveNow, SAVE_DELAY);
    }

    // One write after the other, each with what is kept at its turn: an older text never comes last
    function saveNow() {
        clearTimeout(timer);
        timer = 0;
        writing = writing.then(async () => {
            try {
                if (!canSave) throw new Error("the kept file could not be read");
                await Backend.writeProgress(JSON.stringify(kept));
                clearTimeout(tellTimer);
                tellTimer = setTimeout(() => { if (!timer) tellState("saved"); }, TELL_DELAY);
            } catch {
                tellState("failed");
            }
        });
        return writing;
    }

    // A change that waits is not lost with the window
    window.addEventListener("pagehide", () => { if (timer) saveNow(); });
    window.addEventListener("blur", () => { if (timer) saveNow(); });

    function set(values) {
        Object.assign(kept, values);
        saveSoon();
    }

    // { step, done, code, hints }: the open step, how many are done, the code as it is now and how many hints were opened
    const projectOf = key => kept.projects[key] || null;

    function setProject(key, values) {
        kept.projects[key] = { ...kept.projects[key], ...values };
        saveSoon();
    }

    return {
        open, set, projectOf, setProject, saveNow,
        get: name => kept[name],
        onState: listener => { tellState = listener; },
    };

})();
