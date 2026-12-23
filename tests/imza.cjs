// İmza sözcükler: yalnız yanlış şıklarda (ya da yalnız doğrularda) toplanan sözcükleri ve onlardan kurulu soruları listeler.
// Kör çözücü "kaç" der, bu dosya "neden" der. Yanlışlar metnin ayrıntısı yerine "too…, new, money, shop" gibi genel
// sözcüklerle doldurulunca okuyan kişi metne bakmadan eler. Kullanım: const { imza, yazImza } = require('./imza.cjs').
// Kaynak: ysfdurak.com/sablonlar/soru-denetimi/imza.cjs (kopyaları elle değiştirme).
'use strict';
const kok = s => [...new Set(String(s).toLocaleLowerCase('tr').match(/[\p{L}\d']{2,}/gu) || [])];
function imza(liste, esik = 2.5) {
  const d = new Map(), y = new Map();
  for (const x of liste) x.o.forEach((o, i) => { const m = i === x.a ? d : y; for (const w of kok(o)) m.set(w, (m.get(w) || 0) + 1); });
  const p = liste.length ? liste.reduce((t, x) => t + 1 / x.o.length, 0) / liste.length : 0;
  const hepsi = [...new Set([...d.keys(), ...y.keys()])].map(w => { const D = d.get(w) || 0, Y = y.get(w) || 0, n = D + Y; return { w, dogru: D, yanlis: Y, z: (D - n * p) / Math.sqrt(n * p * (1 - p)) }; });
  const yanlista = hepsi.filter(x => x.z <= -esik).sort((a, b) => a.z - b.z), dogruda = hepsi.filter(x => x.z >= esik && x.dogru > 2).sort((a, b) => b.z - a.z);
  const Y = new Set(yanlista.map(x => x.w)), var_ = o => kok(o).some(w => Y.has(w));
  // Doğruda imza yok, yanlışların en az ikisinde var: önce bunlar yeniden yazılır
  const dolgu = liste.filter(x => !var_(x.o[x.a]) && x.o.filter((o, i) => i !== x.a && var_(o)).length >= 2);
  return { yanlista, dogruda, dolgu, oran: liste.length ? dolgu.length / liste.length : 0 };
}
const yazImza = (ad, r, n = 15) => { const f = L => L.slice(0, n).map(x => `${x.w} ${x.dogru}/${x.yanlis}`).join(', ') || 'yok'; return `${ad}: dolgu şıklı soru %${Math.round(r.oran * 100)} (${r.dolgu.length})\n  yanlışın imzası: ${f(r.yanlista)}\n  doğrunun imzası: ${f(r.dogruda)}`; };
module.exports = { imza, yazImza };
