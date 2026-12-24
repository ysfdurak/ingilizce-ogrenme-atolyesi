"""Sınav sorularının çözüm analizi (Aralık 2026): exb.js'teki her soru için adım adım çözümün verisini üretir → exb-ek.js.

Ne üretir (soru kimliğine göre):
  ip : ipuçları        [[kelime, tür, açıklama]]  (since → Present Perfect, although → zıtlık …)
  ta : taktik etiketleri ['zaman_uyumu', 'baglac', …]  (Sınav taktikleri bölümüyle eşleşir)
  se : şık notları     {şık: [not, …]}   yanlış şıkların doğru şıktan farkı (zaman, olumsuzluk, bağlaç yönü, niceleyici)
                       kelime sorularında her şıkkın Türkçe anlamı
  cp : cümle parçalama [{s: cümle, p: [[baş, son, etiket]], oz: [baş, son], yu: [baş, son]}]

Nasıl: İngilizce cümleler spaCy (en_core_web_sm) ile çözümlenir; kurallar bu betikte, Türkçe şıklar için düzenli ifadeler.
Çıktı bir kez üretilir ve depoya girer; uygulama yalnız JSON okur (tarayıcıda dil modeli yok).
Emin olunmayan durumda not yazılmaz: yanlış not, notsuzluktan kötüdür.

Kullanım:
  pip install spacy && python -m spacy download en_core_web_sm
  python3 tools/sinav-analiz.py            # exb-ek.js'i yeniden yazar
  python3 tools/sinav-analiz.py --kontrol  # spaCy gerekmez: exb-ek.js exb.js ile aynı soru kümesini mi kapsıyor (CI)
"""
import hashlib, json, os, re, sys

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def bitis(s, i):
    d = 0; q = None; e = False
    for j in range(i, len(s)):
        c = s[j]
        if q:
            if e: e = False
            elif c == '\\': e = True
            elif c == q: q = None
        elif c in '"\'': q = c
        elif c == '[': d += 1
        elif c == ']':
            d -= 1
            if d == 0: return j


def exb():
    s = open(os.path.join(KOK, 'exb.js'), encoding='utf-8').read()
    i = s.find('window.__EXB='); i = s.find('[', i)
    return json.loads(s[i:bitis(s, i) + 1]), hashlib.sha256(s.encode()).hexdigest()[:12]


# ---------------------------------------------------------------- ipuçları
ZAMAN_IP = [
    (r'\bsince\b(?! then)', 'since', 'Present Perfect: geçmişte başlayıp şimdiye uzanan süre'),
    (r'\bfor (the past|the last|over|nearly|almost|more than)?\s*(\w+ )?(years|decades|months|weeks|days|centuries)\b', 'for + süre', 'Perfect zaman: süre bildirir'),
    (r'\bby the time\b', 'by the time', 'Ana cümlede Perfect (geçmişse Past Perfect, gelecekse Future Perfect)'),
    (r'\b(so far|up to now|until now|to date|thus far|recently|lately|over the past)\b', None, 'Present Perfect'),
    (r'\b(ago|last (year|month|week|century|decade)|yesterday|in (1[5-9]|20)\d\d)\b', None, 'Simple Past: geçmişte bitmiş zaman'),
    (r'\b(already|yet)\b', None, 'Perfect zamanlarla sık kullanılır'),
    (r'\b(next (year|month|week)|tomorrow|by (20\d\d|the end of))\b', None, 'Gelecek zaman (by + gelecek → Future Perfect)'),
    (r'\bwhile\b', 'while', 'Süreç: Continuous zaman (ya da zıtlık anlamı)'),
    (r'\bit is (high )?time\b', None, 'It is time + Simple Past'),
    (r'\b(wish|if only)\b', None, 'Dilek: şimdi için Past, geçmiş için Past Perfect'),
]
BAGLAC = {
    'zıtlık': ['although', 'even though', 'though', 'despite', 'in spite of', 'whereas', 'however', 'nevertheless', 'nonetheless', 'yet', 'but', 'on the other hand', 'even so', 'notwithstanding', 'conversely', 'while', 'unlike'],
    'neden': ['because', 'because of', 'due to', 'owing to', 'since', 'as', 'on account of', 'thanks to', 'given that', 'in that'],
    'sonuç': ['therefore', 'thus', 'consequently', 'as a result', 'hence', 'so', 'accordingly', 'for this reason', 'so that'],
    'koşul': ['if', 'unless', 'provided that', 'providing that', 'as long as', 'in case', 'only if', 'even if', 'otherwise', 'supposing'],
    'amaç': ['in order to', 'so as to', 'in order that', 'so that'],
    'ekleme': ['moreover', 'furthermore', 'in addition', 'besides', 'also', 'what is more', 'as well as', 'not only', 'additionally'],
    'benzerlik': ['similarly', 'likewise', 'in the same way', 'just as', 'like'],
    'örnek': ['for example', 'for instance', 'such as', 'namely'],
    'açıklama': ['in other words', 'that is', 'indeed', 'in fact', 'actually'],
    'zaman': ['when', 'after', 'before', 'until', 'once', 'as soon as', 'whenever', 'by the time'],
}
BAG_TERS = {}
for tur, ks in BAGLAC.items():
    for k in ks: BAG_TERS.setdefault(k, []).append(tur)
