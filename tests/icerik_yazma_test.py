"""İçerik bütünlüğü ve yazma kontrolü testi (Aralık 2026). Çalıştırma: python3 tests/icerik_yazma_test.py [chrome-yolu]
İçerik: seviye başına asgari sayılar (A1 hikâye, hata, kalıp, telaffuz; B1/B2 dinleme), kimlik tekrarı yok,
kalıp sorusunun cevabı örnek cümlede geçiyor, dinleme dikte cümlesi o satırda geçiyor, soru cevap dizini şıklarda.
Yazma: sık hata taraması doğru cümlede alarm vermez, yanlış cümlede yakalar; görev kalıbı sayımı çalışır."""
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
    b=p.chromium.launch(**({'executable_path':CHROME} if CHROME else {})); pg=b.new_page(); hatalar=[]; pg.on('pageerror',lambda e:hatalar.append(str(e)))
    pg.goto(URL+'?notour'); pg.wait_for_timeout(1200); pg.click('#onquick'); pg.wait_for_timeout(1200)
    r=pg.evaluate("""async()=>{await icerikYukle();const say=(A,l)=>A.filter(x=>x.l===l).length;
     const tekrar=A=>{const s=new Set(),d=[];A.forEach(x=>{if(s.has(x.id))d.push(x.id);s.add(x.id)});return d};
     const kalip=[];COL.forEach(o=>o.it.forEach(it=>{if(!new RegExp('\\\\b'+it[4].replace(/[.*+?^${}()|[\\]\\\\]/g,'\\\\$&')+'\\\\b','i').test(it[2]))kalip.push(o.id+':'+it[0])}));
     const dikte=[],soru=[];LSD.forEach(d=>{(d.dk||[]).forEach(([n,c])=>{const sat=d.x[n];if(!sat||!sat[1].toLowerCase().includes(c.toLowerCase().replace(/[.?!]+$/,'')))dikte.push(d.id+':'+n)});(d.q||[]).forEach(q=>{if(!(q[2]>=0&&q[2]<q[1].length))soru.push(d.id)})});
     STORIES.forEach(s=>(s.q||[]).forEach(q=>{if(!(q[2]>=0&&q[2]<q[1].length))soru.push(s.id)}));
     return {a1st:say(STORIES,'A1'),a1er:say(ERU,'A1'),a1co:say(COL,'A1'),a1pr:say(PRU,'A1'),b1:say(LSD,'B1'),b2:say(LSD,'B2'),
      tekrar:[...tekrar(STORIES),...tekrar(ERU),...tekrar(COL),...tekrar(PRU),...tekrar(LSD)],kalip,dikte,soru}}""")
    ok('A1: en az 18 hikâye, 7 hata seti, 4 kalıp seti, 4 telaffuz seti', r['a1st']>=18 and r['a1er']>=7 and r['a1co']>=4 and r['a1pr']>=4, r)
    ok('B1 ve B2: en az 35 dinleme', r['b1']>=35 and r['b2']>=35, r)
    ok('kimlik tekrarı yok', not r['tekrar'], r['tekrar'])
    ok('kalıp sorusunun cevabı örnek cümlede geçiyor', not r['kalip'], r['kalip'][:5])
    ok('dikte cümlesi o satırda geçiyor', not r['dikte'], r['dikte'][:5])
    ok('soru cevap dizini şıklarda', not r['soru'], r['soru'][:5])
    r=pg.evaluate("""()=>{const iyi=['I agree with you.','She doesn\\'t like tea.','Does she always walk?','I have an apple and a university bag.','In 2020 I moved.','at night','She has to go.'];
     const kotu=['I am agree.','He don\\'t work.','Does she likes tea?','I need informations.','See you in Monday.','I can swimming.','She have a dog.','We discussed about it.','It is more better.'];
     return {yanlis:iyi.filter(t=>wrHata(t).length),kacan:kotu.filter(t=>!wrHata(t).length)}}""")
    ok('sık hata taraması: doğru cümlede alarm yok', not r['yanlis'], r['yanlis'])
    ok('sık hata taraması: yanlış cümleleri yakalıyor', not r['kacan'], r['kacan'])
    r=pg.evaluate("""()=>{const x=WRT.T.find(t=>t.l==='A1');const ph=[];x.ph.forEach(([g,rs])=>rs.forEach(([e])=>ph.push(e)));const k=wrKalip(x,'Hello. '+ph[0]+' and more words here to pass the limit of fifteen words in total today.');
     const h=wrHints(x,'i am agree with this idea and i want to learn english in monday because it is fun for me.');return [k&&k.k>=1,h.some(z=>z.startsWith('⚠️')),h.join(' | ')]}""")
    ok('yazma ipuçları: kalıp sayımı ve hata uyarısı', r[0] and r[1], r)
    ok('sayfa hatası yok', not hatalar, hatalar[:3])
    b.close()
srv.shutdown(); print(f'{sum(sonuc)}/{len(sonuc)}'); sys.exit(0 if all(sonuc) else 1)
