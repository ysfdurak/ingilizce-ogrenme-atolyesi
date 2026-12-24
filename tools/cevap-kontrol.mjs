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

// Dilbilgisi çevirisi (grCheck, qFb). Denetim ING-02 ve ING-04, 24 Aralık 2026: "The film ended at 10." ve "The fılm ended at ten"
// yanlış sayılıyordu; listede olmayan doğru çeviriye "✗ Yanlış" deniyor, kabul edilen biçimler gösterilmiyordu.
{
  const c3 = { SP: () => '', esc: (x) => String(x) };
  vm.createContext(c3);
  vm.runInContext([satir('const NUMW='), satir('const nzE='), blok('function dist(a,b)'), satir('const GCON='), satir('function grN(s)'), satir('const grV='), s.includes('const grSayi=') ? satir('const grSayi=') : '', blok('function grCheck('), satir('const qRight='), satir('const qWhy='), blok('function qFb(q,v)')].join('\n') + '\nglobalThis.G = { grCheck, qFb, nzE };', c3);
  const film = ['The film ended at ten.', 'The movie finished at ten.'];
  const o = [
    // [cevap, kabul listesi, soru türü, beklenen]
    ['The film ended at 10.', film, 'tr', 'ok'],
    ['The film ended at ten.', ['The film ended at 10.'], 'tr', 'ok'],
    ['The film ended at 11.', film, 'tr', 'no'],
    ['She is 25 years old.', ['She is twenty-five years old.'], 'tr', 'ok'],
    ['She is twenty five years old.', ['She is twenty-five years old.'], 'tr', 'ok'],
    ['It costs 1,250 lira.', ['It costs one thousand two hundred and fifty lira.'], 'tr', 'ok'],
    ['There are 100 people.', ['There are a hundred people.'], 'tr', 'ok'],
    ['There are 10 people.', ['There are a hundred people.'], 'tr', 'no'],
    ['We have sevanteen apples.', ['We have seventeen apples.'], 'tr', 'near'],
    ['It costs 25000 lira.', ['It costs twenty thousand lira.'], 'tr', 'no'], // yanlış sayı yazım hatası değildir
    // Sayıyı yazıyla yazdırmak sorunun kendisi olabilir: boşluk doldurmada rakam eşit sayılmaz.
    ['15', ['fifteen'], 'gap', 'no'],
    ['The fılm ended at ten', film, 'tr', 'ok'],
    ['THE FİLM ENDED AT TEN', film, 'tr', 'ok'],
    ['tıcket', ['ticket'], 'gap', 'ok'],
  ];
  const b3 = o.filter(([u, a, k, b]) => c3.G.grCheck(u, a, null, k)?.v !== b).map(([u, a, k, b]) => `"${u}" (${k}) → ${c3.G.grCheck(u, a, null, k)?.v} (beklenen ${b})`);
  if (c3.G.nzE('The fılm') !== 'the film') b3.push('açık cevap denetimi (nzE): "fılm" → ' + c3.G.nzE('The fılm'));
  const ileti = c3.G.qFb(['tr', 'Film saat onda bitti.', [...film, 'the film ended at ten'], 'Neden.'], 'no');
  if (/Yanlış/.test(ileti)) b3.push('çeviride listede olmayan cevaba "Yanlış" deniyor');
  if (!/Listemizdeki cevapla aynı değil/.test(ileti)) b3.push('çeviri iletisi eksik');
  for (const a of film) if (!ileti.includes(a)) b3.push('kabul edilen biçim gösterilmiyor: ' + a);
  if (ileti.includes('the film ended at ten')) b3.push('aynı biçim iki kez gösteriliyor');
  if (!/✗ Yanlış/.test(c3.G.qFb(['gap', 'a ___', ['x'], 'n'], 'no'))) b3.push('boşluk doldurma iletisi değişmemeli');
  if (b3.length) { console.error('Dilbilgisi çevirisi KIRMIZI:\n- ' + b3.join('\n- ')); process.exit(1); }
  console.log(`Dilbilgisi çevirisi: ${o.length} örnek ve ileti doğru.`);
}

// Cihaz deposu işlem kapanırken dolarsa yalnız "abort" gelir; dinlenmezse kitap yükleme sonsuza dek bekler (24 Aralık 2026).
{
  const { readFileSync } = await import('node:fs');
  const kod = readFileSync(new URL('../app.js', import.meta.url), 'utf8').match(/const IDB=\{[\s\S]*?t\.onabort=\(\)=>res\(\)\}\)\}\};|const IDB=\{[\s\S]*?\n(?=let PJ=)/)[0];
  const t = { objectStore: () => ({ put() {} }), error: new Error('QuotaExceededError') };
  const IDB = new Function(`${kod}; return IDB;`)(); IDB.db = { transaction: () => t };
  setTimeout(() => t.onabort?.(), 5);
  const sonuc = await Promise.race([IDB.set('a', 1).then(() => 'tamam', () => 'red'), new Promise((ok) => setTimeout(() => ok('asılı'), 300))]);
  if (sonuc !== 'red') { console.error(`HATA depo dolunca kitap kaydı: ${sonuc}`); process.exit(1); }
  console.log('Depo dolunca kitap kaydı hata verir, asılı kalmaz.');
}
