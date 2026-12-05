"""YDS kelime listesi PDF'leri: yds-kelimeleri/pdf/

Neden: Search Console'da "yds kelime listesi pdf" aranıyor. İki dosya üretilir:
  yds-kelime-listesi.pdf          YDS sözlüğündeki bütün kelimeler (A-Z)
  yds-en-sik-kelimeler.pdf        sınavlarda en sık çıkanlar (sıklık 3)
Sütunlar: kelime, tür, seviye, Türkçe anlam, eş anlamlılar. Veri veri/yds.js içindeki YDSW dizisi.

Kullanım (sözlük değişince yeniden çalıştır; CI'da çalışmaz, PDF'ler depoya konur):
  python3 tools/yds-pdf.py
Gerekenler: pip install reportlab, DejaVu Sans yazı tipi (Türkçe harfler için; Ubuntu'da fonts-dejavu-core).
"""
import json, os, re, sys
from datetime import date
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle
from xml.sax.saxutils import escape

FONT_DIR = '/usr/share/fonts/truetype/dejavu'
pdfmetrics.registerFont(TTFont('DV', f'{FONT_DIR}/DejaVuSans.ttf'))
pdfmetrics.registerFont(TTFont('DVB', f'{FONT_DIR}/DejaVuSans-Bold.ttf'))
SITE = 'ingilizce-atolyesi.ysfdurak.com'
TUR = {'verb': 'fiil', 'noun': 'isim', 'adjective': 'sıfat', 'adverb': 'zarf', 'phrasal verb': 'öbek fiil',
       'phrase': 'kalıp', 'preposition': 'edat', 'conjunction': 'bağlaç', 'linker': 'bağlaç'}


def ydsw():
    s = open('veri/yds.js', encoding='utf-8').read()
    i = s.index('YDSW=[') + 5
    d, j = 0, i
    while j < len(s):
        c = s[j]
        if c == '"':
            j += 1
            while s[j] != '"':
                if s[j] == '\\':
                    j += 1
                j += 1
        elif c == '[':
            d += 1
        elif c == ']':
            d -= 1
            if d == 0:
                break
        j += 1
    veri = json.loads(s[i:j + 1])
    gorulen, sonuc = set(), []
    for w in veri:
        k = w['w'].lower()
        if k in gorulen:
            continue
        gorulen.add(k)
        sonuc.append(w)
    return sorted(sonuc, key=lambda w: w['w'].lower())


def uret(yol, baslik, aciklama, kelimeler):
    st = ParagraphStyle('h', fontName='DVB', fontSize=16, leading=20, textColor=colors.HexColor('#2b2140'))
    sa = ParagraphStyle('a', fontName='DV', fontSize=9, leading=12, textColor=colors.HexColor('#555555'))
    hc = ParagraphStyle('c', fontName='DV', fontSize=8, leading=10)
    hb = ParagraphStyle('b', fontName='DVB', fontSize=8.5, leading=10)
    hh = ParagraphStyle('t', fontName='DVB', fontSize=8, leading=10, textColor=colors.white)
    satirlar = [[Paragraph(x, hh) for x in ('Kelime', 'Tür', 'Düzey', 'Türkçe anlam', 'Eş anlamlılar')]]
    harf, harfSatir = None, []
    for w in kelimeler:
        h = w['w'][0].upper()
        if h != harf:
            harf = h
            harfSatir.append(len(satirlar))
            satirlar.append([Paragraph(h, hb), '', '', '', ''])
        satirlar.append([Paragraph(escape(w['w']), hb), Paragraph(TUR.get(w['p'], w['p']), hc), Paragraph(w.get('l', ''), hc),
                         Paragraph(escape(w['tr']), hc), Paragraph(escape(', '.join(w.get('syn') or [])), hc)])
    t = Table(satirlar, colWidths=[34 * mm, 17 * mm, 14 * mm, 60 * mm, 55 * mm], repeatRows=1)
    stil = [('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#c2410c')), ('VALIGN', (0, 0), (-1, -1), 'TOP'),
            ('LINEBELOW', (0, 1), (-1, -1), 0.25, colors.HexColor('#e5d6c8')),
            ('TOPPADDING', (0, 0), (-1, -1), 2.5), ('BOTTOMPADDING', (0, 0), (-1, -1), 2.5)]
    for r in harfSatir:
        stil += [('SPAN', (0, r), (-1, r)), ('BACKGROUND', (0, r), (-1, r), colors.HexColor('#fff0e2'))]
    t.setStyle(TableStyle(stil))

    def alt(c, d):
        c.saveState()
        c.setFont('DV', 7.5)
        c.setFillColor(colors.HexColor('#666666'))
        c.drawString(15 * mm, 9 * mm, f'{SITE} · Ücretsiz; kişisel ve okul kullanımı serbesttir. ÖSYM ya da YÖK ile bağı yoktur.')
        c.drawRightString(195 * mm, 9 * mm, f'Sayfa {d.page}')
        c.restoreState()

    doc = SimpleDocTemplate(yol, pagesize=A4, leftMargin=10 * mm, rightMargin=10 * mm, topMargin=12 * mm, bottomMargin=15 * mm,
                            title=baslik, author='İngilizce Öğrenme Atölyesi', subject='YDS ve YÖKDİL kelime listesi', lang='tr')
    doc.build([Paragraph(baslik, st), Spacer(1, 3 * mm),
               Paragraph(f'{aciklama} {len(kelimeler)} kelime. Örnek cümleler, dinleme ve aralıklı tekrar için: {SITE} · {date.today():%d.%m.%Y}', sa),
               Spacer(1, 4 * mm), t], onFirstPage=alt, onLaterPages=alt)
    print(yol, len(kelimeler), 'kelime', os.path.getsize(yol) // 1024, 'KB')


if __name__ == '__main__':
    os.makedirs('yds-kelimeleri/pdf', exist_ok=True)
    K = ydsw()
    uret('yds-kelimeleri/pdf/yds-kelime-listesi.pdf', 'YDS / YÖKDİL kelime listesi (A-Z)',
         'YDS, e-YDS ve YÖKDİL için kelime ve kalıplar: Türkçe anlam ve eş anlamlılar.', K)
    uret('yds-kelimeleri/pdf/yds-en-sik-kelimeler.pdf', 'YDS / YÖKDİL\'de en sık çıkan kelimeler',
         'Sınavlarda en sık karşılaşılan kelimeler: Türkçe anlam ve eş anlamlılar.', [w for w in K if w.get('fr') == 3])
