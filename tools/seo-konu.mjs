// Dilbilgisi konu sayfalarının arama görünümü: başlık, açıklama ve "Kısaca" kutusu.
//
// Neden: Search Console (Kasım 2026) aramaların Türkçe kalıplarla geldiğini gösterdi:
// "past continuous konu anlatımı", "must have to farkı", "can ne demek", "already nerede kullanılır".
// Eski başlıklar "can / can't: Yapabilmek, izin | A1 İngilizce | İngilizce Öğrenme Atölyesi" biçimindeydi
// ve bu kalıpların hiçbirini içermiyordu. Bu betik her sayfanın h1 (İngilizce konu adı) ve alt satırından
// (Türkçe adı, seviye) yeni başlık ve açıklama üretir, sayfanın başına bölümlerin ilk cümlelerinden
// kısa bir özet kutusu koyar.
//
// Tekrar çalıştırılabilir: girdiler h1, alt satır ve bölüm paragraflarıdır; bunlar değişmez,
// özet kutusu varsa yeniden yazılır. Kullanım:
// Derinleştirme bölümleri (tools/konu-ek.mjs): gösterim alan konularda arayanın sorduğu soruları cevaplayan ek
// bölümler "Sık yapılan hatalar"dan önce <section class="ek"> içinde yerleştirilir. Kaynak tek yerdedir; sayfa
// elle düzenlenirse --kontrol kırmızı olur.
//
//   node tools/seo-konu.mjs            -> sayfaları ve sitemap.xml'i günceller
//   node tools/seo-konu.mjs --kontrol  -> hiçbir şey yazmaz; güncel olmayan sayfa varsa hata verir (CI)
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { EK } from './konu-ek.mjs';

const KONTROL = process.argv.includes('--kontrol');
const KOK = 'dilbilgisi';
const SITE = 'https://ingilizce-atolyesi.ysfdurak.com';

// Arayanın "X ile Y farkı" diye aradığı karşılaştırma konuları. Başlıkta "Farkı" geçer.
const FARK = new Set([
  'a1-13-prepositions-of-time-in-on-at', 'a1-17-present-simple-vs-present-continuous',
  'a1-18-countable-uncountable-nouns-some-any', 'a1-19-how-much-how-many-a-lot-of', 'a1-21-was-were',
  'a2-02-past-simple-vs-past-continuous-when-while', 'a2-07-will-and-shall', 'a2-11-present-perfect-vs-past-simple',
  'a2-12-for-since-how-long', 'a2-13-must-have-to-mustn-t-don-t-have-to', 'a2-15-might-may',
  'a2-18-verb-ing-or-to-infinitive', 'a2-21-much-many-a-few-a-little-lots-of', 'a2-27-ed-and-ing-adjectives',
  'a2-31-another-other-the-other-others-else', 'a2-32-too-also-as-well-either', 'a2-37-during-for-while',
  'a2-38-on-time-in-time-at-the-end-in-the-end-ago', 'b1-02-present-perfect-simple-vs-continuous',
  'b1-23-make-let-allow', 'b1-25-both-either-neither', 'b1-26-although-however-despite-introduction',
  'b1-32-had-better-ought-to', 'b1-33-need-needn-t-don-t-need-to', 'b1-34-prefer-would-prefer-would-rather',
  'b1-36-still-any-more-no-longer-yet-already', 'b1-37-quite-fairly-rather-pretty', 'b1-39-like-and-as',
  'b1-40-until-by-by-the-time', 'b1-42-make-or-do-have-take-give-noun', 'b1-45-by-and-with-means-method-agent-tool',
  'b2-16-be-used-to-get-used-to', 'b2-23-as-if-as-though-suppose', 'b2-32-if-or-whether',
  'b2-37-between-among-except-besides-beside', 'c2-08-grammar-of-register-formal-vs-informal',
]);


