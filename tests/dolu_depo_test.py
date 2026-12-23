"""Tarayıcı deposu doluyken ilerleme uyarısız kaybolmaz (24 Aralık 2026). Çalıştırma: python3 tests/dolu_depo_test.py [chrome-yolu]"""
import functools, http.server, os, sys, threading
from playwright.sync_api import sync_playwright
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME = sys.argv[1] if len(sys.argv) > 1 else None


class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=REPO)); threading.Thread(target=srv.serve_forever, daemon=True).start()
sorun = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME, args=['--no-sandbox']) if CHROME else p.chromium.launch()
    s = b.new_context(service_workers='block', viewport={'width': 390, 'height': 844}).new_page()
    s.goto(f'http://127.0.0.1:{srv.server_address[1]}/'); s.wait_for_timeout(2500)
    s.evaluate('() => { S.xp += 5; save(); }')
    if s.locator('#depoUyari').count(): sorun.append('boş depoda uyarı çıktı')
    s.evaluate("() => { let n = 1 << 20, i = 0; while (n > 0) { try { localStorage.setItem('dolgu' + (i++), 'x'.repeat(n)); } catch (e) { n = n >> 1; } } }")
    s.evaluate("() => { for (let i = 0; i < 40; i++) S.sr['deneme' + i + '|noun'] = { b: 1, due: Date.now(), w: 0, r: 1 }; save(); }")
    if 'kaydedilemiyor' not in ''.join(s.locator('#depoUyari').all_inner_texts()): sorun.append('dolu depoda uyarı yok')
    if s.evaluate('document.documentElement.scrollWidth > innerWidth'): sorun.append('uyarı 390 px ekranda taşıyor')
    if os.environ.get('RESIM'): s.screenshot(path=os.environ['RESIM'])
    s.evaluate("() => { Object.keys(localStorage).filter(k => k.startsWith('dolgu')).forEach(k => localStorage.removeItem(k)); save(); }")
    if s.locator('#depoUyari').count() or not s.evaluate("JSON.parse(localStorage.getItem('kv1')).sr['deneme39|noun']"): sorun.append('yer açılınca kayıt ya da uyarı düzelmedi')
    b.close()
srv.shutdown()
print('\n'.join(sorun) or 'Dolu depo: uyarı çıkıyor, yer açılınca kalkıyor, ilerleme yazılıyor')
sys.exit(1 if sorun else 0)
