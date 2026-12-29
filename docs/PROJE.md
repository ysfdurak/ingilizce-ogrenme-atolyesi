# İngilizce Atölyesi: proje rehberi (yaşayan doküman)

Bu doküman projeyi kodu açmadan anlatabilmen, mülakatta savunabilmen ve kodda değişiklik yapabilmen için yazıldı. Her kod değişikliğinde aynı commit'te güncellenir. Mülakat kartı ayrı: [MULAKAT.md](MULAKAT.md). İngilizce tanıtım turu: [INGILIZCE-TUR.md](INGILIZCE-TUR.md).

## 0. Nasıl okunur

| Katman | Süre | Okunacak bölümler |
|---|---|---|
| Özet | 15 dk | 1, 2, 3, 9 |
| Tur | 1 saat | + 4, 5 (5.1 tekrar motoru), 7 |
| Derin | birkaç oturum | + 5.2–5.6, 7a–7c, 10–11a |

İlerleme tablosu (doldurdukça işaretle):

| Bölüm | Okudum | Kendi cümlemle anlattım | Bozup düzelttim |
|---|---|---|---|
| 5.1 Tek tekrar motoru | ☐ | ☐ | ☐ |
| 5.2 Otomatik not | ☐ | ☐ | ☐ |
| 5.3 Bugün planı | ☐ | ☐ | ☐ |
| 5.4 Ders akışı | ☐ | ☐ | ☐ |
| 5.5 A1 çekirdek | ☐ | ☐ | ☐ |
| 5.6 Sınav merkezi | ☐ | ☐ | ☐ |
| 5.7 Kurdurma ve geri getirme | ☐ | ☐ | ☐ |
| 7 Testler | ☐ | ☐ | ☐ |

## 1. Bir bakışta

| | |
|---|---|
| **Ne** | Türkçe konuşanlar için A1–C2 İngilizce öğrenme ve YDS, e-YDS, YÖKDİL hazırlık uygulaması |
| **Kimin için** | Kendi başına çalışan yetişkin; sınava hazırlanan akademisyen ve kamu çalışanı |
| **Canlı** | https://ingilizce-atolyesi.ysfdurak.com/ (İngilizce tur: `?lang=en`) |
| **Depo** | https://github.com/ysfdurak/ingilizce-ogrenme-atolyesi |
| **Tür** | Statik (sunucu yok), Cloudflare Workers statik varlık, PWA |
| **Veri** | Yalnız tarayıcıda (`localStorage`, anahtar `kv1`); dosyaya yedek |
| **Durum** | [DURUM.md](../DURUM.md) |

İçerik: 75 tema ünitesi, 193 dilbilgisi konusu, 15.000'den fazla kelime ve kalıp, 165 hikâye, 175 diyalog, 1.622 özgün sınav sorusu, 4.702 kayıtlı YDS sözlüğü.

## 2. Sorun ve kullanıcının kararları

**Sorun:** İngilizce uygulamalarının çoğu ya oyun gibi kelime ezberletir ya da sınav sorusu yığar. Türk öğrencinin asıl ihtiyacı (hatanın nedenini Türkçe anlamak, öğrendiğini unutmamak, sınavda süreyi yönetmek) dağınık kalır.

**Ürün sahibinin (senin) kararların:**
- Hesap yok, veri cihazda: gizlilik yüksek, kurulum sıfır. Bedel: cihaz değişince yedek dosyası gerekir.
- YDS/YÖKDİL bölümü öncelikli; sorular özgün, ÖSYM sorusu kopyalanmaz.
- Arayüz Türkçe kalır; İngilizce okuyana yalnız tanıtım turu (`?lang=en`).
- Bildirim sunucusu kurulmaz (Aralık 2026): kişisel veri ve bakım yükü getirir; yerine takvim hatırlatıcısı ve geri dönüş ölçümü (bkz. 2a).
- Bütün tekrar tek motorda (Aralık 2026): kelime, dilbilgisi, deyim ve yanlış sorular aynı kurala bağlı.
- A1 kelime listesi çekirdek + ek paket; Cambridge ve Oxford yalnız referans, liste açık lisanslı CEFR-J'den.

### 2a. Öğrenme deneyimi incelemesi (8 Aralık 2026)
Kullanıcı gözüyle incelemede iki kök sorun bulundu: tekrar üç ayrı kurala bölünmüştü (doğru öğrenilen dilbilgisi konusu bir daha gelmiyordu) ve "neredeyim" sorusuna dört ekran farklı sayı veriyordu. Bulgular ve kararlar Claude Doc'ta ("İngilizce Atölyesi: Öğrenme Deneyimi Analizi ve İyileştirme Önerileri"); uygulanan değişiklikler PR #27.

## 3. Mimari ve veri akışı

```mermaid
flowchart LR
  T[Tarayıcı] -->|ilk açılış| CF[Cloudflare Workers<br/>statik dosyalar]
  CF --> IDX[index.html<br/>hazır ilk ekran]
  IDX -->|ilk boyamadan sonra| JS[config.js · ts-fsrs · tekrar.js · cekirdek.js · veri/kelime.js · app.js]
  JS -->|ilk etkileşimde| VERI[veri/*.js<br/>dilbilgisi, okuma, konuşma…]
  JS -->|sınav ekranında| EXB[exb.js soru bankası]
  JS -->|gerekince| YDS[veri/yds.js sözlük]
  JS <--> LS[(localStorage kv1)]
  JS -->|yalnız olay adı| OLC[olcum.ysfdurak.com]
  SW[sw.js service worker] -. çevrimdışı önbellek .- JS
```

Sunucu yok: her şey tarayıcıda çalışır. Cloudflare yalnız dosyaları dağıtır. Ölçüme kelime, cevap ya da kimlik gitmez; yalnız ekran ve olay adı.

### 3a. Veri modeli (tek nesne: `S`)

| Alan | Ne tutar | Örnek |
|---|---|---|
| `S.sr['kelime\|tür']` | Kelimenin FSRS kartı | `{b:4, due:1733…, w:1, r:5, f:{s:12.4, d:5.1, st:2, n:5, l:1, lr:…}}` |
| `S.kart['tür\|kimlik']` | Kelime dışı her şeyin FSRS kartı | `'g\|a1-01'` (dilbilgisi konusu), `'gq\|a1-01\|3'` (yanlış soru), `'i\|break the ice'`, `'x\|k001\|-1'` (deneme yanlışı) |
| `S.gr[ünite]` | Dilbilgisi ünitesi en iyi puanı | `{best:90,last:90,at:…}` |
| `S.mt['st\|hikâye']` | Metin tekrarı (7/30 gün) | `{n:0,due:…}` |
| `S.gm` | XP, günlük olaylar, rozetler | `ev['2026-12-08']={kel:1,rv:1}` |
| `S.streak, S.last, S.dond` | Seri ve haftalık dondurma | `S.dond` = kullanıldığı haftanın pazartesisi |
| `S.hd` | Hedef (YDS, sınav tarihi, puan, YÖKDİL alanı) | `{w:'yds',st:'yok',sp:70,sf:'saglik'}` |

FSRS kartındaki `f.s` **kararlılık**tır: hatırlama olasılığının %90'a düşmesine kadar geçen gün. `f.d` zorluk (1–10), `f.l` unutma sayısı. `b` (0–6) eski "kutu" değeridir; artık kararlılıktan hesaplanır ve "öğrenildi" sayımı (`b>=4` ≈ 7 gün) için kullanılır.

**Neden tek nesne?** Yedek dosyası ve adres taşıma (`tasima.js`) tek bir JSON'u taşır. Bedel: büyüdükçe her kayıtta bütün nesne yazılır (bugün birkaç yüz KB, sorun değil).

## 4. Teknoloji seçimleri

