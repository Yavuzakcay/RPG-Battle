/**
 * Kuyruk K52: Hizalanma ↔ Moral (Motivasyon) bağı (ev kuralı `hizalanmaMoral`; yalnız `hizalanma` ve `moralSistemi` de
 * açıkken; `docs/hizalanma-sistemi-taslak.md` "Moral bağı"). Savaş motoruna girmez, kural sürümü yok: Game Master
 * olay düğmesi / serbest giriş uygulanırken karakterin Moral'i buradan hesaplanır. Saf.
 * - Vicdan çatışması: bir eksenin |değeri| ≥ 34 iken olay ibreyi ters yöne ≥ 6 çekerse Moral −1 (≥ 10 ise −2); olay başına en
 *   çok −2, günde en çok −3; Moral'i 1'in altına indirmez.
 * - İç huzur: aynı koşulda aynı yöne ≥ 6 → Moral +1; uzun dinlenme başına en çok bir kez.
 * - Yeni yol: on iki eksenden biri kendi eşiğini (±34, `yeniYolEsik`; etiket eşiğinden ayrı) aşarak kova değiştirirse tek seferlik Moral +2 (eksen başına
 *   bir kez; karakter başına toplam en çok `yeniYolTavan`, aşan kısım verilmez ve günlükte `yeniYolTavan` işaretlenir).
 * - Savrulma: Moral ≤ 1/3 iken olay puanı ×1.5.
 * HIZALANMA-MORAL-12: vicdan ve huzur on iki eksenin her birinde ayrı bakar (eksen değeri ve günlük kaydının o eksene düşen
 * payı); olay başına ve günlük sınırlar aynı. Bir gruba birden yazılan serbest giriş ("dört/sekiz eksene birden") tek çatışma
 * sayılır: grubun eksenlerinden en ağırı bir kez. Hesap yalnız günlük kaydının eksen paylarından türer (hazır olayda
 * `data/hizalanma-eylem-eksen.json` ağırlıklarıyla dağıtılmış puan); ayrı moral etkisi yok.
 */
import cfg from '../../data/hizalanma.json';
import { addEvent, addFree, axesOf, axisBucketOf, DUZEN_EKSENLERI, EKSENLER, ERDEM_EKSENLERI, turningPoint, type Alignment, type Axis, type ConscienceBook, type Eksen, type MoralReasonA, type Point } from './alignment';
import { moralMaxFrom, moralNow, moralThird } from './moral';
import { deriveStats, type CharacterSheet } from './stats';
import type { CharacterStatus } from './characterRest';

export const ALIGN_MORAL = cfg.moral;
const isEksen = (x: Axis): x is Eksen => x !== 'duzen' && x !== 'iyilik';

/** Yeni yol ödülü: eşiği ilk kez aşan eksen sayısı × ödül, karakter başına tavanla. Defter yerinde güncellenir. */
function newPath(a: Alignment, next: Alignment, book: ConscienceBook): { road: number; tavan: boolean } {
  const yeni = { ...(book.yeniYol ?? {}) };
  let hak = 0;
  for (const ax of EKSENLER) {
    const before = a.eksenKova?.[ax] ?? axisBucketOf(axesOf(a)[ax]);
    const after = next.eksenKova?.[ax];
    if (after && after !== before && !yeni[ax]) { hak += ALIGN_MORAL.yeniYol; yeni[ax] = true; }
  }
  if (!hak) return { road: 0, tavan: false };
  const once = book.yeniYolToplam ?? 0;
  const road = Math.max(0, Math.min(hak, ALIGN_MORAL.yeniYolTavan - once));
  book.yeniYol = yeni; book.yeniYolToplam = once + road;
  return { road, tavan: road < hak };
}

/**
 * HIZALANMA-MORAL-12: vicdan/huzur için eksen grupları. Hazır olayda her eksen ayrı grup (12); tek eksene serbest girişte o eksen;
 * "dört/sekiz eksene birden" serbest girişte o grubun bütün eksenleri tek grup (tek çatışma).
 */
export function conscienceGroups(act: AlignAct): Eksen[][] {
  if (act.kind === 'olay') return EKSENLER.map((k) => [k]);
  if (isEksen(act.eksen)) return [[act.eksen]];
  return [act.eksen === 'duzen' ? [...DUZEN_EKSENLERI] : [...ERDEM_EKSENLERI]];
}

/** Kuyruk K52: Moral bağı çalışır mı (üç ev kuralı birden). */
export const alignmentMoralOn = (rules: Partial<Record<string, boolean>>): boolean => !!(rules.hizalanma && rules.moralSistemi && rules.hizalanmaMoral);

export interface MoralCtx { moral: number; max: number; /** Gün (YYYY-MM-DD): günlük kayıp sınırı. */ day: string }
/** Karakterin Moral'i ve en çoğu (kayıtta yoksa dolu). */
export function characterMoral(sheet: CharacterSheet, status: CharacterStatus | undefined): { moral: number; max: number } {
  const d = deriveStats(sheet);
  const max = moralMaxFrom(d.modifiers, d.proficiency);
  return { moral: moralNow(status?.moral, max), max };
}
/** Savrulma çarpanı: Moral ≤ 1/3 iken ×1.5. */
export const swingOf = (ctx: Pick<MoralCtx, 'moral' | 'max'>): number => (moralThird(ctx.moral, ctx.max) ? ALIGN_MORAL.savrulmaCarpan : 1);

