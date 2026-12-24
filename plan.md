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

**Durum: uygulama penceresi çalışıyor, zar dersi baştan sona yapılabiliyor.** Buğra taslağı 2026-12-24'te onayladı.
Windows'ta (WebView2) denendi, macOS penceresinde (WKWebView) henüz denenmedi. Yayınlanmadı, GitHub'da deposu yok.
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
| 4. On proje | Taslağın “Projeler” ekranındaki liste | 1 / 10: yalnız Zar, ötekiler listede “Yakında” |
| 5. Yayın | Depo, site, kurulum dosyaları, THIRD-PARTY-NOTICES (Ozden Files'taki `make-notices.py`) | Buğra söyleyince |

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

### Taslaktan ayrılanlar

- Hata notu altındaki satırları aşağı itmez, üstlerini örter (editörün satırları arasına boşluk açılamıyor). İmleç örtülen satıra gelince
  not üste geçer.
- Çözümün iki düğmesi satırın yanında değil, kod bölümünün altındaki şeritte.
- Yazarken klavye “Sonraki adım” düğmesine atlamaz; Cmd/Ctrl + Enter ileri götürür.
- “38 proje daha” satırı yok, çünkü listelenen on projeden yalnız biri hazır.

## Açık sorular

- Yazı boyu ayarı olsun mu? Kod 12 px; büyük ekranda yeni başlayana küçük gelebilir.
- Sonraki ders hangisi olsun?

## Kontrol

`node checks/lesson-check.js` her adımı gerçek çerçevede, ekransız Chrome'da çalıştırır: adımın açılış kodu geçmemeli, çözümü iki dilde
geçmeli, sık yapılan 13 hata yakalanmalı, doğru olan 4 başka yazım geçmeli, 8 hatalı ya da bitmeyen kod satırıyla bildirilmeli.

`node checks/window-check.js` pencereyi Chrome'da baştan sona gezer: ilk satır, yazma, hata, bitmeyen döngü, ipucu, çözüm, sayı sürükleme,
Handbook, büyük görünüm, bitirme, dosya, tema ve dil, projeler (`--size 1000x560`, `--pictures <klasör>`). Aynı adımlar
(`checks/window-steps.js`) uygulamanın kendi penceresinde de koşar: Windows'ta `tools/winpc-check.sh`.

- 2026-12-24: ders kontrolü 123 durum, hepsi geçti. Pencere kontrolü Chrome'da 17 adım (1140 × 642 ve 1000 × 560), winpc'de WebView2
  penceresinde 18 adım, hepsi geçti. macOS penceresi (WKWebView) derlendi, denenmedi.
