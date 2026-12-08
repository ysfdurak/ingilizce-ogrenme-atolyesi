# Durum

Bu tablo projenin şu anki gerçek durumudur; ayrıntı `docs/` altındaki proje rehberindedir.
Her sürümde ya da doğrulamada güncellenir; `tools/durum-kontrol.mjs` CI'da tutarlılığını denetler (şablon: ysfdurak.com/sablonlar/durum).

| Alan | Değer |
|---|---|
| **Sürüm** | sürüm numarası yok, yayın tarihleri sürüm notlarında / commit geçmişinde |
| **Son doğrulama** | 2026-12-08 · öğrenme akışı sürümü (tek FSRS-6 tekrar motoru, Bugün: Tekrar → Yeni → Uygula, A1 çekirdek/ek, sınav süresi ve tahmini); 6 Chrome testi, tarama ve CI kontrolleri yerelde geçti |
| **Test** | Sözdizimi + FSRS not kuralı + Chrome: taşıma, dinleme aktarımı, boş sınav, tek tekrar motoru, Bugün akışı, sınav özellikleri + CEFR, A1 çekirdek, konu ve YDS kelime sayfası denetimleri |
| **Demo** | https://ingilizce-atolyesi.ysfdurak.com/ |
| **Yayın** | Cloudflare Workers (statik varlık, `cf-derleme.yml`) |
| **Bilinen sınır** | CEFR düzey etiketleri öğretmen onayı bekliyor (`docs/CEFR_INCELEME.md`). Bildirim yok (bilinçli, sunucusuz takvim hatırlatıcısı var); geri dönüş oranı `donus:7gun` / `donus:ilk` ile ölçülüyor. Sınav puan tahmini doğrulanmamıştır. |
| **Sonraki adım** | 2 hafta sonra ölçüm panelinde `donus:7gun` / `donus:ilk` oranına bakmak; düşükse bildirimi yeniden değerlendirmek. `docs/cefr-inceleme.csv` örneklemini bir öğretmene inceletmek (kullanıcı). |

Commit bilgisi bilerek bu tabloda yok: belge kendi commit'ini yazamaz; doğrulanan commit, CI çalıştırmasının özetinde görünür.
