"""Özgün içerik kaynaklarından veri dosyalarını üretir. Kullanım: python3 tools/icerik/uret.py is|alan"""
import json, os, sys
BURA = os.path.dirname(os.path.abspath(__file__)); KOK = os.path.dirname(os.path.dirname(BURA)); sys.path.insert(0, BURA)
from alan_ceviri import dengele


def is_():
    import is_icerik as I
    for m in I.ISM:
        L = dengele([{'o': q[1], 'a': q[2], 'w': q[3]} for q in m['q']]); m['q'] = [[q0[0], l['o'], l['a'], l['w']] for q0, l in zip(m['q'], L)]
    v = {'ISM': I.ISM, 'MLK': I.MLK, 'MLH': I.MLH, 'ROL': I.ROL}
    open(os.path.join(KOK, 'veri', 'is.js'), 'w', encoding='utf-8').write("/* İş İngilizcesi, Mülakat İngilizcesi ve rol oyunu senaryoları (Aralık 2026). Kaynak: tools/icerik/is_icerik.py (özgün). */\n(window.__V=window.__V||{}).is=" + json.dumps(v, ensure_ascii=False, separators=(',', ':')) + ";\n")
    print('veri/is.js yazıldı')


def alan():
    from alan_ceviri import soru_listesi as C
    from alan_okuma import soru_listesi as O
    yeni = dengele(C()) + O()
    p = os.path.join(KOK, 'exb.js'); s = open(p, encoding='utf-8').read()
    i = s.find('window.__EXB='); i = s.find('[', i)
    d = 0; q = None; e = False
    for j in range(i, len(s)):
        c = s[j]
        if q:
            if e: e = False
            elif c == '\\': e = True
            elif c == q: q = None
        elif c == '"': q = c
        elif c == '[': d += 1
        elif c == ']':
            d -= 1
            if d == 0: break
    E = json.loads(s[i:j + 1]); yer = {q['id']: k for k, q in enumerate(E)}
    for q in yeni:
        if q['id'] in yer: E[yer[q['id']]] = q
        else: E.append(q)
    open(p, 'w', encoding='utf-8').write(s[:i] + json.dumps(E, ensure_ascii=False, separators=(',', ':')) + s[j + 1:])
    print('exb.js güncellendi:', len(yeni), 'alan sorusu')


if __name__ == '__main__':
    {'is': is_, 'alan': alan}[sys.argv[1]]()
