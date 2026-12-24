// Kelime verisi (veri/kelime.js) app.js'ten ayrı ve uzun süreli önbellekte (ING-06, 24 Aralık 2026).
// Neden: app.js 2,2 MB'tı; tek satırlık kod düzeltmesinde 1,5 MB sözlük de yeniden iniyordu. Şimdi sözlüğün adresinde içeriğinin
// parmak izi vardır (veri/kelime.js?v=…): içerik değişmedikçe adres aynı kalır ve tarayıcı dosyayı bir daha istemez.
// Parmak izi yenilenmezse kullanıcı bir yıl eski sözlükle kalır; bu yüzden denetim CI'dadır.
//   node tools/kelime-surum.mjs         # denetim
//   node tools/kelime-surum.mjs --yaz   # index.html ve sw.js'e yazar; ardından: node tools/csp-ozet.mjs --yaz
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const AD = 'veri/kelime.js', oku = (f) => readFileSync(f, 'utf8'), sorun = [];
const iz = createHash('sha256').update(readFileSync(AD)).digest('hex').slice(0, 10);
const desen = /veri\/kelime\.js(?:\?v=[0-9a-f]*)?(?=')/g;
for (const f of ['index.html', 'sw.js']) {
  const s = oku(f), n = [...s.matchAll(desen)];
  if (n.length !== 1) sorun.push(`${f}: '${AD}?v=…' ${n.length} kez geçiyor (1 olmalı)`);
  else if (n[0][0] !== `${AD}?v=${iz}`) {
    if (process.argv.includes('--yaz')) { writeFileSync(f, s.replace(desen, `${AD}?v=${iz}`)); console.log(`${f} → ${iz}`); }
    else sorun.push(`${f}: ${n[0][0]}, olması gereken ?v=${iz} → node tools/kelime-surum.mjs --yaz`);
  }
}
const app = oku('app.js');
if (/const (BASE|PACK|META|KWX|KWP)=/.test(app)) sorun.push('app.js: kelime verisi yeniden gömülmüş; veri/kelime.js kullanılmalı');
if (app.length > 900_000) sorun.push(`app.js ${app.length} karakter (en çok 900.000): büyük veri ayrı dosyaya`);
if (!/\/veri\/kelime\.js\n\s+Cache-Control: public, max-age=31536000, immutable/.test(oku('_headers'))) sorun.push('_headers: veri/kelime.js için uzun önbellek satırı yok');
const sira = oku('index.html').match(/var L=\[([^\]]+)\]/)[1];
if (!(sira.indexOf(AD) > 0 && sira.indexOf(AD) < sira.indexOf("'app.js'"))) sorun.push('index.html: kelime verisi app.js’ten önce yüklenmeli');
if (sorun.length) { console.error(sorun.join('\n')); process.exit(1); }
console.log(`Kelime verisi ayrı ve parmak izli: ${iz}, app.js ${Math.round(app.length / 1024)} bin karakter.`);