| Seçim | Neden | Elenen alternatif ve nedeni |
|---|---|---|
| Derlemesiz HTML/CSS/JS | Bağımlılık ve derleme adımı yok, her dosya doğrudan yayında | React/Vite: bu boyutta getirisi düşük, derleme hattı ister |
| Cloudflare Workers (statik) | Ücretsiz, küresel dağıtım, `_headers` ile CSP | GitHub Pages: başlık ayarı yok (eski adres yönlendiriyor) |
| FSRS-6 (`ts-fsrs`, MIT) | Her öğe için ayrı kararlılık ve zorluk; açık kaynak, araştırmayla doğrulanmış | Leitner kutuları: kolay ve zor kelime aynı takvimde döner; SM-2: tek "kolaylık" çarpanı, aşırı tekrar |
| `localStorage` | Hesapsız, gizli, çevrimdışı | IndexedDB: daha büyük veri için gerekirdi; sunucu + hesap: gizlilik sözünü bozar |
| Tarayıcı seslendirmesi (Web Speech) | Ücretsiz, çevrimdışı | Kayıtlı ses: telif ve depolama; bulut TTS: maliyet ve anahtar |
| Takvim hatırlatıcısı (.ics) | Sunucusuz, izin istemez | Web Push: VAPID anahtarı, abonelik kaydı (kişisel veri), zamanlayıcı izleme |

## 5. Kod turu

### 5.1 Tek tekrar motoru

**Neden var:** Eskiden üç kural vardı: kelime FSRS, dilbilgisi/deyim/diğer sabit 10 dk–1–3–7–21 gün. Dilbilgisinde yalnız yanlış soru kuyruğa giriyor, beş doğrudan sonra siliniyordu. Sonuç: %100 ile bitirilen konu hiç geri gelmiyordu.

**Kavram:** Depoda FIFO ile ilk giren mal önce çıkar; tekrar motorunda ise "son kullanma tarihi" en yakın olan önce gelir. Her öğenin kendi raf ömrü (kararlılık) var; ürünü her "denetlediğinde" (doğru cevap) raf ömrü uzar, bozuk çıkarsa (yanlış) kısa sürede yeniden denetlenir.

```mermaid
flowchart TD
  C[Cevap] --> N[Not: soru türü + süre<br/>SRF.not]
  N --> P[SRF.puanla<br/>FSRS-6 zamanlayıcı]
  P --> K[(S.sr / S.kart<br/>due, kararlılık)]
  K --> D{due <= şimdi?}
  D -->|evet| RV[Bugünkü tekrar oturumu]
  D -->|hayır| B[Bekler]
```

**İçeride ne oluyor** (`app.js`, "Tek tekrar motoru"):

```js
function kRec(k,ok,tip){if(!k)return;const Q=KS(),c=Q[k]||(Q[k]={b:0,due:0,w:0}),now=Date.now();c.r=(c.r||0)+1;if(!ok)c.w=(c.w||0)+1;
 if(!(typeof SRF!=='undefined'&&SRF.hazir()&&SRF.puanla(c,ok,now,S.rr,kNot(ok,tip)))){c.b=ok?Math.min(6,(c.b||0)+1):0;c.due=now+(ok?IV[c.b]:0)}
 if(!ok)c.due=now+6e5;save()}
```
- `KS()` kart deposunu (`S.kart`) verir; kart yoksa boş kart açılır.
- `c.r` tekrar sayısı, `c.w` yanlış sayısı.
- `SRF.puanla` FSRS'i çağırır ve kartı yerinde günceller; kütüphane yüklenemediyse eski kutu kuralına düşülür (yedek yol).
- Yanlışta kart 10 dakika sonraya çekilir (`6e5` ms): aynı oturumda yeniden sorulabilsin.

Göç (`kGoc`): eski kuyruklar (`S.grq`, `S.idq`, `S.rq`) bir kez karta çevrilir; eski kutu basamağı `b` olarak verilir, FSRS'in içe alma kuralı onu kararlılığa çevirir. Eski kayıtlar silinmez (geri dönüş için). %80 ile bitmiş üniteler için konu kartı 1–7 gün arasına dağıtılarak açılır (hepsi aynı güne yığılmasın).

Dilbilgisinde birim **konu**dur: `g|ünite` kartı vadesi gelince `gKonuSoru()` ünitenin çeviri olmayan rastgele bir sorusunu seçer. Aynı soruyu ezberlemek ölçülmez.

**Karar ve sonucu:** Tek motor → Tekrar ekranında tek düğme, tek sayı. Bedel: göç kodu ve testi; "5 doğrudan sonra listeden çıkma" davranışı bitti (kartlar aralığı uzayarak kalır).

**Yanlış / doğru:**
```js
// Yanlış: her bölüm kendi kuyruğunu kurar, doğru bilineni siler
if(ok){e.s++;if(e.s>=5)delete Q[k]}
// Doğru: aynı motora yaz, aralık FSRS'ten
kRec('gq|'+uid+'|'+i, ok)
```

**Kendin dene:** Uygulamayı aç, F12 → Console: `Object.keys(S.kart).slice(0,10)` ve `rvCounts()`.

**Kontrol soruları:**
<details><summary>Konu kartı neden her seferinde farklı soru sorar?</summary>Aynı soruyu ikinci kez bilmek ezber olabilir; konuyu bildiğini ölçmek için yeni soru gerekir.</details>
<details><summary>Yanlış cevapta kart neden FSRS'in verdiği tarihe değil 10 dakika sonraya konur?</summary>FSRS kısa süreli tekrar kapalı (`enable_short_term:false`); oturum içi yeniden sorma uygulamanın işidir.</details>

### 5.2 Otomatik not (`tekrar.js` `not()`)

FSRS dört not bekler (Again, Hard, Good, Easy). Anki bunu öğrenciye sorar; burada soru türü ve süreden türetilir:

| Durum | Not | Neden |
|---|---|---|
| Yanlış | 1 Again | unutuldu |
| Çoktan seçmeli doğru | 2 Hard | tanımak hatırlamaktan kolay; kararlılığı şişirmesin |
| Yazarak doğru | 3 Good | gerçek hatırlama |
| Yazarak, 5 sn'den hızlı doğru | 4 Easy | akıcı hatırlama |

`HIZLI_MS = 5000` tahmini bir sabittir [doğrulanacak: gerçek kullanımda cevap süresi dağılımına bakılmalı]. Ders içi ilk sınama (tanıtımdan hemen sonraki soru) zamanlamaya yazılmaz (`award()` içinde `ic`): ilk not dersin yazma adımından gelir.

### 5.3 Bugün planı (`planSteps()`)

Sıra: **Tekrar → Yeni kelimeler → Cümle kur → Ünite → Uygula (hikâye ya da 7/30 gün sonra yeniden okuma) → hedefe özel adım (YDS denemesi vb.)**. Her adımın `m` (dakika) değeri plan başlığında toplanır.

Tekrar borcu (`yeniKota()`): bekleyen tekrar günlük yeni hedefin 3 katını aşarsa yeni kelime yarıya, 5 katını aşarsa sıfıra iner. Benzetme: rampada bekleyen mal varken yeni sipariş kabul etmemek.

Seri (`seriGuncelle()`): dün çalışılmadıysa ve bu hafta dondurma kullanılmadıysa seri korunur. Kalıcı kelime: kararlılık ≥ 21 gün.

### 5.4 Ders akışı (`lessonPlan()`, `runStep()`)

Yeni kelime için: tanıtım → (araya bir başka kelimenin sorusu) → çoktan seçmeli → yazma. Vadesi gelen kelimeler rastgele türde (seçme, yazma, dinleme, dikte, boşluk) araya karılır. Yanlış cevap 2–4 adım sonra yeniden sorulur; dinlemede kaçırılan kelime başka bir cümlede ve başka bir sesle gelir (`lnew`, `altSent`).

### 5.5 A1 çekirdek ve ek paketler

`tools/a1-cekirdek.py` A1 kayıtlarını ikiye ayırır: ünite kelimeleri (`u`, 241) + ünitede olmayan çok sık kelimeler (`s`, 281, wordfreq Zipf ≥ 5,5). Kalan 725 kelime tema paketidir. Saf sıklık kullanılmadı: carrot, waiter, cloudy gibi somut kelimeler sıklıkta düşük ama A1'de gerekli. `wEk(w)` günlük derste ek kelimeyi dışarıda tutar (`nwHavuz`), konu seçilince serbest bırakır; YDS hedefinde somut temalar da eke geçer.

### 5.6 Sınav merkezi

- `exSure()`: her soru ekranında geçen süre o sorunun hanesine eklenir; sonuçta tür başına dk/soru ve "80 soru 180 dakikaya sığar mı" notu (soru başı 2,25 dk).
- `exTahmin()`: son üç denemenin aralığı; hedef puan için gereken doğru (puan = doğru × 1,25).
- `exAlanKelime(f)`: seçilen YÖKDİL alanının sorularında diğer alanlara göre öne çıkan 60 sınav kelimesi (örnek sağlık: patient, chronic, medication, symptom…).
- Deneme yanlışları `x|soru` kartı olarak tekrar motoruna girer (yanlış defteri).

