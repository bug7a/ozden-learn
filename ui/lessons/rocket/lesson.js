// Bismillah
// lessons/rocket/lesson.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// The rocket, from 01-basic-js-by-example/_first-coding-projects/13-move-the-rocket.htm: the keys of the keyboard, and
// two objects that meet.
var OzdenLessons = window.OzdenLessons || {};

OzdenLessons.rocket = (function () {

    const { place, make, isAt, isSized, rightOf, bottomOf, numbersIn, moveText } = LessonParts;
    const PAGE = { width: 600, height: 420 };
    const SIZE = 60;
    const MANY = 60;            // presses: enough to cross the page with small steps too
    const MOST_STEPS = 200;     // on the way to the star
    const STARS = 3;

    // *** WHAT THE CHECKS ASK
    const icon = name => look => look.icons().find(({ file }) => file.endsWith(name + ".svg"));
    const rocket = icon("rocket");
    const star = icon("star");
    const placeOf = ({ left, top }) => left + ", " + top;
    // How far one press of a key moves the rocket: { left, top, turn }, and the press after it: again
    const moved = (look, name) => look.once("moved " + name, () => {
        const press = () => {
            const before = rocket(look);
            look.key(name);
            const after = rocket(look);
            return { left: after.left - before.left, top: after.top - before.top, turn: ((after.turn % 360) + 360) % 360 };
        };
        return { ...press(), again: press() };
    });
    // WHY the second press too: left = top - STEP goes to the left once, and stands then
    const goes = (name, isRight) => look => {
        const way = moved(look, name);
        return { isDone: isRight(way) && isRight(way.again), now: moveText(isRight(way) ? way.again : way) };
    };
    const turns = (name, angle) => look => ({ isDone: moved(look, name).turn === angle, now: moved(look, name).turn + "°" });
    const isRightward = ({ left, top }) => left > 0 && top === 0;

    // Where the rocket is after a key was pressed again and again. WHY back to the middle then: at the right edge a question
    // about left would be true for the bottom too
    const atEdge = (look, name) => look.once("edge " + name, () => {
        const home = rocket(look);
        for (let i = 0; i < MANY; i++) look.key(name);
        const edge = rocket(look);
        flyTo(look, home);
        return edge;
    });
    const stopsAt = (name, distance) => look => ({ isDone: distance(atEdge(look, name)) >= 0 && distance(atEdge(look, name)) < SIZE, now: placeOf(atEdge(look, name)) });

    // The score and the place of the star: at first, while the rocket is far from it, and after each star that was reached.
    // WHY under it and beside it: there one of the two distances is nothing, and the rocket is still far away
    const scoreText = look => look.labels()[0]?.text ?? "";
    const scoreOf = look => numbersIn(scoreText(look)).pop();
    const play = look => look.once("play", () => {
        const views = { first: scoreOf(look), places: [placeOf(star(look))], scores: [] };
        const [home, goal] = [rocket(look), star(look)];
        for (const [left, top] of [[goal.left, home.top], [home.left, home.top], [home.left, goal.top]]) flyTo(look, { left, top });
        views.far = scoreOf(look);
        for (let i = 0; i < STARS; i++) {
            const before = scoreText(look);
            flyTo(look, star(look), () => scoreText(look) !== before);
            views.scores.push(scoreOf(look));
            views.places.push(placeOf(star(look)));
        }
        return views;
    });

    // With the arrows to a place, as near as the steps let it. hasHappened: it goes on until then, also when it is there.
    // WHY half of the last move: a rocket with longer steps would go over the place and back, again and again
    function flyTo(look, { left, top }, hasHappened = null) {
        const NEAR = 11;            // px: half of a step of 20, and a little
        let near = NEAR;
        const press = name => {
            const from = rocket(look);
            look.key(name);
            const to = rocket(look);
            near = Math.max(NEAR, Math.abs(to.left - from.left) / 2, Math.abs(to.top - from.top) / 2);
        };
        for (let i = 0; i < MOST_STEPS && !hasHappened?.(); i++) {
            const from = rocket(look);
            const [right, down] = [left - from.left, top - from.top];
            if (Math.abs(right) > near) press(right > 0 ? "ArrowRight" : "ArrowLeft");
            else if (Math.abs(down) > near) press(down > 0 ? "ArrowDown" : "ArrowUp");
            else if (hasHappened) press("ArrowLeft");
            else return;
        }
    }

    // *** THE CODE, part by part
    const pageColor = ["    page.color = \"midnightblue\";"];
    const picture = (name, left, top, file) => [...make(name, "Icon", { left, top, width: SIZE, height: SIZE }), "    " + name + ".load(\"images/" + file + ".svg\");"];
    const rocketPicture = say => ["", say("    // The rocket, in the middle of the page", "    // Roket, sayfanın ortasında"), ...picture("imgRocket", 270, 180, "rocket")];
    const listens = say => ["", say("    // At every key that is pressed", "    // Basılan her tuşta"), "    page.on(\"keydown\", moveRocket);"];
    const starAndScore = say => ["", say("    // The star and the score", "    // Yıldız ve puan"), ...picture("imgStar", 100, 60, "star"),
        ...make("lblScore", "Label", { left: 20, top: 10, text: "\"0\"", fontSize: 30, textColor: "\"white\"" })];

    const WAYS = [["Right", "left", "+", 90], ["Left", "left", "-", 270], ["Up", "top", "-", 0], ["Down", "top", "+", 180]];
    // The questions of the keys. inside: what is done for a key after the move
    const asks = (ways, inside = () => []) => ways.flatMap(([name, prop, sign, turn], index) => [
        "    " + (index ? "} else if" : "if") + " (event.key === \"Arrow" + name + "\") {", "        imgRocket." + prop + " = imgRocket." + prop + " " + sign + " STEP;", ...inside(turn),
    ]).concat("    }");
    const oneWay = asks(WAYS.slice(0, 1));
    const fourWays = asks(WAYS);
    const withTurns = asks(WAYS, turn => ["        imgRocket.rotate = " + turn + ";"]);
    const edges = say => ["", say("    // Not over the edges", "    // Kenarları geçmesin"), "    if (imgRocket.left < 0) imgRocket.left = 0;", "    if (imgRocket.left > 540) imgRocket.left = 540;",
        "    if (imgRocket.top < 0) imgRocket.top = 0;", "    if (imgRocket.top > 360) imgRocket.top = 360;"];
    const CATCH = ["", "    catchStar();"];
    const near = ["    const distanceX = Math.abs(imgRocket.left - imgStar.left);", "    const distanceY = Math.abs(imgRocket.top - imgStar.top);", "    if (distanceX < 40 && distanceY < 40) {",
        "        score = score + 1;", "        lblScore.text = score;", "        imgStar.left = random(0, 540);", "        imgStar.top = random(0, 360);", "    }"];

    const moveRocket = lines => ({ about: ["Moves the rocket. event.key is the name of the key", "Roketi oynatır. event.key basılan tuşun adıdır"], name: "moveRocket", params: "self, event", lines });
    const catchStar = lines => ({ about: ["Looks if the rocket is at the star", "Roket yıldıza geldi mi diye bakar"], name: "catchStar", lines });
    const program = (say, { names = ["imgRocket"], hasStep = true, start, functions = [] }) => LessonParts.program(say, {
        names, data: hasStep ? ["const STEP = 20;"] : [], start: [...pageColor, ...start], functions,
    });
    const withKeys = (say, lines) => program(say, { start: [...rocketPicture(say), ...listens(say)], functions: [moveRocket(lines)] });
    const withStar = (say, lines) => program(say, { names: ["imgRocket", "imgStar", "lblScore", "let score = 0;"], start: [...rocketPicture(say), ...starAndScore(say), ...listens(say)],
        functions: [moveRocket([...withTurns, ...edges(say), ...CATCH]), catchStar(lines)] });

    return {
        key: "rocket",
        name: { en: "Drive the rocket", tr: "Roketi sür" },
        about: { en: "The arrow keys fly a rocket over the page, from one star to the next.", tr: "Ok tuşları bir roketi sayfada yıldızdan yıldıza uçurur." },
        learns: { en: "The keys of the keyboard", tr: "Klavyenin tuşları" },
        page: PAGE,
        files: ["images/rocket.svg", "images/star.svg"],

        steps: [
            {
                key: "rocket",
                title: { en: "The rocket", tr: "Roket" },
                text: [
                    { en: "`Icon` shows a picture. `load(\"images/rocket.svg\")` puts the picture into it.", tr: "`Icon` bir resim gösterir. `load(\"images/rocket.svg\")` resmi içine koyar." },
                    { en: "The page is 600 px wide and the rocket 60: it stands in the middle when its `left` is (600 - 60) / 2, that is 270.", tr: "Sayfa 600 px genişliğinde, roket 60: `left` (600 - 60) / 2, yani 270 olunca ortada durur." },
                ],
                task: { en: "Put a rocket of 60 × 60 px at left 270, top 180.", tr: "60 × 60 px bir roketi left 270, top 180 noktasına koy." },
                checks: [
                    { text: { en: "The rocket is on the page", tr: "Roket sayfada" }, test: look => rocket(look).isShown },
                    isSized(rocket, SIZE, SIZE),
                    isAt(rocket, 270, 180),
                ],
                hints: [
                    { en: "`imgRocket = Icon({ ... });` with `left`, `top`, `width` and `height`", tr: "`left`, `top`, `width` ve `height` ile `imgRocket = Icon({ ... });`" },
                    { en: "Then `imgRocket.load(\"images/rocket.svg\");`", tr: "Sonra `imgRocket.load(\"images/rocket.svg\");`" },
                ],
                goal: { left: 270, top: 180, width: SIZE, height: SIZE },
                opening: say => program(say, { hasStep: false, start: place(say, "The rocket", "Roket") }),
                solution: say => program(say, { hasStep: false, start: rocketPicture(say) }),
            },
            {
                key: "key",
                title: { en: "A key is pressed", tr: "Bir tuşa basılıyor" },
                text: [
                    { en: "`page.on(\"keydown\", moveRocket);` calls `moveRocket` at every key. `event.key` says which one it was: `\"ArrowRight\"` is the right arrow.",
                        tr: "`page.on(\"keydown\", moveRocket);` her tuşta `moveRocket` fonksiyonunu çağırır. `event.key` hangi tuş olduğunu söyler: `\"ArrowRight\"` sağ oktur." },
                    { en: "`imgRocket.left = imgRocket.left + STEP;` takes the place it has now and adds 20 px.", tr: "`imgRocket.left = imgRocket.left + STEP;` şu anki yerini alır, 20 px ekler." },
                    { en: "To try it, click the page once first: the keys go to the place you clicked last.", tr: "Denerken önce sayfaya bir kez tıkla: tuşlar en son tıkladığın yere gider." },
                ],
                task: { en: "Let the right arrow move the rocket to the right.", tr: "Sağ ok tuşu roketi sağa götürsün." },
                checks: [
                    { text: { en: "The right arrow moves it to the right", tr: "Sağ ok onu sağa götürüyor" }, test: goes("ArrowRight", isRightward) },
                    { text: { en: "Another key does not", tr: "Başka bir tuş götürmüyor" }, test: look => isRightward(moved(look, "ArrowRight")) && moved(look, "a").left === 0 },
                ],
                hints: [
                    { en: "In `start`: `page.on(\"keydown\", moveRocket);`", tr: "`start` içinde: `page.on(\"keydown\", moveRocket);`" },
                    { en: "In `moveRocket`: `if (event.key === \"ArrowRight\") {`", tr: "`moveRocket` içinde: `if (event.key === \"ArrowRight\") {`" },
                    { en: "In the `if`: `imgRocket.left = imgRocket.left + STEP;`", tr: "`if` içinde: `imgRocket.left = imgRocket.left + STEP;`" },
                ],
                opening: say => program(say, { start: [...rocketPicture(say), ...place(say, "At every key that is pressed", "Basılan her tuşta")], functions: [moveRocket(place(say, "Is it the right arrow", "Sağ ok mu").slice(1))] }),
                solution: say => withKeys(say, oneWay),
            },
            {
                key: "ways",
                title: { en: "Four directions", tr: "Dört yön" },
                text: [
                    { en: "The other keys are `\"ArrowLeft\"`, `\"ArrowUp\"` and `\"ArrowDown\"`. Each needs a question of its own: `else if`.",
                        tr: "Öbür tuşlar `\"ArrowLeft\"`, `\"ArrowUp\"` ve `\"ArrowDown\"`. Her biri kendi sorusunu ister: `else if`." },
                    { en: "`top` counts from the upper edge: to go up, it gets smaller.", tr: "`top` üst kenardan sayar: yukarı çıkmak için küçülür." },
                ],
                task: { en: "Let the four arrows move the rocket in four directions.", tr: "Dört ok, roketi dört yöne götürsün." },
                checks: [
                    { text: { en: "Right", tr: "Sağ" }, test: goes("ArrowRight", isRightward) },
                    { text: { en: "Left", tr: "Sol" }, test: goes("ArrowLeft", ({ left, top }) => left < 0 && top === 0) },
                    { text: { en: "Up", tr: "Yukarı" }, test: goes("ArrowUp", ({ left, top }) => top < 0 && left === 0) },
                    { text: { en: "Down", tr: "Aşağı" }, test: goes("ArrowDown", ({ left, top }) => top > 0 && left === 0) },
                ],
                hints: [
                    { en: "After the first part: `} else if (event.key === \"ArrowLeft\") {`", tr: "İlk bölümden sonra: `} else if (event.key === \"ArrowLeft\") {`" },
                    { en: "Up: `imgRocket.top = imgRocket.top - STEP;`, down: `+ STEP`", tr: "Yukarı: `imgRocket.top = imgRocket.top - STEP;`, aşağı: `+ STEP`" },
                ],
                opening: say => withKeys(say, [...oneWay, ...place(say, "The other three arrows", "Öbür üç ok")]),
                solution: say => withKeys(say, fourWays),
            },
            {
                key: "nose",
                title: { en: "The nose turns", tr: "Burnu dönsün" },
                text: [
                    { en: "`rotate` turns an object around its middle. The picture looks up at 0.", tr: "`rotate` bir nesneyi ortasının çevresinde döndürür. Resim 0 derecede yukarı bakar." },
                    { en: "A quarter turn is 90 degrees: right 90, down 180, left 270.", tr: "Çeyrek tur 90 derecedir: sağ 90, aşağı 180, sol 270." },
                ],
                task: { en: "Let the rocket look where it goes.", tr: "Roket gittiği yöne baksın." },
                checks: [
                    { text: { en: "To the right it is 90°", tr: "Sağa giderken 90°" }, test: turns("ArrowRight", 90) },
                    { text: { en: "Down 180°", tr: "Aşağı giderken 180°" }, test: turns("ArrowDown", 180) },
                    { text: { en: "To the left 270°", tr: "Sola giderken 270°" }, test: turns("ArrowLeft", 270) },
                    { text: { en: "Up 0° again", tr: "Yukarı giderken yine 0°" }, test: look => ({ isDone: moved(look, "ArrowLeft").turn !== 0 && moved(look, "ArrowUp").turn === 0, now: moved(look, "ArrowUp").turn + "°" }) },
                ],
                hints: [
                    { en: "One more line in each part: `imgRocket.rotate = 90;`", tr: "Her bölüme bir satır daha: `imgRocket.rotate = 90;`" },
                    { en: "Up needs its line too: `imgRocket.rotate = 0;`", tr: "Yukarının da satırı olmalı: `imgRocket.rotate = 0;`" },
                ],
                opening: say => withKeys(say, [say("    // In each part one more line, for the turn", "    // Her bölüme bir satır daha: dönüş"), ...fourWays]),
                solution: say => withKeys(say, withTurns),
            },
            {
                key: "edges",
                title: { en: "It stays on the page", tr: "Sayfadan çıkmasın" },
                text: [
                    { en: "Press an arrow for a while: the rocket flies away. After each move, look if it is too far and bring it back.", tr: "Bir oka uzun süre bas: roket sayfadan çıkıp gidiyor. Her hareketten sonra çok uzağa gitmiş mi diye bak, gittiyse geri getir." },
                    { en: "At the right its `left` can be 600 - 60 = 540 at most, at the bottom its `top` 420 - 60 = 360.", tr: "Sağda `left` en çok 600 - 60 = 540 olabilir, altta `top` en çok 420 - 60 = 360." },
                    { en: "An `if` with one line needs no `{ }`.", tr: "Tek satırlık bir `if`, `{ }` istemez." },
                ],
                task: { en: "Stop the rocket at the four edges of the page.", tr: "Roketi sayfanın dört kenarında durdur." },
                checks: [
                    { text: { en: "At the right edge", tr: "Sağ kenarda" }, test: stopsAt("ArrowRight", object => PAGE.width - rightOf(object)) },
                    { text: { en: "At the bottom", tr: "Altta" }, test: stopsAt("ArrowDown", object => PAGE.height - bottomOf(object)) },
                    { text: { en: "At the left edge", tr: "Sol kenarda" }, test: stopsAt("ArrowLeft", ({ left }) => left) },
                    { text: { en: "At the top", tr: "Üstte" }, test: stopsAt("ArrowUp", ({ top }) => top) },
                ],
                hints: [
                    { en: "`if (imgRocket.left > 540) imgRocket.left = 540;`", tr: "`if (imgRocket.left > 540) imgRocket.left = 540;`" },
                    { en: "`if (imgRocket.left < 0) imgRocket.left = 0;`, then the same for `top` with 360 and 0", tr: "`if (imgRocket.left < 0) imgRocket.left = 0;`, sonra `top` için aynısı, 360 ve 0 ile" },
                ],
                opening: say => withKeys(say, [...withTurns, ...place(say, "Is it over an edge", "Kenarı geçti mi")]),
                solution: say => withKeys(say, [...withTurns, ...edges(say)]),
            },
            {
                key: "star",
                title: { en: "Catch the star", tr: "Yıldızı yakala" },
                text: [
                    { en: "The rocket is at the star when their places are nearly the same: less than 40 px apart, in `left` and in `top`.", tr: "Yerleri neredeyse aynıysa roket yıldıza gelmiştir: aralarında `left` için de `top` için de 40 px'ten az vardır." },
                    { en: "`Math.abs(-30)` is 30: how far, whichever side it is. `&&` means and: both must be true.", tr: "`Math.abs(-30)` 30'dur: hangi yanda olursa olsun, ne kadar uzak. `&&` ve demektir: ikisi de doğru olmalı." },
                    { en: "`catchStar` is called after every move.", tr: "`catchStar` her hareketten sonra çağrılır." },
                ],
                task: { en: "At the star add 1 to the score and let the star jump to a random place.", tr: "Yıldıza gelince puana 1 ekle, yıldız rastgele bir yere sıçrasın." },
                checks: [
                    { text: { en: "Far from the star the score stays 0", tr: "Yıldızdan uzakta puan 0 kalıyor" }, test: look => ({ isDone: play(look).first === 0 && play(look).far === 0, now: String(play(look).far) }) },
                    { text: { en: "At the star it is 1", tr: "Yıldıza gelince 1" }, test: look => ({ isDone: play(look).scores[0] === 1, now: String(play(look).scores[0]) }) },
                    { text: { en: "The star jumps to another place", tr: "Yıldız başka yere sıçrıyor" }, test: look => ({ isDone: new Set(play(look).places).size === STARS + 1, now: play(look).places[1] }) },
                    { text: { en: "The third star makes it 3", tr: "Üçüncü yıldızla 3 oluyor" }, test: look => ({ isDone: play(look).scores[STARS - 1] === STARS, now: String(play(look).scores[STARS - 1]) }) },
                ],
                hints: [
                    { en: "How far: `const distanceX = Math.abs(imgRocket.left - imgStar.left);`, and `distanceY` the same with `top`", tr: "Ne kadar uzak: `const distanceX = Math.abs(imgRocket.left - imgStar.left);`, `distanceY` de aynısı, `top` ile" },
                    { en: "The question: `if (distanceX < 40 && distanceY < 40) {`", tr: "Soru: `if (distanceX < 40 && distanceY < 40) {`" },
                    { en: "The score: `score = score + 1;` and `lblScore.text = score;`", tr: "Puan: `score = score + 1;` ve `lblScore.text = score;`" },
                    { en: "The jump: `imgStar.left = random(0, 540);` and `imgStar.top = random(0, 360);`", tr: "Sıçrama: `imgStar.left = random(0, 540);` ve `imgStar.top = random(0, 360);`" },
                ],
                opening: say => withStar(say, place(say, "Is the rocket at the star", "Roket yıldızda mı").slice(1)),
                solution: say => withStar(say, near),
            },
        ],

        ideas: [
            { en: "Go faster with every star: `let step = 20;` and `step = step + 2;`", tr: "Her yıldızda hızlan: `let step = 20;` ve `step = step + 2;`" },
            { en: "Give the game 30 seconds: count them in `loop`", tr: "Oyuna 30 saniye ver: `loop` içinde say" },
            { en: "A second rocket for a friend, with the keys `\"w\"`, `\"a\"`, `\"s\"`, `\"d\"`", tr: "Arkadaşına ikinci bir roket: `\"w\"`, `\"a\"`, `\"s\"`, `\"d\"` tuşlarıyla" },
        ],
    };

})();
