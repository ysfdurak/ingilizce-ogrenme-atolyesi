"""A1 çekirdek kelime setini üretir (Aralık 2026). Çalıştırma: pip install wordfreq && python3 tools/a1-cekirdek.py
Çekirdek = A1 ünitelerinin kelimeleri (u) + ünitede olmayan, İngilizcede çok sık geçen A1 kelimeleri (s, wordfreq Zipf >= ESIK).
Kalan A1 kelimeleri "ek ders" tema paketleridir. Sıklık yalnız sıralama içindir; listeye kelime eklemez.
Saf sıklık kullanılmaz: carrot, waiter, cloudy gibi gündelik somut kelimeler sıklıkta düşük ama A1'de gerekli; onlar üniteden ya da tema paketinden gelir.
--kontrol: cekirdek.js güncel mi (CI)."""
import re, json, subprocess, sys, os
KOK=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ESIK=5.5  # Zipf 5,5 ≈ milyon kelimede 300+ geçiş: and, because, between, change gibi işlev ve temel kelimeler
src=''.join(open(os.path.join(KOK,f),encoding='utf-8').read() for f in ('veri/kelime.js','app.js'))  # kelimeler + üniteler
rows=re.findall(r'\["([^"]+)","([a-z ]+)","[^"]*","[^"]*","[^"]*","[^"]*","(A1|A2|B1|B2|C1|C2)","([^"]*)"',src)
a1=[(w,p) for w,p,l,t in rows if l=='A1']
U=json.loads(re.search(r'const UNITS=(\[.*?\]);\n',src,re.S).group(1))
uk={k for u in U if u['l']=='A1' for k in u.get('wk',[])}
out={}
for w,p in a1:
    k=f'{w}|{p}'
    if k in uk: out[k]='u'
if '--kontrol' not in sys.argv:
    from wordfreq import zipf_frequency
    for w,p in a1:
        k=f'{w}|{p}'
        if k not in out and zipf_frequency(w,'en')>=ESIK: out[k]='s'
    js='/* Üretildi: tools/a1-cekirdek.py. A1 çekirdek seti: u = ünite kelimesi, s = çok sık kelime. Elle düzenleme. */\nvar A1CEK='+json.dumps(dict(sorted(out.items())),ensure_ascii=False,separators=(',',':'))+';\n'
    open(os.path.join(KOK,'cekirdek.js'),'w',encoding='utf-8').write(js)
    print(f"A1 kayıt {len(a1)} · çekirdek {len(out)} (ünite {sum(v=='u' for v in out.values())}, sık {sum(v=='s' for v in out.values())}) · ek {len(a1)-len(out)}")
else:
    cur=json.loads(re.search(r'var A1CEK=(\{.*\});',open(os.path.join(KOK,'cekirdek.js'),encoding='utf-8').read()).group(1))
    eksik=[k for k in out if cur.get(k)!='u']; fazla=[k for k,v in cur.items() if v=='u' and k not in out]
    bilinmeyen=[k for k in cur if k not in {f'{w}|{p}' for w,p in a1}]
    if eksik or fazla or bilinmeyen: sys.exit(f'cekirdek.js eski: ünite farkı {eksik[:5]} {fazla[:5]}, A1 olmayan {bilinmeyen[:5]} → python3 tools/a1-cekirdek.py')
    print(f'cekirdek.js güncel: {len(cur)} çekirdek kelime')
