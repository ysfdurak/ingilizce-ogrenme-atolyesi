# Durum

Bu tablo projenin şu anki gerçek durumudur; ayrıntı `docs/` altındaki proje rehberindedir.
Her sürümde ya da doğrulamada güncellenir; `tools/durum-kontrol.mjs` CI'da tutarlılığını denetler (şablon: ysfdurak.com/sablonlar/durum).

| Alan | Değer |
|---|---|
| **Sürüm** | sürüm numarası yok, yayın tarihleri sürüm notlarında / commit geçmişinde |
| **Son doğrulama** | 2026-12-04 · trafik ve geri dönüş turu (kelime sayfaları, PDF, 2027 takvimi, puan hesaplama, karıştırılanlar); yerel Chrome testleri, bağlantı taraması ve CI kontrolleri geçti |
| **Test** | Sözdizimi + Chrome taşıma testi + CEFR örneklem aracı + konu sayfası ve YDS kelime sayfası denetimleri (`seo-konu.mjs`, `yds-kelime-sayfalari.mjs --kontrol`) |
| **Demo** | https://ingilizce-atolyesi.ysfdurak.com/ |
| **Yayın** | Cloudflare Workers (statik varlık, `cf-derleme.yml`) |
| **Bilinen sınır** | CEFR düzey etiketleri öğretmen onayı bekliyor (`docs/CEFR_INCELEME.md`). |
| **Sonraki adım** | `docs/cefr-inceleme.csv` örneklemini bir öğretmene inceletmek (kullanıcı). |

Commit bilgisi bilerek bu tabloda yok: belge kendi commit'ini yazamaz; doğrulanan commit, CI çalıştırmasının özetinde görünür.
