// Bismillah
// lessons/math-game/lesson.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// The math game, from 01-basic-js-by-example/_first-coding-projects/09-math-game.htm: ask, then check the answer.
// The checks read the question on the page and answer it as a person does.
var OzdenLessons = window.OzdenLessons || {};

OzdenLessons["math-game"] = (function () {

    const { place, make, numbersIn } = LessonParts;
    const PRESSES = 60;         // WHY so many: both signs come in them (a miss: never seen by anybody)
    const MOST = 10;
    const QUESTION = /(\d+)\s*([+\-−x×*])\s*(\d+)/;

    // *** WHAT THE CHECKS ASK
    const questionText = look => look.labels()[0]?.text ?? "";
    // { sign, numbers, answer } of the question on the page, or null
    function questionOf(look) {
        const [, one, sign, other] = questionText(look).match(QUESTION) || [];
        if (!sign) return null;
        const numbers = [Number(one), Number(other)];
        const answer = sign === "+" ? numbers[0] + numbers[1] : "-−".includes(sign) ? numbers[0] - numbers[1] : numbers[0] * numbers[1];
        return { sign, numbers, answer };
    }

    // The questions that come when New is pressed again and again
    const questions = look => look.once("questions", () => Array.from({ length: PRESSES }, () => {
        look.buttons()[0].press();
        return { text: questionText(look), ...questionOf(look) };
    }));

    // Answers the question on the page. WHY 1 more: a wrong answer that nobody gives by chance
    function answer(look, isRight) {
        const asked = { text: questionText(look), ...questionOf(look) };
        look.inputs()[0].write(String(asked.answer + (isRight ? 0 : 1)));
        look.buttons()[1].press();
        const [, ...others] = look.labels();
        const score = others.map(label => numbersIn(label.text)[0]).find(number => number !== undefined);
        return { asked, word: others.find(label => numbersIn(label.text).length === 0)?.text || "", score, next: questionText(look), left: look.inputs()[0].text };
    }
    // A new question for each answer, as a person who presses New. WHY: until the fourth step the question stays
    const play = look => look.once("play", () => [true, false, true, true, false].map(isRight => {
        look.buttons()[0].press();
        return { isRight, ...answer(look, isRight) };
    }));
    const rights = look => play(look).filter(({ isRight }) => isRight);
    const wrongs = look => play(look).filter(({ isRight }) => !isRight);

    // The answers of one kind get a word of their own. now: the first one that does not
    const hasOwnWord = (list, others) => {
        const wrong = list.find(({ word }) => word === "" || word !== list[0].word) || (list[0].word === others[0].word ? list[0] : null);
        return { isDone: !wrong, now: wrong?.word || "" };
    };
    const answersAreTold = [
        { text: { en: "A right answer gets a word of its own", tr: "Doğru cevap kendi sözünü alıyor" }, test: look => hasOwnWord(rights(look), wrongs(look)) },
        { text: { en: "A wrong answer gets another word", tr: "Yanlış cevap başka bir söz alıyor" }, test: look => hasOwnWord(wrongs(look), rights(look)) },
    ];

    // *** THE CODE, part by part
    const pageColor = ["    page.color = \"whitesmoke\";"];
    const question = say => ["", say("    // The question", "    // Soru"), ...make("lblQuestion", "Label", { left: 60, top: 60, text: "\"\"", fontSize: 50 }),
        ...make("btnNew", "Button", { left: 410, top: 70, text: say("\"New\"", "\"Yeni\""), color: "\"lightgray\"" }), "    btnNew.on(\"click\", askQuestion);"];
    const answerBox = say => ["", say("    // The answer", "    // Cevap"), ...make("txtAnswer", "Input", { left: 60, top: 170, width: 130 }),
        ...make("btnCheck", "Button", { left: 200, top: 170, text: say("\"Check\"", "\"Bak\"") }), "    btnCheck.on(\"click\", checkAnswer);",
        ...make("lblResult", "Label", { left: 60, top: 250, text: "\"\"", fontSize: 30 })];
    const scoreLabel = say => ["", say("    // The score", "    // Puan"), ...make("lblScore", "Label", { left: 410, top: 180, text: say("\"Score: 0\"", "\"Puan: 0\""), fontSize: 26 })];
    const firstQuestion = say => ["", say("    // The first question", "    // İlk soru"), "    askQuestion();"];

    const picks = ["    const number1 = random(1, 10);", "    const number2 = random(1, 10);"];
    const asks = ["    lblQuestion.text = number1 + \" + \" + number2 + \" = ?\";"];
    const keeps = ["    answer = number1 + number2;"];
    const asksWithSign = ["    if (random(1, 2) === 1) {", "        answer = number1 + number2;", "        lblQuestion.text = number1 + \" + \" + number2 + \" = ?\";",
        "    } else {", "        answer = number1 - number2;", "        lblQuestion.text = number1 + \" - \" + number2 + \" = ?\";", "    }"];
    // more: what else a right answer does
    const checks = (say, more = []) => ["    if (basic.num(txtAnswer.text) === answer) {", say("        lblResult.text = \"Right!\";", "        lblResult.text = \"Doğru!\";"), ...more,
        "    } else {", say("        lblResult.text = \"Try again\";", "        lblResult.text = \"Bir daha dene\";"), "    }"];
    const scores = say => ["        score = score + 1;", say("        lblScore.text = \"Score: \" + score;", "        lblScore.text = \"Puan: \" + score;")];
    const goesOn = ["        txtAnswer.text = \"\";", "        askQuestion();"];

    const askQuestion = lines => ({ about: ["Asks a new question", "Yeni bir soru sorar"], name: "askQuestion", lines });
    const checkAnswer = lines => ({ about: ["Looks at the answer", "Cevaba bakar"], name: "checkAnswer", lines });
    const NAMES = ["lblQuestion", "btnNew"];
    const ANSWER = ["txtAnswer", "btnCheck", "lblResult"];
    const program = (say, names, start, functions) => LessonParts.program(say, { names, start: [...pageColor, ...start, ...firstQuestion(say)], functions });
    const withAnswer = (say, ...functions) => program(say, [...NAMES, ...ANSWER, "let answer = 0;"], [...question(say), ...answerBox(say)], functions);
    const withScore = (say, ...functions) => program(say, [...NAMES, ...ANSWER, "lblScore", "let answer = 0;", "let score = 0;"], [...question(say), ...answerBox(say), ...scoreLabel(say)], functions);
    const inRight = place => place.map((line, i) => i === place.length - 1 ? "        " : line);
    const placeInRight = (say, english, turkish) => inRight(place(say, english, turkish, "        ")).slice(1);

    return {
        key: "math-game",
        name: { en: "Math game", tr: "Matematik oyunu" },
        about: { en: "It asks a question, looks at the answer and counts the right ones.", tr: "Soru sorar, cevaba bakar ve doğruları sayar." },
        learns: { en: "Ask, then check the answer", tr: "Sormak ve cevaba bakmak" },
        page: { width: 600, height: 420 },

        steps: [
            {
                key: "question",
                title: { en: "A question", tr: "Bir soru" },
                text: [
                    { en: "`random(1, 10)` picks a number from 1 to 10. Pick two of them and keep each under a name.", tr: "`random(1, 10)` 1 ile 10 arasında bir sayı seçer. İki tane seç, her birini bir adla sakla." },
                    { en: "`+` joins texts and numbers: `number1 + \" + \" + number2 + \" = ?\"` is `\"4 + 7 = ?\"`. The `+` in quotes is only a sign that is written.",
                        tr: "`+` yazıları ve sayıları birleştirir: `number1 + \" + \" + number2 + \" = ?\"`, `\"4 + 7 = ?\"` olur. Tırnak içindeki `+` yalnız yazılan bir işarettir." },
                    { en: "`askQuestion` is called when the page opens and at every press on New.", tr: "`askQuestion` sayfa açılınca ve Yeni düğmesine her basışta çağrılır." },
                ],
                task: { en: "Ask a new addition with two random numbers from 1 to 10.", tr: "1 ile 10 arasında iki rastgele sayıyla yeni bir toplama sor." },
                checks: [
                    { text: { en: "A question is on the page: 4 + 7 = ?", tr: "Sayfada bir soru var: 4 + 7 = ?" }, test: look => ({ isDone: questionOf(look)?.sign === "+", now: questionText(look) }) },
                    { text: { en: "Every press asks another one", tr: "Her basış yeni bir soru soruyor" }, test: look => new Set(questions(look).map(({ text }) => text)).size > 5 },
                    {
                        text: { en: "The numbers are from 1 to 10", tr: "Sayılar 1 ile 10 arasında" },
                        test: look => {
                            const numbers = questions(look).flatMap(asked => asked.numbers || []);
                            const wrong = numbers.find(number => number < 1 || number > MOST);
                            return { isDone: numbers.length > 0 && wrong === undefined, now: wrong === undefined ? "" : String(wrong) };
                        },
                    },
                ],
                hints: [
                    { en: "`const number1 = random(1, 10);`, then the same for `number2`", tr: "`const number1 = random(1, 10);`, sonra aynısı `number2` için" },
                    { en: "`lblQuestion.text = number1 + \" + \" + number2 + \" = ?\";`", tr: "`lblQuestion.text = number1 + \" + \" + number2 + \" = ?\";`" },
                ],
                opening: say => program(say, NAMES, question(say), [askQuestion(place(say, "Two numbers and the question", "İki sayı ve soru").slice(1))]),
                solution: say => program(say, NAMES, question(say), [askQuestion([...picks, ...asks])]),
            },
            {
                key: "answer",
                title: { en: "Right or wrong", tr: "Doğru mu, yanlış mı?" },
                text: [
                    { en: "The two numbers are known only in `askQuestion`. `let answer = 0;` at the top keeps the right answer for the other function.",
                        tr: "İki sayıyı yalnız `askQuestion` bilir. En üstteki `let answer = 0;` doğru cevabı öbür fonksiyon için saklar." },
                    { en: "`===` asks if two values are the same. What is typed is a text, so make a number of it first: `basic.num(txtAnswer.text)`.",
                        tr: "`===` iki değer aynı mı diye sorar. Kutuya yazılan bir yazıdır, önce sayı yap: `basic.num(txtAnswer.text)`." },
                    { en: "`if (question) { ... } else { ... }`: the first part when it is true, else the second.", tr: "`if (soru) { ... } else { ... }`: soru doğruysa ilk bölüm, değilse ikincisi." },
                ],
                task: { en: "Keep the right answer. Then say in `lblResult` if the typed one is right or wrong.", tr: "Doğru cevabı sakla. Sonra yazılan cevap doğru mu yanlış mı, `lblResult` içine yaz." },
                checks: answersAreTold,
                hints: [
                    { en: "In `askQuestion`: `answer = number1 + number2;`", tr: "`askQuestion` içinde: `answer = number1 + number2;`" },
                    { en: "In `checkAnswer`: `if (basic.num(txtAnswer.text) === answer) {`", tr: "`checkAnswer` içinde: `if (basic.num(txtAnswer.text) === answer) {`" },
                    { en: "The words: `lblResult.text = \"Right!\";` and in `else` `lblResult.text = \"Try again\";`", tr: "Sözler: `lblResult.text = \"Doğru!\";` ve `else` içinde `lblResult.text = \"Bir daha dene\";`" },
                ],
                opening: say => withAnswer(say, askQuestion([...picks, ...asks, ...place(say, "The right answer", "Doğru cevap")]), checkAnswer(place(say, "Is it right", "Doğru mu").slice(1))),
                solution: say => withAnswer(say, askQuestion([...picks, ...asks, ...keeps]), checkAnswer(checks(say))),
            },
            {
                key: "score",
                title: { en: "The score", tr: "Puan" },
                text: [
                    { en: "`let score = 0;` counts the right answers. It is at the top, so it is not forgotten from one question to the next.",
                        tr: "`let score = 0;` doğru cevapları sayar. En üstte durduğu için sorudan soruya unutulmaz." },
                    { en: "`score = score + 1;` takes it, adds 1 and puts it back. Only a right answer does it.", tr: "`score = score + 1;` onu alır, 1 ekler ve yerine koyar. Bunu yalnız doğru cevap yapar." },
                ],
                task: { en: "Add 1 to the score at every right answer and write it into `lblScore`.", tr: "Her doğru cevapta puana 1 ekle ve `lblScore` içine yaz." },
                checks: [
                    { text: { en: "A right answer gives a point", tr: "Doğru cevap bir puan veriyor" }, test: look => ({ isDone: play(look)[0].score === 1, now: String(play(look)[0].score ?? "") }) },
                    { text: { en: "A wrong one gives none", tr: "Yanlış cevap vermiyor" }, test: look => play(look)[0].score === 1 && play(look)[1].score === 1 },
                    { text: { en: "Three right answers are 3 points", tr: "Üç doğru cevap 3 puan" }, test: look => ({ isDone: play(look).at(-1).score === 3, now: String(play(look).at(-1).score ?? "") }) },
                ],
                hints: [
                    { en: "Two lines after \"Right!\", in the first `{ }`", tr: "\"Doğru!\" satırından sonra iki satır, ilk `{ }` içinde" },
                    { en: "`lblScore.text = \"Score: \" + score;`", tr: "`lblScore.text = \"Puan: \" + score;`" },
                ],
                opening: say => withScore(say, askQuestion([...picks, ...asks, ...keeps]), checkAnswer(checks(say, placeInRight(say, "One more point", "Bir puan daha")))),
                solution: say => withScore(say, askQuestion([...picks, ...asks, ...keeps]), checkAnswer(checks(say, scores(say)))),
            },
            {
                key: "next",
                title: { en: "The next question", tr: "Sıradaki soru" },
                text: [
                    { en: "Press Check again and again after a right answer: the score grows without a new question.", tr: "Doğru cevaptan sonra Bak düğmesine arka arkaya bas: yeni soru gelmeden puan artıyor." },
                    { en: "The function that asks is there already: `askQuestion();` can be called from here too.", tr: "Soruyu soran fonksiyon zaten var: `askQuestion();` buradan da çağrılabilir." },
                ],
                task: { en: "After a right answer empty the box and ask the next question.", tr: "Doğru cevaptan sonra kutuyu boşalt ve sıradaki soruyu sor." },
                checks: [
                    {
                        text: { en: "A new question comes after a right answer", tr: "Doğru cevaptan sonra yeni soru geliyor" },
                        // WHY one of three: the same question may come again by chance
                        test: look => rights(look).some(({ asked, next }) => next !== asked.text),
                    },
                    { text: { en: "The box is empty for it", tr: "Kutu onun için boş" }, test: look => ({ isDone: rights(look).every(({ left }) => left === ""), now: rights(look)[0].left }) },
                    { text: { en: "After a wrong answer the question stays", tr: "Yanlış cevapta soru yerinde kalıyor" }, test: look => wrongs(look).every(({ asked, next }) => next === asked.text) },
                ],
                hints: [
                    { en: "`txtAnswer.text = \"\";`, then `askQuestion();`", tr: "`txtAnswer.text = \"\";`, sonra `askQuestion();`" },
                ],
                opening: say => withScore(say, askQuestion([...picks, ...asks, ...keeps]), checkAnswer(checks(say, [...scores(say), ...placeInRight(say, "The next question", "Sıradaki soru")]))),
                solution: say => withScore(say, askQuestion([...picks, ...asks, ...keeps]), checkAnswer(checks(say, [...scores(say), ...goesOn]))),
            },
            {
                key: "signs",
                title: { en: "Subtraction too", tr: "Çıkarma da olsun" },
                text: [
                    { en: "`random(1, 2)` is a coin: 1 or 2. For 1 ask an addition, for 2 a subtraction.", tr: "`random(1, 2)` bir yazı turadır: 1 ya da 2. 1 gelirse toplama sor, 2 gelirse çıkarma." },
                    { en: "The question and the right answer change together, so both stand in the same `{ }`.", tr: "Soru ile doğru cevap birlikte değişir; bu yüzden ikisi de aynı `{ }` içinde durur." },
                ],
                task: { en: "Ask additions and subtractions, by chance.", tr: "Rastgele toplama ya da çıkarma sor." },
                checks: [
                    {
                        text: { en: "Both + and - are asked", tr: "Hem + hem - soruluyor" },
                        test: look => {
                            const signs = [...new Set(questions(look).map(({ sign }) => sign))].filter(Boolean);
                            return { isDone: signs.length > 1, now: signs.join(" ") };
                        },
                    },
                    {
                        text: { en: "The right answer is known for both", tr: "İkisinin de doğru cevabı biliniyor" },
                        test: look => look.once("both", () => {
                            const word = rights(look)[0].word;
                            const missing = new Set(questions(look).map(({ sign }) => sign));
                            if (missing.size < 2) return false;
                            for (let i = 0; i < PRESSES && missing.size; i++) {
                                look.buttons()[0].press();
                                const { asked, word: told } = answer(look, true);
                                if (told !== word) return { isDone: false, now: asked.text };
                                missing.delete(asked.sign);
                            }
                            return word !== wrongs(look)[0].word;
                        }),
                    },
                ],
                hints: [
                    { en: "`if (random(1, 2) === 1) { ... } else { ... }`: the two lines you have go into the first part", tr: "`if (random(1, 2) === 1) { ... } else { ... }`: elindeki iki satır ilk bölüme girer" },
                    { en: "In the second part both lines have `-`: `answer = number1 - number2;`", tr: "İkinci bölümde iki satırda da `-` olur: `answer = number1 - number2;`" },
                ],
                opening: say => withScore(say, askQuestion([...picks, ...asks, ...keeps, ...place(say, "Addition or subtraction", "Toplama ya da çıkarma")]), checkAnswer(checks(say, [...scores(say), ...goesOn]))),
                solution: say => withScore(say, askQuestion([...picks, ...asksWithSign]), checkAnswer(checks(say, [...scores(say), ...goesOn]))),
            },
        ],

        ideas: [
            { en: "Let the page be green after a right answer, red after a wrong one", tr: "Doğru cevapta sayfa yeşil, yanlışta kırmızı olsun" },
            { en: "Give 30 seconds with `loop` and see how many you can answer", tr: "`loop` ile 30 saniye ver, kaç tanesini bilebileceğine bak" },
            { en: "Larger numbers after 10 points", tr: "10 puandan sonra daha büyük sayılar" },
        ],
    };

})();
