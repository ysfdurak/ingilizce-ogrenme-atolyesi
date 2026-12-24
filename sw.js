/* İngilizce Öğrenme Atölyesi: önce ağ, ağ yoksa son kaydedilen kopya.
   Adresinde parmak izi (?v=…) olan dosya içerik değişmedikçe aynı adreste kalır: kopyası varsa ağa hiç çıkılmaz (ING-06).
   Ders verisi (veri/*.js; kelime.js dışında) kurulumda indirilmez: sayfa ilk kullandığında iner ve aşağıdaki fetch adımıyla önbelleğe girer. */
const CACHE='ingilizce-ogrenme-atolyesi-v58';
const CORE=['./','index.html','tasima.js','vendor/ts-fsrs/ts-fsrs.umd.js','tekrar.js','cekirdek.js','alan-kelimeleri.js','veri/kelime.js?v=ab3bd4baff','app.js','ortak-arayuz.js','exb.js','config.js','hakkinda.html','olcum.js','kurulum.js','manifest.webmanifest','en-tour.js','geri-bildirim.html','geri-bildirim.js','vendor/fonts.css','favicon.svg','vendor/fonts/nunito-latin-wght-normal.woff2','vendor/fonts/nunito-latin-ext-wght-normal.woff2','vendor/fonts/baloo-2-latin-wght-normal.woff2','vendor/fonts/baloo-2-latin-ext-wght-normal.woff2'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||new URL(q.url).origin!==self.location.origin)return;
if(/[?&]v=[0-9a-f]{10}$/.test(q.url)){e.respondWith(caches.match(q).then(k=>k||fetch(q).then(r=>{if(r&&r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(q,c)).catch(()=>{})}return r})));return}
e.respondWith(fetch(q).then(r=>{if(r&&r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(q,c)).catch(()=>{})}return r}).catch(()=>caches.match(q).then(r=>r||caches.match('index.html'))))});
// Simgede tekrar sayısı arka planda (Aralık 2026): kurulu uygulamada Chrome 'ia-rozet' periyodik eşitlemesini çalıştırır.
// Sayfa yalnız vade zamanlarını 'ia-durum' önbelleğine yazar (vade.json: sayı dizisi); burada vadesi geçenler sayılır.
self.addEventListener('periodicsync',e=>{if(e.tag!=='ia-rozet')return;e.waitUntil(caches.open('ia-durum').then(c=>c.match('vade.json')).then(r=>r?r.json():[]).then(t=>{const n=(Array.isArray(t)?t:[]).filter(x=>x<=Date.now()).length;
 if(self.navigator&&self.navigator.setAppBadge)return n?self.navigator.setAppBadge(n):self.navigator.clearAppBadge()}).catch(()=>{}))});
