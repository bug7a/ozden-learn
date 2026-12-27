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
    "Projects": "Projeler", "Lessons": "Dersler", "My projects": "Kendi projelerim", "New project": "Yeni proje", "My project": "Projem", "My page": "Sayfam",
    "Your own projects will stand here.": "Kendi projelerin burada duracak.", "{count} lines": "{count} satır", "Today": "Bugün", "Yesterday": "Dün",
    "Open": "Aç", "Make a copy": "Kopyasını çıkar", "Copy of {project}": "{project} kopyası", "Delete": "Sil", "The project is deleted. Click again.": "Proje silinir. Bir daha tıkla.",
    "The code stops here. Open it to mend it.": "Bu kod çalışmıyor. Düzeltmek için projeyi aç.",
    "Its name": "Adı", "Change the name": "Adını değiştir", "What does it start with?": "Neyle başlasın?", "Empty page": "Boş sayfa",
    "A copy of a project you finished: the project itself does not change.": "Bitirdiğin bir projeyi seçersen kopyası gelir, kendisi değişmez.",
    "Pieces": "Parçalar", "What comes next": "Sıradaki parça", "Back to the pieces": "Parçalara dön", "Your code has it already. One is enough.": "Kodunda zaten var. Bir tane yeter.",
    "Write its name: it changes in both places": "Adını yaz: iki yerde birden değişir", "Write its name: it changes everywhere": "Adını yaz: her yerde birden değişir", "Enter: done": "Enter: tamam",
    "Ready to use": "Hazır resimler", "Yours": "Senin resimlerin", "Add yours": "Resim ekle", "This file can not be opened as a picture": "Bu dosya resim olarak açılamıyor",
    "The picture could not be added: {reason}": "Resim eklenemedi: {reason}", "The picture is deleted. Click again.": "Resim silinir. Bir daha tıkla.",
    "The picture could not be deleted: {reason}": "Resim silinemedi: {reason}",
    "The file is not there any more": "Dosya artık orada değil",
    "A project shows this picture. Click again.": "Bir proje bu resmi gösteriyor. Silmek için bir daha tıkla.",
    "On the page": "Sayfadaki nesneler", "page {width} × {height}": "sayfa {width} × {height}", "no picture": "resim yok",
    "Nothing yet. Take a piece from the left, or write your own code.": "Henüz bir şey yok. Soldan bir parça al ya da kodunu kendin yaz.",
    "Show in the folder": "Klasörde göster", "is saved: it opens in every browser": "kaydedildi, her tarayıcıda açılır",
    "All the projects are finished": "Bütün projeler bitti", "My own project": "Kendi projeme başla",
    "Now make one of your own. Start with an empty page, or with a copy of a project you finished.": "Şimdi kendi projeni yap. Boş bir sayfayla ya da bitirdiğin bir projenin kopyasıyla başla.",
    "Settings": "Ayarlar", "Handbook": "Handbook", "Handbook (F1)": "Handbook (F1)", "Close": "Kapat",
    "As the system": "Sistem gibi", "Light": "Açık", "Dark": "Koyu",
    "Text as the window": "Yazı: pencereye göre", "Normal text": "Yazı: normal", "Large text": "Yazı: büyük", "Larger text": "Yazı: daha büyük",
    "Start": "Başla", "Start again": "Baştan başla", "Open the project": "Projeyi aç",
    "Go on: {step}": "Devam et: {step}", "Your code of this project is deleted. Click again.": "Bu projedeki kodun silinir. Bir daha tıkla.",
    "Write your first line of code.": "İlk kod satırını yaz.", "Change the color in the line and look at the page.": "Satırdaki rengi değiştir. Sağdaki sayfa onunla değişir.",
    "Start with the first project": "İlk projeye başla", "No account, no internet": "Hesap ve internet gerekmez",
    "No account. Your code stays in this browser.": "Hesap gerekmez. Kodun bu tarayıcıda kalır.", "The website of Ozden Learn": "Ozden Learn'ün sitesi",
    "Save all my work as a file": "Bütün çalışmalarımı dosyaya kaydet", "Add work from a file": "Dosyadaki çalışmaları ekle", "Your work is in the file {name}, but these pictures could not be read: {names}": "Çalışmaların {name} dosyasında ama şu resimler okunamadı: {names}",
    "Your work is in the file {name}": "Çalışmaların {name} dosyasında",
    "The work of the file is here now": "Dosyadaki çalışmalar eklendi",
    "The work of the file is here now, but these pictures could not be added: {names}": "Dosyadaki çalışmalar eklendi ama şu resimler eklenemedi: {names}",
    "The work of the file is open, but it could not be saved: it is gone when the window closes. Do not delete the file.": "Dosyadaki çalışmalar açıldı ama kaydedilemedi: pencere kapanınca gider. Dosyayı silme.",
    "The file could not be added: {reason}": "Dosya eklenemedi: {reason}",
    "About Ozden Learn": "Ozden Learn hakkında", "Version {version}": "Sürüm {version}", "Version {version}, in the browser": "Sürüm {version}, tarayıcıda",
    "Learn to write code by making small projects.": "Küçük projeler yaparak kod yazmayı öğretir.",
    "Made by": "Yapan", "Made with": "Yardımcı", "Claude Code, the AI of Anthropic": "Claude Code, Anthropic'in yapay zekâsı",
    "Website": "Web sitesi", "New versions are here": "Yeni sürümler burada", "Desktop app": "Masaüstü", "The same lessons, with no internet": "Aynı dersler, internet olmadan",
    "Source code": "Kaynak kodu", "On GitHub, open to everybody": "GitHub'da, herkese açık", "What you write in the lessons": "Derslerde yazdığın kodun kütüphanesi",
    "The parts of this window": "Bu pencerenin parçaları", "Licenses": "Lisanslar", "Apache 2.0, and the parts inside": "Apache 2.0 ve içindeki parçalar", "Back": "Geri",
    "No account, and nothing is sent.": "Hesap yok, hiçbir şey gönderilmez.", "What you write stays on this computer.": "Yazdıkların bu bilgisayarda kalır.",
    "No account. What you write stays in this browser.": "Hesap yok. Yazdıkların bu tarayıcıda kalır.",
    "For a copy of it: Settings, “Save all my work as a file”.": "Yedek için: Ayarlar, “Bütün çalışmalarımı dosyaya kaydet”.", "The page could not be opened: {reason}": "Sayfa açılamadı: {reason}",
    "The picture is too large": "Resim çok büyük", "This is not a file of Ozden Learn": "Bu bir Ozden Learn dosyası değil", "A newer Ozden Learn has made this file": "Bu dosyayı daha yeni bir Ozden Learn yapmış",
    "Your work could not be read": "Çalışmaların okunamadı", "It is still there. Another program may be holding its file: wait a little and read it again.": "Çalışmaların yerinde duruyor. Dosyasını başka bir program tutuyor olabilir: biraz bekle, yeniden oku.",
    "Read it again": "Yeniden oku", "all of them": "hepsi",
    "Ozden Learn goes on in another tab": "Ozden Learn başka bir sekmede sürüyor", "What you wrote last is there. You can go on here too.": "En son yazdıkların orada. İstersen burada da devam edebilirsin.", "Go on here": "Burada devam et",
    "Code": "Kod", "Saved": "Kaydedildi", "Not saved": "Kaydedilemedi", "Undo": "Geri al", "The solution": "Çözüm",
    "This is the whole code of the lesson: with yours it did not work. Undo brings yours back.": "Bu, dersin bütün kodu: seninkiyle birleşince çalışmadı. Geri al, seninkini geri getirir.",
    "I will write it": "Kendim yazacağım", "Put it into my code": "Koduma ekle", "Esc: back to {value}": "Esc: {value} değerine dön",
    "Find": "Bul", "Replace with": "Yerine yaz", "Match case": "Büyük küçük harf ayrımı", "Whole word": "Tam kelime", "Previous": "Önceki", "Next": "Sonraki", "Replace": "Değiştir",
    "Replace all": "Hepsini değiştir", "No results": "Bulunamadı", "{count} replaced": "{count} tane değişti",
    "Result": "Sonuç", "Run again": "Yeniden çalıştır", "Show it large": "Büyük göster", "The page of your code": "Kodunun sayfası", "As it last ran": "Son çalışan hâli",
    "Hint": "İpucu", "Hint {number}": "İpucu {number}", "Show the solution": "Çözümü göster", "Next step": "Sonraki adım", "now {value}": "şu an {value}", "Go to the line": "Satıra git",
    "Make it your own": "Kendin geliştir", "The page works. Now change it as you like:": "Sayfa çalışıyor. Şimdi istediğin gibi değiştir:",
    "{project} is ready": "{project} bitti", "You wrote {count} lines. Save them as one file: it opens in every browser, on every computer.": "{count} satır yazdın. Tek dosya olarak kaydet: her bilgisayarda, her tarayıcıda açılır.",
    "Save as a file": "Dosya olarak kaydet", "Save": "Kaydet", "Next: {project}": "Sıradaki: {project}", "Saved: `{name}`": "Kaydedildi: `{name}`", "The file could not be saved: {reason}": "Dosya kaydedilemedi: {reason}",
    "The example of {word}": "{word} örneği", "Your own code waits as it is.": "Kendi kodun olduğu gibi bekliyor.", "Back to my page": "Kendi sayfama dön",
    "Back to the lesson": "Derse dön", "All words": "Bütün kelimeler", "Try the example": "Örneği dene", "Good to know": "Bilmekte yarar var",
    "The words of the lessons. A word in the code opens too: put the cursor on it and press F1.": "Derslerdeki kelimeler. Koddaki bir kelime de açılır: imleci üstüne koy ve F1'e bas.",
    "The code stopped": "Kod durdu", "The code stopped at line {line}": "Kod {line}. satırda durdu", "The code was stopped at line {line}": "Kod {line}. satırda durduruldu",
    "The app could not look at the page": "Uygulama sayfaya bakamadı",
    "A file of the app did not come. Look at your internet connection, then run it again.": "Uygulamanın bir dosyası gelmedi. İnternet bağlantına bak, sonra yeniden çalıştır.",
    "The lines before it ran, the ones after it did not. Mend it and the code runs again by itself.": "Önceki satırlar çalıştı, sonrakiler çalışmadı. Düzeltince kod kendiliğinden yeniden çalışır.",
    "The lines before it ran, the ones after it did not. The page changes only when all of the code has run. Mend it and the code runs again by itself.": "Önceki satırlar çalıştı, sonrakiler çalışmadı. Sayfa ancak kodun hepsi çalışınca değişir. Düzeltince kod kendiliğinden yeniden çalışır.",
    "No line ran: the code is read to its end before it begins. Mend it and it runs again by itself.": "Hiçbir satır çalışmadı: kod, başlamadan önce sonuna kadar okunur. Düzeltince kendiliğinden yeniden çalışır.",
    "This loop goes through a list. When something in it adds to the same list, the loop has no end.": "Bu döngü bir listeyi gezer. İçinde aynı listeye bir şey eklenirse döngünün sonu gelmez.",
    "A loop goes on while its question is true. Something in it must change the answer.": "Döngü, sorusu doğru oldukça sürer. İçinde bu cevabı değiştiren bir şey olmalı.",
    "This loop did not end, so it was stopped.": "Bu döngü bitmiyordu, durduruldu.", "{name} is still {value}: something in the loop must change it": "{name} hâlâ {value}: döngünün içinde değişmesi gerekir",
    "There is nothing with the name `{name}`. Is it `{meant}`?": "`{name}` adında bir şey yok. `{meant}` olabilir mi?",
    "`{name}` changes nothing: there is no such name. Is it `{meant}`?": "`{name}` hiçbir şeyi değiştirmiyor: öyle bir ad yok. `{meant}` olabilir mi?",
    "There is nothing with the name `{name}`. A text needs quotes, a name of your own needs `let`.": "`{name}` adında bir şey yok. Yazılar tırnak ister, kendi verdiğin ad `let` ister.",
    "`{name}` is nothing that can be called with ( ). Is it written right?": "`{name}` ( ) ile çağrılabilen bir şey değil. Doğru yazıldı mı?",
    "`page` is there only when `start` runs. Write this line inside `start`, between its `{` and `}`.": "`page` yalnız `start` çalışırken vardır. Bu satırı `start` içine, `{` ile `}` arasına yaz.",
    "The name `{name}` is given twice. One `let` or `const` is enough.": "`{name}` adı iki kez verilmiş. Bir `let` ya da `const` yeter.",
    "The browser uses the name `{name}` itself. Give yours another name.": "`{name}` adını tarayıcının kendisi kullanıyor. Seninkine başka bir ad ver.",
    "The three parts of a `for` need `;` between them, not a comma.": "`for` içindeki üç bölümün arasına virgül değil `;` gelir.",
    "Something in this line is not there yet when it is used.": "Bu satırda kullanılan bir şey henüz yok.",
    "A `const` keeps its first value. A name that changes needs `let`.": "`const` ilk değerini korur. Değişecek ad `let` ister.",
    "This line calls a function that comes back here again and again, without an end.": "Bu satır bir fonksiyonu çağırıyor, o da durmadan yine buraya dönüyor: bunun sonu yok.",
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

// A name of a file for a name in any language: "Gece ve gündüz" -> "gece-ve-gunduz", "" when nothing of it is left
function plainName(text) {
    const letters = text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/ı/g, "i");
    return letters.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
}

// A text of a lesson: { en, tr }
const textOf = text => isTurkish() ? text.tr : text.en;
// The words a lesson writes into its code
const inLanguage = (english, turkish) => isTurkish() ? turkish : english;