NICEL = ['all', 'every', 'most', 'many', 'some', 'several', 'a few', 'few', 'a little', 'little', 'none', 'no', 'neither', 'both', 'either', 'hardly any', 'only']
GONDERIM = re.compile(r'^(This|These|Such|That|Those|It|They|He|She|However|Therefore|Moreover|In addition|As a result|For example|Instead)\b')
DEVRIK = re.compile(r'^(Had|Were|Should)\s+(?!not\b)\w+')


def baglac_bul(metin):
    m = metin.lower().strip(' ,.')
    for k in sorted(BAG_TERS, key=len, reverse=True):
        if re.match(r'^' + re.escape(k) + r'\b', m): return k, BAG_TERS[k]
    return None, None


# ---------------------------------------------------------------- zaman adı (spaCy)
def zaman_adi(fiil):
    aux = [c for c in fiil.children if c.dep_ in ('aux', 'auxpass')]
    a = [c.lower_ for c in aux]
    edil = any(c.dep_ == 'auxpass' for c in aux)
    tag = fiil.tag_
    modal = [x for x in a if x in ('will', 'would', 'can', 'could', 'may', 'might', 'must', 'should', 'shall', 'ought')]
    ad = None
    if modal:
        md = modal[0]
        if 'have' in a and tag == 'VBN' and not ('been' in a and tag == 'VBG'):
            ad = {'will': 'Future Perfect', 'would': 'would have + V3 (geçmişte gerçekleşmemiş)'}.get(md, md + ' have + V3 (geçmişe dair tahmin)')
        elif tag == 'VBG': ad = 'Future Continuous' if md == 'will' else md + ' be + Ving'
        else: ad = 'Future (will)' if md == 'will' else md + ' + V1'
    elif tag == 'VBG':
        if 'been' in a and ('have' in a or 'has' in a): ad = 'Present Perfect Continuous'
        elif 'been' in a and 'had' in a: ad = 'Past Perfect Continuous'
        elif any(x in a for x in ('was', 'were')): ad = 'Past Continuous'
        elif any(x in a for x in ('is', 'are', 'am', "'s", "'re")): ad = 'Present Continuous'
    elif tag == 'VBN':
        if any(x in a for x in ('have', 'has', "'ve")): ad = 'Present Perfect'
        elif 'had' in a: ad = 'Past Perfect'
        elif edil and any(x in a for x in ('was', 'were')): ad = 'Simple Past'
        elif edil and any(x in a for x in ('is', 'are', 'am')): ad = 'Simple Present'
    elif tag == 'VBD': ad = 'Simple Past'
    elif tag in ('VBZ', 'VBP'): ad = 'Simple Present'
    if ad and edil: ad += ' (edilgen)'
    if any(c.dep_ == 'neg' for c in fiil.children) and ad: ad += ', olumsuz'
    return ad


# ---------------------------------------------------------------- cümle parçalama
ETIKET = {'advcl': 'Zarf cümlesi', 'relcl': 'Sıfat cümlesi', 'ccomp': 'İsim cümlesi', 'csubj': 'Özne cümlesi', 'acl': 'Sıfat-fiil öbeği', 'xcomp': None, 'conj': 'Bağlı cümle'}


