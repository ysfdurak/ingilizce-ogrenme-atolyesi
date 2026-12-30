"""Kurum paketi testi (Aralık 2026). Çalıştırma: python3 tests/kurum_paketi_test.py
Paket: uygulama dosyaları var, testler/araçlar/belgeler yok. Örnek sunucu ayarları canlıdaki _headers ile aynı CSP'yi
taşır (ölçüm adresi hariç). Ölçüm kodu yalnız resmî adreste çalışır, kopyalar dışarıya istek atmaz."""
import os, re, subprocess, sys, tempfile, zipfile
REPO=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sonuc=[]
def ok(ad,kosul,ek=''): sonuc.append(bool(kosul)); print(('✓' if kosul else '✗'),ad,'' if kosul else ek)
z=os.path.join(tempfile.mkdtemp(),'paket.zip')
r=subprocess.run(['bash',os.path.join(REPO,'kurulum/paketle.sh'),z],capture_output=True,text=True)
ok('paketle.sh çalışır',r.returncode==0,r.stderr)
ad=set(zipfile.ZipFile(z).namelist()) if os.path.exists(z) else set()
gerek=['index.html','sw.js','app.js','veri/kelime.js','manifest.webmanifest','veri/beceri.js','vendor/ts-fsrs/ts-fsrs.umd.js','kurulum/nginx.conf','kurulum/web.config','LICENSE.md']
ok('uygulama dosyaları pakette',all(g in ad for g in gerek),[g for g in gerek if g not in ad])
ok('testler, araçlar, belgeler, .git pakette yok',not any(re.match(r'^(tests|tools|docs|\.git|\.github)/',n) for n in ad))
sw=open(os.path.join(REPO,'sw.js'),encoding='utf-8').read()
core=re.search(r"CORE=\[(.*?)\]",sw).group(1)
eksik=[c for c in re.findall(r"'([^']+)'",core) if c!='./' and c.split('?')[0] not in ad]  # adresteki ?v= parmak izi dosya adı değildir
ok('service worker çekirdek dosyalarının hepsi pakette',not eksik,eksik)
h=open(os.path.join(REPO,'_headers'),encoding='utf-8').read()
csp=re.search(r'Content-Security-Policy: (.*)',h).group(1).replace(' https://olcum.ysfdurak.com','')
for f in ['kurulum/nginx.conf','kurulum/web.config']:
    ok(f+': CSP canlıyla aynı (ölçüm hariç)',csp in open(os.path.join(REPO,f),encoding='utf-8').read())
o=open(os.path.join(REPO,'olcum.js'),encoding='utf-8').read()
ok('ölçüm yalnız resmî adreste',"ACIK=location.hostname==='ingilizce-atolyesi.ysfdurak.com'" in o and 'if(!ACIK)return;' in o)
# Etiket seçimi (28 Aralık 2026: aynı koddan ikinci paket çıktı, aynı gün ikinci koşu ana dalı kırmızı bıraktı)
t=tempfile.mkdtemp()
def g(*a): return subprocess.run(['git','-c','user.name=t','-c','user.email=t@t',*a],cwd=t,capture_output=True,text=True,check=True).stdout.strip()
def etiket(c,gun='2026-12-28'):
    r=subprocess.run(['bash',os.path.join(REPO,'.github/betik/paket-etiketi.sh'),c,gun],cwd=t,capture_output=True,text=True)
    return r.stdout.strip() if r.returncode==0 else 'HATA'
g('init','-q'); g('remote','add','origin',t); g('commit','-q','--allow-empty','-m','1'); c1=g('rev-parse','HEAD')
ok('ilk paket günün etiketini alır',etiket(c1)=='kurum-2026-12-28',etiket(c1))
g('tag','kurum-2026-12-28'); ok('aynı commit ikinci kez paketlenmez',etiket(c1,'2026-12-29')=='',etiket(c1,'2026-12-29'))
g('commit','-q','--allow-empty','-m','2'); c2=g('rev-parse','HEAD')
ok('aynı gün yeni commit -2 alır',etiket(c2)=='kurum-2026-12-28-2',etiket(c2))
g('tag','-a','-m','x','kurum-2026-12-28-2'); ok('açıklamalı etiket de tanınır',etiket(c2)=='',etiket(c2))
g('remote','set-url','origin',t+'/yok'); ok('uzak depo okunamazsa paket çıkmaz',etiket(c2)=='HATA',etiket(c2))
print(f'{sum(sonuc)}/{len(sonuc)}'); sys.exit(0 if all(sonuc) else 1)
