// Bismillah
// pictures.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// The pictures a page can show: the ones of the app, under the same name as in the lessons ("images/sun.svg"), and the ones
// the person has added. All own projects share them.
const Pictures = (function () {

    const FOLDER = "images/";
    // In the gallery: the ones a page starts with. The others (the face and the hands of the clock) are known by their names too
    const SHOWN = ["sun.svg", "moon.svg", "clock.svg", "watch.svg", "dice1.png", "dice2.png", "dice3.png", "dice4.png", "dice5.png", "dice6.png", "xox-x.svg", "xox-o.svg", "rocket.svg", "star.svg"];
    const OF_HANDBOOK = ["images/sun.svg", "images/moon.svg", "images/clock.svg", "images/watch.svg"];
    const KEPT_KINDS = { "image/png": "png", "image/jpeg": "jpg", "image/gif": "gif", "image/webp": "webp", "image/svg+xml": "svg" };
    const LARGE_FILE = 1024 * 1024;     // bytes: a larger photo is made smaller
    const LARGEST_SIDE = 1200;          // px: twice the page
    const JPEG_QUALITY = .86;

    let own = [];               // the names of the files: ["cat.png"]
    let isListed = false;       // the names could be read

    // The page works without the pictures of the person when they can not be read
    async function open() {
        const names = await Backend.pictureNames().catch(() => null);
        isListed = !!names;
        if (names) own = names;
    }

    // Before all of them are asked for: once more when it did not go at the start. The answer: are the names here?
    async function list() {
        if (!isListed) await open();
        return isListed;
    }

    // "images/sun.svg" -> where its file is in the app
    const ready = new Map([
        ...OF_HANDBOOK.map(name => [name, "lessons/handbook/" + name]),
        ...PROJECTS.flatMap(key => (OzdenLessons[key].files || []).map(name => [name, "lessons/" + key + "/" + name])),
    ]);

    // For the frame, whose folder is the one of the handbook: { "images/dice1.png": "../dice/images/dice1.png" }
    const addresses = () => Object.fromEntries([
        ...[...ready].map(([name, file]) => [name, file.replace("lessons/", "../")]), ...own.map(name => [FOLDER + name, Backend.pictureAddress(name)]),
    ]);

    // For an <img> of the window
    const sourceOf = async name => ready.get(name) || Backend.readPicture(name.replace(FOLDER, ""));

    // The ones a code asks for: { name: () => its data address }. A name that is joined ("images/dice" + n) takes all that
    // begin so
    function usedIn(code) {
        const texts = CodeTokens.of(code).map(({ text }) => text).filter(text => /^["'`](\.\/)*images\//.test(text)).map(text => text.slice(1, -1).replace(/^(\.\/)+/, "").split("${")[0]);
        const names = [...ready.keys(), ...own.map(name => FOLDER + name)];
        const used = names.filter(name => texts.some(text => name.startsWith(text)));
        return Object.fromEntries(used.map(name => [name, () => ready.has(name) ? PageFile.dataAt(ready.get(name)) : Backend.readPicture(name.replace(FOLDER, ""))]));
    }

    // *** THE ONES OF THE PERSON
    // file: of an <input>. The answer: its name in the code
    async function add(file) {
        const data = await dataOf(file);
        const picture = await loaded(data);
        const kind = KEPT_KINDS[file.type];
        const isKept = kind && (file.size <= LARGE_FILE || kind === "svg" || kind === "gif");
        const isPhoto = kind === "jpg";
        const [kept, ending] = isKept ? [data, kind] : [smaller(picture, isPhoto), isPhoto ? "jpg" : "png"];
        return FOLDER + await write(plainName(file.name.replace(/\.[^.]*$/, "")) || "picture", ending, kept);
    }

    // The answer: the free name it got
    async function write(name, ending, data) {
        const file = freeName(name, ending);
        try {
            await Backend.writePicture(file, data);
        } catch (error) {
            // WHY: another tab may have added one with this name since the names were read
            const names = await Backend.pictureNames();
            if (!names.includes(file)) throw error;
            own = names;
            return write(name, ending, data);
        }
        own = [...own, file];
        return file;
    }

    // A picture of a file with work (work-file.js). The answer: the name it has here
    async function take(name, data) {
        const [plain, ending] = name.split(".");
        // WHY also cat-2.png: the same file can be added again, and the first time cat.png got that name
        const isNumbered = file => file.startsWith(plain + "-") && /^\d+$/.test(file.slice(plain.length + 1, -ending.length - 1)) && file.endsWith("." + ending);
        for (const file of own.filter(file => file === name || isNumbered(file))) {
            const kept = await Backend.readPicture(file).catch(() => null);     // one that can not be read is another one
            if (kept === data) return file;
        }
        return write(plain, ending, data);
    }

    function dataOf(file) {
        return new Promise((done, fail) => {
            const reader = new FileReader();
            reader.onload = () => done(reader.result);
            reader.onerror = () => fail(reader.error);
            reader.readAsDataURL(file);
        });
    }

    function loaded(data) {
        return new Promise((done, fail) => {
            const picture = new Image();
            picture.onload = () => done(picture);
            picture.onerror = () => fail(new Error(tx("This file can not be opened as a picture")));
            picture.src = data;
        });
    }

    function smaller(picture, isPhoto) {
        const { naturalWidth: width, naturalHeight: height } = picture;
        const scale = Math.min(1, LARGEST_SIDE / Math.max(width, height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);
        canvas.getContext("2d").drawImage(picture, 0, 0, canvas.width, canvas.height);
        return isPhoto ? canvas.toDataURL("image/jpeg", JPEG_QUALITY) : canvas.toDataURL("image/png");
    }

    // cat.png, cat-2.png: a name of the app is not free either. given: more names that are not
    function freeName(name, ending, given = []) {
        const isTaken = file => own.includes(file) || given.includes(file) || ready.has(FOLDER + file);
        let number = 1;
        const file = () => name + (number > 1 ? "-" + number : "") + "." + ending;
        while (isTaken(file())) number++;
        return file();
    }

    async function remove(name) {
        await Backend.removePicture(name.replace(FOLDER, ""));
        own = own.filter(file => FOLDER + file !== name);
    }

    return { open, list, addresses, sourceOf, usedIn, add, take, freeFor: (name, given) => freeName(...name.split("."), given), remove, nameIn: file => file.replace(FOLDER, ""), shown: () => SHOWN.map(name => FOLDER + name), own: () => own.map(name => FOLDER + name), isOwn: name => own.includes(name.replace(FOLDER, "")) };

})();