def parcala(nlp, cumle):
    out = []
    for bolum in re.split(r'(?<=;)\s+', cumle):
        out += _parcala(nlp, bolum)
    return out


def _parcala(nlp, cumle):
    d = nlp(cumle)
    out = []
    for sent in d.sents:
        kok = sent.root
        p = []
        for t in sent:
            if t.dep_ in ('advcl', 'relcl', 'ccomp', 'csubj', 'acl', 'conj') and t.pos_ in ('VERB', 'AUX') and t.dep_ in ETIKET and ETIKET[t.dep_]:
                if t.dep_ == 'conj' and t.head != kok: continue
                alt = list(t.subtree)
                bas, son = alt[0].idx, alt[-1].idx + len(alt[-1].text)
                if son - bas < 8: continue
                et = ETIKET[t.dep_]
                isaret = [c for c in t.children if c.dep_ == 'mark'] or [c for c in t.children if c.dep_ in ('nsubj', 'nsubjpass') and c.tag_ in ('WDT', 'WP', 'WP$')]
                sonuc = isaret and isaret[0].lower_ == 'that' and any(c.lower_ in ('so', 'such') for c in t.head.subtree if c.i < isaret[0].i)
                if not isaret and alt[0].lower_ == 'to' and t.tag_ == 'VB':
                    et = 'Mastar öbeği (to …)'
                elif not isaret and t.tag_ in ('VBG', 'VBN') and t.dep_ in ('advcl', 'acl'):
                    et = 'Sıfat-fiil öbeği' if t.dep_ == 'acl' else 'Zarf-fiil öbeği (-ing / -ed)'
                if isaret and isaret[0].lower_ == 'for':
                    et = 'Mastar öbeği (for … to)'; isaret = []
                elif sonuc:
                    et = 'Sonuç cümlesi (so/such … that)'; isaret = []
                if isaret:
                    k = isaret[0].lower_
                    tam, tt = baglac_bul(sent.text[isaret[0].idx - sent.start_char:])
                    if tam and tam.startswith(k): k = tam
                    tur = BAG_TERS.get(k)
                    et += f' ({k}' + (f': {"/".join(tur)}' if tur and t.dep_ == 'advcl' else '') + ')'
                if t.dep_ == 'conj': et = 'Bağlı ana cümle'
                p.append([bas - sent.start_char, son - sent.start_char, et])
        if DEVRIK.match(sent.text):
            # devrik koşul: virgüle kadar koşul cümlesi
            v = sent.text.find(',')
            if v > 0: p.append([0, v, 'Koşul cümlesi (devrik: if düşmüş)'])
        oz = [c for c in kok.children if c.dep_ in ('nsubj', 'nsubjpass', 'expl', 'csubj')]
        ozs = None
        if oz:
            st = list(oz[0].subtree); ozs = [st[0].idx - sent.start_char, st[-1].idx + len(st[-1].text) - sent.start_char]
        aux = [c for c in kok.children if c.dep_ in ('aux', 'auxpass', 'neg')]
        yb = min([kok.idx] + [c.idx for c in aux]) - sent.start_char
        ys = kok.idx + len(kok.text) - sent.start_char
        p.sort(key=lambda x: (x[0], -x[1]))
        out.append({'s': sent.text, 'p': p, 'oz': ozs, 'yu': [yb, ys], 'z': zaman_adi(kok) if kok.pos_ in ('VERB', 'AUX') else None})
    return out


# ---------------------------------------------------------------- İngilizce şık karşılaştırma
def ana_fiil(nlp, metin):
    d = nlp(metin)
    s = list(d.sents)[0]
    return s.root, d


