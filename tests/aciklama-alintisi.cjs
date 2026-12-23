// Açıklama bir ifadeyi tırnak içinde öğretiyorsa o ifade şıklardan birinde durmalı: şık kısaltılırken öğretilen kalıp silinmesin.
// Taban, ifadesi bilerek şıkların dışında kalan açıklamaların sayısıdır; yükselirse yeni bir kopukluk var demektir (23 Aralık 2026).
const fs = require('fs'), path = require('path'), assert = require('assert');
const TABAN = { 'veri/gorevler.js': 164, 'veri/is.js': 19 };
const M = '"(?:[^"\\\\\\n]|\\\\.)*"', kalip = new RegExp(`(\\[\\s*${M}(?:\\s*,\\s*${M}){2,5}\\s*\\])\\s*,\\s*(?:"?a"?:)?\\d\\s*,\\s*(?:"?\\w"?:)?(${M})`, 'g');
const duz = s => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[.?!…]+$/, '');
let toplam = 0;
for (const [dosya, taban] of Object.entries(TABAN)) {
  const kopuk = [];
  for (const [, o, w] of fs.readFileSync(path.join(__dirname, '..', dosya), 'utf8').matchAll(kalip)) {
    const siklar = JSON.parse(o).map(duz); toplam++;
    for (const [, s] of JSON.parse(w).matchAll(/(?<![\p{L}])['‘"]((?:[^'’"]|['’](?=\p{L})){8,80})['’"](?!\p{L})/gu)) if (s.includes(' ') && !siklar.some(t => t.includes(duz(s)))) kopuk.push(`${s} | ${siklar.join(' / ')}`);
  }
  console.log(`${dosya}: şıklarda geçmeyen alıntı ${kopuk.length} (taban ${taban})`);
  if (process.argv.includes('--liste')) console.log(kopuk.join('\n'));
  assert(kopuk.length <= taban, `${dosya}: açıklamanın alıntıladığı ifade şıklarda yok (${kopuk.length} > ${taban}); listeyi --liste ile gör`);
}
assert(toplam > 580, `yalnız ${toplam} soru okundu, denetim geçersiz`);
