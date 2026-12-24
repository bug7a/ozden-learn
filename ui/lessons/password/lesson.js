// Bismillah
// lessons/password/lesson.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// The password maker, from 01-basic-js-by-example/_first-coding-projects/15-password-generator.htm: a letter of a text by its
// number, and a function that gives an answer.
var OzdenLessons = window.OzdenLessons || {};

OzdenLessons.password = (function () {

    const { place, make } = LessonParts;
    const LETTERS = "abcdefghijkmnopqrstuvwxyz";
    const DIGITS = "23456789";
    const MANY = 600;           // WHY so many presses: every one of the 25 letters comes up in them (a miss: 1 in a billion)
    const SOME = 60;

    // *** WHAT THE CHECKS ASK
    const password = look => look.labels()[0].text;
    const strength = look => look.labels()[1];
    // What the page shows after each press
    const made = (look, count) => look.once("made " + count, () => Array.from({ length: count }, () => {
        look.buttons()[0].press();
        return password(look);
    }));
    const isWrong = (look, count, isRight) => made(look, count).find(text => !isRight(text));
    const always = (count, isRight) => look => {
        const wrong = isWrong(look, count, isRight);
        return { isDone: wrong === undefined, now: wrong === undefined ? "" : wrong };
    };
    const differ = values => new Set(values).size;
    // With so many letters asked for
    const asked = (look, length) => look.once("asked " + length, () => {
        look.inputs()[0].write(String(length));
        look.buttons()[0].press();
        const label = strength(look);
        return { password: password(look), word: label?.text || "", color: label?.textColor };
    });
    const hasLength = length => look => ({ isDone: asked(look, length).password.length === length + 2, now: asked(look, length).password });

    // *** THE CODE, part by part
    const pageColor = ["    page.color = \"whitesmoke\";"];
    const passwordLabel = say => ["", say("    // The password and its button", "    // Şifre ve düğmesi"),
        ...make("lblPassword", "Label", { left: 60, top: 60, text: "\"\"", fontSize: 40 }),
        ...make("btnMake", "Button", { left: 60, top: 150, text: say("\"Make one\"", "\"Üret\"") }), "    btnMake.on(\"click\", makePassword);"];
    const lengthBox = say => ["", say("    // How long it is", "    // Uzunluğu"),
        ...make("txtLength", "Input", { left: 60, top: 270, width: 130, title: say("\"How many letters:\"", "\"Kaç harf:\""), text: "\"8\"" })];
    const strengthLabel = say => ["", say("    // How strong it is", "    // Ne kadar güçlü"), ...make("lblStrength", "Label", { left: 220, top: 275, text: "\"\"", fontSize: 28 })];

    const RANDOM_LETTER = "LETTERS[random(0, LETTERS.length - 1)]";
    const oneLetter = ["    lblPassword.text = " + RANDOM_LETTER + ";"];
    const letters = (many, letter) => ["    let password = \"\";", "    for (let i = 0; i < " + many + "; i++) {", "        password = password + " + letter + ";", "    }"];
    const digits = ["    password = password + pick(DIGITS) + pick(DIGITS);"];
    const shows = ["", "    lblPassword.text = password;"];
    const picks = ["    return from[random(0, from.length - 1)];"];
    const LENGTH = "    const length = basic.num(txtLength.text);";
    const says = (word, color) => ["        lblStrength.text = " + word + ";", "        lblStrength.textColor = \"" + color + "\";"];
    const saysStrength = say => ["", "    if (length < 8) {", ...says(say("\"Weak\"", "\"Zayıf\""), "tomato"), "    } else if (length < 12) {", ...says(say("\"Good\"", "\"İyi\""), "darkorange"),
        "    } else {", ...says(say("\"Strong\"", "\"Güçlü\""), "seagreen"), "    }"];

    const makePassword = lines => ({ about: ["Makes a new password", "Yeni bir şifre yapar"], name: "makePassword", lines });
    const pick = lines => ({ about: ["Gives one random letter of a text", "Bir yazıdan rastgele bir harf verir"], name: "pick", params: "from", lines });
    const program = (say, { names = ["lblPassword", "btnMake"], hasDigits = true, start = [], functions }) => LessonParts.program(say, {
        names, data: ["const LETTERS = \"" + LETTERS + "\";", ...(hasDigits ? ["const DIGITS = \"" + DIGITS + "\";"] : [])], start: [...pageColor, ...passwordLabel(say), ...start], functions,
    });
    const withLength = (say, lines) => program(say, { names: ["lblPassword", "btnMake", "txtLength"], start: lengthBox(say), functions: [pick(picks), makePassword(lines)] });
    const withStrength = (say, lines) => program(say, { names: ["lblPassword", "btnMake", "txtLength", "lblStrength"], start: [...lengthBox(say), ...strengthLabel(say)],
        functions: [pick(picks), makePassword([LENGTH, "", ...letters("length", "pick(LETTERS)"), ...digits, ...shows, ...lines])] });

    return {
        key: "password",
        name: { en: "Password maker", tr: "Şifre üretici" },
        about: { en: "Every press makes a new password that is hard to guess.", tr: "Her basışta tahmin edilmesi zor, yeni bir şifre üretir." },
        learns: { en: "A function that gives an answer", tr: "Cevap veren fonksiyon" },
        page: { width: 600, height: 420 },

        steps: [
            {
                key: "letter",
                title: { en: "A random letter", tr: "Rastgele bir harf" },
                text: [
                    { en: "`LETTERS` is a text. Its letters have numbers, like the items of a list: `LETTERS[0]` is \"a\", `LETTERS[1]` is \"b\".",
                        tr: "`LETTERS` bir yazıdır. Harflerinin, liste öğeleri gibi numarası vardır: `LETTERS[0]` \"a\", `LETTERS[1]` \"b\" olur." },
                    { en: "There are 25 letters, so the last one has the number 24: `LETTERS.length - 1`.", tr: "25 harf var, bu yüzden sonuncunun numarası 24'tür: `LETTERS.length - 1`." },
                    { en: "`random(0, LETTERS.length - 1)` picks one of the numbers.", tr: "`random(0, LETTERS.length - 1)` bu numaralardan birini seçer." },
                ],
                task: { en: "Write one random letter into `lblPassword` at every press.", tr: "Her basışta `lblPassword` içine rastgele bir harf yaz." },
                checks: [
                    { text: { en: "There is always one letter", tr: "Hep bir harf var" }, test: always(MANY, text => /^[a-z]$/.test(text)) },
                    { text: { en: "Every letter can come, the first and the last too", tr: "Her harf gelebiliyor, ilki ve sonuncusu da" }, test: look => ({ isDone: differ(made(look, MANY)) === LETTERS.length, now: differ(made(look, MANY)) + " / " + LETTERS.length }) },
                ],
                hints: [
                    { en: "The number: `random(0, LETTERS.length - 1)`. It goes between `LETTERS[` and `]`", tr: "Numara: `random(0, LETTERS.length - 1)`. `LETTERS[` ile `]` arasına girer" },
                    { en: "`lblPassword.text = LETTERS[random(0, LETTERS.length - 1)];`", tr: "`lblPassword.text = LETTERS[random(0, LETTERS.length - 1)];`" },
                ],
                goal: { left: 60, top: 60, width: 220, height: 56 },
                opening: say => program(say, { hasDigits: false, functions: [makePassword(place(say, "One random letter", "Rastgele bir harf").slice(1))] }),
                solution: say => program(say, { hasDigits: false, functions: [makePassword(oneLetter)] }),
            },
            {
                key: "eight",
                title: { en: "Eight letters", tr: "Sekiz harf" },
                text: [
                    { en: "Begin with an empty text: `let password = \"\";`. Every turn of a loop puts one more letter at its end.", tr: "Boş bir yazıyla başla: `let password = \"\";`. Döngünün her turu sonuna bir harf ekler." },
                    { en: "The letter must be picked in the loop. Picked before it, it is the same letter eight times.", tr: "Harf döngünün içinde seçilmeli. Ondan önce seçilirse sekiz kez aynı harf gelir." },
                ],
                task: { en: "Make a password of eight random letters.", tr: "Sekiz rastgele harften bir şifre yap." },
                checks: [
                    { text: { en: "It has eight letters", tr: "Sekiz harfi var" }, test: always(SOME, text => /^[a-z]{8}$/.test(text)) },
                    { text: { en: "The letters are not all the same", tr: "Harflerin hepsi aynı değil" }, test: look => ({ isDone: made(look, SOME).some(text => differ(text) > 4), now: made(look, SOME)[0] }) },
                    { text: { en: "Every press makes another one", tr: "Her basış başka bir şifre yapıyor" }, test: look => differ(made(look, SOME)) > SOME / 2 },
                ],
                hints: [
                    { en: "`for (let i = 0; i < 8; i++) {`", tr: "`for (let i = 0; i < 8; i++) {`" },
                    { en: "In it: `password = password + LETTERS[random(0, LETTERS.length - 1)];`", tr: "İçinde: `password = password + LETTERS[random(0, LETTERS.length - 1)];`" },
                    { en: "After the loop: `lblPassword.text = password;`", tr: "Döngüden sonra: `lblPassword.text = password;`" },
                ],
                opening: say => program(say, { hasDigits: false, functions: [makePassword([say("    // Eight of them, in a loop: write it here", "    // Sekiz tane, bir döngüyle: buraya yaz"), "    ", ...oneLetter])] }),
                solution: say => program(say, { hasDigits: false, functions: [makePassword([...letters("8", RANDOM_LETTER), ...shows])] }),
            },
            {
                key: "pick",
                title: { en: "A function that answers", tr: "Cevap veren fonksiyon" },
                text: [
                    { en: "The digits are picked in the same way as the letters. Do not write it twice: make a function for it.", tr: "Rakamlar da harfler gibi seçilir. Aynı şeyi iki kez yazma: ona bir fonksiyon yap." },
                    { en: "`return` gives the answer back to the place that asked. `pick(DIGITS)` then stands for a digit, `pick(LETTERS)` for a letter.",
                        tr: "`return` cevabı, soran yere geri verir. Artık `pick(DIGITS)` bir rakam, `pick(LETTERS)` bir harf demektir." },
                    { en: "`from` is the text that was given to it.", tr: "`from`, ona verilen yazıdır." },
                ],
                task: { en: "Let `pick` give one random letter of `from`. Then put two digits at the end of the password.", tr: "`pick`, `from` içinden rastgele bir harf versin. Sonra şifrenin sonuna iki rakam koy." },
                checks: [
                    { text: { en: "Two digits stand at the end", tr: "Sonunda iki rakam var" }, test: always(SOME, text => /(?:^|[^2-9])[2-9]{2}$/.test(text)) },
                    { text: { en: "Eight letters stand before them", tr: "Önünde sekiz harf var" }, test: always(SOME, text => /^[a-z]{8}(?![a-z])/.test(text)) },
                    { text: { en: "The digits change too", tr: "Rakamlar da değişiyor" }, test: look => ({ isDone: differ(made(look, SOME).map(text => text.slice(-2))) > 10, now: made(look, SOME)[0].slice(-2) }) },
                ],
                hints: [
                    { en: "In `pick`: `return from[random(0, from.length - 1)];`", tr: "`pick` içinde: `return from[random(0, from.length - 1)];`" },
                    { en: "After the loop: `password = password + pick(DIGITS) + pick(DIGITS);`", tr: "Döngüden sonra: `password = password + pick(DIGITS) + pick(DIGITS);`" },
                ],
                opening: say => program(say, { functions: [pick(place(say, "Give one of its letters back", "Harflerinden birini geri ver").slice(1)),
                    makePassword([...letters("8", RANDOM_LETTER), ...place(say, "Two digits", "İki rakam"), ...shows])] }),
                solution: say => program(say, { functions: [pick(picks), makePassword([...letters("8", "pick(LETTERS)"), ...digits, ...shows])] }),
            },
            {
                key: "length",
                title: { en: "As long as you want", tr: "İstediğin kadar uzun" },
                text: [
                    { en: "A loop can end at a number that somebody has typed. `basic.num(txtLength.text)` reads it.", tr: "Döngü, kutuya yazılan bir sayıda da bitebilir. `basic.num(txtLength.text)` onu okur." },
                    { en: "Give it a name first: `const length = ...`. Then the loop asks `i < length`.", tr: "Önce ona bir ad ver: `const length = ...`. Sonra döngü `i < length` diye sorar." },
                ],
                task: { en: "Take the count of the letters from the text box. The two digits come after them.", tr: "Harf sayısını metin kutusundan al. İki rakam yine arkasından gelsin." },
                checks: [
                    { text: { en: "4: four letters and two digits", tr: "4: dört harf ve iki rakam" }, test: hasLength(4) },
                    { text: { en: "12: twelve letters and two digits", tr: "12: on iki harf ve iki rakam" }, test: hasLength(12) },
                ],
                hints: [
                    { en: "At the top of `makePassword`: `const length = basic.num(txtLength.text);`", tr: "`makePassword` başında: `const length = basic.num(txtLength.text);`" },
                    { en: "`i < length` in the place of `i < 8`", tr: "`i < 8` yerine `i < length`" },
                ],
                opening: say => withLength(say, [say("    // The number of the text box: write it here", "    // Kutudaki sayı: buraya yaz"), "    ", ...letters("8", "pick(LETTERS)"), ...digits, ...shows]),
                solution: say => withLength(say, [LENGTH, "", ...letters("length", "pick(LETTERS)"), ...digits, ...shows]),
            },
            {
                key: "strength",
                title: { en: "How strong is it?", tr: "Ne kadar güçlü?" },
                text: [
                    { en: "A long password is hard to guess. Fewer than 8 letters are weak, 12 and more are strong.", tr: "Uzun şifreyi tahmin etmek zordur. 8 harften azı zayıftır, 12 ve üstü güçlü." },
                    { en: "Three answers need two questions: `if`, `else if` and `else`.", tr: "Üç cevap için iki soru yeter: `if`, `else if` ve `else`." },
                ],
                task: { en: "Write in `lblStrength` how strong the password is, each time in a color of its own.", tr: "Şifrenin ne kadar güçlü olduğunu `lblStrength` içine yaz; her birinin rengi başka olsun." },
                checks: [
                    {
                        text: { en: "4, 8 and 12 letters have words of their own", tr: "4, 8 ve 12 harfin sözleri ayrı" },
                        test: look => {
                            const words = [4, 8, 12].map(length => asked(look, length).word);
                            return { isDone: words.every(Boolean) && differ(words) === 3, now: words.some(Boolean) ? words.map(word => word || "–").join(", ") : "" };
                        },
                    },
                    { text: { en: "7 is like 4, 11 like 8", tr: "7 de 4 gibi, 11 de 8 gibi" }, test: look => Boolean(asked(look, 7).word) && asked(look, 7).word === asked(look, 4).word && asked(look, 11).word === asked(look, 8).word },
                    { text: { en: "Their colors differ too", tr: "Renkleri de ayrı" }, test: look => differ([4, 8, 12].map(length => asked(look, length).color)) === 3 },
                ],
                hints: [
                    { en: "`if (length < 8) {`, then `} else if (length < 12) {`, then `} else {`", tr: "`if (length < 8) {`, sonra `} else if (length < 12) {`, sonra `} else {`" },
                    { en: "In each: `lblStrength.text = \"Weak\";` and `lblStrength.textColor = \"tomato\";`", tr: "Her birinde: `lblStrength.text = \"Zayıf\";` ve `lblStrength.textColor = \"tomato\";`" },
                ],
                goal: { left: 220, top: 275, width: 120, height: 40 },
                opening: say => withStrength(say, place(say, "How strong is it", "Ne kadar güçlü")),
                solution: say => withStrength(say, saysStrength(say)),
            },
        ],

        ideas: [
            { en: "Capital letters too: `const CAPITALS = \"ABCDEFGH\";` and `pick(CAPITALS)`", tr: "Büyük harf de olsun: `const CAPITALS = \"ABCDEFGH\";` ve `pick(CAPITALS)`" },
            { en: "Put one sign into it: `pick(\"!?*+\")`", tr: "İçine bir işaret koy: `pick(\"!?*+\")`" },
            { en: "Show five passwords one under the other, at the right of the button: `left: 320` and `fontSize: 28`", tr: "Alt alta beş şifre göster, düğmenin sağında: `left: 320` ve `fontSize: 28`" },
        ],
    };

})();
