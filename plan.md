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

**Durum: taslak onay bekliyor. Uygulama penceresi yok.** İlk ders (zar) ve onu denetleyen kontrol hazır.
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
| 1. Taslak | Pencerenin 13 durumu | Çizildi, Buğra'nın onayını bekliyor |
| 2. Bir ders | Zar: 7 adım, iki dil, kontroller, ipuçları, çözümler | Hazır, `node checks/lesson-check.js` geçiyor |
| 3. Pencere | Tauri 2, OzdenUI bileşenleri, kod editörü, kayıt | Başlamadı: taslağın onayından sonra |
| 4. On proje | Taslağın “Projeler” ekranındaki liste | Başlamadı |
| 5. Yayın | Depo, site, kurulum dosyaları | Buğra söyleyince |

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

## Pencere yapılırken çözülecekler

- **Düğmeye basan kontroller:** düğmeye 120 kez basılıyor. Bu, gizli bir ikinci kopyada olmalı; öğrencinin gördüğü sayfa kendi kendine oynamasın.
- **Sayı ile ölçü bağı:** sayfadaki nesnenin hangi satırda yapıldığı bilinmeli (basic.js Designer'daki gibi).
- **İnternet:** `sandbox` ağa çıkışı kapatmaz. Çerçeveye `connect-src 'none'` diyen bir CSP gerekir.
- **Yazı tipi:** kökeni olmayan çerçeve Open Sans'ı ancak CORS başlığıyla yükler; uygulama dosyaları bu başlıkla vermeli.
- **Uzun süren kod:** durdurma yalnız döngüleri görür. Kendini sonsuz çağıran fonksiyonu motor kendisi durdurur ve hata olarak gelir.

## Açık sorular

- Öğrenci kodu kendine göre değiştirdiyse sonraki adımın “buraya yaz” satırı nereye konacak?
- Yanlış yazılan ada “bunu mu demek istedin” önerisi ilk sürümde olsun mu?
- Küçük pencerede ve büyük yazıda üç bölge nasıl daralacak?
- Biten proje tek bir `.htm` dosyası olarak kaydedilsin mi?

## Kontrol

`node checks/lesson-check.js` her adımı gerçek çerçevede, ekransız Chrome'da çalıştırır: adımın açılış kodu geçmemeli, çözümü iki dilde
geçmeli, sık yapılan 13 hata yakalanmalı, doğru olan 4 başka yazım geçmeli, 8 hatalı ya da bitmeyen kod satırıyla bildirilmeli.

- 2026-12-24: 53 durum, hepsi geçti. WKWebView (macOS) ve WebView2 (Windows) içinde denenmedi, çünkü pencere henüz yok.
