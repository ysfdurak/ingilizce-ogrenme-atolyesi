/* İngilizce Öğrenme Atölyesi ölçümü ve geri bildirim düğmesi: ortak servis (olcum.ysfdurak.com; kaynak: ysfdurak.com → sunucu/olcum).
   Yalnız resmî adreste (ingilizce-atolyesi.ysfdurak.com) yüklenir; kopyalar dışarıya istek atmaz.
   Gönderilen: açılan bölümün adı (ör. "kelimeler", "ydstest"; statik sayfalarda sayfa türü, ör. "web-dilbilgisi-konu"), o bölümde etkin geçen süre, cihaz türü, dil.
   Ad, cevap, kelime, yazdıkların, ilerleme gönderilmez. Ölçüm çerezi yok; tarayıcıda DNT/GPC açıksa hiçbir şey gönderilmez.
   Kapatmak için Hakkında sayfasındaki anahtarı kullan ya da adrese ?olcum=kapat ekle (yalnız "kapalı" bilgisini taşıyan
   ortak ysfdurak.com çerezi yazılır; kurulu uygulama da aynı ayarı kullanır). */
(function(){
  var ACIK=location.hostname==='ingilizce-atolyesi.ysfdurak.com';
  function it(t,a){if(!ACIK)return;if(window.olcum&&window.olcum[t])window.olcum[t](a);else(window.olcumKuyruk=window.olcumKuyruk||[]).push([t,a])}
  // Uygulama her bölüm değişiminde çağırır. Yalnız bölüm adı gider; ayrıntı (ünite kimliği vb.) gönderilmez.
  window.dkScreen=function(m){if(m&&/^[a-z0-9_-]{1,40}$/.test(m))it('ekran',m)};
  // Adlandırılmış işlem (ör. kurulum.js: "kurulum:tamam"). Yalnız ad gider.
  window.dkOlay=function(a){if(a&&/^[a-z0-9_:-]{1,48}$/.test(a))it('olay',a)};
  window.dkOlcumSifirla=function(){if(window.olcum&&window.olcum.kapat)window.olcum.kapat();else location.search='?olcum=kapat'};
  // Hakkında sayfasındaki anahtar (Aralık 2026): bu cihazdaki durumu gösterir, tek dokunuşla kapatır/açar. Ayar ortak
  // ysfdurak.com çerezine yazılır; telefona kurulan uygulama (PWA) Chrome'la aynı ayarı kullanır.
  var DY={acik:'Bu cihazda ölçüm açık.',kapali:'Bu cihazda ölçüm kapalı (uygulamada ve bütün ysfdurak.com adreslerinde).',
    dnt:'Tarayıcının "Do Not Track / GPC" ayarı nedeniyle ölçüm gönderilmiyor.',otomatik:'Otomatik tarayıcı: ölçülmez.',
    kopya:'Bu kopyada ölçüm yok.',yok:'Ölçüm betiği yüklenemedi (engelleyici olabilir); bu durumda ölçüm de gitmez.',kapat:'Ölçümü kapat',ac:'Ölçümü aç'};
  function ayarGoster(){
    var k=document.querySelectorAll('[data-olcum-ayar]');if(!k.length)return;
    var o=!ACIK?'kopya':(window.olcum&&window.olcum.durum?window.olcum.durum():'yok');
    k.forEach(function(e){
      var y=e.querySelector('[data-olcum-durum]'),d=e.querySelector('[data-olcum-dugme]');
      if(y)y.textContent=DY[o]||DY.acik;
      if(d){d.hidden=!(o==='acik'||o==='kapali');d.textContent=o==='kapali'?DY.ac:DY.kapat;
        d.onclick=function(){if(o==='kapali')window.olcum.ac();else window.olcum.kapat();ayarGoster()}}
    });
  }
  var bekle=0;(function b(){if(!ACIK||(window.olcum&&window.olcum.durum)||++bekle>40)ayarGoster();else setTimeout(b,100)})();
  if(!ACIK)return;
  var s=document.createElement('script');s.src='https://olcum.ysfdurak.com/olcum.js';s.defer=true;
  s.dataset.proje='ingilizce';s.dataset.renk='#2f6bff';document.head.appendChild(s);
  try{if(typeof cur==='string')window.dkScreen(cur)}catch(e){}
  // Statik sayfalar (dilbilgisi konuları, YDS kelimeleri, Hakkında, Geri bildirim) uygulamanın bölüm değişimini
  // çağırmaz. Bölüm adı verilmezse ortak ölçüm süreyi hiçbir yere yazamaz: aramadan gelen ziyaretçi görünür
  // ama süresi 0 olur. Bu sayfalarda bölüm adı adres yapısından çıkarılır (yalnız sayfa türü, konu adı değil).
  if(typeof cur!=='string'){
    var y=location.pathname.replace(/\/index\.html$/,'/');
    var tur=/^\/dilbilgisi\/[^/]+\/?$/.test(y)?'web-dilbilgisi-konu':/^\/dilbilgisi\/?$/.test(y)?'web-dilbilgisi':
      /^\/yds-kelimeleri\/[a-z]\/[^/]+\/?$/.test(y)?'web-yds-kelime':/^\/yds-kelimeleri\/[^/]+\/?$/.test(y)?'web-yds-harf':/^\/yds-kelimeleri\/?$/.test(y)?'web-yds':
      /\/hakkinda(\.html)?$/.test(y)?'hakkinda':/\/geri-bildirim(\.html)?$/.test(y)?'geri-bildirim':'web-diger';
    window.dkScreen(tur);
    // Konu sayfasından uygulamaya geçiş: aramadan gelenin uygulamayı açıp açmadığı (huni) görünsün.
    document.addEventListener('click',function(e){
      var a=e.target&&e.target.closest&&e.target.closest('a[href]');if(!a)return;
      try{var u=new URL(a.href,location.href);if(u.hostname===location.hostname&&(u.pathname==='/'||u.pathname==='/index.html'))it('olay','islem:uygulamaya_gecis');else if(/\.pdf$/.test(u.pathname))it('olay','islem:pdf_indir')}catch(x){}
    },true);
    // Konu sayfasını çalışma kâğıdı olarak yazdırma.
    addEventListener('beforeprint',function(){it('olay','islem:yazdir')});
  }
})();
