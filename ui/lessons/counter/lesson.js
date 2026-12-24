// Bismillah
// lessons/counter/lesson.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// The counter, from 01-basic-js-by-example/_first-coding-projects/06-counter.htm: loop() runs every second.
var OzdenLessons = window.OzdenLessons || {};

OzdenLessons.counter = (function () {

    const { place, make, there, bottomOf } = LessonParts;
    const LIMIT = 10;

    // *** WHAT THE CHECKS ASK
    const number = look => look.labels()[0];
    const button = look => look.buttons()[0];

    // The number and its color as the seconds go by, then after a press on the button and one second later
    const play = look => look.once("play", () => {
        const seen = () => ({ text: number(look).text, color: number(look).textColor });
        const seconds = [seen()];
        for (let i = 0; i <= LIMIT; i++) {
            look.wait(1);
            seconds.push(seen());
        }
        button(look)?.press();
        const reset = seen();
        look.wait(1);
        return { seconds, reset, after: seen() };
    });
    const textAt = second => look => ({ isDone: play(look).seconds[second].text === String(second), now: play(look).seconds[second].text });

    // *** THE CODE, part by part
    const pageColor = ["    page.color = \"lightblue\";"];
    const numberLabel = say => ["", say("    // The number", "    // Sayı"),
        ...make("lblCount", "Label", { left: 200, top: 100, width: 200, text: "\"0\"", fontSize: 80, textAlign: "\"center\"" })];
    const resetButton = say => ["", say("    // Back to zero", "    // Sıfırla"),
        ...make("btnReset", "Button", { left: 235, top: 240, text: say("\"Reset\"", "\"Sıfırla\"") }), "    btnReset.on(\"click\", resetCount);"];
    const counts = ["    count = count + 1;", "    lblCount.text = count;"];
    const toZero = ["    count = 0;", "    lblCount.text = count;"];
    const paints = ["", "    if (count >= 10) {", "        lblCount.textColor = \"tomato\";", "    }"];
    const paintsBack = ["    lblCount.textColor = \"black\";"];
    const loop = lines => ({ about: ["Runs every second", "Her saniye çalışır"], name: "loop", lines });
    const resetCount = lines => ({ about: ["Back to zero", "Sıfırdan başlatır"], name: "resetCount", lines });

    const COUNT = "let count = 0;";
    const program = (say, names, start, functions = []) => LessonParts.program(say, { names, start: [...pageColor, ...start], functions });

    return {
        key: "counter",
        name: { en: "Counter", tr: "Sayaç" },
        about: { en: "The number grows by one every second, the button takes it back to zero.", tr: "Sayı her saniye bir artar, düğme onu sıfıra döndürür." },
        learns: { en: "Code that runs every second", tr: "Her saniye çalışan kod" },
        page: { width: 600, height: 420 },

        steps: [
            {
                key: "number",
                title: { en: "A large zero", tr: "Kocaman bir sıfır" },
                text: [
                    { en: "`Label` writes a text on the page. `fontSize` is how large its letters are, in pixels.", tr: "`Label` sayfaya bir yazı yazar. `fontSize` harflerin boyudur, piksel olarak." },
                    { en: "`textAlign: \"center\"` puts the text into the middle of the `width` of the label. So it stays in the middle when it grows from 9 to 10.",
                        tr: "`textAlign: \"center\"` yazıyı etiketin `width` değerinin ortasına koyar. Böylece 9'dan 10'a geçince de ortada kalır." },
                ],
                task: { en: "Write a 0 of at least 40 px in the middle of the page.", tr: "Sayfanın ortasına en az 40 px boyunda bir 0 yaz." },
                checks: [
                    there("There is a label on the page", "Sayfada bir etiket var", number),
                    { text: { en: "It says 0", tr: "Üstünde 0 yazıyor" }, test: look => ({ isDone: number(look).text === "0", now: number(look).text }) },
                    { text: { en: "Its letters are at least 40 px high", tr: "Harfleri en az 40 px" }, test: look => ({ isDone: number(look).fontSize >= 40, now: number(look).fontSize + " px" }) },
                ],
                hints: [
                    { en: "`lblCount = Label({ ... });` with `left: 200,`, `top: 100,` and `width: 200,`", tr: "`left: 200,`, `top: 100,` ve `width: 200,` ile `lblCount = Label({ ... });`" },
                    { en: "Then `text: \"0\",`, `fontSize: 80,` and `textAlign: \"center\",`", tr: "Sonra `text: \"0\",`, `fontSize: 80,` ve `textAlign: \"center\",`" },
                ],
                goal: { left: 200, top: 100, width: 200, height: 110 },
                opening: say => program(say, ["lblCount"], place(say, "The number", "Sayı")),
                solution: say => program(say, ["lblCount"], numberLabel(say)),
            },
            {
                key: "loop",
                title: { en: "Every second", tr: "Her saniye" },
                text: [
                    { en: "`loop` is a name that basic.js knows, like `start`: it runs that function every second by itself.",
                        tr: "`loop`, `start` gibi, basic.js'in bildiği bir addır: o fonksiyonu her saniye kendiliğinden çalıştırır." },
                    { en: "`let count = 0;` keeps the number. `count = count + 1;` takes it, adds 1 and puts it back.",
                        tr: "`let count = 0;` sayıyı tutar. `count = count + 1;` onu alır, 1 ekler ve yerine koyar." },
                    { en: "The label does not know the number: after each change it must be written again.", tr: "Etiket sayıyı bilmez: her değişiklikten sonra yeniden yazılır." },
                ],
                task: { en: "Let the number grow by one every second.", tr: "Sayı her saniye bir artsın." },
                checks: [
                    { text: { en: "It is 1 after one second", tr: "Bir saniye sonra 1" }, test: textAt(1) },
                    { text: { en: "It is 5 after five seconds", tr: "Beş saniye sonra 5" }, test: textAt(5) },
                ],
                hints: [
                    { en: "Two lines in `loop`: first the number, then the label", tr: "`loop` içinde iki satır: önce sayı, sonra etiket" },
                    { en: "`lblCount.text = count;`", tr: "`lblCount.text = count;`" },
                ],
                opening: say => program(say, ["lblCount", COUNT], numberLabel(say), [loop(place(say, "One more", "Bir artır").slice(1))]),
                solution: say => program(say, ["lblCount", COUNT], numberLabel(say), [loop(counts)]),
            },
            {
                key: "reset",
                title: { en: "Back to zero", tr: "Sıfırla" },
                text: [
                    { en: "The button only has to change `count` and write it. The loop goes on from there by itself.",
                        tr: "Düğmenin tek işi `count` değerini değiştirip yazmaktır. Döngü oradan kendiliğinden sürer." },
                    { en: "When only the label is changed, the old number comes back a second later.", tr: "Yalnız etiket değişirse, bir saniye sonra eski sayı geri gelir." },
                ],
                task: { en: "Put a button under the number that starts it from zero again.", tr: "Sayının altına onu yeniden sıfırdan başlatan bir düğme koy." },
                checks: [
                    there("The button is on the page", "Düğme sayfada", button),
                    { text: { en: "It is under the number", tr: "Sayının altında" }, test: look => ({ isDone: button(look).top >= bottomOf(number(look)), now: "top " + button(look).top }) },
                    { text: { en: "A press makes it 0", tr: "Basınca 0 oluyor" }, test: look => ({ isDone: Boolean(button(look)) && play(look).reset.text === "0", now: play(look).reset.text }) },
                    { text: { en: "A second later it is 1", tr: "Bir saniye sonra 1" }, test: look => ({ isDone: play(look).after.text === "1", now: play(look).after.text }) },
                ],
                hints: [
                    { en: "The button: `left: 235,` and `top: 240,`, then `btnReset.on(\"click\", resetCount);`", tr: "Düğme: `left: 235,` ve `top: 240,`, sonra `btnReset.on(\"click\", resetCount);`" },
                    { en: "In `resetCount`: `count = 0;`, then the label", tr: "`resetCount` içinde: `count = 0;`, sonra etiket" },
                ],
                goal: { left: 235, top: 240, width: 130, height: 50 },
                opening: say => program(say, ["lblCount", "btnReset", COUNT], [...numberLabel(say), ...place(say, "The button", "Düğme")],
                    [loop(counts), resetCount(place(say, "The number and the label", "Sayı ve etiket").slice(1))]),
                solution: say => program(say, ["lblCount", "btnReset", COUNT], [...numberLabel(say), ...resetButton(say)], [loop(counts), resetCount(toZero)]),
            },
            {
                key: "color",
                title: { en: "Ten seconds are over", tr: "On saniye doldu" },
                text: [
                    { en: "`if (question) { ... }` does its lines only when the question is true.", tr: "`if (soru) { ... }` içindekileri yalnız soru doğruysa yapar." },
                    { en: "`count >= 10` asks: is it 10 or more? `textColor` is the color of the letters.", tr: "`count >= 10` şunu sorar: 10 ya da daha büyük mü? `textColor` harflerin rengidir." },
                    { en: "The button now has one more thing to put back: the color.", tr: "Artık düğmenin geri alacağı bir şey daha var: renk." },
                ],
                task: { en: "Paint the number when it reaches 10. The button gives it the first color back.", tr: "Sayıyı 10 olunca boya. Düğme ilk rengini geri versin." },
                checks: [
                    { text: { en: "Nothing changes until 9", tr: "9'a kadar renk aynı" }, test: look => play(look).seconds[9].color === play(look).seconds[1].color },
                    { text: { en: "At 10 it has another color", tr: "10'da rengi değişiyor" }, test: look => play(look).seconds[LIMIT].color !== play(look).seconds[LIMIT - 1].color },
                    {
                        text: { en: "After the button it has the old color", tr: "Düğmeden sonra eski renginde" },
                        test: look => play(look).seconds[LIMIT].color !== play(look).after.color && play(look).after.text === "1",
                    },
                ],
                hints: [
                    { en: "In `loop`: `if (count >= 10) {`, in it `lblCount.textColor = \"tomato\";`", tr: "`loop` içinde: `if (count >= 10) {`, onun içinde `lblCount.textColor = \"tomato\";`" },
                    { en: "In `resetCount`: `lblCount.textColor = \"black\";`", tr: "`resetCount` içinde: `lblCount.textColor = \"black\";`" },
                ],
                opening: say => program(say, ["lblCount", "btnReset", COUNT], [...numberLabel(say), ...resetButton(say)],
                    [loop([...counts, ...place(say, "Is it 10 or more", "10 ya da daha büyük mü")]), resetCount([...toZero, ...place(say, "The first color", "İlk rengi")])]),
                solution: say => program(say, ["lblCount", "btnReset", COUNT], [...numberLabel(say), ...resetButton(say)], [loop([...counts, ...paints]), resetCount([...toZero, ...paintsBack])]),
            },
        ],

        ideas: [
            { en: "Count down from 10 and say \"Go!\" at 0", tr: "10'dan geriye say, 0 olunca \"Başla!\" yaz" },
            { en: "Count twice as fast: `setLoopTimer(500);` in `start`", tr: "İki kat hızlı say: `start` içinde `setLoopTimer(500);`" },
            { en: "Let the page change its color every second", tr: "Sayfanın rengi her saniye değişsin" },
        ],
    };

})();