// Gösterim alan ya da "fark" diye aranan konularda otomatik özet yerine elle yazılmış kısa cevap.
// İlk madde açıklamada da kullanılır; bu yüzden tek başına anlaşılır olmalı.
const OZEL = {
  'a1-01-to-be-am-is-are': ['to be, Türkçedeki "-im, -sin, -dir" eklerinin karşılığıdır: I am, you are, he / she / it is.', 'Olumsuzda fiilden sonra not gelir (I am not), soruda fiil özneden önce geçer (Are you ready?).'],
  'a1-10-can-can-t': ['can "-ebilmek" demektir: yetenek (I can swim), izin ve rica (Can I come in?) için kullanılır.', 'can\'t (cannot) olumsuzudur. can her özneyle aynı kalır (-s almaz) ve arkasından to\'suz yalın fiil gelir.'],
  'a1-18-countable-uncountable-nouns-some-any': ['some genelde olumlu cümlede, any olumsuz cümlede ve soruda kullanılır: I have some apples / I don\'t have any milk.', 'Bir şey ikram ederken ya da isterken soruda da some kullanılır: Would you like some tea?'],
  'a2-01-past-continuous': ['Past continuous (was / were + fiil-ing), geçmişte belli bir anda sürmekte olan eylemi anlatır: I was reading at 8.', 'Uzun süren eylem past continuous, araya giren kısa olay past simple ile söylenir: I was cooking when the phone rang.'],
  'a2-09-present-perfect-experience-ever-never': ['Present perfect (have / has + V3), zamanı söylenmeyen hayat deneyimlerini anlatır: I have been to Paris.', 'ever "hiç" anlamıyla soruda (Have you ever...?), never "hiç ... -medim" anlamıyla olumlu yapıda kullanılır (I have never...).'],
  'a2-10-present-perfect-just-already-yet': ['just "az önce", already "çoktan / zaten", yet "henüz / daha" demektir.', 'just ve already have ile V3 arasına girer (I have just eaten); yet olumsuz cümlede ve soruda cümle sonunda gelir (Has he arrived yet?).'],
  'a2-13-must-have-to-mustn-t-don-t-have-to': ['must ve have to ikisi de "zorunda / -meli" demektir; must konuşanın kendi görüşünü, have to dışarıdan gelen kuralı anlatır.', 'mustn\'t "yasak, yapmamalısın" demektir; don\'t have to ise "zorunda değilsin, istersen yaparsın" anlamına gelir.'],
  'a2-18-verb-ing-or-to-infinitive': ['Bazı fiillerden sonra -ing gelir (enjoy, finish, avoid, mind), bazılarından sonra to + fiil gelir (want, decide, hope, plan).', 'Bu kalıplar fiile göre ezberlenir; like, love, start gibi bazı fiiller ikisini de alabilir.'],
  'a2-31-another-other-the-other-others-else': ['another "bir başka (tekil)", other "diğer / başka (çoğul ya da sayılamayan)", the other "ikisinden öbürü / kalan", others ise isim olmadan "başkaları" demektir.', 'else soru kelimeleri ve some-, any-, no- kelimelerinden sonra gelir: someone else, what else.'],
  'a2-32-too-also-as-well-either': ['too ve as well olumlu cümlenin sonunda "de / da" demektir; also genelde fiilden önce gelir.', 'Olumsuz cümlede "de / da" için either kullanılır: I don\'t like it either.'],
  'b1-25-both-either-neither': ['both "ikisi de", either "ikisinden biri / hangisi olsa", neither "ikisi de değil / hiçbiri" demektir.', 'Kalıplar: both A and B, either A or B, neither A nor B. neither zaten olumsuz anlam taşır, fiil olumlu kalır.'],
  'b1-26-although-however-despite-introduction': ['although ve despite aynı anlamı ("-e rağmen") verir ama although\'dan sonra cümle (özne + fiil), despite\'tan sonra isim ya da -ing gelir.', 'however iki ayrı cümleyi bağlar ("ancak"); genelde cümle başında, ardından virgülle kullanılır.'],
  'b1-36-still-any-more-no-longer-yet-already': ['still "hâlâ", yet "henüz", already "çoktan / zaten" demektir; not any more ve no longer "artık ... değil" anlamına gelir.', 'still fiilden önce, yet olumsuz ve soru cümlesinin sonunda, any more cümle sonunda, no longer fiilden önce gelir.'],
};

