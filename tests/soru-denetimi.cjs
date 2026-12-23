// Sınav soruları konuyu bilmeden çözülemesin (Aralık 2026 geri bildirimi).
// Konuyu bilmeyen çözücü yalnız şıkların uzunluğuna, noktalamasına ve kelimelerine bakar. Şans %20.
// Eski metinde doğru şık soruların yarısında en uzundu ve çözücü %61'ini biliyordu.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), assert = require('node:assert/strict');
const { olc, yaz } = require('./kor-cozucu.cjs');
const { imza, yazImza } = require('./imza.cjs');
const c = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'exb.js'), 'utf8'), c);
const gorulen = new Set();
const S = c.window.__EXB.filter(x => Array.isArray(x.o) && x.o.length === 5 && typeof x.o[0] === 'string' && Number.isInteger(x.a) && x.q && !gorulen.has(x.id) && gorulen.add(x.id))
  .map(x => ({ id: x.id, q: String(x.q), o: x.o, a: x.a }));
assert(S.length >= 900, 'yalnız ' + S.length + ' soru bulundu, denetim geçersiz');
const r = olc(S);
console.log(yaz('Sınav bankası', r));
assert(r.enUzun <= 0.30 && r.enKisa <= 0.30, 'doğru şık boyundan anlaşılıyor');
assert(r.kor <= 0.33, 'şıklar cevabı ele veriyor; en kolaylar: ' + r.eleVerenler.slice(0, 15).map(x => x.id).join(', '));
for (const x of S) assert.equal(new Set(x.o).size, 5, x.id + ': yinelenen şık');
// Öbür bankalar da aynı ölçüyle (23 Aralık 2026). İlk denetim yalnız exb.js'in ana sorularına bakıyordu; ölçülmeyen
// altı bankada doğru şık soruların yarısından çoğunda en uzundu. Sorular dosya metninden okunur: [şıklar], doğru sırası.
const M = '"(?:[^"\\\\\\n]|\\\\.)*"';
const KALIP = new RegExp(`(${M})?\\s*,?\\s*(?:"?(?:o|s)"?:)?(\\[\\s*${M}(?:\\s*,\\s*${M}){2,5}\\s*\\])\\s*,\\s*(?:"?a"?\\s*:\\s*)?(\\d)\\b`, 'g');
const metinden = f => [...fs.readFileSync(path.join(__dirname, '..', f), 'utf8').matchAll(KALIP)]
  .map(m => ({ q: m[1] ? JSON.parse(m[1]) : '', o: JSON.parse(m[2]), a: +m[3] })).filter(x => x.a < x.o.length).map(x => ({ ...x, id: x.q.slice(0, 50) }));
const parca = c.window.__EXB.flatMap(x => Object.values(x).filter(v => Array.isArray(v) && v[0] && typeof v[0] === 'object').flat())
  .filter(s => Array.isArray(s.o) && Number.isInteger(s.a)).map(s => ({ id: String(s.q).slice(0, 50), q: String(s.q), o: s.o, a: s.a }));
// banka: [sorular, en az kaç soru, sınır]. Sınır bugünkü ölçümün biraz üstü; kırmızıysa sınır değil soru düzeltilir.
const BANKALAR = {
  'deneme okuma': [parca, 500, 0.35],
  'veri/is.js': [metinden('veri/is.js'), 40, 0.30],
  'veri/okuma.js': [metinden('veri/okuma.js'), 500, 0.30],
  'veri/konusma.js': [metinden('veri/konusma.js'), 1400, 0.33],
  'veri/gorevler.js': [metinden('veri/gorevler.js'), 550, 0.34],
  'veri/dilbilgisi.js': [metinden('veri/dilbilgisi.js'), 900, 0.31],
  'veri/beceri.js': [metinden('veri/beceri.js'), 170, 0.33],
  'app.js': [metinden('app.js'), 80, 0.35],
};
for (const f of fs.readdirSync(path.join(__dirname, '..', 'veri')).filter(f => f.endsWith('.js')))
  assert(BANKALAR['veri/' + f] || metinden('veri/' + f).length < 10, `veri/${f}: ölçülmeyen soru bankası, BANKALAR listesine ekle`);
for (const [ad, [L, enAz, sinir]] of Object.entries(BANKALAR)) {
  const b = olc(L);
  console.log(yaz(ad, b));
  assert(L.length >= enAz, `${ad}: yalnız ${L.length} soru bulundu, denetim geçersiz`);
  assert(b.enUzun <= 0.41, `${ad}: doğru şık boyundan anlaşılıyor`);
  assert(b.ortak <= 0.35, `${ad}: öteki şıklarla en çok parça paylaşan şık doğru çıkıyor (%${Math.round(b.ortak * 100)})`);
  assert.equal(b.azSik.length, 0, `${ad}: dört şıkkı olmayan soru var`);
  assert(b.kor <= sinir, `${ad}: şıklar cevabı ele veriyor; en kolaylar: ` + b.eleVerenler.slice(0, 12).map(x => x.id).join(' | '));
  for (const x of L) assert.equal(new Set(x.o).size, x.o.length, `${ad}: yinelenen şık: ${x.q}`);
  // Metin sorularında yanlışlar "too…, new, money" gibi dolgu sözcüklerden kurulmaz; metnin kendi ayrıntısından yazılır.
  if (/^(veri\/okuma|veri\/konusma|app)\.js$/.test(ad)) { const m = imza(L); assert(m.oran <= 0.01, yazImza(ad, m) + '\n  ' + m.dolgu.slice(0, 10).map(x => x.q).join(' | ')); }
  // Bir yanlış öbürünü kapsıyorsa ("in a hotel" / "in a hotel near the harbour") ikisi birden elenir. Saatler ve sayılar ayrı değerdir.
  if (/^(veri\/okuma|veri\/konusma|app)\.js$/.test(ad)) for (const x of L) {
    const W = x.o.map(o => o.toLowerCase().replace(/[^a-z0-9' ]/g, '').split(' ').filter(w => w && !['a', 'an', 'the'].includes(w)));
    W.forEach((A, i) => W.forEach((B, j) => assert(i === j || i === x.a || j === x.a || A.length < 2 || /\d|half|past/.test(x.o[i] + x.o[j]) || A.length >= B.length || !A.every(w => B.includes(w)),
      `${ad}: bir yanlış şık öbürünü kapsıyor: ${x.q} → ${x.o[i]} / ${x.o[j]}`)));
  }
}
console.log('PASS: sorular biçiminden çözülemiyor.');
