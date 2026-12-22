// Sınav soruları konuyu bilmeden çözülemesin (Aralık 2026 geri bildirimi).
// Konuyu bilmeyen çözücü yalnız şıkların uzunluğuna, noktalamasına ve kelimelerine bakar. Şans %20.
// Eski metinde doğru şık soruların yarısında en uzundu ve çözücü %61'ini biliyordu.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), assert = require('node:assert/strict');
const { olc, yaz } = require('./kor-cozucu.cjs');
const c = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'exb.js'), 'utf8'), c);
const gorulen = new Set();
const S = c.window.__EXB.filter(x => Array.isArray(x.o) && x.o.length === 5 && typeof x.o[0] === 'string' && Number.isInteger(x.a) && x.q && !gorulen.has(x.id) && gorulen.add(x.id))
  .map(x => ({ id: x.id, q: String(x.q), o: x.o, a: x.a }));
assert(S.length >= 900, 'yalnız ' + S.length + ' soru bulundu, denetim geçersiz');
const r = olc(S);
console.log(yaz('Sınav bankası', r));
assert(r.enUzun <= 0.30 && r.enKisa <= 0.30, 'doğru şık boyundan anlaşılıyor');
assert(r.kor <= 0.45, 'şıklar cevabı ele veriyor; en kolaylar: ' + r.eleVerenler.slice(0, 15).map(x => x.id).join(', '));
for (const x of S) assert.equal(new Set(x.o).size, 5, x.id + ': yinelenen şık');
console.log('PASS: sınav soruları biçiminden çözülemiyor.');
