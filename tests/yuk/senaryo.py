"""Kullanıcı gibi deneyen ajan için senaryo (ysfdurak.com → sablonlar/kurum-paketi/yuk/ajan.py).
İngilizce Atölyesi statik bir PWA'dır: sunucu, giriş ve yazma isteği yoktur. Ajan her rolde ilk açılışı yapar,
ana sekmeleri menüden tıklayarak gezer, sonra derin ekranları (yazma, hikâye, dinleme, sınav) açar.
Gece koşusu: ysfdurak.com ortak-yuk-testi.yml → statik-ajan işi (yerel sunucu, canlı siteye ve ölçüme dokunmaz)."""

ROLLER = {"yeni": 3, "yds": 2}  # ağırlık: bağlantı personası en kalabalık rolü seçer
ROL_EKRAN = {"yeni": 390, "yds": 1280}


def basla(sayfa, adres, rol):
    sayfa.goto(adres + "?notour")
    sayfa.wait_for_selector("#onquick")
    sayfa.click("#onquick")
    sayfa.wait_for_function("typeof S==='object' && typeof go==='function'")
    if rol == "yds":
        # Gerçek kullanıcı gibi: Profil → Ayarlar → Hedefim → YDS / e-YDS / YÖKDİL
        sayfa.click('[data-m="stats"]')
        sayfa.click('[data-ptb="a"]')
        sayfa.wait_for_selector("#hdw")
        sayfa.select_option("#hdw", "yds")
        sayfa.click('[data-m="home"]')


def menu(ad):
    def f(s):
        s.click(f'nav [data-m="{ad}"], [data-m="{ad}"]')
        s.wait_for_function("document.querySelector('#main') && document.querySelector('#main').innerText.length>50")
    return f


def ekran(kod, bekle="#main"):
    """Derin ekran: kullanıcı Keşfet'ten kartla gelir; ajan doğrudan aynı işlevi çağırır (kart metni değişince kırılmasın)."""
    def f(s):
        s.wait_for_function("typeof icerikYukle==='function'")
        s.evaluate(f"async()=>{{await icerikYukle();{kod}}}")
        s.wait_for_function("document.querySelector('#main').innerText.length>50")
        s.wait_for_selector(bekle)
    return f


ORTAK = [
    ("bugun", menu("home")),
    ("uniteler", menu("uniteler")),
    ("tekrar", menu("tekrar")),
    ("kesfet", menu("dersler")),
    ("profil", menu("stats")),
    ("yazma", ekran("wrOpen((WRT.T.find(t=>t.l==='A1')||WRT.T[0]).id,'y')", "#wrta")),
    ("hikaye", ekran("CUR=STORIES.find(s=>s.id==='a1h01')||STORIES[0];go('story')")),
    ("dinleme", ekran("LX={m:'it',it:LSD.find(x=>x.id==='x-b1-01')||LSD[0]};go('dinlex')")),
    ("cumle-kur", ekran("['friend','age'].forEach(n=>{const w=words.find(x=>x.w===n&&x.p==='noun');S.sr[key(w)]={b:1,due:Date.now()+864e5,w:0,r:2}});URX=null;go('uretim')", "#urt")),
    ("sik-hata", ekran("erOpen('h19','o')")),
]
ADIMLAR = {
    "yeni": ORTAK,
    "yds": ORTAK + [("sinav", ekran("go('sinav')")), ("yds-test", ekran("go('ydstest')"))],
}
