// Bismillah
// progress.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// What the app keeps of the learner: the language, the theme, the size of the texts, for each project of the app the open step and the
// code, and the projects of the person's own.
const Progress = (function () {

    const FORM = 1;             // the form of the kept text
    const SAVE_DELAY = 500;     // ms after the first change that is not saved yet
    const TELL_DELAY = 600;     // ms without a change: the word "Saved" shows. WHY: it would blink while a person types
    const READ_TRIES = 4;
    const READ_AGAIN = 300;     // ms
    const THEMES = ["system", "minimal", "minimalDark"];
    const LANGUAGES = ["en", "tr"];
    const TEXT_SIZES = ["window", "normal", "large", "larger"];

    let kept = null;
    let timer = 0;
    let tellTimer = 0;
    let writing = Promise.resolve();
    let canSave = true;
    let isUnread = false;       // the kept text is there, but could not be read
    let tellState = () => {};   // "saving", "saved", "failed"

    async function open() {
        // WHY nothing is saved after a file that could not be read: it still holds the code of the learner
        const text = await readText().catch(() => {
            canSave = false;
            isUnread = true;
            return null;
        });
        kept = readKept(text);
        // WHY also when nothing waits: the last write may be on its way, or have failed
        Backend.onClose(saveNow);
    }

    // WHY more than once: on Windows another program (a virus scanner, a backup) can hold the file for a moment
    async function readText() {
        for (let left = READ_TRIES - 1; ; left--) {
            try {
                return await Backend.readProgress();
            } catch (error) {
                if (!left) throw error;
                await new Promise(done => setTimeout(done, READ_AGAIN));
            }
        }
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
        const own = Object.fromEntries(Object.entries(value?.own || {}).filter(([, project]) => isOwn(project)));
        return { form: FORM, language, theme, textSize, hasStarted: value?.hasStarted === true, openProject: String(value?.openProject || ""), projects, own };
    }

    const isProject = project => Number.isInteger(project?.step) && Number.isInteger(project?.done) && typeof project?.code === "string";
    const isOwn = project => typeof project?.name === "string" && typeof project?.code === "string" && Number.isFinite(project?.changedAt);
    const systemLanguage = () => navigator.language.startsWith("tr") ? "tr" : "en";

    function saveSoon() {
        tellState("saving");
        clearTimeout(tellTimer);
        // WHY not after the last change: a person who types without a rest would have nothing saved
        timer ||= setTimeout(saveNow, SAVE_DELAY);
    }

    // One write after the other, each with what is kept at its turn: an older text never comes last. The answer: is it kept?
    function saveNow() {
        clearTimeout(timer);
        timer = 0;
        writing = writing.then(async () => {
            try {
                if (!canSave) throw new Error("the kept file could not be read");
                await Backend.writeProgress(JSON.stringify(kept));
                clearTimeout(tellTimer);
                tellTimer = setTimeout(() => { if (!timer) tellState("saved"); }, TELL_DELAY);
                return true;
            } catch {
                tellState("failed");
                return false;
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

    // *** THE OWN PROJECTS: { name, code, changedAt } under a key of their own. openProject names one as "own:<id>"
    const OWN = "own:";
    const ownKey = id => OWN + id;
    const ownIdIn = key => key.startsWith(OWN) && Object.hasOwn(kept.own, key.slice(OWN.length)) ? key.slice(OWN.length) : "";
    const ownOf = id => Object.hasOwn(kept.own, id) ? kept.own[id] : null;
    // The one that was changed last stands first
    const ownIds = () => Object.keys(kept.own).sort((one, other) => kept.own[other].changedAt - kept.own[one].changedAt);

    function addOwn({ name, code }) {
        let number = Date.now();
        while (Object.hasOwn(kept.own, "p" + number.toString(36))) number++;
        const id = "p" + number.toString(36);
        kept.own[id] = { name, code, changedAt: Date.now() };
        saveSoon();
        return id;
    }

    function setOwn(id, values) {
        kept.own[id] = { ...kept.own[id], ...values, changedAt: Date.now() };
        saveSoon();
    }

    function removeOwn(id) {
        delete kept.own[id];
        saveSoon();
    }

    // *** ALL THE WORK, for a file (work-file.js)
    const work = () => ({ projects: kept.projects, own: kept.own });

    // The work of a file joins the one that is here. Of two codes of a lesson the one that is further on stays the lesson,
    // the other one becomes an own project: nothing is lost
    function addWork(added) {
        const other = readKept(JSON.stringify(added));
        for (const [key, theirs] of Object.entries(other.projects)) {
            const mine = kept.projects[key];
            const isFurther = !mine || theirs.done > mine.done;
            kept.projects[key] = isFurther ? theirs : mine;
            if (mine && mine.code !== theirs.code) keepBeside(key, (isFurther ? mine : theirs).code);
        }
        for (const [id, theirs] of Object.entries(other.own)) {
            if (!ownOf(id)) kept.own[id] = theirs;
            else if (ownOf(id).code !== theirs.code) addOnce(theirs);
        }
        kept.hasStarted = true;
        saveSoon();
    }

    function keepBeside(key, code) {
        const lesson = OzdenLessons[key];
        const isUntouched = ["en", "tr"].some(language => code === lesson?.steps[0].opening((en, tr) => language === "en" ? en : tr));
        if (lesson && !isUntouched) addOnce({ name: textOf(lesson.name), code });
    }

    // WHY once: the same file can be added again
    function addOnce({ name, code }) {
        if (!Object.values(kept.own).some(project => project.code === code)) addOwn({ name, code });
    }

    // Another tab goes on with the work: nothing old of this one may be written over it
    function stop() {
        canSave = false;
        clearTimeout(timer);
        timer = 0;
    }

    return {
        work, addWork, stop,
        open, set, projectOf, setProject, saveNow, ownKey, ownIdIn, ownOf, ownIds, addOwn, setOwn, removeOwn,
        get: name => kept[name],
        isUnread: () => isUnread,
        onState: listener => { tellState = listener; },
    };

})();
