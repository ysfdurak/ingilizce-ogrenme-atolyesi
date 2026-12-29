"""Arama motorunun gördüğü sayfa testi (29 Aralık 2026). Çalıştırma: python3 tests/arama_gorunumu_test.py [chrome-yolu]
Neden: Google sayfayı betik çalıştıktan SONRAKİ hâliyle değerlendirir. app.js ilk açılışta tanıtım metnini ve konu
bağlantılarını silip karşılama kartını bırakıyordu; ana sayfa 55 kelimeye iniyor, konu sayfalarına bağlantı kalmıyordu.
Ayrıca: tek kelimelik YDS sayfaları (birbirinin şablonu) dizine kapalı kalır ve site haritasına girmez."""
import functools, glob, http.server, os, re, socketserver, sys, threading
from playwright.sync_api import sync_playwright
REPO=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME=sys.argv[1] if len(sys.argv)>1 else None
SITE='https://ingilizce-atolyesi.ysfdurak.com/'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
socketserver.TCPServer.allow_reuse_address=True
srv=socketserver.TCPServer(('127.0.0.1',0),functools.partial(Q,directory=REPO)); threading.Thread(target=srv.serve_forever,daemon=True).start()
URL=f'http://localhost:{srv.server_address[1]}/'
sonuc=[]
def ok(ad,kosul,ek=''): sonuc.append(bool(kosul)); print(('✓' if kosul else '✗'),ad,'' if kosul else ek)

harita=re.findall('<loc>([^<]+)',open(os.path.join(REPO,'sitemap.xml'),encoding='utf-8').read())
def dosya(u):
    y=u[len(SITE):]; return os.path.join(REPO,y+'index.html' if y=='' or y.endswith('/') else y if y.endswith('.html') else y+'.html')
kapali=[u for u in harita if os.path.exists(dosya(u)) and re.search(r'<meta name="robots" content="noindex',open(dosya(u),encoding='utf-8').read())]
ok('site haritasında dizine kapalı sayfa yok',not kapali,kapali[:3])
yok=[u for u in harita if not os.path.exists(dosya(u))]
ok('site haritasındaki her adresin dosyası var',not yok,yok[:3])
kel=glob.glob(os.path.join(REPO,'yds-kelimeleri/?/*/index.html'))
acik=[f for f in kel if 'content="noindex' not in open(f,encoding='utf-8').read()]
ok('tek kelime sayfaları dizine kapalı',len(kel)>0 and not acik,acik[:3])

GORUNEN="""()=>({kelime:document.body.innerText.split(/\\s+/).filter(Boolean).length,
 bag:[...document.querySelectorAll('a[href]')].filter(a=>a.offsetParent).map(a=>a.getAttribute('href')),
 tanit:!!(document.querySelector('#tanit')&&document.querySelector('#tanit').offsetParent),
 tasma:document.documentElement.scrollWidth-innerWidth})"""
with sync_playwright() as p:
    b=p.chromium.launch(**({'executable_path':CHROME} if CHROME else {}))
    for en,boy in ((412,900),(360,740),(1366,850)):
        c=b.new_context(viewport={'width':en,'height':boy}); pg=c.new_page(); pg.goto(URL); pg.wait_for_selector('#onquick:not([disabled])'); pg.wait_for_function('typeof go==="function"&&!document.querySelector("#boot")',timeout=20000)
        r=pg.evaluate(GORUNEN); konu=[h for h in r['bag'] if h.startswith('dilbilgisi/')]
        ok(f'{en} px: uygulama açıldıktan sonra ana sayfada en az 150 kelime',r['kelime']>=150,r['kelime'])
        ok(f'{en} px: konu dizini, YDS listesi ve en az 8 konuya bağlantı duruyor',{'dilbilgisi/','yds-kelimeleri/','yds-2027/'}<=set(r['bag']) and len(konu)>=9,r['bag'])
        ok(f'{en} px: yatay taşma yok',r['tasma']<=0,r['tasma'])
        kirik=[h for h in r['bag'] if not re.match('https?:|mailto:|#',h) and not os.path.exists(dosya(SITE+h))]
        ok(f'{en} px: kırık iç bağlantı yok',not kirik,kirik)
        pg.click('#onquick'); pg.wait_for_timeout(1200)
        ok(f'{en} px: ders açılınca tanıtım görünmez',not pg.evaluate(GORUNEN)['tanit'])
        pg.goto(URL); pg.wait_for_timeout(1800)
        ok(f'{en} px: geri gelen kullanıcıda tanıtım görünmez',not pg.evaluate(GORUNEN)['tanit'])
        c.close()
    b.close()
print(f'{sum(sonuc)}/{len(sonuc)}'); sys.exit(0 if all(sonuc) else 1)
