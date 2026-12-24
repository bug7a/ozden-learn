// Bismillah
// lessons/stopwatch/lesson.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// The stopwatch, from 01-basic-js-by-example/_first-coding-projects/08-stopwatch.htm: something that is on or off, and
// one function (showTime) that draws what two others change.
var OzdenLessons = window.OzdenLessons || {};

OzdenLessons.stopwatch = (function () {

    const { place, make, there, isApart } = LessonParts;
    const RUN = 5;              // s: how long the checks let it run

    // *** WHAT THE CHECKS ASK
    const hand = name => look => look.icons().find(icon => icon.file.endsWith("watch-" + name + ".svg"));
    const turnOf = (look, name) => ((hand(name)(look).turn % 360) + 360) % 360;
    const startButton = look => look.buttons()[0];
    const timeText = look => look.labels()[0]?.text ?? "";
    const seen = look => ({ word: startButton(look).text, second: turnOf(look, "second"), minute: turnOf(look, "minute"), time: timeText(look) });

    // What is seen: at first, after a wait with no press, while it runs, after it is stopped, and after it goes on again
    const play = look => look.once("play", () => {
        const views = { first: seen(look) };
        look.wait(3);
        views.waited = seen(look);
        startButton(look).press();
        views.started = seen(look);
        look.wait(RUN);
        views.ran = seen(look);
        startButton(look).press();
        views.stopped = seen(look);
        look.wait(3);
        views.stood = seen(look);
        startButton(look).press();
        look.wait(60);
        views.minute = seen(look);          // 65 seconds
        look.wait(60);
        views.twoMinutes = seen(look);      // 125 seconds
        look.buttons()[1]?.press();
        views.reset = seen(look);
        return views;
    });
    const degrees = angle => Math.round(angle * 10) / 10 + "°";
    const turnIs = (view, name, angle) => look => ({ isDone: Math.abs(play(look)[view][name] - angle) < .01, now: degrees(play(look)[view][name]) });

    // *** THE CODE, part by part
    const pageColor = ["    page.color = \"lightblue\";"];
    const picture = (name, file) => [...make(name, "Icon", { left: 190, top: 30, width: 220, height: 220 }), "    " + name + ".load(\"images/watch-" + file + ".svg\");"];
    const watch = say => ["", say("    // The watch: the face and two hands", "    // Saat: kadran ve iki kol"),
        ...picture("imgFace", "face"), ...picture("imgMinute", "minute"), ...picture("imgSecond", "second")];
    const start = say => ["", say("    // The button", "    // Düğme"),
        ...make("btnStart", "Button", { left: 170, top: 330, text: say("\"Start\"", "\"Başlat\"") }), "    btnStart.on(\"click\", startOrStop);"];
    const timeLabel = say => ["", say("    // The time as a text", "    // Süre, yazıyla"),
        ...make("lblTime", "Label", { left: 200, top: 265, width: 200, text: "\"0:00\"", fontSize: 36, textAlign: "\"center\"" })];
    const reset = say => ["", say("    // Back to zero", "    // Sıfırla"),
        ...make("btnReset", "Button", { left: 310, top: 330, text: say("\"Reset\"", "\"Sıfırla\""), color: "\"lightgray\"" }), "    btnReset.on(\"click\", resetTime);"];

    const switches = say => ["    isRunning = !isRunning;", "    if (isRunning) {", say("        btnStart.text = \"Stop\";", "        btnStart.text = \"Durdur\";"),
        "    } else {", say("        btnStart.text = \"Start\";", "        btnStart.text = \"Başlat\";"), "    }"];
    const counts = ["    if (isRunning) {", "        seconds = seconds + 1;", "        showTime();", "    }"];
    const turnsSecond = "    imgSecond.rotate = seconds * 6;";
    const turnsMinute = ["    const minutes = Math.floor(seconds / 60);", "    imgMinute.rotate = minutes * 6;"];
    const writes = "    lblTime.text = minutes + \":\" + basic.twoDigitFormat(seconds % 60);";
    const zero = ["    seconds = 0;", "    showTime();"];

    const startOrStop = lines => ({ about: ["The work of the button", "Düğmenin işi"], name: "startOrStop", lines });
    const loop = lines => ({ about: ["Runs every second", "Her saniye çalışır"], name: "loop", lines });
    const showTime = lines => ({ about: ["Draws the seconds that have gone by", "Geçen süreyi gösterir"], name: "showTime", lines });
    const resetTime = lines => ({ about: ["Back to zero", "Sıfırdan başlatır"], name: "resetTime", lines });

    const PICTURES = ["imgFace", "imgMinute", "imgSecond"];
    const RUNNING = "let isRunning = false;";
    const SECONDS = "let seconds = 0;";
    const program = (say, names, begin, functions) => LessonParts.program(say, { names: [...PICTURES, ...names], start: [...pageColor, ...watch(say), ...begin], functions });

    return {
        key: "stopwatch",
        name: { en: "Stopwatch", tr: "Kronometre" },
        about: { en: "It counts the seconds from one press to the next.", tr: "Bir basıştan öbürüne kadar geçen saniyeleri sayar." },
        learns: { en: "Start and stop", tr: "Başlatmak ve durdurmak" },
        page: { width: 600, height: 420 },
        files: ["images/watch-face.svg", "images/watch-minute.svg", "images/watch-second.svg"],

        steps: [
            {
                key: "switch",
                title: { en: "On or off", tr: "Açık ya da kapalı" },
                text: [
                    { en: "The watch is ready: it is made of three pictures on top of each other. The button calls `startOrStop`.",
                        tr: "Saat hazır: üst üste duran üç resimden oluşuyor. Düğme `startOrStop` fonksiyonunu çağırıyor." },
                    { en: "`let isRunning = false;` keeps whether it runs. Such a value is only `true` or `false`: yes or no.",
                        tr: "`let isRunning = false;` çalışıp çalışmadığını tutar. Böyle bir değer yalnız `true` ya da `false` olur: evet ya da hayır." },
                    { en: "`!` turns it around: `isRunning = !isRunning;` turns no into yes, and yes into no.", tr: "`!` tersine çevirir: `isRunning = !isRunning;` ile hayır evet olur, evet hayır olur." },
                ],
                task: { en: "At every press turn `isRunning` around and write on the button what the next press will do.",
                    tr: "Her basışta `isRunning` değerini ters çevir ve düğmeye, bir sonraki basışın ne yapacağını yaz." },
                checks: [
                    { text: { en: "A press changes the word on the button", tr: "Basınca düğmenin yazısı değişiyor" }, test: look => ({ isDone: play(look).started.word !== play(look).first.word, now: play(look).started.word }) },
                    {
                        text: { en: "The next press brings the first word back", tr: "Sonraki basış ilk yazıyı geri getiriyor" },
                        test: look => play(look).started.word !== play(look).first.word && play(look).stopped.word === play(look).first.word,
                    },
                ],
                hints: [
                    { en: "First `isRunning = !isRunning;`, then `if (isRunning) { ... } else { ... }`", tr: "Önce `isRunning = !isRunning;`, sonra `if (isRunning) { ... } else { ... }`" },
                    { en: "While it runs, the next press stops it: `btnStart.text = \"Stop\";`", tr: "Çalışırken sonraki basış durdurur: `btnStart.text = \"Durdur\";`" },
                ],
                opening: say => program(say, ["btnStart", RUNNING], start(say), [startOrStop(place(say, "On or off, and the word", "Açık ya da kapalı, bir de yazısı").slice(1))]),
                solution: say => program(say, ["btnStart", RUNNING], start(say), [startOrStop(switches(say))]),
            },
            {
                key: "seconds",
                title: { en: "It counts while it runs", tr: "Çalışırken sayıyor" },
                text: [
                    { en: "`loop` runs every second, whether the watch is on or off. So it asks first: `if (isRunning) { ... }`",
                        tr: "`loop` her saniye çalışır, saat açık da olsa kapalı da. Bu yüzden önce sorar: `if (isRunning) { ... }`" },
                    { en: "`seconds` keeps how many have gone by. `showTime` draws it: it turns the hand by 6 degrees for each second.",
                        tr: "`seconds` kaç saniye geçtiğini tutar. `showTime` onu gösterir: her saniye için kolu 6 derece döndürür." },
                ],
                task: { en: "While it runs, add 1 to `seconds` every second and call `showTime`.", tr: "Çalıştığı sürece her saniye `seconds` değerine 1 ekle ve `showTime` fonksiyonunu çağır." },
                checks: [
                    { text: { en: "It waits for the button", tr: "Düğmeyi bekliyor" }, test: look => ({ ...turnIs("waited", "second", 0)(look), isDone: play(look).waited.second === 0 && play(look).ran.second > 0 }) },
                    { text: { en: "The hand is at 30° after 5 seconds", tr: "5 saniye sonra kol 30°'de" }, test: turnIs("ran", "second", RUN * 6) },
                    {
                        text: { en: "It stands still when it is stopped", tr: "Durdurunca olduğu yerde kalıyor" },
                        test: look => ({ isDone: play(look).ran.second > 0 && play(look).stood.second === play(look).ran.second, now: degrees(play(look).stood.second) }),
                    },
                ],
                hints: [
                    { en: "In the `{ }` of the question: `seconds = seconds + 1;`", tr: "Sorunun `{ }` arasına: `seconds = seconds + 1;`" },
                    { en: "Then `showTime();`, with `( )`: here you call it", tr: "Sonra `( )` ile `showTime();`: burada onu sen çağırıyorsun" },
                ],
                opening: say => program(say, ["btnStart", RUNNING, SECONDS], start(say), [startOrStop(switches(say)), loop(place(say, "One more second, when it runs", "Çalışıyorsa bir saniye daha").slice(1)), showTime([turnsSecond])]),
                solution: say => program(say, ["btnStart", RUNNING, SECONDS], start(say), [startOrStop(switches(say)), loop(counts), showTime([turnsSecond])]),
            },
            {
                key: "minutes",
                title: { en: "The minute hand", tr: "Dakika kolu" },
                text: [
                    { en: "In 65 seconds there is one whole minute. `seconds / 60` is 1.08; `Math.floor( )` drops the part after the point: 1.",
                        tr: "65 saniyede bir tam dakika vardır. `seconds / 60`, 1.08 eder; `Math.floor( )` noktadan sonrasını atar: 1." },
                    { en: "The place for it is `showTime`: all that is drawn is drawn there.", tr: "Yeri `showTime` fonksiyonudur: gösterilen her şey orada gösterilir." },
                ],
                task: { en: "Turn the blue hand by 6 degrees for every whole minute.", tr: "Mavi kolu her tam dakika için 6 derece döndür." },
                checks: [
                    { text: { en: "It has not moved after 5 seconds", tr: "5 saniye sonra yerinde" }, test: look => ({ isDone: play(look).ran.second > 0 && play(look).ran.minute < 1, now: degrees(play(look).ran.minute) }) },
                    {
                        text: { en: "It is at 6° after a minute", tr: "Bir dakika sonra 6°'de" },
                        // WHY up to 7: a hand that goes slowly is right too
                        test: look => ({ isDone: play(look).minute.minute >= 6 && play(look).minute.minute < 7, now: degrees(play(look).minute.minute) }),
                    },
                    { text: { en: "At 12° after two", tr: "İki dakika sonra 12°'de" }, test: look => ({ isDone: play(look).twoMinutes.minute >= 12 && play(look).twoMinutes.minute < 13, now: degrees(play(look).twoMinutes.minute) }) },
                ],
                hints: [
                    { en: "`const minutes = Math.floor(seconds / 60);`", tr: "`const minutes = Math.floor(seconds / 60);`" },
                    { en: "`imgMinute.rotate = minutes * 6;`", tr: "`imgMinute.rotate = minutes * 6;`" },
                ],
                opening: say => program(say, ["btnStart", RUNNING, SECONDS], start(say), [startOrStop(switches(say)), loop(counts), showTime([turnsSecond, ...place(say, "The minute hand", "Dakika kolu")])]),
                solution: say => program(say, ["btnStart", RUNNING, SECONDS], start(say), [startOrStop(switches(say)), loop(counts), showTime([turnsSecond, ...turnsMinute])]),
            },
            {
                key: "text",
                title: { en: "The time as a text", tr: "Süre, yazıyla" },
                text: [
                    { en: "65 seconds are written 1:05. The minutes are there already, the rest is `seconds % 60`: what is left when 65 is divided by 60.",
                        tr: "65 saniye 1:05 diye yazılır. Dakika zaten hazır; gerisi `seconds % 60`: 65'i 60'a bölünce kalan." },
                    { en: "`basic.twoDigitFormat(5)` gives `\"05\"`: always two digits.", tr: "`basic.twoDigitFormat(5)`, `\"05\"` verir: her zaman iki basamak." },
                ],
                task: { en: "Write the time under the watch. It is 0:00 at first, 1:05 after 65 seconds.", tr: "Saatin altına süreyi yaz. Başta 0:00, 65 saniye sonra 1:05 olsun." },
                checks: [
                    there("The label is on the page", "Etiket sayfada", look => look.labels()[0]),
                    { text: { en: "It says 0:00 at first", tr: "Başta 0:00 yazıyor" }, test: look => ({ isDone: /^0?0:00$/.test(play(look).first.time), now: play(look).first.time }) },
                    { text: { en: "0:05 after 5 seconds", tr: "5 saniye sonra 0:05" }, test: look => ({ isDone: /^0?0:05$/.test(play(look).ran.time), now: play(look).ran.time }) },
                    { text: { en: "1:05 after 65 seconds", tr: "65 saniye sonra 1:05" }, test: look => ({ isDone: /^0?1:05$/.test(play(look).minute.time), now: play(look).minute.time }) },
                ],
                hints: [
                    { en: "The label: `left: 200,`, `top: 265,`, `width: 200,` and `text: \"0:00\",`", tr: "Etiket: `left: 200,`, `top: 265,`, `width: 200,` ve `text: \"0:00\",`" },
                    { en: "`lblTime.text = minutes + \":\" + basic.twoDigitFormat(seconds % 60);`", tr: "`lblTime.text = minutes + \":\" + basic.twoDigitFormat(seconds % 60);`" },
                ],
                goal: { left: 200, top: 265, width: 200, height: 50 },
                opening: say => program(say, ["btnStart", "lblTime", RUNNING, SECONDS], [...start(say), ...place(say, "The time as a text", "Süre, yazıyla")],
                    [startOrStop(switches(say)), loop(counts), showTime([turnsSecond, ...turnsMinute, ...place(say, "The minutes and the seconds", "Dakika ve saniye")])]),
                solution: say => program(say, ["btnStart", "lblTime", RUNNING, SECONDS], [...start(say), ...timeLabel(say)],
                    [startOrStop(switches(say)), loop(counts), showTime([turnsSecond, ...turnsMinute, writes])]),
            },
            {
                key: "reset",
                title: { en: "Back to zero", tr: "Sıfırla" },
                text: [
                    { en: "Two hands and a text have to go back to zero. `showTime` draws all of them, so two lines are enough: the new value, then the call.",
                        tr: "İki kol ve bir yazı sıfıra dönecek. `showTime` hepsini gösterir; bu yüzden iki satır yeter: yeni değer, sonra çağrı." },
                    { en: "Now you see why `loop` did not draw by itself: work with a name is written once and used in many places.",
                        tr: "`loop` neden kendi çizmiyordu, şimdi görülüyor: adı olan iş bir kez yazılır, birçok yerde kullanılır." },
                ],
                task: { en: "Put a second button that takes the watch back to zero.", tr: "Saati sıfıra döndüren ikinci bir düğme koy." },
                checks: [
                    { text: { en: "The second button is on the page", tr: "İkinci düğme sayfada" }, test: look => look.buttons().length > 1 },
                    { text: { en: "The two buttons do not overlap", tr: "İki düğme üst üste değil" }, test: look => isApart(...look.buttons()) },
                    {
                        text: { en: "Both hands go back to 0°", tr: "İki kol da 0°'ye dönüyor" },
                        test: look => {
                            const { second, minute } = play(look).reset;
                            return { isDone: look.buttons().length > 1 && second === 0 && minute === 0, now: degrees(second) + ", " + degrees(minute) };
                        },
                    },
                    { text: { en: "The text is 0:00 again", tr: "Yazı yeniden 0:00" }, test: look => ({ isDone: /^0?0:00$/.test(play(look).reset.time), now: play(look).reset.time }) },
                ],
                hints: [
                    { en: "The button: `left: 310,` and `top: 330,`, then `btnReset.on(\"click\", resetTime);`", tr: "Düğme: `left: 310,` ve `top: 330,`, sonra `btnReset.on(\"click\", resetTime);`" },
                    { en: "In `resetTime`: `seconds = 0;`, then `showTime();`", tr: "`resetTime` içinde: `seconds = 0;`, sonra `showTime();`" },
                ],
                goal: { left: 310, top: 330, width: 130, height: 50 },
                opening: say => program(say, ["btnStart", "btnReset", "lblTime", RUNNING, SECONDS], [...start(say), ...timeLabel(say), ...place(say, "The button of the reset", "Sıfırlama düğmesi")],
                    [startOrStop(switches(say)), loop(counts), showTime([turnsSecond, ...turnsMinute, writes]), resetTime(place(say, "Zero, then draw it", "Sıfır, sonra göster").slice(1))]),
                solution: say => program(say, ["btnStart", "btnReset", "lblTime", RUNNING, SECONDS], [...start(say), ...timeLabel(say), ...reset(say)],
                    [startOrStop(switches(say)), loop(counts), showTime([turnsSecond, ...turnsMinute, writes]), resetTime(zero)]),
            },
        ],

        ideas: [
            { en: "Let the Start button be green, the Stop button red", tr: "Başlat düğmesi yeşil, Durdur düğmesi kırmızı olsun" },
            { en: "A third button that writes the time of this moment in a list: a lap", tr: "O anki süreyi bir listeye yazan üçüncü düğme: tur" },
            { en: "Count down: begin at 60 and stop at 0", tr: "Geri say: 60'tan başla, 0'da dur" },
        ],
    };

})();
