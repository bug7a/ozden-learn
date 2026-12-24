<!-- Bismillah
Ozden Learn · plan
Started Date: December 2026
Webpage: https://bug7a.github.io/
Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
Licensed under the Apache License, Version 2.0
SPDX-License-Identifier: Apache-2.0
-->

# Ozden Learn

24 Aralık 2026 · Buğra Özden · Apache 2.0

**Durum: on projenin onu da baştan sona yapılabiliyor (55 adım, Türkçe ve İngilizce).** Buğra taslağı 2026-12-24'te onayladı.
Windows'ta (WebView2) denendi, macOS penceresinde (WKWebView) henüz denenmedi: en son, Buğra'nın onayıyla. Yayınlanmadı; GitHub'daki deposu
özel (`bug7a/ozden-learn`), yalnız yedek için.
Taslak: js-components deposunda [ozden-learn.htm](../../_designs/ozden-learn.htm), 13 durum, `minimal` ve `minimalDark`,
Türkçe ve İngilizce (`?lang=en`, `?state=typing`, `?look=minimal`).

## Ne yapıyoruz

Kod yazmayı hiç bilmeyen birine, küçük projeler yaptırarak basic.js öğreten bir masaüstü uygulaması. Hesap ve internet istemez.
Solda dersin adımları, ortada kod, sağda çalışan sayfa.

Tek fikir: **koddaki sayı, sayfadaki bir ölçüdür ve ikisi aynı renktedir.** `left` mavi, `top` mor, ölçüler macenta.
Fare bir nesnenin üstüne gelince onun sayıları sayfada ölçü olarak görünür. Yeşil, kehribar ve kırmızı yalnız kontrol sonuçlarınındır.

## Aşamalar

