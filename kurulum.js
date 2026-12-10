/* İngilizce Öğrenme Atölyesi: telefona / bilgisayara uygulama olarak kurma (PWA) ve kurulum ölçümü.
   Uygulamada ve bütün statik sayfalarda (dilbilgisi, YDS kelimeleri, Hakkında, Geri bildirim) yüklenir.

   Ne yapar:
   - Service worker'ı kaydeder (statik sayfalardan gelen ziyaretçi de kurabilsin diye).
   - Tarayıcı kurmayı önerebiliyorsa (Chrome, Edge, Samsung Internet: beforeinstallprompt) üst çubukta
     "Uygulamayı yükle" düğmesini gösterir. iPhone / iPad Safari bu olayı vermez; orada düğme
     "Paylaş › Ana Ekrana Ekle" yönergesini açar.
   - Ölçüme yalnız olay adı gider (olcum.js → dkOlay; resmî adres dışında ve DNT/GPC açıkken hiçbir şey gitmez):
       kurulum:teklif        tarayıcı kurmayı önerebilir durumda (oturumda bir kez)
       kurulum:tikla         ziyaretçi "Uygulamayı yükle"ye bastı
       kurulum:kabul / red   tarayıcının kurulum penceresinde verilen cevap
       kurulum:tamam         kurulum bitti (tarayıcı menüsünden kurulsa da gelir)
       kurulum:ios_yardim    iPhone / iPad'de yönerge açıldı
       kurulum:kurulu_acilis uygulama kurulu hâliyle (tam ekran) açıldı (oturumda bir kez)
     Kurulu açılışlar ayrıca manifestteki start_url (?utm_source=pwa) sayesinde ölçümde "pwa" kaynağıyla görünür. */
