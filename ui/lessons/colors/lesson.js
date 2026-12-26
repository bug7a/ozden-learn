// Bismillah
// lessons/colors/lesson.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// The color dictionary, from 01-basic-js-by-example/_first-coding-projects/10-color-dictionary.htm: search in a list.
// The Turkish code looks up the Turkish word, the English code the English one: the checks take both ways.
var OzdenLessons = window.OzdenLessons || {};

OzdenLessons.colors = (function () {

    const { place, make } = LessonParts;
    // The colors of the list, as the browser says them
    const COLORS = [
        { turkish: "kırmızı", english: "red", seen: "rgb(255, 0, 0)" }, { turkish: "mavi", english: "blue", seen: "rgb(0, 0, 255)" },
        { turkish: "sarı", english: "yellow", seen: "rgb(255, 255, 0)" }, { turkish: "yeşil", english: "green", seen: "rgb(0, 128, 0)" },
        { turkish: "siyah", english: "black", seen: "rgb(0, 0, 0)" },
    ];
    const NOT_THERE = "qwerty";

    // *** WHAT THE CHECKS ASK
    const lines = look => (look.labels()[0]?.text || "").split("\n").map(line => line.trim()).filter(Boolean);
    const resultText = look => look.labels()[1]?.text || "";

    // What the page answers to a word
    const search = (look, word) => look.once("search " + word, () => {
        look.labels()[1]?.put("");
        look.inputs()[0].write(word);
        look.buttons()[0].press();
        return { text: resultText(look), boxes: look.boxes().map(box => box.color) };
    });
    // One way is enough: from Turkish to English or the other way
    const isFound = (look, { turkish, english }) => search(look, turkish).text.includes(english) || search(look, english).text.includes(turkish);
    const isEveryFound = look => COLORS.every(color => isFound(look, color));
    const saidFor = (look, { turkish, english }) => search(look, turkish).text || search(look, english).text;

    // What the box does after this color, when the next word is not in the list
    const afterColor = (look, { turkish, english, seen }) => look.once("not there after " + english, () => {
        const write = word => {
            look.inputs()[0].write(word);
            look.buttons()[0].press();
            return look.boxes().some(box => box.isSeen && box.color === seen);
        };
        const isPainted = write(turkish) || write(english);
        return { isPainted, isLeft: write(NOT_THERE) };
    });
    // WHY two colors, and one is enough: the first color of the box may be one of the list too
    function losesItsColor(look) {
        const color = COLORS.at(-1);
        const isDone = [COLORS[0], color].some(one => afterColor(look, one).isPainted && !afterColor(look, one).isLeft);
        return { isDone, now: !isDone && afterColor(look, color).isLeft ? { en: "still " + color.english, tr: "hâlâ " + color.turkish } : "" };
    }

    const finds = (color, english, turkish) => ({ text: { en: english, tr: turkish }, test: look => ({ isDone: isFound(look, color), now: saidFor(look, color) }) });

    // *** THE CODE, part by part
    const pageColor = ["    page.color = \"whitesmoke\";"];
    const colorList = ["const colorList = [", ...COLORS.map(({ turkish, english }) => "    { turkish: \"" + turkish + "\", english: \"" + english + "\" },"), "];"];
    const listLabel = say => ["", say("    // The whole list", "    // Bütün liste"), ...make("lblList", "Label", { left: 420, top: 60, text: "\"\"" }), "    showList();"];
    const searchBox = say => ["", say("    // The word and the answer", "    // Kelime ve cevap"),
        ...make("txtWord", "Input", { left: 60, top: 70, width: 180, title: say("\"A color:\"", "\"Bir renk:\"") }),
        ...make("btnFind", "Button", { left: 250, top: 70, width: 110, text: say("\"Find\"", "\"Bul\"") }), "    btnFind.on(\"click\", findWord);",
        ...make("lblResult", "Label", { left: 60, top: 145, text: "\"\"", fontSize: 34 })];
    const colorBox = say => ["", say("    // The color itself", "    // Rengin kendisi"), ...make("boxColor", "Box", { left: 60, top: 220, width: 300, height: 140, color: "\"white\"" })];

    const LOOP = "    for (let i = 0; i < colorList.length; i++) {";
    const shows = [LOOP, "        lblList.text = lblList.text + colorList[i].turkish + \" = \" + colorList[i].english + \"<br>\";", "    }"];
    const notThere = say => [say("    lblResult.text = \"Not in the list\";", "    lblResult.text = \"Listede yok\";")];
    const notPainted = ["    boxColor.color = \"white\";"];
    const paints = ["            boxColor.color = colorList[i].english;"];
    // before: what stands over the loop. inside: what else is done when the word is found
    const looksFor = (say, { before = [], inside = [] } = {}) => [...before, LOOP,
        say("        if (colorList[i].english === txtWord.text) {", "        if (colorList[i].turkish === txtWord.text) {"),
        say("            lblResult.text = colorList[i].turkish;", "            lblResult.text = colorList[i].english;"), ...inside, "        }", "    }"];
    const looksBothWays = say => [...notThere(say), ...notPainted, LOOP, "        const color = colorList[i];",
        "        if (color.turkish === txtWord.text || color.english === txtWord.text) {", "            lblResult.text = color.turkish + \" = \" + color.english;",
        "            boxColor.color = color.english;", "        }", "    }"];

    const showList = lines => ({ about: ["Writes the list on the page", "Listeyi sayfaya yazar"], name: "showList", lines });
    const findWord = lines => ({ about: ["Looks for the word in the list", "Kelimeyi listede arar"], name: "findWord", lines });
    const NAMES = ["lblList", "txtWord", "btnFind", "lblResult", "boxColor"];
    const program = (say, nameCount, start, functions) => LessonParts.program(say, { names: NAMES.slice(0, nameCount), data: colorList, start: [...pageColor, ...start], functions });
    const withSearch = (say, lines) => program(say, 4, [...listLabel(say), ...searchBox(say)], [showList(shows), findWord(lines)]);
    const withBox = (say, lines) => program(say, 5, [...listLabel(say), ...searchBox(say), ...colorBox(say)], [showList(shows), findWord(lines)]);

    return {
        key: "colors",
        name: { en: "Color dictionary", tr: "Renk sözlüğü" },
        about: { en: "It finds a color in a list, in English and in Turkish, and paints it.", tr: "Bir rengi Türkçe ya da İngilizce adıyla listede bulur ve boyar." },
        learns: { en: "Search in a list", tr: "Listede aramak" },
        page: { width: 600, height: 420 },

        steps: [
            {
                key: "list",
                title: { en: "A list", tr: "Bir liste" },
                text: [
                    { en: "`colorList` is a list: its items stand between `[` and `]`. Each item has two values with names, `turkish` and `english`.",
                        tr: "`colorList` bir listedir: öğeleri `[` ile `]` arasında durur. Her öğenin adı olan iki değeri var: `turkish` ve `english`." },
                    { en: "`colorList[0]` is the first item: a list counts from 0. `colorList[0].english` is `\"red\"`.",
                        tr: "`colorList[0]` ilk öğedir: liste 0'dan sayar. `colorList[0].english`, `\"red\"` olur." },
                    { en: "`colorList.length` is how many items there are. So a loop can go through all of them, also when you add one.",
                        tr: "`colorList.length` listede kaç öğe olduğunu söyler. Döngü böylece hepsini gezer; listeye yenisini eklesen de." },
                ],
                task: { en: "Write every color of the list on a line of its own, in both languages.", tr: "Listedeki her rengi, iki dildeki adıyla, ayrı bir satıra yaz." },
                checks: [
                    {
                        text: { en: "Every color has its line", tr: "Her rengin bir satırı var" },
                        test: look => ({ isDone: lines(look).length >= COLORS.length, now: String(lines(look).length) }),
                    },
                    {
                        text: { en: "Both names stand on it", tr: "Satırda iki adı da yazıyor" },
                        test: look => COLORS.every(({ turkish, english }) => lines(look).some(line => line.includes(turkish) && line.includes(english))),
                    },
                ],
                hints: [
                    { en: "The loop: `for (let i = 0; i < colorList.length; i++) {`", tr: "Döngü: `for (let i = 0; i < colorList.length; i++) {`" },
                    { en: "`colorList[i].turkish + \" = \" + colorList[i].english + \"<br>\"` is one line. Add it to the end of `lblList.text`",
                        tr: "`colorList[i].turkish + \" = \" + colorList[i].english + \"<br>\"` bir satırdır. Onu `lblList.text` sonuna ekle" },
                ],
                goal: { left: 420, top: 60, width: 150, height: 140 },
                opening: say => program(say, 1, listLabel(say), [showList(place(say, "A line for every color", "Her renk için bir satır").slice(1))]),
                solution: say => program(say, 1, listLabel(say), [showList(shows)]),
            },
            {
                key: "search",
                title: { en: "Search", tr: "Aramak" },
                text: [
                    { en: "To search is to go through the list and to ask at every item: is it this one?", tr: "Aramak, listeyi gezip her öğede sormaktır: bu mu?" },
                    { en: "The `if` stands in the `{ }` of the loop. When the word is the same as the one in the box, the other name is written.",
                        tr: "`if`, döngünün `{ }` içinde durur. Kelime kutudakiyle aynıysa öbür adı yazılır." },
                    { en: "`===` wants the same letters: \"red\" is found, \"Red\" is not.", tr: "`===` harflerin aynı olmasını ister: \"mavi\" bulunur, \"Mavi\" bulunmaz." },
                ],
                task: { en: "Find the word of the box in the list and write its name in the other language.", tr: "Kutudaki kelimeyi listede bul ve öbür dildeki adını yaz." },
                checks: [
                    finds(COLORS[0], "The first color is found: red, kırmızı", "İlk renk bulunuyor: kırmızı, red"),
                    finds(COLORS.at(-1), "The last one too: black, siyah", "Sonuncusu da: siyah, black"),
                    { text: { en: "Every color is found", tr: "Her renk bulunuyor" }, test: isEveryFound },
                ],
                hints: [
                    { en: "The same loop as in `showList`, with an `if` in it", tr: "`showList` içindeki döngünün aynısı, içinde bir `if` ile" },
                    { en: "`if (colorList[i].english === txtWord.text) {`", tr: "`if (colorList[i].turkish === txtWord.text) {`" },
                    { en: "`lblResult.text = colorList[i].turkish;`", tr: "`lblResult.text = colorList[i].english;`" },
                ],
                opening: say => withSearch(say, place(say, "Go through the list and ask", "Listeyi gez ve sor").slice(1)),
                solution: say => withSearch(say, looksFor(say)),
            },
            {
                key: "not-there",
                title: { en: "Not in the list", tr: "Listede yok" },
                text: [
                    { en: "Look for a color, then for a word that is not in the list: the old answer stays. The page says something wrong.",
                        tr: "Bir renk ara, sonra listede olmayan bir kelime: eski cevap duruyor. Sayfa yanlış bir şey söylüyor." },
                    { en: "Write \"Not in the list\" before the search. When the word is found, the right answer comes in its place.",
                        tr: "Aramadan önce \"Listede yok\" yaz. Kelime bulunursa onun yerine doğru cevap gelir." },
                ],
                task: { en: "Say it when the word is not in the list.", tr: "Kelime listede yoksa bunu söyle." },
                checks: [
                    {
                        text: { en: "A word that is not there gets an answer", tr: "Olmayan kelimede de cevap yazıyor" },
                        test: look => look.once("not there", () => {
                            // WHY after a color: the answer to it is what may stay
                            for (const word of [COLORS[0].turkish, COLORS[0].english, NOT_THERE]) {
                                look.inputs()[0].write(word);
                                look.buttons()[0].press();
                            }
                            const text = resultText(look);
                            const isColor = COLORS.some(({ turkish, english }) => text.includes(turkish) || text.includes(english));
                            return { isDone: text !== "" && !isColor, now: text };
                        }),
                    },
                    { text: { en: "Every color is still found", tr: "Renkler yine bulunuyor" }, test: isEveryFound },
                ],
                hints: [
                    { en: "One line over the loop: `lblResult.text = \"Not in the list\";`", tr: "Döngünün üstüne bir satır: `lblResult.text = \"Listede yok\";`" },
                    { en: "Not in an `else`: the loop would write it for every other color", tr: "`else` içine değil: döngü onu öbür her renk için yazardı" },
                ],
                opening: say => withSearch(say, [say("    // The answer when nothing is found: write it here", "    // Bulunmazsa cevap: buraya yaz"), "    ", ...looksFor(say)]),
                solution: say => withSearch(say, looksFor(say, { before: notThere(say) })),
            },
            {
                key: "paint",
                title: { en: "The color itself", tr: "Rengin kendisi" },
                text: [
                    { en: "`Box` makes a plain box. Its `color` can change at any time.", tr: "`Box` düz bir kutu yapar. Rengi, `color`, her an değişebilir." },
                    { en: "The English names are names that the browser knows. So `boxColor.color = colorList[i].english;` paints it.",
                        tr: "İngilizce adlar tarayıcının bildiği adlardır. Bu yüzden `boxColor.color = colorList[i].english;` kutuyu boyar." },
                    { en: "Then look for a word that is not in the list: the box keeps the old color. As with the answer, make it white before the search.",
                        tr: "Sonra listede olmayan bir kelime ara: kutu eski renginde kalıyor. Cevapta yaptığın gibi, aramadan önce onu beyaza boya." },
                ],
                task: { en: "Put a box under the answer and paint it with the color that is found. When nothing is found, let it be white.", tr: "Cevabın altına bir kutu koy ve bulunan renge boya. Hiçbir şey bulunmazsa beyaz olsun." },
                checks: [
                    { text: { en: "There is a box on the page", tr: "Sayfada bir kutu var" }, test: look => look.boxes().length > 0 },
                    {
                        text: { en: "It is painted with every color that is found", tr: "Bulunan her renge boyanıyor" },
                        test: look => COLORS.every(color => search(look, color.turkish).boxes.includes(color.seen) || search(look, color.english).boxes.includes(color.seen)),
                    },
                    { text: { en: "The old color goes when nothing is found", tr: "Bulunmayınca eski renk gidiyor" }, test: losesItsColor },
                ],
                hints: [
                    { en: "`boxColor = Box({ ... });` with `left: 60,`, `top: 220,`, `width: 300,`, `height: 140,` and a first color",
                        tr: "`left: 60,`, `top: 220,`, `width: 300,`, `height: 140,` ve bir ilk renkle `boxColor = Box({ ... });`" },
                    { en: "The line that paints goes into the `if`, under the answer", tr: "Boyayan satır `if` içine, cevabın altına girer" },
                    { en: "Over the loop, under \"Not in the list\": `boxColor.color = \"white\";`", tr: "Döngünün üstüne, \"Listede yok\" satırının altına: `boxColor.color = \"white\";`" },
                ],
                goal: { left: 60, top: 220, width: 300, height: 140 },
                opening: say => program(say, 5, [...listLabel(say), ...searchBox(say), ...place(say, "The color itself", "Rengin kendisi")],
                    [showList(shows), findWord(looksFor(say, { before: notThere(say), inside: place(say, "Paint the box", "Kutuyu boya", "            ").slice(1) }))]),
                solution: say => withBox(say, looksFor(say, { before: [...notThere(say), ...notPainted], inside: paints })),
            },
            {
                key: "both-ways",
                title: { en: "In both languages", tr: "İki dilde de" },
                text: [
                    { en: "`||` means or: `one || other` is true when at least one of the two is true.", tr: "`||` ya da demektir: `biri || öbürü`, ikisinden en az biri doğruysa doğrudur." },
                    { en: "`colorList[i]` is written many times now. `const color = colorList[i];` gives it a short name.",
                        tr: "`colorList[i]` artık çok yerde yazılıyor. `const color = colorList[i];` ona kısa bir ad verir." },
                    { en: "Write both names as the answer, so it is right for both ways.", tr: "Cevap olarak iki adı da yaz; böylece iki yönde de doğru olur." },
                ],
                task: { en: "Find a color by its Turkish name and by its English name.", tr: "Rengi hem Türkçe hem İngilizce adıyla bul." },
                checks: [
                    { text: { en: "kırmızı finds red", tr: "kırmızı yazınca red bulunuyor" }, test: look => ({ isDone: search(look, "kırmızı").text.includes("red"), now: search(look, "kırmızı").text }) },
                    { text: { en: "red finds kırmızı", tr: "red yazınca kırmızı bulunuyor" }, test: look => ({ isDone: search(look, "red").text.includes("kırmızı"), now: search(look, "red").text }) },
                    {
                        text: { en: "Both paint the box", tr: "İkisi de kutuyu boyuyor" },
                        test: look => COLORS.every(color => [color.turkish, color.english].every(word => search(look, word).boxes.includes(color.seen))),
                    },
                ],
                hints: [
                    { en: "`if (color.turkish === txtWord.text || color.english === txtWord.text) {`", tr: "`if (color.turkish === txtWord.text || color.english === txtWord.text) {`" },
                    { en: "`lblResult.text = color.turkish + \" = \" + color.english;`", tr: "`lblResult.text = color.turkish + \" = \" + color.english;`" },
                ],
                opening: say => withBox(say, [say("    // Ask for both names in the if: write it here", "    // if içinde iki adı da sor: buraya yaz"), "    ", ...looksFor(say, { before: [...notThere(say), ...notPainted], inside: paints })]),
                solution: say => withBox(say, looksBothWays(say)),
            },
        ],

        ideas: [
            { en: "Add colors to the list: { turkish: \"mor\", english: \"purple\" }", tr: "Listeye renk ekle: { turkish: \"mor\", english: \"purple\" }" },
            { en: "Find \"Red\" too: `txtWord.text.toLowerCase()`", tr: "\"Mavi\" de bulunsun: `txtWord.text.toLowerCase()`" },
            { en: "Make a dictionary of your own: animals, fruits, cities", tr: "Kendi sözlüğünü yap: hayvanlar, meyveler, şehirler" },
        ],
    };

})();
