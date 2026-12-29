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

**Durum: on altı ders baştan sona yapılabiliyor (89 adım, Türkçe ve İngilizce), “Kendi projelerim” de uygulamada.** Buğra iki taslağı
da 2026-12-24'te onayladı. Windows (WebView2) ve macOS (WKWebView) pencerelerinde hepsi kontrolü geçiyor (40 adım).
**Site ve kurulum istemeyen tarayıcı sürümü 2026-12-24'ten beri yayında** (Buğra istedi): https://bug7a.github.io/ozden-learn/ ve onun `app/` adresi.
**Masaüstü sürümü 0.1.0 da 2026-12-24'te yayınlandı** (Buğra istedi), deposu herkese açık: https://github.com/bug7a/ozden-learn. Hata taramasından
sonra 0.1.1, ardından 0.1.2 ve 0.1.3, sitedeki tarayıcı sürümüyle birlikte: 2026-12-25; 0.1.4 ve 0.1.5: 2026-12-26; 0.1.6: 2026-12-27 (hepsini Buğra istedi).
Taslaklar: js-components deposunda [ozden-learn-about.htm](../../_designs/ozden-learn-about.htm) (Hakkında, 6 durum), [ozden-learn-own-project.htm](../../_designs/ozden-learn-own-project.htm)
(kendi projeler) ve [ozden-learn.htm](../../_designs/ozden-learn.htm) (dersler); son ikisi 13'er durum, `minimal` ve `minimalDark`, Türkçe ve İngilizce (`?lang=en`, `?state=typing`, `?look=minimal`).

## Ne yapıyoruz

Kod yazmayı hiç bilmeyen birine, küçük projeler yaptırarak basic.js öğreten bir uygulama: masaüstünde ve tarayıcıda. Hesap istemez,
masaüstü sürümü internet de istemez.
Solda dersin adımları, ortada kod, sağda çalışan sayfa.

Tek fikir: **koddaki sayı, sayfadaki bir ölçüdür ve ikisi aynı renktedir.** `left` mavi, `top` mor, ölçüler macenta.
Fare bir nesnenin üstüne gelince onun sayıları sayfada ölçü olarak görünür. Yeşil, kehribar ve kırmızı yalnız kontrol sonuçlarınındır.

## Aşamalar

| Aşama | İçinde | Durum |
|---|---|---|
| 1. Taslak | Pencerenin 13 durumu | Buğra onayladı (2026-12-24) |
| 2. Bir ders | Zar: 7 adım, iki dil, kontroller, ipuçları, çözümler | Hazır, `node checks/lesson-check.js` geçiyor |
| 3. Pencere | Tauri 2, OzdenUI bileşenleri, kod editörü, kayıt | Çalışıyor (0.1.0), Windows ve macOS pencerelerinde denendi |
| 4. Dersler | Taslağın “Projeler” ekranındaki on ders, ardından altı yeni ders | 16 / 16 hazır, winpc'de kontrolleri geçiyor |
| 5. Kendi projeler | Parçalar, nesne listesi, resimler, proje listesi | Uygulamada, Windows ve macOS pencerelerinde kontrolü geçiyor |
| 6. Tarayıcı sürümü | Siteden tek tıkla, kurulum yapmadan; çalışmaları dosyayla taşıma | Yayında (2026-12-24); Chrome, Firefox ve Safari'de kontrolü geçiyor |
| 7. Yayın | Kurulum dosyaları, lisans listesi, README, gizlilik, site | Yayında (2026-12-24): site, açık depo, 0.1.0 |

## Kararlar (2026-12-24)

- **Kontrol, kodun yazısına değil çalışan sayfaya bakar.** Değişkenin adı başka olabilir, yer hesapla bulunabilir: sayfa doğruysa adım geçer.
- **Kontrol gördüğünü söyler:** “Aralarında 50 px var · şu an 0 px”.
- **Bitmeyen döngü kodun içinden durdurulur** (`ui/loop-guard.js`): her `while` ve `for` sorusuna bir sayaç eklenir, satır numaraları
  değişmez. Bir saniyeyi geçen kod durur ve o andaki değerler gösterilir. Tarayıcı motorunun bir özelliğine dayanmaz.
- **Öğrencinin kodu ayrı bir çerçevede çalışır:** `sandbox="allow-scripts"`, başka izin yok. Uygulamanın verisine ve Tauri'ye ulaşamaz.
- **Çerçevedeki her kod, çerçevenin kendi yaptığı bir blob dosyasıdır** (`ui/learner-page.js`). Uygulamanın adresinden yüklenince Chrome,
  sayfanın içine yazılınca WebKit hatanın satırını gizliyor, yalnız “Script error.” diyordu. Hata basic.js'in içinde çıksa da öğrencinin onu
  çağıran satırı gösterilir.
- **5. adım sayıları düğmenin üstüne yazar**, çünkü `println` yalnız konsola yazar ve öğrenci konsolu görmez.
- Lisans Apache-2.0: diğer Ozden uygulamalarıyla aynı alındı, Buğra ayrıca söylemedi.

### Pencere yapılırken alınanlar (2026-12-24)

- **Kontrol gizli bir kopyaya bakar** (`ui/runner.js`): düğmeye 120 kez basılan sayfa öğrencinin gördüğü sayfa değildir.
- **Yeni sayfa hazır olunca eskisinin yerine geçer.** Yazarken hiçbir şey yanıp sönmez; hatada sayfa son çalışan hâlinde kalır.
- **Hata son harften 1,4 saniye sonra gösterilir.** Yarım yazılmış kelime hata sayılmaz. Doğru kod 0,35 saniyede çalışır.
- **Öğrencinin kodu ile dersin satırları birleştirilir** (`ui/code-merge.js`): sonraki adımın “buraya yaz” satırı, öğrencinin değiştirdiği
  kodda da yerini bulur. Aynı satırı ikisi de değiştirmişse açılışta öğrencininki, çözümde dersinki kalır.
- **Öğrencinin sayfasında dersten fazlası olabilir** (kendi başlığı, bir kutu): kontroller geçmezse ve sayfada çözümdekinden çok nesne varsa,
  fazla olanlar yok sayılıp yeni bir kopyaya bir daha bakılır; en çok kontrolü geçen bakış cevaptır (`ui/step-check.js`, en çok 12 bakış).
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

### macOS penceresi denenince alınanlar (2026-12-24)

İlk denemede kontrol iki yerde durdu; ikisi de yalnız WebKit'te olan şeylerdi ve düzeltildi:

