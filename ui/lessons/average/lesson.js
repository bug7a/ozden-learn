// Bismillah
// lessons/average/lesson.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// The grade average, from 01-basic-js-by-example/_first-coding-projects/34-grade-average.htm: a list that grows.
var OzdenLessons = window.OzdenLessons || {};

OzdenLessons.average = (function () {

    const { place, make, numbersIn } = LessonParts;

    // *** WHAT THE CHECKS ASK
    // The grades go in one after the other: what the three labels show after each
    const add = (look, grade) => {
        look.inputs()[0].write(grade);
        look.buttons()[0].press();
        const [list = "", average = "", word = ""] = look.labels().map(({ text }) => text);
        return { list, average, word };
    };
    const after = (look, grades) => look.once("grades " + grades, () => grades.map(grade => add(look, grade)));
    const GRADES = ["80", "70", "91"];
    const listIs = (index, numbers) => look => ({ isDone: numbersIn(after(look, GRADES)[index].list).join() === numbers, now: after(look, GRADES)[index].list });
    const numberOf = (look, index) => numbersIn(after(look, GRADES)[index].average).pop();
    const numberIs = (index, isRight) => look => ({ isDone: isRight(numberOf(look, index)), now: after(look, GRADES)[index].average });

    // The averages 100, 85, 70, 57.5 and 46
    const FALLING = ["100", "70", "40", "20", "0"];
    const words = look => after(look, FALLING).map(({ word }) => word);
    const isNewWord = index => look => ({ isDone: Boolean(words(look)[index]) && words(look).indexOf(words(look)[index]) === index, now: words(look)[index] });
    const NO_GRADES = ["150", "-5", "", "abc"];

    // *** THE CODE, part by part
    const pageColor = ["    page.color = \"whitesmoke\";"];
    const gradeBox = say => ["", say("    // The grade", "    // Not"),
        ...make("txtGrade", "Input", { left: 60, top: 70, width: 150, title: say("\"A grade:\"", "\"Bir not:\"") }),
        ...make("btnAdd", "Button", { left: 220, top: 70, width: 110, text: say("\"Add\"", "\"Ekle\"") }), "    btnAdd.on(\"click\", addGrade);"];
    const listLabel = say => ["", say("    // All the grades", "    // Bütün notlar"), ...make("lblGrades", "Label", { left: 60, top: 150, text: "\"\"", fontSize: 24 })];
    const averageLabel = make("lblAverage", "Label", { left: 60, top: 200, text: "\"\"", fontSize: 40 });
    const wordLabel = make("lblWord", "Label", { left: 60, top: 270, text: "\"\"", fontSize: 30 });

    const adds = ["    grades.push(basic.num(txtGrade.text));", "    lblGrades.text = grades.join(\", \");"];
    const SHOW = "    showAverage();";
    const sums = ["    let total = 0;", "    for (let i = 0; i < grades.length; i++) {", "        total = total + grades[i];", "    }"];
    const saysTotal = say => ["", say("    lblAverage.text = \"Total: \" + total;", "    lblAverage.text = \"Toplam: \" + total;")];
    const divides = ["", "    const average = total / grades.length;"];
    const saysAverage = say => [say("    lblAverage.text = \"Average: \" + average;", "    lblAverage.text = \"Ortalama: \" + average;")];
    const saysRounded = say => [say("    lblAverage.text = \"Average: \" + Math.round(average * 10) / 10;", "    lblAverage.text = \"Ortalama: \" + Math.round(average * 10) / 10;")];
    const saysWord = say => ["", "    if (average >= 85) {", say("        lblWord.text = \"Very good\";", "        lblWord.text = \"Çok iyi\";"),
        "    } else if (average >= 70) {", say("        lblWord.text = \"Good\";", "        lblWord.text = \"İyi\";"),
        "    } else if (average >= 50) {", say("        lblWord.text = \"Fair\";", "        lblWord.text = \"Orta\";"),
        "    } else {", say("        lblWord.text = \"Weak\";", "        lblWord.text = \"Zayıf\";"), "    }"];
    const addsOnlyGrades = ["    const grade = basic.num(txtGrade.text);", "    if (grade >= 0 && grade <= 100) {", "        grades.push(grade);", "        lblGrades.text = grades.join(\", \");", "        showAverage();", "    }"];

    const addGrade = lines => ({ about: ["Puts the grade into the list", "Notu listeye ekler"], name: "addGrade", lines });
    const showAverage = lines => ({ about: ["Calculates with the whole list", "Bütün listeyle hesap yapar"], name: "showAverage", lines });
    const NAMES = ["txtGrade", "btnAdd", "lblGrades", "lblAverage", "lblWord"];
    const program = (say, nameCount, functions) => LessonParts.program(say, {
        names: NAMES.slice(0, nameCount), data: ["const grades = [];"],
        start: [...pageColor, ...gradeBox(say), ...listLabel(say), ...(nameCount > 3 ? averageLabel : []), ...(nameCount > 4 ? wordLabel : [])], functions,
    });
    const withAverage = (say, lines) => program(say, 4, [addGrade([...adds, SHOW]), showAverage(lines)]);
    const withWord = (say, adding, lines) => program(say, 5, [addGrade(adding), showAverage([...sums, ...divides, ...saysRounded(say), ...lines])]);

    return {
        key: "average",
        name: { en: "Grade average", tr: "Not ortalaması" },
        about: { en: "It keeps the grades in a list and calculates their average.", tr: "Notları bir listede tutar ve ortalamasını bulur." },
        learns: { en: "A list that grows", tr: "Büyüyen bir liste" },
        page: { width: 600, height: 420 },

        steps: [
            {
                key: "add",
                title: { en: "Add to the list", tr: "Listeye ekle" },
                text: [
                    { en: "`const grades = [];` is an empty list. `grades.push(80);` puts 80 at its end, and the list grows by itself.",
                        tr: "`const grades = [];` boş bir listedir. `grades.push(80);` sonuna 80 ekler, liste kendiliğinden büyür." },
                    { en: "What is typed is a text. `basic.num(txtGrade.text)` makes a number of it, so that it can be added up later.",
                        tr: "Kutuya yazılan bir yazıdır. `basic.num(txtGrade.text)` ondan sayı yapar; sonra toplanabilsin diye." },
                    { en: "`grades.join(\", \")` writes the whole list as one text, with \", \" between the items.", tr: "`grades.join(\", \")` bütün listeyi tek bir yazı yapar, aralarına \", \" koyar." },
                ],
                task: { en: "Put the typed grade into the list and write the whole list into `lblGrades`.", tr: "Yazılan notu listeye ekle, bütün listeyi `lblGrades` içine yaz." },
                checks: [
                    { text: { en: "80 is written on the page", tr: "80 sayfada yazıyor" }, test: listIs(0, "80") },
                    { text: { en: "70 comes after it", tr: "70 onun arkasına geliyor" }, test: listIs(1, "80,70") },
                    { text: { en: "91 too: the list has three grades", tr: "91 de: listede üç not var" }, test: listIs(2, "80,70,91") },
                ],
                hints: [
                    { en: "`grades.push(basic.num(txtGrade.text));`", tr: "`grades.push(basic.num(txtGrade.text));`" },
                    { en: "`lblGrades.text = grades.join(\", \");`", tr: "`lblGrades.text = grades.join(\", \");`" },
                ],
                goal: { left: 60, top: 150, width: 200, height: 34 },
                opening: say => program(say, 3, [addGrade(place(say, "Into the list, then on the page", "Önce listeye, sonra sayfaya").slice(1))]),
                solution: say => program(say, 3, [addGrade(adds)]),
            },
            {
                key: "total",
                title: { en: "Add them up", tr: "Hepsini topla" },
                text: [
                    { en: "To add up a list, begin with 0 and go through it: `total = total + grades[i];` adds one item after the other.",
                        tr: "Bir listeyi toplamak için 0'dan başla ve listeyi gez: `total = total + grades[i];` öğeleri birer birer ekler." },
                    { en: "`i < grades.length` ends the loop after the last item, however long the list is.", tr: "`i < grades.length`, liste ne kadar uzun olursa olsun, döngüyü son öğeden sonra bitirir." },
                ],
                task: { en: "Write the total of the grades into `lblAverage`.", tr: "Notların toplamını `lblAverage` içine yaz." },
                checks: [
                    { text: { en: "80 and 70 are 150", tr: "80 ile 70, 150 ediyor" }, test: numberIs(1, number => number === 150) },
                    { text: { en: "With 91 it is 241", tr: "91 ile 241" }, test: numberIs(2, number => number === 241) },
                ],
                hints: [
                    { en: "Before the loop: `let total = 0;`", tr: "Döngüden önce: `let total = 0;`" },
                    { en: "`for (let i = 0; i < grades.length; i++) {`, in it `total = total + grades[i];`", tr: "`for (let i = 0; i < grades.length; i++) {`, içinde `total = total + grades[i];`" },
                    { en: "After the loop: `lblAverage.text = \"Total: \" + total;`", tr: "Döngüden sonra: `lblAverage.text = \"Toplam: \" + total;`" },
                ],
                opening: say => withAverage(say, place(say, "Go through the list and add", "Listeyi gez ve topla").slice(1)),
                solution: say => withAverage(say, [...sums, ...saysTotal(say)]),
            },
            {
                key: "average",
                title: { en: "The average", tr: "Ortalama" },
                text: [
                    { en: "The average is the total divided by how many there are: 80 and 70 are 150, and 150 / 2 is 75.", tr: "Ortalama, toplamın not sayısına bölümüdür: 80 ile 70, 150 eder; 150 / 2 ise 75'tir." },
                    { en: "You do not have to count them: the list knows how many it has.", tr: "Notları saymana gerek yok: kaç tane olduğunu liste bilir." },
                ],
                task: { en: "Write the average in the place of the total.", tr: "Toplamın yerine ortalamayı yaz." },
                checks: [
                    { text: { en: "The average of one grade is itself: 80", tr: "Tek notun ortalaması kendisi: 80" }, test: numberIs(0, number => number === 80) },
                    { text: { en: "80 and 70: 75", tr: "80 ile 70: 75" }, test: numberIs(1, number => number === 75) },
                    { text: { en: "With 91 a little more than 80", tr: "91 ile 80'den biraz çok" }, test: numberIs(2, number => number > 80.2 && number < 80.4) },
                ],
                hints: [
                    { en: "`const average = total / grades.length;`", tr: "`const average = total / grades.length;`" },
                    { en: "`lblAverage.text = \"Average: \" + average;`", tr: "`lblAverage.text = \"Ortalama: \" + average;`" },
                ],
                opening: say => withAverage(say, [...sums, ...place(say, "The average", "Ortalama"), ...saysTotal(say)]),
                solution: say => withAverage(say, [...sums, ...divides, ...saysAverage(say)]),
            },
            {
                key: "round",
                title: { en: "Fewer digits", tr: "Daha az basamak" },
                text: [
                    { en: "80.33333333333333 is hard to read. `Math.round` makes the nearest whole number: `Math.round(80.3)` is 80.",
                        tr: "80.33333333333333 zor okunur. `Math.round` en yakın tam sayıyı verir: `Math.round(80.3)` 80'dir." },
                    { en: "To keep one digit, multiply by 10, round, then divide by 10 again: 803.33 → 803 → 80.3.", tr: "Bir basamak kalsın diye 10 ile çarp, yuvarla, sonra yine 10'a böl: 803.33 → 803 → 80.3." },
                ],
                task: { en: "Show only one digit after the point.", tr: "Noktadan sonra yalnız bir basamak göster." },
                checks: [
                    { text: { en: "The average of the three grades is 80.3", tr: "Üç notun ortalaması 80.3" }, test: numberIs(2, number => number === 80.3) },
                    { text: { en: "75 stays 75", tr: "75 yine 75" }, test: numberIs(1, number => number === 75) },
                ],
                hints: [
                    { en: "`Math.round(average * 10) / 10`", tr: "`Math.round(average * 10) / 10`" },
                    { en: "It goes into the line of the label, in the place of `average`", tr: "Etiketin satırına, `average` yerine gelir" },
                ],
                opening: say => withAverage(say, [...sums, ...divides, say("    // With one digit after the point: change this line", "    // Noktadan sonra bir basamak: bu satırı değiştir"), ...saysAverage(say)]),
                solution: say => withAverage(say, [...sums, ...divides, ...saysRounded(say)]),
            },
            {
                key: "word",
                title: { en: "In words", tr: "Bir de sözle" },
                text: [
                    { en: "`else if` asks one more question when the one before it was not true. So one of many can be chosen.",
                        tr: "`else if`, önceki soru doğru değilse bir soru daha sorar. Böylece birçok sözden biri seçilir." },
                    { en: "The first one that is true wins, the rest is not asked. So begin with the highest.", tr: "İlk doğru olan kazanır, gerisi sorulmaz. Bu yüzden en yüksekten başla." },
                ],
                task: { en: "Write a word into `lblWord`: one from 85 up, another one from 70, a third one from 50, and one for the rest.", tr: "`lblWord` içine bir söz yaz: 85 ve üstüne bir söz, 70 ve üstüne başka bir söz, 50 ve üstüne bir üçüncüsü, kalanlara da bir söz." },
                checks: [
                    { text: { en: "100 and 85 have the same word", tr: "100 ile 85'in sözü aynı" }, test: look => ({ isDone: Boolean(words(look)[0]) && words(look)[0] === words(look)[1], now: words(look)[1] }) },
                    { text: { en: "70 has another one", tr: "70'in sözü başka" }, test: isNewWord(2) },
                    { text: { en: "57.5 has a third one", tr: "57.5'inki üçüncü bir söz" }, test: isNewWord(3) },
                    { text: { en: "46 has the last one", tr: "46'nınki sonuncusu" }, test: isNewWord(4) },
                ],
                hints: [
                    { en: "`if (average >= 85) {`, then `} else if (average >= 70) {`", tr: "`if (average >= 85) {`, sonra `} else if (average >= 70) {`" },
                    { en: "`} else if (average >= 50) {`, and `} else {` for the rest", tr: "`} else if (average >= 50) {`, kalanlar için `} else {`" },
                    { en: "In each of them one line: `lblWord.text = \"Good\";`", tr: "Her birinin içinde bir satır: `lblWord.text = \"İyi\";`" },
                ],
                goal: { left: 60, top: 270, width: 160, height: 42 },
                opening: say => withWord(say, [...adds, SHOW], place(say, "A word for the average", "Ortalama için bir söz")),
                solution: say => withWord(say, [...adds, SHOW], saysWord(say)),
            },
            {
                key: "only-grades",
                title: { en: "Only a grade", tr: "Yalnız not girsin" },
                text: [
                    { en: "Add an empty box: the average becomes `NaN`, not a number. Or add 150: no one has such a grade.", tr: "Kutu boşken ekle: ortalama `NaN` olur, yani sayı değil. Ya da 150 ekle: öyle bir not yok." },
                    { en: "`&&` means and: `grade >= 0 && grade <= 100` is true only when both are true. For `NaN` no question is true.",
                        tr: "`&&` ve demektir: `grade >= 0 && grade <= 100` yalnız ikisi de doğruysa doğrudur. `NaN` için hiçbir soru doğru değildir." },
                ],
                task: { en: "Take only the grades from 0 to 100 into the list.", tr: "Listeye yalnız 0 ile 100 arasındaki notları al." },
                checks: [
                    {
                        text: { en: "150, -5, an empty box and abc do not come in", tr: "150, -5, boş kutu ve abc listeye girmiyor" },
                        test: look => {
                            const views = after(look, ["80", ...NO_GRADES]);
                            const wrong = views.find(({ list }) => numbersIn(list).join() !== "80" || /[a-z]/i.test(list));
                            return { isDone: !wrong, now: wrong?.list || "" };
                        },
                    },
                    { text: { en: "0 and 100 do", tr: "0 ile 100 giriyor" }, test: look => ({ isDone: numbersIn(after(look, ["0", "100"])[1].list).slice(-2).join() === "0,100", now: after(look, ["0", "100"])[1].list }) },
                ],
                hints: [
                    { en: "First give it a name: `const grade = basic.num(txtGrade.text);`", tr: "Önce ona bir ad ver: `const grade = basic.num(txtGrade.text);`" },
                    { en: "`if (grade >= 0 && grade <= 100) {`: the three lines go into it", tr: "`if (grade >= 0 && grade <= 100) {`: üç satır onun içine girer" },
                ],
                opening: say => withWord(say, [say("    // Is it from 0 to 100: write it here", "    // 0 ile 100 arasında mı: buraya yaz"), "    ", ...adds, SHOW], saysWord(say)),
                solution: say => withWord(say, addsOnlyGrades, saysWord(say)),
            },
        ],

        ideas: [
            { en: "Empty the box after each grade: `txtGrade.text = \"\";`", tr: "Her nottan sonra kutuyu boşalt: `txtGrade.text = \"\";`" },
            { en: "A button that takes the last grade out: `grades.pop();`", tr: "Son notu geri alan bir düğme: `grades.pop();`" },
            { en: "Paint the average: green from 50, red below", tr: "Ortalamayı boya: 50 ve üstü yeşil, altı kırmızı" },
        ],
    };

})();