def ozellik_en(nlp, metin):
    kok, d = ana_fiil(nlp, metin)
    low = ' ' + metin.lower() + ' '
    neg = any(t.dep_ == 'neg' for t in d) or bool(re.search(r"\b(no|never|none|nobody|nothing|neither|nor|hardly|barely|scarcely|seldom|rarely|fail(ed|s)? to|lack(s|ed)?|without)\b", low))
    nic = [n for n in NICEL if re.search(r'\b' + re.escape(n) + r'\b', low)]
    if 'no' in nic and not re.search(r'\bno (?!longer|matter|one|doubt|sooner)\w+', low): nic.remove('no')
    if 'only' in nic and re.search(r'\bnot only\b', low): nic.remove('only')
    if 'a few' in nic and 'few' in nic: nic.remove('few')
    if 'a little' in nic and 'little' in nic: nic.remove('little')
    if 'many' in nic and re.search(r'\bmany of\b|\bmany \w+s\b', low) is None: nic.remove('many')
    bag = None
    for k in sorted(BAG_TERS, key=len, reverse=True):
        if re.search(r'\b' + re.escape(k) + r'\b', low) and k not in ('as', 'so', 'yet', 'but', 'while', 'since', 'like', 'that is', 'also', 'actually'):
            bag = k; break
    mod = [m for m in ('must', 'may', 'might', 'can', 'could', 'should', 'would', 'will') if re.search(r'\b' + m + r'\b', low)]
    karsi = re.search(r'\b(more|less|fewer|better|worse|\w+er than|most|least)\b', low)
    return {'lem': kok.lemma_, 'z': zaman_adi(kok) if kok.pos_ in ('VERB', 'AUX') else None, 'neg': neg, 'nic': nic, 'bag': bag, 'mod': mod[:1], 'kar': bool(karsi)}


def fark_en(a, b):
    """a: yanlış şık, b: doğru şık özellikleri → Türkçe farklar."""
    f = []
    if a['neg'] != b['neg']: f.append('olumsuzluk ters: ' + ('olumsuz anlam eklenmiş' if a['neg'] else 'olumsuz anlam kaybolmuş'))
    if a['bag'] != b['bag'] and a['bag'] and b['bag']:
        ta, tb = BAG_TERS.get(a['bag'], ['?']), BAG_TERS.get(b['bag'], ['?'])
        if not set(ta) & set(tb): f.append(f'bağlaç ilişkisi farklı: {a["bag"]} ({"/".join(ta)}), doğru ilişki {"/".join(tb)}')
    if a['nic'] != b['nic'] and (a['nic'] or b['nic']):
        f.append('niceleyici değişmiş: ' + (', '.join(a['nic']) or '—') + ' ↔ ' + (', '.join(b['nic']) or '—'))
    if a['mod'] != b['mod'] and (a['mod'] or b['mod']):
        f.append('kesinlik değişmiş: ' + (a['mod'][0] if a['mod'] else 'kipsiz') + ' ↔ ' + (b['mod'][0] if b['mod'] else 'kipsiz'))
    return f


# ---------------------------------------------------------------- Türkçe şık karşılaştırma (ent)
TR = {
    'zıtlık': r'(rağmen|karşın|\w+s[ae] (da|de)\b|\bama\b|fakat|oysa|yine de|buna karşılık)',
    'neden': r'(için\b|nedeniyle|yüzünden|dolayı|sayesinde|\w+d[ıiuü]ğ[ıiuü]ndan|\w+t[ıiuü]ğ[ıiuü]ndan|çünkü)',
    'koşul': r'(\w+s[ae]\b|\w+s[ae]ydı|şartıyla|takdirde|sürece)',
    'sonuç': r'(bu nedenle|bu yüzden|dolayısıyla|sonuç olarak|böylece)',
}
TR_NIC = ['bütün', 'tüm', 'hepsi', 'her', 'çoğu', 'birçok', 'pek çok', 'bazı', 'birkaç', 'az', 'hiçbir', 'yalnızca', 'sadece']
TR_OLUMSUZ = r'\b(değil|yok|hiç|asla|hiçbir|olmadan)\b|\w+(m[ae]z|m[ae]d[ıi]|m[ae]m[ıi]ş|m[ae]y[ae]c[ae]k|m[ae]kt[ae]d[ıi]r|m[ae]y[ıi]p)\b'


def ozellik_tr(m):
    low = ' ' + m.lower() + ' '
    rel = sorted(k for k, r in TR.items() if re.search(r, low))
    nic = [n for n in TR_NIC if re.search(r'\b' + n + r'\b', low)]
    neg = len(re.findall(TR_OLUMSUZ, low))
    return {'rel': rel, 'nic': nic, 'neg': neg}