### 5.7 Kurdurma ve geri getirme

**Neden var:** Aramadan gelen ziyaretçi bir konu sayfasını okuyup gidiyordu; kurma düğmesi bağlamsız duruyordu. Geri dönüşün en güçlü nedeni "yarın seni bekleyen bir şey olması"dır.

**İçeride ne oluyor:**
- `kurulum.js` her sayfada çalışır; `window.dkKur` ile uygulamaya "kurulabilir mi / kur" kapısı açar. Ders sonunda `kurKart()` bunu kullanır.
- Konu ve kelime sayfasında `listeDugmesi()` doğrudan `localStorage`'daki `kv1` kaydına yazar: konu için `kart['g|a1-05']` (yarın vadeli), kelime için `sr['hamper|verb'].q=1`. Uygulama açılınca bunları kendi motorunda görür.
- Paylaş hedefi: manifestteki `share_target` metni `?paylas=1&text=…` olarak getirir; `payBul()` önce 2-3 kelimelik kalıp, sonra en üst seviyeli içerik kelimesini seçer (I, the gibi işlev kelimeleri atlanır).
- Arka planda simge sayısı: service worker `localStorage` okuyamaz. Sayfa vade zamanlarını `ia-durum` önbelleğine yazar (`vadeYaz()`), `sw.js` `periodicsync` olayında sayar ve `setAppBadge` çağırır. Yalnız kurulu uygulamada ve Chrome'un izin verdiği sıklıkta çalışır.
- Toparlama (`toparla()`): 3+ günlük aradan sonra hatırlama olasılığı en düşük 10 öğe bugün kalır, diğerlerinin vadesi günde 15 olacak şekilde ileri alınır. Benzetme: tatil dönüşü birikmiş siparişleri tek vardiyaya yığmak yerine öncelik sırasıyla günlere dağıtmak.
- Günün kelimesi (`gununKelimesi()`): hedef YÖKDİL ise alanın 60 kelimesi (`alan-kelimeleri.js`, soru bankasından bir kez hesaplanır), YDS ise sıklığı en yüksek 600 sınav kelimesi, değilse seviyenin çekirdek kelimeleri; gün numarasına göre seçilir, öğrenilmiş olanlar atlanır.

**Yanlış / doğru:** Kurma önerisini sayfa açılır açılmaz göstermek ziyaretçinin henüz değer görmediği anda istemektir; doğrusu ilk ders bittiğinde, "yarın tekrarların hazır" cümlesiyle sormaktır.

**Kontrol soruları:**
<details><summary>Service worker neden localStorage'dan okumuyor?</summary>Service worker'da localStorage yoktur; yalnız Cache ve IndexedDB vardır. Bu yüzden sayfa yalnız vade zamanlarını önbelleğe yazar.</details>
<details><summary>Toparlama FSRS'i bozmaz mı?</summary>Vade ileri alınan kartın hatırlama olasılığı biraz daha düşer; FSRS bir sonraki cevapta bunu hesaba katar. Bedel küçük, kazanç (öğrencinin geri gelmesi) büyük.</details>

### 5.8 İçerik genişletme ve kural tabanlı yazma kontrolü

**Neden var:** A1'de az hikâye ve az "sık hata" seti vardı; yeni başlayan, bildiği kelimelerle okuyacak metin bulamıyordu. B1 ve B2 dinleme listesi sınava hazırlanan için kısa kalıyordu. Yazma ekranındaki "Hızlı kontrol" yalnız biçime (kelime sayısı, büyük harf) bakıyordu.

**Ne eklendi (Aralık 2026):**
- A1: 10 hikâye (`veri/okuma.js` STORIES, a1h01–a1h10), 6 sık hata seti (`app.js` ERU, h19–h24: do/does, he/she, a/an ve çoğul, in/on/at zaman, have/there is, kelimesi kelimesine çeviri), 4 kalıp seti (`veri/beceri.js` COL, k50–k53), 2 telaffuz seti (PRU, p19 ʃ/tʃ, p20 -teen/-ty).
- B1 ve B2: 10'ar dinleme (`veri/konusma.js` LSD, x-b1-01…10, x-b2-01…10): otel, spor salonu, ev arkadaşı, iş görüşmesi, uzaktan çalışma, sahte yorumlar gibi gündelik ve iş konuları.
- Yazma: `wrHata()` Türklerin en sık yaptığı 15 kalıp hatasını düzenli ifadeyle yakalar ve ilgili "Sık hatalar" setini işaret eder; `wrKalip()` görevin kalıplarından kaçını kullandığını sayar.

**İçeride ne oluyor:** İçerik yazımında bir Python betiği (oturum dışı) yeni öğeleri JSON olarak dizinin sonuna ekledi; dizinin bitişi köşeli parantez eşleştirilerek bulundu (dizelerin içindeki `]` atlanır). Yazma kontrolünde her kural `[desen, açıklama, set]` üçlüsü: örneğin `/\b(he|she|it) (don't|do not)\b/i` "He don't work" cümlesini yakalar.

**Karar ve sonucu:** Yapay zekâ ile değerlendirme yerine kural seçildi: bağlantı, hesap ve maliyet gerektirmez, sonuç her seferinde aynıdır. Bedeli: yalnız kesin yanlış kalıplar yakalanır, cümlenin anlamı ve bütün dilbilgisi değerlendirilmez. Bu yüzden ekranda "metnin bütün dilbilgisini değerlendirmez" yazar.

**Yanlış / doğru:** "a" + ünlüyle başlayan kelime kuralı tek başına "a university" cümlesinde yanlış alarm verir. Doğrusu, "yu" diye okunan kelimeleri (uni-, use-, one, eu-) istisna tutmaktır; test hem doğru cümlelerde alarm çıkmadığını hem yanlışların yakalandığını denetler.

**Kendin dene:** `python3 tests/icerik_yazma_test.py "$(which google-chrome)"`; beklenen çıktı `10/10`. Yazma ekranında "i am agree" yazıp Kontrol et'e bas: ⚠️ ile başlayan satır çıkmalı.

**Kontrol soruları:**
<details><summary>Dikte cümlesi neden satırla karşılaştırılıyor?</summary>Dikte, satır seslendirilip öğrencinin yazdığıyla karşılaştırılır; cümle o satırda geçmiyorsa öğrenci duymadığı bir cümleyi yazmaya çalışır. Test bunu içerik eklenirken yakalar.</details>
<details><summary>Kural yanlış alarm verirse ne olur?</summary>Öğrenci doğru cümlesinin yanlış olduğunu düşünür; güven kaybı yanlışı kaçırmaktan daha pahalıdır. Bu yüzden kurallar yalnız kesin yanlış kalıplardan seçildi.</details>

### 5.9 Sınavda adım adım çözüm ve cümle parçalama

**Neden var:** Rakip YDS uygulamaları "doğru cevap B" ve kısa bir açıklama verir. Sınav adayının asıl ihtiyacı, B'ye nasıl gidileceğini ve çeldiricinin neden yanlış olduğunu görmektir.

**Kavram:** Bir dil modeli tarayıcıda çalışamayacak kadar ağırdır (yüzlerce MB). Bu yüzden çözümlemeyi **bir kez, geliştirme sırasında** yapıyoruz ve sonucu düz veri olarak yayınlıyoruz. Benzetme: depoda her siparişte raf haritası çizmek yerine haritayı bir kez çizip duvara asmak.

**İçeride ne oluyor:**
1. `tools/sinav-analiz.py`, `exb.js`'teki her soruyu spaCy (`en_core_web_sm`) ile çözümler: ana fiil, özne, yan cümleler ve fiilin zamanı (`zaman_adi()`, yardımcı fiillere bakarak "Past Perfect", "would have + V3" gibi adlar üretir).
2. Boşluklu sorularda her şık cümleye yerleştirilir ve yeniden çözümlenir; yanlış şıkkın zamanı, bağlaç ilişkisi, olumsuzluğu ve niceleyicisi doğru şıkla karşılaştırılır (`fark_en()`). Türkçe şıklarda düzenli ifadeler kullanılır (`ozellik_tr()`: rağmen, için, -se, değil…).
3. Sonuç `exb-ek.js`'e yazılır (~750 KB): `ip` (ipuçları), `ta` (taktik etiketleri), `se` (şık notları), `cp` (cümle yapısı). Uygulama bunu yalnız çözüm düğmesine basılınca yükler (`exEkYukle()`).
4. `exCozumHTML()` dört adımı çizer: Ne soruluyor → İpuçları → Şıkları ele → Neden bu cevap; altında "Cümleyi parçala".

