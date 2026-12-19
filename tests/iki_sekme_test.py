"""İki sekmede ilerleme kaybı (tur 2, 19 Aralık 2026). Çalıştırma: python3 tests/iki_sekme_test.py [chrome-yolu]
Neden: S nesnesi açılışta okunup bellekte tutuluyor, kayıtta tamamı yazılıyordu; aynı tarayıcıda iki sekme açıkken son kaydeden
sekme öbüründe öğrenilen kelimeyi (tekrar kartı) ve XP'yi siliyordu. Artık öbür sekmenin kaydı birleştirilir."""
import functools, http.server, json, os, socketserver, sys, threading
from playwright.sync_api import sync_playwright
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME = sys.argv[1] if len(sys.argv) > 1 else None


class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(('127.0.0.1', 0), functools.partial(Q, directory=REPO)); threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_address[1]}/'
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME, args=['--no-sandbox']) if CHROME else p.chromium.launch()
    c = b.new_context(service_workers='block')
    a = c.new_page(); a.goto(URL); a.wait_for_timeout(2500)
    bb = c.new_page(); bb.goto(URL); bb.wait_for_timeout(2500)
    # A sekmesi bir kelimeyi öğrenir ve XP kazanır; B sekmesi (A'nın kaydını okumamış) bir ayarı değiştirip kaydeder
    a.evaluate("() => { S.sr['iki|sekme'] = {b: 2, due: Date.now() + 86400000, w: 0, r: 2}; S.xp += 15; save(); }")
    bb.wait_for_timeout(300)
    bb.evaluate("() => { S.au = !S.au; save(); }"); bb.wait_for_timeout(300)
    son = json.loads(a.evaluate("() => localStorage.getItem('kv1')") or '{}')
    b.close()
srv.shutdown()
sorun = []
if 'iki|sekme' not in (son.get('sr') or {}):
    sorun.append('B sekmesinin kaydı A sekmesinde öğrenilen kelimeyi sildi')
if (son.get('xp') or 0) < 15:
    sorun.append(f"XP düştü: {son.get('xp')}")
if sorun:
    print('İKİ SEKME: KIRMIZI\n- ' + '\n- '.join(sorun)); sys.exit(1)
print('İKİ SEKME: TEMİZ (öbür sekmenin kelimeleri ve XP korunuyor)')
