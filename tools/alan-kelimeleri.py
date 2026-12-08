"""YÖKDİL alan kelimeleri listesini üretir (Aralık 2026): alan-kelimeleri.js.
Günün kelimesi YÖKDİL adayına seçtiği alanın (Sağlık, Sosyal, Fen) kelimesini gösterir; liste, uygulamanın kendi
exAlanKelime() hesabından (alanın sorularında diğer alanlara göre öne çıkan 60 sınav kelimesi) alınır.
Ana ekranda soru bankası (exb.js) yüklenmediği için hesap burada bir kez yapılır.
Çalıştırma: python3 tools/alan-kelimeleri.py [chrome-yolu]   ·   --kontrol: dosya güncel mi (CI)."""
import functools, http.server, socketserver, sys, threading, os, json, re
from playwright.sync_api import sync_playwright
KOK=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
arg=[a for a in sys.argv[1:] if not a.startswith('--')];CHROME=arg[0] if arg else None
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
socketserver.TCPServer.allow_reuse_address=True
srv=socketserver.TCPServer(('127.0.0.1',0),functools.partial(Q,directory=KOK)); threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(**({'executable_path':CHROME} if CHROME else {})); pg=b.new_page()
    pg.goto(f'http://localhost:{srv.server_address[1]}/?notour'); pg.wait_for_timeout(1000)
    d=pg.evaluate("async()=>{await icerikYukle();await exYukle();await ydsYukle();for(const k in EXAK)delete EXAK[k];return Object.fromEntries(['saglik','sosyal','fen'].map(f=>[f,exAlanKelime(f).map(key)]))}")
    b.close()
srv.shutdown()
yol=os.path.join(KOK,'alan-kelimeleri.js')
if '--kontrol' in sys.argv:
    cur=json.loads(re.search(r'var ALANK=(\{.*\});',open(yol,encoding='utf-8').read()).group(1))
    if cur!=d: sys.exit('alan-kelimeleri.js eski → python3 tools/alan-kelimeleri.py')
    print('alan-kelimeleri.js güncel:',{k:len(v) for k,v in d.items()})
else:
    open(yol,'w',encoding='utf-8').write('/* Üretildi: tools/alan-kelimeleri.py. YÖKDİL alanlarında öne çıkan sınav kelimeleri (YDS sözlüğü anahtarları). Elle düzenleme. */\nvar ALANK='+json.dumps(d,ensure_ascii=False,separators=(',',':'))+';\n')
    print({k:len(v) for k,v in d.items()})
