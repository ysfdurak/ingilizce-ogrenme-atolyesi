// CEFR seviye ve içerik doğruluğu için uzman inceleme kiti (denetim GH-027).
// veri/kelime.js içindeki kelime kayıtlarını ([kelime, tür, tanım, Türkçe, örnek, örnek Türkçe, seviye, tema]) okur:
//  1) Otomatik tutarlılık: örnek cümle kelimeyi içeriyor mu; örnek uzunluğu seviyeyle artıyor mu; boş alan var mı.
//  2) Tohumlu örneklem: her seviyeden N kelime CSV'ye yazılır (docs/cefr-inceleme.csv); dil uzmanı "uzman seviyesi"
//     ve "not" sütununu doldurur, sonuç docs/CEFR_INCELEME.md'deki kabul ölçütüyle değerlendirilir.
//   node tools/cefr-ornek.mjs [--n 25] [--tohum 7] [--kontrol]
import { readFileSync, writeFileSync } from 'node:fs';

const arg = (ad, v) => { const i = process.argv.indexOf(ad); return i > 0 ? process.argv[i + 1] : v; };
const N = Number(arg('--n', 25)), TOHUM = Number(arg('--tohum', 7)), SADECE_KONTROL = process.argv.includes('--kontrol');
const LV = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const src = readFileSync(new URL('../veri/kelime.js', import.meta.url), 'utf8');
const re = /\["((?:[^"\\]|\\.)*)","((?:[^"\\]|\\.)*)","((?:[^"\\]|\\.)*)","((?:[^"\\]|\\.)*)","((?:[^"\\]|\\.)*)","((?:[^"\\]|\\.)*)","(A1|A2|B1|B2|C1|C2)","((?:[^"\\]|\\.)*)"\]/g;
const kayit = [];
for (const m of src.matchAll(re)) kayit.push({ kelime: m[1], tur: m[2], tanim: m[3], tr: m[4], ornek: m[5], ornekTr: m[6], seviye: m[7], tema: m[8] });

const sorun = [];
const kok = (w) => w.toLowerCase().replace(/[^a-z' -]/g, '').split(/\s+/)[0].slice(0, Math.max(3, Math.min(5, w.length - 1)));
for (const k of kayit) {
  if (!k.ornek || !k.tr) sorun.push(`${k.kelime} (${k.seviye}): örnek ya da Türkçe karşılık boş`);
  else if (!k.ornek.toLowerCase().includes(kok(k.kelime))) sorun.push(`${k.kelime} (${k.seviye}): örnek cümlede kelime (ya da kökü) yok: "${k.ornek}"`);
}
const ortUzunluk = LV.map((l) => { const x = kayit.filter((k) => k.seviye === l).map((k) => k.ornek.split(/\s+/).length); return x.length ? x.reduce((a, b) => a + b, 0) / x.length : 0; });
const sayi = LV.map((l) => kayit.filter((k) => k.seviye === l).length);

console.log(`Kelime kaydı: ${kayit.length} · seviyeye göre: ${LV.map((l, i) => `${l} ${sayi[i]}`).join(', ')}`);
console.log(`Örnek cümle ortalama kelime sayısı: ${LV.map((l, i) => `${l} ${ortUzunluk[i].toFixed(1)}`).join(', ')}`);
const artan = ortUzunluk.every((x, i) => i === 0 || !sayi[i] || !sayi[i - 1] || x >= ortUzunluk[i - 1] - 0.5);
console.log(artan ? 'Örnek uzunluğu seviyeyle artıyor (±0,5 kelime).' : 'UYARI: örnek uzunluğu seviyeyle artmıyor.');
console.log(`İngilizce tanımı olan: ${kayit.filter((k) => k.tanim).length} (isteğe bağlı alan)`);
console.log(`Tutarlılık sorunu: ${sorun.length}`); sorun.slice(0, 30).forEach((x) => console.log('  - ' + x));
if (SADECE_KONTROL) process.exit(sorun.length > kayit.length * 0.02 || !artan ? 1 : 0);

let s = TOHUM >>> 0;
const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const csv = (v) => `"${String(v).replace(/"/g, '""')}"`;
const satirlar = [['seviye', 'kelime', 'tür', 'Türkçe', 'örnek', 'tema', 'uzman seviyesi', 'örnek doğru mu (e/h)', 'not'].map(csv).join(';')];
for (const l of LV) {
  const grup = kayit.filter((k) => k.seviye === l).map((k) => [rnd(), k]).sort((a, b) => a[0] - b[0]).slice(0, N).map((x) => x[1]);
  for (const k of grup) satirlar.push([k.seviye, k.kelime, k.tur, k.tr, k.ornek, k.tema, '', '', ''].map(csv).join(';'));
}
writeFileSync(new URL('../docs/cefr-inceleme.csv', import.meta.url), '﻿' + satirlar.join('\r\n') + '\r\n');
console.log(`docs/cefr-inceleme.csv yazıldı: ${satirlar.length - 1} kelime (seviye başına ${N}, tohum ${TOHUM}).`);
