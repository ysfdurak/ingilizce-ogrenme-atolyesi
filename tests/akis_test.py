"""Bugün akışı ve arayüz testi (Aralık 2026). Çalıştırma: python3 tests/akis_test.py [chrome-yolu]
Plan Tekrar → Yeni → Cümle kur → Ünite → Uygula sırasında; Seviye özeti ve harita Üniteler sekmesinde; Keşfet'te taşınanlar yok;
gizlenen bildirim telefonda alt menünün üstünde kalmıyor; seri haftada bir kez donduruluyor."""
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
    b=p.chromium.launch(**({'executable_path':CHROME} if CHROME else {})); pg=b.new_page(viewport={'width':390,'height':844}); hatalar=[]; pg.on('pageerror',lambda e:hatalar.append(str(e)))
    pg.goto(URL+'?notour'); pg.wait_for_timeout(1200); pg.click('#onquick'); pg.wait_for_timeout(1500)
    ok('ilk deneyim: önce kelime tanıtımı (en çok 3 yeni kelime)', pg.evaluate("cur==='lesson'&&LS.st[0].k==='intro'&&LS.st.filter(s=>s.k==='intro').length<=3"))
    pg.evaluate("gmToast('deneme')"); pg.wait_for_function("!GMTB",timeout=20000); pg.wait_for_timeout(500)
    r=pg.evaluate("(()=>{const e=document.getElementById('gmt'),r=e.getBoundingClientRect(),cs=getComputedStyle(e);return cs.visibility==='hidden'||r.top>=innerHeight})()")
    ok('gizlenen bildirim görünmüyor (390 px)', r)
    pg.evaluate("""()=>{const ws=words.filter(w=>w.l==='A1'&&!w.k).slice(0,12);ws.forEach(w=>S.sr[key(w)]={b:3,due:Date.now()-1,w:0,r:3});save()}""")
    pg.evaluate("go('home')"); pg.wait_for_timeout(600)
    sira=pg.evaluate("planSteps().map(x=>x.k)")
    ok('plan sırası: tekrar, yeni, cümle kur, ünite, uygula', sira[:5]==['rv','kel','urt','un','ug'], sira)
    ok('plan başlığında tahmini süre', ' dk' in pg.inner_text('.plan .gbar'))
    for ekran in ['seviye','yolculuk']:
        pg.evaluate(f"go('{ekran}')"); pg.wait_for_timeout(500)
        ok(f'{ekran}: Üniteler sekmesi ve alt menüde Üniteler seçili', pg.locator('[data-uns]').count()==3 and pg.evaluate("SEC[cur]")=='uniteler')
    pg.evaluate("go('dersler')"); pg.wait_for_timeout(500)
    ok("Keşfet'te seviye kartı ve harita kutusu yok", pg.locator('#dsv').count()==0 and pg.locator('[data-hb=yolculuk]').count()==0)
    r=pg.evaluate("""()=>{const g=864e5,d=n=>new Date(Date.now()-n*g).toDateString();
      S.streak=5;S.last=d(2);S.dond=0;seriGuncelle();const a=S.streak;
      S.last=d(2);seriGuncelle();const b2=S.streak;  // aynı hafta ikinci kez: dondurma yok
      S.streak=5;S.last=d(1);seriGuncelle();return [a,b2,S.streak]}""")
    ok('seri: bir gün kaçınca dondurma korur, aynı hafta ikinci kez korumaz', r[0]==6 and r[1]==1 and r[2]==6, r)
    r=pg.evaluate("""()=>{const u=UNITS.find(x=>x.l==='A1');const qs=unTestQs(u);const w=qs.filter(x=>/Kelimeyi seç/.test(x.lab||''));
      return [qs.some(x=>x.q[0]==='gap'),w.every(x=>x.q[2].length>=4),qs.filter(x=>x.ses||/hakkında/.test(x.lab||'')).every(x=>/^[A-Z]/.test(x.q[1])&&!/[ğüşıöç]/.test(x.q[1]))]}""")
    ok('ünite testi: yazma sorusu var, kelime soruları 4 şıklı, anlama soruları İngilizce', all(r), r)
    r=pg.evaluate("""()=>{const a=words.filter(w=>w.l==='A1'&&!w.k);const ek=a.filter(wEk);S.f.t='';UWL=null;const h=nwHavuz(a);return [ek.length>500&&ek.length<900,h.every(w=>!wEk(w)),lvMods('A1').some(m=>m.k==='ek')]}""")
    ok('A1 çekirdek/ek: ek paketler ayrı, günlük ders önce çekirdek', all(r), r)
    r=pg.evaluate("""()=>{const s=STORIES[0];S.mt={};mtKaydet('st',s.id);const a=!mtSiradaki();S.mt['st|'+s.id].due=Date.now()-1;const b=mtSiradaki();mtKaydet('st',s.id);return [a,!!b&&b.it.id===s.id,S.mt['st|'+s.id].n===1]}""")
    ok('metin tekrarı: 7 gün sonra önerilir, okununca 30 güne ertelenir', all(r), r)
    r=pg.evaluate("""nxIfade("could you tell me the way to the station please",["Could you …","I'd like …"]).map(x=>x[1])""")
    ok('konuşma: hedef ifade kontrolü', r==[True,False], r)
    ok('sayfa hatası yok', not hatalar, hatalar[:3])
    b.close()
srv.shutdown()
print('SONUÇ:','hepsi geçti' if all(sonuc) else 'HATA'); sys.exit(0 if all(sonuc) else 1)