- **Geri alma çalışmıyordu.** WebKit, bir çerçeve kapanınca bütün sayfanın geri alma geçmişini siliyor; her çalıştırma bir çerçeve kapatır.
  Kod bölümü artık kendi geçmişini tutuyor (kitin CodeEditor bileşenine eklenen `ownUndo`). Menüdeki Geri Al / Yinele de ona gidiyor.
- **Hataların satırı gelmiyordu** (yukarıda, blob dosyaları).
- Pencere kontrolüne on dersin bütün çözümleri de eklendi: dersler her pencerenin kendi motorunda da denenir.

### Taslaktan ayrılanlar

- Hata notu altındaki satırları aşağı itmez, üstlerini örter (editörün satırları arasına boşluk açılamıyor). İmleç örtülen satıra gelince
  not üste geçer.
- Çözümün iki düğmesi satırın yanında değil, kod bölümünün altındaki şeritte.
- Yazarken klavye “Sonraki adım” düğmesine atlamaz; Cmd/Ctrl + Enter ileri götürür.
- “38 proje daha” satırı yok, çünkü o projelerin dersi yok.
- Ayarlar menüsünde dört yazı boyu satırı daha var; taslakta yalnız dil ve tema vardı.

### “Kendi projem” taslağında alınanlar (2026-12-24, Buğra onayladı)

- **Kod bölümü ve sayfa aynı kalır.** Solda dersin adımları yerine parçalar, sağda kontroller yerine “Sayfadaki nesneler” durur.
- **Parça, koda eklenen birkaç satırdır.** Görsel bir düzenleyici değil: artı işareti ya da “Koduma ekle” satırları `start` içine yazar, adı bir
  kez yazılır ve iki yerde birden değişir. Parçanın sayfası sıradaki parçayı da gösterir (düğmeden sonra “Basılınca”).
- **Nesne listesi yalnız gösterir, oradan bir şey değiştirilmez:** değişen yer hep koddur. Kodda yazmayan ölçü soluktur. Döngünün
  yaptıkları tek satırdır (`square × 9`).
- **Projeler ekranı iki liste olur:** “Dersler” ve “Kendi projelerim”, başlık çubuğunda. İkisi de baştan açıktır; kilit yok.
- **Yeni proje** boş sayfayla ya da biten bir projenin kopyasıyla başlar. Sayfa hep 600 × 420.
- Resimler: derslerin resimleri hazır, “Resim ekle” kişinin kendi resmini kopyalar (kaydın yanında durur, dosyaya da girer).

### “Kendi projem” sayfası yapılırken alınanlar (2026-12-24)

- **Ders ile kendi proje aynı çalışma yerini kullanır** (`ui/workplace.js`): kod, sayfa, hata ve Handbook bir kez yazıldı.
- **Parçanın adı kitin CodeEditor bileşeninde yazılır** (yeni `startRename()`): iki yerde birden değişir, tek geri almadır.
- **Yeni parça boş yere konur** (`FreePlace`): sayfada bir şeyin üstüne gelmez.
- **Resimler kaydın yanında, `pictures/` klasöründe** (`src-tauri/src/pictures.rs`); bütün projeler paylaşır. 1 MB'tan büyük fotoğraf 1200 px'e
  küçülür. Aynı adlı resim eskisinin üstüne yazılmaz (`kedi-2.png`). Silinirken bir proje onu gösteriyorsa önce söylenir.
- **Sayfa, yazı tipi gelince “çalıştı” sayılır:** yazının boyu listeye önce yanlış geliyordu.
- **“Klasörde göster” yalnız son kaydedilen dosyayı açar:** pencere Rust'a yol vermez.

Taslaktan ayrılanlar:

- Ad alanı kitin 28 px'lik TextField'ı; nesne listesinin sayı sütunları daha dar.
- Nesne listesi elle yapıldı: kitin DataTable'ında farenin üstünde durduğu satırı bildiren bir olay yok.
- Galerideki saat ve kronometre kendi küçük çizimleri (`clock.svg`, `watch.svg`): derslerdeki kadranlar küçükken aynı görünüyordu.
- Eklenenler: kişinin resmini silme, listede “resim yok” uyarısı, son dersin sonunda “Bütün projeler bitti”.
- Kaydedilen dosyanın adı düz harflerle: `Çiçek bahçesi` → `cicek-bahcesi.htm`.

### Altı yeni ders yapılırken alınanlar (2026-12-24)

Buğra yayın hazırlığından önce yeni dersleri seçti.

| Ders | Öğrettiği |
|---|---|
| Harf sayacı | Yazının uzunluğu, `else` |
| Not ortalaması | Büyüyen liste (`push`), `else if`, `&&` |
| Şifre üretici | Cevap veren fonksiyon (`return`) |
| Roketi sür | Klavye (`event.key`), iki şeyin birbirine değmesi |
| Aranabilir liste | Göstermek ve gizlemek, `includes`, `toLowerCase` (Türkçesinde `toLocaleLowerCase("tr")`) |
| Yılan oyunu | Hepsi bir arada: liste, `loop`, klavye, oyunun bitmesi |

- **Kontroller tuşa kendileri basar** (`look.key`, `ui/page-side.js`). Öğrencinin tuşları ise en son tıkladığı yere gider: iki klavye dersi
  “önce sayfaya bir kez tıkla” der.
- **Yılanı ve roketi kontrol kendisi sürer:** elmaya ve yıldıza en kısa yoldan gider, bu yüzden rastgele yer doğru kodu bozmaz. Bunun için
  ders kontrolüne `--repeat` eklendi: yılan dersi 25 kez üst üste denendi (2675 durum).
- **“Şu an” sözü bozuk değer göstermez:** henüz bir şey yazılmamışken “undefined px” yerine hiçbir şey ya da “yerinde duruyor” yazar.
- **Hedef çerçevesi iki renkli:** koyu sayfada (roket) görünmüyordu.
- Dar pencerede kesilen ders adı, üzerine gelince tam yazar.
- Handbook 38 sayfa: `visible`, `event.key`, `push`, `includes`, `Math.abs` eklendi. Roket ve yıldız kendi projelerin hazır resimlerinde de var.

### Yayın hazırlığında alınanlar (2026-12-24)

