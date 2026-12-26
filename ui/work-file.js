// Bismillah
// work-file.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// All the work of a person as one file: the lessons, the own projects and the pictures. It goes from the browser to the
// desktop app, or to another computer. What is in a file joins the work that is there, and nothing that is there is lost.
const WorkFile = (function () {

    const APP = "Ozden Learn";
    const FORM = 1;
    const PICTURE_NAME = /^[a-z0-9-]+\.(png|jpg|gif|webp|svg)$/;
    const PICTURE_DATA = /^data:image\/[a-z+]+;base64,[A-Za-z0-9+/]+=*$/;
    const PICTURE_IN_CODE = /images\/([a-z0-9-]+\.[a-z]+)/g;

    // The answer: { name, missing }: the name of the file, none when it was given up, and the pictures that could not be read.
    // WHY they do not stop it: the code is worth more than a picture
    async function save() {
        const { projects, own } = Progress.work();
        const pictures = {};
        const isListed = await Pictures.list();
        // A name that is still free is of no picture we know
        const usesUnknown = [...JSON.stringify({ projects, own }).matchAll(PICTURE_IN_CODE)].some(([, name]) => Pictures.freeFor(name) === name);
        const missing = !isListed && usesUnknown ? [tx("all of them")] : [];
        for (const file of Pictures.own()) {
            const name = Pictures.nameIn(file);
            const data = await Pictures.sourceOf(file).catch(() => "");
            if (data) pictures[name] = data;
            else missing.push(name);
        }
        const day = new Date().toLocaleDateString("sv");     // WHY "sv": 2026-12-31, the day of this computer
        const name = await Backend.saveWork("ozden-learn-" + day + ".json", JSON.stringify({ app: APP, form: FORM, projects, own, pictures }));
        return { name, missing };
    }

    // text: of a file save() has made. It throws when it is something else, before anything has changed. The answer: the
    // names of the pictures that could not be kept. WHY no throw for them: the code is worth more than a picture
    async function add(text) {
        const work = read(text);
        const newNames = new Map();
        const missing = [];
        for (const [name, data] of Object.entries(work.pictures || {})) {
            if (!PICTURE_NAME.test(name) || !PICTURE_DATA.test(data)) continue;
            try {
                newNames.set(name, await Pictures.take(name, data));
            } catch {
                missing.push(name);
            }
        }
        // WHY a name nobody has: under its old one the code would show another picture that is here.
        // WHY after the others: they have their names now
        for (const name of missing) newNames.set(name, Pictures.freeFor(name, [...newNames.values()]));
        // A name that is another picture here: the codes of the file ask for the new one.
        // WHY all at once: a new name can be the old name of the next picture
        const codes = JSON.stringify({ projects: work.projects, own: work.own }).replace(PICTURE_IN_CODE, (whole, name) => "images/" + (newNames.get(name) || name));
        Progress.addWork(JSON.parse(codes));
        return missing;
    }

    function read(text) {
        let work = null;
        try {
            work = JSON.parse(text);
        } catch {
            work = null;
        }
        if (work?.app !== APP) throw new Error(tx("This is not a file of Ozden Learn"));
        if (work.form > FORM) throw new Error(tx("A newer Ozden Learn has made this file"));
        return work;
    }

    return { save, add };

})();
