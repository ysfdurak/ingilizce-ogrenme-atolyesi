# CEFR seviye ve içerik incelemesi

Denetim GH-027 (1 Aralık 2026). Seviye etiketleri yanlışsa öğrencinin ilerlemesi bozulur; bunu kodla tam doğrulamak mümkün değil (CEFR kelime listelerinin çoğu lisanslı: English Vocabulary Profile, Oxford 3000/5000). Bu yüzden iki katman var:

## 1. Otomatik tutarlılık (her gönderimde, CI)

`node tools/cefr-ornek.mjs --kontrol`

- 10.529 kelime kaydı okunur (A1 1.186 · A2 1.400 · B1 2.460 · B2 3.003 · C1 1.548 · C2 932).
- Örnek cümlesi ya da Türkçe karşılığı boş kayıt yok.
- Örnek cümle uzunluğu seviyeyle artıyor: A1 5,3 → C2 6,1 kelime (ters giderse uyarı).
- Örnek cümlede kelimenin kendisi ya da kökü geçmeyen 23 kayıt: hepsi düzensiz geçmiş zaman (`steal → stole`, `sink → sank`) ya da kısaltma (`a.m.`). Sorun değil; oran %2'yi aşarsa CI kırılır.
- Bulunan tek içerik şüphesi: `fry` (isim) kaydı "patates kızartması (fries)" anlamında; madde başı `fries` olmalı (`fry` isim olarak "yavru balık" demektir). **[uzmana sor]**

## 2. Uzman incelemesi (elle, yılda bir ya da büyük içerik güncellemesinde)

1. `node tools/cefr-ornek.mjs --n 25 --tohum 7` → `docs/cefr-inceleme.csv` (seviye başına 25, toplam 150 kelime; Excel'de açılır, `;` ayırıcı).
2. Bir İngilizce öğretmeni / dil uzmanı her satıra **uzman seviyesi** ve **örnek doğru mu (e/h)** yazar; gerekirse not düşer.
3. Kabul ölçütü: seviye uyumu (aynı ya da ±1) **≥ %90**, tam uyum **≥ %60**, örnek cümle doğruluğu **≥ %98**. Altındaysa uyuşmayan kelimelerin bulunduğu tema ünitesi baştan gözden geçirilir.
4. Sonuç bu belgeye tarih, uzmanın adı/unvanı ve oranlarla yazılır; CSV `docs/` altında kalır.

> 🧪 **Bir test daha:** Telaffuz (TTS) kalitesi için her seviyeden 10 kelimeyi Chrome ve Safari'de dinleyip yanlış okunanları not et; tarayıcı sesi cihaza göre değişir.
