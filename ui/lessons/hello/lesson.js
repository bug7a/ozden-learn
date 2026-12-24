// Bismillah
// lessons/hello/lesson.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// Hello world, from 01-basic-js-by-example/_first-coding-projects/01-hello-world.htm: the first project of everybody.
var OzdenLessons = window.OzdenLessons || {};

OzdenLessons.hello = (function () {

    const { place, make, there, isAt, bottomOf, isApart } = LessonParts;

    // *** WHAT THE CHECKS ASK
    const textBox = look => look.inputs()[0];
    const firstButton = look => look.buttons()[0];

    // The text box as the page opens, after the first button, after the second one and after the first one again
    const play = look => look.once("play", () => {
        const texts = [textBox(look).text];
        for (const index of [0, 1, 0]) {
            look.buttons()[index]?.press();
            texts.push(textBox(look).text);
        }
        return texts;
    });

    // *** THE CODE, part by part
    const pageColor = ["    page.color = \"whitesmoke\";"];
    const messageBox = say => ["", say("    // The text box", "    // Metin kutusu"), ...make("txtMessage", "Input", { left: 50, top: 50 })];
    const writeButton = say => [
        "", say("    // The button that writes", "    // Yazan düğme"),
        ...make("btnWrite", "Button", { left: 50, top: 110, text: say("\"Write\"", "\"Yaz\"") }),
    ];
    const writes = ["    btnWrite.on(\"click\", writeMessage);"];
    const clearButton = say => [
        "", say("    // The button that clears", "    // Silen düğme"),
        ...make("btnClear", "Button", { left: 190, top: 110, text: say("\"Clear\"", "\"Sil\"") }),
        "    btnClear.on(\"click\", clearMessage);",
    ];
    const writeMessage = lines => ({ about: ["Writes the message into the box", "Mesajı kutuya yazar"], name: "writeMessage", lines });
    const clearMessage = lines => ({ about: ["Empties the box", "Kutuyu boşaltır"], name: "clearMessage", lines });
    const message = say => [say("    txtMessage.text = \"Hello world\";", "    txtMessage.text = \"Merhaba dünya\";")];
    const nothing = ["    txtMessage.text = \"\";"];

    const NAMES = ["txtMessage", "btnWrite", "btnClear"];
    const program = (say, nameCount, start, functions = []) => LessonParts.program(say, { names: NAMES.slice(0, nameCount), start, functions });

    return {
        key: "hello",
        name: { en: "Hello world", tr: "Merhaba dünya" },
        about: { en: "A button writes a message into a text box, another one clears it.", tr: "Bir düğme metin kutusuna mesaj yazar, öbürü siler." },
        learns: { en: "A button and a text box", tr: "Düğme ve metin kutusu" },
        page: { width: 600, height: 420 },

        steps: [
            {
                key: "color",
                title: { en: "The color of the page", tr: "Sayfanın rengi" },
                text: [
                    { en: "`start` runs by itself when the page opens. What you write between `{` and `}` is done from top to bottom.",
                        tr: "Sayfa açılınca `start` kendiliğinden çalışır. `{` ile `}` arasına yazdıkların yukarıdan aşağıya yapılır." },
                    { en: "`page` is the whole page, `page.color` is its color. The name of a color stands in quotes: \"whitesmoke\", \"gold\", \"skyblue\"...",
                        tr: "`page` bütün sayfadır, `page.color` onun rengidir. Rengin adı tırnak içinde durur: \"whitesmoke\", \"gold\", \"skyblue\"..." },
                ],
                task: { en: "Give the page a color.", tr: "Sayfaya bir renk ver." },
                checks: [{
                    text: { en: "The page is not white any more", tr: "Sayfa artık beyaz değil" },
                    test: look => !["rgb(255, 255, 255)", "rgba(0, 0, 0, 0)"].includes(look.pageColor()),
                }],
                hints: [
                    { en: "It is the line you have tried at the start: `page.color = \"gold\";`", tr: "Başta denediğin satırın aynısı: `page.color = \"gold\";`" },
                ],
                opening: say => program(say, 0, place(say, "The color of the page", "Sayfanın rengi").slice(1)),
                solution: say => program(say, 0, pageColor),
            },
            {
                key: "text-box",
                title: { en: "The text box", tr: "Metin kutusu" },
                text: [
                    { en: "`Input` puts a box on the page that people can write in.", tr: "`Input` sayfaya, içine yazı yazılabilen bir kutu koyar." },
                    { en: "`left` and `top` are its place: how many pixels it is from the left and from the top edge. A pixel (px) is one dot of the screen.",
                        tr: "`left` ve `top` yeridir: sol ve üst kenara kaç piksel uzak olduğu. Piksel (px), ekranın bir noktasıdır." },
                    { en: "`let txtMessage;` at the top gives the box a name, so the code can speak of it later.",
                        tr: "En üstteki `let txtMessage;` kutuya bir ad verir; kod ondan sonra da söz edebilir." },
                ],
                task: { en: "Put a text box 50 px from the left and 50 px from the top.", tr: "Soldan 50, üstten 50 px uzağa bir metin kutusu koy." },
                checks: [there("There is a text box on the page", "Sayfada bir metin kutusu var", textBox), isAt(textBox, 50, 50)],
                hints: [
                    { en: "It begins with `txtMessage = Input({` and ends with `});`", tr: "`txtMessage = Input({` ile başlar, `});` ile biter" },
                    { en: "Between them stand `left: 50,` and `top: 50,`", tr: "Arasında `left: 50,` ve `top: 50,` durur" },
                ],
                goal: { left: 50, top: 50, width: 270, height: 50 },
                opening: say => program(say, 1, [...pageColor, ...place(say, "The text box", "Metin kutusu")]),
                solution: say => program(say, 1, [...pageColor, ...messageBox(say)]),
            },
            {
                key: "button",
                title: { en: "The button", tr: "Düğme" },
                text: [
                    { en: "`Button` makes a button. It is written like `Input`: a name, a place and its values between `{` and `}`.",
                        tr: "`Button` bir düğme yapar. `Input` gibi yazılır: bir ad, bir yer ve `{` ile `}` arasında değerleri." },
                    { en: "`text` is what is written on it. It is a text, so it stands in quotes.", tr: "`text`, üstünde yazandır. Yazı olduğu için tırnak içinde durur." },
                    { en: "The box starts at 50 from the top and is 50 high, so it ends at 100. The button starts lower.",
                        tr: "Kutu üstten 50'de başlar, yüksekliği 50'dir; yani 100'de biter. Düğme daha aşağıda başlar." },
                ],
                task: { en: "Put a button under the text box and write a word on it.", tr: "Metin kutusunun altına bir düğme koy ve üstüne bir kelime yaz." },
                checks: [
                    there("The button is on the page", "Düğme sayfada", firstButton),
                    {
                        text: { en: "It is under the text box", tr: "Metin kutusunun altında" },
                        test: look => ({ isDone: firstButton(look).top >= bottomOf(textBox(look)), now: "top " + firstButton(look).top }),
                    },
                    {
                        // WHY "Button": what basic.js writes on a button that is given no text
                        text: { en: "A word of yours is on it", tr: "Üstünde senin kelimen var" },
                        test: look => ({ isDone: !["", "Button"].includes(firstButton(look).text), now: firstButton(look).text }),
                    },
                ],
                hints: [
                    { en: "`left: 50,` puts it on one line with the box, `top: 110,` under it", tr: "`left: 50,` onu kutuyla hizalar, `top: 110,` altına koyar" },
                    { en: "The word: `text: \"Write\",`", tr: "Kelime: `text: \"Yaz\",`" },
                ],
                goal: { left: 50, top: 110, width: 130, height: 50 },
                opening: say => program(say, 2, [...pageColor, ...messageBox(say), ...place(say, "The button that writes", "Yazan düğme")]),
                solution: say => program(say, 2, [...pageColor, ...messageBox(say), ...writeButton(say)]),
            },
            {
                key: "work",
                title: { en: "The work of the button", tr: "Düğmenin işi" },
                text: [
                    { en: "A function is work with a name. `writeMessage` does nothing until somebody calls it.",
                        tr: "Fonksiyon, adı olan bir iştir. `writeMessage` çağrılana kadar bir şey yapmaz." },
                    { en: "`btnWrite.on(\"click\", writeMessage);` calls it at every press.", tr: "`btnWrite.on(\"click\", writeMessage);` onu her basışta çağırır." },
                    { en: "`txtMessage.text` is what is in the box. With `=` a new text goes into it.", tr: "`txtMessage.text` kutunun içindekidir. `=` ile içine yeni bir yazı konur." },
                ],
                task: { en: "When the button is pressed, write \"Hello world\" or a message of your own into the box.",
                    tr: "Düğmeye basınca kutuya \"Merhaba dünya\" ya da kendi mesajını yaz." },
                checks: [
                    {
                        text: { en: "The box is empty at first", tr: "Kutu başta boş" },
                        test: look => ({ isDone: play(look)[0] === "", now: play(look)[0] }),
                    },
                    {
                        text: { en: "A press writes into the box", tr: "Basınca kutuya yazılıyor" },
                        test: look => play(look)[1] !== "" && play(look)[1] !== play(look)[0],
                    },
                ],
                hints: [
                    { en: "First the line with `on`, under the button", tr: "Önce `on` satırı, düğmenin altına" },
                    { en: "Then in `writeMessage`: `txtMessage.text = \"Hello world\";`", tr: "Sonra `writeMessage` içine: `txtMessage.text = \"Merhaba dünya\";`" },
                ],
                opening: say => program(say, 2, [...pageColor, ...messageBox(say), ...writeButton(say), ...place(say, "What a press does", "Basınca ne olacak")],
                    [writeMessage(place(say, "The message", "Mesaj").slice(1))]),
                solution: say => program(say, 2, [...pageColor, ...messageBox(say), ...writeButton(say), ...writes], [writeMessage(message(say))]),
            },
            {
                key: "clear",
                title: { en: "A second button", tr: "İkinci düğme" },
                text: [
                    { en: "The second button is a copy of the first one: its name, its `left`, its word and its function change.",
                        tr: "İkinci düğme, birincinin kopyasıdır: adı, `left` sayısı, kelimesi ve fonksiyonu değişir." },
                    { en: "The first button starts at 50 and is 130 wide, so it ends at 180.", tr: "Birinci düğme 50'de başlar, genişliği 130'dur; yani 180'de biter." },
                    { en: "`\"\"` is a text with nothing in it. It empties the box.", tr: "`\"\"` içinde hiçbir şey olmayan bir yazıdır. Kutuyu boşaltır." },
                ],
                task: { en: "Put a second button that clears the box.", tr: "Kutuyu silen ikinci bir düğme koy." },
                checks: [
                    { text: { en: "The second button is on the page", tr: "İkinci düğme sayfada" }, test: look => look.buttons().length > 1 },
                    { text: { en: "The two buttons are not one on the other", tr: "İki düğme üst üste değil" }, test: look => isApart(...look.buttons()) },
                    {
                        text: { en: "A press on it empties the box", tr: "Ona basınca kutu boşalıyor" },
                        test: look => ({ isDone: look.buttons().length > 1 && play(look)[1] !== "" && play(look)[2] === "", now: play(look)[2] }),
                    },
                    {
                        text: { en: "The first button writes again", tr: "Birinci düğme yeniden yazıyor" },
                        test: look => look.buttons().length > 1 && play(look)[3] !== "",
                    },
                ],
                hints: [
                    { en: "The place at the right of the first button: `left: 190,` and `top: 110,`", tr: "Birinci düğmenin sağı: `left: 190,` ve `top: 110,`" },
                    { en: "It has a function of its own: `btnClear.on(\"click\", clearMessage);`", tr: "Kendi fonksiyonu olur: `btnClear.on(\"click\", clearMessage);`" },
                ],
                goal: { left: 190, top: 110, width: 130, height: 50 },
                opening: say => program(say, 3, [...pageColor, ...messageBox(say), ...writeButton(say), ...writes, ...place(say, "The button that clears", "Silen düğme")],
                    [writeMessage(message(say)), clearMessage(place(say, "An empty text", "Boş yazı").slice(1))]),
                solution: say => program(say, 3, [...pageColor, ...messageBox(say), ...writeButton(say), ...writes, ...clearButton(say)],
                    [writeMessage(message(say)), clearMessage(nothing)]),
            },
        ],

        ideas: [
            { en: "Let a press change the color of the page too", tr: "Basınca sayfanın rengi de değişsin" },
            { en: "Make the box wider with `width`", tr: "Kutuyu `width` ile genişlet" },
            { en: "Say hello by name: `txtMessage.text = \"Hello \" + txtMessage.text;`", tr: "Adıyla selam ver: `txtMessage.text = \"Merhaba \" + txtMessage.text;`" },
        ],
    };

})();