def fark_tr(a, b):
    f = []
    if set(a['rel']) != set(b['rel']):
        ek = set(a['rel']) - set(b['rel']); eks = set(b['rel']) - set(a['rel'])
        if ek: f.append('fazladan ilişki: ' + ', '.join(sorted(ek)))
        if eks: f.append('eksik ilişki: ' + ', '.join(sorted(eks)))
    if a['nic'] != b['nic']: f.append('niceleyici farklı: ' + (', '.join(a['nic']) or '—') + ' ↔ ' + (', '.join(b['nic']) or '—'))
    if a['neg'] != b['neg']: f.append('olumsuzluk sayısı farklı (anlam tersine dönebilir)')
    return f


# ---------------------------------------------------------------- tek soru
def stem_ipuclari(metin):
    ip = []; ta = set()
    for r, k, a in ZAMAN_IP:
        m = re.search(r, metin, re.I)
        if m: ip.append([m.group(0), 'zaman', a]); ta.add('zaman_ipucu')
    for k in sorted(BAG_TERS, key=len, reverse=True):
        if k in ('as', 'so', 'yet', 'but', 'that is', 'also', 'like', 'actually', 'while', 'since', 'when', 'after', 'before'): continue
        m = re.search(r'\b' + re.escape(k) + r'\b', metin, re.I)
        if m and not any(m.group(0).lower() in x[0].lower() for x in ip):
            ip.append([m.group(0), 'bağlaç', 'ilişki: ' + '/'.join(BAG_TERS[k])]); ta.add('baglac')
    if DEVRIK.match(metin.strip()): ip.append([metin.strip().split()[0], 'koşul', 'devrik koşul: If düşmüş, yardımcı fiil başa gelmiş']); ta.add('devrik_kosul')
    return ip[:5], ta


