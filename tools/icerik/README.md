# İçerik kaynakları (Aralık 2026)

Elle yazılmış özgün içeriğin Python kaynakları. Doğrudan veri dosyalarını düzenlemek yerine burada düzenleyip yeniden üret:

| Dosya | Üretir | Komut |
|---|---|---|
| `is_icerik.py` | `veri/is.js` (iş modülleri, mülakat, rol oyunu) | `python3 tools/icerik/uret.py is` |
| `alan_ceviri.py`, `alan_okuma.py` | `exb.js`'e eklenen alan soruları (ae*, at*, aos1…, ap*, al*) | `python3 tools/icerik/uret.py alan` sonra `python3 tools/sinav-analiz.py` |

`dengele()` doğru şıkların yerini A–E arasında dengeler ve açıklamalardaki şık harflerini yeni yerlerine çevirir.
