"""Üretilen dosya elle düzeltilmesin: iş ve alan soruları kaynağından (tools/icerik) yeniden üretilince aynı çıkmalı.
Neden (23 Aralık 2026): 25 alan sorusunun şıkkı doğrudan exb.js'te düzeltilmişti; sıradaki üretim hepsini geri alacaktı."""
import pathlib, shutil, subprocess, sys, tempfile
KOK = pathlib.Path(__file__).resolve().parent.parent
with tempfile.TemporaryDirectory() as g:
    g = pathlib.Path(g)
    shutil.copytree(KOK / 'tools' / 'icerik', g / 'tools' / 'icerik', ignore=shutil.ignore_patterns('__pycache__'))
    (g / 'veri').mkdir()
    shutil.copy(KOK / 'exb.js', g / 'exb.js')
    fark = []
    for komut, dosya in (('is', 'veri/is.js'), ('alan', 'exb.js')):
        subprocess.run([sys.executable, 'tools/icerik/uret.py', komut], cwd=g, check=True, stdout=subprocess.DEVNULL)
        if (g / dosya).read_bytes() != (KOK / dosya).read_bytes():
            fark.append(f'{dosya} kaynağından farklı. Düzeltmeyi tools/icerik altına yaz, sonra: python3 tools/icerik/uret.py {komut}')
if fark: sys.exit('\n'.join(fark))
print('İş ve alan soruları kaynağından aynı üretiliyor.')
