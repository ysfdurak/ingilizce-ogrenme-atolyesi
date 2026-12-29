// YDS tek kelime sayfaları: yds-kelimeleri/<harf>/<kelime>/index.html
//
// Neden: "abandon ne demek", "alleviate anlamı" gibi aramalar harf sayfalarına (400+ kelimelik uzun liste)
// düşmüyor. Her sık kelimeye kendi sayfası: Türkçe anlam, İngilizce tanım, eş anlamlılar, iki örnek cümle
// (YDS örneği + genel sözlükteki örnek), aynı kökten kelimeler ve 1 soruluk mini test.
//
// Kapsam: YDS sözlüğünde sıklığı en yüksek (fr = 3) ve tek kelimelik girişler; ilk adımda SAYI kadarı.
// İçeriği zayıf binlerce sayfa açmamak için bilerek sınırlı. Sayıyı artırmak için SAYI'yı değiştir.
//
// Veri: veri/yds.js içindeki YDSW (YDS sözlüğü) ve veri/kelime.js içindeki KWX (genel sözlük). Betik tekrar çalıştırılabilir:
//   node tools/yds-kelime-sayfalari.mjs            -> sayfaları, harf sayfalarındaki bağlantıları ve sitemap'i yazar
//   node tools/yds-kelime-sayfalari.mjs --kontrol  -> hiçbir şey yazmaz; güncel değilse hata verir (CI)
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, rmSync } from 'node:fs';

const SAYI = 300;
const KONTROL = process.argv.includes('--kontrol');
const SITE = 'https://ingilizce-atolyesi.ysfdurak.com';
const KOK = 'yds-kelimeleri';

// YDSW veri/yds.js'te (tembel yüklenir), KWX veri/kelime.js'te.
const KAYNAK = { YDSW: readFileSync('veri/yds.js', 'utf8'), KWX: readFileSync('veri/kelime.js', 'utf8') };
function dizi(ad) {
  const src = KAYNAK[ad];
  const i = src.indexOf(ad + '=['); if (i < 0) throw new Error(ad + ' bulunamadı');
  let d = 0, j = i + ad.length + 1;
  for (; j < src.length; j++) {
    const c = src[j];
    if (c === '"') { j++; while (src[j] !== '"') { if (src[j] === '\\') j++; j++ } continue }
    if (c === '[') d++; else if (c === ']') { d--; if (!d) break }
  }
  return JSON.parse(src.slice(i + ad.length + 1, j + 1));
}
const YDSW = dizi('YDSW'), KWX = dizi('KWX');

const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');
const slug = w => w.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const harf = w => w[0].toLowerCase();
const TUR = { verb: 'fiil', noun: 'isim', adjective: 'sıfat', adverb: 'zarf', 'phrasal verb': 'öbek fiil', phrase: 'kalıp', preposition: 'edat', conjunction: 'bağlaç', linker: 'bağlaç' };
const ALAN = { saglik: 'Sağlık', sosyal: 'Sosyal bilimler', fen: 'Fen bilimleri' };
const ilkAnlam = tr => tr.split(/[,;]/)[0].trim();

// Seçim: sık (fr 3), tek kelime, aynı kelimenin ilk girişi. Önce genel sözlükte de örneği olanlar.
const km = new Map(); for (const k of KWX) { const a = k[0].toLowerCase(); if (!km.has(a)) km.set(a, k) }
const gorulen = new Set(), adaylar = [];
for (const w of YDSW) { const k = w.w.toLowerCase(); if (gorulen.has(k)) continue; gorulen.add(k); if (w.fr === 3 && /^[a-z-]+$/i.test(w.w)) adaylar.push(w) }
adaylar.sort((a, b) => (km.has(b.w.toLowerCase()) - km.has(a.w.toLowerCase())) || a.w.localeCompare(b.w));
const secilen = adaylar.slice(0, SAYI).sort((a, b) => a.w.localeCompare(b.w));
const sayfa = new Map(secilen.map(w => [w.w.toLowerCase(), w]));

