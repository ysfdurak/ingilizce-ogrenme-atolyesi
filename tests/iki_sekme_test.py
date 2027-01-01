"""İki sekmede ilerleme kaybı (tur 2, 19 Aralık 2026). Çalıştırma: python3 tests/iki_sekme_test.py [chrome-yolu]
Neden: S nesnesi açılışta okunup bellekte tutuluyor, kayıtta tamamı yazılıyordu; aynı tarayıcıda iki sekme açıkken son kaydeden
sekme öbüründe öğrenilen kelimeyi (tekrar kartı) ve XP'yi siliyordu. Artık öbür sekmenin kaydı birleştirilir."""
import functools, http.server, json, os, sys, threading
from playwright.sync_api import sync_playwright
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME = sys.argv[1] if len(sys.argv) > 1 else None


class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=REPO)); threading.Thread(target=srv.serve_forever, daemon=True).start()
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
    c.close()
    # Seri ve hedefler (1 Ocak 2027): seri aynı gün her sekmede bir artıyordu (6, 7, 8); düşürülen hedef öbür sekme yüzünden geri yükseliyordu;
    # uzun aradan sonra ana ekran kopmuş seriyi sürüyor gösteriyordu.
    sorun = []
    def sekmeler(n, kayit):
        c = b.new_context(service_workers='block', timezone_id='Europe/Istanbul')
        c.add_init_script("if (!localStorage.getItem('kv1')) { const g = n => new Date(Date.now() - n * 864e5).toDateString(); localStorage.setItem('kv1', JSON.stringify(" + kayit + ")); }")
        l = [c.new_page() for _ in range(n)]
        for s in l: s.goto(URL); s.wait_for_function("() => { try { return typeof award === 'function' && !!document.querySelector('#st').textContent } catch (e) { return false } }")
        return c, l
    OKU = "() => { const s = JSON.parse(localStorage.getItem('kv1')); return [s.streak, s.dn, s.hg, s.gm && s.gm.goal] }"
    c, l = sekmeler(3, "{xp: 500, streak: 5, last: g(1), started: true, lvl: 'A2', dn: 20, hg: 7, gm: {goal: 150}}"); seri = []
    for s in l: s.evaluate("() => award(words[0], true)"); s.wait_for_timeout(300); seri.append(s.evaluate(OKU)[0])
    if seri != [6, 6, 6]: sorun.append(f'seri aynı gün üç sekmede bir kez artmalı: {seri}')
    l[0].evaluate("() => { S.dn = 4; S.hg = 3; GMD().goal = 30; save(); }"); l[0].wait_for_timeout(300)
    l[1].evaluate("() => award(words[3], true)"); l[1].wait_for_timeout(300)
    if l[0].evaluate(OKU) != [6, 4, 3, 30]: sorun.append(f'düşürülen hedefler geri yükseldi: {l[0].evaluate(OKU)}')
    l[1].evaluate("() => { S.dn = 12; save(); }"); l[1].wait_for_timeout(300); l[0].evaluate("() => award(words[5], true)"); l[0].wait_for_timeout(300)
    if l[1].evaluate(OKU)[1] != 12: sorun.append(f'sonradan yükseltilen hedef kalmadı: {l[1].evaluate(OKU)}')
    c.close()
    for gun, dond, beklenen in ((12, '0', 0), (2, '0', 15), (2, 'haftaBas()', 0), (1, '0', 15), (0, '0', 15)):
        c, (s,) = sekmeler(1, f"{{xp: 500, streak: 15, last: g({gun}), started: true, lvl: 'A2'}}"); s.evaluate(f"() => {{ S.dond = {dond}; hud(); }}")
        if f'🔥 {beklenen}' != s.inner_text('#st').strip() or ('15 günlük serin var' in s.evaluate('gmMavi()')) != (beklenen == 15): sorun.append(f'{gun} gün önce çalışan (dondurma {dond}): beklenen {beklenen}, ekran {s.inner_text("#st")}')
        c.close()
    b.close()
srv.shutdown()
if 'iki|sekme' not in (son.get('sr') or {}):
    sorun.append('B sekmesinin kaydı A sekmesinde öğrenilen kelimeyi sildi')
if (son.get('xp') or 0) < 15:
    sorun.append(f"XP düştü: {son.get('xp')}")
if sorun:
    print('İKİ SEKME: KIRMIZI\n- ' + '\n- '.join(sorun)); sys.exit(1)
print('İKİ SEKME: TEMİZ (öbür sekmenin kelimeleri ve XP korunuyor)')