def analiz(nlp, Q, S):
    t = Q['t']; o = Q.get('o') or []; a = Q.get('a'); out = {}
    stem = re.sub(r'^Aşağıdaki[^\n]*\n+', '', Q.get('q', '')).strip()
    ip, ta = stem_ipuclari(stem.replace('----', ' '))
    se = {}
    if t == 'kel':
        ta.add('esdizim')
        for i, x in enumerate(o):
            tr = S.get(x.lower().strip())
            if tr: se[i] = [x + ': ' + tr.split(',')[0].strip() + (', ' + tr.split(',')[1].strip() if ',' in tr else '')]
    elif t in ('dil', 'tam', 'cloze') and '----' in Q.get('q', ''):
        ozz = {}
        for i, x in enumerate(o):
            parca = [p.strip() for p in x.split(' / ')] if ' / ' in x else [x]
            cumle = Q['q']
            for p in parca: cumle = cumle.replace('----', p, 1)
            try:
                d = nlp(cumle)
            except Exception:
                continue
            zl = []
            bas = Q['q'].find('----')
            for tk in d:
                if tk.pos_ in ('VERB', 'AUX') and tk.dep_ in ('ROOT', 'advcl', 'ccomp', 'relcl', 'conj') and tk.idx >= bas and tk.idx <= bas + len(parca[0]) + 2:
                    z = zaman_adi(tk)
                    if z: zl.append(z)
            b, tur = baglac_bul(parca[0])
            ozz[i] = {'z': zl[:1], 'b': (b, tur), 'f': ozellik_en(nlp, x) if t == 'tam' else None}
        kok_zaman = None
        if t == 'tam':
            try:
                kd = nlp(Q['q'].replace('----', '').strip(' ,.'))
                fz = [tk for tk in kd if tk.pos_ in ('VERB', 'AUX') and tk.dep_ in ('ROOT', 'advcl')]
                kok_zaman = zaman_adi(fz[0]) if fz else None
            except Exception: pass
        if a is not None and a in ozz:
            dz = ozz[a]
            ztum = [v['z'][0] for v in ozz.values() if v['z']]
            if len(set(ztum)) >= 3:
                kip = sum(1 for z in ztum if re.match(r'^(can|could|may|might|must|should|would|ought|need)', z) or z.startswith('Future (will)'))
                ta.add('kip' if kip >= 3 else 'zaman_uyumu')
            elif t == 'dil' and sum(1 for x in o if re.match(r"^(must|mustn't|should|can|could|may|might|needn't|have to|had to|need to|would|ought to)\b", x.split(' / ')[0].strip())) >= 3: ta.add('kip')
            btum = [v['b'][0] for v in ozz.values() if v['b'][0]]
            if len(btum) >= 3: ta.add('baglac')
            if ' / ' in o[0]: ta.add('iki_bosluk')
            for i, v in ozz.items():
                if i == a: continue
                n = []
                if v['z'] and dz['z'] and v['z'] != dz['z']: n.append(f'zaman: {v["z"][0]} (doğrusu {dz["z"][0]})')
                if v['b'][0] and dz['b'][0] and not set(v['b'][1]) & set(dz['b'][1]): n.append(f'bağlaç: {v["b"][0]} → {"/".join(v["b"][1])} ilişkisi; burada {"/".join(dz["b"][1])} gerekir')
                if t == 'tam' and v['f']:
                    kok_rel = [x[2].replace('ilişki: ', '') for x in ip if x[1] == 'bağlaç']
                    if v['f']['bag'] and kok_rel:
                        sr = BAG_TERS.get(v['f']['bag'], [])
                        kr = kok_rel[0].split('/')
                        if sr and not set(sr) & set(kr) and ('zıtlık' in kr) != ('zıtlık' in sr):
                            n.append(f'kökte {kok_rel[0]} ilişkisi varken şıktaki "{v["f"]["bag"]}" {"/".join(sr)} bildiriyor')
                    kz = kok_zaman
                    sz = v['z'][0] if v['z'] else (v['f']['z'] or '')
                    if kz and sz and (('Past' in kz and ('Future' in sz or sz.startswith('will'))) or (('Present' in kz or 'Future' in kz) and 'Past Perfect' in sz)):
                        n.append(f'zaman uyumu bozuk: kök {kz}, şık {sz}')
                    n = [x for x in n if not x.startswith('zaman: ')]
                if n: se[i] = n[:3]
            if t == 'dil' and all(re.match(r'^(in|on|at|of|for|with|by|from|to|into|about|over|under|between|among|through|during|despite|towards?)$', x.split(' / ')[0].strip()) for x in o): ta.add('edat')
    elif t == 'par' and a is not None:
        for i, x in enumerate(o):
            k, tur = baglac_bul(x)
            g = re.match(r'^(This|These|Such|That|Those|It|They)\b', x)
            n = []
            if k: n.append(f'"{x.split()[0].strip(",")}" ile başlıyor: önceki cümleyle {"/".join(tur)} ilişkisi kurmalı')
            elif g: n.append(f'"{g.group(1)}" ile başlıyor: önceki cümlede bunun gösterdiği şey olmalı')
            if n and i != a: se[i] = n
        ta.add('gonderim'); ta.add('paragraf_akis')
    elif t == 'diy':
        ta.add('sonraki_satir')
    elif t in ('yak', 'tre') and a is not None and all(re.search('[a-z]', x) for x in o):
        try:
            fz = [ozellik_en(nlp, x) for x in o]
        except Exception:
            fz = []
        if fz:
            for i, v in enumerate(fz):
                if i == a: continue
                n = fark_en(v, fz[a])
                if v['z'] and fz[a]['z'] and v['z'] != fz[a]['z'] and v['lem'] == fz[a]['lem']: n.insert(0, f'zaman: {v["z"]} (doğrusu {fz[a]["z"]})')
                if n: se[i] = n[:3]
        if t == 'tre':
            src = stem
            tr = ozellik_tr(src)
            if tr['rel']: ip.append(['Türkçe cümle', 'ilişki', ', '.join(tr['rel']) + ' ilişkisi İngilizcede de korunmalı']); ta.add('ozne_yuklem')
            ta.add('cevirmede_anlam')
        if t == 'yak': ta.add('yakin_anlam')
    elif t == 'ent' and a is not None:
        fz = [ozellik_tr(x) for x in o]
        for i, v in enumerate(fz):
            if i == a: continue
            n = fark_tr(v, fz[a])
            if n: se[i] = n[:3]
        ta.add('ozne_yuklem'); ta.add('cevirmede_anlam')
    if t == 'ala': ta.add('konu_sapmasi')
    if t == 'oku': ta.add('ana_fikir')
    if re.search(r'\b(all|most|some|few|none|only|every)\b', ' '.join(o), re.I) and t in ('yak', 'oku', 'ent', 'tre'): ta.add('niceleyici')
    out['ip'] = ip
    out['ta'] = sorted(ta)
    if se: out['se'] = {str(k): v for k, v in se.items()}
    # cümle parçalama: İngilizce soru kökü / kaynak cümle
    kaynak = None
    if t in ('dil', 'kel', 'tam') and a is not None and '----' in Q.get('q', ''):
        kaynak = Q['q']
        for p in ([x.strip() for x in o[a].split(' / ')] if ' / ' in o[a] else [o[a]]): kaynak = kaynak.replace('----', p, 1)
    elif t in ('yak', 'ent'):
        kaynak = stem.split('\n')[-1].strip()
    elif t == 'tre' and a is not None:
        kaynak = o[a]
    if kaynak and re.search('[a-z]{3}', kaynak) and len(kaynak) < 600:
        out['cp'] = parcala(nlp, kaynak)
    return out


