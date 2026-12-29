# İngilizce Öğrenme Atölyesi

**A1–C2 İngilizce öğrenme ve YDS, e-YDS, YÖKDİL hazırlık uygulaması.**

Türkçe konuşan kullanıcıların seviyelerine uygun içeriği bulmasını, kelimeleri aralıklı tekrar etmesini ve ilerlemelerini tek uygulamada takip etmesini sağlar. Ücretsiz beta sürümü hesap açmadan tarayıcıda çalışır.

[Proje tanıtımı](https://ingilizce-atolyesi.ysfdurak.com/tanitim/) · [Uygulama](https://ingilizce-atolyesi.ysfdurak.com/) · [Hakkında ve gizlilik](https://ingilizce-atolyesi.ysfdurak.com/hakkinda.html)
![İngilizce Öğrenme Atölyesi — A1–C2](og.png)


**Proje rehberi (yaşayan doküman):** [docs/PROJE.md](docs/PROJE.md): mimari, tekrar motoru dersi, testler, sorun giderme.

**Projeyi anlatırken:** Mülakatta sorulabilecek 10 soru, kısa cevaplar ve verilen kararlar (sorun → karar → bedel): [docs/MULAKAT.md](docs/MULAKAT.md).

## İngilizce tanıtım turu

Uygulama Türkçe konuşanlar için yazıldığından arayüz Türkçe kalır. İngilizce okuyan ziyaretçi için adresin sonuna `?lang=en` eklenir: [ingilizce-atolyesi.ysfdurak.com/?lang=en](https://ingilizce-atolyesi.ysfdurak.com/?lang=en). Her bölümü anlatan bir rehber paneli açılır, menü ve başlıkların altında küçük İngilizce karşılıklar görünür; `?lang=tr` kapatır. Ayrıntı: [docs/INGILIZCE-TUR.md](docs/INGILIZCE-TUR.md).

## Uygulamada neler var?

| Çalışma alanı | İçerik |
| --- | --- |
| A1–C2 müfredatı | 75 tema ünitesi ve 193 dilbilgisi konusu |
| Kelime ve bağlam | 15.000'den fazla kelime ve kalıp, 165 hikâye, 175 diyalog ve dinleme etkinlikleri |
| Tekrar ve ilerleme | Tek FSRS-6 tekrar motoru: kelimeler, dilbilgisi konuları, deyimler ve yanlış yapılan sorular aynı "Bugünkü tekrar" oturumunda; tarayıcıda saklanan ilerleme ve dosyadan yedekleme |
| Sınav hazırlığı | YDS, e-YDS ve YÖKDİL için özgün denemeler ve 4.702 kayıtlı sınav sözlüğü |

## Kurdurma ve geri getirme (8 Aralık 2026, ikinci tur)

| Ne | Nasıl |
|---|---|
| **Kurma önerisi değer anında** | Ders bitince "Tekrarların yarın hazır, ana ekrana ekle" kartı; kurunca açılanlar listelenir (en çok 3 kez) |
| **Konu ve kelime sayfasında "Tekrar listeme ekle"** | Aramadan gelen ziyaretçi konuyu (yarın sorulur) ya da YDS kelimesini (öğrenme listesine) ekler; ardından kurma önerisi |
| **Paylaş menüsünden kelime** | Android'de kurulu uygulamaya herhangi bir uygulamadan metin paylaşılır; içindeki kelime bulunup listeye eklenir (`share_target`) |
| **Kısayollar** | Simgeye uzun basınca Bugünkü tekrar, Sınav merkezi, YDS sözlüğü |
| **Simgede sayı arka planda** | Kurulu uygulamada service worker 12 saatte bir vadesi gelen tekrarı sayar (Chrome periyodik eşitleme); sayfa yalnız vade zamanlarını önbelleğe yazar |
| **Uzun aradan sonra toparlama** | 3+ gün gelmeyen için hatırlama olasılığı en düşük 10 öğe bugün, kalanı günde 15 olarak yayılır; "Hoş geldin" kartı |
| **Günün kelimesi** | Hedefe göre: YÖKDİL adayına alanının kelimesi (`alan-kelimeleri.js`, `tools/alan-kelimeleri.py`), YDS adayına sık çıkan sınav kelimesi, diğerlerine seviyesinin çekirdek kelimesi |

Ölçüm olayları: `ders:bitti`, `kurulum:kart_goster`, `kurulum:kart_tikla`, `liste:konu`, `liste:kelime`, `paylas:geldi`, `paylas:ekle`, `donus:toparla`, `gunun:goster`, `gunun:ekle`. Ölçüm panelindeki huni: geldi → ilk ders → kurma önerisi → kurdu → 7. gün → 30. gün. Test: `tests/donus_test.py`.

## Öğrenme akışı ve tek tekrar motoru (8 Aralık 2026)

Öğrenme deneyimi incelemesinden çıkan iki kök sorun düzeltildi: tekrar üç ayrı kurala bölünmüştü, "neredeyim" sorusuna dört ekran cevap veriyordu.

| Ne | Nasıl | Nerede |
|---|---|---|
| **Tek tekrar motoru** | Kelime, dilbilgisi konusu ve yanlış soruları, deyim, kalıp/aile/sık hata/telaffuz/sayılar/yazma ve deneme yanlışları aynı FSRS-6 kartı (`S.kart`); eski sabit aralıklı kuyruklar bir kez göçer, silinmez | `app.js` "Tek tekrar motoru", `kGoc()` |
| **Otomatik not** | Öğrenci not seçmez: yanlış 1, seçerek doğru 2, yazarak doğru 3, yazarak ve 5 sn'den hızlı 4 | `tekrar.js` `not()` |
| **Ders içi ilk sınama** | Tanıtımdan hemen sonraki çoktan seçmeli soru zamanlamaya yazılmaz; ilk not yazma adımından | `award()` |
| **Tekrar borcu** | Bekleyen tekrar günlük hedefin 3 katını aşarsa yeni kelime yarıya, 5 katında sıfıra iner | `yeniKota()` |
| **Bugün** | Tekrar → Yeni kelimeler → Cümle kur → Ünite → Uygula (bugünkü kelimelerin hikâyesi ya da 7/30 gün sonra yeniden okuma); başlıkta adımların gerçek süre toplamı | `planSteps()` |
| **Üniteler** | Seviye özeti ve dilbilgisi haritası Üniteler'in sekmeleri; Keşfet'ten kaldırıldı | `unSek()` |
| **Motivasyon** | Haftada bir seri dondurma, haftalık gün hedefi, kalıcı kelime (kararlılık ≥ 21 gün) | `seriGuncelle()`, `kaliciHafta()` |
| **Sınavda adım adım çözüm** | Her soruda ipuçları, yanlış şıkların doğru şıktan farkı (zaman, bağlaç yönü, olumsuzluk, niceleyici), kelime şıklarının Türkçesi ve cümleyi parçalama (özne, yüklem, yan cümleler). Veri bir kez spaCy ile üretilir | `tools/sinav-analiz.py` → `exb-ek.js`, `exCozumHTML()` |
| **Sınav araçları** | 17 taktik ve taktiğe göre soru seti, soru türü raporu (doğru oranı ve süre), zayıf alan denemesi, sınav tarihine göre haftalık program, inatçı kelimeler 🔥, alan çalışması (sağlık/sosyal/fen), ÖSYM sırası | `taktikler`, `exrapor`, `exalan`, `exduzen` |
| **İş ve Mülakat İngilizcesi** | 8 iş modülü (e-posta, toplantı, telefon, sunum, müzakere, durum raporu, müşteri, sohbet) ve 12 mülakat sorusu (iskelet, örnek, STAR kontrolü, sık hatalar) | `veri/is.js`, `isingilizce`, `mulakat` |
| **Rol oyunu** | Konuş (Web Speech) ya da yaz; beklenen kalıp kontrolü; ipucu istenince ya da ilk denemeden sonra açılır, tek kelimelik cevap geçmez; örnek cevap; "kendi yapay zekânla devam et" hazır istemi (uygulama hiçbir yapay zekâya bağlanmaz) | `rol`, `aiIstem()` |
| **Cümle kur** | Her gün yeni kelimelerden 2'siyle (YDS hedefinde 1) kendi cümleni söyle ya da yaz; başka bir gün yalnız Türkçesi görünür, cümle yeniden kurulur | `uretim()`, `urtKuyruk()`, `S.urt` |
| **Konuşma görevinde kanıt** | Görev, söylenen ya da yazılan cevapla tamamlanır: model cevabın üçte biri kadar kelime, İngilizce, modelin kopyası değil | `nxKanit()` |
| **Ünite testinde dinleme** | Metin testin içinde çalar, şıklar dinlemeye başlayınca açılır; önce henüz dinlenmemiş metinler seçilir | `unLQ()`, `m3Ses()` |
| **Telaffuz** | Söylenen cümle hedefle kelime kelime hizalanır; anlaşılmayan kelimeler işaretlenir | `sesFark()` |
| **Kamerayla kelime** | Fotoğraftaki İngilizce kelimeler cihazda tanınır (tesseract.js), sözlükle eşleşir, listeye eklenir | `kamera`, `vendor/tesseract` |
| **Doğal ses (deneme)** | Dinleme metinleri için kayıtlı ses (Piper, CC BY-SA 4.0 ses); varsayılan kapalı | `tools/dogal-ses.py`, `ses/` |
| **Seçimli hikâye ve dış kaynaklar** | Seçimin üslup notuyla ilerleyen 3 hikâye; BBC, VOA, British Council, sözlük bağlantıları | `secim`, `kaynaklar` |
| **Yazma kontrolü** | Bağlantısız, kurala dayalı: kelime sayısı, biçim, görevin kalıplarından kaçının kullanıldığı ve Türklerin sık yaptığı 15 kalıp hatası (I am agree, he don't, in Monday…); her uyarı ilgili "Sık hatalar" setine bağlanır | `wrHata()`, `wrKalip()`, `wrHints()` |
| **Ünite testi** | Okuma/dinleme: metnin kendi İngilizce sorusu; kelime soruları 4 şık; 2 yazma sorusu | `unLQ()`, `unRQ()`, `unTestQs()` |
| **A1 çekirdek** | 522 çekirdek (241 ünite + 281 çok sık), 725 kelime tema paketinde; YDS hedefinde somut kelimeler eke geçer | `tools/a1-cekirdek.py` → `cekirdek.js` |
| **Sınav** | Soru başı süre ve 80 soru/180 dk uyarısı; son üç denemeden puan aralığı ve hedef için gereken doğru; YÖKDİL alan kelimeleri | `exSure()`, `exTahmin()`, `exAlanKelime()` |
| **Hatırlatma** | Bildirim sunucusu yerine günlük takvim etkinliği (.ics) ve kurulu uygulamada simgede tekrar sayısı | `icsIndir()`, `rozetGuncelle()` |

Ölçüm olayları: `donus:ilk`, `donus:7gun`, `donus:30gun`, `hatirlatici:ics`. Testler: `tests/tekrar_motoru_test.py`, `tests/akis_test.py`, `tests/sinav_ozellik_test.py`, `node tools/fsrs-kontrol.mjs`.

## Dinlemede kaçırılan kelime (Kasım 2026)
Dinleme sorusunda yanlış şık seçilince kelime yavaş okunur ve "Kaçırdığın kelime" kutusunda yeniden, yavaş ve cümle içinde dinleme düğmeleri çıkar (`missBox`). Derste aynı kelime iki adım sonra boşluk doldurma olarak yeniden sorulur (`lsNext`). Cümle, `altSent()` ile seçilir: kelimenin aynı biçimini içeren, öğrencinin seviyesini en çok bir basamak aşan **başka** bir kelimenin örnek cümlesi; yoksa kelimenin kendi örneği (ekrandaki not buna göre değişir).

**Yeni bağlamda dinleme (Kasım 2026, dış inceleme):** Kaçırılan kelime boşluk doldurma yerine **dinleyerek** yeniden sorulur (`lnew`): cümle `altSent()` ile seçilir ve **başka bir sesle** okunur (öteki aksan ya da aynı aksanda başka ses; cihazda tek ses varsa farklı hız ve perde, `sayAlt`). Dinlemede kaçırılan kelimeler kaydedilir (`S.km`); ertesi günlerdeki ilk derste en çok üç tanesi aynı biçimde sorulur. **Başarı göstergesi yalnız ilk kez duyulan cümledir:** cümle kelimenin kendi örneği değilse ve o kelime için daha önce seslendirilmediyse sayılır (`S.tr`); aynı cümleyi ikinci kez bilmek ezber olabilir, ekranda "ölçüme sayılmaz" yazar. Sonuç ders sonunda ve İstatistik ekranında görünür. Test: `tests/dinleme_aktarim_test.py`.

## Trafik ve geri dönüş (4 Aralık 2026, ikinci tur)

Google Trends (Türkiye) ve Search Console'a göre seçildi: "yds puan hesaplama", "2027 yds ne zaman" (yeni yükselen), "yds pdf", "X ne demek" aramaları.

| Ne | Nerede | Nasıl güncellenir |
|---|---|---|
| **Karıştırılanlar** bloğu (162 konu) | konu sayfasının sonu | `tools/karistirilanlar.json` kümeleri → `node tools/seo-konu.mjs` |
| **Çalışma kâğıdı yazdırma** | konu sayfası, "Kendini dene" üstü | baskı CSS'i `site.css`; yazdırırken seçenekler açılır, cevaplar gizlenir (`kurulum.js`) |
| **Konuya özel paylaşım görseli** (193) | `dilbilgisi/<konu>/og.png` | `python3 tools/og-gorsel.py` → `node tools/seo-konu.mjs` |
| **YDS tek kelime sayfaları** (300 sık kelime) | `yds-kelimeleri/<harf>/<kelime>/` | `node tools/yds-kelime-sayfalari.mjs` (sayı: `SAYI`); CI `--kontrol`. Hepsi `noindex` taşır ve site haritasına girmez; dizine harf sayfaları açıktır (`tools/yds-dizin.json`, 29 Aralık 2026) |
| **PDF kelime listeleri** | `yds-kelimeleri/pdf/` | `python3 tools/yds-pdf.py` (sözlük değişince) |
| **Günün kelimesi** | YDS kelimeleri ana sayfası | kelime sayfası üreticisi yazar; tarih Türkiye saatine göre |
| **YDS ve YÖKDİL 2027** tarihleri, kalan gün, 8 haftalık plan | `yds-2027/` | elle; ÖSYM takvimi değişirse tabloyu güncelle |
| **YDS puan hesaplama** | `yds-puan-hesaplama/` | elle (doğru × 1,25; A 90+, B 80+, C 70+, D 60+, E 50+) |
| **Tekrar hatırlatma çubuğu** | bütün statik sayfalar | `kurulum.js`: bu tarayıcıda tekrar zamanı gelen kelime varsa üstte çıkar |
| Uygulamaya **kelime bağlantısı** | `?kelime=abandon` | `app.js` açılış bloğu: YDS sözlüğünü o kelimeyle açar |

Ölçüm olayları: `islem:pdf_indir`, `islem:yazdir`, `donus:goster`, `donus:tikla`; kelime sayfaları `web-yds-kelime` türüyle sayılır.

**Bilinçli olarak yapılmayanlar:** (1) Günlük bildirim: sunucu (abonelik kaydı, VAPID anahtarı, zamanlayıcı) gerektirir; VPS'te ortak ölçüm servisinin yanına kurulmalı. (2) `app.js`'i modüllere bölme (kelime verisi 24 Aralık 2026'da `veri/kelime.js`'e ayrıldı, kod tek dosyada kaldı): ölçümde 4 kat yavaş işlemcide bile açılış ~0,9 sn, asıl maliyet ilk ziyaretteki ~3,2 MB (gzip) indirme. Aramadan gelenler statik sayfalara düştüğü ve bu sayfalar `app.js` yüklemediği için öncelik düşük; ekran verilerini (GU, STX, DLG, IDD, WRT…) ihtiyaçta yüklemek ayrı ve testli bir iş.

## Arama görünümü ve uygulama olarak kurma (4 Aralık 2026)

**Neden:** Search Console (son 28 gün, 3 Aralık) konu sayfalarının 160 gösterim alıp hiç tıklanmadığını, popüler konularda 50–90. sırada kalındığını gösterdi. Aramalar Türkçe kalıplarla geliyor: "past continuous konu anlatımı", "must have to farkı", "can ne demek", "already nerede kullanılır".

- **Başlık ve açıklama:** `tools/seo-konu.mjs` 193 konu sayfasının başlığını "<Konu> Konu Anlatımı: <Türkçe adı> | A1 İngilizce" (karşılaştırma konularında "<Konu> Farkı ve Konu Anlatımı") biçimine, açıklamasını "<konu> nedir / ne demek, nasıl kullanılır?" ile başlayan kısa cevaba çevirir. Karşılaştırma konuları `FARK` listesinde.
- **Kısaca kutusu:** Sayfanın başında 1–3 maddelik kısa cevap. Gösterim alan 12 konuda elle yazıldı (`OZEL`), diğerlerinde bölümlerin ilk cümlelerinden üretilir.
- Betik tekrar çalıştırılabilir; CI `node tools/seo-konu.mjs --kontrol` ile sayfaların güncel olduğunu denetler. Konu sayfası değişince `node tools/seo-konu.mjs` çalıştır (sitemap `lastmod` da güncellenir).
- **Uygulama olarak kurma (PWA):** `kurulum.js` bütün sayfalarda (uygulama, dilbilgisi, YDS kelimeleri, Hakkında, Geri bildirim) service worker'ı kaydeder; tarayıcı kurmayı önerebiliyorsa üst çubukta "Uygulamayı yükle" düğmesini gösterir (telefonda ⬇ simgesi). iPhone / iPad'de düğme "Paylaş › Ana Ekrana Ekle" yönergesini açar. Statik sayfalar da manifesti bağlar, yani konu sayfasından da kurulabilir.
- **Kurulum ölçümü:** `olcum.js` → `dkOlay(ad)` ile yalnız olay adı gider: `kurulum:teklif`, `kurulum:tikla`, `kurulum:kabul`, `kurulum:red`, `kurulum:tamam` (tarayıcı menüsünden kurulsa da), `kurulum:ios_yardim`, `kurulum:kurulu_acilis`. Manifestte `start_url` `./?utm_source=pwa` (kimlik `id: ./` ile eskisiyle aynı), bu yüzden kurulu açılışlar ölçüm panelinde "pwa" kaynağıyla görünür. Red cevabından sonra düğme 14 gün gösterilmez.

## Kullanım ölçümü (25 Kasım 2026)

Ölçüm Google Analytics'ten (izne bağlıydı, kimlik hiç girilmemişti) ortak ölçüm servisine (olcum.ysfdurak.com, ysfdurak.com → `sunucu/olcum`) geçti. `olcum.js` yalnız `ingilizce-atolyesi.ysfdurak.com` adresinde servisin betiğini yükler; uygulama her bölüm değişiminde `dkScreen(bölümAdı)` çağırır, yalnız bölüm adı gider (ünite kimliği, kelime, cevap gitmez). Çerez yok, izin penceresi yok, DNT/GPC'ye uyulur, `?olcum=kapat` ile o tarayıcıda kapanır. CSP (`_headers`) yalnız `script-src` ve `connect-src` için bu adrese açık. Panel: olcum.ysfdurak.com/yonetim → İngilizce Atölyesi.

## Portföydeki yeri

Yusuf Durak ürün kapsamını, seviye bazlı öğrenme akışını ve sınav hazırlığı bölümünü belirledi. Kod ve öğrenme içeriği yapay zekâ desteğiyle geliştirildi.

HTML, CSS ve JavaScript ile hazırlanan statik uygulama derleme gerektirmez. Çalışma akışı `app.js`, kelime verisi `veri/kelime.js` dosyasında (değişince `node tools/kelime-surum.mjs --yaz` ve `node tools/csp-ozet.mjs --yaz`), tanıtım `tanitim/` altında, statik içerik sayfaları `dilbilgisi/` ve `yds-kelimeleri/` altında bulunur. Service worker ve web manifesti PWA desteğini sağlar.

## English

**İngilizce Öğrenme Atölyesi** (English Learning Workshop) is an A1–C2 English learning and YDS, e-YDS and YÖKDİL exam-prep app for Turkish speakers. It runs in the browser without an account.

- **Try it:** https://ingilizce-atolyesi.ysfdurak.com/?lang=en — explanations, feedback and exam prep are in Turkish, so the interface stays in Turkish; `?lang=en` opens a guide that explains each section, with small English labels under the menus.
- **Content:** a daily plan built from goal, daily time and level; 75 themed units and 193 grammar topics; over 15,000 words and collocations; 155 stories and 175 dialogues; FSRS-6 spaced review shared by words, grammar topics, idioms and wrong answers; original YDS, e-YDS and YÖKDİL practice tests and a 4,702-entry exam glossary.
- **Privacy:** progress stays in the browser and can be backed up to a file; installable on a phone (PWA).
- **Stack:** static HTML, CSS and JavaScript with no build step (`app.js`, service worker, web manifest).

## Yerelde çalıştırma

Depo kökünde şu komutu çalıştır.

```sh
python -m http.server 8000
```

[Uygulamayı](http://localhost:8000/) veya [tanıtım sayfasını](http://localhost:8000/tanitim/) aç. Canlı adres **ingilizce-atolyesi.ysfdurak.com** (Cloudflare Workers, `main` dalına her push'ta otomatik yayın; ayarlar `wrangler.jsonc`). Eski GitHub Pages adresi açık kalır; `tasima.js` ziyaretçiyi ilerlemesiyle birlikte yeni adrese gönderir.

## Kayıtlar, içerik ve lisans

İlerleme tarayıcıda saklanır. Profil üzerinden yedek alabilir ve önceki sürümlerin yedeklerini yükleyebilirsin. İçerik beta aşamasında ve kapsamlı öğretmen incelemesi bekliyor. Denemeler uygulamaya özel hazırlandı. Lisans aşağıda; üçüncü taraf kaynak koşulları için [UCUNCU-TARAF.md](UCUNCU-TARAF.md) dosyasına bak.

## Lisans

Bu proje [PolyForm Shield 1.0.0](LICENSE.md) lisansıyla yayınlanır. Kaynak kodu açıktır, ancak resmi anlamda bir "açık kaynak" lisansı değildir.

- **Serbest:** Kişiler, okullar ve şirketler kendi işlerinde ücretsiz kullanabilir, değiştirebilir ve kendi bilgisayarlarına ya da sunucularına kurabilir. İzin almak gerekmez.
- **Yazılı izin gerekir:** Yazılımı satmak, adını değiştirip ürün gibi sunmak ya da bununla (ücretsiz olsa bile) rakip bir ürün veya hizmet sunmak.
- **Garanti yok:** Yazılım olduğu gibi sunulur. Bağlayıcı olan İngilizce lisans metnidir.
- Üçüncü taraf bileşenler kendi lisanslarına tabidir.
- Kelime listeleri gibi üçüncü taraf kaynaklar ve koşulları: [UCUNCU-TARAF.md](UCUNCU-TARAF.md).

**Kurumda kurulum:** iç ağdaki bir web sunucusuna (IIS, nginx) açılan statik paket; Docker, veritabanı ve hesap gerekmez, ölçüm ve dış istek yoktur. Paket: [Releases](https://github.com/ysfdurak/ingilizce-ogrenme-atolyesi/releases) (`kurum-YYYY-AA-GG`), rehber: [docs/KURUMA_HAZIR.md](docs/KURUMA_HAZIR.md).

Kurumunuzda kullanıyorsanız haber verirseniz sevinirim: kurulumda yardımcı olabilir, kurumunuza özel ihtiyaçları birlikte değerlendirebiliriz. İletişim: iletisim@ysfdurak.com

### License (English)

Released under [PolyForm Shield 1.0.0](LICENSE.md). The source is available, but this is not an OSI "open source" licence.

- **Free:** individuals, schools and companies may use it in their own work, change it and run it on their own computers or servers. No permission needed.
- **Needs written permission:** selling it, rebranding it as a product, or providing a product or service that competes with it (even free of charge).
- **No warranty:** provided as is. The English licence text is binding.
- Third-party components keep their own licences.
- Third-party sources such as word lists and their terms: [UCUNCU-TARAF.md](UCUNCU-TARAF.md).

Using it in your organisation? I'd be glad to hear from you: I can help with setup and look at your organisation's needs together. Contact: contact@ysfdurak.com