// Dizine açık kelimeler (tools/yds-dizin.json). 300 benzer sayfanın 293'ü Google'da "Keşfedildi, dizine eklenmedi"
// kuyruğunda bekliyordu (Aralık 2026). 29 Aralık'tan beri liste boş: sayfalar ziyaretçi için durur, dizine harf sayfaları açıktır.
const ACIK = new Set(JSON.parse(readFileSync('tools/yds-dizin.json', 'utf8')).acik);
const bilinmeyen = [...ACIK].filter(k => !sayfa.has(k));
if (bilinmeyen.length) { console.error('yds-dizin.json: sayfası olmayan kelime:', bilinmeyen.join(', ')); process.exit(1) }
const acikMi = w => ACIK.has(w.w.toLowerCase());

// Kararlı sözde rastgele (sayfa her derlemede aynı çıksın).
const h32 = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0 };

function aile(w) {
  const k = w.w.toLowerCase(); if (k.length < 5) return [];
  const kok = k.slice(0, Math.max(5, k.length - 3));
  return YDSW.filter(x => x !== w && /^[a-z-]+$/i.test(x.w) && x.w.toLowerCase() !== k && x.w.toLowerCase().startsWith(kok))
    .filter((x, i, a) => a.findIndex(y => y.w.toLowerCase() === x.w.toLowerCase()) === i).slice(0, 6);
}
function celdirici(w) {
  const havuz = YDSW.filter(x => x.g === w.g && x.w.toLowerCase() !== w.w.toLowerCase() && ilkAnlam(x.tr) !== ilkAnlam(w.tr));
  const s = []; let h = h32(w.w);
  while (s.length < 3 && havuz.length) { h = Math.imul(h, 1103515245) + 12345 >>> 0; const x = havuz[h % havuz.length]; if (!s.includes(ilkAnlam(x.tr))) s.push(ilkAnlam(x.tr)) }
  const secenek = [...s]; secenek.splice(h32(w.w + 'd') % 4, 0, ilkAnlam(w.tr)); return secenek;
}
const bag = (x, kok) => { const k = x.toLowerCase(); return sayfa.has(k) ? `<a href="${kok}${harf(k)}/${slug(k)}/">${esc(x)}</a>` : esc(x) };

