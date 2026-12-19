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