export type AlignAct = { kind: 'olay'; olayId: string } | { kind: 'serbest'; eksen: Axis; miktar: number; gerekce: string };
export interface MoralResult { alignment: Alignment; moral: number; delta: number; nedenler: MoralReasonA[]; changed: boolean }

/**
 * Hizalanma olayı + Moral bağı. `ctx` yoksa (bağ kapalı) yalnız hizalanma (K51 davranışı). `moralKapali`: Game Master bu
 * olay için Moral etkisini kapattı (savrulma çarpanı yine uygulanır).
 */
export function applyAlignAct(a: Alignment, act: AlignAct, kim: string, zaman: string, ctx: MoralCtx | null, moralKapali = false): MoralResult {
  const k = ctx ? swingOf(ctx) : 1;
  const day = ctx?.day;
  const next = act.kind === 'olay' ? addEvent(a, act.olayId, kim, zaman, day, '', k) : addFree(a, act.eksen, act.miktar, act.gerekce, kim, zaman, day, k);
  const base = { alignment: next, moral: ctx?.moral ?? 0, delta: 0, nedenler: [] as MoralReasonA[], changed: next !== a };
  if (!ctx || moralKapali || next === a) return base;
  const e = next.gunluk[next.gunluk.length - 1]!;
  const M = ALIGN_MORAL;
  const book: ConscienceBook = { ...(a.vicdan ?? {}) };
  if (book.gun !== ctx.day) { book.gun = ctx.day; book.kayip = 0; }
  let loss = 0, gain = 0;
  const va = axesOf(a), de = axesOf(e);
  for (const ks of conscienceGroups(act)) {
    // Bir grup tek çatışma: eksenlerinden en ağır kaybı (ve huzuru) bir kez verir.
    let l = 0;
    for (const k of ks) {
      const v = va[k], d = de[k];
      if (Math.abs(v) < M.esik || Math.abs(d) < M.catismaEnAz) continue;
      if (Math.sign(d) !== Math.sign(v)) l = Math.max(l, Math.abs(d) >= M.catismaBuyuk ? M.kayipBuyuk : M.kayip);
      else if (Math.abs(d) >= M.huzurEnAz) gain = M.huzur;
    }
    loss += l;
  }
  loss = Math.max(0, Math.min(loss, M.olayEnCok, M.gunlukEnCok - (book.kayip ?? 0)));
  if (book.huzurAlindi) gain = 0;
  const { road, tavan } = newPath(a, next, book);
  // Vicdan Moral'i tabanın (1) altına indirmez; kazançlar en çoğa kırpılır.
  const lossNow = ctx.moral > M.taban ? Math.min(loss, ctx.moral - M.taban) : 0;
  const afterLoss = ctx.moral - lossNow;
  const gainNow = Math.max(0, Math.min(gain, ctx.max - afterLoss));
  const moral = Math.min(ctx.max, afterLoss + gainNow + road);
  const nedenler: MoralReasonA[] = [...(lossNow ? ['vicdan' as const] : []), ...(gainNow ? ['huzur' as const] : []), ...(road ? ['yeniYol' as const] : [])];
  book.kayip = (book.kayip ?? 0) + lossNow;
  if (gainNow) book.huzurAlindi = true;
  const delta = moral - ctx.moral;
  const gunluk = nedenler.length || tavan ? [...next.gunluk.slice(0, -1), { ...e, ...(nedenler.length ? { moral: { delta, nedenler } } : {}), ...(tavan ? { yeniYolTavan: true as const } : {}) }] : next.gunluk;
  return { alignment: { ...next, gunluk, vicdan: book }, moral, delta, nedenler, changed: true };
}

/**
 * Kuyruk AL2: Dönüm noktası + Moral bağı. Mevcut "yeni yol" kuralı aynen: eksen eşiği aşarsa tek seferlik Moral
 * +`yeniYol` (eksen başına bir kez, karakter başına `yeniYolTavan`). Vicdan çatışması/iç huzur dönüm noktasında işlemez (olay puanı yok).
 * `ctx` yoksa ya da `moralKapali` ise yalnız hizalanma.
 */
export function applyTurningPoint(a: Alignment, to: Point, baslik: string, gerekce: string, kim: string, zaman: string,
  ctx: MoralCtx | null, moralKapali = false, gizli?: boolean): MoralResult {
  const next = turningPoint(a, to, baslik, gerekce, kim, zaman, gizli);
  const base = { alignment: next, moral: ctx?.moral ?? 0, delta: 0, nedenler: [] as MoralReasonA[], changed: true };
  if (!ctx || moralKapali) return base;
  const book: ConscienceBook = { ...(a.vicdan ?? {}) };
  const { road, tavan } = newPath(a, next, book);
  if (!road && !tavan) return base;
  const moral = Math.min(ctx.max, ctx.moral + road);
  const delta = moral - ctx.moral;
  const last = next.gunluk[next.gunluk.length - 1]!;
  const nedenler: MoralReasonA[] = road ? ['yeniYol'] : [];
  const gunluk = [...next.gunluk.slice(0, -1), { ...last, ...(road ? { moral: { delta, nedenler } } : {}), ...(tavan ? { yeniYolTavan: true as const } : {}) }];
  return { alignment: { ...next, gunluk, vicdan: book }, moral, delta, nedenler, changed: true };
}

export { alignmentLongRest } from './alignmentRest';