**Karar ve sonucu:** Emin olunmayan durumda not yazılmaz: yanlış not, notsuzluktan kötüdür. İlk sürümde cümle tamamlama sorularında "zaman farkı" notu her şıkta çıkıyordu ve yanıltıcıydı; kural yalnız kökle çelişen bağlaç ve geçmiş-gelecek uyumsuzluğuyla sınırlandı. Bedeli: 1.750 kaydın yaklaşık 770'inde şık notu var, kalanlarda yalnız ipucu ve açıklama.

**Yanlış / doğru:** Notu tarayıcıda canlı üretmek (her açılışta model indirmek) yerine üretip yayınlamak. Soru bankası değişince `exb-ek.js` eskir; bunu `python3 tools/sinav-analiz.py --kontrol` CI'da yakalar (dosyada `exb.js`'in özeti tutulur).

**Kendin dene:** `python3 tools/sinav-analiz.py` (spaCy gerekir) → "Yazıldı … 1753 kayıt". Uygulamada Sınav merkezi → Dilbilgisi pratiği → bir şık seç → 🪜 Adım adım çözüm.

<details><summary>Neden spaCy'yi tarayıcıya koymadık?</summary>Model ve çalışma zamanı onlarca MB; telefonda yavaş açılırdı. Soru bankası sabit olduğu için sonucu önceden hesaplamak yeterli.</details>

### 5.10 Sınav taktikleri, soru türü raporu, alan çalışması

- **17 taktik** (`EXTK`): her biri adım, sık tuzak ve örnek içerir; kimlikleri analizdeki `ta` etiketleriyle aynıdır. `exTkSorular(id)` o etiketi taşıyan soruları bulur, `exTkBasla()` 10 soruluk set kurar, başarı `S.ex.tk`'ye yazılır.
- **Soru türü raporu** (`exrapor`): tür başına doğru oranı ve ortalama süre (hedef 2,25 dk/soru, `EXHEDEF_SN` ms).
- **Zayıf alan denemesi** (`exZayifBasla`): en zayıf iki türden 12 soru + yanlış defterinden (kart deposundaki `x|` kayıtları) vadesi gelen 8.
- **Haftalık program** (`exProgram`): sınav tarihine kalan güne göre; son iki hafta deneme ağırlıklı.
- **İnatçı kelimeler** (`exInatci`): yanlış sorularda iki kez geçen (`S.ex.iw`) ya da tekrarda en az üç kez unutulan sınav kelimeleri; soru ekranında 🔥.
- **Alan çalışması** (`exalan`): sağlık/sosyal/fen için alan özeti, alana göre okuma, çeviri, paragraf, cloze ve alan kelimeleri. Bu iş için 51 özgün soru yazıldı (`ae*`, `at*`, `aos1`, `ap*`, `al*`). Çözülen tam denemelerin soruları da pratiğe katılır (`exPool`).
- **Sınav düzeni** (`exduzen`): ÖSYM sırası sabit bir tabloda değil, tam denemelerimizin kendisinden okunur (`exDuzen`): tablo ile deneme ayrışamaz. ÖSYM yalnız soruların ~%10'unu herkese açık yayımlar ve sorular ÖSYM'nin eseridir; bu yüzden uygulamaya konmadı, ÖSYM sitesine bağlantı verildi.

### 5.11 İş İngilizcesi, Mülakat İngilizcesi, rol oyunu

- Veri: `veri/is.js` (`ISM` → uygulamada `ISMD`, çünkü `ISM` adı deyim haritasında kullanılıyordu; `MLK`, `MLH`, `ROL`).
- **Rol oyunu** (`rol`): karşı tarafın satırı tarayıcı sesiyle okunur; cevap 🎙️ (Web Speech, `sesDinle`) ya da yazarak alınır; adımın düzenli ifadelerinden biri tutarsa ilerler, tutmazsa ipucu ve örnek cevap gelir. **Kendi yapay zekânla devam et** (`aiIstem`): senaryo ve seviyeye göre hazır istem kopyalanır; uygulama hiçbir yapay zekâ hizmetine bağlanmaz (maliyet yok, hesap yok, veri bizden çıkmaz).
- **Telaffuz** (`sesFark`): hedef cümle ile duyulan metin en uzun ortak alt diziyle hizalanır; anlaşılmayan kelimeler kırmızı ve dinle düğmeli. Puanlama ses düzeyinde değil, kelime düzeyindedir (dürüst ad).
- **Mülakat**: 12 soru (ne soruluyor, iskelet, örnek, kalıplar), kendi cevabını yazıp STAR kontrolü, 10 sık hata, rol oyunu, Aday Atölyesi bağlantısı.
- Bugün planı: hedef "iş" ise B1+ seviyede iş modülleri önerilir.

### 5.12 Kamerayla kelime, doğal ses, seçimli hikâye, dış kaynaklar

- **Kamera** (`kamera`): tesseract.js cihazda çalışır (`vendor/tesseract`, ~7 MB yalnız ilk kullanımda iner). Kütüphanenin kendi seçimi "relaxed SIMD" çekirdeğini de istediği için çekirdek dosyası `ocrSimd()` ile biz seçiyoruz (iki dosya dağıtılır).
- **Doğal ses (deneme)**: `tools/dogal-ses.py` dinleme metinlerini Piper ile seslendirir → `ses/lsd/<id>.ogg` + satır zamanları `ses/lsd.json`. Ses modeli seçimi lisansla yapıldı: Piper seslerinin çoğu ticari olmayan ya da belirsiz lisanslı; seçilen İngiliz kadın sesi CC BY-SA 4.0 (`ses/LISANS.md`). Tek ses olduğu için erkek satırları perde düşürülerek ayrılır. Varsayılan kapalı; dinleme ekranında açılır.
- **Seçimli hikâye** (`secim`): her seçimin üslup ve anlam notu; 3 hikâye.
- **Dış kaynaklar** (`kaynaklar`): BBC, VOA, British Council, TED-Ed, sözlükler. Anadili İngilizce olanların videoları biz üretemediğimiz için bağlantı verilir.

**Burada bir test daha yapalım:** Doğal sesi gerçek bir telefonda dinleyip anlaşılırlığını değerlendir; düşük kaliteli model (16 kHz) seçildi.

### 5.13 Üretim ve kanıt (23 Aralık 2026)

**Neden var:** İncelemede görülen ortak kusur şuydu: uygulama anlamayı ölçüyor, üretimi beyana bırakıyordu. Konuşma görevi "Bu görevi yaptım" düğmesiyle hiç konuşmadan bitiyordu; ünite testindeki dinleme sorusu günler önce dinlenen metni hatırlatıyordu; plan 8 dk yazdığı ünite için iki adım, yani çoğu gün 20 dk'dan fazlasını istiyordu.

**Kavram:** Depoda "saydım" demek ile sayım fişi göstermek arasındaki fark. Tamamlandı bilgisi işin kendi çıktısından gelmeli.

**İçeride ne oluyor:**
- `urtKuyruk()` son çalışılan kelimelerden (`S.sr`, en yeni `lr`) isim, fiil, sıfat ve zarfları seçer. Cümle `S.urt.s['friend|noun']={c,o,r,n,y}` olarak yazılır: `o` kurulduğu gün, `r` son sorulduğu gün, `n:1` kapandı.
- Başka bir gün kelimenin yalnız Türkçesi görünür. Doğruysa kart `award(w,true)` ile, "Hatırlayamadım" ise `award(w,false)` ile tekrar motoruna gider.
- `urtBak()` kelimeyi (düzensiz fiilin geçmiş hâli dahil), en az üç kelimeyi, İngilizce olmasını ve örneğin kopyası olmamasını arar. `wrHata()` uyarır ama engellemez.
- `nxKanit()` konuşma görevinde alt sınırı görevin model cevabından çıkarır (%35, 8–60 kelime).
- `unLQ()` ileriki ünitenin metnini kullanmaz; `m3Ses()` sesi çalar, ses gelmezse soru puandan düşmeden geçilir.
- `unSure()` bugün kalan ünite adımlarının süresini toplar; `planDk()` açıklamada yazan süreyi ("90 dk") plana aynen taşır.

