# Mülakatta sorulabilecek sorular · İngilizce Öğrenme Atölyesi

Bu kart, projeyi kendi ağzınla anlatabilmen için. Cevaplar kısa tutuldu; ayrıntısı belirtilen belgede. Kod yapay zekâ (Claude) ile yazıldı; kapsam, öncelik ve aşağıdaki kararlar senin. Bunu saklama, açıkça söyle: "Ürünü ve kararları ben belirledim, kodu yapay zekâyla yazdım, her kararın nedenini anlatabilirim."

**1. Bu proje ne yapıyor?**
A1–C2 İngilizce öğrenme ve YDS, e-YDS, YÖKDİL hazırlığı. Hesap açmadan tarayıcıda çalışıyor.

**2. İçerik ne kadar?**
75 tema ünitesi, 193 dilbilgisi konusu, 15.000'den fazla kelime ve kalıp, 155 hikâye, 175 diyalog, özgün sınav denemeleri.

**3. Öğrenme yöntemi?**
Aralıklı tekrar ve bağlam: kelime tek başına değil cümle içinde öğretiliyor. Dinlemede kaçırılan kelime yavaş okunuyor ve sonra farklı bir cümlede yeniden soruluyor.

**4. Farklı cümleyi nasıl seçiyorsun?**
Aynı yazımı içeren ve seviyesi en fazla bir üst olan cümle; uygun yoksa kendi örnek cümlesi. İlk denemede anlamı farklı ve zor bir cümle seçiliyordu, filtreyle düzelttim.

**5. İlerleme nerede?**
Yalnız tarayıcıda; dosyaya yedeklenip başka cihazda yüklenebiliyor. Kişisel veri toplanmıyor.

**6. Çevrimdışı?**
Bir kez açıldıktan sonra internet yokken çalışıyor. Önbellek adı unutulursa kullanıcılar eski sürümde kalır; CI bunu artık yakalıyor.

**7. Teknik yapı?**
Sade JavaScript, statik site, Cloudflare üzerinden yayın.

**8. Neyi ölçüyorsun?**
Kullanıcının ilerlemesi cihazda kalıyor; ürün olarak hangi bölümün işe yaradığını henüz ölçmüyorum.

**9. Sınav içeriği telifli mi?**
Hayır, denemeler özgün.

**10. Neyi farklı yapardın?**
Testleri ve CI'ı baştan kurardım; bu depoda yakın zamana kadar CI yoktu.


## Bu projede verdiğim kararlar (sorun → karar → bedel)

- **Seviye filtresi:** Zor ve anlamı farklı cümle çıkıyordu → aynı yazım ve en fazla bir üst seviye → bazı kelimede örnek cümleye dönülüyor.
- **İlerleme cihazda:** Hesap yok, gizlilik yüksek → cihaz değişince yedek dosyası gerekiyor.
- **Boş soru paketi:** Soru bankası (`exb.js`) eksik yüklenince sıfır soruluk sınavın süresi başlıyor, pratikte sayfa hata veriyordu → `exVar()` soru yoksa sınavı hiç açmaz, uyarı gösterir (denetim D10, `tests/bos_sinav_test.py`) → kullanıcı sayfayı yenilemek zorunda.
- **Sabit kutulardan FSRS-6'ya (30 Kasım 2026):** Eski sistem Leitner kutusuydu: her doğru cevap kelimeyi bir kutu ileri atar, aralıklar sabittir (10 dk, 1, 3, 7, 21, 60 gün). Kolay kelime de zor kelime de aynı takvimde döner → FSRS-6 (`ts-fsrs` 5.4.2, MIT, `vendor/ts-fsrs`): her kelimenin **kararlılığı** (hatırlama %90'a düşene kadar geçen gün) ve **zorluğu** (1–10) ayrı tutulur. Bir sonraki tekrar, hatırlama olasılığı hedefe (varsayılan %90) indiği güne konur. → Bedel: 72 KB'lık ek betik, kelime başına birkaç alan daha.

- **Üç tekrar kuralından tek motora (8 Aralık 2026):** Kelimeler FSRS ile, dilbilgisi ve deyimler sabit aralıkla dönüyordu; doğru öğrenilen dilbilgisi konusu hiç geri gelmiyordu → bütün türler aynı FSRS kartı, dilbilgisinde birim soru değil konu (her tekrarda ünitenin başka bir sorusu) → Bedel: eski kayıtların göçü ve göç testi; sabit aralık davranışı bitti.
- **Notu öğrenciye sormamak:** Anki gibi dört düğme yerine not soru türü ve süreden türetilir (yanlış 1, seçerek 2, yazarak 3, hızlı yazarak 4) → öğrenci karar yüküne girmez, tanıma başarısı kararlılığı şişirmez → Bedel: "kolay" eşiği (5 sn) tahmini bir sabit.
- **Bildirim yerine takvim:** Bildirim sunucusu abonelik kaydı (kişisel veri), anahtar ve zamanlayıcı bakımı ister → telefonun takvimine günlük .ics etkinliği ve 7. gün geri dönüş ölçümü → Bedel: hatırlatma tekrar sayısını bilmez; oran düşük kalırsa bildirim yeniden değerlendirilecek.

