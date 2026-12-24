import fs from 'node:fs';
// Görev MONSTER-BOSS-DENGE: SRD 5.2.1 boss çizgisi (kullanıcının hedef eğrisi). Ara CR'ler doğrusal ara değer; sonuç tamsayıya
// yuvarlanır (yarım yukarı). CR 5 tablonun altında: CR 6–8 eğimiyle uzatılır (yalnız Sigma Yavru). Boss evresi (`boss: true`)
// tur hasarını × 1,15 alır; nefes ve diğer değerler aynı.
// Tur hasarı = çoklu saldırının bütün vuruşları isabet ederse ortalama (ekler dahil). Nefes = ortalama başarısız kurtarma hasarı.
export const EGRI = [
  // cr, ac, hp, atk, dc, tur, nefes
  [6, 17, 120, 7, 15, 40, 40], [8, 17, 140, 8, 15, 48, 46], [10, 18, 178, 10, 17, 52, 52], [13, 18, 190, 11, 18, 58, 54],
  [15, 19, 210, 12, 19, 62, 57], [17, 19, 250, 14, 21, 66, 62], [20, 20, 335, 14, 21, 75, 66], [22, 21, 420, 15, 22, 82, 78],
  [24, 22, 525, 17, 24, 88, 86], [26, 23, 585, 18, 25, 99, 92], [28, 24, 640, 18, 26, 110, 99], [30, 25, 697, 19, 27, 120, 105],
];
export const BOSS_CARPAN = 1.15;
const KEYS = ['ac', 'hp', 'atk', 'dc', 'tur', 'nefes'];
const r = (x) => Math.floor(x + 0.5);

/** CR'nin eğri değerleri (tam sayı; `tur` boss evresinde × 1,15, yuvarlanmadan önce). */
export function egri(cr, { boss = false } = {}) {
  const n = Number(cr);
  let i = EGRI.findIndex((row) => row[0] >= n);
  if (i < 0) throw new Error(`eğri: CR ${cr} tablo dışında`);
  if (i === 0 && n < EGRI[0][0]) i = 1; // CR 5: ilk aralığın eğimiyle uzatma
  const a = EGRI[i === 0 ? 0 : i - 1], b = EGRI[i === 0 ? 0 : i];
  const t = a === b ? 0 : (n - a[0]) / (b[0] - a[0]);
  const out = Object.fromEntries(KEYS.map((k, j) => [k, a[j + 1] + (b[j + 1] - a[j + 1]) * t]));
  if (boss) out.tur *= BOSS_CARPAN;
  return Object.fromEntries(KEYS.map((k) => [k, r(out[k])]));
}

/** "NdM(+K)" ortalaması (kesirli). */
export const ort = (d) => {
  const m = /^(\d+)d(\d+)(?:\+(\d+))?$/.exec(String(d).replace(/\s/g, ''));
  if (!m) throw new Error(`zar: ${d}`);
  return (Number(m[1]) * (Number(m[2]) + 1)) / 2 + Number(m[3] ?? 0);
};
/** Hedef ortalamaya en yakın "NdM(+K)" (N ≥ 1; sabit K korunur). */
export const zarHedef = (hedef, die, flat = 0) => `${Math.max(1, Math.round((hedef - flat) / ((die + 1) / 2)))}d${die}${flat ? `+${flat}` : ''}`;
/** Zarın biçimini koruyarak ortalamayı ölçekle: `2d8+10` → aynı yüz ve sabit, zar sayısı hedefe göre. */
export function zarOlcekle(d, hedef) {
  const m = /^(\d+)d(\d+)(?:\+(\d+))?$/.exec(String(d).replace(/\s/g, ''));
  return zarHedef(hedef, Number(m[2]), Number(m[3] ?? 0));
}

/**
 * Bir vuruşu (fiziksel + element) hedef ortalamaya getirir: element payı eski oranında kalır. Fiziksel zarın yüzü ve sabiti,
 * elementin yüzü korunur; iki zar sayısı, element payı eski oranın ±0,15'inde kalan ve toplamı hedefe en yakın çift.
 */
export function vurusOlcekle(fiz, el, hedef) {
  const pf = /^(\d+)d(\d+)(?:\+(\d+))?$/.exec(fiz), pe = /^(\d+)d(\d+)$/.exec(el);
  const fd = Number(pf[2]), ff = Number(pf[3] ?? 0), ed = Number(pe[2]);
  const oran = ort(el) / (ort(fiz) + ort(el));
  let best = null;
  for (let a = 1; a <= 40; a++) for (let b = 1; b <= 60; b++) {
    const f = (a * (fd + 1)) / 2 + ff, e = (b * (ed + 1)) / 2;
    // Element payı eski oranın ±0,15'i içinde kalır (sert sınır); içinde toplam hedefe en yakın, eşitlikte orana en yakın.
    const d = Math.abs(e / (f + e) - oran);
    const s = (d > 0.15 ? 1e6 : 0) + Math.abs(f + e - hedef) + 0.01 * d;
    if (!best || s < best.s) best = { s, fiz: `${a}d${fd}${ff ? `+${ff}` : ''}`, el: `${b}d${ed}` };
  }
  return { fiz: best.fiz, el: best.el };
}

/**
 * MONSTER-BOSS-DENGE Bölüm 5 (DENGE-DEVAM, kullanıcı kararı 2026-12-03): ayar düğmesi CR. `data/boss-cr-ayar.json` `kaydir`:
 * kimlik → CR farkı (en çok iki tur; ilk ±3, ikinci ±1). Kaydırılan bossun AC, HP, saldırı, DC, tur hasarı ve nefesi yeni CR'nin
 * eğri değerinden yeniden üretilir; boss çarpanı ve Legendary Resistance kuralları aynı. Turlar ve gerekçe: harita/belgeler/DENGE.md.
 */
export const AYAR = JSON.parse(fs.readFileSync(new URL('../../data/boss-cr-ayar.json', import.meta.url), 'utf8')).kaydir;
/** Ayarlı CR (dize): `cr` + kaydırma. */
export const crAyar = (id, cr) => String(Number(cr) + (AYAR[id] ?? 0));

// ------------------------------------------------------------------ katalog canavarı eğrisi (yeni yaratıklar, Cugguller)
/** CR 1 çapası: SRD 5.2.1 CR 1 canavarlarının ortancası (AC 13, can 26, saldırı +5, DC 11, tur hasarı 9). */
const CR1 = { ac: 13, hp: 26, atk: 5, dc: 11, tur: 9 };
/** CR'nin eğri değerleri: CR ≥ 6 DENGE-DEVAM boss çizgisi (`boss-egri.mjs`), CR 1–5 CR 1 çapasından CR 6'ya doğrusal. */
export function taban(cr, boss = false) {
  if (cr >= 6) return egri(cr, { boss });
  const e6 = egri(6), t = (cr - 1) / 5;
  return Object.fromEntries(Object.keys(CR1).map((k) => [k, r(CR1[k] + (e6[k] - CR1[k]) * t)]));
}
/** Tur başına isabet sayısı (Multiattack): CR ≤ 2 → 1, 3–10 → 2, 11–16 → 3, 17+ → 4. */
export const vurus = (cr) => (cr <= 2 ? 1 : cr <= 10 ? 2 : cr <= 16 ? 3 : 4);
/** Legendary Resistance: CR 9–12 → 1, 13–16 → 2, 17–20 → 3, 27 → 4. */
export const lrOf = (cr) => (cr >= 27 ? 4 : cr >= 17 ? 3 : cr >= 13 ? 2 : cr >= 9 ? 1 : 0);
