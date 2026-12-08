// Kelime tekrarı: FSRS-6 zamanlayıcısı (ts-fsrs 5.4.2, MIT, vendor/ts-fsrs).
// Kayıt biçimi değişmedi, yalnız genişledi: S.sr[k] = {b, due, w, r, f:{s,d,st,n,l,lr}}
//   b  : eski Leitner kutusu (0-6). Artık kararlılıktan türetilir; "öğrenildi" (b>=4) ve taşıma sayımı bunu kullanır.
//   f  : FSRS kartı. s = kararlılık (gün), d = zorluk (1-10), st = durum, n = tekrar, l = unutma, lr = son tekrar (ms).
// f alanı olmayan eski kayıt ilk tekrarda kutusundan karta çevrilir (bkz. kart()).
(function (g) {
  'use strict';
  const GUN = 864e5;
  const ESKI_ARALIK = [0, 0.007, 1, 3, 7, 21, 60]; // eski kutu aralıkları, gün
  const onbellek = {};
  const F = () => g.FSRS;
  const hazir = () => !!(F() && F().fsrs);
  const sinirla = (x, a, b) => Math.min(b, Math.max(a, x));
  const hedef = rr => sinirla(+rr || 0.9, 0.8, 0.97);

  function zamanlayici(rr) {
    const k = hedef(rr).toFixed(2);
    return onbellek[k] || (onbellek[k] = F().fsrs(F().generatorParameters({
      request_retention: +k,
      enable_fuzz: true,          // aynı gün öğrenilen kelimeler aynı güne yığılmasın
      enable_short_term: false,   // oturum içi tekrarı uygulamanın kendi kuyruğu (RQ) yapıyor
      maximum_interval: 3650
    })));
  }

  // Kararlılıktan eski kutuya: arayüzdeki "öğrenildi" eşiği (b>=4) ≈ 7 gün kararlılık.
  function kutu(st) { return st < 0.05 ? 0 : st < 1 ? 1 : st < 3 ? 2 : st < 7 ? 3 : st < 21 ? 4 : st < 60 ? 5 : 6; }

  function kart(s, now) {
    const c = F().createEmptyCard(new Date(now));
    if (s.f) {
      Object.assign(c, { stability: s.f.s, difficulty: s.f.d, state: s.f.st, reps: s.f.n, lapses: s.f.l,
        due: new Date(s.due || now), last_review: s.f.lr ? new Date(s.f.lr) : undefined });
      return c;
    }
    const b = s.b || 0;
    if (b >= 2 && s.due) { // eski kutu geçmişini içe al
      const ivg = ESKI_ARALIK[b];
      const r = s.r || b, w = s.w || 0;
      Object.assign(c, { state: F().State.Review, stability: ivg, reps: r, lapses: w,
        difficulty: sinirla(4 + 6 * Math.min(1, w / Math.max(1, r)), 1, 10),
        due: new Date(s.due), last_review: new Date(s.due - ivg * GUN) });
    }
    return c;
  }

  // Not (Aralık 2026): öğrenci not seçmez; soru türü ve süreden türetilir (bkz. NOT_KURALI).
  //   yanlış → 1 Again · çoktan seçmeli doğru (tanıma) → 2 Hard · yazarak doğru → 3 Good · yazarak ve hızlı doğru → 4 Easy
  const HIZLI_MS = 5000; // yazarak cevapta "kolay" sayılan üst süre; 5 sn bir kelimeyi hatırlayıp yazmaya yeter, düşünerek bulmaya yetmez
  function not(ok, tip, ms) {
    if (!ok) return 1;
    if (tip === 'mc') return 2;
    return ms > 0 && ms < HIZLI_MS ? 4 : 3;
  }

  // ok: doğru mu; n: 1-4 not (verilmezse ok → 3, yanlış → 1). Kaydı yerinde günceller; FSRS yoksa false döner (çağıran eski kutu kuralına düşer).
  function puanla(s, ok, now, rr, n) {
    if (!hazir()) return false;
    const R = F().Rating, nn = ok ? (n >= 2 && n <= 4 ? n : 3) : 1;
    const r = zamanlayici(rr).next(kart(s, now), new Date(now), [0, R.Again, R.Hard, R.Good, R.Easy][nn]).card;
    s.f = { s: +r.stability.toFixed(4), d: +r.difficulty.toFixed(3), st: r.state, n: r.reps, l: r.lapses, lr: now };
    s.due = +r.due;
    s.b = kutu(r.stability);
    return true;
  }

  // Şu an hatırlama olasılığı (0-1); kart yoksa null.
  function hatirlama(s, now) {
    if (!hazir() || !s || !s.f || !s.f.lr) return null;
    return F().forgetting_curve(F().default_w, Math.max(0, (now - s.f.lr) / GUN), s.f.s);
  }

  g.SRF = { puanla, hatirlama, kutu, hazir, hedef, not, HIZLI_MS };
})(typeof globalThis !== 'undefined' ? globalThis : self);
