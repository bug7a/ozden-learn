// Bismillah
// lessons/letters/lesson.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// The letter counter, from 01-basic-js-by-example/_first-coding-projects/36-character-counter.htm: the length of a text,
// first as a number, then as a line on the page.
var OzdenLessons = window.OzdenLessons || {};

OzdenLessons.letters = (function () {

    const { place, make, there, bottomOf, numbersIn } = LessonParts;
    const MOST = 40;
    const LINE = 400;           // px: the line of a full message, as wide as the text box

    // *** WHAT THE CHECKS ASK
    const box = look => look.inputs()[0];
    const count = look => look.labels()[0];
    const line = look => look.boxes()[0];
    const message = length => "abcd efghi".repeat(9).slice(0, length);
    const seen = look => ({ said: count(look).text, color: count(look).textColor, width: line(look)?.width, paint: line(look)?.color });

    // What the page shows with this text in the box
    const typed = (look, text) => look.once("typed " + text, () => {
        box(look).write(text);
        return seen(look);
    });
    const saysAfter = (text, number) => look => ({ isDone: numbersIn(typed(look, text).said)[0] === number, now: typed(look, text).said });
    const widthText = (look, length) => line(look) ? typed(look, message(length)).width + " px" : "";
    // A long message, then a short one
    const mended = look => look.once("mended", () => {
        box(look).write(message(MOST + 20));
        box(look).write(message(4));
        return seen(look);
    });

    // *** THE CODE, part by part
    const pageColor = ["    page.color = \"whitesmoke\";"];
    const messageBox = say => ["", say("    // The message and its number", "    // Mesaj ve sayısı"),
        ...make("txtMessage", "Input", { left: 100, top: 90, width: 400, title: say("\"Your message:\"", "\"Mesajın:\"") })];
    const countLabel = make("lblCount", "Label", { left: 100, top: 150, text: "\"0\"", fontSize: 30 });
    const growingLine = say => ["", say("    // The line grows with the message", "    // Çizgi mesajla uzar"),
        ...make("boxLine", "Box", { left: 100, top: 210, width: 0, height: 12, color: "\"mediumseagreen\"" })];
    const listens = say => ["", say("    // At every letter that is typed", "    // Kutuya her yazışta"), "    txtMessage.on(\"input\", countLetters);"];
    const AT_ONCE = "    countLetters();";
    const saysLength = ["    lblCount.text = txtMessage.text.length;"];
    const saysLeft = say => [say("    lblCount.text = MOST - txtMessage.text.length + \" letters left\";", "    lblCount.text = MOST - txtMessage.text.length + \" harf kaldı\";")];
    const drawsLine = ["    boxLine.width = txtMessage.text.length * 10;"];
    const warns = ["", "    if (txtMessage.text.length > MOST) {", "        lblCount.textColor = \"tomato\";", "        boxLine.color = \"tomato\";", "        boxLine.width = 400;",
        "    } else {", "        lblCount.textColor = \"black\";", "        boxLine.color = \"mediumseagreen\";", "    }"];

    const countLetters = lines => ({ about: ["Counts the letters of the message", "Mesajın harflerini sayar"], name: "countLetters", lines });
    const program = (say, { names = ["txtMessage", "lblCount"], hasMost = true, start, count: lines }) => LessonParts.program(say, {
        names, data: hasMost ? ["const MOST = " + MOST + ";"] : [], start: [...pageColor, ...start], functions: lines ? [countLetters(lines)] : [],
    });
    const LINE_NAMES = ["txtMessage", "lblCount", "boxLine"];
    const withLine = (say, lines) => program(say, { names: LINE_NAMES, start: [...messageBox(say), ...countLabel, ...growingLine(say), ...listens(say), AT_ONCE], count: lines });

    return {
        key: "letters",
        name: { en: "Letter counter", tr: "Harf sayacı" },
        about: { en: "It counts the letters of a message while it is typed and says how many are left.", tr: "Mesaj yazılırken harflerini sayar ve kaç harf kaldığını söyler." },
        learns: { en: "The length of a text", tr: "Yazının uzunluğu" },
        page: { width: 600, height: 420 },

        steps: [
            {
                key: "message",
                title: { en: "The message", tr: "Mesaj" },
                text: [
                    { en: "`Input` makes a text box, `Label` a text that only the code changes.", tr: "`Input` bir metin kutusu yapar, `Label` ise yalnız kodun değiştirdiği bir yazı." },
                    { en: "With no size a text box is 270 px wide. A message needs more room: give it a `width`.", tr: "Boyu verilmezse metin kutusu 270 px genişliğindedir. Mesaja daha çok yer gerekir: `width` ver." },
                ],
                task: { en: "Put a wide text box on the page, and a label under it that says 0.", tr: "Sayfaya geniş bir metin kutusu, altına da 0 yazan bir etiket koy." },
                checks: [
                    there("The text box is on the page", "Metin kutusu sayfada", box),
                    { text: { en: "It is at least 300 px wide", tr: "Genişliği en az 300 px" }, test: look => ({ isDone: box(look).width >= 300, now: box(look).width + " px" }) },
                    {
                        text: { en: "A label under it says 0", tr: "Altındaki etikette 0 yazıyor" },
                        test: look => ({ isDone: count(look).text === "0" && count(look).top >= bottomOf(box(look)), now: count(look).text + " · top " + count(look).top }),
                    },
                ],
                hints: [
                    { en: "`txtMessage = Input({ ... });` with `left: 100,`, `top: 90,` and `width: 400,`", tr: "`left: 100,`, `top: 90,` ve `width: 400,` ile `txtMessage = Input({ ... });`" },
                    { en: "`lblCount = Label({ ... });` with `left: 100,`, `top: 150,` and `text: \"0\",`", tr: "`left: 100,`, `top: 150,` ve `text: \"0\",` ile `lblCount = Label({ ... });`" },
                ],
                goal: { left: 100, top: 90, width: 400, height: 50 },
                opening: say => program(say, { hasMost: false, start: place(say, "The text box and the label", "Metin kutusu ve etiket") }),
                solution: say => program(say, { hasMost: false, start: [...messageBox(say), ...countLabel] }),
            },
            {
                key: "count",
                title: { en: "How many letters?", tr: "Kaç harf?" },
                text: [
                    { en: "Every text knows its length: `\"Hello\".length` is 5. A space is a letter too.", tr: "Her yazı uzunluğunu bilir: `\"Merhaba\".length` 7'dir. Boşluk da bir harf sayılır." },
                    { en: "`txtMessage.text` is what is in the box now, so `txtMessage.text.length` is how long it is.", tr: "`txtMessage.text` o an kutuda olandır; `txtMessage.text.length` de onun uzunluğudur." },
                    { en: "`\"input\"` happens at every letter that is typed.", tr: "`\"input\"`, kutuya her yazışta olur." },
                ],
                task: { en: "Call `countLetters` at every letter, and write the length into the label.", tr: "Her yazışta `countLetters` çağrılsın, etikete uzunluğu yazsın." },
                checks: [
                    { text: { en: "After \"abc\" it says 3", tr: "\"abc\" yazınca 3" }, test: saysAfter("abc", 3) },
                    { text: { en: "A space counts too: \"a b c d\" is 7", tr: "Boşluk da sayılıyor: \"a b c d\" 7" }, test: saysAfter("a b c d", 7) },
                    { text: { en: "When the box is emptied it says 0", tr: "Kutu boşalınca 0" }, test: saysAfter("", 0) },
                ],
                hints: [
                    { en: "In `start`: `txtMessage.on(\"input\", countLetters);`", tr: "`start` içinde: `txtMessage.on(\"input\", countLetters);`" },
                    { en: "In `countLetters`: `lblCount.text = txtMessage.text.length;`", tr: "`countLetters` içinde: `lblCount.text = txtMessage.text.length;`" },
                ],
                opening: say => program(say, { hasMost: false, start: [...messageBox(say), ...countLabel, ...place(say, "At every letter that is typed", "Kutuya her yazışta")], count: place(say, "The length", "Uzunluğu").slice(1) }),
                solution: say => program(say, { hasMost: false, start: [...messageBox(say), ...countLabel, ...listens(say)], count: saysLength }),
            },
            {
                key: "left",
                title: { en: "How many are left?", tr: "Kaç harf kaldı?" },
                text: [
                    { en: "`const MOST = 40;` at the top is the longest message. A number that has a name is changed in one place.",
                        tr: "En üstteki `const MOST = 40;` en uzun mesajdır. Adı olan bir sayı tek yerden değiştirilir." },
                    { en: "The label must be right before anything is typed too. A function can be called by the code itself: `countLetters();`",
                        tr: "Etiket, daha hiçbir şey yazılmadan da doğru olmalı. Bir fonksiyonu kod da çağırabilir: `countLetters();`" },
                ],
                task: { en: "Write how many letters are left, from the first moment.", tr: "Kaç harf kaldığını yaz, ilk andan başlayarak." },
                checks: [
                    {
                        text: { en: "Before anything is typed it says 40", tr: "Daha bir şey yazılmadan 40" },
                        test: look => look.once("first", () => ({ isDone: numbersIn(count(look).text)[0] === MOST, now: count(look).text })),
                    },
                    { text: { en: "After \"abc\" it says 37", tr: "\"abc\" yazınca 37" }, test: saysAfter("abc", MOST - 3) },
                    { text: { en: "After 40 letters it says 0", tr: "40 harften sonra 0" }, test: saysAfter(message(MOST), 0) },
                ],
                hints: [
                    { en: "What is left: `MOST - txtMessage.text.length`", tr: "Kalan: `MOST - txtMessage.text.length`" },
                    { en: "With a word after it: `MOST - txtMessage.text.length + \" letters left\"`", tr: "Arkasına bir söz: `MOST - txtMessage.text.length + \" harf kaldı\"`" },
                    { en: "At the end of `start`: `countLetters();`", tr: "`start` sonunda: `countLetters();`" },
                ],
                opening: say => program(say, { start: [...messageBox(say), ...countLabel, ...listens(say), ...place(say, "Count once at the beginning", "Baştan bir kez say")], count: saysLength }),
                solution: say => program(say, { start: [...messageBox(say), ...countLabel, ...listens(say), AT_ONCE], count: saysLeft(say) }),
            },
            {
                key: "line",
                title: { en: "A line that grows", tr: "Uzayan çizgi" },
                text: [
                    { en: "A `Box` with a small `height` is a line. Its `width` can change at any time.", tr: "`height` değeri küçük bir `Box`, bir çizgidir. `width` değeri her an değişebilir." },
                    { en: "10 px for each letter: 40 letters are 400 px, as wide as the text box.", tr: "Her harfe 10 px: 40 harf 400 px eder, metin kutusu kadar." },
                ],
                task: { en: "Put a line under the number that grows by 10 px with every letter.", tr: "Sayının altına, her harfte 10 px uzayan bir çizgi koy." },
                checks: [
                    { text: { en: "There is a line under the number", tr: "Sayının altında bir çizgi var" }, test: look => Boolean(line(look)) && line(look).top >= bottomOf(count(look)) - 10 },
                    { text: { en: "With 20 letters it is 200 px", tr: "20 harfte 200 px" }, test: look => ({ isDone: typed(look, message(20)).width === LINE / 2, now: widthText(look, 20) }) },
                    { text: { en: "With 40 letters it is 400 px", tr: "40 harfte 400 px" }, test: look => ({ isDone: typed(look, message(MOST)).width === LINE, now: widthText(look, MOST) }) },
                ],
                hints: [
                    { en: "`boxLine = Box({ ... });` with `left: 100,`, `top: 210,`, `width: 0,`, `height: 12,` and a `color`", tr: "`left: 100,`, `top: 210,`, `width: 0,`, `height: 12,` ve bir `color` ile `boxLine = Box({ ... });`" },
                    { en: "In `countLetters`: `boxLine.width = txtMessage.text.length * 10;`", tr: "`countLetters` içinde: `boxLine.width = txtMessage.text.length * 10;`" },
                ],
                goal: { left: 100, top: 210, width: 400, height: 12 },
                opening: say => program(say, { names: LINE_NAMES, start: [...messageBox(say), ...countLabel, ...place(say, "The line", "Çizgi"), ...listens(say), AT_ONCE],
                    count: [...saysLeft(say), ...place(say, "The width of the line", "Çizginin genişliği")] }),
                solution: say => withLine(say, [...saysLeft(say), ...drawsLine]),
            },
            {
                key: "too-long",
                title: { en: "Too long", tr: "Çok uzun" },
                text: [
                    { en: "`if (question) { ... } else { ... }`: the first part when the question is true, else the second.", tr: "`if (soru) { ... } else { ... }`: soru doğruysa ilk bölüm, değilse ikincisi yapılır." },
                    { en: "The `else` gives the first colors back. Without it the page stays red after the message is short again.", tr: "`else` ilk renkleri geri verir. O olmazsa mesaj kısalınca da sayfa kırmızı kalır." },
                ],
                task: { en: "After 40 letters paint the number and the line in another color, and let the line stop at 400 px.", tr: "40 harften sonra sayıyı ve çizgiyi başka renge boya, çizgi 400 px'te dursun." },
                checks: [
                    { text: { en: "Until 40 letters the colors stay", tr: "40 harfe kadar renkler aynı" }, test: look => typed(look, message(MOST)).color === typed(look, "abc").color && typed(look, message(MOST)).paint === typed(look, "abc").paint },
                    { text: { en: "With 41 letters both have another color", tr: "41 harfte ikisinin de rengi değişiyor" }, test: look => typed(look, message(MOST + 1)).color !== typed(look, "abc").color && typed(look, message(MOST + 1)).paint !== typed(look, "abc").paint },
                    { text: { en: "With 60 letters the line is still 400 px", tr: "60 harfte çizgi yine 400 px" }, test: look => ({ isDone: typed(look, message(MOST + 20)).width === LINE, now: widthText(look, MOST + 20) }) },
                    {
                        text: { en: "When it is short again the first colors are back", tr: "Mesaj kısalınca ilk renkler geri geliyor" },
                        test: look => typed(look, message(MOST + 1)).color !== mended(look).color && mended(look).color === typed(look, "abc").color && mended(look).paint === typed(look, "abc").paint,
                    },
                ],
                hints: [
                    { en: "`if (txtMessage.text.length > MOST) {`", tr: "`if (txtMessage.text.length > MOST) {`" },
                    { en: "In it: `lblCount.textColor = \"tomato\";`, `boxLine.color = \"tomato\";` and `boxLine.width = 400;`", tr: "İçinde: `lblCount.textColor = \"tomato\";`, `boxLine.color = \"tomato\";` ve `boxLine.width = 400;`" },
                    { en: "In `else` the first two colors again", tr: "`else` içinde yine ilk iki renk" },
                ],
                opening: say => withLine(say, [...saysLeft(say), ...drawsLine, ...place(say, "Is it too long", "Çok mu uzun")]),
                solution: say => withLine(say, [...saysLeft(say), ...drawsLine, ...warns]),
            },
        ],

        ideas: [
            { en: "Count the words too: `split(\" \")` cuts a text at its spaces and gives a list", tr: "Kelimeleri de say: `split(\" \")` bir yazıyı boşluklarından böler, liste verir" },
            { en: "Write \"20 letters too many\" when it is too long", tr: "Mesaj çok uzunsa \"20 harf fazla\" yaz" },
            { en: "Let the line turn gold when only 10 letters are left", tr: "Yalnız 10 harf kalınca çizgi altın rengi olsun" },
        ],
    };

})();