def grup_parcala(nlp, G):
    """cloze/oku/par/ala metinleri: her cümle parçalanır (uzun cümleler işaretlenir)."""
    x = G.get('x') or ''
    x = re.sub(r'\(\d+\)----', '----', x)
    x = re.sub(r'\((I|II|III|IV|V)\)\s*', '', x)
    return [c for c in parcala(nlp, x) if len(c['s']) > 90]


def main():
    E, imza = exb()
    yol = os.path.join(KOK, 'exb-ek.js')
    if '--kontrol' in sys.argv:
        s = open(yol, encoding='utf-8').read()
        m = re.search(r'"imza":"(\w+)"', s)
        if not m or m.group(1) != imza:
            print('exb-ek.js exb.js ile eş değil: python3 tools/sinav-analiz.py ile yeniden üret.'); sys.exit(1)
        print(f'exb-ek.js güncel ({imza}).'); return
    import spacy
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    nlp = spacy.load('en_core_web_sm')
    S = sozluk()
    A = {}
    for i, Q in enumerate(E):
        if Q.get('qs'):
            g = {'cp': grup_parcala(nlp, Q), 'ta': {'cloze': ['baglac', 'zaman_uyumu'], 'oku': ['ana_fikir', 'niceleyici'], 'par': ['gonderim', 'paragraf_akis'], 'ala': ['konu_sapmasi']}.get(Q['t'], [])}
            A[Q['id']] = g
            for k, alt in enumerate(Q['qs']):
                aq = dict(alt); aq['t'] = Q['t'] if Q['t'] != 'cloze' else 'cloze'
                if Q['t'] == 'cloze' and '----' not in aq.get('q', ''):
                    # cloze sorusunun boşluğu metindedir: metindeki (n)---- cümlesini al
                    m = re.search(r'([^.!?]*\(' + str(k + 1) + r'\)----[^.!?]*[.!?])', Q['x'])
                    if m: aq['q'] = re.sub(r'\(\d+\)----', '----', m.group(1)).strip()
                A[Q['id'] + '#' + str(k)] = analiz(nlp, aq, S)
        else:
            A[Q['id']] = analiz(nlp, Q, S)
        if i % 100 == 0: print(i, '/', len(E), flush=True)
    veri = json.dumps({'imza': imza, 'a': A}, ensure_ascii=False, separators=(',', ':'))
    open(yol, 'w', encoding='utf-8').write('/* Sınav çözüm analizi: tools/sinav-analiz.py üretir (spaCy). Elle düzenleme; exb.js değişince yeniden üret. */\nwindow.__EXA=' + veri + ';\n')
    say = sum(1 for v in A.values() if v.get('se'))
    print(f'Yazıldı: {yol} ({len(veri)//1024} KB), {len(A)} kayıt, {say} kayıtta şık notu.')


def sozluk():
    s = open(os.path.join(KOK, 'veri/kelime.js'), encoding='utf-8').read(); D = {}
    for ad in ('BASE', 'PACK'):
        i = s.find(ad + '=['); i = s.find('[', i)
        try:
            for a in json.loads(s[i:bitis(s, i) + 1]): D.setdefault(a[0].lower(), a[3])
        except Exception: pass
    y = open(os.path.join(KOK, 'veri/yds.js'), encoding='utf-8').read(); i = y.find('[')
    for o in json.loads(y[i:bitis(y, i) + 1]): D.setdefault(o['w'].lower(), o['tr'])
    return D


if __name__ == '__main__':
    main()
