// CSP: satır içi betik izni ('unsafe-inline') yerine özet (sha256) (Aralık 2026, güvenlik taraması "csp-satir-ici").
//
// Statik sayfalardaki satır içi betikler (ör. window.DK_ROOT="../../", ana sayfanın yükleyicisi) _headers'taki
// script-src'ye özetleriyle yazılır; tarayıcı yalnız bu betikleri çalıştırır, araya sokulan başka bir satır içi betiği
// çalıştırmaz. Satır içi olay öznitelikleri (onclick=…) kullanılmaz: düğmeler data- özniteliğiyle kurulum.js'e bağlanır.
//
//   node tools/csp-ozet.mjs          # denetim (CI): eksik özet, fazla özet, 'unsafe-inline' ya da onclick varsa çıkış 1
//   node tools/csp-ozet.mjs --yaz    # _headers'taki özet listesini sayfalardan yeniden yazar (kurum kitinin nginx/IIS CSP'si de)
// Bir satır içi betiği değiştirince (tek karakter bile) özet değişir: --yaz çalıştırılır, _headers da işlenir.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const ATLA = new Set(['node_modules', '.git', 'vendor', 'tests', 'docs']);
const sayfalar = [];
(function gez(d) {
  for (const a of readdirSync(d)) {
    if (ATLA.has(a) || a.startsWith('.')) continue;
    const y = join(d, a);
    if (statSync(y).isDirectory()) gez(y);
    else if (y.endsWith('.html')) sayfalar.push(y);
  }
})('.');

const ozetler = new Map();   // özet → ilk geçtiği sayfa
const olaylar = [];
for (const f of sayfalar) {
  const s = readFileSync(f, 'utf8');
  for (const m of s.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/type=["']?application\/(ld\+)?json/.test(m[1])) continue;
    const o = `'sha256-${createHash('sha256').update(m[2]).digest('base64')}'`;
    if (!ozetler.has(o)) ozetler.set(o, f);
  }
  for (const m of s.matchAll(/\son[a-z]+\s*=\s*["']/g)) olaylar.push(`${f}: ${m[0].trim()}`);
}
const istenen = [...ozetler.keys()].sort();

const hdr = readFileSync('_headers', 'utf8');
const desen = /(Content-Security-Policy:[^\n]*script-src )([^;\n]*)/;
const m = hdr.match(desen);
if (!m) { console.error('_headers: Content-Security-Policy script-src yok'); process.exit(1); }
const sabit = m[2].split(/\s+/).filter((x) => x && !x.startsWith("'sha256-") && x !== "'unsafe-inline'");

if (process.argv.includes('--yaz')) {
  const yeni = hdr.replace(desen, (_, bas) => bas + sabit.concat(istenen).join(' '));
  writeFileSync('_headers', yeni);
  // Kurum kiti (nginx, IIS) aynı CSP'yi ölçüm adresi olmadan taşır (tests/kurum_paketi_test.py denetler)
  const csp = yeni.match(/Content-Security-Policy: (.*)/)[1].replaceAll(' https://olcum.ysfdurak.com', '');
  for (const [f, d] of [['kurulum/nginx.conf', /(add_header Content-Security-Policy ")[^"]*(")/], ['kurulum/web.config', /(name="Content-Security-Policy" value=")[^"]*(")/]]) {
    const t = readFileSync(f, 'utf8');
    if (!d.test(t)) { console.error(`${f}: CSP satırı bulunamadı`); process.exit(1); }
    writeFileSync(f, t.replace(d, (_, a, b) => a + csp + b));
  }
  console.log(`_headers: script-src'ye ${istenen.length} özet yazıldı (${sayfalar.length} sayfa).`);
  process.exit(0);
}
const var_ = new Set(m[2].split(/\s+/).filter((x) => x.startsWith("'sha256-")));
const sorun = [];
if (m[2].includes("'unsafe-inline'")) sorun.push("script-src 'unsafe-inline' içeriyor");
for (const o of istenen) if (!var_.has(o)) sorun.push(`özet eksik: ${o} (${ozetler.get(o)})`);
for (const o of var_) if (!ozetler.has(o)) sorun.push(`kullanılmayan özet: ${o}`);
for (const o of olaylar) sorun.push(`satır içi olay özniteliği: ${o}`);
if (sorun.length) {
  console.error(sorun.slice(0, 20).join('\n') + `\n${sorun.length} sorun. Düzeltme: node tools/csp-ozet.mjs --yaz (olay öznitelikleri için kurulum.js).`);
  process.exit(1);
}
console.log(`CSP: ${sayfalar.length} sayfadaki ${istenen.length} satır içi betiğin özeti _headers'ta; 'unsafe-inline' yok.`);