function html(w, onceki, sonraki) {
  const k = w.w.toLowerCase(), H = harf(k), S = slug(k), url = `${SITE}/${KOK}/${H}/${S}/`, R = '../../../';
  const tur = TUR[w.p] || w.p, alan = ALAN[w.fd];
  // İki yönde de aranıyor (Search Console, Aralık 2026): "collaboration ne demek" ve "iş birliği ingilizce". Başlık ikisini
  // de karşılar; önemli kısım başta, Google sonunu kesse de anlam kalır.
  const baslik = `${w.w} ne demek? Türkçesi ${ilkAnlam(w.tr)}, ${ilkAnlam(w.tr)} İngilizcesi | YDS`;
  const aciklamaHam = `${w.w} ne demek? Türkçesi: ${w.tr}. ${ilkAnlam(w.tr)} İngilizcesi: ${w.w}. Tanımı, eş anlamlıları${(w.syn || []).length ? ' (' + w.syn.slice(0, 2).join(', ') + ')' : ''} ve YDS örnek cümlesi.`;
  const aciklama = aciklamaHam.length <= 160 ? aciklamaHam : aciklamaHam.slice(0, 159).replace(/[\s,;:(]+\S*$/, '') + '…';
  const genel = km.get(k);
  const ornekler = [[w.ex, w.exTr]]; if (genel && genel[4] && genel[4] !== w.ex) ornekler.push([genel[4], genel[5]]);
  const ai = aile(w), sec = celdirici(w);
  const ld = [
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'İngilizce Öğrenme Atölyesi', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'YDS kelimeleri', item: `${SITE}/${KOK}/` },
      { '@type': 'ListItem', position: 3, name: H.toUpperCase(), item: `${SITE}/${KOK}/${H}/` },
      { '@type': 'ListItem', position: 4, name: w.w, item: url }] },
    { '@context': 'https://schema.org', '@type': 'DefinedTerm', name: w.w, description: `${w.tr} (${w.en})`, inLanguage: 'en',
      inDefinedTermSet: { '@type': 'DefinedTermSet', name: 'YDS / YÖKDİL kelimeleri', url: `${SITE}/${KOK}/` }, url }];
  return `<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><script src="${R}tasima.js"></script><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(baslik)}</title><meta name="description" content="${esc(aciklama)}"><link rel="canonical" href="${url}">${acikMi(w) ? '' : '<meta name="robots" content="noindex,follow">'}
<meta property="og:type" content="article"><meta property="og:locale" content="tr_TR"><meta property="og:site_name" content="İngilizce Öğrenme Atölyesi"><meta property="og:title" content="${esc(baslik)}"><meta property="og:description" content="${esc(aciklama)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}/og.png"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${R}favicon.svg" type="image/svg+xml"><link rel="manifest" href="${R}manifest.webmanifest"><meta name="theme-color" content="#fff7ef"><link rel="apple-touch-icon" href="${R}apple-touch-icon.png"><link rel="stylesheet" href="${R}vendor/fonts.css"><link rel="stylesheet" href="${R}site.css">
${ld.map(x => `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, '\\u003c')}</script>`).join('')}
</head><body>
<header class="top"><a class="brand" href="${R}"><img src="${R}favicon.svg" width="30" height="30" alt="">İngilizce Öğrenme Atölyesi</a><a class="go" href="${R}">Uygulamayı aç</a><span data-geri-bildirim-yer></span></header>
<main><nav class="crumb" aria-label="Konum"><a href="${R}">İngilizce Öğrenme Atölyesi</a> › <a href="../../">YDS kelimeleri</a> › <a href="../">${H.toUpperCase()}</a> › ${esc(w.w)}</nav>
<h1 lang="en" data-kelime="${esc(w.w + "|" + w.p)}">${esc(w.w)}</h1><p class="sub">${esc(tur)} · ${esc(w.l)} seviye${alan ? ' · ' + esc(alan) : ''} · YDS ve YÖKDİL'de sık çıkan kelime</p>
<div class="ozet"><b>Kısaca</b><ul><li><b lang="en">${esc(w.w)}</b> Türkçede <b>${esc(w.tr)}</b> demektir.</li><li lang="en">${esc(w.en)}</li></ul></div>
${(w.syn || []).length ? `<h2>Eş anlamlıları</h2><p lang="en">${w.syn.map(x => bag(x, '../../')).join(', ')}</p><p class="m">Sınavda boşluk doldurma ve eş anlam sorularında bu kelimeler sıkça birbirinin yerine sorulur.</p>` : ''}
<h2>Örnek cümleler</h2><ul class="eg">${ornekler.map(([en, tr]) => `<li lang="en">${esc(en)}<span lang="tr">${esc(tr)}</span></li>`).join('')}</ul>
${ai.length ? `<h2>Aynı kökten kelimeler</h2><ul class="eg">${ai.map(x => `<li><b lang="en">${bag(x.w, '../../')}</b> <small class="m">${esc(TUR[x.p] || x.p)}</small><span>${esc(x.tr)}</span></li>`).join('')}</ul>` : ''}
<h2>Kendini dene</h2><details><summary>"${esc(w.w)}" kelimesinin Türkçe anlamı hangisidir?</summary><p>Seçenekler: ${sec.map(esc).join(' / ')}</p><p><b>Cevap: ${esc(ilkAnlam(w.tr))}</b>.</p></details>
<div class="cta"><p>Bu kelimeyi ve YDS sözlüğündeki ${YDSW.length.toLocaleString('tr-TR')} kelimeyi aralıklı tekrar ve testlerle çalış.</p><a class="go" href="${R}?kelime=${encodeURIComponent(k)}">Uygulamada çalış</a></div>
<nav class="nav">${onceki ? `<a href="../../${harf(onceki.w)}/${slug(onceki.w)}/">‹ ${esc(onceki.w)}</a>` : '<span></span>'}<a href="../">${H.toUpperCase()} harfindeki bütün kelimeler</a>${sonraki ? `<a href="../../${harf(sonraki.w)}/${slug(sonraki.w)}/">${esc(sonraki.w)} ›</a>` : '<span></span>'}</nav></main>
<footer><p><a href="${R}dilbilgisi/">Dilbilgisi konuları</a> · <a href="${R}yds-kelimeleri/">YDS kelimeleri</a> · <a href="${R}geri-bildirim.html">Geri bildirim</a> · <a href="${R}hakkinda.html">Hakkında</a></p><p>İçerik yapay zekâ (Claude) ile hazırlandı ve otomatik denetimlerden geçti; bir hata görürsen lütfen bildir. İngilizce Öğrenme Atölyesi'nin ÖSYM ya da YÖK ile bağı yoktur.</p></footer>
<script>window.DK_ROOT="${R}"</script><script src="${R}config.js"></script><script src="${R}olcum.js"></script><script src="${R}kurulum.js"></script>
</body></html>
`;
}

