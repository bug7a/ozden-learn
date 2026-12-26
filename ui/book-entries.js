// Bismillah
// book-entries.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// The words of the lessons, each on a short page of its own (from __handbook of OzdenUI). example: runs inside start().
// words: others that open the same page.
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
            example: ["const myIcon = Icon({", "    left: 20,", "    top: 20,", "    width: 128,", "    height: 128,", "});", "myIcon.load(\"images/sun.svg\");"],
            points: [
                { en: "`load(file)` puts the picture into it.", tr: "`load(dosya)` resmi içine koyar." },
                { en: "`width`, `height`: with no size, the picture has its own.", tr: "`width`, `height`: verilmezse resim kendi boyundadır." },
            ],
        },
        load: {
            about: { en: "Says which picture an `Icon` shows. It can be called again: the picture changes.", tr: "Bir `Icon` hangi resmi gösterecek, onu söyler. Yeniden çağrılabilir: resim değişir." },
            example: ["const myIcon = Icon({ left: 40, top: 40, width: 100, height: 100 });", "myIcon.load(\"images/moon.svg\");"],
            points: [
                { en: "The name of the file is a text, so it is written in quotes.", tr: "Dosyanın adı bir yazıdır, bu yüzden tırnak içinde durur." },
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
                { en: "`\"click\"`: it was pressed. `\"mouseover\"`: the mouse came over it. `\"input\"`: something was typed.", tr: "`\"click\"`: basıldı. `\"mouseover\"`: fare üstüne geldi. `\"input\"`: içine yazıldı." },
                { en: "`page.on(\"keydown\", ...)` runs when a key of the keyboard is pressed.", tr: "`page.on(\"keydown\", ...)` klavyede bir tuşa basılınca çalışır." },
                { en: "Only the name of the function is given, with no ( ) after it: it is called later.", tr: "Fonksiyonun yalnız adı verilir, arkasına ( ) konmaz: o sonra çağrılır." },
            ],
        },
        "event.key": {
            words: ["event"],
            about: { en: "The name of the key that was pressed, in a function that listens to the keyboard.", tr: "Klavyeyi dinleyen fonksiyonda, basılan tuşun adı." },
            example: ["const lblKey = Label({ left: 40, top: 40, text: \"?\", fontSize: 60 });", "page.on(\"keydown\", function (self, event) {", "    lblKey.text = event.key;", "});"],
            points: [
                { en: "The arrows are `\"ArrowLeft\"`, `\"ArrowRight\"`, `\"ArrowUp\"` and `\"ArrowDown\"`.", tr: "Oklar: `\"ArrowLeft\"`, `\"ArrowRight\"`, `\"ArrowUp\"` ve `\"ArrowDown\"`." },
                { en: "The keys go to the place you clicked last: click the page once, then press a key.", tr: "Tuşlar en son tıkladığın yere gider: önce sayfaya bir kez tıkla, sonra tuşa bas." },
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
        visible: {
            about: { en: "Shows an object or hides it.", tr: "Nesneyi gösterir ya da gizler." },
            example: ["const boxHidden = Box({ left: 40, top: 120, width: 200, height: 80, color: \"tomato\", visible: 0 });", "const btnShow = Button({ left: 40, top: 40, text: \"Show\" });", "btnShow.on(\"click\", function () {", "    boxHidden.visible = 1;", "});"],
            points: [
                { en: "`1` or `true` shows it, `0` or `false` hides it.", tr: "`1` ya da `true` gösterir, `0` ya da `false` gizler." },
                { en: "A hidden object keeps its place, nobody can press it.", tr: "Gizlenen nesne yerini korur, ona basılamaz." },
            ],
        },
        rotate: {
            about: { en: "Turns an object around its middle, in degrees.", tr: "Nesneyi ortasının çevresinde döndürür, derece olarak." },
            example: ["Box({ left: 120, top: 80, width: 100, height: 100, color: \"tomato\", rotate: 30 });"],
            points: [{ en: "0 is straight, 90 a quarter turn, 360 a whole turn.", tr: "0 düz, 90 çeyrek tur, 360 tam turdur." }],
        },
        random: {
            about: { en: "Picks a whole number between two numbers. Both ends can come up too.", tr: "İki sayı arasından bir tam sayı seçer. İki uç da gelebilir." },
            example: ["const btnPick = Button({ left: 40, top: 40, text: \"?\" });", "btnPick.on(\"click\", function () {", "    btnPick.text = random(1, 100);", "});"],
            points: [{ en: "Every call picks a new one, so keep the number under a name when you need it twice.", tr: "Her çağrı yeniden seçer; sayı iki kez gerekiyorsa onu bir adla sakla." }],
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
        Input: {
            about: { en: "Makes a box that people can write in.", tr: "İçine yazı yazılabilen bir kutu yapar." },
            example: ["const txtName = Input({", "    left: 40,", "    top: 60,", "    title: \"Your name:\",", "});", "const btnHello = Button({ left: 40, top: 120, text: \"Hello\" });", "btnHello.on(\"click\", function () {", "    btnHello.text = \"Hello \" + txtName.text;", "});"],
            points: [
                { en: "`text` is what is in it now. It is always a text, also when it looks like a number.", tr: "`text` o an içinde olandır. Sayıya benzese de hep yazıdır." },
                { en: "With no size it is 270 × 50 px.", tr: "Boyu verilmezse 270 × 50 px olur." },
            ],
        },
        Label: {
            about: { en: "Writes a text on the page.", tr: "Sayfaya bir yazı yazar." },
            example: ["const lblHello = Label({", "    left: 40,", "    top: 40,", "    text: \"Hello\",", "    fontSize: 40,", "});"],
            points: [
                { en: "Only the code changes it: `lblHello.text = \"Bye\";`", tr: "Onu yalnız kod değiştirir: `lblHello.text = \"Bye\";`" },
                { en: "`\"<br>\"` in the text starts a new line.", tr: "Yazının içindeki `\"<br>\"` yeni satıra geçer." },
            ],
        },
        Box: {
            about: { en: "Makes a plain box with a color.", tr: "Renkli, düz bir kutu yapar." },
            example: ["Box({", "    left: 40,", "    top: 40,", "    width: 200,", "    height: 120,", "    color: \"tomato\",", "    round: 20,", "});"],
            points: [
                { en: "`round` makes its corners round.", tr: "`round` köşelerini yuvarlar." },
                { en: "What is made later stands in front.", tr: "Sonra yapılan önde durur." },
            ],
        },
        title: {
            about: { en: "The small text over a text box.", tr: "Metin kutusunun üstündeki küçük yazı." },
            example: ["Input({ left: 40, top: 60, title: \"How old are you?\" });"],
            points: [
                { en: "It needs some room over the box: a `top` of 30 or more.", tr: "Kutunun üstünde yer ister: `top` en az 30 olsun." },
            ],
        },
        fontSize: {
            about: { en: "How large the letters are, in pixels.", tr: "Harflerin boyu, piksel olarak." },
            example: ["Label({ left: 40, top: 40, text: \"small\", fontSize: 16 });", "Label({ left: 40, top: 80, text: \"large\", fontSize: 60 });"],
            points: [
                { en: "With no `fontSize` the letters are 20 px.", tr: "`fontSize` verilmezse harfler 20 px olur." },
            ],
        },
        textColor: {
            about: { en: "The color of the letters.", tr: "Harflerin rengi." },
            example: ["Label({ left: 40, top: 40, text: \"Red letters\", fontSize: 40, textColor: \"red\" });"],
            points: [
                { en: "`color` is the color behind them.", tr: "`color` harflerin arkasındaki renktir." },
            ],
        },
        "basic.num": {
            about: { en: "Turns a text into a number, to calculate with it.", tr: "Bir yazıdan sayı yapar; onunla hesap yapılır." },
            example: ["const a = \"2\";", "const b = \"3\";", "Label({ left: 40, top: 40, text: a + b });", "Label({ left: 40, top: 80, text: basic.num(a) + basic.num(b) });"],
            points: [
                { en: "The first line writes 23: two texts are joined. The second one writes 5.", tr: "İlk satır 23 yazar: iki yazı birleşir. İkincisi 5 yazar." },
                { en: "When there is no number in the text, the answer is `NaN`: not a number.", tr: "Yazıda sayı yoksa cevap `NaN` olur: sayı değil." },
            ],
        },
        if: {
            words: ["else"],
            about: { en: "Does its lines only when the question in `( )` is true.", tr: "İçindeki satırları yalnız `( )` içindeki soru doğruysa yapar." },
            example: ["const number = random(1, 6);", "if (number === 6) {", "    page.color = \"gold\";", "} else {", "    page.color = \"lightgray\";", "}", "Label({ left: 40, top: 40, text: number, fontSize: 60 });"],
            points: [
                { en: "`else` is for when it is not true. It can be left out.", tr: "`else`, doğru değilse yapılandır. Yazılmayabilir." },
                { en: "`else if` asks one more question. The first one that is true is done.", tr: "`else if` bir soru daha sorar. İlk doğru olan yapılır." },
                { en: "`&&` means and: both are true. `||` means or: one is enough.", tr: "`&&` ve demektir: ikisi de doğru. `||` ya da demektir: biri yeter." },
                { en: "`===` the same, `!==` not the same, `>` larger, `<` smaller, `>=` larger or the same.", tr: "`===` aynı, `!==` aynı değil, `>` büyük, `<` küçük, `>=` büyük ya da aynı." },
            ],
        },
        for: {
            about: { en: "Does the same lines again and again.", tr: "Aynı satırları tekrar tekrar yapar." },
            example: ["for (let i = 0; i < 5; i++) {", "    Box({ left: 40 + i * 60, top: 40, width: 50, height: 50, color: \"tomato\" });", "}"],
            points: [
                { en: "Three parts: where it begins, how long it goes on, what changes after each turn.", tr: "Üç bölümü vardır: nereden başlar, ne kadar sürer, her turdan sonra ne değişir." },
                { en: "`i++` adds 1 to `i`.", tr: "`i++`, `i` değerine 1 ekler." },
            ],
        },
        loop: {
            words: ["setLoopTimer"],
            isPage: true,       // the example is a whole page, not lines of start()
            about: { en: "The function that basic.js runs every second by itself.", tr: "basic.js'in her saniye kendiliğinden çalıştırdığı fonksiyon." },
            example: ["let count = 0;", "let lblCount;", "", "const start = function () {", "    lblCount = Label({ left: 40, top: 40, text: \"0\", fontSize: 60 });", "};", "", "const loop = function () {", "    count = count + 1;", "    lblCount.text = count;", "};"],
            points: [
                { en: "It runs for the first time after one second.", tr: "İlk kez bir saniye sonra çalışır." },
                { en: "`setLoopTimer(500);` runs it every half second: 1000 is a second. `setLoopTimer(0);` stops it.", tr: "`setLoopTimer(500);` yarım saniyede bir çalıştırır: 1000, bir saniyedir. `setLoopTimer(0);` onu durdurur." },
            ],
        },
        "basic.time": {
            about: { en: "The time of this moment: `basic.time.hour`, `basic.time.minute`, `basic.time.second`.", tr: "Şu anın saati: `basic.time.hour`, `basic.time.minute`, `basic.time.second`." },
            example: ["Label({", "    left: 40,", "    top: 40,", "    text: basic.time.hour + \":\" + basic.time.minute,", "    fontSize: 60,", "});"],
            points: [
                { en: "The hour goes from 0 to 23, the minute and the second from 0 to 59.", tr: "Saat 0'dan 23'e, dakika ve saniye 0'dan 59'a gider." },
            ],
        },
        length: {
            about: { en: "How many items a list has, or how many letters a text.", tr: "Listede kaç öğe, yazıda kaç harf olduğu." },
            example: ["const colors = [\"tomato\", \"gold\", \"skyblue\"];", "for (let i = 0; i < colors.length; i++) {", "    Box({ left: 40 + i * 90, top: 40, width: 80, height: 80, color: colors[i] });", "}"],
            points: [
                { en: "A list stands between `[` and `]`, its items have a comma between them.", tr: "Liste `[` ile `]` arasında durur, öğelerinin arasında virgül olur." },
                { en: "`colors[0]` is the first item: a list counts from 0.", tr: "`colors[0]` ilk öğedir: liste 0'dan sayar." },
                { en: "`\"Hello\".length` is 5, and `\"Hello\"[0]` is \"H\".", tr: "`\"Merhaba\".length` 7'dir, `\"Merhaba\"[0]` ise \"M\"." },
            ],
        },
        push: {
            words: ["pop", "unshift", "join"],
            about: { en: "Puts one more item at the end of a list.", tr: "Listenin sonuna bir öğe ekler." },
            example: ["const names = [\"Ada\"];", "names.push(\"Can\");", "names.push(\"Elif\");", "Label({ left: 40, top: 40, text: names.join(\", \"), fontSize: 30 });"],
            points: [
                { en: "`names.pop()` takes the last item out and gives it to you.", tr: "`names.pop()` son öğeyi çıkarır ve sana verir." },
                { en: "`names.unshift(\"Ada\")` puts an item in at the beginning.", tr: "`names.unshift(\"Ada\")` öğeyi en başa koyar." },
                { en: "`names.join(\", \")` makes one text of the whole list.", tr: "`names.join(\", \")` bütün listeyi tek bir yazı yapar." },
            ],
        },
        includes: {
            words: ["startsWith", "toLowerCase", "toLocaleLowerCase"],
            about: { en: "Asks if a text has another text in it. The answer is `true` or `false`.", tr: "Bir yazının içinde başka bir yazı var mı diye sorar. Cevap `true` ya da `false` olur." },
            example: ["const word = \"Watermelon\";", "if (word.includes(\"melon\")) {", "    Label({ left: 40, top: 40, text: \"There is a melon in it\", fontSize: 30 });", "}"],
            points: [
                { en: "A large and a small letter are not the same. `word.toLowerCase()` gives the text in small letters.", tr: "Büyük harf ile küçük harf aynı değildir. `word.toLowerCase()` yazıyı küçük harflerle verir." },
                { en: "For a Turkish text: `word.toLocaleLowerCase(\"tr\")`. It knows that the small letter of İ is i, and that of I is ı.", tr: "Türkçe bir yazıda: `word.toLocaleLowerCase(\"tr\")`. İ harfinin küçüğünün i, I harfinin küçüğünün ı olduğunu bilir." },
                { en: "`word.startsWith(\"Wa\")` asks how it begins.", tr: "`word.startsWith(\"Wa\")` nasıl başladığını sorar." },
            ],
        },
        true: {
            words: ["false"],
            about: { en: "Yes, in code. `false` is no.", tr: "Kodda evet demektir. `false` ise hayır." },
            example: ["let isLarge = false;", "const btnSize = Button({ left: 40, top: 40, text: \"Size\" });", "btnSize.on(\"click\", function () {", "    isLarge = !isLarge;", "    btnSize.width = isLarge ? 300 : 130;", "});"],
            points: [
                { en: "`!` turns it around: `!true` is `false`.", tr: "`!` tersine çevirir: `!true`, `false` olur." },
                { en: "They are written with no quotes.", tr: "Tırnaksız yazılırlar." },
            ],
        },
        return: {
            about: { en: "Leaves the function at once. The lines after it are not done.", tr: "Fonksiyondan hemen çıkar. Sonraki satırlar yapılmaz." },
            example: ["const paint = function (color) {", "    if (color === \"\") return;", "    page.color = color;", "};", "paint(\"skyblue\");", "paint(\"\");"],
            points: [
                { en: "It can bring a value too: `return a + b;`", tr: "Bir değer de getirebilir: `return a + b;`" },
            ],
        },
        "Math.abs": {
            about: { en: "How far a number is from 0: `Math.abs(-30)` is `30`.", tr: "Bir sayının 0'a uzaklığı: `Math.abs(-30)`, `30` olur." },
            example: ["const first = 120;", "const second = 300;", "Label({ left: 40, top: 40, text: Math.abs(first - second) + \" px apart\", fontSize: 40 });"],
            points: [
                { en: "So it does not matter which of the two is larger.", tr: "Böylece ikisinden hangisinin büyük olduğu önemli değildir." },
            ],
        },
        "Math.floor": {
            about: { en: "Drops the part after the point: `Math.floor(1.8)` is `1`.", tr: "Noktadan sonrasını atar: `Math.floor(1.8)`, `1` olur." },
            example: ["const seconds = 200;", "const minutes = Math.floor(seconds / 60);", "Label({ left: 40, top: 40, text: minutes + \" min\", fontSize: 40 });"],
            points: [
                { en: "`Math.round(1.8)` is `2`: the nearest whole number.", tr: "`Math.round(1.8)`, `2` olur: en yakın tam sayı." },
                { en: "`%` gives what is left: `200 % 60` is `20`.", tr: "`%` kalanı verir: `200 % 60`, `20` olur." },
            ],
        },
        "basic.twoDigitFormat": {
            about: { en: "Writes a number with two digits: 5 is `\"05\"`.", tr: "Sayıyı iki basamakla yazar: 5, `\"05\"` olur." },
            example: ["Label({ left: 40, top: 40, text: \"1:\" + basic.twoDigitFormat(5), fontSize: 60 });"],
            points: [
                { en: "12 stays 12.", tr: "12 yine 12 kalır." },
            ],
        },
    };

    // The list of the words: GROUPS says which stand together
    const GROUPS = [
        { name: { en: "What stands on the page", tr: "Sayfada duranlar" }, keys: ["page", "Box", "Label", "Button", "Input", "Icon"] },
        { name: { en: "How they look", tr: "Nasıl göründükleri" }, keys: ["left", "top", "width", "height", "color", "text", "textColor", "fontSize", "title", "rotate", "visible", "load"] },
        { name: { en: "The words of the code", tr: "Kodun kelimeleri" }, keys: ["start", "function", "let", "const", "if", "for", "loop", "return", "true", "length", "push", "includes", "on", "event.key"] },
        { name: { en: "Ready helpers", tr: "Hazır yardımcılar" }, keys: ["random", "basic.num", "basic.time", "basic.twoDigitFormat", "Math.floor", "Math.abs"] },
    ];

    // Every word of a code that opens a page -> the key of the page. "basic.num" is known by its last word.
    const keyOfWord = new Map(Object.entries(ENTRIES).flatMap(([key, { words = [] }]) => [key.split(".").pop(), ...words].map(word => [word, key])));

    // The page of the first word of a code that has one, or ""
    const keyIn = code => CodeTokens.of(code).map(({ text }) => keyOfWord.get(text)).find(Boolean) || "";

    const keys = () => Object.keys(ENTRIES);
    const groups = () => GROUPS;
    const get = key => Object.hasOwn(ENTRIES, key) ? ENTRIES[key] : null;
    // As a page of its own
    const pageOf = key => ENTRIES[key].isPage ? ENTRIES[key].example.join("\n") + "\n" : "const start = function () {\n\n" + ENTRIES[key].example.map(line => "    " + line).join("\n") + "\n\n};\n";

    return { keyIn, keys, groups, get, pageOf };

})();
