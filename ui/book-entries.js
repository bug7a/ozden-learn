// Bismillah
// book-entries.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// The words of the lessons, each on a short page of its own (from __handbook of OzdenUI). example: runs inside start().
const BookEntries = (function () {

    const ENTRIES = {
        page: {
            about: { en: "The whole page. Everything that is made stands on it.", tr: "Bütün sayfa. Yapılan her şey onun üstünde durur." },
            example: ["page.color = \"skyblue\";"],
            points: [
                { en: "`page.color` is the color behind everything.", tr: "`page.color` her şeyin arkasındaki renktir." },
                { en: "`page.width` and `page.height` say how large it is now.", tr: "`page.width` ve `page.height` şu an ne kadar büyük olduğunu söyler." },
            ],
        },
        color: {
            about: { en: "The color of an object, in quotes: a name or a code.", tr: "Nesnenin rengi, tırnak içinde: bir ad ya da bir kod." },
            example: ["page.color = \"gold\";", "Box(100, 100, 200, 120, { color: \"tomato\" });"],
            points: [
                { en: "There are 140 names: \"gold\", \"tomato\", \"skyblue\", \"whitesmoke\"...", tr: "140 ad var: \"gold\", \"tomato\", \"skyblue\", \"whitesmoke\"..." },
                { en: "\"#FF8800\" is a color too: red, green and blue, two signs each.", tr: "\"#FF8800\" da bir renktir: kırmızı, yeşil ve mavi, ikişer işaret." },
            ],
        },
        Icon: {
            about: { en: "Shows a picture file (PNG, JPG, SVG) on the page.", tr: "Bir resim dosyasını (PNG, JPG, SVG) sayfada gösterir." },
            example: ["const myIcon = Icon({", "    left: 20,", "    top: 20,", "    width: 128,", "    height: 128,", "});", "myIcon.load(\"images/dice5.png\");"],
            points: [
                { en: "`load(file)` puts the picture into it.", tr: "`load(dosya)` resmi içine koyar." },
                { en: "`width`, `height`: with no size, the picture has its own.", tr: "`width`, `height`: verilmezse resim kendi boyundadır." },
            ],
        },
        load: {
            about: { en: "Says which picture an `Icon` shows. It can be called again: the picture changes.", tr: "Bir `Icon` hangi resmi gösterecek, onu söyler. Yeniden çağrılabilir: resim değişir." },
            example: ["const myIcon = Icon({ left: 40, top: 40, width: 100, height: 100 });", "myIcon.load(\"images/dice3.png\");"],
            points: [
                { en: "The name of the file is a text, so it stands in quotes.", tr: "Dosyanın adı bir yazıdır, bu yüzden tırnak içinde durur." },
                { en: "`images/` is the folder the file is in.", tr: "`images/` dosyanın durduğu klasördür." },
            ],
        },
        Button: {
            about: { en: "Makes a button that can be pressed.", tr: "Basılabilen bir düğme yapar." },
            example: ["const btnHello = Button({", "    left: 40,", "    top: 40,", "    text: \"Hello\",", "});", "btnHello.on(\"click\", function () {", "    btnHello.text = \"Hi!\";", "});"],
            points: [
                { en: "`text` is what is written on it.", tr: "`text` üstünde yazandır." },
                { en: "With no size it is 130 × 50 px.", tr: "Boyu verilmezse 130 × 50 px olur." },
            ],
        },
        on: {
            about: { en: "Says which function runs when something happens to an object.", tr: "Nesneye bir şey olunca hangi fonksiyonun çalışacağını söyler." },
            example: ["const btnColor = Button({ left: 40, top: 40, text: \"Color\" });", "btnColor.on(\"click\", function () {", "    page.color = \"gold\";", "});"],
            points: [
                { en: "`\"click\"`: it was pressed. `\"mouseover\"`: the mouse came over it.", tr: "`\"click\"`: basıldı. `\"mouseover\"`: fare üstüne geldi." },
                { en: "Only the name of the function is given, with no ( ) after it: it is called later.", tr: "Fonksiyonun yalnız adı verilir, arkasına ( ) konmaz: o sonra çağrılır." },
            ],
        },
        text: {
            about: { en: "What is written on a button or a label. It can change at any time.", tr: "Düğmenin ya da etiketin üstünde yazan. Her an değişebilir." },
            example: ["const btnCount = Button({ left: 40, top: 40, text: \"0\" });", "let count = 0;", "btnCount.on(\"click\", function () {", "    count = count + 1;", "    btnCount.text = count;", "});"],
            points: [{ en: "`+` joins texts: `\"Score: \" + 5` is `\"Score: 5\"`.", tr: "`+` yazıları birleştirir: `\"Puan: \" + 5`, `\"Puan: 5\"` olur." }],
        },
        left: {
            about: { en: "How far an object is from the left edge, in pixels.", tr: "Nesnenin sol kenara uzaklığı, piksel olarak." },
            example: ["Box({ left: 50, top: 50, width: 80, height: 80, color: \"tomato\" });", "Box({ left: 180, top: 50, width: 80, height: 80, color: \"gold\" });"],
            points: [
                { en: "A larger `left` is further to the right.", tr: "`left` büyüdükçe nesne sağa gider." },
                { en: "Its right side is at `left` + `width`.", tr: "Sağ kenarı `left` + `width` noktasındadır." },
            ],
        },
        top: {
            about: { en: "How far an object is from the top edge, in pixels.", tr: "Nesnenin üst kenara uzaklığı, piksel olarak." },
            example: ["Box({ left: 50, top: 30, width: 80, height: 80, color: \"tomato\" });", "Box({ left: 50, top: 160, width: 80, height: 80, color: \"gold\" });"],
            points: [{ en: "A larger `top` is lower on the page.", tr: "`top` büyüdükçe nesne aşağı iner." }],
        },
        width: {
            about: { en: "How wide an object is, in pixels.", tr: "Nesnenin genişliği, piksel olarak." },
            example: ["Box({ left: 40, top: 40, width: 60, height: 60, color: \"tomato\" });", "Box({ left: 40, top: 120, width: 240, height: 60, color: \"gold\" });"],
            points: [{ en: "It grows to the right: `left` stays where it is.", tr: "Sağa doğru büyür: `left` yerinde kalır." }],
        },
        height: {
            about: { en: "How high an object is, in pixels.", tr: "Nesnenin yüksekliği, piksel olarak." },
            example: ["Box({ left: 40, top: 40, width: 60, height: 60, color: \"tomato\" });", "Box({ left: 120, top: 40, width: 60, height: 200, color: \"gold\" });"],
            points: [{ en: "It grows downwards: `top` stays where it is.", tr: "Aşağı doğru büyür: `top` yerinde kalır." }],
        },
        rotate: {
            about: { en: "Turns an object around its middle, in degrees.", tr: "Nesneyi ortasının çevresinde döndürür, derece olarak." },
            example: ["Box({ left: 120, top: 80, width: 100, height: 100, color: \"tomato\", rotate: 30 });"],
            points: [{ en: "0 is straight, 90 a quarter turn, 360 a whole turn.", tr: "0 düz, 90 çeyrek tur, 360 tam turdur." }],
        },
        random: {
            about: { en: "Picks a whole number between two numbers. The two can come too.", tr: "İki sayı arasından bir tam sayı seçer. İki uç da gelebilir." },
            example: ["const btnPick = Button({ left: 40, top: 40, text: \"?\" });", "btnPick.on(\"click\", function () {", "    btnPick.text = random(1, 100);", "});"],
            points: [{ en: "Every call picks anew, so keep the number under a name when you need it twice.", tr: "Her çağrı yeniden seçer; sayı iki kez gerekiyorsa onu bir adla sakla." }],
        },
        let: {
            about: { en: "Gives a name to a value that may change later.", tr: "Sonradan değişebilen bir değere ad verir." },
            example: ["let size = 40;", "size = size + 60;", "Box({ left: 40, top: 40, width: size, height: size, color: \"tomato\" });"],
            points: [
                { en: "`let` is written once. After it only the name is used.", tr: "`let` bir kez yazılır. Sonra yalnız ad kullanılır." },
                { en: "A name made at the top is known in every function.", tr: "En üstte verilen ad her fonksiyonda bilinir." },
            ],
        },
        const: {
            about: { en: "Gives a name to a value that stays the same.", tr: "Hep aynı kalan bir değere ad verir." },
            example: ["const size = 80;", "Box({ left: 40, top: 40, width: size, height: size, color: \"tomato\" });", "Box({ left: 160, top: 40, width: size, height: size, color: \"gold\" });"],
            points: [{ en: "A value that changes needs `let`.", tr: "Değeri değişecek ad için `let` gerekir." }],
        },
        function: {
            about: { en: "Work with a name: the lines between `{` and `}` run when it is called.", tr: "Adı olan bir iş: `{` ile `}` arasındaki satırlar o çağrılınca çalışır." },
            example: ["const drawBox = function (left) {", "    Box({ left: left, top: 40, width: 60, height: 60, color: \"tomato\" });", "};", "drawBox(40);", "drawBox(120);", "drawBox(200);"],
            points: [{ en: "`drawBox(40);` calls it. The 40 goes into `left`.", tr: "`drawBox(40);` onu çağırır. 40, `left` adının içine gider." }],
        },
        start: {
            about: { en: "The function that runs by itself when the page opens.", tr: "Sayfa açılınca kendiliğinden çalışan fonksiyon." },
            example: ["page.color = \"mediumseagreen\";"],
            points: [{ en: "What the page shows first is made in it.", tr: "Sayfanın ilk gösterdiği şeyler onun içinde yapılır." }],
        },
    };

    // The first word of a code that has a page, or ""
    function keyIn(code) {
        const known = CodeTokens.of(code).find(token => Object.hasOwn(ENTRIES, token.text));
        return known ? known.text : "";
    }

    const keys = () => Object.keys(ENTRIES);
    const get = key => Object.hasOwn(ENTRIES, key) ? ENTRIES[key] : null;
    // As a page of its own
    const pageOf = key => "const start = function () {\n\n" + ENTRIES[key].example.map(line => "    " + line).join("\n") + "\n\n};\n";

    return { keyIn, keys, get, pageOf };

})();