- İlk sürüm 0.1.0. Numara ayarlar menüsünün son satırında durur; ayrı bir “Hakkında” ekranı yok.
- En düşük macOS 12.3: pencere `Object.hasOwn` ve `.at()` kullanıyor, daha eski WebKit'te açılmaz. Paket bunu kendisi söyler.
- Uygulamalar sertifikayla imzalı değil (Ozden FTP gibi): macOS ve Windows ilk açılışta bir kez sorar, README ve site ne yapılacağını anlatır.
- Windows kurulum dosyası İngilizce ve Türkçe, kullanıcı için kurulur (yönetici izni istemez).
- Boyutlar: Mac uygulaması 5,9 MB, `.dmg` 2,6 MB; Windows kurulumu 2,2 MB.
- Linux'ta yalnız `.deb` paketinin kurulup açıldığı denendi (Ubuntu 22.04 ve 24.04, `try-deb.yml`); dersler Linux'ta snap'in içinde denendi (2026-12-27). Intel Mac paketi
  derlendi, denenmedi. Site, README ve sürüm notu bunu saklamaz.
- Site: `../webpage-ozden-learn/` (gitignored), İngilizce ve Türkçe, açık temayla başlar. Demosu uygulamanın gerçek penceresi; ziyaretçinin
  tarayıcısına bir şey yazmaz.

### Tarayıcı sürümünde alınanlar (2026-12-24, Buğra istedi)

- **Ayrı bir uygulama değil, aynı `ui/` klasörü.** Fark yalnız `ui/backend.js` ve `ui/browser-store.js` içinde.
- **Siteden aynı sekmede açılır**, sitenin dilinde: `app/?lang=tr`. Projenin kartı kendi dersini açar: `&project=dice`. Bir kez başlayan kişinin
  uygulamada seçtiği dil değişmez. Sol üstteki simge siteye döner (masaüstünde pencere düğmelerinin yeri).
- **Resimler koddan ayrı yerde (IndexedDB):** sitenin 5 MB'lık yerini birkaç fotoğraf doldurur, kod kaydedilemez olurdu.
- **İki sekme aynı çalışmayı ezmez:** son yazılan sekme sürer, öteki yazmayı bırakır ve “Burada devam et” der.
- **Öğrencinin çerçevesi tarayıcıda da kapalı:** masaüstündeki kurallar (`page.rs`) sayfanın içine yazılır; aynı deneme iki tarayıcıda da geçiyor.
- **Bütün çalışmalar tek dosya olur** (Ayarlar): tarayıcıdan masaüstüne ya da başka bilgisayara böyle geçilir. Eklenen çalışma buradakine
  katılır, hiçbir şey silinmez. Tarayıcının verisi temizlenince kod gittiği, Safari de bunu bir haftada kendisi yapabildiği için site bunu açıkça söyler.
- **Telefonda başlatma düğmesi yok**, “bilgisayarda ya da tablette aç” yazar. Dik tutulan tablet pencereyi küçültülmüş gösterir.
- Safari'de de bütün adımlar geçti (Buğra'nın onayıyla, Mac'te). Gerçek bir tablette denenmedi.

### Yeni bir sürüm (yalnız Buğra söyleyince)

1. `src-tauri/Cargo.toml` ve `ui/backend.js` (`APP_VERSION`) içindeki sürüm yükselir (`cargo check` `Cargo.lock`'u da yeniler); site: `SITE_CONFIG.version`, `index.html` → `softwareVersion`.
2. `node tools/winpc-web.js`, `tools/winpc-check.sh --install`; macOS penceresi için Buğra'ya sorulur.
3. `git tag vX.Y.Z` ve `git push origin vX.Y.Z`: GitHub taslak sürüme dosyaları koyar (dolu saatlerde Mac makinesi bulunamayınca iki Mac parçası iptal
   olur, 0.1.1'de iki, 0.1.3'te üç kez oldu, bir saat sürdü: `gh run rerun <numara> --failed`). Sonra `gh workflow run try-deb.yml -f from=vX.Y.Z`.
4. Taslaktaki dosyalar denenir, notu yazılır, sürüm yayınlanır.
5. Site: dosya boyutları (`SITE_CONFIG.downloads`) ve `../webpage-ozden-learn/readme.md`, “Yayındaki siteyi yenilemek”.

### Mağazalar (2026-12-27, Buğra istedi: Ozden DB'nin olduğu yerler)

- **Snap Store** (`ozden-learn`, hesap `bugraozden`): `gh workflow run snap.yml` (bir sürüm için `--ref vX.Y.Z`) iki mimariyi derler, temiz Ubuntu 24.04'te kurup
  açar, bütün dersleri snap'in içinde koşar; dosyaları `gh run download` ile iner, `snapcraft upload --release=stable <dosya>` ile yüklenir.
  **Yayında: 0.1.6** (2026-12-27, rev 1 amd64, rev 2 arm64, elle inceleme istemedi): https://snapcraft.io/ozden-learn. Sayfası snapcraft.io'da düzenlenir (kategori Education,
  dört resim); elle kaydedildiği için `snapcraft.yaml`'daki açıklama değişince oraya da yazılır. Sitenin Linux sekmesinin ilk düğmesi (aynı gün yayında).
  Ağ izni istemez. Tek pencere eklentisi snap'te yok (D-Bus adı elle inceleme ister), yerine `snap.rs`'in kilidi var: iki pencere birbirinin üstüne yazardı.
  “Klasörde göster” masaüstü portalıyla açılır: snap ne `xdg-open` ile klasör açabilir ne dosya yöneticisini çağırabilir (denendi, engellendi).
- **Microsoft Store**: `gh workflow run msix.yml -f from=vX.Y.Z` yayındaki kurulumdan paketi yapar, dener; `msix-store` dosyası Partner Center'a yüklenir (Store ID 9MWL9BSW274M).
  Adı Buğra 2026-12-29'da ayırdı (27 Aralık'ta Partner Center izin hatası veriyordu, Microsoft desteğine yazılmıştı); kimlik o gün `msix/AppxManifest.xml`'e yazıldı.
  **Sertifikada (Submission 1, 2026-12-30'da gönderildi, Buğra: “yaş formunu doldur ve gönder”; geçince kendiliğinden yayınlanır):** `OzdenLearn_0.1.6.0_x64.msix` (msix.yml run 52597939265: kuruldu, açıldı, WACK geçti, yalnız isteğe bağlı “Blocked executables”
  kaldı); ücretsiz, bütün pazarlar; Education > Instructional tools, ikinci kategori Developer tools; gizlilik adresi `PRIVACY.md` (kişisel bilgi sorusuna “evet”: kişinin resimleri ve kodu
  bilgisayarında durur); “OneDrive'a otomatik yedek” kapalı, çünkü `PRIVACY.md` “yalnız bilgisayarında” diyor; İngilizce ve Türkçe sayfa, dörder resim (`_screenshots/store/`);
  `runFullTrust`'ın gerekçesi (500 harf sınırı) ve test edenlere not. Yaş formu (IARC): “All Other App Types”, yalnız “news or educational product” evet, ötekiler hayır; sonuç her yerde 3+ / herkes. IARC koşullarını Buğra onayladı; içerik bir cevabı değiştirirse form yenilenir.
  **Yayınlanınca:** Store bağlantısı README'ye ve sitenin Windows sekmesine.
  Sayfayı doldururken: resimler tek tek yüklenir (birden çok dosyanın yalnız ilki alınır); “Incomplete” kalırsa eksik logoya ve kaydedilmeyen anahtar kelimelere bakılır.
