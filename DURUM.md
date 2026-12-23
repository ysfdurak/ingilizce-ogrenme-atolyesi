# Durum

Bu tablo projenin şu anki gerçek durumudur; ayrıntı `docs/` altındaki proje rehberindedir.
Her sürümde ya da doğrulamada güncellenir; `tools/durum-kontrol.mjs` CI'da tutarlılığını denetler (şablon: ysfdurak.com/sablonlar/durum).

| Alan | Değer |
|---|---|
| **Sürüm** | sürüm numarası yok, yayın tarihleri sürüm notlarında / commit geçmişinde |
| **Son doğrulama** | 2026-12-23 · beşinci tur: konuyu bilmeyen çözücü durum görevleri %61 → %37 (şans %25), deneme okuma %51 → %37, sınav bankası %43 → %37, iş İngilizcesi %59 → %43 (şans %20), okuma %53 → %47, konuşma %53 → %44, hikâye %46 → %38 (şans %33); doğru şık artık her uzunluk sırasına yakın oranda düşüyor, sınırlar buna göre indirildi · önceki: 2026-12-23 · ölçülmemiş altı bankada (3.276 soru) 1.700 kadar yanlış şık yeniden yazıldı; konuyu bilmeyen çözücü okuma %73 → %53, konuşma/dinleme %67 → %53, hikâye %73 → %46 (şans %33), durum görevleri %75 → %62 (şans %25), deneme okuma %62 → %51, iş İngilizcesi %78 → %59 (şans %20); düzeltilmiş 25 alan sorusu üretici kaynağına taşındı (`tests/uretim-denetimi.py`) · önceki: 2026-12-23 · üçüncü tur: 100 soruda bağlacı ve zamanı doğru, anlamı yanlış şıklar eklendi; konuyu bilmeyen çözücü %45 → %43 (şans %20) · önceki: 2026-12-22 · sınav bankası bilmeden çözülemesin: yanlış şıklar uzatıldı, 33 bağlaç ve kelime sorusu yeniden yazıldı; doğru şık soruların %52’sinde en uzundu, şimdi %22; konuyu bilmeyen çözücü %61 → %45 (şans %20), `tests/soru-denetimi.cjs` CI’da · önceki: 2026-12-18 · gece ön testi: `tests/ekran/ekran.json` eklendi ve CI'da (14 denetim, 0 bulgu); dilbilgisi aramasında boşluksuz uzun metin taşması düzeldi; sınav bankasından 10 soru elle çözüldü (hepsi doğru); belgelerde 165 hikâye, 1.622 sınav sorusu; hoyrat (tohum 20261218) · önceki: 2026-12-08 · sınav çözümü ve araçları, iş/mülakat İngilizcesi, rol oyunu, kamera, doğal ses; 10 Chrome testi, çözüm ve ses kontrolleri, tarama yerelde geçti |
| **Test** | Sözdizimi + FSRS not kuralı + Chrome: taşıma, dinleme aktarımı, boş sınav, tek tekrar motoru, Bugün akışı, sınav özellikleri + CEFR, A1 çekirdek, içerik bütünlüğü ve yazma kontrolü, konu ve YDS kelime sayfası denetimleri |
| **Demo** | https://ingilizce-atolyesi.ysfdurak.com/ |
| **Yayın** | Cloudflare Workers (statik varlık, `cf-derleme.yml`) |
| **Bilinen sınır** | CEFR düzey etiketleri öğretmen onayı bekliyor (`docs/CEFR_INCELEME.md`). Bildirim yok (bilinçli, sunucusuz takvim hatırlatıcısı var); geri dönüş oranı `donus:7gun` / `donus:ilk` ile ölçülüyor. Sınav puan tahmini doğrulanmamıştır. |
| **Sonraki adım** | 2 hafta sonra ölçüm panelinde `donus:7gun` / `donus:ilk` oranına bakmak; düşükse bildirimi yeniden değerlendirmek. `docs/cefr-inceleme.csv` örneklemini bir öğretmene inceletmek (kullanıcı). |

Commit bilgisi bilerek bu tabloda yok: belge kendi commit'ini yazamaz; doğrulanan commit, CI çalıştırmasının özetinde görünür.
