// Bismillah
// lessons/tic-tac-toe/lesson.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// Tic-tac-toe, from 01-basic-js-by-example/_first-coding-projects/05-xox-game.htm: a loop in a loop, and whose turn it is.
var OzdenLessons = window.OzdenLessons || {};

OzdenLessons["tic-tac-toe"] = (function () {

    const { place, make, isAt, isSized, rightOf, bottomOf } = LessonParts;
    const SIDE = 3;
    const GAP = 10;

    // *** WHAT THE CHECKS ASK
    const squares = look => look.icons();
    const signIn = square => square?.file.match(/xox-(\w+)\.svg$/)?.[1] || "";
    const signs = look => squares(look).map(signIn);
    const isShown = look => squares(look).length > 0 && squares(look).every(square => square.isShown);
    const signName = sign => ({ x: "X", o: "O", empty: "" }[sign] ?? sign);

    // The squares that are pressed, and their signs after each press. WHY one full square before the empty one: two
    // would use up two turns, and the sign that comes next would be right again
    const ORDER = [0, 4, 8, 0, 2, 4];
    const play = look => look.once("play", () => {
        const word = () => look.labels()[0]?.text || "";
        const views = [{ signs: signs(look), word: word() }];
        for (const index of ORDER) {
            squares(look)[index]?.press();
            views.push({ signs: signs(look), word: word() });
        }
        return views;
    });
    const signsAt = (look, press) => play(look)[press].signs;

    // The gaps between the squares that stand side by side, and one under the other
    const gapsAcross = list => list.slice(1).map((square, i) => square.left - rightOf(list[i]));
    const rowsOf = list => Array.from({ length: SIDE }, (_, row) => list.slice(row * SIDE, (row + 1) * SIDE));
    const sorted = look => squares(look).sort((one, other) => one.top - other.top || one.left - other.left);
    const wrongGap = gaps => gaps.find(gap => gap !== GAP);

    const countIs = count => look => ({ isDone: squares(look).length === count, now: String(squares(look).length) });

    // *** THE CODE, part by part
    const pageColor = ["    page.color = \"whitesmoke\";"];
    // values: how the place of the square is written. indent: it stands in loops
    const square = (left, top, indent, more = []) => [
        ...make("const square", "Icon", { left, top, width: 100, height: 100 }, indent), indent + "square.load(\"images/xox-empty.svg\");",
        ...more.map(line => indent + line),
    ];
    const STEP = "    ";
    const inRow = lines => [STEP + "for (let column = 0; column < 3; column++) {", ...lines, STEP + "}"];
    const board = (say, more) => [
        "", say("    // The board: three rows, three squares in each", "    // Tahta: üç satır, her satırda üç kare"),
        STEP + "for (let row = 0; row < 3; row++) {",
        STEP + STEP + "for (let column = 0; column < 3; column++) {",
        ...square("60 + column * 110", "50 + row * 110", STEP.repeat(3), more),
        STEP + STEP + "}", STEP + "}",
    ];
    const firstSquare = say => ["", say("    // A square", "    // Bir kare"), ...square("60", "50", STEP)];
    const row = say => ["", say("    // Three squares in a row", "    // Yan yana üç kare"), ...inRow(square("60 + column * 110", "50", STEP + STEP))];
    const CLICK = "square.on(\"click\", putSign);";
    const nextLabel = say => ["", say("    // Whose turn it is", "    // Sıra kimde"),
        ...make("lblNext", "Label", { left: 420, top: 50, text: say("\"Next: X\"", "\"Sıra: X\""), fontSize: 26 })];

    const question = ["    if (whoIsNext === \"x\") {", "        whoIsNext = \"o\";", "    } else {", "        whoIsNext = \"x\";", "    }"];
    const fullStays = ["    if (square.sign) return;"];
    const putsNext = ["    square.load(\"images/xox-\" + whoIsNext + \".svg\");"];
    const remembers = ["    square.sign = whoIsNext;"];
    const says = say => [say("    lblNext.text = \"Next: \" + whoIsNext.toUpperCase();", "    lblNext.text = \"Sıra: \" + whoIsNext.toUpperCase();")];
    const putSign = lines => [{ about: ["Puts the sign into the square that was pressed", "Basılan kareye işareti koyar"], name: "putSign", params: "square", lines }];
    const program = (say, names, start, functions = []) => LessonParts.program(say, { names, start: [...pageColor, ...start], functions });
    const TURN = ["let whoIsNext = \"x\";"];

    return {
        key: "tic-tac-toe",
        name: { en: "Tic-tac-toe", tr: "XOX" },
        about: { en: "Two players put X and O into the nine squares in turn.", tr: "İki oyuncu dokuz kareye sırayla X ve O koyar." },
        learns: { en: "Whose turn is it?", tr: "Sıra kimde?" },
        page: { width: 600, height: 420 },
        files: ["images/xox-empty.svg", "images/xox-x.svg", "images/xox-o.svg"],

        steps: [
            {
                key: "square",
                title: { en: "One square", tr: "Bir kare" },
                text: [
                    { en: "`Icon` puts a picture on the page, `load` says which file it shows.", tr: "`Icon` sayfaya bir resim koyar, `load` hangi dosyayı göstereceğini söyler." },
                    { en: "The squares are pictures: `images/xox-empty.svg` is an empty one, `xox-x.svg` and `xox-o.svg` are the full ones.",
                        tr: "Kareler birer resimdir: `images/xox-empty.svg` boş olanı, `xox-x.svg` ve `xox-o.svg` dolu olanlardır." },
                    { en: "`const square = ...` gives a name that is only used between these `{ }`.", tr: "`const square = ...` yalnız bu `{ }` arasında kullanılan bir ad verir." },
                ],
                task: { en: "Put an empty square of 100 × 100 px at left 60, top 50.", tr: "Soldan 60, üstten 50 px uzağa 100 × 100 px boş bir kare koy." },
                checks: [
                    { text: { en: "There is a square on the page", tr: "Sayfada bir kare var" }, test: look => squares(look).length > 0 },
                    isAt(look => squares(look)[0], 60, 50), isSized(look => squares(look)[0], 100, 100),
                    { text: { en: "It is empty", tr: "Kare boş" }, test: look => isShown(look) && signs(look)[0] === "empty" },
                ],
                hints: [
                    { en: "First `const square = Icon({ ... });`, then `square.load(\"images/xox-empty.svg\");`", tr: "Önce `const square = Icon({ ... });`, sonra `square.load(\"images/xox-empty.svg\");`" },
                ],
                goal: { left: 60, top: 50, width: 100, height: 100 },
                opening: say => program(say, [], place(say, "A square", "Bir kare")),
                solution: say => program(say, [], firstSquare(say)),
            },
            {
                key: "row",
                title: { en: "Three in a row", tr: "Yan yana üç kare" },
                text: [
                    { en: "`for (let column = 0; column < 3; column++) { ... }` runs its lines three times: `column` is 0, then 1, then 2.",
                        tr: "`for (let column = 0; column < 3; column++) { ... }` içindekileri üç kez yapar: `column` önce 0, sonra 1, sonra 2 olur." },
                    { en: "A square is 100 wide and leaves 10 after it, so each one starts 110 further: `60 + column * 110` is 60, 170 and 280.",
                        tr: "Kare 100 genişliğinde, arkasında 10 boşluk var; yani her kare 110 sonra başlar: `60 + column * 110`, 60, 170 ve 280 olur." },
                    { en: "You do not have to write each place by hand: put the lines of the square into the `{ }` of the loop.",
                        tr: "Yerleri tek tek yazmak gerekmez: karenin satırlarını döngünün `{ }` arasına al." },
                ],
                task: { en: "Make three squares side by side, with 10 px between them.", tr: "Aralarında 10 px boşluk olan, yan yana üç kare yap." },
                checks: [
                    { text: { en: "There are three squares", tr: "Üç kare var" }, test: countIs(SIDE) },
                    { text: { en: "They are on one line", tr: "Aynı hizadalar" }, test: look => squares(look).length > 1 && squares(look).every(({ top }) => top === squares(look)[0].top) },
                    {
                        text: { en: "There are 10 px between them", tr: "Aralarında 10 px var" },
                        test: look => {
                            const gaps = gapsAcross(sorted(look));
                            return { isDone: gaps.length > 0 && wrongGap(gaps) === undefined, now: gaps.length ? wrongGap(gaps) + " px" : "" };
                        },
                    },
                ],
                hints: [
                    { en: "The `{` of the loop stands over the square, its `}` under it", tr: "Döngünün `{` işareti karenin üstünde, `}` işareti altında durur" },
                    { en: "In the square: `left: 60 + column * 110,`", tr: "Karenin içinde: `left: 60 + column * 110,`" },
                ],
                goal: { left: 60, top: 50, width: 320, height: 100 },
                opening: say => program(say, [], [...firstSquare(say), ...place(say, "The loop: put the square into it", "Döngü: kareyi içine al")]),
                solution: say => program(say, [], row(say)),
            },
            {
                key: "board",
                title: { en: "The board", tr: "Tahta" },
                text: [
                    { en: "A loop can stand in another one. The outer one goes from row to row, the inner one makes the three squares of that row.",
                        tr: "Bir döngü başka bir döngünün içinde durabilir. Dıştaki satır satır gider, içteki o satırın üç karesini yapar." },
                    { en: "`row` works for `top` as `column` does for `left`: `50 + row * 110`.", tr: "`column`, `left` için ne yapıyorsa `row` da `top` için onu yapar: `50 + row * 110`." },
                ],
                task: { en: "Make the board of nine squares: three rows.", tr: "Dokuz karelik tahtayı yap: üç satır." },
                checks: [
                    { text: { en: "There are nine squares", tr: "Dokuz kare var" }, test: countIs(SIDE * SIDE) },
                    {
                        text: { en: "They stand in three rows", tr: "Üç satır hâlindeler" },
                        test: look => {
                            const count = new Set(squares(look).map(({ top }) => top)).size;
                            return { isDone: count === SIDE, now: String(count) };
                        },
                    },
                    {
                        text: { en: "There are 10 px between the rows too", tr: "Satırlar arasında da 10 px var" },
                        test: look => {
                            const rows = rowsOf(sorted(look)).map(([first]) => first);
                            const gaps = rows.slice(1).map((square, i) => square.top - bottomOf(rows[i]));
                            return { isDone: wrongGap(gaps) === undefined, now: wrongGap(gaps) + " px" };
                        },
                    },
                ],
                hints: [
                    { en: "`for (let row = 0; row < 3; row++) {` stands over the loop you have", tr: "`for (let row = 0; row < 3; row++) {` elindeki döngünün üstünde durur" },
                    { en: "In the square: `top: 50 + row * 110,`", tr: "Karenin içinde: `top: 50 + row * 110,`" },
                ],
                goal: { left: 60, top: 50, width: 320, height: 320 },
                opening: say => program(say, [], [...row(say), ...place(say, "The loop of the rows: put the other one into it", "Satırların döngüsü: öbürünü içine al")]),
                solution: say => program(say, [], board(say)),
            },
            {
                key: "press",
                title: { en: "A press on a square", tr: "Kareye basmak" },
                text: [
                    { en: "`on` works for a picture too. All nine squares call the same function: `putSign`.", tr: "`on` resimde de çalışır. Dokuz karenin hepsi aynı fonksiyonu çağırır: `putSign`." },
                    { en: "The function gets the object that was pressed. Its name is in the `( )`: `function (square)`.",
                        tr: "Fonksiyona, basılan nesne verilir. Adı `( )` içinde durur: `function (square)`." },
                ],
                task: { en: "Let a square show X when it is pressed.", tr: "Basılan kare X göstersin." },
                checks: [
                    { text: { en: "The square that is pressed shows X", tr: "Basılan kare X gösteriyor" }, test: look => ({ isDone: signsAt(look, 1)[0] === "x", now: signName(signsAt(look, 1)[0]) }) },
                    { text: { en: "The other squares stay empty", tr: "Öbür kareler boş kalıyor" }, test: look => signsAt(look, 1).length > 1 && signsAt(look, 1)[0] !== "empty" && signsAt(look, 1).slice(1).every(sign => sign === "empty") },
                ],
                hints: [
                    { en: "In the loop, under `load`: `square.on(\"click\", putSign);`", tr: "Döngüde, `load` satırının altında: `square.on(\"click\", putSign);`" },
                    { en: "In `putSign`: `square.load(\"images/xox-x.svg\");`", tr: "`putSign` içinde: `square.load(\"images/xox-x.svg\");`" },
                ],
                opening: say => program(say, [], board(say, ["", say("// When it is pressed: write it here", "// Basınca: buraya yaz"), ""]), putSign(place(say, "The new picture of the square", "Karenin yeni resmi").slice(1))),
                solution: say => program(say, [], board(say, [CLICK]), putSign(["    square.load(\"images/xox-x.svg\");"])),
            },
            {
                key: "turn",
                title: { en: "Whose turn is it?", tr: "Sıra kimde?" },
                text: [
                    { en: "`let whoIsNext = \"x\";` keeps whose turn it is. It stands at the top, so it is not forgotten between two presses.",
                        tr: "`let whoIsNext = \"x\";` sıranın kimde olduğunu tutar. En üstte durduğu için iki basış arasında unutulmaz." },
                    { en: "`\"images/xox-\" + whoIsNext + \".svg\"` is the name of the right picture.", tr: "`\"images/xox-\" + whoIsNext + \".svg\"` doğru resmin adıdır." },
                    { en: "`if (question) { ... } else { ... }`: it was x, now it is o; else it is x again.",
                        tr: "`if (soru) { ... } else { ... }`: x idiyse artık o; değilse yeniden x." },
                ],
                task: { en: "Put X at the first press, O at the second one, and go on in turn.", tr: "İlk basışta X, ikincide O koy ve sırayla devam et." },
                checks: [
                    { text: { en: "The first press puts X", tr: "İlk basış X koyuyor" }, test: look => ({ isDone: signsAt(look, 1)[ORDER[0]] === "x", now: signName(signsAt(look, 1)[ORDER[0]]) }) },
                    { text: { en: "The second one puts O", tr: "İkincisi O koyuyor" }, test: look => ({ isDone: signsAt(look, 2)[ORDER[1]] === "o", now: signName(signsAt(look, 2)[ORDER[1]]) }) },
                    { text: { en: "The third one puts X again", tr: "Üçüncüsü yeniden X koyuyor" }, test: look => ({ isDone: signsAt(look, 3)[ORDER[2]] === "x", now: signName(signsAt(look, 3)[ORDER[2]]) }) },
                ],
                hints: [
                    { en: "The question: `if (whoIsNext === \"x\") {`", tr: "Soru: `if (whoIsNext === \"x\") {`" },
                    { en: "In it `whoIsNext = \"o\";`, in `else` `whoIsNext = \"x\";`", tr: "İçinde `whoIsNext = \"o\";`, `else` içinde `whoIsNext = \"x\";`" },
                ],
                opening: say => program(say, TURN, board(say, [CLICK]), putSign(["    square.load(\"images/xox-x.svg\");", ...place(say, "The turn goes to the other one", "Sıra öbürüne geçer")])),
                solution: say => program(say, TURN, board(say, [CLICK]), putSign([...putsNext, ...question])),
            },
            {
                key: "full",
                title: { en: "A full square stays", tr: "Dolu kare değişmesin" },
                text: [
                    { en: "Now a press can change an X into an O. An object can keep a value of yours: `square.sign = whoIsNext;`",
                        tr: "Şimdi bir basış X'i O yapabiliyor. Nesne, senin verdiğin bir değeri saklayabilir: `square.sign = whoIsNext;`" },
                    { en: "`return` leaves the function at once. `if (square.sign) return;` stops when there is a sign already.",
                        tr: "`return` fonksiyondan hemen çıkar. `if (square.sign) return;` karede zaten bir işaret varsa durur." },
                ],
                task: { en: "Nothing should happen when a full square is pressed.", tr: "Dolu kareye basınca hiçbir şey olmasın." },
                checks: [
                    { text: { en: "A full square keeps its sign", tr: "Dolu kare işaretini koruyor" }, test: look => ({ isDone: signsAt(look, 6)[0] === "x" && signsAt(look, 6)[4] === "o", now: signName(signsAt(look, 4)[0]) }) },
                    {
                        text: { en: "It does not use up the turn", tr: "Sıra da boşa gitmiyor" },
                        // The sign put after the press on a full square is not the one put before it
                        test: look => {
                            const [before, after] = [signsAt(look, 5)[ORDER[2]], signsAt(look, 5)[ORDER[4]]];
                            return { isDone: after !== "empty" && after !== before, now: signName(after) };
                        },
                    },
                ],
                hints: [
                    { en: "The question is the first line of `putSign`", tr: "Soru, `putSign` fonksiyonunun ilk satırıdır" },
                    { en: "Keep the sign before the turn changes: `square.sign = whoIsNext;`", tr: "İşareti sıra değişmeden önce sakla: `square.sign = whoIsNext;`" },
                ],
                opening: say => program(say, TURN, board(say, [CLICK]), putSign([say("    // Is it full: write it here", "    // Dolu mu: buraya yaz"), "    ", ...putsNext, ...question])),
                solution: say => program(say, TURN, board(say, [CLICK]), putSign([...fullStays, ...putsNext, ...remembers, ...question])),
            },
            {
                key: "next",
                title: { en: "Say who is next", tr: "Sırayı yaz" },
                text: [
                    { en: "The code knows whose turn it is, the players do not see it. A `Label` can say it.", tr: "Sıranın kimde olduğunu kod biliyor ama oyuncular görmüyor. Bir `Label` söyleyebilir." },
                    { en: "`toUpperCase()` makes capital letters: `\"x\".toUpperCase()` is `\"X\"`.", tr: "`toUpperCase()` büyük harf yapar: `\"x\".toUpperCase()`, `\"X\"` olur." },
                ],
                task: { en: "Write beside the board whose turn it is. It changes at every press.", tr: "Tahtanın yanına sıranın kimde olduğunu yaz. Her basışta değişsin." },
                checks: [
                    { text: { en: "The label is on the page", tr: "Etiket sayfada" }, test: look => look.labels().length > 0 },
                    { text: { en: "It says X at first", tr: "Başta X diyor" }, test: look => ({ isDone: /\bx\b/i.test(play(look)[0].word), now: play(look)[0].word }) },
                    { text: { en: "It says O after a press", tr: "Bir basıştan sonra O diyor" }, test: look => ({ isDone: /\bo\b/i.test(play(look)[1].word), now: play(look)[1].word }) },
                    { text: { en: "Then X again", tr: "Sonra yeniden X" }, test: look => ({ isDone: /\bx\b/i.test(play(look)[2].word), now: play(look)[2].word }) },
                ],
                hints: [
                    { en: "The label at the right of the board: `left: 420,`", tr: "Etiket tahtanın sağında: `left: 420,`" },
                    { en: "At the end of `putSign`: `lblNext.text = \"Next: \" + whoIsNext.toUpperCase();`", tr: "`putSign` sonunda: `lblNext.text = \"Sıra: \" + whoIsNext.toUpperCase();`" },
                ],
                goal: { left: 420, top: 50, width: 110, height: 36 },
                opening: say => program(say, [...TURN, "lblNext"], [...board(say, [CLICK]), ...place(say, "Whose turn it is", "Sıra kimde")],
                    putSign([...fullStays, ...putsNext, ...remembers, ...question, ...place(say, "The new text of the label", "Etiketin yeni yazısı")])),
                solution: say => program(say, [...TURN, "lblNext"], [...board(say, [CLICK]), ...nextLabel(say)],
                    putSign([...fullStays, ...putsNext, ...remembers, ...question, ...says(say)])),
            },
        ],

        ideas: [
            { en: "A button that empties the board for a new game", tr: "Yeni oyun için tahtayı boşaltan bir düğme" },
            { en: "Count the games that X and O won, with two labels", tr: "X ve O kaç oyun kazandı, iki etiketle say" },
            { en: "A hard one: find by code who has three in a row", tr: "Zor olanı: üçü yan yana getireni kod bulsun" },
        ],
    };

})();