- **SourceForge** (2026-12-27, Buğra istedi): https://sourceforge.net/projects/ozden-learn/ (hesap `bug7a`). GitHub'ın içe aktarma aracıyla yalnız sürüm dosyaları; kod ve hata
  kayıtları GitHub'da, destek bağlantısı GitHub Issues. 0.1.6'nın altı kurulum dosyasının SHA-256'sı GitHub'dakiyle aynı. Yalnız son sürüm durur: 0.1.0 – 0.1.5 klasörleri silindi (GitHub'da duruyorlar). Varsayılan indirme bilerek seçilmedi (yeni sürüme geçmez).
  Yeni sürümler kendiliğinden gelir: deponun webhook'u (`files-sf/github_webhook`, yalnız Release olayı, anahtarını Buğra yapıştırdı; 2026-12-27'de ping 200, SourceForge “Integration configured” diyor).
  Gerçek ilk deneme sıradaki sürüm: o gün SourceForge'un Files sekmesine bakılır, eski klasör silinir.
- Mağazadan kurulan uygulama kaldırılınca kod da silinir: `PRIVACY.md`, snap'in açıklaması ve site bunu söyler.

## 0.1.1'de düzelenler (2026-12-24 ve 25)

- 2026-12-24: Kod pencereden uzunsa ve hata son satırındaysa açıklaması pencerenin altında kalıyordu, kaydırınca da çıkmıyordu. Altında yer
  yoksa artık satırın üstünde durur (`placeNote`, `code-column.js`). Kontrolü `window-steps.js` içinde.