**Karar ve sonucu:** Kontrol cümlenin doğru olduğunu söylemez, işin yapıldığını kanıtlar. Yapay zekâ kullanılsa dilbilgisi de değerlendirilirdi; bedeli sunucu, anahtar ve maliyet olurdu. Ekranda bu sınır yazılıdır.

**Yanlış / doğru:** Rol oyununda `me` kalıbı "time" ve "some" içinde de geçtiği için alakasız cevap kabul ediliyordu. Kısa kalıp `\b` ile sınırlanır; `is_icerik.py` alakasız cümleleri her adımda dener, `uretim_test.py` öğrencinin söyleyebileceği farklı doğru cevapların geçtiğini denetler.

**Kendin dene:** `python3 tests/uretim_test.py "$(which google-chrome)"`

<details><summary>Kelime neden aynı gün değil, başka gün soruluyor?</summary>Aynı gün cümle hâlâ akıldadır; hatırlama ancak araya zaman girince çalışır.</details>

**Burada bir test daha yapalım:** Telefonda gerçek mikrofonla üç cümle söyle; tanınan metin yanlışsa düzeltmenin zor olup olmadığına bak.

### 5.14 Çeviri sorusunda doğru cevap (24 Aralık 2026)

**Neden var:** "Film saat onda bitti." sorusuna "The film ended at 10." yazan öğrenciye "✗ Yanlış" deniyordu. Uygulama cevabı bir kabul listesiyle karşılaştırır; listede yalnız "ten" vardı. Denetimde bilerek denenen 10 doğru çevirinin 10'u da yanlış çıktı.

**Kavram:** Liste bütün doğru cevapları içeremez. Depoda barkodu sistemde tanımlı olmayan ürün "yanlış ürün" değil, "tanımsız ürün"dür. Mesaj da bunu söylemeli.

**İçeride ne oluyor:**
- `grCheck(cevap, kabuller, soru, tür)` iki tarafı da sadeleştirir (`grN`: küçük harf, noktalama, `I'm` → `I am`) ve karşılaştırır.
- `grSayi()` yazıyla sayıyı rakama çevirir: `twenty-five` → `25`, `a hundred` → `100`, `1,250` → `1250`. Asıl hâl de listede kalır; böylece yazım hatası denetimi eskisi gibi çalışır.
- `qFb()` çeviride "Listemizdeki cevapla aynı değil" der ve kabul edilen biçimlerin hepsini gösterir.
- Türkçe klavyedeki `ı` ve `İ` harfi `i` sayılır (`fılm`, `TİCKET`). Aynı eksik açık uçlu cevap denetiminde (`nzE`) de vardı, orada da düzeldi.

**Karar ve sonucu:** Sayı eşitliği yalnız çeviri sorusunda geçerli. Boşluk doldurmada sorulan şey sayının yazılışı olabilir: `fifteen` beklenirken `15` doğru sayılmaz. Uzun rakamda bir hane farkı da "küçük yazım hatası" değildir: `20000` yerine `25000` yanlıştır.

**Bedeli:** Listede olmayan doğru çeviri hâlâ tekrar kuyruğuna düşer. Kelime çalışmasındaki "Aslında doğruydu" düğmesi burada yok; eklenip eklenmeyeceği açık karar.

**Kendin dene:**
```
$ node tools/cevap-kontrol.mjs
Cevap denetimi: 6 örnek doğru hükmü aldı.
Yazma hükmü: 8 örnek doğru.
Dilbilgisi çevirisi: 14 örnek ve ileti doğru.
```

<details><summary>Neden kabul listesini büyütmek yerine iletiyi değiştirdik?</summary>İkisi birbirinin yerine geçmez. Liste büyüse de hep eksik kalır; ileti, eksik kaldığında öğrenciyi yanıltmamalı.</details>

### 5.15 Aramadan gelen konu sayfaları ve derinleştirme (26 Aralık 2026)

**Neden var:** `dilbilgisi/` altındaki 193 konu sayfası uygulamanın vitrinidir: Google'dan gelen kişi önce bunlardan birini okur. Search Console'da (27 Kasım–24 Aralık 2026) bu sayfaların yaklaşık 100'ü "Tarandı, şu anda dizine eklenmiş değil" durumundaydı. Bağlantı yapısı sağlamdı (ana sayfa → konu dizini → konu, her konudan komşularına bağlantı) ve dizine giren ile girmeyen sayfa arasında uzunluk farkı yoktu: hepsi 284–513 kelime ve aynı şablondandı.

**Kavram:** Arama motoru bir sayfayı dizine almak için "bu sayfa, aynı konudaki öteki sayfaların söylemediği ne söylüyor?" diye bakar. Depoda aynı raf etiketinden 193 tane basmak gibidir: hepsi doğru, ama hiçbiri ötekinden ayırt edilmiyor. Çözüm sayfayı uzatmak değil, arayanın gerçekten sorduğu soruyu o sayfada cevaplamaktır.

**İki katman var, ikisi de `tools/seo-konu.mjs`'ten geçer:**

| Katman | Kaynak | Ne üretir |
|---|---|---|
| Başlık, açıklama, "Kısaca" kutusu | betikteki `FARK`, `OZEL`, `ARAMA` listeleri | `<title>`, açıklama, özet kutusu (Kasım 2026) |
| Derinleştirme bölümleri | `tools/konu-ek.mjs` | "Sık yapılan hatalar"dan önce `<section class="ek">` |

Bölüm başlıkları Search Console'daki sorgulardan yazıldı: "can ne demek", "can ile do farkı", "must ile have to farkı", "past continuous zaman zarfları", "despite kullanımı", "discourse markers ne demek". Sayfa elle düzenlenmez; kaynak `konu-ek.mjs`'tir ve `node tools/seo-konu.mjs --kontrol` (CI) sayfa ile kaynağın aynı olduğunu denetler.

**Karar ve sonucu:** 193 konunun hepsi yerine önce gösterim alan sekiz konu derinleştirildi (kullanıcı kararı). Gerekçe: hangi bölüm türünün sıra kazandırdığı bilinmeden aynı kalıbı her sayfaya uygulamak, 300 YDS kelime sayfasının birlikte yayımlanıp 293'ünün kuyrukta kalmasıyla aynı hata olurdu. Bedeli: kalan 185 sayfa şimdilik eski hâlinde. Alıştırma sorusu eklenmedi; soru arama için değil, gelen kişinin kalması için işe yarar ve ayrı kurala (`ysfdurak.com/docs/SORU_YAZMA_KURALLARI.md`) bağlıdır.

**Ölçüm tabanı (27 Kasım–24 Aralık 2026, Search Console):**

| Konu | Gösterim | Ortalama konum | Kelime (önce → sonra) |
|---|---|---|---|
| a1-10 can / can't | 127 | 31,9 | 436 → 761 |
| c1-09 discourse markers | 50 | 8,7 | 571 → 999 |
| a2-13 must / have to | 36 | 27,6 | 428 → 766 |
| a1-06 have got / has got | 31 | 34,5 | 403 → 735 |
| a2-01 past continuous | 24 | 30,1 | 431 → 823 |
| a1-02 subject pronouns | 15 | 16,5 | 438 → 740 |
| c1-03 nominalisation | 13 | 5,9 | 410 → 702 |
| b1-26 although / however / despite | 13 | 46,2 | 437 → 816 |

Üç hafta sonra aynı sekiz sayfanın konumuna ve dizin durumuna bakılır. Konumu iyileşen sayfaların ortak bölüm türü (anlam tablosu, fark tablosu, kullanım listesi) öteki konulara önce uygulanır.

**Kendin dene:** `tools/konu-ek.mjs`'te bir tablo satırına fazladan bir hücre ekle ve `node tools/seo-konu.mjs` çalıştır → "tablosunda sütun sayısı tutmuyor" hatası. Bir sayfada `<section class="ek">` içindeki bir kelimeyi elle değiştir ve `node tools/seo-konu.mjs --kontrol` çalıştır → "1 sayfa güncel değil".

