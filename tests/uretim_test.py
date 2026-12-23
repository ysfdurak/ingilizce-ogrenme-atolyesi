"""Günlük üretim, kanıtla tamamlama, sesli ünite testi ve plan süresi (Aralık 2026). Çalıştırma: python3 tests/uretim_test.py [chrome-yolu]
Konuşma tanıma ve seslendirme sahte nesneyle denenir: CI makinesinde mikrofon ve ses yoktur."""
import functools, http.server, os, socketserver, sys, threading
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
SAHTE="""window.__soz='';window.SpeechRecognition=window.webkitSpeechRecognition=class{start(){const s=window.__soz;setTimeout(()=>{const r=[{transcript:s}];r.isFinal=true;this.onresult({resultIndex:0,results:[r]});this.onend()},60)}stop(){}};
window.__okunan=[];Object.defineProperty(window,'speechSynthesis',{value:{cancel(){},getVoices(){return[]},addEventListener(){},speak(u){window.__okunan.push(u.text);if(window.__sesHata)setTimeout(()=>u.onerror&&u.onerror(),5)}}});"""
with sync_playwright() as p:
    b=p.chromium.launch(**({'executable_path':CHROME} if CHROME else {})); pg=b.new_page(viewport={'width':390,'height':844}); hatalar=[]; pg.on('pageerror',lambda e:hatalar.append(str(e)))
    pg.add_init_script(SAHTE)
    pg.goto(URL+'?notour'); pg.wait_for_selector('#onquick'); pg.click('#onquick'); pg.wait_for_function("typeof cur!=='undefined'&&cur==='lesson'"); pg.evaluate("icerikYukle()")
    # --- plan süresi ---
    r=pg.evaluate("""()=>{S.lvl='A1';S.sr={};LS=null;go('home');const u=unCur('A1'),x=planSteps().find(s=>s.k==='un');const st=unSteps(u).filter(s=>s.core&&s.k!=='kel').flatMap(s=>s.items).slice(0,2);return [x.m,st.reduce((a,i)=>a+i.m,0)]}""")
    ok('ünite adımının süresi sıradaki iki adımın toplamı', r[0]==r[1] and r[0]>8, r)
    r=pg.evaluate("planDk('40 soru · 90 dk · puan')+'|'+planDk('10 soru (~12 dk)')+'|'+planDk('')"); ok('açıklamadaki süre plana girer', r=='90|12|0', r)
    # --- cümle kur: yeni kelime ---
    r=pg.evaluate("""()=>{go('home');planSteps().find(s=>s.k==='urt').go();return cur}"""); ok('kelime öğrenmeden: kelime dersine yönlendirir', r=='lesson', r)
    pg.evaluate("""()=>{LS=null;['friend','age'].forEach((n,i)=>{const w=words.find(x=>x.w===n&&x.p==='noun');S.sr[key(w)]={b:1,due:Date.now()+864e5,w:0,r:2,f:{s:2,d:5,st:2,n:1,l:0,lr:Date.now()-i*1000}}});save();go('home')}""")
    pg.evaluate("planSteps().find(s=>s.k==='urt').go()"); pg.wait_for_selector('#urt')
    ok('ilk soru son çalışılan kelimeyle', 'friend' in pg.inner_text('#main'))
    def dene(t): pg.fill('#urt',t); pg.click('#urc'); pg.wait_for_timeout(40)
    for t,ad in [('','boş'),('friend','tek kelime'),('friend friend friend','aynı kelime'),('My brother is tall.','kelime yok'),('friend qwe asdf zxcv','İngilizce değil'),('She is my best friend.','örneğin aynısı')]:
        dene(t); ok(f'geçmez: {ad}', pg.locator('#urf .bad').count()==1 and pg.evaluate("Object.keys(S.urt.s).length")==0)
    dene("My friend don't like tea and he don't eat fish."); ok('sık hata uyarısı, istenirse yine kaydedilir', pg.locator('#urz').count()==1)
    dene('My friend Ayşe lives in Izmir.'); ok('düzgün cümle kaydedilir (özel ad ve Türkçe harf sorun değil)', pg.locator('#urn').count()==1)
    pg.click('#urn'); pg.evaluate("window.__soz='what is the age of your car'"); pg.click('#urm'); pg.wait_for_timeout(200)
    ok('söylenen cümle kutuya yazılır', pg.input_value('#urt')=='what is the age of your car'); pg.click('#urc'); pg.click('#urn')
    ok('oturum sonu: defter ve plan adımı tamam', 'Cümle defterin · 2' in pg.inner_text('#main') and pg.evaluate("planSteps().find(s=>s.k==='urt').done"))
    ok('aynı gün yeniden sorulmaz', pg.evaluate("urtKuyruk().length")==0)
    # --- ertesi gün ---
    pg.evaluate("""()=>{Object.values(S.urt.s).forEach(e=>e.o='2026-01-01');GMD().ev={};S.sr['friend|noun'].due=Date.now()-1;URX=null;go('uretim')}"""); m=pg.inner_text('#main')
    ok('başka gün: Türkçesi görünür, İngilizcesi ve eski cümle görünmez', ('arkadaş' in m or 'yaş' in m) and 'friend' not in m and 'age' not in m.lower().replace('sayfa',''), m[:300])
    k=pg.evaluate("key(URX.q[0].w)"); kel=k.split('|')[0]
    dene('I live in a big city.'); ok('yanlış kelimede ilk harf ipucu', 'ile başlıyor' in pg.inner_text('#urf'))
    dene(f'The {kel} of my sister is nice.'); ok('hatırlanınca eski cümle gösterilir ve kapanır', 'Önceki cümlen' in pg.inner_text('#main') and pg.evaluate(f"S.urt.s['{k}'].n")==1)
    pg.click('#urn'); k2=pg.evaluate("key(URX.q[1].w)"); w0=pg.evaluate(f"S.sr['{k2}'].w||0"); pg.click('#urx')
    ok('hatırlanamayan: tekrar motoruna yanlış yazılır, açık kalır, aynı gün sorulmaz', pg.evaluate(f"S.sr['{k2}'].w")==w0+1 and pg.evaluate(f"!S.urt.s['{k2}'].n&&!urtKuyruk().some(x=>key(x.w)==='{k2}')"))
    r=pg.evaluate("""()=>{const g=words.find(w=>w.w==='go'&&w.p==='verb');return [urtBak(g,'I went to work by bus.',false),urtBak(g,'I love my small city.',false)!=='']}"""); ok('düzensiz geçmiş zaman kelimeyi kullanmış sayılır', r==['',True], r)
    r=pg.evaluate("""()=>{const y=S.urt;S.urt='bozuk';const a=urtKuyruk().length>=0;S.urt={s:{'friend|noun':null,'yok|noun':{c:1,o:2}}};const b=Array.isArray(urtKuyruk());S.urt=y;return a&&b}"""); ok('bozuk kayıtta ekran çökmez', r)
    # --- konuşma görevi ---
    pg.evaluate("()=>{const f=FN.find(x=>x.l==='A1');nxOpen('fn',f.id,'k')}"); pg.wait_for_selector('[data-nxd="0"]'); sp="Object.keys(m3St('fn',FN.find(x=>x.l==='A1').id).sp||{}).length"
    pg.click('[data-nxd="0"]'); ok('konuşmadan tamamlanmaz', pg.evaluate(sp)==0 and pg.locator('#nxf0 .bad').count()==1)
    pg.fill('#nxk0',pg.evaluate("FN.find(x=>x.l==='A1').sp[0].m")); pg.click('[data-nxd="0"]'); ok('model cevabın kopyası geçmez', pg.evaluate(sp)==0 and 'aynısı' in pg.inner_text('#nxf0'))
    pg.fill('#nxk0','hello '*30); pg.click('[data-nxd="0"]'); ok('aynı kelimenin tekrarı geçmez', pg.evaluate(sp)==0)
    pg.fill('#nxk0',''); pg.evaluate("window.__soz='hello my name is Yusuf I am from Turkey I live in Istanbul and I work in a warehouse nice to meet you'"); pg.click('[data-nxm="0"]'); pg.wait_for_timeout(250)
    pg.click('[data-nxd="0"]'); ok('konuşunca yazıya dökülür ve tamamlanır', pg.evaluate(sp)==1)
    # --- rol oyunu ---
    pg.evaluate("rolAc('r-gun-otel')"); pg.wait_for_selector('#rli')
    ok('ipucu baştan kapalı', pg.locator('#rlh').count()==1 and 'I have a reservation' not in pg.inner_text('.rlg'))
    pg.fill('#rli','I have a book'); r=pg.evaluate("""ROL.flatMap(r=>r.ad.filter(a=>['yes','no','I like the weather in this big city','some other thing'].some(t=>enKel(t).length>1&&a[3].some(g=>new RegExp(g,'i').test(t)))||!a[3].some(g=>new RegExp(g,'i').test(a[4])))).length"""); ok('alakasız cevap hiçbir adımı geçmez, örnek cevap hepsini geçer', r==0, r)
    IYI={'r-gun-otel':[["Hello, I booked a room","Hi, I'd like to check in please"],["Here is my passport","Yes, here it is","Sure, no problem"],["No, I'm fine, thanks","Yes please","No thank you","I don't need help"],["When is breakfast?","What is the wifi password?"],["Thanks a lot","Thank you, good night"]],
     'r-gun-doktor':[["I have a bad headache","My back hurts","I feel terrible"],["For two days","Since last night","Three days ago it started"],["No, I don't","Yes, I take vitamins","No, nothing"],["How many times a day?","Can I drink coffee?","No, thank you"]],
     'r-is-telefon':[["Hello, this is Ali from ABC","Can I speak to Mr Brown?"],["Yes, please tell him I called","Could you ask him to call me?"],["0532 111 22 33","My number is zero five three two one one one"],["Thank you, bye","Thanks for your help"]],
     'r-is-toplanti':[["I think we need more people","We should start earlier"],["That's true, but it saves time","You're right, but only at first"],["We can measure the waiting time","We can count the late trucks"],["I can do it","I will do it","My team can handle it"]],
     'r-is-muzakere':[["That is too expensive for us","Can you give us a discount?"],["About one euro","Around 1.05","Ten per cent less"],["What if we order more?","Could you add free delivery?"],["That sounds great, we have a deal","I agree with that"]],
     'r-is-durum':[["We finished the first part","It is almost done"],["No, there is a delay","Yes, we are on track"],["I need two more people","Can you help us with IT?"],["No, that's all","No, nothing else","No, thank you"]],
     'r-mlk-1':[["I am an engineer","I worked in a warehouse for five years"],["I want to grow in this area","I am interested in data"],["I am good at solving problems","My strength is teamwork"],["What will I do in the first month?","How big is the team?"]],
     'r-mlk-2':[["Last year we had a big problem","When I worked at the warehouse, orders were late"],["I explained the plan to them","We had a meeting"],["I made a mistake in a report","Once I sent a wrong file"],["Thank you very much","I look forward to hearing from you"]]}
    r=pg.evaluate("""I=>Object.entries(I).flatMap(([id,ad])=>ad.flatMap((L,i)=>L.filter(t=>!ROL.find(r=>r.id===id).ad[i][3].some(g=>new RegExp(g,'i').test(t))).map(t=>id+' '+(i+1)+': '+t)))""",IYI); ok('öğrencinin söyleyebileceği farklı doğru cevaplar da geçer', not r, r)
    pg.fill('#rli','yes'); pg.click('#rlg'); ok('tek kelime yetmez', 'Tek kelime' in pg.inner_text('#rlo') and pg.evaluate("RX.i")==0)
    pg.evaluate("rolAc('r-gun-otel')"); pg.fill('#rli','I have'); pg.click('#rlh'); ok('ipucu açılır, yazılan kaybolmaz', pg.input_value('#rli')=='I have' and pg.locator('#rlh').count()==0)
    pg.fill('#rli','I have a reservation'); pg.click('#rlg'); ok('ipucuyla geçilen adım ilk deneme sayılmaz, sonraki adımda ipucu kapalı', pg.evaluate("RX.i===1&&RX.ok===0") and pg.locator('#rlh').count()==1)
    # --- ünite testi dinleme ---
    r=pg.evaluate("""()=>UNITS.map(u=>{const q=unLQ(u),us=unByL(u.l),il=new Set(us.filter(x=>x.n>u.n).flatMap(x=>x.ls));return [q.length,q.every(x=>!il.has(x.ses))]})"""); ok('her ünitede dinleme sorusu var, ileriki ünitenin metni kullanılmaz', all(x[0]>=1 and x[1] for x in r), [i for i,x in enumerate(r) if not(x[0]>=1 and x[1])])
    ok('bütün ünitelerde testte en az bir sesli soru (15 kez)', pg.evaluate("Array.from({length:15}).every(()=>UNITS.every(u=>{const L=unTestQs(u);return L.length<=20&&L.some(x=>x.ses)}))"))
    ac="()=>{const u=UNITS[0];UX={id:u.id,test:1};UTQ={i:0,ok:0,res:null,wr:[],qs:unLQ(u).concat(unTestQs(u).filter(x=>!x.ses).slice(0,2))};go('unite')}"
    pg.evaluate(ac); pg.wait_for_selector('#lplay'); ok('şıklar dinlemeden kapalı', pg.locator('#m3card .opt:not([disabled])').count()==0)
    pg.evaluate("window.__okunan=[]"); pg.click('#lplay'); pg.wait_for_timeout(600)
    ok('dinleyince ses çalar, şıklar açılır', pg.evaluate("window.__okunan.length")>=1 and pg.locator('#m3card .opt:not([disabled])').count()>=3)
    pg.locator('#m3card .opt').first.click(); ok('cevaptan sonra metin gösterilir, ses durur', 'Dinlediğin metni göster' in pg.inner_text('#m3fb') and pg.evaluate("!LP||!LP.on"))
    pg.evaluate(ac); pg.wait_for_selector('#m3sg'); pg.evaluate('window.__sesHata=1'); pg.click('#lplay'); pg.wait_for_timeout(600); ok('ses çalmazsa söylenir, şıklar açılmaz', 'çalınamadı' in pg.inner_text('#m3sn') and pg.locator('#m3card .opt:not([disabled])').count()==0); pg.evaluate('window.__sesHata=0'); n=pg.evaluate("UTQ.qs.length"); pg.click('#m3sg'); ok('ses yoksa soru sayılmadan geçilir', pg.evaluate("UTQ.qs.length")==n-1 and pg.evaluate("UTQ.i")==0)
    for e in ["URX=null;Object.values(S.urt.s).forEach(e=>{e.o='2026-01-01';delete e.n;delete e.r});go('uretim')","rolAc('r-gun-otel')","nxOpen('fn',FN[0].id,'k')","("+ac+")()"]:
        pg.evaluate(e); pg.wait_for_timeout(200); ok('390 px taşma yok: '+e[:22], pg.evaluate("document.documentElement.scrollWidth<=innerWidth"))
    ok('sayfa hatası yok', not hatalar, hatalar[:3])
    b.close()
srv.shutdown()
print('SONUÇ:','hepsi geçti' if all(sonuc) else 'HATA'); sys.exit(0 if all(sonuc) else 1)
