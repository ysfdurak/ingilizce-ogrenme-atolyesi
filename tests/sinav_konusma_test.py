"""Sınav çözümü, taktikler, alan, iş/mülakat İngilizcesi, rol oyunu, telaffuz, kamera, seçimli hikâye testi (Aralık 2026).
Çalıştırma: python3 tests/sinav_konusma_test.py [chrome-yolu]"""
import functools, http.server, socketserver, sys, threading, os, json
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
    pg.goto(URL+'?notour'); pg.wait_for_selector('#onquick'); pg.click('#onquick'); pg.wait_for_timeout(1200)
    # çözüm verisi bütün soruları kapsıyor
    r=pg.evaluate("""async()=>{await exYukle();await exEkYukle();let eks=[];EXB.forEach(it=>{if(it.qs)it.qs.forEach((q,i)=>{if(!EXA[it.id+'#'+i])eks.push(it.id+'#'+i)});else if(!EXA[it.id])eks.push(it.id)});return eks}""")
    ok('exb-ek.js her soruyu kapsıyor', not r, r[:5])
    # adım adım çözüm: bir zaman sorusu
    pg.evaluate("go('sinav')"); pg.wait_for_timeout(600)
    pg.evaluate("()=>{const it=EXB.find(x=>x.id==='d037');EXS={m:'b',t:'dil',qs:[exSoruKur(it,-1)],ans:[null],mk:{},i:0,t0:Date.now(),end:null,fb:false,done:false};go('sinavq')}"); pg.wait_for_timeout(300)
    pg.click('[data-exo="0"]'); pg.click('[data-excz]'); pg.wait_for_selector('.czs')
    t=pg.inner_text('.excz'); ok('çözüm: ipucu ve şık notu (since → Present Perfect, zaman farkı)', 'since' in t.lower() and 'zaman:' in t, t[:300])
    pg.evaluate("document.querySelector('.czcp').open=true"); ok('cümleyi parçala: özne ve yüklem işaretli', pg.locator('.cpoz').count()>0 and pg.locator('.cpyu').count()>0)
    # taktikler
    pg.evaluate("go('taktikler')"); pg.wait_for_selector('[data-tk]'); n=pg.locator('[data-tk]').count(); ok('17 taktik listelendi', n==17, n)
    pg.click('[data-tk="baglac"]'); pg.wait_for_selector('#tks'); pg.click('#tks'); pg.wait_for_timeout(300)
    ok('taktik seti başlıyor', 'Bağlacın ilişkisi' in pg.inner_text('.exbar'))
    # sınav düzeni: YDS ve YÖKDİL 80'er soru
    pg.evaluate("go('exduzen')"); pg.wait_for_timeout(500)
    r=pg.evaluate("()=>[exDuzen('Y'),exDuzen('K')].map(d=>d.reduce((a,x)=>a+x.b-x.a+1,0))"); ok('sınav düzeni: YDS ve YÖKDİL 80 soru', r==[80,80], r)
    # alan çalışması
    pg.evaluate("()=>{ALANF='fen';go('exalan')}"); pg.wait_for_timeout(500)
    r=pg.evaluate("()=>exFlat(EXB.filter(x=>x.f==='fen'&&x.t==='ent'&&!x.ex)).length"); ok('alan çevirisi: fen için en az 10 İng→Tr', r>=10, r)
    # zayıf alan denemesi ve program
    pg.evaluate("()=>{const h=HD();h.w='yds';h.st='yds';h.sd=new Date(Date.now()+30*864e5).toISOString().slice(0,10);save()}")
    r=pg.evaluate("()=>{const P=exProgram();return P&&P.p.length}"); ok('haftalık program 7 gün', r==7, r)
    pg.evaluate("exZayifBasla()"); pg.wait_for_timeout(400); ok('zayıf alan denemesi başlıyor', 'Zayıf alan' in pg.inner_text('.exbar'))
    # inatçı kelime
    r=pg.evaluate("async()=>{await ydsYukle();const w=YDSW[5];EXD().iw={[w.w+'|'+w.p]:2};return [exInatciMi(w),exInatci().length>=1]}"); ok('inatçı kelime işaretleniyor', r==[True,True], r)
    # telaffuz kelime farkı
    r=pg.evaluate("()=>{const F=sesFark('I would like a cup of tea, please.','i would like a cup of t please');return [F.eks.map(x=>x.replace(/\\W/g,'')),F.p]}"); ok('telaffuz: anlaşılmayan kelime bulunuyor', r[0]==['tea'] and 80<=r[1]<100, r)
    # iş İngilizcesi
    pg.evaluate("()=>{ISX={id:'is2',i:0,ok:0,c:null,tab:'a'};go('ismodul')}"); pg.wait_for_timeout(300)
    for i in range(5):
        dog=pg.evaluate("ISMD.find(m=>m.id==='is2').q[ISX.i][2]"); pg.click(f'[data-iso="{dog}"]'); pg.click('#isn')
    ok('iş modülü alıştırması 5/5', pg.evaluate("S.isq.is2")==5)
    # rol oyunu: yazarak
    pg.evaluate("rolAc('r-gun-otel')"); pg.wait_for_selector('#rli')
    for t in ['I have a reservation under Demir','Sure, here you are','No thanks','What time is breakfast?','Thank you']:
        pg.fill('#rli',t); pg.click('#rlg'); pg.wait_for_timeout(120)
    ok('rol oyunu sonu ve puan', pg.locator('.m3res').count()==1 and pg.evaluate("S.rol['r-gun-otel']")==100)
    ok('kendi yapay zekânla: istem seviyeyi ve senaryoyu içeriyor', 'hotel' in pg.input_value('#aiis') and 'CEFR' in pg.input_value('#aiis'))
    # mülakat
    pg.evaluate("()=>{MLX='m05';go('mlsoru')}"); pg.wait_for_selector('#mlt')
    pg.fill('#mlt','Last year our deliveries were late. I was asked to fix it. I noticed that trucks waited for documents. As a result, on-time deliveries rose to 96 per cent and the team was happy with it.')
    pg.click('#mlk'); ok('mülakat: STAR dört parça', 'dört parça' in pg.inner_text('#mlh'), pg.inner_text('#mlh'))
    # seçimli hikâye
    pg.evaluate("()=>{SCX={id:'sc1',k:'a',yol:[],p:0,m:0};go('secim')}")
    for i in range(5):
        if pg.locator('[data-scc]').count()==0: break
        pg.click('[data-scc="0"]')
    ok('seçimli hikâye sona ulaşıyor', pg.locator('.m3res').count()==1)
    # doğal ses: her LSD metni için dosya ve satır zamanı
    r=pg.evaluate("async()=>{await sesManYukle();return LSD.filter(x=>!LSDSES[x.id]||LSDSES[x.id].length!==x.x.length).map(x=>x.id)}")
    ok('doğal ses: bütün dinleme metinleri', not r, r[:5])
    # kamera (OCR) — yalnız kütüphanenin yüklendiğini dene (tanıma ağır)
    # kamera (OCR): tuvale yazılan metin cihazda tanınmalı. Kütüphane kendi seçtiği çekirdek dosyasını isterse (ör. relaxed SIMD) burada düşer.
    r=pg.evaluate("""async()=>{const c=document.createElement('canvas');c.width=900;c.height=200;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,900,200);x.fillStyle='#000';x.font='40px serif';x.fillText('The researchers were reluctant',20,80);x.fillText('to abandon their hypothesis.',20,150);
      const bl=await new Promise(r=>c.toBlob(r,'image/png'));const t=await ocrTani(bl);return ocrKelimeler(t).map(o=>o.w.w)}""")
    ok('kamera: fotoğraftaki kelimeler tanınıyor', 'reluctant' in r and 'hypothesis' in r, r)
    ok('sayfa hatası yok', not hatalar, hatalar[:3])
    b.close()
srv.shutdown(); print(f'{sum(sonuc)}/{len(sonuc)}'); sys.exit(0 if all(sonuc) else 1)