**Mülakatta sorulursa:** "Sayfalarınız neden dizine girmiyordu, ne yaptınız?" Cevap: teknik engel yoktu, sayfalar birbirinden ayırt edilmiyordu. Hepsini birden değiştirmek yerine veriyle seçilen sekiz sayfada, aranan sorulara cevap veren bölümler eklendi ve ölçüm tabanı kaydedildi; sonuca göre yayılacak.

### 5.16 Alt alan adı aramadan düştü: ana sayfa ve şablon sayfalar (29 Aralık 2026)

**Ne oldu:** Search Console'da bu sitenin gösterimi 12 Aralık'ta 45, 13'ünde 36, 14'ünde 4, 16'sından sonra 0. Denetlenen altı sayfanın altısı (ana sayfa, YDS dizini, bir kelime sayfası, üç konu) "Tarandı, şu anda dizine eklenmiş değil". Derinleştirilen can / can't ve discourse markers 28 Aralık'ta yeni hâliyle tarandı, yine alınmadı.

**Elenen nedenler:** noindex, robots.txt, canonical, sayfa getirme hatası, manuel işlem, güvenlik sorunu, kaldırma isteği: hiçbiri yok. 280 kelime sayfasını kapatan değişiklik 15 Aralık akşamı çıktı, düşüş ondan önce.

**Bulunan kusur:** Google sayfayı betik çalıştıktan sonraki hâliyle okur. `app.js` ilk açılışta `#main`'i yeniden çizerken tanıtım metnini ve bütün konu bağlantılarını siliyordu. Kaynak HTML'de 116 kelime ve altı bağlantı varken Google'ın gördüğü sayfada 55 kelime vardı, konu bağlantısı yoktu.

**Kök neden, dürüst hâli:** Bütün alt alan adının birkaç günde birlikte düşmesi tek sayfa hatası değil, Google'ın siteyi bütün olarak yeniden değerlendirmesi gibi görünüyor; tarih Aralık spam ve çekirdek güncellemeleriyle örtüşüyor. Google gerekçe bildirmez, bu yüzden kanıtlanmış değildir. Düzeltilebilen iki etken düzeltildi, dizine dönüş garanti değildir.

| Değişiklik | Nerede | Neden |
|---|---|---|
| Tanıtım `#main`'in dışına, `<section id="tanit">` olarak | `index.html` | Uygulama çizilince silinmesin. Yalnız karşılama kartı ekrandayken görünür (`#main:has(#onquick):not(:has(#boot)) ~ #tanit`); geri gelen kullanıcı görmez, yükleme sırasında kayma yapmaz |
| 300 kelime sayfasının hepsi `noindex` | `tools/yds-dizin.json` boş | Metinlerinin yarıya yakını ortak şablon, kalanı harf sayfalarında zaten var. Harf sayfaları dizine açık |

**Koruma:** `tests/arama_gorunumu_test.py` (CI): betikten sonra en az 150 kelime ve konu bağlantıları, kapalı kelime sayfaları, site haritasında kapalı ya da dosyası olmayan adres yok. Düzeltmeden önce kırmızıydı (14/21).

**5.15'in tabanı hakkında:** 27 Kasım–24 Aralık toplamı düşüşten önceki günleri içeriyordu; sekiz konu derinleştirildiğinde zaten gösterim almıyordu. Karşılaştırma tabanı 16–27 Aralık'tır: sıfır gösterim. Başarı ölçütü konum değil, önce dizine dönmektir.

**Mülakatta sorulursa:** "Trafik düştüğünde ne yaptınız?" Cevap: toplam sayıya değil güne ve alt alan adına göre baktım, düşüşün tek siteden geldiğini gördüm, teknik nedenleri tek tek eledim, sayfayı Googlebot gibi açıp kaynak HTML ile karşılaştırdım. Kesin bilinenle tahmini ayırdım.

### 5a. "Şunu değiştirmek istersem"

| Değişiklik | Dokunulacak yer | Sonra |
|---|---|---|
| Yeni bir tekrar türü | `kSoru()` (soru kurucu), `RQP`/`RVSRC`, kaydı yazan yer `kRec('tür|id',ok)` | `tests/tekrar_motoru_test.py` |
| "Kolay" süre eşiği | `tekrar.js` `HIZLI_MS` | `node tools/fsrs-kontrol.mjs` |
| Bir konu sayfasına bölüm eklemek | `tools/konu-ek.mjs` (sayfanın kendisi değil) | `node tools/seo-konu.mjs`, sonra `--kontrol` |
| Tekrar borcu eşikleri | `yeniKota()` | `tests/tekrar_motoru_test.py` |
| Bugün adımı eklemek | `planSteps()` (adıma `m` ver) | `tests/akis_test.py` |
| A1 çekirdek eşiği | `tools/a1-cekirdek.py` `ESIK` → betiği çalıştır | `--kontrol` |
| Yeni sık hata kuralı | `app.js` `WRHATA` (desen, açıklama, set) | `tests/icerik_yazma_test.py` iyi/kötü cümle listesine ekle |
| Yeni hikâye / dinleme | `veri/okuma.js` STORIES, `veri/konusma.js` LSD (kimlik tekil) | `tests/icerik_yazma_test.py` |
| Soru bankası değişti | `exb.js` → `python3 tools/sinav-analiz.py` | `--kontrol` ve `tests/sinav_konusma_test.py` |
| Yeni rol oyunu / iş modülü | `tools/icerik/is_icerik.py` → `python3 tools/icerik/uret.py is` | `tests/sinav_konusma_test.py` |
| Kelime ekleme, düzeltme (genel sözlük) | `veri/kelime.js` (BASE, PACK, KWX, KWP) | `node tools/kelime-surum.mjs --yaz`, `node tools/csp-ozet.mjs --yaz` |
| Keşfet'te seviyeye göre öne çıkan alanlar | `app.js` `KESFET` | `tests/kesfet_test.py` |
| Çeviride kabul edilen cevap | `veri/dilbilgisi.js` sorunun üçüncü alanı; sayı kuralı `app.js` `grSayi()` | `node tools/cevap-kontrol.mjs` |
| Günlük cümle sayısı | `app.js` `urtHedef()` | `tests/uretim_test.py` |
| Konuşma görevinin alt sınırı | `app.js` `nxEnAz()` | `tests/uretim_test.py` |
| Yeni dinleme metni | `veri/konusma.js` LSD → `python3 tools/dogal-ses.py <model>` | `--kontrol` |
| Önbelleğe giren dosya değişti | `sw.js` `CACHE` adını artır | `node tools/sw-kontrol.mjs` |

## 6. Sunucu ve yayın

Sunucu yok. `main` dalına her birleştirmede Cloudflare Workers derler ve yayınlar (`wrangler.jsonc`, `cf-derleme.yml` bildirimi). Başlıklar `_headers` dosyasında (CSP yalnız ölçüm adresine açık). Ortak altyapı: ysfdurak.com `docs/ogrenme/kitapcik/cloudflare.md`, `pwa-mobil.md`.

**Kurumda kurulum:** statik olduğu için Docker paketi yok; `.assetsignore` dışındaki dosyalar zip'lenir (`kurulum/paketle.sh`), iç ağdaki nginx ya da IIS'e açılır. Örnek sunucu ayarları `_headers` ile aynı CSP'yi taşır ama ölçüm adresini içermez; ölçüm kodu zaten yalnız resmî adreste yüklenir. **Neden Docker değil:** sunucu tarafında çalışan kod yok; nginx imajı eklemek kuruma yalnız bakım yükü getirirdi. Ayrıntı: `docs/KURUMA_HAZIR.md`.

## 7. Testler ve kontroller