const istenen = new Map();
secilen.forEach((w, i) => istenen.set(`${KOK}/${harf(w.w)}/${slug(w.w)}/index.html`, html(w, secilen[i - 1], secilen[i + 1])));

// Harf sayfalarında kelime başlığı kendi sayfasına bağlansın.
const harfler = readdirSync(KOK, { withFileTypes: true }).filter(d => d.isDirectory() && d.name.length === 1).map(d => d.name);
for (const H of harfler) {
  const yol = `${KOK}/${H}/index.html`; let h = readFileSync(yol, 'utf8');
  h = h.replace(/<h3 lang="en">(?:<a href="[^"]*">)?([^<]+?)(?:<\/a>)? <small class="m">/g, (m, ad) => {
    const k = ad.replace(/&#x27;/g, "'").replace(/&amp;/g, '&').toLowerCase();
    return sayfa.has(k) && harf(k) === H ? `<h3 lang="en"><a href="${slug(k)}/">${ad}</a> <small class="m">` : `<h3 lang="en">${ad} <small class="m">`;
  });
  istenen.set(yol, h);
}

// PDF indirme kutusu (tools/yds-pdf.py üretir) ve dizin sayfasında sık kelimeler listesi.
const PDF = (kok) => `<div class="pdf"><b>PDF olarak indir</b><a href="${kok}pdf/yds-kelime-listesi.pdf" download>Bütün kelimeler (A-Z)</a><a href="${kok}pdf/yds-en-sik-kelimeler.pdf" download>En sık çıkan kelimeler</a></div>`;
for (const H of harfler) {
  const yol = `${KOK}/${H}/index.html`;
  istenen.set(yol, istenen.get(yol).replace(/<div class="pdf">[\s\S]*?<\/div>/, '').replace(/(<p class="lead">[\s\S]*?<\/p>)/, `$1${PDF('../')}`));
}
{
  const yol = `${KOK}/index.html`;
  const BAS = 'YDS kelime listesi PDF: Türkçe anlamları, eş anlamlılar ve örnek cümleler | İngilizce Öğrenme Atölyesi';
  // Günün kelimesi: her gün (Türkiye tarihine göre) sık kelimelerden biri; geri gelmek için küçük bir neden.
  const gunluk = JSON.stringify(secilen.map(w => [w.w, ilkAnlam(w.tr), `${harf(w.w)}/${slug(w.w)}/`])).replace(/</g, '\\u003c');
  const gun = `<div class="gunun" id="gunun" hidden></div><script>(function(){var L=${gunluk},d=new Date(Date.now()+108e5),i=Math.floor(d.getTime()/864e5)%L.length,w=L[i],b=document.getElementById('gunun');b.innerHTML='<small>Günün kelimesi</small><a href="'+w[2]+'" lang="en">'+w[0]+'</a><span>'+w[1]+'</span>';b.hidden=false})()</script>`;
  const sik = `<section class="sik"><h2>En sık çıkan ${secilen.length} kelime</h2><p>Her birinin ayrı sayfasında Türkçe anlam, eş anlamlılar, örnek cümleler ve mini test var.</p><ul class="lt sikl">${secilen.map(w => `<li><a href="${harf(w.w)}/${slug(w.w)}/">${esc(w.w)}</a></li>`).join('')}</ul></section>`;
  let h = readFileSync(yol, 'utf8')
    .replace(/<title>[^<]*<\/title>/, `<title>${BAS}</title>`)
    .replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${BAS}">`)
    .replace('<h1>YDS. e-YDS ve YÖKDİL', '<h1>YDS, e-YDS ve YÖKDİL')
    .replace(/<div class="pdf">[\s\S]*?<\/div>/, '').replace(/<section class="sik">[\s\S]*?<\/section>/, '').replace(/<div class="gunun"[\s\S]*?<\/script>/, '')
    .replace(/<p class="yds27">[\s\S]*?<\/p>/, '')
    .replace(/(<p class="lead">[\s\S]*?<\/p>)/, `$1${gun}<p class="yds27">📅 <a href="../yds-2027/">YDS ve YÖKDİL 2027 tarihleri ve 8 haftalık plan</a> · <a href=\"../yds-puan-hesaplama/\">YDS puan hesaplama</a></p>${PDF('')}`)
    .replace(/(<div class="cta">)/, `${sik}$1`);
  istenen.set(yol, h);
}

