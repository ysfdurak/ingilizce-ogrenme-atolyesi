"""Konu sayfalarına özel paylaşım görseli: dilbilgisi/<konu>/og.png (1200x630)

Neden: WhatsApp, Telegram, X ve LinkedIn'de paylaşılan bağlantıda konunun adı görünsün; şimdiye kadar bütün
sayfalarda aynı genel görsel (og.png) vardı. Görsel, sitenin kendi yazı tipleriyle bir HTML şablonundan
Chrome'da çekilir. Sayfadaki og:image etiketini tools/seo-konu.mjs bağlar (og.png varsa).

Kullanım (konu adı değişince ya da yeni konu eklenince):
  python3 tools/og-gorsel.py [chrome-yolu]     # varsayılan /usr/bin/google-chrome
  node tools/seo-konu.mjs
Gerekenler: pip install playwright pillow
"""
import asyncio, functools, html, http.server, io, os, re, sys, threading
from PIL import Image
from playwright.async_api import async_playwright

CHROME = sys.argv[1] if len(sys.argv) > 1 else '/usr/bin/google-chrome'
KOK = os.path.abspath('.')
SEVIYE = {'A1': 'Başlangıç', 'A2': 'Temel', 'B1': 'Orta öncesi', 'B2': 'Orta', 'C1': 'İleri', 'C2': 'Üst düzey'}

SABLON = """<!doctype html><html lang="tr"><head><meta charset="utf-8"><link rel="stylesheet" href="/vendor/fonts.css">
<style>*{{box-sizing:border-box;margin:0}}body{{width:1200px;height:630px;background:#fff7ef;font-family:Nunito,sans-serif;color:#2b2140;
padding:64px 72px;display:flex;flex-direction:column;position:relative;overflow:hidden}}
.k{{position:absolute;right:-120px;top:-120px;width:420px;height:420px;border-radius:50%;background:#ffe3cc}}
.k2{{position:absolute;right:120px;bottom:-160px;width:300px;height:300px;border-radius:50%;background:#dfeaff}}
.ust{{display:flex;gap:14px;align-items:center;position:relative}}
.cip{{background:#c2410c;color:#fff;font:800 30px 'Baloo 2',sans-serif;border-radius:14px;padding:4px 18px}}
.alt{{font:700 28px Nunito,sans-serif;color:#6e6280}}
h1{{font:800 {boy}px/1.08 'Baloo 2',sans-serif;margin-top:34px;position:relative;max-width:1000px}}
p{{font:700 38px/1.25 Nunito,sans-serif;color:#4b3f63;margin-top:18px;position:relative;max-width:980px}}
.marka{{margin-top:auto;display:flex;align-items:center;gap:14px;font:800 32px 'Baloo 2',sans-serif;position:relative}}
.marka img{{width:52px;height:52px}}.marka span{{color:#c2410c}}</style></head><body><div class="k"></div><div class="k2"></div>
<div class="ust"><span class="cip">{sev}</span><span class="alt">{sevad} · İngilizce dilbilgisi · Türkçe anlatım</span></div>
<h1 lang="en">{en}</h1><p>{tr}</p>
<div class="marka"><img src="/favicon.svg" alt="">İngilizce Öğrenme Atölyesi<span>· konu anlatımı</span></div></body></html>"""


async def main():
    konular = sorted(d for d in os.listdir('dilbilgisi') if os.path.isdir(f'dilbilgisi/{d}'))
    # Yazı tipleri aynı kökten gelsin diye depo geçici bir yerel sunucudan sunulur.
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(http.server.SimpleHTTPRequestHandler, directory=KOK))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    taban = f'http://127.0.0.1:{srv.server_port}'
    async with async_playwright() as p:
        br = await p.chromium.launch(executable_path=CHROME)
        pg = await br.new_page(viewport={'width': 1200, 'height': 630})
        govde = {}
        await pg.route(taban + '/__og.html', lambda r: r.fulfill(body=govde['h'], content_type='text/html; charset=utf-8'))
        for s in konular:
            h = open(f'dilbilgisi/{s}/index.html', encoding='utf-8').read()
            en = html.unescape(re.search(r'<h1>(.*?)</h1>', h).group(1))
            tr = html.unescape(re.search(r'<p class="sub">(.*?)</p>', h).group(1).split(' · ')[0])
            sev = s[:2].upper()
            boy = 92 if len(en) <= 28 else 76 if len(en) <= 46 else 62
            sayfa = SABLON.format(kok=KOK, sev=sev, sevad=SEVIYE[sev], en=html.escape(en), tr=html.escape(tr), boy=boy)
            govde['h'] = sayfa
            await pg.goto(taban + '/__og.html')
            await pg.evaluate('document.fonts.ready')
            png = await pg.screenshot(type='png')
            Image.open(io.BytesIO(png)).convert('RGB').quantize(colors=64, method=Image.Quantize.MEDIANCUT).save(
                f'dilbilgisi/{s}/og.png', optimize=True)
        await br.close()
    srv.shutdown()
    print(len(konular), 'görsel yazıldı')

asyncio.run(main())
