// Bismillah
// lessons/calculator/lesson.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// The calculator, from 01-basic-js-by-example/_first-coding-projects/03-basic-calculator.htm: texts and numbers, and a
// division by zero. A button is known by what it does, not by the sign on it.
var OzdenLessons = window.OzdenLessons || {};

OzdenLessons.calculator = (function () {

    const { place, make, there, rightOf, bottomOf, isApart } = LessonParts;

    // *** WHAT THE CHECKS ASK
    const box = index => look => look.inputs()[index];
    const RESULT = 2;           // the third text box
    const SUM = [12, 3];        // every operation gives another result with these two

    // What each button writes into the box of the result for two numbers
    const resultsOf = (look, [one, other]) => look.once("results " + one + " " + other, () => look.buttons().map((button, index) => {
        box(0)(look).put(String(one));
        box(1)(look).put(String(other));
        box(RESULT)(look).put("");
        look.buttons()[index].press();
        return box(RESULT)(look).text.trim();
    }));

    // A button that gives the right result for all of these. isNew: what the last button writes is said when none does
    const works = (english, turkish, pairs, calculate) => ({
        text: { en: english, tr: turkish },
        test: look => {
            const isRight = index => pairs.every(pair => Number(resultsOf(look, pair)[index] || NaN) === calculate(...pair));
            const buttons = look.buttons().map((button, index) => index);
            return { isDone: buttons.some(isRight), now: resultsOf(look, pairs[0]).at(-1) || "" };
        },
    });
    const adds = works("12 + 3 is 15", "12 + 3, 15 ediyor", [SUM, [40, 2]], (one, other) => one + other);
    const subtracts = works("12 - 3 is 9", "12 - 3, 9 ediyor", [SUM, [2, 10]], (one, other) => one - other);
    const multiplies = works("12 × 3 is 36", "12 × 3, 36 ediyor", [SUM, [7, 6]], (one, other) => one * other);
    const divides = works("12 ÷ 3 is 4", "12 ÷ 3, 4 ediyor", [SUM, [9, 2]], (one, other) => one / other);

    // WHY: a copied line may still have the name of an older button in it, and gives that one another work
    const goOn = {
        text: { en: "12 + 3 and 12 - 3 are right as before", tr: "12 + 3 ve 12 - 3 eskisi gibi doğru" },
        test: look => ({ isDone: adds.test(look).isDone && subtracts.test(look).isDone, now: resultsOf(look, SUM).slice(0, 2).join(", ") }),
    };

    const stands = count => ({
        text: { en: "The buttons do not overlap", tr: "Düğmeler üst üste değil" },
        test: look => {
            const buttons = look.buttons();
            return buttons.length >= count && buttons.every((one, i) => buttons.slice(i + 1).every(other => isApart(one, other)));
        },
    });
    const countsButtons = (count, english, turkish) => ({ text: { en: english, tr: turkish }, test: look => look.buttons().length >= count });

    // *** THE CODE, part by part
    const pageColor = ["    page.color = \"whitesmoke\";"];
    const firstNumber = say => ["", say("    // The first number", "    // Birinci sayı"),
        ...make("txtNumber1", "Input", { left: 50, top: 60, width: 130, title: say("\"Number 1:\"", "\"1. sayı:\""), text: "\"2\"" })];
    const secondNumber = say => ["", say("    // The second number", "    // İkinci sayı"),
        ...make("txtNumber2", "Input", { left: 190, top: 60, width: 130, title: say("\"Number 2:\"", "\"2. sayı:\""), text: "\"3\"" })];
    const resultBox = say => ["", say("    // The result", "    // Sonuç"),
        ...make("txtResult", "Input", { left: 50, top: 240, width: 270, title: say("\"Result:\"", "\"Sonuç:\"") })];
    const button = (name, left, sign, work) => [...make(name, "Button", { left, top: 130, width: 60, text: "\"" + sign + "\"" }), "    " + name + ".on(\"click\", " + work + ");"];
    const addButton = say => ["", say("    // The buttons", "    // Düğmeler"), ...button("btnAdd", 50, "+", "add")];
    const subtractButton = button("btnSubtract", 120, "-", "subtract");
    const multiplyButton = button("btnMultiply", 190, "×", "multiply");
    const divideButton = button("btnDivide", 260, "÷", "divide");

    const sumWith = sign => ["    txtResult.text = basic.num(txtNumber1.text) " + sign + " basic.num(txtNumber2.text);"];
    const add = lines => ({ about: ["Addition", "Toplama"], name: "add", lines });
    const subtract = { about: ["Subtraction", "Çıkarma"], name: "subtract", lines: sumWith("-") };
    const multiply = { about: ["Multiplication", "Çarpma"], name: "multiply", lines: sumWith("*") };
    const divide = lines => ({ about: ["Division", "Bölme"], name: "divide", lines });
    const divideWithQuestion = say => [
        "    if (basic.num(txtNumber2.text) === 0) {", say("        txtResult.text = \"No result\";", "        txtResult.text = \"Sonuç yok\";"),
        "    } else {", "    " + sumWith("/")[0], "    }",
    ];

    const NAMES = ["txtNumber1", "txtNumber2", "txtResult", "btnAdd", "btnSubtract", "btnMultiply", "btnDivide"];
    const program = (say, nameCount, start, functions = []) => LessonParts.program(say, { names: NAMES.slice(0, nameCount), start, functions });
    const boxes = say => [...pageColor, ...firstNumber(say), ...secondNumber(say), ...resultBox(say)];
    const withButtons = (say, ...buttons) => [...boxes(say), ...addButton(say), ...buttons.flat()];

    return {
        key: "calculator",
        name: { en: "Calculator", tr: "Hesap makinesi" },
        about: { en: "Four buttons calculate with the two numbers in the boxes.", tr: "Dört düğme, kutulardaki iki sayıyla işlem yapar." },
        learns: { en: "Functions, numbers and texts", tr: "Fonksiyon, sayı ve metin" },
        page: { width: 600, height: 420 },

        steps: [
            {
                key: "boxes",
                title: { en: "Three text boxes", tr: "Üç metin kutusu" },
                text: [
                    { en: "The first box is there. The two others are copies of it with another name and another place.",
                        tr: "İlk kutu hazır. Öbür ikisi onun kopyasıdır: adları ve yerleri değişir." },
                    { en: "The first box ends at 50 + 130 = 180. The buttons will stand between the numbers and the result, so leave room there.",
                        tr: "İlk kutu 50 + 130 = 180'de biter. Düğmeler sayılarla sonucun arasına gelecek, orada yer bırak." },
                ],
                task: { en: "Put the box of the second number beside the first one, and the box of the result under them.",
                    tr: "İkinci sayının kutusunu birincinin yanına, sonucun kutusunu altlarına koy." },
                checks: [
                    { text: { en: "Three text boxes are on the page", tr: "Sayfada üç metin kutusu var" }, test: look => ({ isDone: look.inputs().length >= 3, now: String(look.inputs().length) }) },
                    {
                        text: { en: "The two numbers are side by side", tr: "İki sayı yan yana" },
                        test: look => {
                            const [first, second] = look.inputs();
                            return { isDone: first.top === second.top && second.left >= rightOf(first), now: second.left + ", " + second.top };
                        },
                    },
                    {
                        text: { en: "The result is at least 80 px under them", tr: "Sonuç en az 80 px altlarında" },
                        test: look => {
                            const [first, , result] = look.inputs();
                            return { isDone: result.top - bottomOf(first) >= 80, now: result.top - bottomOf(first) + " px" };
                        },
                    },
                ],
                hints: [
                    { en: "The second number: `left: 190,` and `top: 60,`", tr: "İkinci sayı: `left: 190,` ve `top: 60,`" },
                    { en: "The result: `left: 50,`, `top: 240,` and `width: 270,`. It has no `text` yet.", tr: "Sonuç: `left: 50,`, `top: 240,` ve `width: 270,`. Henüz `text` değeri yok." },
                ],
                goal: { left: 190, top: 60, width: 130, height: 50 },
                opening: say => program(say, 3, [...pageColor, ...firstNumber(say), ...place(say, "The second number and the result", "İkinci sayı ve sonuç")]),
                solution: say => program(say, 3, boxes(say)),
            },
            {
                key: "add",
                title: { en: "Addition", tr: "Toplama" },
                text: [
                    { en: "What is in a box is always a text. `+` joins two texts: `\"2\" + \"3\"` is `\"23\"`.", tr: "Kutunun içindeki hep yazıdır. `+` iki yazıyı birleştirir: `\"2\" + \"3\"`, `\"23\"` olur." },
                    { en: "`basic.num(\"2\")` turns the text into the number 2. Between two numbers `+` adds: `2 + 3` is `5`.",
                        tr: "`basic.num(\"2\")` yazıdan 2 sayısını yapar. İki sayının arasında `+` toplar: `2 + 3`, `5` olur." },
                ],
                task: { en: "Write the sum of the two numbers into the box of the result.", tr: "İki sayının toplamını sonucun kutusuna yaz." },
                checks: [adds],
                hints: [
                    { en: "The two numbers: `basic.num(txtNumber1.text)` and `basic.num(txtNumber2.text)`", tr: "İki sayı: `basic.num(txtNumber1.text)` ve `basic.num(txtNumber2.text)`" },
                    { en: "The result goes into `txtResult.text`", tr: "Sonuç `txtResult.text` içine gider" },
                ],
                opening: say => program(say, 4, withButtons(say), [add(place(say, "The sum", "Toplam").slice(1))]),
                solution: say => program(say, 4, withButtons(say), [add(sumWith("+"))]),
            },
            {
                key: "subtract",
                title: { en: "Subtraction", tr: "Çıkarma" },
                text: [
                    { en: "Every operation has a button and a function of its own. Copy the ones of the addition and change them.",
                        tr: "Her işlemin kendi düğmesi ve kendi fonksiyonu olur. Toplamanınkileri kopyala ve değiştir." },
                    { en: "The button is 60 wide and stands at 50, so the next one can start at 120.", tr: "Düğme 60 genişliğinde ve 50'de duruyor; yani sonraki 120'de başlayabilir." },
                ],
                task: { en: "Make a second button that subtracts the second number from the first one.", tr: "Birinci sayıdan ikinciyi çıkaran ikinci düğmeyi yap." },
                checks: [countsButtons(2, "The second button is on the page", "İkinci düğme sayfada"), stands(2), subtracts, adds],
                hints: [
                    { en: "In `start`: `btnSubtract` with `left: 120,` and `text: \"-\",`", tr: "`start` içinde: `left: 120,` ve `text: \"-\",` ile `btnSubtract`" },
                    { en: "Under `add`: `const subtract = function () { ... };` with `-` in the place of `+`", tr: "`add` altına: `const subtract = function () { ... };`, `+` yerine `-`" },
                ],
                goal: { left: 120, top: 130, width: 60, height: 50 },
                opening: say => program(say, 5, [...withButtons(say), ...place(say, "The button of the subtraction", "Çıkarma düğmesi")],
                    [add(sumWith("+")), [...place(say, "The function of the subtraction", "Çıkarma fonksiyonu", "")]]),
                solution: say => program(say, 5, withButtons(say, subtractButton), [add(sumWith("+")), subtract]),
            },
            {
                key: "multiply-divide",
                title: { en: "Multiplication and division", tr: "Çarpma ve bölme" },
                text: [
                    { en: "In code `*` multiplies and `/` divides. What is written on the button can still be × and ÷.",
                        tr: "Kodda `*` çarpar, `/` böler. Düğmenin üstünde yine de × ve ÷ yazabilir." },
                    { en: "It is the same work twice more: a button and a function for each.", tr: "Aynı iş iki kez daha: her birine bir düğme ve bir fonksiyon." },
                ],
                task: { en: "Make the buttons of the multiplication and of the division.", tr: "Çarpma ve bölme düğmelerini yap." },
                checks: [countsButtons(4, "Four buttons are on the page", "Sayfada dört düğme var"), stands(4), multiplies, divides, goOn],
                hints: [
                    { en: "The places: `left: 190,` and `left: 260,`", tr: "Yerleri: `left: 190,` ve `left: 260,`" },
                    { en: "The functions: `multiply` and `divide`", tr: "Fonksiyonları: `multiply` ve `divide`" },
                ],
                goal: { left: 190, top: 130, width: 130, height: 50 },
                opening: say => program(say, 7, [...withButtons(say, subtractButton), ...place(say, "The two buttons", "İki düğme")],
                    [add(sumWith("+")), subtract, [...place(say, "The two functions", "İki fonksiyon", "")]]),
                solution: say => program(say, 7, withButtons(say, subtractButton, multiplyButton, divideButton), [add(sumWith("+")), subtract, multiply, divide(sumWith("/"))]),
            },
            {
                key: "zero",
                title: { en: "Division by zero", tr: "Sıfıra bölme" },
                text: [
                    { en: "Divide 12 by 0: `Infinity` comes. Divide 0 by 0: `NaN`, not a number. Nothing can be divided by zero.",
                        tr: "12'yi 0'a böl: `Infinity` (sonsuz) çıkar. 0'ı 0'a böl: `NaN`, yani sayı değil. Hiçbir sayı sıfıra bölünemez." },
                    { en: "`if (question) { ... } else { ... }` does the first part when the question is true, else the second one.",
                        tr: "`if (soru) { ... } else { ... }`: soru doğruysa ilk bölüm yapılır, değilse ikincisi." },
                    { en: "`===` asks if two values are the same. One `=` puts a value into a name.", tr: "`===` iki değer aynı mı diye sorar. Tek `=` ise bir ada değer koyar." },
                ],
                task: { en: "When the second number is 0, write \"No result\" or words of your own.", tr: "İkinci sayı 0 ise \"Sonuç yok\" ya da kendi sözünü yaz." },
                checks: [
                    {
                        text: { en: "A division by 0 says something else", tr: "0'a bölünce başka bir söz yazıyor" },
                        test: look => {
                            const words = resultsOf(look, [12, 0]);
                            const isTold = text => text !== "" && Number.isNaN(Number(text)) && text !== "NaN";
                            return { isDone: words.some(isTold), now: words.at(-1) };
                        },
                    },
                    divides,
                    { text: { en: "0 ÷ 5 is still 0", tr: "0 ÷ 5 yine 0" }, test: look => resultsOf(look, [0, 5]).filter(text => text === "0").length >= 2 },
                ],
                hints: [
                    { en: "The question: `if (basic.num(txtNumber2.text) === 0) {`", tr: "Soru: `if (basic.num(txtNumber2.text) === 0) {`" },
                    { en: "The line that divides goes between the `{ }` of `else`", tr: "Bölen satır, `else` bölümünün `{ }` arasına girer" },
                ],
                opening: say => program(say, 7, withButtons(say, subtractButton, multiplyButton, divideButton),
                    [add(sumWith("+")), subtract, multiply, divide([...sumWith("/"), ...place(say, "When the second number is 0", "İkinci sayı 0 ise")])]),
                solution: say => program(say, 7, withButtons(say, subtractButton, multiplyButton, divideButton),
                    [add(sumWith("+")), subtract, multiply, divide(divideWithQuestion(say))]),
            },
        ],

        ideas: [
            { en: "Write the whole operation: 2 + 3 = 5", tr: "Bütün işlemi yaz: 2 + 3 = 5" },
            { en: "Let the title of the result say what was done", tr: "Sonucun başlığı hangi işlemin yapıldığını söylesin" },
            { en: "A button that puts the result into the first box, to go on with it", tr: "Sonucu birinci kutuya koyan bir düğme; işlem onunla sürsün" },
        ],
    };

})();