// Sitemap: yalnız dizine açık kelime sayfaları, harf sayfasının ardından.
let sm = readFileSync('sitemap.xml', 'utf8').replace(/<url><loc>[^<]*\/yds-kelimeleri\/[a-z]\/[^<]+\/<\/loc>[^\n]*<\/url>\n?/g, '');
const bugun = new Date().toISOString().slice(0, 10);
const mevcutTarih = new Map([...readFileSync('sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)</g)].map(m => [m[1], m[2]]));
for (const H of harfler.slice().reverse()) {
  const satirlar = secilen.filter(w => harf(w.w) === H && acikMi(w)).map(w => { const u = `${SITE}/${KOK}/${H}/${slug(w.w)}/`; return `<url><loc>${u}</loc><lastmod>${mevcutTarih.get(u) || bugun}</lastmod></url>` });
  if (!satirlar.length) continue;
  sm = sm.replace(new RegExp(`(<url><loc>${SITE}/${KOK}/${H}/</loc>[^\\n]*</url>\\n)`), `$1${satirlar.join('\n')}\n`);
}
istenen.set('sitemap.xml', sm);

// Artık seçilmeyen eski kelime sayfaları silinsin.
const fazla = [];
for (const H of harfler) for (const d of readdirSync(`${KOK}/${H}`, { withFileTypes: true }))
  if (d.isDirectory() && !istenen.has(`${KOK}/${H}/${d.name}/index.html`)) fazla.push(`${KOK}/${H}/${d.name}`);

const farkli = [...istenen].filter(([y, c]) => !existsSync(y) || readFileSync(y, 'utf8') !== c).map(([y]) => y);
if (KONTROL) {
  if (farkli.length || fazla.length) { console.error(`YDS kelime sayfaları güncel değil (${farkli.length} dosya, ${fazla.length} fazla); node tools/yds-kelime-sayfalari.mjs çalıştır. İlk: ${farkli[0] || fazla[0]}`); process.exit(1) }
  console.log(`${secilen.length} YDS kelime sayfası güncel (${ACIK.size} tanesi arama dizinine açık).`); process.exit(0);
}
for (const y of farkli) { if (y.includes('/')) mkdirSync(y.replace(/\/[^/]+$/, ''), { recursive: true }); writeFileSync(y, istenen.get(y)) }
for (const d of fazla) rmSync(d, { recursive: true });
console.log(`${secilen.length} kelime sayfası; ${farkli.length} dosya yazıldı, ${fazla.length} eski sayfa silindi.`);