- 2026-12-25, hata taraması (her birinin adımı `window-steps.js` ya da `web-check.js` içinde):
  - Türkçe harfli adların hatası yanlış anlatılıyordu ("`yılam`" yerine "`lam` adında bir şey yok"); Firefox'un hata sözleri hiç tanınmıyordu,
    o Türkçe harfleri `\u0131` diye de yazıyor (`mistakes.js`, `page-side.js`).
  - `start` dışına yazılan `page` satırına "`page` adında bir şey yok. `page` olabilir mi?" deniyordu; artık satırın yeri söylenir.
  - Hata notu, kişi yazmayı sürdürürken eski harfin süresiyle çıkabiliyordu (`workplace.js`).
  - Windows'ta "Açık"tan "Sistem gibi"ye dönünce uygulama koyu sistemde de açık kalıyordu (tersi de): pencere temayı yarım saniye eski olan
    kayıttan okuyordu, artık sayfa söyler (`frame.rs`).
  - Windows ve Linux'ta proje adını fareyle seçmek pencereyi sürüklüyor, ada ya da sekmeye çift tıklamak onu büyütüyordu (`dragsWindow`).
  - Tarayıcıda yarım ekranlık pencerede koda 100 - 150 px kalıyordu: 900 px'ten dar pencerede bütün sayfa küçülür (`fitNarrowWindow`).
  - Tarayıcıda dersin bir dosyası gelmezse sonuç boş kalıyor, "Yeniden çalıştır" da işe yaramıyordu: artık söylenir ve yeniden istenir.
  - Kayıttaki adım dersin adımlarından büyükse (ders kısalırsa) pencere hep boş açılırdı.
  - Pencere kapanırken yolda olan ya da yapılamamış son kayıt beklenmiyordu.
  - "Yazı: daha büyük" ile dar sütunda "Sayfadaki nesneler" listesinin adları "i…" kadar kalıyordu (`listSizes`, `objects-list.js`).
  - `let top` (tarayıcının kendi adı) ve virgüllü `for (let i = 0, i < 5, i++)` için "adı iki kez verilmiş" deniyordu (`explainTwice`, `mistakes.js`).
  - Türkçede biten dersin altındaki "Sıradaki: Matematik oyunu" düğmesinin yazısı kesiliyordu (1140 px'te de): yanındaki düğme artık "Kaydet".
  - Kendi projeler listesinde dosya kaydedilince uzun dosya adı öbür düğmeleri eziyordu.
  - "Sayfadaki nesneler" pencere daraltılınca ölçüsünü yenilemiyordu; sayfa açılır açılmaz başlık çubuğuna basmak çift basış sayılıyordu.
  - macOS'ta "Geri al" (⌘Z) ilk ekranda ve yeni projenin ad kutusunda çalışmıyordu: `root.own`, basic.js'in `own()` işleviyle çakışıyordu.
  - Hata varken yazmaya devam edip "Satıra git"e basınca bir şey olmuyordu.
  - Üç dersin son önerileri denenince yanlış ya da sığmayan bir sonuç veriyordu: tabloda 20 satır, "çift satırlar" (tekleri yazıyordu) ve boş
    kutuda `NaN`; aranabilir listede 9. ad; şifre üreticide alt alta beş şifre. Öbür derslerin önerileri de kodlarıyla karşılaştırıldı.
  - Kodda büyük harfle `</SCRIPT>` geçerse kaydedilen dosya bozuluyordu.
  - Dersin ortasında sayfaya kendi başlığını ya da kutusunu koyan öğrencide doğru iş kırmızı kalıyordu ("Üstünde 0 yazıyor, şu an Benim
    sayfam"): kontrol sayfadaki ilk etikete bakar. 89 adımın 43'ünde böyleydi; artık fazlayı yok sayıp bir daha bakar (`step-check.js`).
  - Kopyalanıp yanlış değiştirilen satırlar yeşil geçiyordu: hesap makinesinde + düğmesinin `multiply` çağırması, rokette `left` değerinin
    `top`'tan hesaplanması ve alt kenarın `left` sorması. Rokette `STEP` 50 yapılınca da doğru oyun kırmızı kalıyordu: kontrolün pilotu artık
    roketin gerçekten attığı adıma bakar (`flyTo`). Hesap makinesinin son adımı 0 ÷ 0'ın `NaN` olduğunu da söyler. Şifre dersinde
    sonda dört rakam da "iki rakam" sayılıyordu.
  - XOX dersinde resmin klasörü yanlış yazılınca (`image/xox-x.svg`) kareler boş kalıyor, iki adım yine de yeşil oluyordu. Zar ve XOX'un ilk
    adımında `load` yazılmadan "Sayfada bir resim var" deniyor, kesik çizgili hedef de siliniyordu: artık resim görünmeden yeşil olmaz (`isSeen`).
  - Rengi verilmemiş sayfanın arkası uygulamada `whitesmoke` idi: "Sayfa artık beyaz değil" derken beyaz değildi, `whitesmoke` yazınca da hiçbir şey
    değişmiyordu. Artık beyaz, kaydedilen dosyanın tarayıcıda açıldığı gibi (`result-column.js`, `projects-screen.js`).
  - Sonraki adıma geçince öğrencinin bıraktığı yorum kendi satırından ayrılabiliyordu: dersin yeni satırları ikisinin arasına giriyordu (73 geçişin
    10'unda). Artık ikisinin üstüne gelir (`mergePart`, `code-merge.js`). Not ortalamasının son adımında imleç yazılacak yere gitmiyordu.
  - Firefox bir çerçevenin ölçüsünü bazen "load"dan sonra veriyor (yoğun bilgisayarda 1.388 sayfanın 21'i): 0 px genişliğindeki sayfada her şey
    dışarıda sayılıyor, doğru adım kırmızı kalıyordu. Kod artık ölçüyü bekler (`runScripts`, `learner-page.js`).
  - Aranabilir listede kendi adlarını yazan öğrencide doğru kod kırmızı kalabiliyordu: "Ali" araması "Halil"i de bulur, "IŞIL" küçülünce
    "işil" olur. Kontrol artık tek başına bulunan bir ad seçer (`clearNames`).
  - Yılan dersinde yanlış oyun yeşil oluyordu: `<` yerine `>` yazınca oyun ilk adımda bitiyor, üst ve alt duvar unutulunca yılan oradan çıkıyor,
    `&&` yerine `||` yazınca elmaya varmadan uzuyordu. Kontrol artık dört duvara da gider ve yılanın yalnız elmada uzadığına bakar. Aranabilir
    listede `<=` ile gelen sekizinci "undefined" adı da görülür.
  - "Yazı: daha büyük" ile dar pencerede biten dersin başlığı ("Multiplication table is ready") kesiliyordu; başlıklar artık alt satıra geçer.
  - Nesnenin `left` ya da `top` satırı unutulunca (ya da yanlış yazılınca) nesne sayfanın dışında kalıyor, görünmüyordu; kontroller yine de
    "Düğme sayfada" diye yeşil oluyordu. Sayfa açılırken dışarıda duran nesne artık yok sayılır, nedeni söylenir: "şu an left yok" (`lost`,
    `page-side.js`). Ders kontrolü bunu her derste dener (`lostCases`). "Yedi ad var" da yazısız etiketleri saymaz.
  - Saatin kolu yanlış boydayken kontrol doğru olan yerini gösteriyordu; `function loop()` varken "Her saniye" parçası ikinci bir `loop` yazıyordu.
  - "Çözümü göster" bazı öğrencilere çalışmayan kod getiriyordu: adları değiştirip kendi `let`'ini de ekleyene, yorumları silene, `length` gibi
    bir adı değiştirene, `start`'ı ok işleviyle yazana, bir adımı başka doğru yolla çözene (`code-merge.js`). Bunun üstüne bir güvence:
    birleşen kod gizli sayfada denenir, kontrolleri geçmezse dersin bütün kodu gösterilir ve söylenir (`tryOut`, `runner.js`). Ders kontrolü
    artık her doğru yolu sonraki adımlara taşır ve her derste üç alışkanlığı dener (`HABITS`).

## 0.1.2'de değişenler (2026-12-25)

- 2026-12-25, Buğra istedi: “Merhaba” ve “Zar” derslerinde sayfanın rengi `whitesmoke` yerine `skyblue`. Eski renk beyaza o kadar yakındı ki ilk
  adımı yapan bir şeyin değiştiğini göremiyordu. Öbür derslerin ve boş projenin rengi aynı kaldı; `docs/images/lesson-light.png` yenilendi.
- 2026-12-25, Buğra istedi: yanlış yazılan özellik adının notu (`spelling.js`). `lblCount.tet = 5;` JavaScript için hata değildir: sayfa çalışır,
  hiçbir şey değişmez. Artık satırın altında kehribar bir not var: “`tet` hiçbir şeyi değiştirmiyor: öyle bir ad yok. `text` olabilir mi?”. Sayfa ve
  kontroller beklemez. Kodda `Label(...)`, `Box(...)`... ile yapılan nesnelerin, `page`'in ve listeye konan nesnelerin adlarına, bir de `{ }` içindeki
  adlara bakar. Öğrencinin nesneye verdiği kendi adına (bir yerde yazılıp başka satırda okunan, ya da içinde nesne veya işlev duran) not düşmez.
  Denendi: uygulamanın 394 kodu ile OzdenUI'nin 236 örnek sayfasında yanlış not yok; bilerek bozulan adlardan 2.118'ine not düştü, 2.110'unda önerdiği
  ad doğruydu.
- 2026-12-25, Sayaç dersinin videosu hazırlanırken görüldü: “0 olunca "Başla!" yaz” önerisinde ünlem etikete sığmıyordu, sözü artık “Bitti!”;
  3. adımın “Döngü” sözü `for` ile karışıyordu, artık `loop` diyor.
- 2026-12-25, Duvar saati dersinin videosu hazırlanırken görüldü: işi başka bir satırda olan adımda (“Üstteki satıra dakikaları ekle”) yorum boş yerin
  üstünde kalıp sonraki adıma taşınıyordu. Artık boş kalan yer yorumuyla birlikte gider, “bu satırı değiştir” gibi sözler de yapılınca silinir
  (`withoutTasks`, `code-merge.js`).

## 0.1.3'te değişenler (2026-12-25)

- 2026-12-25, Buğra istedi: masaüstü uygulamasında pencere düğmelerinin köşesi yanındaki sütundan belli belirsiz ayrı (`colors.corner`: açık temada
  `#E7E9EB`, koyuda `#333533`; Ozden Files ve Ozden Commit ile aynı renkler). Köşe seçili bir satırdan daha belirgin olmaz: siyah da, daha koyu bir ton da
  göze fazla batıyordu. Başka program öndeyken köşe yine sütunun renginde. Tarayıcıda o köşede pencere düğmesi değil uygulamanın simgesi var, o aynı kaldı.
- 2026-12-25, Buğra istedi: “Hakkında” (`ui/about.js`; taslağı `_designs/ozden-learn-about.htm`). Ayarlar menüsünün son satırı açar, macOS'ta uygulama
  menüsündeki Hakkında da. Yapan, yardımcı, web sitesi, kaynak kodu, basic.js, OzdenUI, lisanslar; tarayıcıda “Web sitesi” yerine “Masaüstü” var, lisanslar GitHub'da
  açılır. Claude Code'un satırı “Yardımcı”: “Yapımında” yarım kalmış bir tamlamaydı, “Destek” yardım masası diye okunuyordu. Masaüstü uygulaması yalnız
  `main.rs` içindeki `LINKS` adreslerini açar (`tauri-plugin-opener`). Tarayıcı sürümü de artık sürümünü söyler (`APP_VERSION`).
- 2026-12-25, Buğra gördü: `skyblue` sayfanın kenarı bulanık duruyordu. Gri çizgi sayfanın dışındaydı; mavi ile beyazın arasında bir ara ton olunca çizgi değil
  yumuşak kenar diye okunuyordu (`whitesmoke` iken iki yanından da koyuydu). Çizgi artık sayfanın üstünde, yarı saydam: her rengin kendi koyusu, koyu temada açığı
  (`drawPageEdge`, `look.js`). Taslaklarda zaten böyleydi. Sayfanın yeri ve boyu da tam pikselde.

## 0.1.4'te değişenler (2026-12-26)

- 2026-12-26, Buğra istedi (video döngüsü `search` dersini çekerken gördü): Aranabilir liste, noktalı büyük İ ile “KİRAZ” ya da “ÇİLEK” yazınca “Bulunamadı” diyordu, çünkü
  `toLowerCase()` İ harfini i yapmaz. Dersin Türkçesi artık iki yanda da `toLocaleLowerCase("tr")` yazıyor ve nedenini söylüyor; İngilizcesi `toLowerCase()` ile kaldı (`"tr"` orada
  I harfini ı yapardı). Kontroller iki yazılışı da kabul eder: dersin videosu `toLowerCase()` yazıyor, videoyu izleyen de yeşil görmeli. Handbook'un `includes` sayfası ikisini de anlatır.
- 2026-12-26, Buğra istedi: Renk sözlüğü'nün 4. adımında listede olmayan bir kelime aranınca kutu eski renginde kalıyordu (“Listede yok”, altında yeşil kutu). Çözüm artık
  aramadan önce `boxColor.color = "white";` yazar; adımın sözü, görevi, üçüncü ipucu ve üçüncü kontrolü de bunu söyler. Satır, dersin videosunda izleyiciye denetilen satırın aynısı.

## 0.1.5'te değişenler (2026-12-26)

- 2026-12-26, Buğra istedi: dosya olarak kaydedilen sayfada resmin `alt` yazısı resmin bütün verisiydi (`data:image/png;base64,...`), çünkü basic.js alt'ı olmayan resme adresini
  yazar ve orada adres verinin kendisidir. Artık dosyanın adı yazıyor (`images/dice1.png`), basic.js'in düz bir sayfada yaptığı gibi; kişinin verdiği `alt` olduğu gibi kalır
  (`picturesScript`, `learner-page.js`). Kontrolü `window-steps.js` içinde: eski kodla düştüğü görüldü.

- 2026-12-26 (video döngüsü 19. videoyu hazırlarken gördü; Buğra: “bulduğun eksikleri düzelt”): virgül, tırnak ya da parantez eksikken kodun hiçbir satırı çalışmaz, ama altta “Önceki
  satırlar çalıştı, sonrakiler çalışmadı” yazıyordu. Artık “Hiçbir satır çalışmadı: kod, başlamadan önce sonuna kadar okunur” yazıyor (`Mistakes.isNeverBegun`). Son `}` eksikken
  söylenen satır da kodda yoktu (46 satırlık kodda 47): artık yazısı olan son satır söylenir (`lineInCode`). İkisinin de kontrolü `window-steps.js` içinde.

## 0.1.6'da değişenler (2026-12-27)

- 2026-12-26, Buğra istedi (video döngüsü 19. videoyu çekerken gördü): sayfa açılırken duran bir kodda “Önceki satırlar çalıştı” yazıyor, ama sayfa boş ya da eski duruyordu, çünkü
  uygulama sayfayı ancak kodun hepsi çalışınca değiştirir. Söze “Sayfa ancak kodun hepsi çalışınca değişir” eklendi (`whatRan`, `workplace.js`; `isOpening`, `runner.js`). Sayfa
  göründükten sonra duran kodda (düğme, `loop`) ve hiç başlamayan kodda söz eskisi gibi. Hiç çalışmamış boş sayfanın üstünde “Son çalışan hâli” artık yazmıyor (`hasRun`).
  Kontrolü `window-steps.js` içinde; `node tools/winpc-web.js` geçti (Firefox'un tarayıcı kontrolü ikinci koşuda: ilkinde Firefox sekme açamadı). macOS penceresi, Safari ve WebView2 denenmedi.
- 2026-12-26, hata taraması (Buğra: “mutlaka düzeltilmesi gereken hata çıkmayana kadar”), 1. tur, on hata:
  - Gezdiği listeye ekleyen `for ... of` hiç durdurulmuyordu; sorusunda küçük bir fonksiyon olan döngü de bütün kodun korumasını kaldırıyordu. İkisi de artık
    1 saniyede durur, listeli döngünün kendi açıklaması var.
  - Tarayıcıda sayfanın kodu başka bir adrese gidip resimleri yanında götürebiliyordu: pencerenin de artık kuralı var (`keepFramesHere()`).
  - Dosyadan eklenen çalışma kaydedilemezse “eklendi” denmiyor, kaydedilemediği söyleniyor.
  - Ctrl + Enter yalnız denetlenmiş kodla ilerler ve koda boş satır eklemez.
  - Pencere büyüyünce ilk satır ve yeni projenin adı silinmiyor; `- 20` sürüklenince `NaN` olmuyor; `./images/...` kaydedilen sayfada da görünüyor; tarayıcının
    boyut bildirimi (“ResizeObserver loop”) hata sayılmıyor; iki sekmede aynı adla eklenen resim ötekinin yerine geçmiyor.
- 2026-12-26, hata taramasının 2-12. turları (on ikincide mutlaka düzeltilecek hata kalmadı); çoğu ilk düzeltmelerin kenarlarıydı, eski olan önemliler:
  - Masaüstünde `progress.json` açılışta okunamazsa (Windows'ta başka program tutuyorsa) uygulama boş açılıyor ve o oturumda hiçbir şey kaydetmiyordu. Artık birkaç kez
    dener, olmazsa bunu söyleyen bir ekran ve “Yeniden oku” düğmesi gösterir (`drawUnread`). “Kaydetmeden devam et” düğmesi bilerek yok: yazılan yine kaybolurdu.
  - Eski bir yedeğin üstüne kaydederken yazma yarıda kalırsa eski dosya geri konur (`kept::save`). Yeni dosya yazıp yerine koymak denendi, bırakıldı: macOS yeni bir izin
    sorabilir, dosyanın izinleri de değişir.
  - Masaüstünde resim artık sürüklenip bırakılabilir (`dragDropEnabled: false`); başka yere bırakılan dosya ya da bağlantı uygulamanın yerine açılmaz.
  - Aynı çalışma dosyası ikinci kez eklenince kopya çıkmaz; bir resmin okunamaması ya da sığmaması kodları durdurmaz, eksik resimler söylenir.
  - Denenip Esc ile bırakılan sayı adımı bitmiş saymaz; tutulan sayı, kod değişince yanlış yere yazılmaz; `(600 - 60) / 2` gibi ölçüler de ölçü sayılır.
  - `CodeTokens` artık düzenli ifadeleri (`/[(]/`) tek parça okur: içlerindeki parantez döngü korumasını bozuyordu.
  - Kontroller: `node tools/winpc-web.js` ve `tools/winpc-check.sh` geçti (Chrome, Firefox, WebView2, Rust). macOS penceresi, Safari ve gerçek fareyle dosya bırakma denenmedi.
- 2026-12-27, büyük hata avı (`/hatabul`, Buğra: “mutlaka düzeltilmesi gereken hata kalmayana kadar”), iki hata:
  - Kendini durmadan çağıran fonksiyonda uygulama yanlış satırı söylüyor (3 yerine 1), nedenini de söylemiyordu. Artık çağıran satırı gösterir ve
    “bunun sonu yok” der (`lineOfCall`, `page-side.js`).
  - Dosya olarak kaydedilen sayfa telefonda kesikti: 600 pikselin 390'ı görünüyordu ve sayfa kaymadığı için kalanına ulaşılamıyordu. Artık küçük ekranda
    sayfanın hepsi küçülerek görünür, telefon çevrilince de (`fitPhone`, `page-file.js`).
  - Kontrolleri `window-steps.js` ve `web-check.js` içinde: eski kodla düştükleri görüldü. Pencere kontrolünün toplam sınırı 90'dan 120 saniyeye çıktı: adımlar
    çoğaldığı için doluyordu (sonra 180). Gerçek telefon denenmedi.

## Açık sorular

Şimdilik yok.

## Kontrol

Şimdilik hepsi winpc'de (Buğra, 2026-12-24); Mac'te yazım ve derleme bakışı, Buğra söyleyince de pencere kontrolü.

`node tools/winpc-web.js` (yaklaşık bir dakika) ders kontrolünü üç parçada, pencere kontrolünü iki boyda (1140 × 642, 1000 × 560) ve iki
grupta (dersler, kendi projeler), ayrıca Firefox'ta yan yana koşar; `checks/web-check.js` yalnız tarayıcı sürümünde olanlara bakar (adres, iki
sekme, yeniden açılınca duranlar, dosya). Ders kontrolü her adımı gerçek çerçevede çalıştırır: açılış kodu geçmemeli, çözümü iki dilde
geçmeli, sık yapılan 200 hata yakalanmalı, doğru olan 68 başka yazım geçmeli, kendi adlarını veren ya da farklı yazan 51 öğrenci sona varmalı, Handbook örnekleri çalışmalı
(`checks/lessons/<ders>.js`). Pencere kontrolü baştan sona gezer: `checks/window-steps.js`.

`node tools/winpc-web.js rings` on bir ekranda klavye odağına bakar. `tools/winpc-check.sh` Rust testlerini, Clippy'yi ve uygulamanın kendi
WebView2 penceresini dener. Başka parçalar: `tools/winpc-web.js` başlığı.

- 2026-12-24: ders kontrolü 777 durum, pencere kontrolü 22 adım (iki boyda), WebView2 ve WKWebView pencerelerinde 23 adım, odak kontrolü dört
  ekran: hepsi geçti.
- 2026-12-24, “Kendi projem” ile: ders kontrolü 777 durum, pencere kontrolü 38 adım (iki boyda), WebView2 penceresinde 39 adım, 9 Rust testi, odak
  kontrolü dokuz ekran: hepsi geçti. macOS penceresi de geçti (39 adım).
- 2026-12-24, altı yeni dersle: ders kontrolü 1246 durum, pencere kontrolü 39 adım (iki boyda), WebView2 penceresinde 40 adım, 9 Rust testi,
  odak kontrolü dokuz ekran: hepsi geçti. macOS penceresi de geçti (40 adım).
- 2026-12-24, yayın hazırlığıyla: aynı kontroller yine geçti; Windows kurulumu kuruldu, açıldı, kaldırıldı ve geride dosya bırakmadı. Mac paketinin
  imzası, içindeki lisans dosyaları ve `.dmg` içeriği açılmadan denetlendi.
- 2026-12-25, hata taramasının sonunda (13 tur, son ikisi temiz): ders kontrolü 1812 durum, pencere kontrolü 50 adım (iki boyda ve Firefox'ta), tarayıcı
  kontrolü 17 adım (Chrome, Firefox), WebView2 penceresi, Rust testleri: hepsi geçti.
- 2026-12-25, 0.1.1'den önce (Buğra Mac'e izin verdi): yukarıdakiler yine, macOS penceresi, Safari'de pencere (50 adım) ve tarayıcı kontrolü (18 adım, üçü
  Safari'de atlanır), Windows kurulumu (kuruldu, açıldı, kaldırıldı, geride dosya yok): hepsi geçti.
- 2026-12-25, `skyblue` ve yazım notundan sonra: `node tools/winpc-web.js` (1.812 ders durumu, Chrome ve Firefox'ta pencere 34 + 19 adım, tarayıcı kontrolü 18 adım)
  ve `tools/winpc-check.sh` (WebView2) geçti. macOS penceresi ve Safari o zaman denenmedi.
- 2026-12-25, 0.1.2'den önce (Buğra Mac'e izin verdi): `node tools/winpc-web.js`, macOS penceresi (53 adım), Safari'de pencere (19 + 34 adım) ve tarayıcı
  kontrolü (18 adım), WebView2 penceresi, Rust testleri, Windows kurulumu (kuruldu, açıldı, kaldırıldı): hepsi geçti. winpc doluyken iki şey düştü, ikisi de
  uygulamada değildi: Firefox'ta “not yazarken çıkmaz” adımı kendi süresini tutmuyordu (`window-steps.js`), WebView2 penceresi de düşük öncelikle açılıyordu
  (js-components, `_ai-tools/winpc-window.sh`).
- 2026-12-25, yayındaki 0.1.2: taslaktaki Windows kurulumu, `.deb` (Ubuntu 22.04 ve 24.04), iki Mac paketinin imzası ve içindekiler; yedi indirme
  bağlantısı; tarayıcı kontrolü yayındaki adreste (Chrome, Firefox): hepsi geçti.
- Pencere kontrolünde bir süre kırık resim görünmesi doğrudur (Buğra sordu): “a picture that is gone is told in the list” adımı kedi resmini galeriden
  bilerek siler, liste “no picture” der; sonraki birkaç adım aynı projede sürer.
- 2026-12-25, “Hakkında” ve sayfanın kenarından sonra: `node tools/winpc-web.js` (1.812 ders durumu, Chrome ve Firefox'ta pencere 39 + 19 adım, tarayıcı
  kontrolü 18 adım), `tools/winpc-check.sh` (10 Rust testi, WebView2) ve odak kontrolü (iki yeni ekran) geçti. macOS penceresi ve Safari denenmedi; bağlantının
  sistemin tarayıcısında açıldığına hiçbir kontrol bakmaz (kontrol başka pencere açmaz).
- 2026-12-25, 0.1.3'ten önce (Buğra Mac'e izin verdi): `node tools/winpc-web.js`, macOS penceresi (58 adım), Safari'de pencere (19 + 39 adım) ve tarayıcı
  kontrolü (18 adım), WebView2 penceresi, Rust testleri, Windows kurulumu (kuruldu, açıldı, kaldırıldı): hepsi geçti. Safari'de önce üç şey düştü, hiçbiri
  uygulamada değildi: “Hakkında” adımı pencereyi dar sanıyordu (geniş pencerede yazılar kendiliğinden büyür); denetimin sunucusu bir bağlantıyı yeniden
  kullanırken kopunca dosyayı vermiyordu, uygulama bir dersi olmadan açılıyordu (`_safari.js`, artık her dosyanın kendi bağlantısı var); Mac çok doluyken
  bir sekme 20 saniyede açılmadı.
- 2026-12-25, yayındaki 0.1.3: taslaktaki Windows kurulumu, `.deb` (Ubuntu 22.04 ve 24.04), iki Mac paketinin imzası ve içindekiler; yedi indirme
  bağlantısı; tarayıcı kontrolü yayındaki adreste (Chrome, Firefox) ve sayfanın kendisi (iki dil): hepsi geçti. Mac'te kurulu uygulama 7 MB oldu, site bunu söyler.
- 2026-12-26, Türkçe küçük harften ve renk sözlüğündeki kutudan sonra: `node tools/winpc-web.js` (1.840 ders durumu, Chrome ve Firefox'ta pencere 39 + 19 adım, tarayıcı kontrolü 18 adım) geçti.
  macOS penceresi ve Safari denenmedi.
- 2026-12-26, 0.1.4'ten önce (Buğra Mac'e izin verdi): `node tools/winpc-web.js`, macOS penceresi (58 adım), Safari'de pencere (19 + 39 adım) ve tarayıcı
  kontrolü (18 adım), WebView2 penceresi, Rust testleri, Windows kurulumu (kuruldu, açıldı, kaldırıldı): hepsi geçti. Safari'nin tarayıcı kontrolünde ilk
  denemede bir sekme açılmadı (Mac çok doluydu), ikincisinde hepsi geçti.
- 2026-12-26, yayındaki 0.1.4: taslaktaki Windows kurulumu, `.deb` (`try-deb.yml`), iki Mac paketinin imzası ve içindekiler; yedi indirme bağlantısı; tarayıcı kontrolü
  yayındaki adreste (Chrome, Firefox) ve sayfanın kendisi (iki dil): hepsi geçti. Mac makineleri bu kez on dakikada geldi.
- 2026-12-26, 0.1.5'ten önce (Buğra Mac'e izin verdi): `node tools/winpc-web.js` (1.840 ders durumu, Chrome ve Firefox'ta pencere 40 + 19 adım, tarayıcı kontrolü 18 adım), macOS
  penceresi (59 adım), Safari'de pencere (40 + 19 adım) ve tarayıcı kontrolü (18 adım), WebView2 penceresi, Rust testleri, Windows kurulumu (kuruldu, açıldı, kaldırıldı): hepsi geçti.
  Firefox'un üç parçası, winpc'de aynı anda Rust derlenirken düştü, derleme bitince geçti: `winpc-web.js` ile `winpc-check.sh` yan yana koşulmaz.
- 2026-12-26, yayındaki 0.1.5: taslaktaki Windows kurulumu, `.deb` (`try-deb.yml`), iki Mac paketinin imzası ve içindekiler; yedi indirme bağlantısı; tarayıcı kontrolü
  yayındaki adreste (Chrome, Firefox) ve sayfanın kendisi (iki dil): hepsi geçti.
- 2026-12-27, 0.1.6'dan önce (Buğra Mac'e izin verdi): `node tools/winpc-web.js` (1.840 ders durumu, Chrome ve Firefox'ta pencere 47 + 21 adım, tarayıcı kontrolü 24 adım), macOS
  penceresi (68 adım), Safari'de pencere (47 + 21 adım) ve tarayıcı kontrolü (24 adım), WebView2 penceresi, Rust testleri, Windows kurulumu (kuruldu, açıldı, kaldırıldı): hepsi geçti.
  macOS'ta önce iki adım düştü, ikisi de uygulamada değil kontroldeydi: WebKit “is not iterable” hatasında listenin adını hiç söylemez; dolu Mac'te denetimin cevabı 200 ms'den geç
  geldi. Mac çok doluyken (yük 20-39) pencere kontrolü zaman aşımına düşer: sakin bir an beklenir.
- 2026-12-27, yayındaki 0.1.6: taslaktaki Windows kurulumu, `.deb` (`try-deb.yml`), iki Mac paketinin imzası ve içindekiler; yedi indirme bağlantısı; tarayıcı kontrolü
  yayındaki adreste (Chrome, Firefox) ve sayfanın kendisi (iki dil): hepsi geçti. Intel Mac parçası bir kez makine bulamadı, ikincisinde derlendi.
