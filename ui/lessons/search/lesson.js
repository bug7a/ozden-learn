// Bismillah
// lessons/search/lesson.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// The searchable list, from 01-basic-js-by-example/_first-coding-projects/37-searchable-list.htm: objects in a list, shown,
// hidden and moved. The checks take the names from the page, so a list of the learner's own is right too.
var OzdenLessons = window.OzdenLessons || {};

OzdenLessons.search = (function () {

    const { place, make, bottomOf, numbersIn } = LessonParts;
    const COUNT = 7;
    const NOT_THERE = "qwx";

    // *** WHAT THE CHECKS ASK
    // The names stand one under the other: the labels that begin at the same left
    function rows(look) {
        const labels = look.labels();
        const inColumn = ({ left }) => labels.filter(label => label.left === left);
        return labels.map(inColumn).sort((one, other) => other.length - one.length)[0] || [];
    }
    const seenRows = look => rows(look).filter(({ isSeen }) => isSeen).map(({ text, top }) => ({ text, top }));
    const first = look => look.once("first", () => seenRows(look));
    // What is seen with this text in the box
    const typed = (look, text) => {
        first(look);
        return look.once("typed " + text, () => {
            look.inputs()[0].write(text);
            const others = look.labels().filter(({ left }) => left !== rows(look)[0]?.left);
            return { rows: seenRows(look), said: others.map(label => label.text).join(" ") };
        });
    };
    const names = look => first(look).map(({ text }) => text);
    const differentNames = look => new Set(names(look).filter(Boolean)).size;
    // The names a search finds alone. WHY: a learner may write a list of their own, where "Ali" is in "Halil" too, and the capitals
    // of "Işıl" do not become its small letters again (toLowerCase() makes an i of the I)
    function clearNames(look) {
        const lower = name => name.toLowerCase();
        const isAlone = name => names(look).filter(other => lower(other).includes(lower(name))).length === 1;
        const clear = names(look).filter(name => isAlone(name) && lower(name.toUpperCase()) === lower(name));
        return clear.length ? clear : names(look);
    }
    // A loop that goes one too far
    const isTooFar = look => names(look).includes("undefined");
    const namesAfter = (look, text) => typed(look, text).rows.map(row => row.text);
    const say = found => found.join(", ") || { en: "none", tr: "hiçbiri" };
    const isOnly = (look, text, wanted) => ({ isDone: namesAfter(look, text).join() === wanted.join(), now: say(namesAfter(look, text)) });
    // A name in small letters or in capitals, as the code of the learner reads it. WHY both ways are right: the i of "KIRAZ" and of
    // "KİRAZ" is found with toLowerCase() or with toLocaleLowerCase("tr"), never with the same one
    const smallOnes = name => [name.toLowerCase(), name.toLocaleLowerCase("tr")];
    const capitalOnes = name => [name.toUpperCase(), name.toLocaleUpperCase("tr")];
    function isFoundAlone(look, name, writings) {
        const answers = writings.map(writing => isOnly(look, writing, [name]));
        return answers.find(({ isDone }) => isDone) || answers[0];
    }
    // A letter that some of the names have, and some have not. WHY not one that is large in some: both ways are right there
    function sharedPart(look) {
        const letters = [...new Set(names(look).join("").toLowerCase())];
        const having = letter => names(look).filter(name => name.includes(letter));
        const isClear = letter => [0, 1].every(way => having(letter).length === names(look).filter(name => smallOnes(name)[way].includes(letter)).length);
        return letters.map(letter => ({ letter, having: having(letter) })).find(({ letter, having }) => having.length > 1 && having.length < names(look).length && isClear(letter));
    }

    // "Nothing found" is one beside "1 found", "0 found" is not
    const withoutNumber = text => text.replace(/\d+/g, "").trim();
    const isOtherSaying = (text, usual) => /\p{L}{3}/u.test(text) && withoutNumber(text) !== withoutNumber(usual);

    // *** THE CODE, part by part
    const FRUITS = [["Apple", "Elma"], ["Pear", "Armut"], ["Cherry", "Kiraz"], ["Banana", "Muz"], ["Strawberry", "Çilek"], ["Watermelon", "Karpuz"], ["Melon", "Kavun"]];
    const namesOf = (say, first, end) => "    " + FRUITS.slice(first, end).map(([english, turkish]) => "\"" + say(english, turkish) + "\",").join(" ");
    const data = say => ["const fruits = [", namesOf(say, 0, 4), namesOf(say, 4, 7), "];", "const labels = [];"];
    const pageColor = ["    page.color = \"whitesmoke\";"];
    const searchBox = say => ["", say("    // The search box", "    // Arama kutusu"), ...make("txtSearch", "Input", { left: 60, top: 60, width: 300, title: say("\"Search:\"", "\"Ara:\"") })];
    const listens = "    txtSearch.on(\"input\", search);";
    const countLabel = make("lblCount", "Label", { left: 380, top: 70, text: "\"\"", fontSize: 24 });
    const showsList = say => ["", say("    // The list", "    // Liste"), "    showFruits();"];

    const LOOP = "    for (let i = 0; i < fruits.length; i++) {";
    const makesLabels = [LOOP, "        labels.push(Label({", "            left: 60,", "            top: 130 + i * 36,", "            text: fruits[i],", "        }));", "    }"];
    const IS_FOUND = "fruits[i].includes(txtSearch.text)";
    // WHY not toLowerCase() in Turkish: it does not make an i of the İ, "KİRAZ" would find nothing
    const isFoundAny = say => say("fruits[i].toLowerCase().includes(txtSearch.text.toLowerCase())", "fruits[i].toLocaleLowerCase(\"tr\").includes(txtSearch.text.toLocaleLowerCase(\"tr\"))");
    const hides = [LOOP, "        labels[i].visible = " + IS_FOUND + ";", "    }"];
    // inside: what is done with a name that is found
    const movesUp = (found, inside = []) => ["    let top = 130;", LOOP, "        const isFound = " + found + ";", "        labels[i].visible = isFound;", "        if (isFound) {",
        "            labels[i].top = top;", "            top = top + 36;", ...inside, "        }", "    }"];
    const counts = say => ["    let count = 0;", ...movesUp(isFoundAny(say), ["            count = count + 1;"]), "", say("    lblCount.text = count + \" found\";", "    lblCount.text = count + \" tane\";"),
        say("    if (count === 0) lblCount.text = \"Nothing found\";", "    if (count === 0) lblCount.text = \"Bulunamadı\";")];

    const showFruits = lines => ({ about: ["Makes a label for every fruit", "Her meyve için bir etiket yapar"], name: "showFruits", lines });
    const search = lines => ({ about: ["Shows the fruits that fit", "Uyan meyveleri gösterir"], name: "search", lines });
    const program = (say, { names = ["txtSearch"], start, functions }) => LessonParts.program(say, { names, data: data(say), start: [...pageColor, ...start], functions });
    const withSearch = (say, lines) => program(say, { start: [...searchBox(say), listens, ...showsList(say)], functions: [showFruits(makesLabels), search(lines)] });
    const withCount = (say, lines) => program(say, { names: ["txtSearch", "lblCount"], start: [...searchBox(say), listens, ...countLabel, ...showsList(say)], functions: [showFruits(makesLabels), search(lines)] });

    return {
        key: "search",
        name: { en: "Searchable list", tr: "Aranabilir liste" },
        about: { en: "While you type, only the names that fit stay on the page.", tr: "Sen yazdıkça sayfada yalnız uyan adlar kalır." },
        learns: { en: "To show and to hide", tr: "Göstermek ve gizlemek" },
        page: { width: 600, height: 420 },

        steps: [
            {
                key: "list",
                title: { en: "A label for each", tr: "Her birine bir etiket" },
                text: [
                    { en: "`fruits` is a list of seven names. A loop can make a label for each: `fruits[i]` is its text.", tr: "`fruits` yedi adlık bir listedir. Döngü her birine bir etiket yapabilir: yazısı `fruits[i]` olur." },
                    { en: "`top: 130 + i * 36` puts each one 36 px lower than the one before.", tr: "`top: 130 + i * 36` her birini öncekinden 36 px aşağıya koyar." },
                    { en: "`labels.push(Label({ ... }));` keeps the label in a second list. You need it there in the next step, to find it again.", tr: "`labels.push(Label({ ... }));` etiketi ikinci bir listede saklar. Sonraki adımda onu oradan bulacaksın." },
                ],
                task: { en: "Make a label for every fruit, one under the other, and keep it in `labels`.", tr: "Her meyve için alt alta birer etiket yap ve onu `labels` içinde sakla." },
                checks: [
                    { text: { en: "There are seven names", tr: "Yedi ad var" }, test: look => ({ isDone: differentNames(look) >= COUNT && !isTooFar(look), now: String(differentNames(look)) }) },
                    {
                        text: { en: "None covers another", tr: "Hiçbiri öbürünün üstünde değil" },
                        test: look => names(look).length > 1 && rows(look).every((label, index, all) => !index || label.top >= bottomOf(all[index - 1])),
                    },
                    { text: { en: "The last one is on the page too", tr: "Sonuncusu da sayfada" }, test: look => ({ isDone: differentNames(look) >= COUNT && bottomOf(rows(look).at(-1)) <= 420, now: differentNames(look) >= COUNT ? "top " + rows(look).at(-1).top : "" }) },
                ],
                hints: [
                    { en: "`for (let i = 0; i < fruits.length; i++) {`", tr: "`for (let i = 0; i < fruits.length; i++) {`" },
                    { en: "In it: `labels.push(Label({ left: 60, top: 130 + i * 36, text: fruits[i] }));`", tr: "İçinde: `labels.push(Label({ left: 60, top: 130 + i * 36, text: fruits[i] }));`" },
                ],
                goal: { left: 60, top: 130, width: 160, height: 250 },
                opening: say => program(say, { start: [...searchBox(say), ...showsList(say)], functions: [showFruits(place(say, "A label for every fruit", "Her meyve için bir etiket").slice(1))] }),
                solution: say => program(say, { start: [...searchBox(say), ...showsList(say)], functions: [showFruits(makesLabels)] }),
            },
            {
                key: "hide",
                title: { en: "Only what fits", tr: "Yalnız uyanlar" },
                text: [
                    { en: "`\"Melon\".includes(\"lon\")` asks: is lon in Melon? The answer is `true` or `false`.", tr: "`\"Kavun\".includes(\"vun\")` şunu sorar: Kavun içinde vun var mı? Cevap `true` ya da `false` olur." },
                    { en: "`visible` shows an object when it is `true` and hides it when it is `false`. So the answer can go right into it.", tr: "`visible`, `true` ise nesneyi gösterir, `false` ise gizler. Yani cevap doğrudan onun içine girebilir." },
                    { en: "Every name has an empty text in it: with an empty box all of them are seen.", tr: "Boş yazı her adın içinde vardır: kutu boşken hepsi görünür." },
                ],
                task: { en: "While something is typed, show only the fruits that have it in their name.", tr: "Kutuya yazıldıkça yalnız adında o yazı geçen meyveleri göster." },
                checks: [
                    { text: { en: "A whole name leaves only itself", tr: "Bir adın tamamı yalnız onu bırakıyor" }, test: look => ({ isDone: names(look).length >= COUNT && isOnly(look, clearNames(look)[0], [clearNames(look)[0]]).isDone, now: say(namesAfter(look, clearNames(look)[0])) }) },
                    { text: { en: "A part of a name finds it too", tr: "Adın bir parçası da buluyor" }, test: look => isOnly(look, sharedPart(look).letter, sharedPart(look).having) },
                    { text: { en: "With an empty box all are back", tr: "Kutu boşalınca hepsi geri geliyor" }, test: look => ({ isDone: namesAfter(look, clearNames(look).at(-1)).length === 1 && namesAfter(look, "").length === names(look).length, now: say(namesAfter(look, "")) }) },
                ],
                hints: [
                    { en: "The same loop as in `showFruits`", tr: "`showFruits` içindeki döngünün aynısı" },
                    { en: "In it: `labels[i].visible = fruits[i].includes(txtSearch.text);`", tr: "İçinde: `labels[i].visible = fruits[i].includes(txtSearch.text);`" },
                ],
                opening: say => withSearch(say, place(say, "Go through the list and ask", "Listeyi gez ve sor").slice(1)),
                solution: say => withSearch(say, hides),
            },
            {
                key: "together",
                title: { en: "No gaps", tr: "Boşluk kalmasın" },
                text: [
                    { en: "The names that are left stand where they were, with gaps between them. Give each one a new place.", tr: "Kalan adlar eski yerinde duruyor, aralarında boşluk var. Her birine yeni bir yer ver." },
                    { en: "`let top = 130;` is the next free place. A name that is found takes it, and the free place moves 36 px down.", tr: "`let top = 130;` sıradaki boş yerdir. Bulunan ad onu alır, boş yer 36 px aşağı iner." },
                ],
                task: { en: "Let the names that are found stand one under the other, from the first place on.", tr: "Bulunan adlar ilk yerden başlayarak alt alta dursun." },
                checks: [
                    {
                        text: { en: "The last name comes to the first place", tr: "Son ad ilk yere geliyor" },
                        test: look => {
                            const [row] = typed(look, clearNames(look).at(-1)).rows;
                            return { isDone: row?.top === first(look)[0].top, now: "top " + row?.top };
                        },
                    },
                    {
                        text: { en: "The ones that are found have the same distance as before", tr: "Bulunanların arası ilk baştaki kadar" },
                        test: look => typed(look, sharedPart(look).letter).rows.every(({ top }, index) => top === first(look)[index].top),
                    },
                    { text: { en: "With an empty box each is in its first place", tr: "Kutu boşalınca her biri ilk yerinde" }, test: look => namesAfter(look, clearNames(look).at(-1)).length === 1 && typed(look, "").rows.every(({ text, top }, index) => text === names(look)[index] && top === first(look)[index].top) },
                ],
                hints: [
                    { en: "Before the loop: `let top = 130;`", tr: "Döngüden önce: `let top = 130;`" },
                    { en: "Keep the answer: `const isFound = fruits[i].includes(txtSearch.text);`", tr: "Cevabı sakla: `const isFound = fruits[i].includes(txtSearch.text);`" },
                    { en: "`if (isFound) {`, in it `labels[i].top = top;` and `top = top + 36;`", tr: "`if (isFound) {`, içinde `labels[i].top = top;` ve `top = top + 36;`" },
                ],
                opening: say => withSearch(say, [say("    // The next free place: write it here", "    // Sıradaki boş yer: buraya yaz"), "    ", ...hides]),
                solution: say => withSearch(say, movesUp(IS_FOUND)),
            },
            {
                key: "letters",
                title: { en: "Large and small letters", tr: "Büyük ve küçük harf" },
                text: [
                    { en: "\"melon\" does not find Melon: a small m and a large M are two different letters.", tr: "\"kavun\" yazınca Kavun bulunmuyor: küçük k ile büyük K iki ayrı harftir." },
                    { en: "`toLowerCase()` gives the same text in small letters. Do it on both sides, then the letters are the same.", tr: "`toLocaleLowerCase(\"tr\")` aynı yazıyı küçük harflerle verir. İki yanda da yaparsan harfler aynı olur." },
                    { en: "Other languages have letters of their own: for Turkish, `toLocaleLowerCase(\"tr\")` makes an i of the İ.", tr: "`\"tr\"` Türkçe demektir: İ harfini i, I harfini ı yapar. Kısa yazılan `toLowerCase()` bunu bilmez: KİRAZ yazınca Kiraz bulunmaz." },
                ],
                task: { en: "Let small and capital letters find the same fruit.", tr: "Küçük harfle de büyük harfle de aynı meyve bulunsun." },
                checks: [
                    { text: { en: "A name in small letters is found", tr: "Küçük harfle yazılan ad bulunuyor" }, test: look => isFoundAlone(look, clearNames(look)[0], smallOnes(clearNames(look)[0])) },
                    { text: { en: "In capital letters too", tr: "Büyük harfle yazılan da" }, test: look => isFoundAlone(look, clearNames(look)[0], capitalOnes(clearNames(look)[0])) },
                    { text: { en: "As it is written, still", tr: "Olduğu gibi yazılan yine bulunuyor" }, test: look => isOnly(look, clearNames(look)[0], [clearNames(look)[0]]) },
                ],
                hints: [
                    { en: "The fruit: `fruits[i].toLowerCase()`", tr: "Meyve: `fruits[i].toLocaleLowerCase(\"tr\")`" },
                    { en: "The box: `txtSearch.text.toLowerCase()`, in the `( )` of `includes`", tr: "Kutu: `txtSearch.text.toLocaleLowerCase(\"tr\")`, `includes` kelimesinin `( )` içinde" },
                ],
                opening: say => withSearch(say, [say("    // In small letters, both the fruit and the box: change the line of isFound", "    // Meyve de kutu da küçük harfle: isFound satırını değiştir"), ...movesUp(IS_FOUND)]),
                solution: say => withSearch(say, movesUp(isFoundAny(say))),
            },
            {
                key: "count",
                title: { en: "How many are found?", tr: "Kaç tane bulundu?" },
                text: [
                    { en: "An empty page looks broken. Say how many were found, and say it in words when there is none.", tr: "Boş kalan sayfa bozuk gibi görünür. Kaç tane bulunduğunu yaz; hiç yoksa bunu sözle söyle." },
                    { en: "`let count = 0;` before the loop, one more at every name that is found.", tr: "Döngüden önce `let count = 0;`, bulunan her adda bir fazla." },
                ],
                task: { en: "Write into `lblCount` how many fruits are found, and a sentence when there is none.", tr: "Kaç meyve bulunduğunu `lblCount` içine yaz; hiç yoksa bir söz yaz." },
                checks: [
                    { text: { en: "With one fruit it says 1", tr: "Bir meyvede 1 yazıyor" }, test: look => ({ isDone: numbersIn(typed(look, clearNames(look)[0]).said)[0] === 1, now: typed(look, clearNames(look)[0]).said }) },
                    { text: { en: "With an empty box it says how many there are", tr: "Kutu boşken hepsinin sayısı yazıyor" }, test: look => look.once("all of them", () => {
                        typed(look, clearNames(look)[0]);
                        return { isDone: numbersIn(typed(look, "").said)[0] === names(look).length, now: typed(look, "").said };
                    }) },
                    { text: { en: "When nothing is found it says so in words", tr: "Hiçbir şey bulunmayınca sözle söylüyor" }, test: look => ({ isDone: !typed(look, NOT_THERE).rows.length && isOtherSaying(typed(look, NOT_THERE).said, typed(look, clearNames(look)[0]).said), now: typed(look, NOT_THERE).said }) },
                ],
                hints: [
                    { en: "Before the loop `let count = 0;`, in the `if` `count = count + 1;`", tr: "Döngüden önce `let count = 0;`, `if` içinde `count = count + 1;`" },
                    { en: "After the loop: `lblCount.text = count + \" found\";`", tr: "Döngüden sonra: `lblCount.text = count + \" tane\";`" },
                    { en: "Under it: `if (count === 0) lblCount.text = \"Nothing found\";`", tr: "Onun altına: `if (count === 0) lblCount.text = \"Bulunamadı\";`" },
                ],
                goal: { left: 380, top: 70, width: 160, height: 34 },
                opening: say => withCount(say, [say("    // Count the ones that are found: write it here", "    // Bulunanları say: buraya yaz"), "    ", ...movesUp(isFoundAny(say))]),
                solution: say => withCount(say, counts(say)),
            },
        ],

        ideas: [
            { en: "Make the list longer with your friends: with `22` in the place of `36`, 12 names fit on the page", tr: "Listeyi arkadaşlarınla büyüt: `36` yerine `22` yazınca sayfaya 12 ad sığar" },
            { en: "Paint the first one that is found: `labels[i].textColor = \"tomato\";`", tr: "İlk bulunanı boya: `labels[i].textColor = \"tomato\";`" },
            { en: "Show only the names that begin with it: `startsWith` in the place of `includes`", tr: "Yalnız öyle başlayanları göster: `includes` yerine `startsWith`" },
        ],
    };

})();
