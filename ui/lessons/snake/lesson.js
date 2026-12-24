// Bismillah
// lessons/snake/lesson.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// The snake game, after 01-basic-js-by-example/_first-coding-projects/11-snake-game.htm: the last project, where the timer,
// the keys, a list and the questions work together. The snake is a list of boxes, its first item is the head.
var OzdenLessons = window.OzdenLessons || {};

OzdenLessons.snake = (function () {

    const { place, make, isSized, moveText } = LessonParts;
    const PAGE = { width: 600, height: 420 };
    const SIZE = 30;
    const LONGEST_TURN = 1.2;       // s: one step of the snake, also with the timer of a beginner (loop() runs every second)
    const TICK = .05;               // s: how often the checks look while they wait for a step
    const MOST_STEPS = 150;         // on the way to an apple
    const APPLES = 3;
    const MIDDLE = { left: 300, top: 210 };
    const WAYS = { ArrowRight: [1, 0], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowUp: [0, -1] };

    // *** WHAT THE CHECKS ASK
    const placeOf = ({ left, top }) => left + ", " + top;
    // The apple has a color of its own and is made after the snake, which has three parts by then
    function parts(look) {
        const boxes = look.boxes();
        const isAlone = ({ color }) => boxes.length > 3 && boxes.filter(box => box.color === color).length === 1;
        const apple = boxes.filter(isAlone).at(-1) || null;
        return { snake: boxes.filter(box => box !== apple), apple };
    }
    const placesOf = look => parts(look).snake.map(placeOf);
    const headNow = look => parts(look).snake[0];
    const isOnPage = ({ left, top }) => left >= 0 && top >= 0 && left + SIZE <= PAGE.width && top + SIZE <= PAGE.height;

    // Lets the time pass until the snake has moved. The answer: the places that are new
    function step(look) {
        const before = placesOf(look);
        for (let waited = 0; waited < LONGEST_TURN; waited += TICK) {
            look.wait(TICK);
            const fresh = parts(look).snake.filter(box => !before.includes(placeOf(box)));
            if (fresh.length) return fresh;
        }
        return [];
    }

    // One step after each key: how far the head went
    const walk = look => look.once("walk", () => {
        const waited = step(look).length;
        const ways = {};
        let head = headNow(look);
        // WHY in this order: the snake never has to turn back into itself
        for (const name of Object.keys(WAYS)) {
            look.key(name);
            const [next = head] = step(look);
            ways[name] = { left: next.left - head.left, top: next.top - head.top };
            head = next;
        }
        return { waited, ways };
    });
    const goes = name => look => {
        const way = walk(look).ways[name];
        return { isDone: way.left === WAYS[name][0] * SIZE && way.top === WAYS[name][1] * SIZE, now: moveText(way) };
    };

    // The places of the body after three steps to the right and one down: the last three places of the head
    const follow = look => look.once("follow", () => {
        const { left, top } = headNow(look);
        const first = placesOf(look);
        look.key("ArrowRight");
        [1, 2, 3].forEach(() => step(look));
        look.key("ArrowDown");
        step(look);
        const wanted = [[3, 1], [3, 0], [2, 0]].map(([right, down]) => placeOf({ left: left + right * SIZE, top: top + down * SIZE }));
        return { first, places: placesOf(look), wanted };
    });

    // The places beside this one where nothing of the snake is
    const freeBeside = ({ left, top }, taken) => Object.entries(WAYS).map(([name, [right, down]]) => ({ name, left: left + right * SIZE, top: top + down * SIZE }))
        .filter(option => isOnPage(option) && !taken.includes(placeOf(option)));

    // The first step of the shortest way to a place, around what is taken; null: there is no way now
    function firstStepTo(goal, head, taken) {
        const seen = new Set([...taken, placeOf(head)]);
        let ends = [{ at: head, first: null }];
        while (ends.length) {
            const next = [];
            for (const { at, first } of ends) {
                for (const option of freeBeside(at, [...seen])) {
                    if (placeOf(option) === placeOf(goal)) return first || option;
                    seen.add(placeOf(option));
                    next.push({ at: option, first: first || option });
                }
            }
            ends = next;
        }
        return null;
    }

    // One step to a place, never into the body. While the body lies in the way: to where there is most room.
    // The answer: where the head is then
    function goTowards(look, head, goal) {
        const taken = placesOf(look);
        const room = option => freeBeside(option, taken).length;
        const best = firstStepTo(goal, head, taken) || freeBeside(head, taken).sort((one, other) => room(other) - room(one))[0];
        if (!best) return head;
        look.key(best.name);
        step(look);
        return best;
    }

    // Drives the head to the apple. The answer: where the head is then, and whether the snake grew on the way
    // WHY at least one step: the apple can jump to the place where the head is
    function eat(look, start) {
        const { apple } = parts(look);
        const count = () => parts(look).snake.length;
        let head = goTowards(look, start, apple);
        const first = count();
        let isEarly = false;
        for (let i = 0; i < MOST_STEPS && placeOf(head) !== placeOf(apple); i++) {
            isEarly ||= count() !== first;
            head = goTowards(look, head, apple);
        }
        return { head, isEarly };
    }

    const meal = look => look.once("meal", () => {
        const view = () => ({ count: parts(look).snake.length, apple: parts(look).apple });
        const views = [view()];
        let head = headNow(look);
        let isEarly = false;
        for (let i = 0; i < APPLES; i++) {
            const eaten = eat(look, head);
            head = eaten.head;
            isEarly ||= eaten.isEarly;
            views.push(view());
        }
        return { views, head, isEarly };
    });
    // So many parts after so many apples, and none before the head was at one
    const EARLY = { en: "it grows before it is there", tr: "elmaya varmadan uzuyor" };
    const partsAfter = (look, apples) => ({ isDone: !meal(look).isEarly && meal(look).views[apples].count === 3 + apples, now: String(meal(look).views[apples].count) });

    const endText = look => look.labels().map(({ text }) => text).join(" ").trim();
    // What the page shows after the head has met the wall or the body, and after one more key
    function ending(look) {
        const text = endText(look);
        const places = placesOf(look).join(" | ");
        for (const name of ["ArrowDown", "ArrowLeft", "ArrowUp"]) {
            look.key(name);
            look.wait(LONGEST_TURN);
        }
        return { text, isStill: places === placesOf(look).join(" | "), isInside: parts(look).snake.every(isOnPage) };
    }
    // The four walls: the key that leads there, the place of the head at it, and how it is said that the snake goes out
    const WALLS = [
        { name: "ArrowRight", isAt: ({ left }) => left === PAGE.width - SIZE, out: { en: "it goes out at the right", tr: "sağdan çıkıyor" } },
        { name: "ArrowDown", isAt: ({ top }) => top === PAGE.height - SIZE, out: { en: "it goes out at the bottom", tr: "aşağıdan çıkıyor" } },
        { name: "ArrowLeft", isAt: ({ left }) => left === 0, out: { en: "it goes out at the left", tr: "soldan çıkıyor" } },
        { name: "ArrowUp", isAt: ({ top }) => top === 0, out: { en: "it goes out at the top", tr: "yukarıdan çıkıyor" } },
    ];
    // Drives the head on until it stands, outside of the page or at a wall
    function meetWall(look, { name, isAt }) {
        const before = placesOf(look);
        look.key(name);
        look.wait(PAGE.width / SIZE * LONGEST_TURN);
        const { snake } = parts(look);
        // WHY the last place in the way of the key: the head may be any part of the list
        const isHead = part => snake.every(other => WAYS[name][0] * (part.left - other.left) >= 0 && WAYS[name][1] * (part.top - other.top) >= 0);
        return { hasMoved: before.join() !== placesOf(look).join(), isInside: snake.every(isOnPage), head: snake.find(isHead), isAtWall: snake.filter(isHead).some(isAt) };
    }
    const wall = look => look.once("wall", () => {
        const first = endText(look);
        const met = [{ ...WALLS[0], ...meetWall(look, WALLS[0]) }];
        const end = ending(look);
        // WHY the loop again: only one wall can be met in a game, and the others may have been forgotten. A game that has
        // another way to stop does not go on: then the first wall says it all
        for (const other of WALLS.slice(1)) {
            if (!end.isInside || !end.isStill || !met.at(-1).isInside) break;
            look.labels().forEach(label => label.put(""));
            setLoopTimer(200);
            const found = meetWall(look, other);
            if (!found.hasMoved) break;
            met.push({ ...other, ...found });
        }
        const early = met.find(({ isInside, isAtWall }) => isInside && !isAtWall);
        return { first, ...end, early: early?.head || null, out: met.find(({ isInside }) => !isInside)?.out || null };
    });
    // The keys that lead the head around a square of four places, back to where it is now. WHY room behind it too: a snake
    // that does not feel its body goes on there, and the wall must not end the game
    function squareFrom(look, head) {
        const back = { ArrowLeft: "ArrowRight", ArrowRight: "ArrowLeft", ArrowUp: "ArrowDown", ArrowDown: "ArrowUp" };
        const taken = placesOf(look);
        for (const one of freeBeside(head, taken)) {
            for (const other of freeBeside(one, taken)) {
                const isCorner = other.left !== head.left && other.top !== head.top;
                const last = { left: head.left + other.left - one.left, top: head.top + other.top - one.top };
                const [right, down] = [one.left - other.left, one.top - other.top];
                const isRoomBehind = isOnPage({ left: head.left + 2 * right, top: head.top + 2 * down }) && !taken.includes(placeOf({ left: head.left + right, top: head.top + down }));
                if (isCorner && isRoomBehind && !taken.includes(placeOf(last))) return [one.name, other.name, back[one.name], back[other.name]];
            }
        }
        return [];
    }
    // A long snake goes around the square: the body still is where the head began
    const bite = look => look.once("bite", () => {
        let { head } = meal(look);
        const before = endText(look);
        // In a corner there is no room for it
        for (let i = 0; i < MOST_STEPS && !squareFrom(look, head).length; i++) head = goTowards(look, head, MIDDLE);
        for (const name of squareFrom(look, head)) {
            look.key(name);
            step(look);
        }
        return { before, ...ending(look) };
    });

    // *** THE CODE, part by part
    const pageColor = ["    page.color = \"#EAF4EA\";"];
    const FIRST = "    addPart(300, 210);";
    const head = say => ["", say("    // The head", "    // Baş"), FIRST];
    const body = say => ["", say("    // The head and two parts behind it", "    // Baş ve arkasında iki parça"), FIRST, "    addPart(270, 210);", "    addPart(240, 210);"];
    const applePart = say => ["", say("    // The apple", "    // Elma"), ...make("boxApple", "Box", { left: 450, top: 210, width: SIZE, height: SIZE, color: "\"tomato\"", round: 15 })];
    const endLabel = say => ["", say("    // What is said at the end", "    // Oyun bitince yazan"), ...make("lblEnd", "Label", { left: 100, top: 150, width: 400, text: "\"\"", fontSize: 40, textAlign: "\"center\"" })];
    const timer = say => ["", say("    // loop() runs five times in a second", "    // loop() saniyede beş kez çalışır"), "    setLoopTimer(200);"];
    const keys = ["    page.on(\"keydown\", turn);"];

    const makesPart = ["    snake.push(Box({", "        left: left,", "        top: top,", "        width: SIZE,", "        height: SIZE,", "        color: \"seagreen\",", "        round: 6,", "    }));"];
    const oneStep = ["    snake[0].left = snake[0].left + SIZE;"];
    const waits = say => ["    if (direction === \"\") return;", "", say("    // The next place of the head", "    // Başın sıradaki yeri"), "    let left = snake[0].left;", "    let top = snake[0].top;"];
    const ways = ["    if (direction === \"ArrowRight\") left = left + SIZE;", "    if (direction === \"ArrowLeft\") left = left - SIZE;", "    if (direction === \"ArrowUp\") top = top - SIZE;", "    if (direction === \"ArrowDown\") top = top + SIZE;"];
    const headMoves = ["", "    snake[0].left = left;", "    snake[0].top = top;"];
    const lastToFront = say => ["", say("    // The last part goes to the front", "    // En arkadaki parça öne geçer"), "    const last = snake.pop();", "    last.left = left;", "    last.top = top;", "    snake.unshift(last);"];
    const eats = ["", "    if (left === boxApple.left && top === boxApple.top) {", "        addPart(left, top);", "        boxApple.left = random(0, 19) * SIZE;", "        boxApple.top = random(0, 13) * SIZE;", "    }"];
    const atWall = ["", "    if (left < 0 || left > 570 || top < 0 || top > 390) {", "        endGame();", "        return;", "    }"];
    const atBody = ["", "    for (let i = 0; i < snake.length; i++) {", "        if (snake[i].left === left && snake[i].top === top) {", "            endGame();", "            return;", "        }", "    }"];
    const ends = say => ["    setLoopTimer(0);", say("    lblEnd.text = \"Game over\";", "    lblEnd.text = \"Oyun bitti\";")];
    const turns = lines => ["    if (event.key.startsWith(\"Arrow\")) {", ...lines, "    }"];
    const KEEPS = ["        direction = event.key;"];

    const addPart = lines => ({ about: ["Makes one part of the snake and puts it at the end of the list", "Yılanın bir parçasını yapar, listenin sonuna ekler"], name: "addPart", params: "left, top", lines });
    const loop = lines => ({ about: ["Moves the snake one step", "Yılanı bir adım yürütür"], name: "loop", lines });
    const turn = lines => ({ about: ["Keeps the arrow that was pressed", "Basılan oku aklında tutar"], name: "turn", params: "self, event", lines });
    const endGame = lines => ({ about: ["Stops the game", "Oyunu durdurur"], name: "endGame", lines });

    const program = (say, { names = [], start, functions }) => LessonParts.program(say, { names, data: ["const SIZE = 30;", "const snake = [];"], start: [...pageColor, ...start], functions });
    const DIRECTION = "let direction = \"\";";
    const withKeys = (say, start, lines, keeps = KEEPS) => program(say, { names: [DIRECTION], start: [...start, ...timer(say), ...keys], functions: [addPart(makesPart), turn(turns(keeps)), loop(lines)] });
    const withApple = (say, lines) => program(say, { names: ["boxApple", DIRECTION], start: [...body(say), ...applePart(say), ...timer(say), ...keys], functions: [addPart(makesPart), turn(turns(KEEPS)), loop(lines)] });
    const withEnd = (say, end, lines) => program(say, { names: ["boxApple", "lblEnd", DIRECTION], start: [...body(say), ...applePart(say), ...endLabel(say), ...timer(say), ...keys],
        functions: [addPart(makesPart), turn(turns(KEEPS)), endGame(end), loop(lines)] });

    return {
        key: "snake",
        name: { en: "Snake", tr: "Yılan oyunu" },
        about: { en: "A whole game: the snake eats apples, grows, and must not hit the wall or itself.", tr: "Baştan sona bir oyun: yılan elma yer, uzar, duvara ve kendine çarpmamalıdır." },
        learns: { en: "Everything together", tr: "Hepsi bir arada" },
        page: PAGE,

        steps: [
            {
                key: "head",
                title: { en: "The head", tr: "Baş" },
                text: [
                    { en: "The snake is a list of boxes. `addPart(300, 210);` calls the function with two values: they are `left` and `top` in it.", tr: "Yılan, kutulardan bir listedir. `addPart(300, 210);` fonksiyonu iki değerle çağırır: içeride `left` ve `top` adını alırlar." },
                    { en: "`SIZE` is 30: every place on the page is a multiple of 30. So two things are at the same place, or they are not.", tr: "`SIZE` 30'dur: sayfadaki her yer 30'un katıdır. Böylece iki şey ya aynı yerdedir ya değildir." },
                ],
                task: { en: "Let `addPart` make a box of 30 × 30 px at `left`, `top` and put it into `snake`.", tr: "`addPart`, `left`, `top` noktasına 30 × 30 px bir kutu yapsın ve onu `snake` içine koysun." },
                checks: [
                    { text: { en: "There is a box on the page", tr: "Sayfada bir kutu var" }, test: look => look.boxes().length > 0 },
                    isSized(look => look.boxes()[0], SIZE, SIZE),
                    { text: { en: "Its place is 300, 210", tr: "Yeri 300, 210" }, test: look => ({ isDone: placeOf(look.boxes()[0]) === "300, 210", now: placeOf(look.boxes()[0]) }) },
                ],
                hints: [
                    { en: "`snake.push(Box({ ... }));`", tr: "`snake.push(Box({ ... }));`" },
                    { en: "In the box: `left: left,`, `top: top,`, `width: SIZE,`, `height: SIZE,` and a `color`", tr: "Kutunun içinde: `left: left,`, `top: top,`, `width: SIZE,`, `height: SIZE,` ve bir `color`" },
                ],
                goal: { left: 300, top: 210, width: SIZE, height: SIZE },
                opening: say => program(say, { start: head(say), functions: [addPart(place(say, "A box, into the list", "Bir kutu, listeye").slice(1))] }),
                solution: say => program(say, { start: head(say), functions: [addPart(makesPart)] }),
            },
            {
                key: "walk",
                title: { en: "It goes by itself", tr: "Kendi gidiyor" },
                text: [
                    { en: "`loop` runs every second by itself. `setLoopTimer(200);` makes it faster: 1000 is one second, so 200 is five times in a second.", tr: "`loop` her saniye kendiliğinden çalışır. `setLoopTimer(200);` onu hızlandırır: 1000 bir saniyedir, 200 ise saniyede beş kez demektir." },
                    { en: "`snake[0]` is the first item of the list, the head.", tr: "`snake[0]` listenin ilk öğesidir, yani baş." },
                ],
                task: { en: "Let the head go one `SIZE` to the right at every step.", tr: "Baş, her adımda bir `SIZE` kadar sağa gitsin." },
                checks: [
                    {
                        text: { en: "One step is 30 px to the right", tr: "Bir adım sağa 30 px" },
                        test: look => look.once("first step", () => {
                            const before = headNow(look);
                            const [after = before] = step(look);
                            const way = { left: after.left - before.left, top: after.top - before.top };
                            return { isDone: way.left === SIZE && way.top === 0, now: moveText(way) };
                        }),
                    },
                    {
                        text: { en: "It goes on", tr: "Yürümeye devam ediyor" },
                        test: look => look.once("more steps", () => {
                            const before = headNow(look).left;
                            [1, 2, 3].forEach(() => step(look));
                            return { isDone: headNow(look).left - before === 3 * SIZE, now: "left " + headNow(look).left };
                        }),
                    },
                ],
                hints: [
                    { en: "`snake[0].left = snake[0].left + SIZE;`", tr: "`snake[0].left = snake[0].left + SIZE;`" },
                ],
                opening: say => program(say, { start: [...head(say), ...timer(say)], functions: [addPart(makesPart), loop(place(say, "One step to the right", "Sağa bir adım").slice(1))] }),
                solution: say => program(say, { start: [...head(say), ...timer(say)], functions: [addPart(makesPart), loop(oneStep)] }),
            },
            {
                key: "keys",
                title: { en: "The arrows", tr: "Oklar" },
                text: [
                    { en: "`turn` only keeps which arrow was pressed. The step is made by `loop`: so the snake goes on when no key is held down.",
                        tr: "`turn` yalnız hangi oka basıldığını aklında tutar. Adımı `loop` atar: tuş basılı tutulmasa da yılan yürür." },
                    { en: "`startsWith(\"Arrow\")` lets only the four arrows in. `direction` is empty at first: the snake waits.", tr: "`startsWith(\"Arrow\")` yalnız dört oku içeri alır. `direction` başta boştur: yılan bekler." },
                    { en: "`left` and `top` are the next place of the head. Change them for the direction. To try it, click the page once first.", tr: "`left` ve `top` başın sıradaki yeridir. Onları yöne göre değiştir. Denerken önce sayfaya bir kez tıkla." },
                ],
                task: { en: "Keep the pressed arrow in `direction`, then change `left` or `top` for each of the four.", tr: "Basılan oku `direction` içinde sakla, sonra dördünün her biri için `left` ya da `top` değerini değiştir." },
                checks: [
                    { text: { en: "Right, 30 px", tr: "Sağa 30 px" }, test: goes("ArrowRight") },
                    { text: { en: "Down", tr: "Aşağı" }, test: goes("ArrowDown") },
                    { text: { en: "Left", tr: "Sola" }, test: goes("ArrowLeft") },
                    { text: { en: "Up", tr: "Yukarı" }, test: goes("ArrowUp") },
                    { text: { en: "It waits for the first arrow", tr: "İlk oku bekliyor" }, test: look => walk(look).waited === 0 && walk(look).ways.ArrowRight.left === SIZE },
                ],
                hints: [
                    { en: "In `turn`: `direction = event.key;`", tr: "`turn` içinde: `direction = event.key;`" },
                    { en: "In `loop`: `if (direction === \"ArrowRight\") left = left + SIZE;`", tr: "`loop` içinde: `if (direction === \"ArrowRight\") left = left + SIZE;`" },
                    { en: "`\"ArrowLeft\"`: `left - SIZE`, `\"ArrowUp\"`: `top - SIZE`, `\"ArrowDown\"`: `top + SIZE`", tr: "`\"ArrowLeft\"`: `left - SIZE`, `\"ArrowUp\"`: `top - SIZE`, `\"ArrowDown\"`: `top + SIZE`" },
                ],
                opening: say => withKeys(say, head(say), [...waits(say), ...place(say, "Another place for each direction", "Her yön için başka bir yer"), ...headMoves], place(say, "Keep the arrow", "Oku sakla", "        ").slice(1)),
                solution: say => withKeys(say, head(say), [...waits(say), ...ways, ...headMoves]),
            },
            {
                key: "body",
                title: { en: "The body follows", tr: "Gövde izliyor" },
                text: [
                    { en: "Look at a snake that goes one step: only its two ends change. So take the last part and put it in front.", tr: "Bir adım atan yılana bak: yalnız iki ucu değişir. O hâlde en arkadaki parçayı al, öne koy." },
                    { en: "`snake.pop()` takes the last item out of the list and gives it to you. `snake.unshift(last)` puts it in at the beginning.",
                        tr: "`snake.pop()` son öğeyi listeden çıkarır ve sana verir. `snake.unshift(last)` onu en başa koyar." },
                ],
                task: { en: "In the place of the last two lines: put the last part at `left`, `top` and make it the first of the list.", tr: "Son iki satırın yerine: en arkadaki parçayı `left`, `top` noktasına koy ve listenin ilki yap." },
                checks: [
                    { text: { en: "The snake has three parts", tr: "Yılanın üç parçası var" }, test: look => ({ isDone: follow(look).first.length === 3, now: String(follow(look).first.length) }) },
                    {
                        text: { en: "The body goes where the head was", tr: "Gövde, başın geçtiği yerden gidiyor" },
                        test: look => ({ isDone: follow(look).places.slice().sort().join() === follow(look).wanted.slice().sort().join(), now: follow(look).places.join(" · ") }),
                    },
                ],
                hints: [
                    { en: "`const last = snake.pop();`", tr: "`const last = snake.pop();`" },
                    { en: "`last.left = left;` and `last.top = top;`", tr: "`last.left = left;` ve `last.top = top;`" },
                    { en: "`snake.unshift(last);`, and the two lines of `snake[0]` go", tr: "`snake.unshift(last);`, `snake[0]` yazan iki satır da gider" },
                ],
                opening: say => withKeys(say, body(say), [...waits(say), ...ways, ...place(say, "The last part goes to the front", "En arkadaki parça öne geçer"), ...headMoves]),
                solution: say => withKeys(say, body(say), [...waits(say), ...ways, ...lastToFront(say)]),
            },
            {
                key: "apple",
                title: { en: "The apple", tr: "Elma" },
                text: [
                    { en: "The head is at the apple when both `left` and `top` are the same.", tr: "`left` de `top` da aynıysa baş elmadadır." },
                    { en: "`addPart(left, top);` makes one more part. It lies under the head and comes out with the next step, as it is the last of the list now.",
                        tr: "`addPart(left, top);` bir parça daha yapar. Başın altında durur, sıradaki adımda ortaya çıkar; çünkü artık listenin sonuncusu odur." },
                    { en: "`random(0, 19) * SIZE` is one of the 20 places from left to right. From top to bottom there are 14.", tr: "`random(0, 19) * SIZE` soldan sağa 20 yerden biridir. Yukarıdan aşağıya 14 yer var." },
                ],
                task: { en: "When the head is at the apple, let the snake grow and put the apple at another place.", tr: "Baş elmaya gelince yılan uzasın, elma başka bir yere geçsin." },
                checks: [
                    { text: { en: "One apple: the snake has 4 parts", tr: "Bir elma: yılan 4 parça" }, test: look => ({ ...partsAfter(look, 1), ...meal(look).isEarly && { now: EARLY } }) },
                    { text: { en: "Three apples: 6 parts", tr: "Üç elma: 6 parça" }, test: look => partsAfter(look, APPLES) },
                    {
                        text: { en: "The apple jumps, and stays on the page", tr: "Elma yer değiştiriyor ve sayfada kalıyor" },
                        test: look => {
                            const apples = meal(look).views.map(({ apple }) => apple).filter(Boolean);
                            const outside = apples.find(apple => !isOnPage(apple) || apple.left % SIZE || apple.top % SIZE);
                            return { isDone: apples.length === APPLES + 1 && !outside && new Set(apples.map(placeOf)).size > 2, now: placeOf(outside || apples.at(-1)) };
                        },
                    },
                ],
                hints: [
                    { en: "`if (left === boxApple.left && top === boxApple.top) {`", tr: "`if (left === boxApple.left && top === boxApple.top) {`" },
                    { en: "In it: `addPart(left, top);`", tr: "İçinde: `addPart(left, top);`" },
                    { en: "Then `boxApple.left = random(0, 19) * SIZE;` and `boxApple.top = random(0, 13) * SIZE;`", tr: "Sonra `boxApple.left = random(0, 19) * SIZE;` ve `boxApple.top = random(0, 13) * SIZE;`" },
                ],
                opening: say => withApple(say, [...waits(say), ...ways, ...lastToFront(say), ...place(say, "Is the head at the apple", "Baş elmada mı")]),
                solution: say => withApple(say, [...waits(say), ...ways, ...lastToFront(say), ...eats]),
            },
            {
                key: "wall",
                title: { en: "The wall", tr: "Duvar" },
                text: [
                    { en: "Ask before the step: is the next place outside the page? The last place at the right is 600 - 30 = 570, at the bottom 420 - 30 = 390.", tr: "Adımdan önce sor: sıradaki yer sayfanın dışında mı? Sağdaki son yer 600 - 30 = 570, alttaki 420 - 30 = 390." },
                    { en: "`||` means or: one of the four is enough.", tr: "`||` ya da demektir: dördünden biri yeter." },
                    { en: "`setLoopTimer(0);` stops the loop. `return;` leaves the function, so the step is not made.", tr: "`setLoopTimer(0);` döngüyü durdurur. `return;` fonksiyondan çıkar, adım atılmaz." },
                ],
                task: { en: "Let `endGame` stop the loop and write \"Game over\". Call it when the next place is outside.", tr: "`endGame` döngüyü durdursun ve \"Oyun bitti\" yazsın. Sıradaki yer dışarıdaysa onu çağır." },
                checks: [
                    {
                        text: { en: "At the wall something is written", tr: "Duvara gelince bir şey yazıyor" },
                        test: look => {
                            const { first, text, early } = wall(look);
                            return { isDone: first === "" && text !== "" && !early, now: early ? { en: "it ends at " + placeOf(early), tr: "oyun " + placeOf(early) + " yerinde bitiyor" } : text };
                        },
                    },
                    { text: { en: "The snake stays on the page", tr: "Yılan sayfada kalıyor" }, test: look => ({ isDone: wall(look).isInside && !wall(look).out, now: wall(look).out }) },
                    { text: { en: "No key moves it any more", tr: "Artık hiçbir tuş onu yürütmüyor" }, test: look => wall(look).text !== "" && wall(look).isStill },
                ],
                hints: [
                    { en: "In `endGame`: `setLoopTimer(0);` and `lblEnd.text = \"Game over\";`", tr: "`endGame` içinde: `setLoopTimer(0);` ve `lblEnd.text = \"Oyun bitti\";`" },
                    { en: "In `loop`: `if (left < 0 || left > 570 || top < 0 || top > 390) {`", tr: "`loop` içinde: `if (left < 0 || left > 570 || top < 0 || top > 390) {`" },
                    { en: "In the `if`: `endGame();`, then `return;`", tr: "`if` içinde: `endGame();`, sonra `return;`" },
                ],
                goal: { left: 100, top: 150, width: 400, height: 56 },
                opening: say => withEnd(say, place(say, "Stop and say it", "Durdur ve yaz").slice(1), [...waits(say), ...ways, ...place(say, "Is it outside the page", "Sayfanın dışında mı"), ...lastToFront(say), ...eats]),
                solution: say => withEnd(say, ends(say), [...waits(say), ...ways, ...atWall, ...lastToFront(say), ...eats]),
            },
            {
                key: "itself",
                title: { en: "Not into itself", tr: "Kendine çarpmasın" },
                text: [
                    { en: "One danger is left: its own body. Go through the list and ask at every part: is it at the next place of the head?", tr: "Bir tehlike kaldı: kendi gövdesi. Listeyi gez ve her parçada sor: başın sıradaki yeri burası mı?" },
                    { en: "`endGame` is there already: the same end is called from two places.", tr: "`endGame` zaten var: aynı son iki yerden çağrılır." },
                    { en: "After this step the game is yours. Eat a few apples!", tr: "Bu adımdan sonra oyun senin. Birkaç elma ye!" },
                ],
                task: { en: "End the game when the next place of the head is on the body.", tr: "Başın sıradaki yeri gövdenin üstündeyse oyunu bitir." },
                checks: [
                    { text: { en: "The snake eats and grows as before", tr: "Yılan eskisi gibi yiyor ve uzuyor" }, test: look => partsAfter(look, APPLES) },
                    { text: { en: "When it bites itself the game is over", tr: "Kendini ısırınca oyun bitiyor" }, test: look => ({ isDone: bite(look).before === "" && bite(look).text !== "", now: bite(look).text }) },
                    { text: { en: "Then it stands still", tr: "Sonra yerinde duruyor" }, test: look => bite(look).text !== "" && bite(look).isStill },
                ],
                hints: [
                    { en: "`for (let i = 0; i < snake.length; i++) {`", tr: "`for (let i = 0; i < snake.length; i++) {`" },
                    { en: "In it: `if (snake[i].left === left && snake[i].top === top) {`", tr: "İçinde: `if (snake[i].left === left && snake[i].top === top) {`" },
                    { en: "In the `if`: `endGame();`, then `return;`", tr: "`if` içinde: `endGame();`, sonra `return;`" },
                ],
                opening: say => withEnd(say, ends(say), [...waits(say), ...ways, ...atWall, ...place(say, "Is its own body there", "Orada kendi gövdesi mi var"), ...lastToFront(say), ...eats]),
                solution: say => withEnd(say, ends(say), [...waits(say), ...ways, ...atWall, ...atBody, ...lastToFront(say), ...eats]),
            },
        ],

        ideas: [
            { en: "Write the score: `snake.length - 3`", tr: "Puanı yaz: `snake.length - 3`" },
            { en: "Go faster with every apple: `setLoopTimer(200 - snake.length * 5);`", tr: "Her elmada hızlan: `setLoopTimer(200 - snake.length * 5);`" },
            { en: "Do not let it turn back: while it goes right, the left arrow does nothing", tr: "Geri dönmesin: sağa giderken sol ok bir şey yapmasın" },
        ],
    };

})();