(function(){
  var KOK;try{KOK=new URL('.',document.currentScript.src).href}catch(e){KOK=window.DK_ROOT||''}
  function olay(ad){try{if(window.dkOlay)window.dkOlay(ad)}catch(e){}}
  function birKez(anahtar,f){try{if(sessionStorage.getItem(anahtar))return;sessionStorage.setItem(anahtar,'1')}catch(e){}f()}
  function sakla(k,v){try{localStorage.setItem(k,v)}catch(e){}}
  function oku(k){try{return localStorage.getItem(k)}catch(e){return null}}

  if('serviceWorker' in navigator&&location.protocol==='https:'){
    addEventListener('load',function(){navigator.serviceWorker.register(KOK+'sw.js').catch(function(){})});
  }

  // Çalışma kâğıdı: yazdırırken soruların seçenekleri görünsün (cevaplar baskı CSS'iyle gizli), sonra eski hâline dön.
  var acilan=[];
  addEventListener('beforeprint',function(){acilan=[].slice.call(document.querySelectorAll('details:not([open])'));acilan.forEach(function(d){d.open=true})});
  addEventListener('afterprint',function(){acilan.forEach(function(d){d.open=false});acilan=[]});

  // Uygulama (app.js) kurma önerisini değer anında, ders sonunda göstermek için: dkKur.mumkun() / dkKur.ac().
  var dkKur=window.dkKur={mumkun:function(){return false},ac:function(){}};
  function hazirOlunca(f){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',f);else f()}
  hazirOlunca(donusCubugu);hazirOlunca(listeDugmesi);

  var kurulu=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;
  if(kurulu){birKez('dk-kurulu-acilis',function(){olay('kurulum:kurulu_acilis')});return}

  // Ziyaretçi tarayıcı penceresinde "hayır" dediyse 14 gün düğmeyi gösterme.
  var red=+oku('dk-kurulum-red')||0;if(Date.now()-red<14*864e5)return;

  var ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  var safari=ios&&!/crios|fxios|edgios/i.test(navigator.userAgent);
  var bekleyen=null,dugme=null;
  dkKur.mumkun=function(){return !!bekleyen||ios};dkKur.ac=function(){tikla()};

  function stil(){
    if(document.getElementById('dk-kurulum-stil'))return;
    var s=document.createElement('style');s.id='dk-kurulum-stil';
    s.textContent='.dk-kur{font:800 14px Nunito,system-ui,sans-serif;cursor:pointer;border:1px solid var(--line,#f0e2d4);background:var(--surf,#fff);color:var(--ink,#2b2140);border-radius:12px;padding:7px 12px;white-space:nowrap}'+
      '.dk-kur .kisa{display:none}@media (max-width:520px){header.top .dk-kur{width:36px;height:36px;padding:0;border-radius:20px;font-size:16px}header.top .dk-kur .uzun{display:none}header.top .dk-kur .kisa{display:inline}}'+
      '.dk-kur-ic{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;padding:0;border-radius:20px;font-size:15px}'+
      '.dk-kur-yardim{position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;max-width:460px;margin:0 auto;background:var(--surf,#fff);color:var(--ink,#2b2140);border:1px solid var(--line,#f0e2d4);border-radius:16px;padding:14px 16px;box-shadow:0 8px 30px rgba(0,0,0,.18);font:16px/1.5 Nunito,system-ui,sans-serif}'+
      '.dk-donus{display:block;max-width:760px;margin:6px auto 0;padding:9px 14px;background:#e7f0ff;color:#1a3d7a;border:1px solid #c9dafc;border-radius:12px;text-decoration:none;font:700 15px Nunito,system-ui,sans-serif}@media (max-width:792px){.dk-donus{margin:6px 16px 0}}'+
      '.dk-kur-yardim button{float:right;border:0;background:none;font-size:20px;cursor:pointer;color:inherit}'+
      '.dk-liste{margin:10px 0 14px;padding:10px 14px;background:#fff4e6;border:1px solid #f6d8b4;border-radius:12px;font:15px/1.5 Nunito,system-ui,sans-serif}.dk-liste button{font:800 15px Nunito,system-ui,sans-serif;cursor:pointer;border:0;border-radius:10px;padding:7px 12px;background:#c2410c;color:#fff;margin-right:6px}.dk-liste .dk-kur-k{background:none;color:#1a6fd8;padding:0;text-decoration:underline}.dk-liste a{color:#1a6fd8;font-weight:800}';
    document.head.appendChild(s);
  }

  function goster(){
    if(dugme)return;stil();
    var ust=document.querySelector('header.top'),uygulama=document.querySelector('header .hcs');
    dugme=document.createElement('button');dugme.type='button';
    if(ust){dugme.className='dk-kur';dugme.innerHTML='<span class="uzun">Uygulamayı yükle</span><span class="kisa" aria-hidden="true">⬇</span>';dugme.title='Uygulamayı yükle';dugme.setAttribute('aria-label','Uygulamayı telefona yükle');
      var git=ust.querySelector('.go');var kutu=document.createElement('span');kutu.style.cssText='display:flex;gap:8px;align-items:center';
      if(git){ust.insertBefore(kutu,git);kutu.appendChild(dugme);kutu.appendChild(git)}else ust.appendChild(dugme);
    }else if(uygulama){dugme.className='dk-kur dk-kur-ic fbk';dugme.textContent='⬇';dugme.title='Uygulamayı yükle';dugme.setAttribute('aria-label','Uygulamayı telefona yükle');
      uygulama.insertBefore(dugme,uygulama.firstChild);
    }else{dugme=null;return}
    dugme.addEventListener('click',tikla);
  }

  function tikla(){
    olay('kurulum:tikla');
    if(bekleyen){var p=bekleyen;bekleyen=null;
      p.prompt();p.userChoice.then(function(c){
        if(c&&c.outcome==='accepted')olay('kurulum:kabul');else{olay('kurulum:red');sakla('dk-kurulum-red',String(Date.now()))}
        if(dugme){dugme.remove();dugme=null}
      }).catch(function(){});
      return;
    }
    if(ios)iosYardim();
  }

  function iosYardim(){
    olay('kurulum:ios_yardim');
    if(document.querySelector('.dk-kur-yardim'))return;
    var k=document.createElement('div');k.className='dk-kur-yardim';k.setAttribute('role','dialog');k.setAttribute('aria-label','Ana ekrana ekleme');
    k.innerHTML=safari
      ?'<button type="button" aria-label="Kapat">×</button><b>Ana ekrana ekle</b><br>Alttaki <b>Paylaş</b> düğmesine (kare ve yukarı ok) dokun, sonra <b>Ana Ekrana Ekle</b>\'yi seç. Uygulama simgesi ana ekranına gelir.'
      :'<button type="button" aria-label="Kapat">×</button><b>Ana ekrana ekle</b><br>iPhone ve iPad\'de kurulum Safari\'den yapılır: bu sayfayı Safari\'de aç, <b>Paylaş</b> › <b>Ana Ekrana Ekle</b>.';
    // iPhone'da ana ekran uygulaması Safari'den ayrı bir depolama kullanır: Safari'deki ilerleme kendiliğinden gelmez.
    if(ilerlemeVar())k.insertAdjacentHTML('beforeend','<p style="margin:8px 0 0;font-size:15px">Bu tarayıcıda ilerlemen var. iPhone\'da ana ekran uygulaması ilerlemeyi kendiliğinden almaz: önce <b>Profil › Yedekleme</b>\'den yedekle, sonra ana ekrandaki uygulamada aynı yerden geri yükle.</p>');
    k.querySelector('button').onclick=function(){k.remove()};
    document.body.appendChild(k);
  }

  function kayit(){try{return JSON.parse(localStorage.getItem('kv1'))||null}catch(e){return null}}
  function ilerlemeVar(){var d=kayit();return !!(d&&((d.tt||0)>0||Object.keys(d.sr||{}).length))}
  // Statik sayfalarda (aramadan gelen sayfa) daha önce uygulamayı kullanmış ziyaretçiye tekrar zamanı gelen
  // kelimeleri hatırlat: geri dönüşün en güçlü nedeni. Kayıt bu tarayıcıda, aynı adreste; dışarı bir şey gitmez.
  function donusCubugu(){
    var ust=document.querySelector('header.top');if(!ust||document.querySelector('.dk-donus'))return;
    var d=kayit();if(!d||(!d.sr&&!d.kart))return;var simdi=Date.now(),n=0;
    for(var k in d.sr||{}){var x=d.sr[k];if(x&&x.b>0&&x.due&&x.due<=simdi)n++}
    for(var j in d.kart||{}){var y=d.kart[j];if(y&&y.due&&y.due<=simdi)n++}
    if(!n)return;stil();
    var c=document.createElement('a');c.className='dk-donus';c.href=KOK+'?ekran=tekrar&utm_source=donus';
    c.innerHTML='🔁 Tekrar zamanı gelen <b>'+n+'</b> öğen var · Uygulamada tekrar et ›';
    c.addEventListener('click',function(){olay('donus:tikla')});
    ust.insertAdjacentElement('afterend',c);birKez('dk-donus-gor',function(){olay('donus:goster')});
  }

  // Konu ve YDS kelime sayfasında "Tekrar listeme ekle" (Aralık 2026): aramadan gelen ziyaretçiye geri dönmek için bir sebep.
  // Konu: uygulamadaki dilbilgisi konu kartı (g|ünite), yarın sorulur. Kelime: öğrenme listesi (sıradaki derste ilk gelir).
  // Kayıt bu tarayıcıda (kv1); dışarı yalnız olay adı gider (liste:konu, liste:kelime).
  function listeDugmesi(){
    var yol=location.pathname,m=yol.match(/\/dilbilgisi\/([abc][12]-\d\d)-[^/]+\/?(index\.html)?$/),h1=document.querySelector('h1');
    if(!h1||document.querySelector('.dk-liste'))return;
    var tur,anahtar;if(m){tur='konu';anahtar='g|'+m[1]}else if(h1.getAttribute('data-kelime')){tur='kelime';anahtar=h1.getAttribute('data-kelime')}else return;
    stil();var d=kayit()||{},var_=tur==='konu'?!!(d.kart&&d.kart[anahtar]):!!(d.sr&&d.sr[anahtar]);
    var k=document.createElement('div');k.className='dk-liste';
    function yaz(){k.innerHTML=var_?'✓ <b>Tekrar listende.</b> '+(tur==='konu'?'Zamanı gelince uygulamada bu konudan soru gelir.':'Sıradaki kelime dersinde ilk sırada.')+' <a href="'+KOK+'?ekran=tekrar">Uygulamayı aç ›</a>'
      :'<button type="button">🔁 Tekrar listeme ekle</button> <span>'+(tur==='konu'?'Yarın bu konudan birkaç soru sorulur; unutmadan pekişir.':'Bu kelime uygulamadaki öğrenme listene girer.')+'</span>';
      var b=k.querySelector('button');if(b)b.onclick=ekle}
    function ekle(){var x=kayit()||{};try{if(tur==='konu'){x.kart=x.kart||{};if(!x.kart[anahtar])x.kart[anahtar]={b:0,due:Date.now()+864e5,w:0}}
      else{x.sr=x.sr||{};var s=x.sr[anahtar]||(x.sr[anahtar]={b:0,due:0,w:0});s.q=1}
      localStorage.setItem('kv1',JSON.stringify(x))}catch(e){return}
      var_=true;yaz();olay('liste:'+tur);
      if(dkKur.mumkun())k.insertAdjacentHTML('beforeend','<p style="margin:8px 0 0">📲 Zamanı gelince kolayca dönmek için <button type="button" class="dk-kur-k">uygulamayı ana ekrana ekle</button></p>'),k.querySelector('.dk-kur-k').onclick=function(){olay('kurulum:kart_tikla');dkKur.ac()}}
    yaz();h1.insertAdjacentElement('afterend',k)}

  addEventListener('beforeinstallprompt',function(e){
    e.preventDefault();bekleyen=e;
    birKez('dk-kurulum-teklif',function(){olay('kurulum:teklif')});
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',goster);else goster();
  });
  addEventListener('appinstalled',function(){
    olay('kurulum:tamam');bekleyen=null;if(dugme){dugme.remove();dugme=null}
  });
  // iPhone / iPad: tarayıcı olay vermez, düğme yönergeyi açar.
  if(ios){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',goster);else goster()}
})();
// Satır içi olay öznitelikleri (onclick) CSP'de satır içi betik izni ister; düğmeler data- özniteliğiyle buraya bağlanır.
// data-yazdir: dilbilgisi çalışma kâğıdı yazdırma · data-olcum-kapat: Hakkında'daki "ölçümü kapat" (olcum.js)
document.addEventListener('click',function(e){
  var t=e.target&&e.target.closest?e.target:null;if(!t)return;
  if(t.closest('[data-yazdir]')){e.preventDefault();print();return}
  if(t.closest('[data-olcum-kapat]')){e.preventDefault();if(window.dkOlcumSifirla)window.dkOlcumSifirla()}
});