| Kontrol | Ne doğrular | Komut |
|---|---|---|
| FSRS katmanı | not kuralı, aralık sırası Hard < Good < Easy, eski kutu göçü | `node tools/fsrs-kontrol.mjs` |
| Cevap hükmü | açık uçlu cevap, yazma ve çeviri: rakam/yazı eşitliği, `ı` harfi, ileti metni | `node tools/cevap-kontrol.mjs` |
| Tek tekrar motoru | göç, karışık oturum, ders içi sınama, tekrar borcu, deneme yanlışı | `python3 tests/tekrar_motoru_test.py` |
| Bugün akışı | plan sırası, Üniteler sekmeleri, bildirim gizlenmesi, seri dondurma, ünite testi, A1 çekirdek, metin tekrarı | `python3 tests/akis_test.py` |
| Üretim ve kanıt | günlük cümle, ertesi gün hatırlama, konuşma görevi kanıtı, rol oyunu kalıpları, sesli ünite testi, plan süresi | `python3 tests/uretim_test.py` |
| Sınav ve hatırlatıcı | soru başı süre, puan tahmini, alan kelimeleri, .ics, geri dönüş olayı | `python3 tests/sinav_ozellik_test.py` |
| Taşıma, dinleme, boş sınav | önceki sürümlerden | `tests/*.py` |
| İçerik denetimleri | CEFR, konu ve YDS kelime sayfaları, soru bankası, A1 çekirdek | `node tools/*.mjs --kontrol`, `python3 tools/a1-cekirdek.py --kontrol` |

Hepsi CI'da (`kontroller.yml`) her PR'da koşar. Chrome testleri Playwright ile yerel bir sunucu açar, `localStorage`'a eski kayıt koyup göçü dener.

**Örneklem (8 Aralık 2026):**

| Adım | Beklenen | Gözlenen | Durum |
|---|---|---|---|
| Yeni kullanıcı "1 dakikalık örnek" | önce 3 kelime tanıtılır | 9 adımlık ders, ilki tanıtım | ✓ |
| Tekrar ekranı, hiç kayıt yok | yön veren boş durum | "İlk tekrarların… Kelime dersine başla" | ✓ |
| Eski kayıtlı kullanıcı | kartlara göç, veri kaybı yok | 6 kart, eski kayıtlar yerinde | ✓ |
| Canlı sürüm | yeni önbellek adı ve dosya | `sw.js` v22, `cekirdek.js` listede | ✓ |
| 390 px bildirim | kaybolunca görünmez | düzeltildi (önce alt menüyü örtüyordu) | ✓ |

### 7a. Ölçülmüş sayılar
- `app.js` gzip ≈ 267 KB, `veri/kelime.js` ≈ 468 KB (24 Aralık 2026; ayrılmadan önce tek dosya 735 KB). İlk ziyarette toplam aynıdır; sonraki kod sürümünde yalnız 267 KB iner. İçerik `veri/` altında ≈ 7,7 MB (sıkıştırmasız), ilk etkileşimde iner.
- Yük: statik site; istemci performansı haftalık ortak iş akışında ölçülür [doğrulanacak: son ölçüm değeri ysfdurak.com `araclar/istemci` raporundan alınmalı].
- Geri dönüş oranı: `donus:7gun` / `donus:ilk` [doğrulanacak: ilk değer 2 hafta sonra].

### 7b. Sorun giderme
| Belirti | Olası neden | Bakılacak yer |
|---|---|---|
| Yeni sürüm görünmüyor | service worker eski önbellek | Ctrl+F5; `sw.js` `CACHE` adı artırıldı mı |
| "Dersler yüklenemedi" | `veri/*.js` inmedi | Ağ sekmesi; CSP `_headers` |
| Tekrar sayısı tuhaf | kart deposu | Console: `rvCounts()`, `S.kart` |
| İlerleme kayboldu | tarayıcı verisi silindi | Profil → yedeği geri yükle |

### 7c. Ya şöyle olsaydı
- **1000 eş zamanlı kullanıcı:** sunucu yok; Cloudflare statik dağıtım için sorun değil. Ölçüm servisi ayrı yük testinde.
- **Hesap eklenseydi:** cihazlar arası eşitleme gelir; ama sunucu, veritabanı, KVKK metni ve giriş güvenliği gerekir (VPS). Bugünkü tek nesne yapısı (`S`) eşitlemeye uygun.
- **Bildirim:** Web Push için VAPID anahtarı, abonelik tablosu, saat dilimli zamanlayıcı ve izleme gerekir; şimdilik takvim hatırlatıcısı.
- **ts-fsrs desteği biterse:** `tekrar.js` tek kapıdır; kütüphane yoksa eski kutu kuralına düşülür.

### 7d. Kullanıcı gibi deneyen ajan (gece)

**Neden var:** Testler "bu işlev doğru mu" sorusunu sorar; ajan "bir kullanıcı ekranda ne yaşıyor" sorusunu: yakalanmamış JavaScript hatası, ekranda "undefined/NaN", metin kutusuna yazılan HTML'in çalışması, 360 px'te taşan ekran, bağlantı kopunca sessiz kalan ekran.

**İçeride ne oluyor:** Her gece 03:17'de (TR) ysfdurak.com `ortak-yuk-testi.yml` → `statik-ajan` işi bu depoyu GitHub makinesine alır, yerel bir sunucuda açar ve ortak ajanı (`sablonlar/kurum-paketi/yuk/ajan.py`) bu deponun `tests/yuk/senaryo.py` senaryosuyla koşturur. İki rol var: `yeni` (390 px, A1) ve `yds` (1280 px; Profil → Ayarlar → Hedefim'den YDS seçer). Gezilen ekranlar: Bugün, Üniteler, Tekrar, Keşfet, Profil, yazma, hikâye, dinleme, sık hata; YDS'de ek olarak sınav merkezi ve YDS testi. Personalar: gezgin, form (uç değerler: HTML, 5000 karakter, emoji+Türkçe+RTL), telefon (360 px, %125 yazı), bağlantı.

**Karar:** Canlı site değil yerel kopya denenir: ölçüm kirlenmez, Cloudflare'e yük binmez. Statik sitede sunucuya giden yazma isteği olmadığı için "kötü niyet" personası koşmaz.

**Kendin dene:**
```bash
python3 -m http.server 8765 &
python3 ../ysfdurak.com/sablonlar/kurum-paketi/yuk/ajan.py --adres http://localhost:8765/ \
  --senaryo tests/yuk/senaryo.py --cikti /tmp/ajan --personalar gezgin,form,telefon,baglanti
```
Beklenen son satır: `ÖZET: 0 bulgu (0 kritik/yüksek), 6 geçen deneme`. Sonuç sabah kontrolünde ve Actions → ortak-yuk-testi → statik-ajan (ajan-ingilizce eki) içinde.

**Dikkat:** Ekran adı ya da düğme değişirse senaryo "adım tamamlanamadı" bilgisi verir; bu hata değil, senaryonun güncellenmesi gerektiğidir.

## 8. Bilinen sınırlar ve sonraki adımlar
- CEFR etiketleri öğretmen onayı bekliyor (`docs/CEFR_INCELEME.md`).
- Çeviri sorusunda kabul listesi sınırlı (537 çeviri sorusunda ortalama 4,4 biçim, 23 Aralık denetimi); listede olmayan doğru cevap tekrar kuyruğuna düşer.
- Konuşma değerlendirmesi yalnız hedef ifade aramasıdır, telaffuzu ölçmez.
- Cümle kontrolü sık yapılan 15 hatayı arar; "My friend live" gibi bir cümleyi yakalamaz.
- Seviye tespit sınavı dinleme ve okuma ölçmüyor; tek seviye veriyor.
- Sınav puan tahmini gerçek ÖSYM puanıyla doğrulanmadı.
- "Kolay" eşiği (5 sn) ve tekrar borcu eşikleri (3×, 5×) gerçek kullanım verisiyle ayarlanmalı.
- Ek paketler için kısa tanıtım metinleri yok (paket = tema filtresi).

## 9. Mülakat soruları
1. **Aralıklı tekrar nasıl çalışıyor?** Her öğenin kararlılığı ve zorluğu var; FSRS-6, hatırlama olasılığı hedefe (%90) indiği güne tekrarı koyar. Not soru türü ve süreden türetilir.
2. **Neden üç kuralı birleştirdin?** Doğru öğrenilen dilbilgisi konusu hiç geri gelmiyordu; tek motorla her öğe unutmaya yaklaşınca sorulur ve Tekrar ekranı tek sayı gösterir.
3. **Notu neden öğrenciye sormuyorsun?** Karar yükü ve dürüstlük sorunu; seçerek bilmek yazarak bilmekten kolaydır, bunu sistem ayırt ediyor.
4. **Tekrar borcu nedir?** Ara veren öğrenci her gün yeni kelime eklerse yük katlanır; bekleyen tekrar çoksa yeni kelime azalır.
5. **Neden bildirim yok?** Sunucu ve kişisel veri getirirdi; önce takvimle ve ölçümle gerekip gerekmediğine bakıyoruz.

