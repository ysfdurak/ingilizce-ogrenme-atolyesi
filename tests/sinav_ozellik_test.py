"""Sınav özellikleri ve hatırlatıcı testi (Aralık 2026). Çalıştırma: python3 tests/sinav_ozellik_test.py [chrome-yolu]
Soru başı süre kaydedilir ve sonuçta gösterilir; puan tahmini hedefe göre doğru sayısını söyler; YÖKDİL alan kelimeleri çıkar;
takvim hatırlatıcısı her gün tekrarlanan geçerli bir .ics indirir; 7. gün geri dönüş olayı bir kez yazılır."""
import functools, http.server, socketserver, sys, threading, os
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
with sync_playwright() as p:
    b=p.chromium.launch(**({'executable_path':CHROME} if CHROME else {})); ctx=b.new_context(accept_downloads=True); pg=ctx.new_page(); hatalar=[]; pg.on('pageerror',lambda e:hatalar.append(str(e)))
    pg.goto(URL+'?notour'); pg.wait_for_timeout(1200); pg.click('#onquick'); pg.wait_for_timeout(1500)
    pg.evaluate("async()=>{await exYukle();exStart('b','kel')}"); pg.wait_for_timeout(700)
    for i in range(3):
        pg.wait_for_timeout(400); pg.evaluate("EXS.i=Math.min(EXS.i+1,EXS.qs.length-1);sinavq()")
    pg.evaluate("EXS.ans=EXS.qs.map(q=>q.a);exFinish()"); pg.wait_for_timeout(600)
    r=pg.evaluate("[Object.values(EXS.res.ty).reduce((a,r)=>a+(r.s||0),0),document.body.innerText.includes('Soru başına ortalama')]")
    ok('soru başı süre kaydedildi ve sonuçta gösterildi', r[0]>=1000 and r[1], r)
    t=pg.evaluate("()=>{const D=EXD(),h=HD();h.w='yds';h.st='yds';h.sp=70;D.h=[{d:Date.now(),sc:55,ok:22,n:40},{d:Date.now(),sc:60,ok:24,n:40},{d:Date.now(),sc:65,ok:26,n:40}];save();go('sinav');return 1}")
    pg.wait_for_timeout(800); txt=pg.inner_text('#main')
    ok('puan tahmini: aralık ve hedef için gereken doğru', 'Puan tahmini' in txt and '55–65' in txt and '56 doğru' in txt, txt[:300])
    n=pg.evaluate("async()=>{await ydsYukle();HD().sf='saglik';return exAlanKelime('saglik').length}")
    ok('YÖKDİL sağlık alan kelimeleri çıkarıldı', n>=20, n)
    pg.evaluate("go('tekrar')"); pg.wait_for_timeout(600)
    with pg.expect_download() as d: pg.evaluate("document.querySelector('#icsb').click()")
    ics=open(d.value.path(),encoding='utf-8').read()
    ok('takvim hatırlatıcısı: günlük, alarmlı, tekrar ekranına bağlantılı', 'RRULE:FREQ=DAILY' in ics and 'BEGIN:VALARM' in ics and 'DTSTART:' in ics and 'ekran=tekrar' in ics and ics.count('BEGIN:VEVENT')==1, ics[:200])
    r=pg.evaluate("()=>{const l=[];window.dkOlay=a=>l.push(a);S.ilk=Date.now()-8*864e5;S.d7=0;donusOlc();donusOlc();return l}")
    ok('7. gün geri dönüş olayı bir kez yazıldı', r==['donus:7gun'], r)
    ok('sayfa hatası yok', not hatalar, hatalar[:3])
    b.close()
srv.shutdown()
print('SONUÇ:','hepsi geçti' if all(sonuc) else 'HATA'); sys.exit(0 if all(sonuc) else 1)
