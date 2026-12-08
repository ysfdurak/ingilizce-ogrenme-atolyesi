# İngilizce Atölyesi · Kurumda kurulum

İngilizce Atölyesi tarayıcıda çalışan statik bir uygulamadır: sunucu kodu, veritabanı ve hesap yoktur. Her çalışanın ilerlemesi kendi tarayıcısında (`localStorage`) kalır. Kurumda kurmak, dosyaları iç ağdaki bir web sunucusuna kopyalamaktan ibarettir. Docker gerekmez.

Kişisel, okul ve şirket içi kullanım ücretsizdir ve izin gerekmez (lisans: [PolyForm Shield 1.0.0](../LICENSE.md)). Kurumunuz kullanıyorsa iletisim@ysfdurak.com adresine kısa bir not atarsanız sevinirim; kurulumda yardımcı olabilirim.

## Kim için

- İnternet erişimi kısıtlı ya da dış sitelere çıkışın izne bağlı olduğu kurumlar.
- Çalışanlarına YDS/YÖKDİL ya da genel İngilizce desteği vermek isteyen eğitim birimleri.
- İnternete açık sürümü kullanmak isteyen kurumun kurulum yapmasına gerek yoktur: https://ingilizce-atolyesi.ysfdurak.com

## 1. Paketi indir

1. https://github.com/ysfdurak/ingilizce-ogrenme-atolyesi/releases sayfasından en yeni `kurum-YYYY-AA-GG` sürümünü açın.
2. `ingilizce-atolyesi-kurum.zip` ve `SHA256SUMS.txt` dosyalarını indirin.
3. Özeti doğrulayın:
   ```powershell
   # Windows PowerShell
   Get-FileHash .\ingilizce-atolyesi-kurum.zip -Algorithm SHA256
   ```
   ```bash
   # Linux
   sha256sum -c SHA256SUMS.txt
   ```

Paketi kendiniz üretmek isterseniz (depo klonuyla): `bash kurulum/paketle.sh`.

## 2. Sunucuya aç

**nginx (Linux):**
```bash
sudo mkdir -p /srv/ingilizce-atolyesi
sudo unzip -q ingilizce-atolyesi-kurum.zip -d /srv/ingilizce-atolyesi
sudo cp /srv/ingilizce-atolyesi/kurulum/nginx.conf /etc/nginx/conf.d/ingilizce-atolyesi.conf
sudo nano /etc/nginx/conf.d/ingilizce-atolyesi.conf   # server_name ve sertifika satırları
sudo nginx -t && sudo systemctl reload nginx
```

**IIS (Windows Server):**
1. Zip'i `C:\inetpub\ingilizce-atolyesi` klasörüne açın.
2. `kurulum\web.config` dosyasını klasörün köküne kopyalayın.
3. IIS Yöneticisi → Sites → Add Website; fiziksel yol bu klasör, bağlama HTTPS ve iç ağ sertifikanız.

**HTTPS gerekli mi?** Uygulama HTTP'de de açılır. Ancak telefona kurma (PWA), çevrimdışı çalışma ve konuşma alıştırmasındaki mikrofon yalnız HTTPS'te çalışır. İç ağ sertifikanızla yayınlayın.

## 3. Duman testi (5 dakika)

| Adım | Beklenen |
|---|---|
| Adresi açın, "Hemen 1 dakikalık örnek dene"ye basın | Örnek ders açılır |
| Bir ders bitirin, sayfayı yenileyin | İlerleme korunur |
| Tarayıcı geliştirici araçları → Network | `olcum.ysfdurak.com` ya da başka bir dış adrese istek yok |
| Telefonda adresi açın → menüden "Uygulamayı yükle" | Uygulama kurulur, uçak modunda açılır (HTTPS'te) |
| `https://<adres>/dilbilgisi/a1-01-to-be-am-is-are/` | Konu sayfası açılır |

Başlıkları denetlemek için:
```bash
curl -sI https://ingilizce.kurum.local | grep -i -E "content-security|x-content-type|x-frame"
```

## 4. Veri ve gizlilik

- **Sunucuya veri yazılmaz.** Çalışanın kelimeleri, cevapları, yazdıkları ve ilerlemesi yalnız kendi tarayıcısındadır. Kurum bunları göremez; kişisel veri işleme sunucu tarafında oluşmaz.
- **Ölçüm yok.** Ölçüm kodu yalnız resmî adreste (ingilizce-atolyesi.ysfdurak.com) çalışır; kopyalar dışarıya istek atmaz. Örnek sunucu ayarlarındaki güvenlik politikası (CSP) da dış adreslere bağlantıyı engeller.
- **Seslendirme** tarayıcının ve işletim sisteminin kendi sesleriyle yapılır; ses bir hizmete gönderilmez.
- **Yedek:** çalışan, alt menüdeki 👤 Profil ekranında "⬇️ Yedek dosyası indir" ile ilerlemesini dosyaya alıp başka cihaza taşıyabilir. Tarayıcı verisi silinirse ilerleme gider; bunu çalışanlara söyleyin.

## 5. Güncelleme

Canlı site sürekli güncellenir. Kurum paketi elle üretilir; yeni paket için Releases sayfasını izleyin (sağ üstte Watch → Custom → Releases).

1. Yeni zip'i indirip özeti doğrulayın.
2. Klasörü yedekleyin, içeriği yeni paketle değiştirin (nginx'te `sudo rsync -a --delete yeni/ /srv/ingilizce-atolyesi/`).
3. Çalışanların ilerlemesi etkilenmez (tarayıcıdadır). Uygulama bir sonraki açılışta yeni sürümü yükler.

## 6. Sınırlar

- Hesap ve ortak raporlama yoktur: kurum, kimin ne kadar çalıştığını göremez. Bu bilinçli bir karardır (veri cihazdan çıkmaz).
- Cihazlar arası eşitleme yoktur; taşıma yedek dosyasıyla yapılır.
- Yazma kontrolü kurala dayalıdır; metnin bütün dilbilgisini değerlendirmez.

## Geliştirici notu

| Dosya | Görev |
|---|---|
| `kurulum/paketle.sh` | `.assetsignore` dışındaki dosyaları zip'ler (canlıda yayınlananla aynı küme) |
| `kurulum/nginx.conf`, `kurulum/web.config` | `_headers` ile aynı başlıklar; CSP'de ölçüm adresi yok |
| `tests/kurum_paketi_test.py` | Paket içeriği, CSP eşliği, ölçümün yalnız resmî adreste çalışması (CI'da) |
| `.github/workflows/kurum-paketi.yml` | Actions → Kurum paketi → Run workflow ile Release üretir |

`_headers` değişirse iki örnek dosyayı da güncelleyin; test aksi hâlde kırmızı olur.
