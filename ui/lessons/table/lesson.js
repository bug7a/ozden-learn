// Bismillah
// lessons/table/lesson.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// The multiplication table, from 01-basic-js-by-example/_first-coding-projects/02-multiplication-table.htm: a loop.
var OzdenLessons = window.OzdenLessons || {};

OzdenLessons.table = (function () {

    const { place, make, there, rightOf, numbersIn } = LessonParts;
    const LINE_COUNT = 10;

    // *** WHAT THE CHECKS ASK
    const numberBox = look => look.inputs()[0];
    const table = look => look.labels()[0];
    const button = look => look.buttons()[0];
    // The lines of the table, each as its numbers: 3 x 8 = 24 is [3, 8, 24]
    const linesOf = text => text.split("\n").filter(line => line.trim()).map(numbersIn);
    const isRight = line => line.length === 3 && line[0] * line[1] === line[2];
    const speaksOf = (line, number) => line.length === 3 && line.slice(0, 2).includes(number);

    // The table after a number is written into the box and the button is pressed
    const tableOf = (look, number) => look.once("table " + number, () => {
        numberBox(look).write(String(number));
        button(look).press();
        return table(look).text;
    });
    // The same with no press
    const typedTable = (look, number) => look.once("typed " + number, () => {
        numberBox(look).write(String(number));
        return table(look).text;
    });

    const firstLine = text => text.split("\n")[0];
    // The line of 1 for a number, as the button has written it
    const lineOfOne = number => look => {
        const [line = []] = linesOf(tableOf(look, number));
        return { isDone: isRight(line) && speaksOf(line, number) && line.includes(1), now: firstLine(tableOf(look, number)) };
    };
    const isWhole = text => {
        const lines = linesOf(text);
        return lines.length === LINE_COUNT && lines.every(isRight);
    };

    // *** THE CODE, part by part
    const pageColor = ["    page.color = \"whitesmoke\";"];
    const numberInput = say => [
        "", say("    // The number", "    // Sayı"),
        ...make("txtNumber", "Input", { left: 50, top: 60, width: 130, title: say("\"Number:\"", "\"Sayı:\""), text: "\"8\"" }),
    ];
    const tableLabel = say => ["", say("    // The table", "    // Tablo"), ...make("lblTable", "Label", { left: 250, top: 40, text: "\"1 x 8 = 8\"" })];
    const createButton = say => [
        "", say("    // The button", "    // Düğme"),
        ...make("btnCreate", "Button", { left: 50, top: 120, text: say("\"Create\"", "\"Yaz\"") }),
        "    btnCreate.on(\"click\", createTable);",
    ];
    const typing = say => ["", say("    // At every letter that is typed", "    // Kutuya her yazışta"), "    txtNumber.on(\"input\", createTable);"];
    const oneLine = ["    const result = 1 * basic.num(txtNumber.text);", "    lblTable.text = \"1 x \" + txtNumber.text + \" = \" + result;"];
    const tenLines = [
        "    lblTable.text = \"\";", "    for (let i = 1; i <= 10; i++) {",
        "        const result = i * basic.num(txtNumber.text);", "        lblTable.text = lblTable.text + i + \" x \" + txtNumber.text + \" = \" + result + \"<br>\";",
        "    }",
    ];

    const NAMES = ["txtNumber", "lblTable", "btnCreate"];
    const program = (say, nameCount, start, lines) => LessonParts.program(say, {
        names: NAMES.slice(0, nameCount), start,
        functions: lines ? [{ about: ["Writes the table of the number", "Sayının tablosunu yazar"], name: "createTable", lines }] : [],
    });
    const wholeStart = say => [...pageColor, ...numberInput(say), ...tableLabel(say), ...createButton(say)];

    return {
        key: "table",
        name: { en: "Multiplication table", tr: "Çarpım tablosu" },
        about: { en: "Writes the table of the number in the box, from 1 to 10.", tr: "Kutudaki sayının tablosunu 1'den 10'a kadar yazar." },
        learns: { en: "The same work, ten times", tr: "Aynı işi on kez yapmak" },
        page: { width: 600, height: 420 },

        steps: [
            {
                key: "number",
                title: { en: "The box of the number", tr: "Sayının kutusu" },
                text: [
                    { en: "`Input` puts a box on the page that people can write in. `width` is how wide it is.", tr: "`Input` sayfaya, içine yazı yazılabilen bir kutu koyar. `width` genişliğidir." },
                    { en: "`title` is the small text over the box. It says what is asked.", tr: "`title` kutunun üstündeki küçük yazıdır. Ne istendiğini söyler." },
                    { en: "`text` is what is in the box when the page opens.", tr: "`text`, sayfa açılınca kutunun içinde duran yazıdır." },
                ],
                task: { en: "Put a text box with a title over it and a number in it.", tr: "Başlığı ve içinde bir sayısı olan bir metin kutusu koy." },
                checks: [
                    there("There is a text box on the page", "Sayfada bir metin kutusu var", numberBox),
                    { text: { en: "It has a title", tr: "Başlığı var" }, test: look => numberBox(look).title !== "" },
                    {
                        text: { en: "A number is in it", tr: "İçinde bir sayı var" },
                        test: look => ({ isDone: /^\s*\d+\s*$/.test(numberBox(look).text), now: numberBox(look).text }),
                    },
                ],
                hints: [
                    { en: "The title needs room over the box: `top: 60,`", tr: "Başlık kutunun üstünde yer ister: `top: 60,`" },
                    { en: "`title: \"Number:\",` and `text: \"8\",`", tr: "`title: \"Sayı:\",` ve `text: \"8\",`" },
                ],
                goal: { left: 50, top: 60, width: 130, height: 50 },
                opening: say => program(say, 1, [...pageColor, ...place(say, "The number", "Sayı")]),
                solution: say => program(say, 1, [...pageColor, ...numberInput(say)]),
            },
            {
                key: "label",
                title: { en: "The place of the table", tr: "Tablonun yeri" },
                text: [
                    { en: "`Label` writes a text on the page. Nobody can type into it, only the code changes it.",
                        tr: "`Label` sayfaya bir yazı yazar. İçine kimse yazamaz, onu yalnız kod değiştirir." },
                    { en: "The box starts at 50 and is 130 wide, so it ends at 180. The table stands further right.",
                        tr: "Kutu 50'de başlar, genişliği 130'dur; yani 180'de biter. Tablo daha sağda durur." },
                ],
                task: { en: "Write the first line of the table at the right of the box: 1 x 8 = 8", tr: "Kutunun sağına tablonun ilk satırını yaz: 1 x 8 = 8" },
                checks: [
                    there("There is a label on the page", "Sayfada bir etiket var", table),
                    {
                        text: { en: "It is at the right of the box", tr: "Kutunun sağında" },
                        test: look => ({ isDone: table(look).left >= rightOf(numberBox(look)), now: "left " + table(look).left }),
                    },
                    {
                        text: { en: "The line is right", tr: "Satır doğru" },
                        test: look => {
                            const [line = []] = linesOf(table(look).text);
                            return { isDone: isRight(line), now: table(look).text };
                        },
                    },
                ],
                hints: [
                    { en: "`lblTable = Label({ ... });` with `left`, `top` and `text`", tr: "`left`, `top` ve `text` ile `lblTable = Label({ ... });`" },
                ],
                goal: { left: 250, top: 40, width: 110, height: 30 },
                opening: say => program(say, 2, [...pageColor, ...numberInput(say), ...place(say, "The table", "Tablo")]),
                solution: say => program(say, 2, [...pageColor, ...numberInput(say), ...tableLabel(say)]),
            },
            {
                key: "one-line",
                title: { en: "The line is calculated", tr: "Satırı hesapla" },
                text: [
                    { en: "`txtNumber.text` is what is in the box now. It is always a text, also when it looks like a number.",
                        tr: "`txtNumber.text` o an kutuda olan yazıdır. Sayıya benzese de hep yazıdır." },
                    { en: "`basic.num(txtNumber.text)` turns it into a number. `*` multiplies.", tr: "`basic.num(txtNumber.text)` ondan bir sayı yapar. `*` çarpar." },
                    { en: "`+` joins texts: `\"1 x \" + txtNumber.text` is `\"1 x 8\"`.", tr: "`+` yazıları birleştirir: `\"1 x \" + txtNumber.text`, `\"1 x 8\"` olur." },
                ],
                task: { en: "When the button is pressed, write the first line for the number in the box.", tr: "Düğmeye basınca kutudaki sayı için ilk satırı yaz." },
                checks: [
                    { text: { en: "The line for 5 is right", tr: "5 yazınca satır doğru" }, test: lineOfOne(5) },
                    { text: { en: "The line for 12 is right", tr: "12 yazınca satır doğru" }, test: lineOfOne(12) },
                ],
                hints: [
                    { en: "First the sum: `const result = 1 * basic.num(txtNumber.text);`", tr: "Önce çarpma: `const result = 1 * basic.num(txtNumber.text);`" },
                    { en: "Then the line: `lblTable.text = \"1 x \" + txtNumber.text + \" = \" + result;`", tr: "Sonra satır: `lblTable.text = \"1 x \" + txtNumber.text + \" = \" + result;`" },
                ],
                opening: say => program(say, 3, wholeStart(say), place(say, "The first line", "İlk satır").slice(1)),
                solution: say => program(say, 3, wholeStart(say), oneLine),
            },
            {
                key: "ten-lines",
                title: { en: "Ten lines", tr: "On satır" },
                text: [
                    { en: "A `for` loop does the same work again and again: `for (let i = 1; i <= 10; i++) { ... }`",
                        tr: "`for` döngüsü aynı işi tekrar tekrar yapar: `for (let i = 1; i <= 10; i++) { ... }`" },
                    { en: "`i` is 1 at first. `i++` makes it one more after each turn. The loop goes on while `i <= 10` is true.",
                        tr: "`i` başta 1'dir. `i++` her turdan sonra onu bir artırır. `i <= 10` doğru oldukça döngü sürer." },
                    { en: "`\"<br>\"` starts a new line. Write `i` where 1 stood, and add each line to the end of the ones before.",
                        tr: "`\"<br>\"` yeni satıra geçer. 1 yazan yerlere `i` yaz ve her satırı öncekilerin sonuna ekle." },
                ],
                task: { en: "Write all the lines of the table, from 1 to 10.", tr: "Tablonun bütün satırlarını 1'den 10'a kadar yaz." },
                checks: [
                    {
                        text: { en: "There are ten lines", tr: "On satır var" },
                        test: look => {
                            const { length } = linesOf(tableOf(look, 7));
                            return { isDone: length === LINE_COUNT, now: String(length) };
                        },
                    },
                    {
                        text: { en: "They go from 1 to 10", tr: "1'den 10'a gidiyor" },
                        test: look => {
                            const lines = linesOf(tableOf(look, 7));
                            return lines.length >= LINE_COUNT && lines.every((line, i) => line.slice(0, 2).includes(i + 1) && speaksOf(line, 7));
                        },
                    },
                    {
                        text: { en: "Every result is right", tr: "Her sonuç doğru" },
                        test: look => {
                            const lines = linesOf(tableOf(look, 7));
                            const wrong = lines.findIndex(line => !isRight(line));
                            return { isDone: lines.length > 0 && wrong < 0, now: tableOf(look, 7).split("\n")[wrong] || "" };
                        },
                    },
                    {
                        text: { en: "Another number clears the old table", tr: "Başka bir sayı eski tabloyu siliyor" },
                        test: look => {
                            const lines = tableOf(look, 7) && linesOf(tableOf(look, 9));
                            return { isDone: lines.length === LINE_COUNT && lines.every(line => speaksOf(line, 9)), now: String(lines.length) };
                        },
                    },
                ],
                hints: [
                    { en: "Empty the label before the loop: `lblTable.text = \"\";`", tr: "Döngüden önce etiketi boşalt: `lblTable.text = \"\";`" },
                    { en: "The two lines you have go into the `{ }` of the loop, with `i` in the place of 1", tr: "Yazdığın iki satır döngünün `{ }` içine girer, 1 yerine `i` gelir" },
                    { en: "To add to the end: `lblTable.text = lblTable.text + i + \" x \" + ... + \"<br>\";`", tr: "Sona eklemek için: `lblTable.text = lblTable.text + i + \" x \" + ... + \"<br>\";`" },
                ],
                opening: say => program(say, 3, wholeStart(say), [...oneLine, ...place(say, "The ten lines", "On satır")]),
                solution: say => program(say, 3, wholeStart(say), tenLines),
            },
            {
                key: "typing",
                title: { en: "While it is typed", tr: "Yazarken değişsin" },
                text: [
                    { en: "`on` listens to other things than a press too. `\"input\"` happens at every letter that is typed into a box.",
                        tr: "`on` basmaktan başka şeyleri de dinler. `\"input\"`, kutuya her yazışta olur." },
                    { en: "The function is there already: the same work can be called from two places.", tr: "Fonksiyon zaten var: aynı iş iki yerden çağrılabilir." },
                ],
                task: { en: "Let the table change while a number is typed, without a press.", tr: "Sayı yazılırken tablo, düğmeye basmadan değişsin." },
                checks: [
                    {
                        text: { en: "The table follows the box", tr: "Tablo kutuyu izliyor" },
                        test: look => {
                            const [line = []] = linesOf(typedTable(look, 6));
                            return { isDone: isWhole(typedTable(look, 6)) && speaksOf(line, 6), now: firstLine(typedTable(look, 6)) };
                        },
                    },
                    {
                        text: { en: "The button works too", tr: "Düğme de çalışıyor" },
                        test: look => {
                            numberBox(look).put("4");
                            button(look).press();
                            const lines = linesOf(table(look).text);
                            return lines.length > 0 && lines.every(line => speaksOf(line, 4));
                        },
                    },
                ],
                hints: [
                    { en: "`txtNumber.on(\"input\", createTable);`", tr: "`txtNumber.on(\"input\", createTable);`" },
                ],
                opening: say => program(say, 3, [...wholeStart(say), ...place(say, "At every letter that is typed", "Kutuya her yazışta")], tenLines),
                solution: say => program(say, 3, [...wholeStart(say), ...typing(say)], tenLines),
            },
        ],

        ideas: [
            { en: "Write only the even lines: begin with `let i = 2`, go on with `i = i + 2`", tr: "Yalnız çift satırları yaz: `let i = 2` ile başla, `i = i + 2` ile sürdür" },
            { en: "Write it up to 20: with `fontSize: 13` all the lines fit on the page", tr: "20'ye kadar yaz: `fontSize: 13` ile bütün satırlar sayfaya sığar" },
            { en: "With an empty box every line says `NaN`: not a number. Leave the table empty then: `if (txtNumber.text === \"\") return;` under `lblTable.text = \"\";`",
                tr: "Kutu boşken her satırda `NaN` yazar: sayı değil. O zaman tablo boş kalsın: `lblTable.text = \"\";` satırının altına `if (txtNumber.text === \"\") return;`" },
            { en: "Put the table of the next number beside it", tr: "Yanına bir sonraki sayının tablosunu koy" },
        ],
    };

})();
