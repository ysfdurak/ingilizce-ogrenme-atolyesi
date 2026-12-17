"""Tek tekrar motoru tarayıcı testi (Aralık 2026). Çalıştırma: python3 tests/tekrar_motoru_test.py [chrome-yolu]
Eski sabit aralıklı kuyruklar (dilbilgisi, deyim, ortak) FSRS kartına göçmeli; Bugünkü tekrar tek oturumda bütün türleri sormalı;
ders içi ilk sınama zamanlamaya yazılmamalı; tekrar borcu büyükken yeni kelime kotası düşmeli; deneme yanlışı karta girmeli."""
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
def ok(ad,kosul,ek=''): sonuc.append(bool(kosul)); print(('✓' if kosul else '✗'),ad,ek if not kosul else '')
now=int(time.time()*1000); gun=864e5
eski={'gm':{'onb':1},'lvl':'A1','xp':50,
      'grq':{'a1-01|0':{'d':now-1000,'s':1},'a1-01|1':{'d':now+gun,'s':2}},
      'idq':{'break the ice':{'d':now-1000,'s':2},'once in a blue moon':{'d':9e15,'s':5}},
      'rq':{'e|I am agree.':{'d':now-1000,'s':0}},
      'gr':{'a1-01':{'best':90,'last':90,'at':now-5*gun}}}
with sync_playwright() as p:
    b=p.chromium.launch(**({'executable_path':CHROME} if CHROME else {})); pg=b.new_page(); hatalar=[]; pg.on('pageerror',lambda e:hatalar.append(str(e)))
    pg.add_init_script(f"if(!sessionStorage.getItem('t')){{localStorage.setItem('kv1',{json.dumps(json.dumps(eski))});sessionStorage.setItem('t','1')}}")
    pg.goto(URL+'?notour'); pg.wait_for_timeout(2500)
    k=pg.evaluate("Object.keys(S.kart||{}).sort()")
    ok('göç: eski kayıtlar karta çevrildi', all(x in k for x in ['gq|a1-01|0','gq|a1-01|1','i|break the ice','i|once in a blue moon','e|I am agree.','g|a1-01']) and pg.evaluate('S.kv')==1, k)
    ok('göç: bitmiş deyim ileri tarihe, eski kayıt silinmedi', pg.evaluate("S.kart['i|once in a blue moon'].due>Date.now()+20*864e5&&!!S.idq['break the ice']"))
    ok('göç: konu kartı vadesi 1-7 gün sonra', pg.evaluate("(S.kart['g|a1-01'].due-Date.now())/864e5")>0.9)
    # tekrar borcu
    r=pg.evaluate("async()=>{await icerikYukle();const f=words.filter(w=>w.l==='A1').slice(0,60);f.forEach(w=>S.sr[key(w)]={b:3,due:Date.now()-1000,w:0,r:3});S.dn=8;return [yeniKota(f).n,yeniKota(f.slice(0,30)).n,yeniKota(f.slice(0,10)).n]}")
    ok('tekrar borcu: 60 bekleyen → 0 yeni, 30 → 4 yeni, 10 → 8 yeni', r==[0,4,8], r)
    # Bugünkü tekrar
    pg.evaluate("go('tekrar')"); pg.wait_for_timeout(800)
    ok('Tekrar ekranında tek başlat düğmesi', pg.locator('#rvgo').count()==1)
    pg.evaluate("document.querySelector('#rvgo').click()"); pg.wait_for_timeout(800)
    n=pg.evaluate("RVQ&&RVQ.qs.length"); tur=pg.evaluate("RVQ.qs.map(x=>x.w?'kelime':x.key.split('|')[0])")
    ok('oturum karışık: kelime ve kelime dışı türler birlikte', n and n<=20 and 'kelime' in tur and any(t!='kelime' for t in tur), tur)
    once=pg.evaluate("JSON.stringify(S.kart)")
    # Bazı soru türleri ilk tıklamada ilerlemeyebilir (yazma kutusu, ses): sabit sayı değil koşul beklenir (hata defteri: sabit süre değil koşul).
    for i in range(n*3):
        if pg.evaluate("RVQ.i>=RVQ.qs.length"): break
        # "İfadeyi kur": bütün kelimelere basılıp Kontrol et denir. Eskiden yalnız ilk kelimeye basılıyordu; soru çıkınca
        # oturum hiç bitmiyor ve test 6 koşunun 1'inde kırmızı oluyordu (17 Aralık 2026).
        pg.evaluate("""()=>{const bt=()=>[...document.querySelectorAll('#m3card button')],kb=bt().find(b=>b.textContent.trim()==='Kontrol et');
          if(kb&&bt().some(b=>b.textContent.trim()==='Sıfırla')){bt().map(b=>b.textContent.trim()).filter(t=>t!=='Sıfırla'&&t!=='Kontrol et').forEach(t=>{const b=bt().find(x=>x.textContent.trim()===t&&!x.disabled);if(b)b.click()});
            const k2=bt().find(b=>b.textContent.trim()==='Kontrol et');if(k2)k2.click();return}
          const o=document.querySelector('#m3card .opt, #m3card [data-qo]');if(o){o.click();return}
          const inp=document.querySelector('#m3card input');if(inp){inp.value='xyz';const b=document.querySelector('#m3card .btn');if(b)b.click();return}
          const any=document.querySelector('#m3card button');if(any)any.click()}""")
        pg.wait_for_timeout(150); pg.evaluate("const n=document.querySelector('#m3n');if(n)n.click()"); pg.wait_for_timeout(150)
    ok('oturum bitti, kartlar güncellendi', pg.evaluate("RVQ.i>=RVQ.qs.length") and pg.evaluate("JSON.stringify(S.kart)")!=once)
    # ders içi ilk sınama
    r=pg.evaluate("""async()=>{const w=words.find(x=>x.l==='A1'&&isNewW(x)&&!x.k);UWL=[w];LS=null;DOPEN=false;go('lesson');await new Promise(r=>setTimeout(r,500));
      const k=key(w),st=LS.st.map(s=>s.k);LS.i=st.indexOf('quiz');runStep();award(w,true);const ilk=!!(S.sr[k]&&S.sr[k].f);
      LS.i=st.indexOf('type');runStep();award(w,true);return [st.join(','),ilk,!!S.sr[k].f]}""")
    ok('ders içi ilk sınama zamanlamaya yazılmadı, yazma adımı yazıldı', r[1]==False and r[2]==True, r)
    # deneme yanlışı
    r=pg.evaluate("""async()=>{await exYukle();const it=EXB.find(x=>!x.qs&&x.o);EXS={m:'p',t:it.t,qs:exFlat([it]),ans:[(it.a+1)%it.o.length],i:0,t0:Date.now()-60000,done:false};exFinish();return !!S.kart['x|'+it.id+'|-1']&&!!rqBuild('x|'+it.id+'|-1')}""")
    ok('deneme yanlışı karta girdi ve tekrar sorusu kuruluyor', r)
    ok('sayfa hatası yok', not hatalar, hatalar[:3])
    b.close()
srv.shutdown()
print('SONUÇ:','hepsi geçti' if all(sonuc) else 'HATA'); sys.exit(0 if all(sonuc) else 1)
