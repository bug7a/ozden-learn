// Bismillah
// lessons/dice/lesson.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// The dice, from 01-basic-js-by-example/_first-coding-projects/04-dice.htm, in seven steps.
// A text is { en, tr }; `code` in it is shown as code. say: the comments and the texts of the code in one language.
// A check looks at the page that runs, never at the text of the code, so every way of writing it that works is right.
// It answers true or false, or { isDone, now, how, gap }: now is what is on the page at that moment, how the sum behind
// it, gap the place between two objects ({ from, to, top, text }) that is drawn on the page until the check passes.
// opening: the code of a step before the learner writes; its lines come into the learner's own code (code-merge.js).
// goal: where the thing of the step will stand, drawn on the page until the first check passes.

var OzdenLessons = window.OzdenLessons || {};

OzdenLessons.dice = (function () {

    const PRESSES = 120;            // WHY so many: a right die shows all of its six faces in them (a miss: 2 in a billion)
    const DIE = 100;
    const MOST_TURN = 90;

    // *** WHAT THE CHECKS ASK
    const isPicture = (icon, face) => Boolean(icon) && icon.isShown && icon.file.endsWith("dice" + face + ".png");
    const gapOf = ([first, second]) => second.left - (first.left + first.width);
    const gapSum = ([first, second]) => first.left + " + " + first.width + " + " + gapOf([first, second]) + " = " + second.left;
    const facesOf = (look, index) => look.pressManyTimes(PRESSES).map(({ icons }) => icons[index]?.file.match(/images\/dice(.*)\.png$/)?.[1]);
    const turnsOf = (look, index) => look.pressManyTimes(PRESSES).map(({ icons }) => icons[index]?.turn);
    const numbersOf = look => look.pressManyTimes(PRESSES).map(({ text }) => (String(text).match(/\d+/g) || []).map(Number));
    const gapPlace = ([first, second]) => ({ from: first.left + first.width, to: second.left, top: first.top + first.height, text: gapOf([first, second]) + " px" });
    const isDieNumber = number => Number(number) >= 1 && Number(number) <= 6 && Number.isInteger(Number(number));
    const countOf = values => new Set(values).size;

    // The first number that is not on a die, as what is seen now
    function onlyDieNumbers(values) {
        const wrong = values.find(value => !isDieNumber(value));
        if (values.length && wrong === undefined) return { isDone: true };
        return { isDone: false, now: wrong === undefined ? "" : String(wrong) };
    }

    // *** THE CODE, part by part
    const die = (name, left, face) => [
        "    " + name + " = Icon({", "        left: " + left + ",", "        top: 50,", "        width: 100,", "        height: 100,", "    });",
        "    " + name + ".load(\"images/dice" + face + ".png\");",
    ];
    const pageColor = ["    page.color = \"whitesmoke\";"];
    const firstDie = say => ["", say("    // The first die", "    // Birinci zar"), ...die("imgDice1", 175, 1)];
    const secondDie = say => ["", say("    // The second die", "    // İkinci zar"), ...die("imgDice2", 325, 6)];
    const rollButton = say => [
        "", say("    // The button under the dice", "    // Zarların altındaki düğme"),
        "    btnRoll = Button({", "        left: 235,", "        top: 200,", say("        text: \"Roll\",", "        text: \"Zar at\","), "    });",
        "    btnRoll.on(\"click\", rollTheDice);",
    ];
    const THREE = "    imgDice2.load(\"images/dice3.png\");";
    const randomNumbers = say => [say("    // Two random numbers", "    // İki rastgele sayı"), "    const number1 = random(1, 6);", "    const number2 = random(1, 6);"];
    // Where the learner writes: a comment that says it, and an empty line for the caret
    const place = (say, english, turkish, indent = "    ") => ["", say(indent + "// " + english + ": write it here", indent + "// " + turkish + ": buraya yaz"), indent];
    const numbersToPictures = ["", "    imgDice1.load(\"images/dice\" + number1 + \".png\");", "    imgDice2.load(\"images/dice\" + number2 + \".png\");"];
    const turns = ["", "    imgDice1.rotate = random(0, 90);", "    imgDice2.rotate = random(0, 90);"];

    // names: the variables at the top. roll: the lines of rollTheDice()
    function program(say, { names = [], start, roll }) {
        const lines = names.map(name => "let " + name + ";");
        if (names.length) lines.push("");
        lines.push("const start = function () {", "", ...start, "", "};");
        if (roll) lines.push("", say("// Rolls the two dice", "// İki zarı da atar"), "const rollTheDice = function () {", "", ...roll, "", "};");
        return lines.join("\n") + "\n";
    }

    const NAMES = ["imgDice1", "imgDice2", "btnRoll"];
    const wholeStart = say => [...pageColor, ...firstDie(say), ...secondDie(say), ...rollButton(say)];
    const withRoll = roll => say => program(say, { names: NAMES, start: wholeStart(say), roll: roll(say) });
    const showsNumbers = say => [THREE, "", ...randomNumbers(say), "", "    btnRoll.text = number1 + \" - \" + number2;"];
    const showsPictures = say => [...randomNumbers(say), ...numbersToPictures];

    return {
        key: "dice",
        name: { en: "Dice", tr: "Zar" },
        about: { en: "Two dice show two random numbers when the button is pressed.", tr: "Düğmeye basınca iki zar rastgele birer sayı gösterir." },
        learns: { en: "Pictures and random numbers", tr: "Resim ve rastgele sayı" },
        page: { width: 600, height: 420 },
        files: [1, 2, 3, 4, 5, 6].map(face => "images/dice" + face + ".png"),

        steps: [
            {
                key: "color",
                title: { en: "The color of the page", tr: "Sayfanın rengi" },
                text: [
                    { en: "`start` runs by itself when the page opens. What you write between `{` and `}` is done from top to bottom.",
                        tr: "Sayfa açılınca `start` kendiliğinden çalışır. `{` ile `}` arasına yazdıkların yukarıdan aşağıya yapılır." },
                    { en: "`page` is the whole page. `page.color` is its color: \"whitesmoke\", \"gold\", \"skyblue\"...",
                        tr: "`page` bütün sayfadır. `page.color` onun rengidir: \"whitesmoke\", \"gold\", \"skyblue\"..." },
                ],
                task: { en: "Give the page a color.", tr: "Sayfaya bir renk ver." },
                checks: [{
                    text: { en: "The page is not white any more", tr: "Sayfa artık beyaz değil" },
                    test: look => !["rgb(255, 255, 255)", "rgba(0, 0, 0, 0)"].includes(look.pageColor()),
                }],
                hints: [
                    { en: "The name of the color stands in quotes, and the line ends with `;`", tr: "Rengin adı tırnak içinde durur, satır `;` ile biter" },
                ],
                opening: say => program(say, { start: place(say, "The color of the page", "Sayfanın rengi").slice(1) }),
                solution: say => program(say, { start: pageColor }),
            },
            {
                key: "first-die",
                title: { en: "The first die", tr: "Birinci zar" },
                text: [
                    { en: "`Icon` puts a picture on the page. `load` says which file it shows.", tr: "`Icon` sayfaya bir resim koyar. `load` hangi dosyayı göstereceğini söyler." },
                    { en: "`left` and `top` are its place: how far it is from the left and from the top edge. `width` and `height` are its size.",
                        tr: "`left` ve `top` yeridir: sol ve üst kenara uzaklığı. `width` ve `height` boyudur." },
                    { en: "`let imgDice1;` at the top gives the die a name, so the code can speak of it later.",
                        tr: "En üstteki `let imgDice1;` zara bir ad verir; kod ondan sonra da söz edebilir." },
                ],
                task: { en: "Put a die of 100 × 100 px at left 175, top 50. It shows 1.", tr: "Soldan 175, üstten 50 px uzağa 100 × 100 px bir zar koy. Üstünde 1 olsun." },
                checks: [
                    { text: { en: "There is a picture on the page", tr: "Sayfada bir resim var" }, test: look => look.icons().length > 0 },
                    {
                        text: { en: "Its place is 175, 50", tr: "Yeri 175, 50" },
                        test: look => {
                            const [icon] = look.icons();
                            return { isDone: icon.left === 175 && icon.top === 50, now: icon.left + ", " + icon.top };
                        },
                    },
                    {
                        text: { en: "Its size is 100 × 100", tr: "Boyu 100 × 100" },
                        test: look => {
                            const [icon] = look.icons();
                            return { isDone: icon.width === DIE && icon.height === DIE, now: icon.width + " × " + icon.height };
                        },
                    },
                    { text: { en: "It shows 1", tr: "Üstünde 1 var" }, test: look => isPicture(look.icons()[0], 1) },
                ],
                hints: [
                    { en: "The pictures are in the folder images: `images/dice1.png`", tr: "Resimler images klasöründe: `images/dice1.png`" },
                    { en: "First `imgDice1 = Icon({ ... });`, then `imgDice1.load(\"...\");`", tr: "Önce `imgDice1 = Icon({ ... });`, sonra `imgDice1.load(\"...\");`" },
                ],
                goal: { left: 175, top: 50, width: DIE, height: DIE },
                opening: say => program(say, { names: NAMES.slice(0, 1), start: [...pageColor, ...place(say, "The first die", "Birinci zar")] }),
                solution: say => program(say, { names: NAMES.slice(0, 1), start: [...pageColor, ...firstDie(say)] }),
            },
            {
                key: "second-die",
                title: { en: "The second die", tr: "İkinci zar" },
                text: [
                    { en: "`left` is how far an object is from the left edge of the page.", tr: "`left`, nesnenin sayfanın sol kenarına uzaklığıdır." },
                    { en: "The first die starts at 175 and is 100 wide, so it ends at 275.", tr: "Birinci zar 175'te başlar, genişliği 100'dür; yani 275'te biter." },
                    { en: "The second die is a copy of the first one with another name, another `left` and another picture.",
                        tr: "İkinci zar, birincinin kopyasıdır: adı, `left` sayısı ve resmi değişir." },
                ],
                task: { en: "Put the second die at the right of the first one, with 50 px between them. It shows 6.",
                    tr: "İkinci zarı birincinin sağına koy, arada 50 px kalsın. Üstünde 6 olsun." },
                checks: [
                    { text: { en: "The second die is on the page", tr: "İkinci zar sayfada" }, test: look => look.icons().length > 1 },
                    {
                        text: { en: "The two dice are on one line", tr: "İki zar aynı hizada" },
                        test: look => {
                            const [first, second] = look.icons();
                            return { isDone: first.top === second.top, now: first.top + ", " + second.top };
                        },
                    },
                    {
                        text: { en: "There are 50 px between them", tr: "Arada 50 px var" },
                        test: look => ({ isDone: gapOf(look.icons()) === 50, now: gapOf(look.icons()) + " px", how: gapSum(look.icons()), gap: gapPlace(look.icons()) }),
                    },
                    { text: { en: "The second die shows 6", tr: "İkinci zar 6 gösteriyor" }, test: look => isPicture(look.icons()[1], 6) },
                ],
                hints: [
                    { en: "Where does the first die end? Leave 50 px after that place.", tr: "Birinci zar nerede bitiyor? O yerden sonra 50 px boşluk bırak." },
                    { en: "175 + 100 + 50 = ?", tr: "175 + 100 + 50 = ?" },
                ],
                goal: { left: 325, top: 50, width: DIE, height: DIE },
                opening: say => program(say, { names: NAMES.slice(0, 2), start: [...pageColor, ...firstDie(say), ...place(say, "The second die", "İkinci zar")] }),
                solution: say => program(say, { names: NAMES.slice(0, 2), start: [...pageColor, ...firstDie(say), ...secondDie(say)] }),
            },
            {
                key: "button",
                title: { en: "The button", tr: "Düğme" },
                text: [
                    { en: "`Button` makes a button. `text` is what is written on it.", tr: "`Button` bir düğme yapar. `text`, üstünde yazandır." },
                    { en: "A function is work with a name. `rollTheDice` does nothing until somebody calls it.",
                        tr: "Fonksiyon, adı olan bir iştir. `rollTheDice` çağrılana kadar bir şey yapmaz." },
                    { en: "`btnRoll.on(\"click\", rollTheDice);` calls it at every press.", tr: "`btnRoll.on(\"click\", rollTheDice);` onu her basışta çağırır." },
                ],
                task: { en: "Put a button under the dice. When it is pressed, the second die shows 3.", tr: "Zarların altına bir düğme koy. Basınca ikinci zar 3 göstersin." },
                checks: [
                    { text: { en: "The button is on the page", tr: "Düğme sayfada" }, test: look => look.buttons().length > 0 },
                    {
                        text: { en: "It is under the dice", tr: "Zarların altında" },
                        test: look => look.buttons()[0].top >= Math.max(...look.icons().map(icon => icon.top + icon.height)),
                    },
                    {
                        text: { en: "A press shows 3 on the second die", tr: "Basınca ikinci zar 3 gösteriyor" },
                        test: look => {
                            const face = facesOf(look, 1)[0];
                            return { isDone: face === "3", now: face || "" };
                        },
                    },
                ],
                hints: [
                    { en: "The dice end at 50 + 100 = 150 from the top. The button starts lower.", tr: "Zarlar üstten 50 + 100 = 150'de biter. Düğme daha aşağıda başlar." },
                    { en: "In `rollTheDice` load another picture into the second die: `images/dice3.png`", tr: "`rollTheDice` içinde ikinci zara başka bir resim yükle: `images/dice3.png`" },
                ],
                goal: { left: 235, top: 200, width: 130, height: 50 },
                opening: say => program(say, {
                    names: NAMES, start: [...pageColor, ...firstDie(say), ...secondDie(say), ...place(say, "The button under the dice", "Zarların altındaki düğme")],
                    roll: place(say, "The work of the button", "Düğmenin işi").slice(1),
                }),
                solution: withRoll(() => [THREE]),
            },
            {
                key: "random",
                title: { en: "A random number", tr: "Rastgele sayı" },
                text: [
                    { en: "`random(1, 6)` picks a number from 1 to 6. 1 and 6 can come too.", tr: "`random(1, 6)` 1 ile 6 arasında bir sayı seçer. 1 ve 6 da gelebilir." },
                    { en: "`const number1 = random(1, 6);` keeps the number under a name, so it can be used again.",
                        tr: "`const number1 = random(1, 6);` sayıyı bir adla saklar; sonra yeniden kullanılır." },
                    { en: "To see the numbers, write them on the button: `btnRoll.text = number1 + \" - \" + number2;`",
                        tr: "Sayıları görmek için düğmenin üstüne yaz: `btnRoll.text = number1 + \" - \" + number2;`" },
                ],
                task: { en: "At every press pick two random numbers and write them on the button.", tr: "Her basışta iki rastgele sayı seç ve düğmenin üstüne yaz." },
                checks: [
                    { text: { en: "Two numbers are on the button", tr: "Düğmenin üstünde iki sayı var" }, test: look => numbersOf(look).every(numbers => numbers.length === 2) },
                    { text: { en: "Both are from 1 to 6", tr: "İkisi de 1 ile 6 arasında" }, test: look => onlyDieNumbers(numbersOf(look).flat()) },
                    {
                        text: { en: "All the numbers of a die can come", tr: "Zarın bütün sayıları gelebiliyor" },
                        test: look => [0, 1].every(index => countOf(numbersOf(look).map(numbers => numbers[index])) >= 6),
                    },
                    { text: { en: "The two numbers are picked apart", tr: "İki sayı ayrı ayrı seçiliyor" }, test: look => numbersOf(look).some(([first, second]) => first !== second) },
                ],
                hints: [
                    { en: "Two names, two picks: `number1` and `number2`", tr: "İki ad, iki seçim: `number1` ve `number2`" },
                ],
                opening: withRoll(say => [THREE, ...place(say, "Two random numbers", "İki rastgele sayı")]),
                solution: withRoll(showsNumbers),
            },
            {
                key: "pictures",
                title: { en: "From a number to a picture", tr: "Sayıdan resme" },
                text: [
                    { en: "The files are dice1.png, dice2.png ... dice6.png: only the number changes.", tr: "Dosyaların adı dice1.png, dice2.png ... dice6.png: yalnız sayı değişir." },
                    { en: "`+` joins texts. When `number1` is 4, `\"images/dice\" + number1 + \".png\"` is `\"images/dice4.png\"`.",
                        tr: "`+` yazıları birleştirir. `number1` 4 ise `\"images/dice\" + number1 + \".png\"`, `\"images/dice4.png\"` olur." },
                    { en: "Delete the line that always shows dice3.png. The button does not have to show the numbers any more either.",
                        tr: "Hep dice3.png gösteren satırı sil. Düğmenin de artık sayıları göstermesi gerekmez." },
                ],
                task: { en: "At every press each die shows the picture of its own number.", tr: "Her basışta her zar kendi sayısının resmini göstersin." },
                checks: [
                    {
                        text: { en: "Every number has a picture", tr: "Her sayının bir resmi var" },
                        test: look => {
                            const answer = onlyDieNumbers([...facesOf(look, 0), ...facesOf(look, 1)]);
                            return answer.now ? { ...answer, now: "dice" + answer.now + ".png" } : answer;
                        },
                    },
                    { text: { en: "The first die changes", tr: "Birinci zar değişiyor" }, test: look => countOf(facesOf(look, 0)) >= 6 },
                    { text: { en: "The second die changes", tr: "İkinci zar değişiyor" }, test: look => countOf(facesOf(look, 1)) >= 6 },
                    {
                        text: { en: "The dice are rolled apart", tr: "Zarlar ayrı ayrı atılıyor" },
                        test: look => {
                            const second = facesOf(look, 1);
                            return facesOf(look, 0).some((face, i) => face !== second[i]);
                        },
                    },
                ],
                hints: [
                    { en: "`imgDice1` takes `number1`, `imgDice2` takes `number2`", tr: "`imgDice1`, `number1` sayısını; `imgDice2`, `number2` sayısını alır" },
                ],
                opening: withRoll(say => [...showsNumbers(say), ...place(say, "The pictures of the numbers", "Sayıların resimleri")]),
                solution: withRoll(showsPictures),
            },
            {
                key: "turn",
                title: { en: "Turn the dice", tr: "Zarları döndür" },
                text: [
                    { en: "A real die never stops straight. `rotate` turns an object: 0 is straight, 90 is a quarter turn.",
                        tr: "Gerçek bir zar düz durmaz. `rotate` nesneyi döndürür: 0 düz, 90 çeyrek turdur." },
                    { en: "`random` works for an angle too.", tr: "`random` açı seçmek için de kullanılır." },
                ],
                task: { en: "At every press turn each die by a random angle from 0 to 90.", tr: "Her basışta her zarı 0 ile 90 arasında rastgele bir açıyla döndür." },
                checks: [
                    { text: { en: "The first die turns", tr: "Birinci zar dönüyor" }, test: look => countOf(turnsOf(look, 0)) > 2 },
                    { text: { en: "The second die turns", tr: "İkinci zar dönüyor" }, test: look => countOf(turnsOf(look, 1)) > 2 },
                    {
                        text: { en: "The angle is from 0 to 90", tr: "Açı 0 ile 90 arasında" },
                        test: look => {
                            const all = [...turnsOf(look, 0), ...turnsOf(look, 1)];
                            const wrong = all.find(turn => turn < 0 || turn > MOST_TURN);
                            return { isDone: all.length > 0 && wrong === undefined, now: wrong === undefined ? "" : String(wrong) };
                        },
                    },
                ],
                hints: [
                    { en: "`imgDice1.rotate = random(0, 90);`, then the same for the second die", tr: "`imgDice1.rotate = random(0, 90);`, sonra aynısı ikinci zar için" },
                ],
                opening: withRoll(say => [...showsPictures(say), ...place(say, "The turn of the dice", "Zarların dönüşü")]),
                solution: withRoll(say => [...showsPictures(say), ...turns]),
            },
        ],

        // After the last step: no checks, the project belongs to the learner
        ideas: [
            { en: "Write the total under the dice: 5 + 2 = 7", tr: "Zarların altına toplamı yaz: 5 + 2 = 7" },
            { en: "Roll with the Space key too", tr: "Boşluk tuşuyla da atılsın" },
            { en: "Roll until both show the same number", tr: "İkisi aynı gelene kadar at" },
        ],
    };

})();
