// FSRS-6 tekrar katmanı (tekrar.js) için örneklem testi. Kullanım: node tools/fsrs-kontrol.mjs
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

globalThis.FSRS = createRequire(import.meta.url)('../vendor/ts-fsrs/ts-fsrs.umd.js');
vm.runInThisContext(readFileSync(new URL('../tekrar.js', import.meta.url), 'utf8'));
const { puanla, hatirlama, kutu, hazir } = globalThis.SRF;
const GUN = 864e5, T0 = Date.UTC(2026, 10, 30, 9);
const gun = s => (s.due - T0) / GUN;
let n = 0; const t = (ad, f) => { f(); n++; console.log('✓', ad); };

assert.ok(hazir());

t('yeni kelime: doğru cevap günlere, yanlış cevap kısa aralığa gider', () => {
  const a = {}, b = {};
  puanla(a, true, T0, 0.9); puanla(b, false, T0, 0.9);
  assert.ok(gun(a) >= 1 && a.f.n === 1);
  assert.ok(a.f.s > b.f.s && b.f.l === 0);
});

t('eski kutu kaydı içe alınır: kutu 4 (7 gün) doğru cevapla 7 günden uzağa gider', () => {
  const s = { b: 4, due: T0, w: 0, r: 4 };
  puanla(s, true, T0, 0.9);
  assert.ok(s.f, 'FSRS kartı oluşmalı');
  assert.ok(gun(s) > 7, `aralık ${gun(s).toFixed(1)} gün`);
  assert.ok(s.b >= 4, 'öğrenildi sayımı korunmalı');
});

t('unutulan kelime: unutma sayısı artar, kutu düşer', () => {
  const s = { b: 5, due: T0, w: 1, r: 6 };
  puanla(s, false, T0, 0.9);
  assert.equal(s.f.l, 2);
  assert.ok(s.b < 5);
});

t('hedef hatırlama yükselince aralık kısalır', () => {
  const ara = rr => { const s = { b: 4, due: T0, r: 4 }; puanla(s, true, T0, rr); return s.f.s && gun(s); };
  const ort = rr => { let x = 0; for (let i = 0; i < 20; i++) x += ara(rr); return x / 20; }; // fuzz ortalaması
  assert.ok(ort(0.95) < ort(0.85));
});

t('hatırlama olasılığı tekrar anında ~1, zamanla düşer', () => {
  const s = {}; puanla(s, true, T0, 0.9);
  assert.ok(hatirlama(s, T0) > 0.99);
  assert.ok(hatirlama(s, T0 + 30 * GUN) < hatirlama(s, T0 + GUN));
  assert.equal(hatirlama({}, T0), null);
});

t('kutu eşikleri', () => assert.deepEqual([0.01, 0.5, 2, 5, 10, 30, 90].map(kutu), [0, 1, 2, 3, 4, 5, 6]));
console.log(`${n} test geçti`);

// Aralık 2026: dört not soru türü ve süreden türetilir.
const { not } = globalThis.SRF;
t('not kuralı: yanlış 1, çoktan seçmeli 2, yazarak 3, yazarak ve hızlı 4', () => {
  assert.equal(not(false, 'yaz', 1000), 1);
  assert.equal(not(true, 'mc', 1000), 2);
  assert.equal(not(true, 'yaz', 9000), 3);
  assert.equal(not(true, 'yaz', 2000), 4);
  assert.equal(not(true, 'yaz', 0), 3, 'süre bilinmiyorsa kolay sayılmaz');
});
t('aralık sırası: tanıma (Hard) < yazma (Good) < hızlı yazma (Easy)', () => {
  const h = {}, g = {}, e = {};
  puanla(h, true, T0, 0.9, 2); puanla(g, true, T0, 0.9, 3); puanla(e, true, T0, 0.9, 4);
  assert.ok(gun(h) < gun(g) && gun(g) < gun(e), `${gun(h).toFixed(1)} < ${gun(g).toFixed(1)} < ${gun(e).toFixed(1)}`);
});
t('not verilmezse eski davranış: doğru = Good', () => {
  const a = {}, b = {};
  puanla(a, true, T0, 0.9); puanla(b, true, T0, 0.9, 3);
  assert.equal(a.due, b.due);
});
console.log(n, 'test geçti (not kuralı dahil)');
