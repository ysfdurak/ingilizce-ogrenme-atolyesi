"""Hakkında sayfasındaki ölçüm anahtarı (Aralık 2026). Çalıştırma: python3 tests/olcum_anahtar_test.py [chrome-yolu]
Kullanıcı kurulu uygulamada (PWA) ölçümün kapanıp kapanmadığını göremiyordu: düğme yalnız "kapat" diyordu, durum yoktu.
Sayfa resmî adresten açılmış gibi sunulur; ortak ölçüm betiği (olcum.ysfdurak.com) yerel sahte sürümle değiştirilir.
Denenen: durum yazısı, kapat → kapalı + ortak çerez, aç → açık, kopyada (resmî adres dışı) "ölçüm yok"."""
import os, sys
from playwright.sync_api import sync_playwright
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME = sys.argv[1] if len(sys.argv) > 1 else None
# Ortak betiğin bu testte gereken yüzü: durum(), kapat(), ac(); kapatma ortak çereze yazılır.
SAHTE = """window.olcum={surum:8,durum:function(){return /(?:^|;\\s*)olcum_kapali=1/.test(document.cookie)?'kapali':'acik'},
kapat:function(){document.cookie='olcum_kapali=1; path=/; max-age=34560000; domain=ysfdurak.com; SameSite=Lax; Secure'},
ac:function(){document.cookie='olcum_kapali=; path=/; max-age=0; domain=ysfdurak.com; SameSite=Lax; Secure'}};"""
TUR = {'.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.svg': 'image/svg+xml'}
sonuc = []
def ok(ad, kosul, ek=''): sonuc.append(bool(kosul)); print(('✓' if kosul else '✗'), ad, '' if kosul else ek)

def sun(r):
    u = r.request.url
    if u.startswith('https://olcum.ysfdurak.com/'):
        return r.fulfill(body=SAHTE, content_type='application/javascript')
    yol = u.split('/', 3)[3].split('?')[0] if u.count('/') >= 3 else ''
    f = os.path.join(REPO, yol or 'index.html')
    if os.path.isdir(f): f = os.path.join(f, 'index.html')
    if not os.path.isfile(f): return r.fulfill(status=404, body='')
    return r.fulfill(body=open(f, 'rb').read(), content_type=TUR.get(os.path.splitext(f)[1], 'application/octet-stream'))

with sync_playwright() as p:
    b = p.chromium.launch(**({'executable_path': CHROME} if CHROME else {}))
    c = b.new_context(viewport={'width': 390, 'height': 844}, service_workers='block'); c.route('**/*', sun)
    s = c.new_page(); hatalar = []; s.on('pageerror', lambda e: hatalar.append(str(e)))
    s.goto('https://ingilizce-atolyesi.ysfdurak.com/hakkinda.html'); s.wait_for_timeout(800)
    k = s.locator('[data-olcum-ayar]')
    ok('durum yazısı: açık', 'ölçüm açık' in k.inner_text(), k.inner_text())
    d = k.locator('[data-olcum-dugme]')
    ok('düğme görünür ve "Ölçümü kapat" der', d.is_visible() and d.inner_text() == 'Ölçümü kapat', d.inner_text())
    d.click(); s.wait_for_timeout(100)
    cerez = [x for x in c.cookies('https://ysfdurak.com') if x['name'] == 'olcum_kapali']
    ok('kapat → durum kapalı, düğme "Ölçümü aç"', 'ölçüm kapalı' in k.inner_text() and d.inner_text() == 'Ölçümü aç', k.inner_text())
    ok('kapatma ortak ysfdurak.com çerezine yazıldı', cerez and cerez[0]['value'] == '1', cerez)
    s.reload(); s.wait_for_timeout(800)
    ok('yeniden açınca durum kapalı kalır', 'ölçüm kapalı' in s.locator('[data-olcum-ayar]').inner_text())
    s.locator('[data-olcum-dugme]').click(); s.wait_for_timeout(100)
    ok('aç → durum açık', 'ölçüm açık' in s.locator('[data-olcum-ayar]').inner_text())
    ok('sayfa hatası yok', not hatalar, hatalar)
    # Kopya (resmî adres dışı): ölçüm hiç yüklenmez, anahtar bunu söyler
    s2 = c.new_page(); s2.goto('https://kurum.example.com/hakkinda.html'); s2.wait_for_timeout(800)
    k2 = s2.locator('[data-olcum-ayar]')
    ok('kopyada "ölçüm yok", düğme gizli', 'ölçüm yok' in k2.inner_text() and not k2.locator('[data-olcum-dugme]').is_visible(), k2.inner_text())
    b.close()
print('Ölçüm anahtarı:', 'tamam' if all(sonuc) else 'HATA')
sys.exit(0 if all(sonuc) else 1)
