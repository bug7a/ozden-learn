// Bismillah
// texts.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// The texts of the window. The English text is the key; the ones of the lessons are in their own files as { en, tr }.
const TURKISH = {
    "Window": "Pencere", "Close window": "Pencereyi kapat", "Minimize window": "Pencereyi küçült", "Maximize window": "Pencereyi büyüt", "Restore window": "Eski boyuna dön",
    "Projects": "Projeler", "Settings": "Ayarlar", "Handbook": "Handbook", "Handbook (F1)": "Handbook (F1)", "Close": "Kapat",
    "As the system": "Sistem gibi", "Light": "Açık", "Dark": "Koyu",
    "Text as the window": "Yazı: pencereye göre", "Normal text": "Yazı: normal", "Large text": "Yazı: büyük", "Larger text": "Yazı: daha büyük",
    "Soon": "Yakında", "Start": "Başla", "Start again": "Baştan başla", "Open the project": "Projeyi aç",
    "Go on: {step}": "Devam et: {step}", "Your code of this project is deleted. Click again.": "Bu projedeki kodun silinir. Bir daha tıkla.",
    "Write your first line of code.": "İlk kod satırını yaz.", "Change the color in the line and look at the page.": "Satırdaki rengi değiştir. Sağdaki sayfa onunla değişir.",
    "Start with the first project": "İlk projeye başla", "No account, no internet": "Hesap ve internet gerekmez",
    "Code": "Kod", "Saved": "Kaydedildi", "Not saved": "Kaydedilemedi", "Undo": "Geri al", "The solution": "Çözüm",
    "I will write it": "Kendim yazacağım", "Put it into my code": "Koduma ekle", "Esc: back to {value}": "Esc: {value} değerine dön",
    "Find": "Bul", "Replace with": "Yerine yaz", "Match case": "Büyük küçük harf ayrımı", "Whole word": "Tam kelime", "Previous": "Önceki", "Next": "Sonraki", "Replace": "Değiştir",
    "Replace all": "Hepsini değiştir", "No results": "Bulunamadı", "{count} replaced": "{count} tane değişti",
    "Result": "Sonuç", "Run again": "Yeniden çalıştır", "Show it large": "Büyük göster", "The page of your code": "Kodunun sayfası", "As it last ran": "Son çalışan hâli",
    "Hint": "İpucu", "Hint {number}": "İpucu {number}", "Show the solution": "Çözümü göster", "Next step": "Sonraki adım", "now {value}": "şu an {value}", "Go to the line": "Satıra git",
    "Make it your own": "Kendin geliştir", "The page works. Now change it as you like:": "Sayfa çalışıyor. Şimdi istediğin gibi değiştir:",
    "{project} is ready": "{project} bitti", "You wrote {count} lines. Save them as one file: it opens in every browser, on every computer.": "{count} satır yazdın. Tek dosya olarak kaydet: her bilgisayarda, her tarayıcıda açılır.",
    "Save as a file": "Dosya olarak kaydet", "Next: {project}": "Sıradaki: {project}", "Saved: `{name}`": "Kaydedildi: `{name}`", "The file could not be saved: {reason}": "Dosya kaydedilemedi: {reason}",
    "The example of {word}": "{word} örneği", "Your own code waits as it is.": "Kendi kodun olduğu gibi bekliyor.", "Back to my page": "Kendi sayfama dön",
    "Back to the lesson": "Derse dön", "All words": "Bütün kelimeler", "Try the example": "Örneği dene", "Good to know": "Bilmekte yarar var",
    "The words of the lessons. A word in the code opens too: put the cursor on it and press F1.": "Derslerdeki kelimeler. Koddaki bir kelime de açılır: imleci üstüne koy ve F1'e bas.",
    "The code stopped": "Kod durdu", "The code stopped at line {line}": "Kod {line}. satırda durdu", "The code was stopped at line {line}": "Kod {line}. satırda durduruldu",
    "The app could not look at the page": "Uygulama sayfaya bakamadı",
    "The lines before it ran, the ones after it did not. Mend it and the code runs again by itself.": "Önceki satırlar çalıştı, sonrakiler çalışmadı. Düzeltince kod kendiliğinden yeniden çalışır.",
    "A loop goes on while its question is true. Something in it must change the answer.": "Döngü, sorusu doğru oldukça sürer. İçinde bu cevabı değiştiren bir şey olmalı.",
    "This loop did not end, so it was stopped.": "Bu döngü bitmiyordu, durduruldu.", "{name} is still {value}: something in the loop must change it": "{name} hâlâ {value}: döngünün içinde değişmesi gerekir",
    "There is nothing with the name `{name}`. Is it `{meant}`?": "`{name}` adında bir şey yok. `{meant}` olabilir mi?",
    "There is nothing with the name `{name}`. A text needs quotes, a name of your own needs `let`.": "`{name}` adında bir şey yok. Yazılar tırnak ister, kendi verdiğin ad `let` ister.",
    "`{name}` is nothing that can be called with ( ). Is it written right?": "`{name}` ( ) ile çağrılabilen bir şey değil. Doğru yazıldı mı?",
    "The name `{name}` is given twice. One `let` or `const` is enough.": "`{name}` adı iki kez verilmiş. Bir `let` ya da `const` yeter.",
    "Something in this line is not there yet when it is used.": "Bu satırda kullanılan bir şey henüz yok.",
    "A `const` keeps its first value. A name that changes needs `let`.": "`const` ilk değerini korur. Değişecek ad `let` ister.",
    "The code can not go on at this line.": "Kod bu satırdan öteye gidemiyor.",
    "The `{sign}` opened at line {line} is not closed.": "{line}. satırda açılan `{sign}` kapanmamış.",
    "The line can not be read. A comma, a quote or a bracket may be missing here or one line above.": "Satır okunamıyor. Burada ya da bir üst satırda virgül, tırnak ya da parantez eksik olabilir.",
};

const isTurkish = () => Progress.get("language") === "tr";

// tx("Go on: {step}", { step: "The button" })
function tx(english, values = {}) {
    const text = isTurkish() ? TURKISH[english] ?? english : english;
    return text.replace(/\{(\w+)\}/g, (whole, name) => name in values ? String(values[name]) : whole);
}

// A text of a lesson: { en, tr }
const textOf = text => isTurkish() ? text.tr : text.en;
// The words a lesson writes into its code
const inLanguage = (english, turkish) => isTurkish() ? turkish : english;
