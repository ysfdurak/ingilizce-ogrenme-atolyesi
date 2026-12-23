// Açık uçlu cevap denetimi (checkAns) için örnek kümesi (tur 2, 19 Aralık 2026). Çalıştırma: node tools/cevap-kontrol.mjs
// app.js tarayıcı betiği olduğu için ilgili işlevler metinden çıkarılıp ayrı bağlamda çalıştırılır.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const s = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const satir = (bas) => { const j = s.indexOf(bas); if (j < 0) throw new Error('yok: ' + bas); return s.slice(j, s.indexOf('\n', j)); };
const blok = (bas) => { const j = s.indexOf(bas); let d = 0; for (let k = s.indexOf('{', j); k < s.length; k++) { if (s[k] === '{') d++; else if (s[k] === '}' && --d === 0) return s.slice(j, k + 1); } throw new Error('yok: ' + bas); };
const kod = ['const NUMW=', 'const nzE=', 'const stemE=', 'const STOPE=', 'const NEGE='].map(satir).concat([blok('function dist(a,b)'), blok('function checkAns(user,key)')]).join('\n') + '\nglobalThis.checkAns = checkAns;';
const ctx = {}; vm.createContext(ctx); vm.runInContext(kod, ctx);
const ornek = [
  // [anahtar, cevap, beklenen hüküm, neden]
  ['He went home early.', 'He did not go home early.', 'no', 'olumsuz cevap olumlu anahtara kısmen doğru sayılmamalı (went olumsuz değil)'],
  ['They want to stay at home.', 'They would like to stay at home.', 'part', 'want olumsuz değil: eş anlamlı cevap en az kısmen doğru'],
  ['She went to the station because she missed the bus.', 'She went to the station because she missed the bus', 'ok', 'aynı cevap'],
  ['The meeting is on Monday.', 'The meeting is not on Monday.', 'no', 'olumsuzluk farkı'],
  ['He does not like coffee.', 'He doesnt like coffee', 'part', 'kesmesiz kısaltma olumsuz sayılır (yanlış sayılmaz)'],
  ['The student passed the exam.', 'The student passed the exam', 'ok', 'student olumsuz değil'],
];
const bozuk = ornek.filter(([k, c, b]) => ctx.checkAns(c, k)?.v !== b).map(([k, c, b, n]) => `${n}: "${c}" → ${ctx.checkAns(c, k)?.v} (beklenen ${b})`);
if (bozuk.length) { console.error('Cevap denetimi örnekleri KIRMIZI:\n- ' + bozuk.join('\n- ')); process.exit(1); }
console.log(`Cevap denetimi: ${ornek.length} örnek doğru hükmü aldı.`);

// Yazma çalışması (judge): havuzdaki başka bir kelime yazım hatası sayılmaz (23 Aralık 2026: "week" için "weak" doğru sayılıyordu).
{
  const c2 = { words: [['week', 'hafta'], ['weak', 'zayıf'], ['book', 'kitap'], ['look', 'bakmak'], ['father', 'baba, ata'], ['feather', 'tüy'], ['beautiful', 'güzel']].map(([w, tr]) => ({ w, tr, p: 'noun' })), S: { alt: {} } };
  vm.createContext(c2);
  vm.runInContext([satir('const nz='), blok('function dist(a,b)'), 'let SOZL=null,SOZN=0;', blok('function sozluk(rev)'), satir('const baskaKelime='), blok('function judge(inp,c,rev)')].join('\n') + '\nglobalThis.judge = judge;', c2);
  const o = [['weak', ['week', 'to week'], true, 'no'], ['look', ['book'], true, 'no'], ['feather', ['father'], true, 'no'], ['wek', ['week'], true, 'near'], ['beatiful', ['beautiful'], true, 'near'], ['week', ['week'], true, 'ok'], ['hafat', ['hafta'], false, 'near'], ['zayif', ['zayif'], false, 'ok']];
  const b2 = o.filter(([i, c, r, b]) => c2.judge(i, c, r) !== b).map(([i, c, r, b]) => `${i} → ${c[0]}: ${c2.judge(i, c, r)} (beklenen ${b})`);
  if (b2.length) { console.error('Yazma hükmü KIRMIZI:\n- ' + b2.join('\n- ')); process.exit(1); }
  console.log(`Yazma hükmü: ${o.length} örnek doğru.`);
}
