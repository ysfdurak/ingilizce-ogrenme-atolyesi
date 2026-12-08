"""Kurdurma ve geri getirme testi (Aralık 2026). Çalıştırma: python3 tests/donus_test.py [chrome-yolu]
Ders sonunda kurma kartı; konu ve kelime sayfasında "Tekrar listeme ekle"; paylaş hedefi; kısayollar; uzun aradan sonra
toparlama (10 kritik öğe bugün, kalanı yayılır); hedefe göre günün kelimesi (YÖKDİL alanı, YDS, seviye); arka plan için vade listesi."""
import functools, http.server, socketserver, sys, threading, os, json, time
from playwright.sync_api import sync_playwright
REPO=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME=sys.argv[1] if len(sys.argv)>1 else None
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
socketserver.TCPServer.allow_reuse_address=True
srv=socketserver.TCPServer(('127.0.0.1',0),functools.partial(Q,directory=REPO)); threading.Thread(target=srv.serve_forever,daemon=True).start()
URL=f'http://localhost:{srv.server_address[1]}/'
sonuc=[]
def ok(ad,kosul,ek=''): sonuc.append(bool(kosul)); print(('✓' if kosul else '✗'),ad,'' if kosul else ek)
m=json.load(open(os.path.join(REPO,'manifest.webmanifest'),encoding='utf-8'))
ok('manifest: 3 kısayol ve paylaş hedefi', len(m.get('shortcuts',[]))==3 and m.get('share_target',{}).get('params',{}).get('text')=='text')
with sync_playwright() as p:
    b=p.chromium.launch(**({'executable_path':CHROME} if CHROME else {})); pg=b.new_page(viewport={'width':390,'height':844}); hatalar=[]; pg.on('pageerror',lambda e:hatalar.append(str(e)))
    pg.goto(URL+'?notour'); pg.wait_for_timeout(1200); pg.click('#onquick'); pg.wait_for_timeout(1500)
    r=pg.evaluate("""()=>{window.dkKur={mumkun:()=>true,ac:()=>{window.__ac=1}};LS.done=false;lessonEnd();const k=!!document.querySelector('.kurk');document.querySelector('#kurb').click();return [k,window.__ac===1,S.kk]}""")
    ok('ders sonunda kurma kartı ve kurma çağrısı', r[0] and r[1] and r[2]==1, r)
    # konu sayfası
    pg.goto(URL+'dilbilgisi/a1-01-to-be-am-is-are/'); pg.wait_for_timeout(600)
    pg.click('.dk-liste button'); pg.wait_for_timeout(200)
    r=pg.evaluate("(()=>{const d=JSON.parse(localStorage.getItem('kv1'));const c=d.kart&&d.kart['g|a1-01'];return [!!c,c&&(c.due-Date.now())/864e5,document.querySelector('.dk-liste').innerText]})()")
    ok('konu sayfası: tekrar listeme ekle → yarın sorulacak konu kartı', r[0] and 0.9<r[1]<1.1 and 'listende' in r[2], r)
    pg.goto(URL+'yds-kelimeleri/h/hamper/'); pg.wait_for_timeout(600); pg.click('.dk-liste button'); pg.wait_for_timeout(200)
    r=pg.evaluate("(()=>{const d=JSON.parse(localStorage.getItem('kv1'));return d.sr['hamper|verb']})()")
    ok('kelime sayfası: öğrenme listesine eklendi', r and r.get('q')==1, r)
    # paylaş hedefi
    pg.goto(URL+'?paylas=1&text='+'I%20need%20to%20borrow%20some%20money'); pg.wait_for_timeout(2500)
    r=pg.evaluate("[cur,document.querySelector('.hw b')&&document.querySelector('.hw b').textContent]")
    ok('paylaş: metinden kelime bulundu', r[0]=='paylas' and r[1] in ('borrow','money','need'), r)
    pg.evaluate("document.querySelector('#pye')&&document.querySelector('#pye').click()")
    ok('paylaş: listeye eklendi', pg.evaluate("Object.entries(S.sr).some(([k,s])=>s.q&&/^(borrow|money|need)\\|/.test(k))"))
    # toparlama
    pg.evaluate("""()=>{const g=864e5,now=Date.now();S.last=new Date(now-5*g).toDateString();S.tpr=null;S.tp=null;
      words.filter(w=>w.l==='A1'&&!w.k).slice(0,40).forEach((w,i)=>S.sr[key(w)]={b:3,due:now-i*1000-1,w:0,r:3,f:{s:3+i%5,d:5,st:2,n:3,l:0,lr:now-(6+i%4)*g}});save()}""")
    pg.reload(); pg.wait_for_timeout(2500)
    r=pg.evaluate("[Object.values(S.sr).filter(s=>s.b&&s.due<=Date.now()).length,!!S.tp,S.tp&&S.tp.g]")
    ok('toparlama: 5 gün aradan sonra 10 öğe bugün, kalanı yayıldı', r[0]==10 and r[1] and r[2]>=4, r)
    pg.evaluate("go('home')"); pg.wait_for_timeout(600)
    ok('ana ekranda hoş geldin kartı', 'Hoş geldin' in pg.inner_text('#main'))
    # günün kelimesi
    r=pg.evaluate("""async()=>{await ydsYukle();const h=HD();h.w='yds';h.st='yok';h.sf='saglik';const a=gununKelimesi();h.st='yds';const b=gununKelimesi();h.w='';const c=gununKelimesi();
      return [a.etiket,ALANK.saglik.includes(key(a.w)),b.etiket,c.etiket]}""")
    ok('günün kelimesi: YÖKDİL alanı, YDS ve seviyeye göre', r[0]=='YÖKDİL Sağlık' and r[1] and 'YDS' in r[2] and 'seviyesi' in r[3], r)
    pg.evaluate("go('home')"); pg.wait_for_timeout(600)
    ok('ana ekranda günün kelimesi kartı', pg.locator('.gunk').count()==1)
    r=pg.evaluate("async()=>{rozetGuncelle(3);await new Promise(r=>setTimeout(r,300));const c=await caches.open('ia-durum'),x=await c.match('vade.json');return x?(await x.json()).length:-1}")
    ok('arka plan sayımı için vade listesi yazıldı', r>=40, r)
    ok('sayfa hatası yok', not hatalar, hatalar[:3])
    b.close()
srv.shutdown()
print('SONUÇ:','hepsi geçti' if all(sonuc) else 'HATA'); sys.exit(0 if all(sonuc) else 1)
