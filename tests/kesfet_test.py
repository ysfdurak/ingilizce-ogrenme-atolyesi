"""Keşfet (ING-05): seviyeye uygun altı alan üstte, kalanı "Tümü" altında; hiçbir alan kaybolmaz, arama hepsinde arar.
Kelime verisi ayrı dosyada (ING-06): yüklenen kelime sayısı ve ikinci açılışta sözlüğün yeniden istenmemesi. Çalıştırma: python3 tests/kesfet_test.py [chrome-yolu]"""
import functools, http.server, os, sys, threading
from playwright.sync_api import sync_playwright
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME = sys.argv[1] if len(sys.argv) > 1 else None
istenen = []


class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self):   # yayındaki _headers satırının karşılığı
        istenen.append(self.path)
        self.send_header('Cache-Control', 'public, max-age=31536000, immutable' if self.path.startswith('/veri/kelime.js') else 'no-cache')
        super().end_headers()


srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=REPO)); threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_address[1]}/'
sonuc = []
def ok(ad, kosul, ek=''): sonuc.append(bool(kosul)); print('✓' if kosul else '✗', ad, ek)
with sync_playwright() as p:
    b = p.chromium.launch(**({'executable_path': CHROME} if CHROME else {}))
    pg = b.new_context(service_workers='block', viewport={'width': 390, 'height': 844}).new_page(); hatalar = []
    pg.on('pageerror', lambda e: hatalar.append(str(e)))
    pg.goto(URL + '?notour'); pg.wait_for_timeout(1500); pg.click('#onquick'); pg.wait_for_timeout(1200)
    n = pg.evaluate('() => words.length')
    ok('bütün kelimeler yüklendi', n > 10000, n)
    tum = None
    for sv in ('A1', 'A2', 'B1', 'B2', 'C1', 'C2'):
        pg.evaluate("l => { S.lvl = l; S.dsa = 0; go('dersler') }", sv); pg.wait_for_timeout(150)
        ust = pg.evaluate("() => [...document.querySelectorAll('#dsone .hbt')].map(b => b.dataset.hb)")
        hepsi = pg.evaluate("() => [...document.querySelectorAll('[data-hb]')].map(b => b.dataset.hb)")
        ok(f'{sv}: üstte 6 alan, kalanı kapalı', len(ust) == 6 and pg.locator('[data-hb]:visible').count() == 6, ust)
        ok(f'{sv}: {len(hepsi)} alanın hepsi duruyor, tekrar yok', len(hepsi) == 24 and len(set(hepsi)) == 24 and (tum is None or set(hepsi) == tum)); tum = set(hepsi)
    yuk = pg.evaluate('() => document.documentElement.scrollHeight')
    ok('telefonda sayfa kısa (önce 2.764 px)', yuk < 1300, yuk)
    pg.evaluate("() => { S.lvl = 'A1'; go('dersler') }")
    pg.fill('#dsq', 'mülakat'); ok('arama kapalı bölümde de bulur', pg.locator('[data-hb]:visible').evaluate_all('l => l.map(b => b.dataset.hb)') == ['mulakat'])
    pg.fill('#dsq', ''); ok('arama silinince yeniden altı alan', pg.locator('[data-hb]:visible').count() == 6)
    pg.click('#dstum > summary'); ok('"Tümü" açılınca 24 alan', pg.locator('[data-hb]:visible').count() == 24)
    ok('dokunma hedefi en az 48 px', pg.locator('#dstum > summary').bounding_box()['height'] >= 48)
    pg.evaluate("() => { go('home'); go('dersler') }"); ok('açık bırakılan bölüm açık kalır', pg.locator('[data-hb]:visible').count() == 24)
    # Seviyede içeriği biten alan öne çıkmaz
    pg.evaluate("() => { S.dsa = 0; NMU.filter(x => x.l === 'A1').forEach(x => { S.m3 = S.m3 || {}; }); const e = lvMods; window.lvMods = l => e(l).map(m => m.k === 'nm' ? { ...m, d: m.n } : m); go('dersler') }"); pg.wait_for_timeout(150)
    ust = pg.evaluate("() => [...document.querySelectorAll('#dsone .hbt')].map(b => b.dataset.hb)")
    ok('biten alanın yerine sıradaki aday gelir', 'sayilar' not in ust and len(ust) == 6, ust)
    pg.locator('#dsone [data-hb=grammar]').click(); pg.wait_for_timeout(300); ok('kart alanı açar', pg.evaluate('() => cur') == 'grammar')
    ilk = sum('/veri/kelime.js' in x for x in istenen); pg.goto(URL); pg.wait_for_function('() => typeof words !== "undefined" && words.length > 10000')
    ok('ikinci açılışta sözlük yeniden istenmez', ilk == 1 and sum('/veri/kelime.js' in x for x in istenen) == 1 and sum(x.startswith('/app.js') for x in istenen) == 2)
    ok('sayfa hatası yok', not hatalar, hatalar[:2])
    if os.environ.get('RESIM'):
        for w in (390, 1280): pg.set_viewport_size({'width': w, 'height': 900}); pg.evaluate("() => { S.dsa = 0; go('dersler') }"); pg.wait_for_timeout(300); pg.screenshot(path=f"{os.environ['RESIM']}-{w}.png")
    b.close()
srv.shutdown()
print('SONUÇ:', f'{sum(sonuc)}/{len(sonuc)}'); sys.exit(0 if all(sonuc) else 1)
