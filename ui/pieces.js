// Bismillah
// pieces.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// What a page is made of: a piece of code for each thing a person may want on the page or may want to happen.
//     Pieces.make(key, { code, place, picture })      the lines of a piece for this code, with names that are free in it
const Pieces = (function () {

    const FIRST_PICTURE = "images/sun.svg";

    // icon: a key of PATHS. word: the one of the code. about: its texts. names: the ones it brings, the first is written by
    // the person (asksName). size: its room on the page (above: what stands over its top). next: the piece that is offered
    // after it. onlyOnce: a code has one of it. look: draws how it looks, in a room of LOOK (pieces-column.js).
    // build({ say, names, place, target, picture }): { tops, start, functions } (code-insert.js)
    const PIECES = {
        box: {
            icon: "box", word: "Box", name: { en: "Box", tr: "Kutu" }, next: "label", names: ["boxName"], asksName: true, size: { width: 120, height: 80 },
            about: [
                { en: "A plain box with a color.", tr: "Renkli, düz bir kutu." },
                { en: "`width` and `height` are its size, `left` and `top` are its place on the page.", tr: "`width` ve `height` boyudur, `left` ve `top` sayfadaki yeridir." },
            ],
            build: ({ say, names: [name], place }) => ({
                tops: ["let " + name + ";"],
                start: ["// " + say("A box", "Kutu"), ...call(name, "Box", [...placeLines(place), "width: 120,", "height: 80,", "color: \"tomato\","])],
            }),
            look: () => Box({ left: 83, top: 13, width: 90, height: 56, color: "tomato" }),
        },
        label: {
            icon: "label", word: "Label", name: { en: "Text", tr: "Yazı" }, next: "button", names: ["lblName"], asksName: true, size: { width: 160, height: 42 },
            about: [
                { en: "Writes a text on the page.", tr: "Sayfaya bir yazı yazar." },
                { en: "`text` is what it says, `fontSize` is how large its letters are.", tr: "`text` ne yazdığı, `fontSize` harflerin boyudur." },
            ],
            build: ({ say, names: [name], place }) => ({
                tops: ["let " + name + ";"],
                start: ["// " + say("A text", "Yazı"), ...call(name, "Label", [...placeLines(place), "text: \"" + say("Hello", "Merhaba") + "\",", "fontSize: 30,"])],
            }),
            look: say => Label({ left: 0, top: 20, width: "100%", textAlign: "center", text: say("Hello", "Merhaba"), fontSize: 30 }),
        },
        button: {
            icon: "button", word: "Button", name: { en: "Button", tr: "Düğme" }, next: "press", names: ["btnName"], asksName: true, size: { width: 130, height: 50 },
            about: [
                { en: "It is pressed, and it does something.", tr: "Basılır ve bir iş yapar." },
                { en: "`text` is what is written on it, `left` and `top` are its place on the page.", tr: "`text` üstünde yazandır, `left` ve `top` sayfadaki yeridir." },
            ],
            build: ({ say, names: [name], place }) => ({
                tops: ["let " + name + ";"],
                start: ["// " + say("A button", "Düğme"), ...call(name, "Button", [...placeLines(place), "text: \"" + say("OK", "Tamam") + "\","])],
            }),
            look: say => Button({ left: 63, top: 16, text: say("OK", "Tamam") }),
        },
        input: {
            icon: "input", word: "Input", name: { en: "Text box", tr: "Metin kutusu" }, next: "press", names: ["txtName"], asksName: true, size: { width: 270, height: 50, above: 30 },
            about: [
                { en: "People write in it.", tr: "İçine yazı yazılır." },
                { en: "`title` is the small text over it. What is written in it is its `text`: `txtName.text`", tr: "`title` üstündeki küçük yazıdır. İçine yazılanı `text` verir: `txtName.text`" },
            ],
            build: ({ say, names: [name], place }) => ({
                tops: ["let " + name + ";"],
                start: ["// " + say("A text box", "Metin kutusu"), ...call(name, "Input", [...placeLines(place), "title: \"" + say("Your name:", "Adın:") + "\","])],
            }),
            look: say => Input({ left: 28, top: 34, width: 200, height: 38, title: say("Your name:", "Adın:") }),
        },
        picture: {
            icon: "picture", word: "Icon", name: { en: "Picture", tr: "Resim" }, next: "press", names: ["imgName"], asksName: true, size: { width: 120, height: 120 },
            about: [],
            build: ({ say, names: [name], place, picture }) => ({
                tops: ["let " + name + ";"],
                start: ["// " + say("A picture", "Resim"), ...call(name, "Icon", [...placeLines(place), "width: 120,", "height: 120,"]), name + ".load(\"" + picture + "\");"],
            }),
        },
        press: {
            icon: "press", word: "on", name: { en: "When it is pressed", tr: "Basılınca" }, next: "branch", names: ["whenPressed"], asksName: true,
            about: [
                { en: "Does something when an object is pressed.", tr: "Bir nesneye basılınca iş yapar." },
                { en: "The work is in the `function`. For now it changes the color of the page: write your own lines in their place.", tr: "Yapılacak iş `function` içindedir. Şimdilik sayfanın rengini değiştirir: onun yerine kendi satırlarını yaz." },
            ],
            build: ({ say, names: [name], target }) => ({
                start: [target + ".on(\"click\", " + name + ");"],
                functions: ["// " + say("Runs when it is pressed", "Basılınca çalışır"), "const " + name + " = function () {", "", "    page.color = \"gold\";", "", "};"],
            }),
            look: say => {
                Button({ left: 63, top: 16, text: say("OK", "Tamam") });
                sign("press", Black(.7), 20, { left: 164, top: 48 });
            },
        },
        clock: {
            icon: "clock", word: "loop", name: { en: "Every second", tr: "Her saniye" }, next: "branch", names: ["lblSeconds", "seconds"], onlyOnce: "loop", size: { width: 120, height: 82 },
            about: [
                { en: "basic.js runs the function `loop` every second.", tr: "basic.js `loop` fonksiyonunu her saniye çalıştırır." },
                { en: "Here it counts the seconds and writes them on the page.", tr: "Burada saniyeleri sayar ve sayfaya yazar." },
            ],
            build: ({ say, names: [label, seconds], place }) => ({
                tops: ["let " + label + ";", "let " + seconds + " = 0;"],
                start: ["// " + say("The seconds", "Saniyeler"), ...call(label, "Label", [...placeLines(place), "text: \"0\",", "fontSize: 60,"])],
                functions: ["// " + say("Runs every second", "Her saniye çalışır"), "const loop = function () {", "", "    " + seconds + " = " + seconds + " + 1;", "    " + label + ".text = " + seconds + ";", "", "};"],
            }),
            look: () => drawSteps(["1", "2", "3"]),
        },
        branch: {
            icon: "branch", word: "if", name: { en: "If", tr: "Eğer" }, next: "die", names: ["number"],
            about: [
                { en: "Asks a question. Yes: the first lines run. No: the ones under `else`.", tr: "Bir soru sorar. Evet ise ilk satırlar, hayır ise `else` altındakiler çalışır." },
                { en: "Here it tosses a coin: `random` gives 1 or 2.", tr: "Burada yazı tura atar: `random` 1 ya da 2 verir." },
            ],
            build: ({ say, names: [number] }) => ({
                start: ["// " + say("Heads or tails: 1 or 2", "Yazı tura: 1 ya da 2"), "const " + number + " = random(1, 2);", "if (" + number + " === 1) {", "    page.color = \"gold\";", "} else {", "    page.color = \"skyblue\";", "}"],
            }),
            look: () => {
                Box({ left: 48, top: 16, width: 70, height: 50, color: "gold", round: 3 });
                Box({ left: 138, top: 16, width: 70, height: 50, color: "skyblue", round: 3 });
            },
        },
        again: {
            icon: "again", word: "for", name: { en: "Repeat", tr: "Tekrarla" }, next: "die", names: ["square"], size: { width: 290, height: 50 },
            about: [
                { en: "Does the same lines again and again.", tr: "Aynı satırları tekrar tekrar yapar." },
                { en: "`i` grows by 1 at each turn, so each square stands to the right of the one before.", tr: "`i` her turda 1 büyür. Bu yüzden her kare bir öncekinin sağında durur." },
            ],
            build: ({ say, names: [square], place }) => ({
                start: [
                    "// " + say("Five squares, side by side", "Yan yana beş kare"), "for (let i = 0; i < 5; i++) {",
                    ...call("const " + square, "Box", ["left: " + place.left + " + i * 60,", "top: " + place.top + ",", "width: 50,", "height: 50,", "color: \"tomato\","]).map(line => "    " + line), "}",
                ],
            }),
            look: () => { for (let i = 0; i < 5; i++) Box({ left: 28 + i * 42, top: 24, width: 34, height: 34, color: "tomato" }); },
        },
        die: {
            icon: "die", word: "random", name: { en: "A random number", tr: "Rastgele sayı" }, next: "press", names: ["lblNumber"], asksName: true, size: { width: 130, height: 82 },
            about: [
                { en: "Picks a number between two numbers.", tr: "İki sayının arasından bir sayı seçer." },
                { en: "The page shows another one each time it opens.", tr: "Sayfa her açılışta başka bir sayı gösterir." },
            ],
            build: ({ say, names: [name], place }) => ({
                tops: ["let " + name + ";"],
                start: ["// " + say("A number from 1 to 100", "1 ile 100 arasında bir sayı"), ...call(name, "Label", [...placeLines(place), "text: random(1, 100),", "fontSize: 60,"])],
            }),
            look: () => drawSteps(["42", "7", "86"]),
        },
    };

    const GROUPS = [
        { name: { en: "Put on the page", tr: "Sayfaya koy" }, keys: ["box", "label", "button", "input", "picture"] },
        { name: { en: "Make it do something", tr: "Bir iş yaptır" }, keys: ["press", "clock", "branch", "again", "die"] },
    ];

    const placeLines = ({ left, top }) => ["left: " + left + ",", "top: " + top + ","];
    const call = (name, maker, lines) => [name + " = " + maker + "({", ...lines.map(line => "    " + line), "});"];

    // One after the other, the last one the strongest
    function drawSteps(texts) {
        texts.forEach((text, index) => Label({ left: 22 + index * 72, top: 18, width: 68, textAlign: "center", text, fontSize: 32, textColor: Black(.25 + index * .3) }));
    }

    // place: a free place of the page. The answer: { tops, start, functions, name }; name: the one the person writes, or ""
    function make(key, { code, place, picture = FIRST_PICTURE }) {
        const piece = PIECES[key];
        const names = piece.names.map(name => CodeInsert.freeName(code, name));
        const target = targetOf(CodeInsert.namesInStart(code));
        return { ...piece.build({ say: inLanguage, names, place, picture, target }), name: piece.asksName ? names[0] : "" };
    }

    // What is pressed: the last button, else the last object, else the page
    function targetOf(objects) {
        const last = objects.findLast(({ kind }) => kind === "Button") || objects.at(-1);
        return last ? last.name : "page";
    }

    // The line of the function a code can have only once, or 0
    function lineOfOnly(key, code) {
        const word = PIECES[key].onlyOnce;
        if (!word) return 0;
        const tokens = CodeTokens.of(code);
        const found = tokens.find((token, index) => token.text === word && tokens[CodeTokens.nextIndex(tokens, index)]?.text === "=");
        return found ? CodeTokens.positionOf(code, found.at).line : 0;
    }

    return { make, lineOfOnly, get: key => PIECES[key], groups: () => GROUPS, FIRST_PICTURE };

})();

// Where a new object stands on the page: the first place from the top left where it covers nothing.
const FreePlace = (function () {

    const EDGE = 40;            // from the edges of the page
    const STEP = 10;
    const ROOM = 10;            // between two objects

    // places: [{ left, top, width, height }] of what is on the page
    function find(places, page, { width, height, above = 0 }) {
        for (let left = EDGE; left + width <= page.width; left += STEP * 4) {
            for (let top = EDGE + above; top + height <= page.height; top += STEP) {
                const isFree = places.every(other => left >= other.left + other.width + ROOM || other.left >= left + width + ROOM ||
                    top - above >= other.top + other.height + ROOM || other.top >= top + height + ROOM);
                if (isFree) return { left, top };
            }
        }
        return { left: EDGE, top: EDGE + above };
    }

    return { find };

})();