| Aşama | İçinde | Durum |
|---|---|---|
| 1. Taslak | Pencerenin 13 durumu | Buğra onayladı (2026-12-24) |
| 2. Bir ders | Zar: 7 adım, iki dil, kontroller, ipuçları, çözümler | Hazır, `node checks/lesson-check.js` geçiyor |
| 3. Pencere | Tauri 2, OzdenUI bileşenleri, kod editörü, kayıt | Çalışıyor (0.1.0-dev); macOS penceresinde denenecek |
| 4. On proje | Taslağın “Projeler” ekranındaki liste | 10 / 10 hazır, winpc'de kontrolleri geçiyor |
| 5. Yayın | Açık depo, site, kurulum dosyaları, THIRD-PARTY-NOTICES (Ozden Files'taki `make-notices.py`) | Buğra söyleyince |

## Kararlar (2026-12-24)

- **Kontrol, kodun yazısına değil çalışan sayfaya bakar.** Değişkenin adı başka olabilir, yer hesapla bulunabilir: sayfa doğruysa adım geçer.
- **Kontrol gördüğünü söyler:** “Aralarında 50 px var · şu an 0 px”.
- **Bitmeyen döngü kodun içinden durdurulur** (`ui/loop-guard.js`): her `while` ve `for` sorusuna bir sayaç eklenir, satır numaraları
  değişmez. Bir saniyeyi geçen kod durur ve o andaki değerler gösterilir. Tarayıcı motorunun bir özelliğine dayanmaz.
- **Öğrencinin kodu ayrı bir çerçevede çalışır:** `sandbox="allow-scripts"`, başka izin yok. Uygulamanın verisine ve Tauri'ye ulaşamaz.
- **Kütüphane çerçeveye yazı olarak konur** (`ui/learner-page.js`). Adresle yüklenince çerçevenin kökeni olmadığı için hata yalnız
  “Script error.” oluyor, satırı gelmiyordu. Hata basic.js'in içinde çıksa da öğrencinin onu çağıran satırı gösterilir.
- **5. adım sayıları düğmenin üstüne yazar**, çünkü `println` yalnız konsola yazar ve öğrenci konsolu görmez.
- Lisans Apache-2.0: diğer Ozden uygulamalarıyla aynı alındı, Buğra ayrıca söylemedi.

### Pencere yapılırken alınanlar (2026-12-24)

- **Kontrol gizli bir kopyaya bakar** (`ui/runner.js`): düğmeye 120 kez basılan sayfa öğrencinin gördüğü sayfa değildir.
- **Yeni sayfa hazır olunca eskisinin yerine geçer.** Yazarken hiçbir şey yanıp sönmez; hatada sayfa son çalışan hâlinde kalır.
- **Hata son harften 1,4 saniye sonra gösterilir.** Yarım yazılmış kelime hata sayılmaz. Doğru kod 0,35 saniyede çalışır.
- **Öğrencinin kodu ile dersin satırları birleştirilir** (`ui/code-merge.js`): sonraki adımın “buraya yaz” satırı, öğrencinin değiştirdiği
  kodda da yerini bulur. Aynı satırı ikisi de değiştirmişse açılışta öğrencininki, çözümde dersinki kalır.
- **Sayının sayfadaki nesnesi satır numarasından bulunur:** nesneyi yapan satır, hata yığınından okunur (`ui/page-side.js`).
- **“Bunu mu demek istedin” ilk sürümde var** (`ui/mistakes.js`): `pge` yazana `page` önerilir.
- **Biten proje tek bir `.htm` dosyası olur** (`ui/page-file.js`): kütüphane, yazı tipi ve resimler içinde, yaklaşık 320 KB.
- **Sayfanın ağa çıkışı kapalı** (`src-tauri/src/page.rs`): `connect-src 'none'`. Pencere kontrolündeki bir adım, öğrenci kodunun
  kayda, pencereye, Tauri komutlarına, dosyaya ve ağa ulaşamadığını dener.
- **Yazarken de en geç yarım saniyede bir kaydedilir.** İlk hâli son değişiklikten sonra bekliyordu; durmadan yazanda hiç kaydetmiyordu.
- **Okunamayan kayıt silinmez:** bozuksa adı değiştirilip kenara konur, okunamıyorsa üstüne yazılmaz ve “Kaydedilemedi” yazar.
- **Sonraki adım ancak sayfa şu an doğruysa açılır.** Bir kez geçip sonra bozulan adımdan ileri gidilmez.
- En küçük pencere 1000 × 560: ders bölümü 292'den 256 px'e, sonuç bölümü 340 px'e iner.

### On ders yapılırken alınanlar (2026-12-24)

- **Sıra kolaydan zora:** Merhaba dünya, Çarpım tablosu, Hesap makinesi, Zar, XOX, Sayaç, Duvar saati, Kronometre, Matematik oyunu, Renk
  sözlüğü (`ui/lessons/projects.js`). Her ders tek başına da başlanabilir: yeni kelime ilk geçtiği yerde yeniden anlatılır.
- **Biten proje sıradaki bitmemiş projeyi açar;** hepsi bitince listeye döner.
- **Öğrencinin verdiği adlar korunur** (`ownNames`, `ui/code-merge.js`): `txtNumber` yerine `txtSayi` yazana sonraki adımın satırları da
  `txtSayi` ile gelir. Eskiden dersin adıyla geliyor ve kod bozuluyordu.
- **Kontrollerin kendi saati var** (`takeClock`, `ui/page-side.js`): sayaç, saat ve kronometre dersleri 65 saniyeyi beklemeden denenir. Yalnız
  gizli kopyada; öğrencinin gördüğü sayfa gerçek saatle çalışır.
- **Kontrol, işi yapılmadan yeşil olmaz.** “Zarlar ayrı atılıyor” gibi sözler, hiçbir şey atılmadan geçiyordu. Önceki adımdan kalan doğru
  bir şey (“12 + 3, 15 ediyor”) yeşil başlar: bozulursa görülsün diye. Liste: `node tools/winpc-web.js lesson --green`.
- **Yazı boyu ayarı:** pencereye göre (1440 px'ten büyük, 1900 px'ten daha büyük), normal, büyük, daha büyük; Cmd/Ctrl ile `+`, `-`, `0`.
  Kodun geri alma geçmişi bozulmaz. Kitin CodeEditor bileşenine bunun için `setTextSize()` eklendi.
- **Handbook 33 kelime, dört grup:** derslerde geçen her kelime var, her örnek kontrolde çalıştırılır.
- **Resimler elle çizilmiş SVG** (XOX kareleri, saat, kronometre, güneş, ay); zarlar OzdenUI'nin örneğinden.

### Taslaktan ayrılanlar

- Hata notu altındaki satırları aşağı itmez, üstlerini örter (editörün satırları arasına boşluk açılamıyor). İmleç örtülen satıra gelince
  not üste geçer.
- Çözümün iki düğmesi satırın yanında değil, kod bölümünün altındaki şeritte.
- Yazarken klavye “Sonraki adım” düğmesine atlamaz; Cmd/Ctrl + Enter ileri götürür.
- “38 proje daha” satırı yok, çünkü o projelerin dersi yok.
- Ayarlar menüsünde dört yazı boyu satırı daha var; taslakta yalnız dil ve tema vardı.

## Açık sorular

- Pencere macOS'ta denensin mi? (`cd src-tauri && cargo run --features window-check`, sonra paket)
- On projeden sonra ne gelsin: yeni dersler mi, dersi olmayan boş bir “Kendi projem” sayfası mı?

## Kontrol

Şimdilik hepsi winpc'de (Buğra, 2026-12-24); Mac'te yalnız yazım ve derleme bakışı.

`node tools/winpc-web.js` (yaklaşık 20 saniye) ders kontrolünü üç parçada, pencere kontrolünü iki boyda (1140 × 642, 1000 × 560) yan yana
koşar. Ders kontrolü her adımı gerçek çerçevede çalıştırır: açılış kodu geçmemeli, çözümü iki dilde geçmeli, sık yapılan 117 hata
yakalanmalı, doğru olan 41 başka yazım geçmeli, kendi adlarını veren ya da farklı yazan 32 öğrenci sona varmalı, Handbook örnekleri çalışmalı
(`checks/lessons/<ders>.js`). Pencere kontrolü baştan sona gezer: `checks/window-steps.js`.

`node tools/winpc-web.js rings` dört ekranda klavye odağına bakar. `tools/winpc-check.sh` Rust testlerini, Clippy'yi ve uygulamanın kendi
WebView2 penceresini dener. Başka parçalar: `tools/winpc-web.js` başlığı.

- 2026-12-24: ders kontrolü 777 durum, pencere kontrolü 20 adım (iki boyda), WebView2 penceresinde 21 adım, odak kontrolü dört ekran: hepsi
  geçti. macOS penceresi (WKWebView) derlendi, denenmedi.
