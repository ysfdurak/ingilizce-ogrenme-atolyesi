"""Dinleme metinleri için doğal ses dosyaları (Aralık 2026, deneme) → ses/lsd/<kimlik>.ogg + ses/lsd.json (satır başlangıç/bitiş).

Ses: Piper TTS, "southern_english_female (low)" modeli. Eğitim verisi OpenSLR 83 (Google, İngiliz İngilizcesi, CC BY-SA 4.0);
üretilen ses de CC BY-SA 4.0 ile yayımlanır (ses/LISANS.md). Erkek konuşmacının satırları perdesi düşürülerek ayrılır
(aynı model; gerçek bir erkek sesi değildir). Diğer Piper seslerinin çoğu ticari olmayan ya da belirsiz lisanslı olduğu için seçilmedi.

Kullanım (oturum dışında bir kez):
  pip install piper-tts && model: github.com/rhasspy/piper/releases/download/v0.0.2/voice-en-gb-southern_english_female-low.tar.gz
  python3 tools/dogal-ses.py <model.onnx>            # bütün LSD metinleri
  python3 tools/dogal-ses.py --kontrol               # her LSD metninin ses dosyası ve satır sayısı tutuyor mu (CI)
"""
import json, os, re, subprocess, sys, tempfile, wave

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CIKIS = os.path.join(KOK, 'ses', 'lsd')


def lsd():
    s = open(os.path.join(KOK, 'veri', 'konusma.js'), encoding='utf-8').read()
    i = s.find('"LSD":'); i = s.find('[', i)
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
    return json.loads(s[i:j + 1])


def kontrol():
    L = lsd(); man = json.load(open(os.path.join(KOK, 'ses', 'lsd.json'), encoding='utf-8'))
    eks = [x['id'] for x in L if x['id'] not in man or len(man[x['id']]) != len(x['x']) or not os.path.exists(os.path.join(CIKIS, x['id'] + '.ogg'))]
    if eks: print('Doğal sesi eksik ya da satır sayısı tutmayan metin:', eks[:10], f'({len(eks)})'); sys.exit(1)
    print(f'Doğal ses güncel: {len(man)} metin.')


def main():
    if '--kontrol' in sys.argv: return kontrol()
    from piper import PiperVoice
    v = PiperVoice.load(sys.argv[1]); os.makedirs(CIKIS, exist_ok=True)
    man_yol = os.path.join(KOK, 'ses', 'lsd.json')
    man = json.load(open(man_yol, encoding='utf-8')) if os.path.exists(man_yol) else {}
    L = lsd(); SR = 16000; ARA = 0.35
    for n, it in enumerate(L):
        if it['id'] in man and os.path.exists(os.path.join(CIKIS, it['id'] + '.ogg')) and len(man[it['id']]) == len(it['x']): continue
        with tempfile.TemporaryDirectory() as td:
            parca = []; zaman = []; t = 0.0
            for k, (sp, en, tr) in enumerate(it['x']):
                w = os.path.join(td, f'{k}.wav')
                with wave.open(w, 'wb') as f: v.synthesize_wav(re.sub(r'\s+', ' ', en), f)
                erkek = (it.get('sp', {}).get(sp) or ['', 'f'])[1] == 'm'
                if erkek:
                    w2 = os.path.join(td, f'{k}m.wav')
                    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', w, '-af', f'asetrate={SR}*0.84,aresample={SR},atempo=1.19', w2], check=True); w = w2
                with wave.open(w) as f: sure = f.getnframes() / f.getframerate()
                zaman.append([round(t, 2), round(t + sure, 2)]); t += sure + ARA; parca.append(w)
            liste = os.path.join(td, 'l.txt')
            sessiz = os.path.join(td, 's.wav')
            subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'lavfi', '-i', f'anullsrc=r={SR}:cl=mono', '-t', str(ARA), sessiz], check=True)
            open(liste, 'w').write(''.join(f"file '{p}'\nfile '{sessiz}'\n" for p in parca))
            subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', liste, '-ar', str(SR), '-ac', '1', '-c:a', 'libopus', '-b:a', '12k', '-application', 'voip', os.path.join(CIKIS, it['id'] + '.ogg')], check=True)
            man[it['id']] = zaman
        if n % 20 == 0:
            print(n, '/', len(L), flush=True)
            json.dump(man, open(man_yol, 'w', encoding='utf-8'), separators=(',', ':'))
    json.dump(man, open(man_yol, 'w', encoding='utf-8'), separators=(',', ':'))
    print('bitti', len(man))


if __name__ == '__main__':
    main()