### FSRS katmanı nasıl çalışıyor (`tekrar.js`)

```
cevap ──► award(w, ok)          app.js
            │  vakti gelmemiş doğru cevap?  → zamanlama değişmez (eski kural da böyleydi)
            ▼
         SRF.puanla(s, ok, şimdi, S.rr)   tekrar.js
            │  s.f yok mu? → kart(): eski kutudan kart kur (kutu 4 → kararlılık 7 gün,
            │                zorluk = yanlış/tekrar oranından, son tekrar = due − aralık)
            ▼
         ts-fsrs next(kart, şimdi, Good|Again)
            ▼
         s.f = {s,d,st,n,l,lr}, s.due = kart.due, s.b = kutu(kararlılık)
```

- **Kayıt biçimi bozulmadı, genişledi.** `b` (kutu) alanı artık kararlılıktan türetiliyor; "öğrenildi" sayımı (`b>=4` ≈ 7 gün kararlılık), taşıma bağlantısı ve yedek dosyası eskisi gibi çalışıyor. Eski bir yedek yüklenirse kelimeler ilk tekrarlarında karta çevriliyor; toplu bir göç adımı yok.
- **Kısa vadeli adımlar kapalı** (`enable_short_term:false`): oturum içinde yanlış kelimenin 3 dakika ve 4 soru sonra geri gelmesini uygulamanın kendi kuyruğu (`RQ`) zaten yapıyor; iki mekanizma çakışmasın diye.
- **Fuzz açık:** aynı gün öğrenilen 30 kelime 28 gün sonra aynı güne yığılmasın diye aralıklara küçük rastgele sapma ekleniyor.
- **Hedef hatırlama ayarı:** Ana sayfa > "Kelime dersi ayarları" (%85 / %90 / %95). Hedef yükseldikçe tekrar sıklaşır; %90'dan %95'e çıkınca günlük tekrar yükü belirgin artar.
- **Yedek yol:** `vendor/ts-fsrs` yüklenemezse `award()` eski kutu kuralına düşüyor; uygulama çalışmaya devam ediyor.
- **Test (örneklem):** `node tools/fsrs-kontrol.mjs` (6 test, CI'da): yeni kelime, eski kutunun içe alınması, unutma, hedefin etkisi, hatırlama eğrisi, kutu eşikleri.

> **Şöyle daha iyi olur:** FSRS'in 21 ağırlığı milyonlarca Anki tekrarından eğitilmiş varsayılanlar. Kullanıcı başına birkaç yüz tekrar birikince ağırlıklar kişiye göre optimize edilebilir (`fsrs-rs` / `@open-spaced-repetition/binding`); bunun için her tekrarın kaydı (tarih, puan) tutulmalı. Şu an yalnız son durum tutuluyor.
>
> **Burada bir test daha yapalım:** Telefonda bir hafta kullanılmış gerçek bir kayıtla (`kv1`) içe alma sonrası "bugünkü tekrar" sayısının birden fırlamadığını kontrol et.

**Mülakat soruları (FSRS)**
- *Leitner ile FSRS farkı?* Leitner kelimeyi sabit basamaklarda ilerletir; FSRS her kelime için unutma eğrisini modelleyip tekrarı hatırlama olasılığı hedefe düştüğü güne koyar.
- *Kararlılık ve zorluk nedir?* Kararlılık: hatırlama olasılığının %90'a düşmesi için geçen gün. Zorluk: kararlılığın her başarılı tekrarda ne kadar arttığını belirleyen 1–10 arası değer.
- *Eski kullanıcı verisini nasıl taşıdın?* Toplu göç yerine tembel dönüşüm: kayıt ilk kez tekrar edildiğinde kutusundan kart kurulur; böylece yedekten gelen eski veri de aynı yoldan geçer.
- *Neden kütüphane, neden kendi uygulaman değil?* FSRS-6'nın 21 parametreli formülleri ve ağırlık sınırları hataya açık; bakımı yapılan MIT lisanslı resmî uygulama (`ts-fsrs`) vendor'a alındı, sürümü sabit.

---
Son güncelleme: 30 Kasım 2026.