**Zor sorular:**
- *"Kodu yapay zekâ yazdıysa sen ne yaptın?"* Ürünü ve öğrenme kurgusunu ben belirledim: hangi sorunun çözüleceği, neyin yapılmayacağı (hesap, bildirim), A1'in nasıl bölüneceği, YDS önceliği. Kararları ve testleri anlatabilirim; bu doküman ve testler bunun kanıtı.
- *"Neden FSRS, neden SM-2 değil?"* SM-2 tek bir kolaylık çarpanıyla çalışır ve fazla tekrar ettirir; FSRS her öğenin unutma eğrisini ayrı modeller.
- *"Bugün baştan yapsan?"* Tekrar motorunu ilk günden tek kurardım; `app.js`'i modüllere bölerdim (24 Aralık 2026'da 3.300 satır).
- *"Güvenlik açığı olabilir mi?"* Dışarıdan gelen kayıt (yedek, taşıma bağlantısı) HTML'e girmeden temizleniyor; CSP yalnız ölçüm adresine açık. Haftalık ortak tarama temiz.

## 10. Kendini test et
<details><summary>`b` alanı artık ne işe yarıyor?</summary>Kararlılıktan hesaplanan eski kutu basamağı; "öğrenildi" (b≥4) sayımı ve eski kayıt göçü için.</details>
<details><summary>Ünite testinde okuma sorusu neden İngilizce?</summary>Önceden Türkçe çeviri seçtiriyordu; bu anlamayı değil çeviriyi ölçer ve YDS okuma bölümüne hazırlamaz.</details>
<details><summary>Yanlış yapılan deneme sorusu nerede tekrar edilir?</summary>`x|soruKimliği|altSoru` kartı olarak Bugünkü tekrar oturumunda.</details>

## 11. Elle yapılacak alıştırma
`tekrar.js` içinde `HIZLI_MS`'i 3000 yap, `node tools/fsrs-kontrol.mjs` çalıştır; hangi test neden hâlâ geçiyor, açıkla. Sonra geri al.

**5 dakikalık demo:** Bugün planı (3 adım ve süre) → Tekrar'da karışık oturum (bir kelime, bir dilbilgisi konusu) → Üniteler sekmeleri → Sınav merkezinde puan tahmini ve YÖKDİL alan kelimeleri.

### 11a. Bozarak öğren (yerel kopyada)
| Boz | Beklenen belirti | Düzelt |
|---|---|---|
| `kGoc()` çağrısını sil | eski kullanıcının dilbilgisi tekrarları kaybolur; `tekrar_motoru_test` "göç" kırmızı | çağrıyı geri koy |
| `index.html`'de `.gmt:not(.on)` satırını sil | 390 px'te bildirim alt menüde kalır; `akis_test` kırmızı | satırı geri koy |
| `award()` içinde `ic` kontrolünü kaldır | ilk sınama zamanlamaya yazılır; test kırmızı | geri al |

### 11b. Kendi cümlenle anlat
Tek tekrar motoru; otomatik not; tekrar borcu; A1 çekirdek; neden bildirim yok. Claude'a anlat, eksikleri işaretlesin; ilerleme tablosuna yaz.

## 12. Kavram sözlüğü
- **Aralıklı tekrar:** Bilgiyi unutmaya yaklaşınca yeniden sormak. Benzetme: stok sayımını her gün değil, sapma riski artınca yapmak.
- **Kararlılık (stability):** Hatırlamanın %90'a inmesine kadar geçen gün.
- **FSRS:** Free Spaced Repetition Scheduler; açık kaynak tekrar zamanlayıcısı.
- **Service worker:** Tarayıcıda sayfayla ağ arasında duran betik; dosyaları önbelleğe alır, çevrimdışı açılışı sağlar.
- **PWA:** Ana ekrana kurulabilen web uygulaması.
- **CSP:** Sayfanın hangi adreslerden betik yükleyebileceğini sınırlayan başlık.
- **.ics:** Takvim etkinliği dosya biçimi; `RRULE:FREQ=DAILY` her gün tekrarlar.

## 13. Soru bankası
- *"Tekrar süreçleri daha iyi olabilir mi?"* (8 Aralık 2026) → İnceleme: üç ayrı kural, ikili not, tekrar borcu; tek motor, dört not ve borç kontrolü uygulandı.
- *"Bildirime gerçekten ihtiyacımız var mı?"* → Şimdilik hayır; sorumlulukları ve sunucusuz alternatifi 2. ve 4. bölümde.
- *"A1'i nasıl bölelim?"* → Ünite + çok sık kelimeler çekirdek, kalanı tema paketi; YDS hedefinde somut kelimeler eke.

## 14. Değişiklik günlüğü
| Tarih | Değişiklik |
|---|---|
| 2026-12-29 | Arama düşüşü (5.16): ana sayfa tanıtımı ve konu bağlantıları uygulama açılınca silinmiyor; 300 kelime sayfasının hepsi dizine kapalı; `tests/arama_gorunumu_test.py`. |
| 2026-12-26 | Konu derinleştirme (5.15): gösterim alan sekiz dilbilgisi konusuna aranan sorulara göre ek bölümler (`tools/konu-ek.mjs`); sayfalar 400–570 kelimeden 700–1.000 kelimeye çıktı; ölçüm tabanı kaydedildi. |
| 2026-12-24 | Keşfet'te seviyeye uygun altı alan üstte, kalan 18'i "Tümü" altında; bu seviyede biten alan yerini sıradakine bırakır, arama hepsinde arar (ING-05). Kelime verisi `veri/kelime.js`'e ayrıldı: adresinde içeriğinin parmak izi var, içerik değişmedikçe yeniden inmez (ING-06). |
| 2026-12-24 | Çeviri cevabı (5.14): rakam ve yazıyla sayı eşit, kabul edilen biçimler gösterilir, "Yanlış" yerine "Listemizdeki cevapla aynı değil" (ING-02); `ı`/`İ` harfi hatayı görünmez yapmaz (ING-04). |
| 2026-12-23 | Üretim ve kanıt (5.13): günlük "Cümle kur" adımı, kanıtla biten konuşma görevi, ipucusu kapalı rol oyunu ve sıkı kalıplar, sesli ünite testi, plan süresi gerçek adımlardan. |
| 2026-12-22 | Ortak arayüz parçası bağlandı: odaktaki sayı alanı fare tekerleğiyle değişmez. |
| 2026-12-08 | Sınav çözümü ve araçları (5.9–5.10), iş/mülakat İngilizcesi ve rol oyunu (5.11), kamera, doğal ses, seçimli hikâye, dış kaynaklar (5.12). Gizlilik sayfasında barındırma bilgisi GitHub Pages değil Cloudflare olarak düzeltildi. |
| 2026-12-08 | Kullanıcı gibi deneyen ajan için senaryo (`tests/yuk/senaryo.py`); gece ortak iş akışında koşar (7d). |
| 2026-12-08 | Kurum paketi: `kurulum/paketle.sh`, nginx ve IIS örnekleri (CSP canlıyla eş, ölçüm adresi yok), `docs/KURUMA_HAZIR.md`, elle çalıştırılan Release iş akışı, `tests/kurum_paketi_test.py`. |
| 2026-12-08 | İçerik genişletme ve yazma kontrolü (5.8): A1 10 hikâye, 6 sık hata, 4 kalıp, 2 telaffuz seti; B1/B2 20 dinleme; 15 kurallı sık hata taraması ve görev kalıbı sayımı; ölü `*_old` işlevleri silindi; `tests/icerik_yazma_test.py`. |
| 2026-12-08 | Kurdurma ve geri getirme (5.7): ders sonu kurma kartı, konu/kelime sayfasında tekrar listesi, paylaş hedefi, kısayollar, arka planda simge sayısı, toparlama, hedefe göre günün kelimesi (YÖKDİL alanı dahil). |
| 2026-12-08 | Doküman oluşturuldu. Öğrenme akışı sürümü (PR #27): tek FSRS tekrar motoru, otomatik not, tekrar borcu, Bugün akışı, Üniteler sekmeleri, seri dondurma, ünite testi, A1 çekirdek, metin tekrarı, konuşma hedef ifade, sınav süresi/tahmini/alan kelimeleri, takvim hatırlatıcısı, bildirim gizleme düzeltmesi |