// İlk sayfada gösterilip hiç tıklanmayan konular (Search Console, Aralık 2026): başlık ve açıklama aranan kalıpla elle yazıldı.
const ARAMA = {
  'c1-09-discourse-markers': {
    baslik: 'Discourse markers ne demek? Türkçe anlamları ve listesi | C1 İngilizce',
    aciklama: 'Discourse markers (söylem belirteçleri) ne demek? Moreover, in fact, by the way, on the contrary: işlevine göre tablo, sık hatalar ve 5 soruluk mini test.',
  },
  'c1-03-nominalisation': {
    baslik: 'Nominalisation ne demek? İsimleştirme ve ekleri (-tion, -ment, -ity)',
    aciklama: 'Nominalisation (isimleştirme): fiil ve sıfatı isme çevirme. decide → decision, improve → improvement. Ek tablosu, edat hataları ve 5 soruluk mini test.',
  },
};

// ---- Derinleştirme bölümleri (konu-ek.mjs) ----
const EK_BLOK = /<section class="ek">[\s\S]*?<\/section>/;
const EK_YERI = '<h2>Sık yapılan hatalar</h2>';
const kacis = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');
function ekParca([tur, a, b]) {
  if (tur === 'p') return `<p>${kacis(a)}</p>`;
  if (tur === 't') return `<div class="tw"><table><thead><tr>${a.map(h => `<th>${kacis(h)}</th>`).join('')}</tr></thead><tbody>${b.map(r => `<tr>${r.map(h => `<td>${kacis(h)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  if (tur === 'e') return `<ul class="eg">${a.map(([en, tr]) => `<li lang="en">${kacis(en)}<span lang="tr">${kacis(tr)}</span></li>`).join('')}</ul>`;
  if (tur === 'l') { if (!existsSync(`${KOK}/${b}/index.html`)) throw new Error(`konu-ek.mjs: bağlantı verilen konu yok: ${b}`); return `<p><a href="../${b}/">${kacis(a)}</a></p>`; }
  throw new Error(`konu-ek.mjs: bilinmeyen parça türü "${tur}"`);
}
function ekBlok(slug) {
  for (const bolum of EK[slug]) {
    if (!bolum.h || !bolum.b?.length) throw new Error(`konu-ek.mjs: ${slug} içinde başlıksız ya da boş bölüm`);
    for (const [tur, a, b] of bolum.b) if (tur === 't' && b.some(r => r.length !== a.length)) throw new Error(`konu-ek.mjs: ${slug} "${bolum.h}" tablosunda sütun sayısı tutmuyor`);
  }
  return `<section class="ek">${EK[slug].map(b => `<h2>${kacis(b.h)}</h2>${b.b.map(ekParca).join('')}`).join('')}</section>`;
}

const strip = s => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
// Cümle sonu: nokta/ünlem/soru + boşluk. Konu adları küçük harfle başlayabildiği için (can, must) büyük harf
// aranmaz; bunun yerine kısaltmalardan (e.g., a.m., vs.) sonra bölünmez.
const KISALTMA = /(?:^|[\s(])(?:e\.g|i\.e|a\.m|p\.m|etc|vs|Mr|Mrs|Dr|St|[a-zA-Z])\.$/;
const ilkCumle = s => {
  const p = s.split(/(?<=[.!?](?:&quot;|["”)])?)\s+/); let c = p[0] || '';
  for (let i = 1; i < p.length && KISALTMA.test(c); i++) c += ' ' + p[i];
  return c.trim();
};
const kirp = (s, n) => {
  if (s.length <= n) return s;
  const k = s.slice(0, n - 1); return k.slice(0, k.lastIndexOf(' ')).replace(/[,;:.]$/, '') + '…';
};
const buyukHarf = s => s.replace(/^([a-zçğıöşü])/, c => c.toLocaleUpperCase('tr'));
const temizEn = s => s.replace(/\s*\(introduction\)\s*$/i, '').replace(/\.\.\.$/, '').trim();

function yap(slug, html) {
  const h1 = (html.match(/<h1>(.*?)<\/h1>/) || [])[1];
  const sub = (html.match(/<p class="sub">(.*?)<\/p>/) || [])[1];
  if (!h1 || !sub) throw new Error(`${slug}: h1 ya da alt satır bulunamadı`);
  const en = buyukHarf(temizEn(h1));
  const [trHam] = sub.split(' · ');
  const tr = trHam.replace(/&quot;/g, '').trim();
  const seviye = slug.slice(0, 2).toUpperCase();
  const fark = FARK.has(slug);
  const ayni = strip(tr).toLowerCase() === strip(temizEn(h1)).toLowerCase();

  const baslik = ARAMA[slug] ? ARAMA[slug].baslik : fark
    ? `${en} Farkı ve Konu Anlatımı | ${seviye} İngilizce`
    : ayni ? `${en} Konu Anlatımı ve Örnek Cümleler | ${seviye} İngilizce`
           : `${en} Konu Anlatımı: ${tr} | ${seviye} İngilizce`;

  // Bölümlerin ilk paragrafları: Kısaca kutusu ve açıklama bunlardan.
  // Ek bölümler özet kutusuna ve açıklamaya karışmaz: onlar sayfanın kendi bölümlerinden üretilir.
  const govde = html.replace(/<div class="ozet">[\s\S]*?<\/div>/, '').replace(EK_BLOK, '');
  const paragraflar = [...govde.matchAll(/<h2>[^<]*<\/h2><p>([\s\S]*?)<\/p>/g)].map(m => ilkCumle(strip(m[1])));
  const esc = t => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;').replace(/</g, '&lt;');
  const ozet = OZEL[slug] ? OZEL[slug].map(esc) : paragraflar.filter(c => c.length >= 25 && c.length <= 260).slice(0, 3);
  if (!ozet.length) throw new Error(`${slug}: özet için paragraf bulunamadı`);

  const kisaKelime = /^[a-z]/.test(strip(temizEn(h1))) && strip(temizEn(h1)).length <= 24;
  const soru = fark ? `${strip(en)} farkı nedir?`
    : kisaKelime ? `${strip(en)} ne demek, nerede kullanılır?` : `${strip(en)} nedir, nasıl kullanılır?`;
  const aciklama = ARAMA[slug] ? ARAMA[slug].aciklama : kirp(`${soru} ${ozet[0]} Örnekler, sık hatalar ve mini test.`, 158)
    .replace(/&/g, '&amp;').replace(/&amp;(#x?[0-9a-f]+|quot|amp|lt|gt);/gi, '&$1;').replace(/"/g, '&quot;');

  const kutu = `<div class="ozet"><b>Kısaca</b><ul>${ozet.map(c => `<li>${c}</li>`).join('')}</ul></div>`;
  let out = html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${baslik}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${aciklama}">`)
    .replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${baslik}">`)
    .replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${aciklama}">`)
    .replace(/<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${existsSync(`${KOK}/${slug}/og.png`) ? `${SITE}/${KOK}/${slug}/og.png` : `${SITE}/og.png`}">`)
    .replace(/<div class="ozet">[\s\S]*?<\/div>/, '')
    .replace(/(<p class="sub">.*?<\/p>)/, `$1${kutu}`)
    .replace(EK_BLOK, '')
    .replace(/<section class="karis">[\s\S]*?<\/section>/, '')
    .replace(/<p class="yazdir">[\s\S]*?<\/p>/, '')
    .replace(/(<h2>Kendini dene<\/h2>)/, `${YAZDIR}$1`)
    .replace(/(<nav class="nav">)/, `${karisBlok(slug)}$1`);
  if (EK[slug]) {
    if (!out.includes(EK_YERI)) throw new Error(`${slug}: ek bölümlerin yeri ("Sık yapılan hatalar") bulunamadı`);
    out = out.replace(EK_YERI, ekBlok(slug) + EK_YERI);
  }
  return out;
}

const KARIS = JSON.parse(readFileSync('tools/karistirilanlar.json', 'utf8')).kumeler;
const sluglar = readdirSync(KOK, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).sort();
const eksikFark = [...FARK, ...Object.keys(OZEL), ...Object.keys(ARAMA), ...Object.keys(EK)].filter(s => !sluglar.includes(s));
if (eksikFark.length) { console.error('FARK listesinde olmayan sayfa:', eksikFark.join(', ')); process.exit(1); }

// Karıştırılanlar: kümelerden komşu listesi (kısa kimlik -> tam sayfa adı).
const tam = k => { const m = sluglar.filter(s => s.startsWith(k + '-')); if (m.length !== 1) { console.error(`karistirilanlar.json: ${k} için ${m.length} sayfa`); process.exit(1); } return m[0]; };
const komsu = new Map();
for (const kume of KARIS) { const t = kume.map(tam); for (const a of t) { const l = komsu.get(a) || []; for (const b of t) if (b !== a && !l.includes(b)) l.push(b); komsu.set(a, l); } }
const bilgi = new Map(sluglar.filter(s => existsSync(`${KOK}/${s}/index.html`)).map(s => {
  const h = readFileSync(`${KOK}/${s}/index.html`, 'utf8');
  return [s, { en: (h.match(/<h1>(.*?)<\/h1>/) || [])[1], tr: ((h.match(/<p class="sub">(.*?)<\/p>/) || [])[1] || '').split(' · ')[0] }];
}));
function karisBlok(slug) {
  const l = (komsu.get(slug) || []).slice(0, 5); if (!l.length) return '';
  return `<section class="karis"><h2>Karıştırılanlar</h2><ul class="grid">${l.map(b => `<li><a href="../${b}/">${bilgi.get(b).en}<small>${b.slice(0, 2).toUpperCase()} · ${bilgi.get(b).tr}</small></a></li>`).join('')}</ul></section>`;
}
const YAZDIR = '<p class="yazdir"><button type="button" data-yazdir>🖨 Çalışma kâğıdı olarak yazdır</button></p>';

let degisen = [];
for (const slug of sluglar) {
  const yol = `${KOK}/${slug}/index.html`;
  if (!existsSync(yol)) continue;
  const eski = readFileSync(yol, 'utf8');
  const yeni = yap(slug, eski);
  if (yeni !== eski) { degisen.push(slug); if (!KONTROL) writeFileSync(yol, yeni); }
}

if (KONTROL) {
  if (degisen.length) { console.error(`${degisen.length} sayfa güncel değil; node tools/seo-konu.mjs çalıştır. İlk: ${degisen[0]}`); process.exit(1); }
  console.log(`${sluglar.length} konu sayfası güncel.`); process.exit(0);
}

if (degisen.length) {
  const bugun = new Date().toISOString().slice(0, 10);
  let sm = readFileSync('sitemap.xml', 'utf8');
  for (const s of degisen) {
    sm = sm.replace(new RegExp(`(<loc>${SITE}/${KOK}/${s}/</loc><lastmod>)[^<]+`), `$1${bugun}`);
  }
  writeFileSync('sitemap.xml', sm);
}
console.log(`${sluglar.length} sayfa tarandı, ${degisen.length} sayfa güncellendi.`);
