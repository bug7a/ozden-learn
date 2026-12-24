// Bismillah
// lessons/clock/lesson.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// The wall clock, from 01-basic-js-by-example/_first-coding-projects/07-wall-clock.htm: the time of the day and angles.
// The face and the hands are pictures of one size: one on the other they make the clock.
var OzdenLessons = window.OzdenLessons || {};

OzdenLessons.clock = (function () {

    const { place, make, isAt, isSized } = LessonParts;
    const SIZE = 300;
    const PLACE = { left: 150, top: 60 };

    // *** WHAT THE CHECKS ASK
    const part = name => look => look.icons().find(icon => icon.file.endsWith("clock-" + name + ".svg"));
    const turnOf = angle => ((angle % 360) + 360) % 360;
    const degrees = angle => Math.round(turnOf(angle) * 10) / 10 + "°";

    // Where a hand stands one second before this time has come and gone
    const turnAt = (look, name, [hour, minute, second]) => look.once(name + " " + [hour, minute, second], () => {
        look.setTime(hour, minute, second - 1);
        look.wait(1);
        return turnOf(part(name)(look).turn);
    });
    // times: [[time, the angles that are right]]
    const stands = (english, turkish, name, times) => ({
        text: { en: english, tr: turkish },
        test: look => {
            const wrong = times.find(([time, angles]) => !angles.some(angle => Math.abs(turnAt(look, name, time) - angle) < .01));
            return { isDone: wrong === undefined, now: wrong ? degrees(turnAt(look, name, wrong[0])) : "" };
        },
    });
    const isShown = (english, turkish, name) => ({ text: { en: english, tr: turkish }, test: look => Boolean(part(name)(look)?.isShown) });
    const onFace = name => ({
        text: { en: "It lies exactly on the face", tr: "Kadranın tam üstünde" },
        test: look => {
            const [hand, face] = [part(name)(look), part("face")(look)];
            const isSame = (...props) => props.every(prop => hand[prop] === face[prop]);
            const size = hand.width + " × " + hand.height;
            return { isDone: isSame("left", "top", "width", "height"), now: isSame("left", "top") ? size : hand.left + ", " + hand.top };
        },
    });
    const SECOND = stands("At 15 seconds it points to the 3, at 45 to the 9", "15. saniyede 3'ü, 45. saniyede 9'u gösteriyor", "second", [[[10, 20, 15], [90]], [[10, 20, 45], [270]]]);

    // *** THE CODE, part by part
    const pageColor = ["    page.color = \"tomato\";"];
    const picture = (name, file) => [...make(name, "Icon", { ...PLACE, width: SIZE, height: SIZE }), "    " + name + ".load(\"images/clock-" + file + ".svg\");"];
    const face = say => ["", say("    // The face", "    // Kadran"), ...picture("imgFace", "face")];
    const secondHand = say => ["", say("    // The second hand", "    // Saniye kolu"), ...picture("imgSecond", "second")];
    const minuteHand = say => ["", say("    // The minute hand", "    // Dakika kolu"), ...picture("imgMinute", "minute")];
    const hourHand = say => ["", say("    // The hour hand", "    // Saat kolu"), ...picture("imgHour", "hour")];
    const atOnce = say => ["", say("    // The first look, before a second has gone by", "    // İlk bakış, bir saniye geçmeden"), "    loop();"];

    const turnsSecond = "    imgSecond.rotate = basic.time.second * 6;";
    const turnsMinute = "    imgMinute.rotate = basic.time.minute * 6;";
    const turnsHour = "    imgHour.rotate = basic.time.hour * 30;";
    const turnsHourSlowly = "    imgHour.rotate = basic.time.hour * 30 + basic.time.minute / 2;";
    const loop = lines => [{ about: ["Runs every second", "Her saniye çalışır"], name: "loop", lines }];
    const NAMES = ["imgFace", "imgSecond", "imgMinute", "imgHour"];
    const program = (say, nameCount, start, functions = []) => LessonParts.program(say, { names: NAMES.slice(0, nameCount), start: [...pageColor, ...start], functions });
    const hands = say => [...face(say), ...hourHand(say), ...minuteHand(say), ...secondHand(say)];
    const goal = { ...PLACE, width: SIZE, height: SIZE };

    return {
        key: "clock",
        name: { en: "Wall clock", tr: "Duvar saati" },
        about: { en: "A clock with three hands that shows the time of this moment.", tr: "Üç kolu olan, şu anın saatini gösteren bir saat." },
        learns: { en: "The time and the angles", tr: "Saat ve açılar" },
        page: { width: 600, height: 420 },
        files: ["images/clock-face.svg", "images/clock-hour.svg", "images/clock-minute.svg", "images/clock-second.svg"],

        steps: [
            {
                key: "face",
                title: { en: "The face", tr: "Kadran" },
                text: [
                    { en: "The clock is made of four pictures of the same size: the face and three hands. On top of each other they make a clock.",
                        tr: "Saat, aynı boyda dört resimden oluşur: kadran ve üç kol. Üst üste gelince bir saat olurlar." },
                    { en: "The page is 600 wide and the picture 300, so 300 are left: 150 at each side.", tr: "Sayfa 600, resim 300 genişliğinde; geriye 300 kalır: iki yanda 150'şer." },
                ],
                task: { en: "Put the face of 300 × 300 px at left 150, top 60.", tr: "300 × 300 px kadranı soldan 150, üstten 60 px uzağa koy." },
                checks: [isShown("The face is on the page", "Kadran sayfada", "face"), isAt(part("face"), PLACE.left, PLACE.top), isSized(part("face"), SIZE, SIZE)],
                hints: [
                    { en: "`imgFace = Icon({ ... });`, then `imgFace.load(\"images/clock-face.svg\");`", tr: "`imgFace = Icon({ ... });`, sonra `imgFace.load(\"images/clock-face.svg\");`" },
                ],
                goal,
                opening: say => program(say, 1, place(say, "The face", "Kadran")),
                solution: say => program(say, 1, face(say)),
            },
            {
                key: "second-hand",
                title: { en: "The second hand", tr: "Saniye kolu" },
                text: [
                    { en: "The picture of a hand is as large as the face. Around the hand it is transparent, so the face is seen behind it.",
                        tr: "Kolun resmi kadran kadar büyüktür. Kolun çevresi saydamdır, arkasındaki kadran görünür." },
                    { en: "What is made later stands in front. So the hand comes after the face.", tr: "Sonra yapılan önde durur. Bu yüzden kol kadrandan sonra gelir." },
                ],
                task: { en: "Put the second hand exactly on the face.", tr: "Saniye kolunu kadranın tam üstüne koy." },
                checks: [
                    isShown("The hand is on the page", "Kol sayfada", "second"), onFace("second"),
                    {
                        text: { en: "It is in front of the face", tr: "Kadranın önünde" },
                        test: look => look.icons().findIndex(icon => icon.file.endsWith("second.svg")) > look.icons().findIndex(icon => icon.file.endsWith("face.svg")),
                    },
                ],
                hints: [
                    { en: "The same four numbers as the face, another name and `images/clock-second.svg`", tr: "Kadranın dört sayısının aynısı, başka bir ad ve `images/clock-second.svg`" },
                ],
                goal,
                opening: say => program(say, 2, [...face(say), ...place(say, "The second hand", "Saniye kolu")]),
                solution: say => program(say, 2, [...face(say), ...secondHand(say)]),
            },
            {
                key: "seconds",
                title: { en: "The hand turns", tr: "Kol dönüyor" },
                text: [
                    { en: "`loop` is run every second by itself. `basic.time.second` is the second of this moment, from 0 to 59.",
                        tr: "`loop` her saniye kendiliğinden çalışır. `basic.time.second` şu anki saniyedir, 0'dan 59'a." },
                    { en: "`rotate` turns an object: a whole turn is 360 degrees. In a turn there are 60 seconds, so a second is 360 / 60 = 6 degrees.",
                        tr: "`rotate` nesneyi döndürür: tam tur 360 derecedir. Bir turda 60 saniye vardır; yani bir saniye 360 / 60 = 6 derecedir." },
                ],
                task: { en: "Turn the second hand to the second of this moment, every second.", tr: "Saniye kolunu her saniye, o anki saniyeye çevir." },
                checks: [SECOND],
                hints: [
                    { en: "`imgSecond.rotate = basic.time.second * 6;`", tr: "`imgSecond.rotate = basic.time.second * 6;`" },
                ],
                opening: say => program(say, 2, [...face(say), ...secondHand(say)], loop(place(say, "The angle of the second hand", "Saniye kolunun açısı").slice(1))),
                solution: say => program(say, 2, [...face(say), ...secondHand(say)], loop([turnsSecond])),
            },
            {
                key: "minutes",
                title: { en: "The minute hand", tr: "Dakika kolu" },
                text: [
                    { en: "In a turn of the minute hand there are 60 minutes: 6 degrees again.", tr: "Dakika kolunun bir turunda 60 dakika vardır: yine 6 derece." },
                    { en: "`basic.time.minute` is the minute of this moment. The picture is `images/clock-minute.svg`.", tr: "`basic.time.minute` şu anki dakikadır. Resmi `images/clock-minute.svg`." },
                ],
                task: { en: "Put the minute hand on the face and turn it.", tr: "Dakika kolunu kadranın üstüne koy ve döndür." },
                checks: [
                    isShown("The minute hand is on the page", "Dakika kolu sayfada", "minute"), onFace("minute"),
                    stands("At 20 minutes it points to the 4, at 30 to the 6", "20. dakikada 4'ü, 30. dakikada 6'yı gösteriyor", "minute", [[[10, 20, 1], [120, 120.1]], [[10, 30, 1], [180, 180.1]]]),
                    SECOND,
                ],
                hints: [
                    { en: "In `start` a third picture, in `loop` a second line", tr: "`start` içinde üçüncü resim, `loop` içinde ikinci satır" },
                ],
                goal,
                opening: say => program(say, 3, [...face(say), ...place(say, "The minute hand", "Dakika kolu"), ...secondHand(say)],
                    loop([turnsSecond, ...place(say, "The angle of the minute hand", "Dakika kolunun açısı")])),
                solution: say => program(say, 3, [...face(say), ...minuteHand(say), ...secondHand(say)], loop([turnsSecond, turnsMinute])),
            },
            {
                key: "hours",
                title: { en: "The hour hand", tr: "Saat kolu" },
                text: [
                    { en: "In a turn of the hour hand there are 12 hours, so an hour is 360 / 12 = 30 degrees.", tr: "Saat kolunun bir turunda 12 saat vardır; yani bir saat 360 / 12 = 30 derecedir." },
                    { en: "`basic.time.hour` goes from 0 to 23. At 15 the angle is 450: a whole turn and 90 more, which looks like 90.",
                        tr: "`basic.time.hour` 0'dan 23'e gider. Saat 15'te açı 450 olur: bir tam tur ve 90 daha; 90 gibi görünür." },
                ],
                task: { en: "Put the hour hand on the face and turn it.", tr: "Saat kolunu kadranın üstüne koy ve döndür." },
                checks: [
                    isShown("The hour hand is on the page", "Saat kolu sayfada", "hour"), onFace("hour"),
                    stands("At 3 it points to the 3, at 18 to the 6", "Saat 3'te 3'ü, 18'de 6'yı gösteriyor", "hour", [[[3, 0, 1], [90]], [[18, 0, 1], [180]]]),
                ],
                hints: [
                    { en: "`imgHour.rotate = basic.time.hour * 30;`", tr: "`imgHour.rotate = basic.time.hour * 30;`" },
                ],
                goal,
                opening: say => program(say, 4, [...face(say), ...place(say, "The hour hand", "Saat kolu"), ...minuteHand(say), ...secondHand(say)],
                    loop([turnsSecond, turnsMinute, ...place(say, "The angle of the hour hand", "Saat kolunun açısı")])),
                solution: say => program(say, 4, hands(say), loop([turnsSecond, turnsMinute, turnsHour])),
            },
            {
                key: "half-past",
                title: { en: "Half past ten", tr: "On buçuk" },
                text: [
                    { en: "On a real clock the hour hand is between the 10 and the 11 at 10:30. Yours still points to the 10.", tr: "Gerçek saatte 10:30'da saat kolu 10 ile 11'in arasındadır. Seninki hâlâ 10'u gösteriyor." },
                    { en: "It goes 30 degrees in 60 minutes: half a degree in a minute. So add `basic.time.minute / 2`.",
                        tr: "Kol 60 dakikada 30 derece gider: dakikada yarım derece. Öyleyse `basic.time.minute / 2` ekle." },
                ],
                task: { en: "Let the hour hand go slowly from one number to the next.", tr: "Saat kolu bir sayıdan öbürüne yavaş yavaş gitsin." },
                checks: [
                    stands("At 10:30 it is between the 10 and the 11", "10:30'da 10 ile 11'in arasında", "hour", [[[10, 30, 1], [315]]]),
                    stands("At 3:00 it still points to the 3", "3:00'te yine 3'ü gösteriyor", "hour", [[[3, 0, 1], [90]]]),
                ],
                hints: [
                    { en: "First the multiplication, then the addition: `basic.time.hour * 30 + basic.time.minute / 2`", tr: "Önce çarpma, sonra toplama: `basic.time.hour * 30 + basic.time.minute / 2`" },
                ],
                opening: say => program(say, 4, hands(say), loop([turnsSecond, turnsMinute, turnsHour, ...place(say, "Add the minutes to the line over this one", "Üstteki satıra dakikaları ekle")])),
                solution: say => program(say, 4, hands(say), loop([turnsSecond, turnsMinute, turnsHourSlowly])),
            },
            {
                key: "at-once",
                title: { en: "Right from the first moment", tr: "İlk andan doğru" },
                text: [
                    { en: "Press Run again and look: the hands wait at 12 for a second. `loop` runs for the first time only after a second.",
                        tr: "Yeniden çalıştır'a bas ve bak: kollar bir saniye 12'de bekliyor. `loop` ilk kez bir saniye sonra çalışır." },
                    { en: "`loop` is a function like the others: you can call it yourself too, with `loop();`.", tr: "`loop` da bir fonksiyondur: `loop();` yazarak sen de çağırabilirsin." },
                ],
                task: { en: "Let the clock be right when the page opens.", tr: "Sayfa açılınca saat hemen doğru olsun." },
                checks: [{
                    text: { en: "The hands are right without waiting", tr: "Kollar beklemeden doğru" },
                    // WHY both hands: one of them can be at 12 by chance at the moment of the check
                    test: look => look.once("at once", () => {
                        const { minute, second } = look.time();
                        const [minuteTurn, secondTurn] = [part("minute")(look).turn, part("second")(look).turn].map(turnOf);
                        return { isDone: Math.abs(minuteTurn - minute * 6) < 6.01 && secondTurn === second * 6, now: degrees(secondTurn) };
                    }),
                }],
                hints: [
                    { en: "The last line of `start`: the hands must be there already", tr: "`start` fonksiyonunun son satırı: kollar o ana kadar yapılmış olmalı" },
                ],
                opening: say => program(say, 4, [...hands(say), ...place(say, "The first look", "İlk bakış")], loop([turnsSecond, turnsMinute, turnsHourSlowly])),
                solution: say => program(say, 4, [...hands(say), ...atOnce(say)], loop([turnsSecond, turnsMinute, turnsHourSlowly])),
            },
        ],

        ideas: [
            { en: "Write the time under the clock too: 10:30:00", tr: "Saatin altına zamanı da yaz: 10:30:00" },
            { en: "Let the page be dark at night: `if (basic.time.hour >= 20)`", tr: "Sayfa geceleri koyu olsun: `if (basic.time.hour >= 20)`" },
            { en: "Put a second clock beside it for another city", tr: "Yanına başka bir şehrin saatini koy" },
        ],
    };

})();
