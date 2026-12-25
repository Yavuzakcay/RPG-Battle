/**
 * Kural sürümü 189 (Görev BOYUT-GERCEK; DECISIONS.md). Tek sabit, yaprak modül: Large Form ve Enlarge/Reduce yaratığın boyutunu
 * gerçekten değiştirir (SRD 5.2.1). 188 ve altı aynen: etkideki `size: 1 | -1` yalnız etikettir.
 *
 * Boyut = asıl boyut (`Combatant.boyutAsil`, yalnız bu etkiler sürerken yazılı) + etkilerin kademeleri (`k109.sizeStep`), Tiny–Gargantuan
 * arasında. Yer araması ve eşitleme `boyut.ts`.
 *
 * Kural sürümü 190 (Görev BOYUT-GERCEK-2): Potion of Growth/Diminution ve paketin `boyut` ilkeli (alt sınıf, eşya; `L` +1, `H` +2 kademe)
 * de gerçek boyuta geçer. Aynı gruptaki etkiler (`k109.sizeGrup`: aynı alt sınıfın +1 ve +2 hâli) toplanmaz, büyüğü geçerli; toplam
 * büyüme en çok +2. Aynı etki sayılanlarda (`data/boyut.json` `ayniEtki`: iksirler ile Enlarge/Reduce) yalnız sonuncusu işler,
 * öncekinin yararları o sürdükçe bekler (`golgele`, `golgeKaldir`). Uzayan kılık (`ActiveEffect.uzun`, Korku Kılığı) dikey boyu
 * değiştirir (`Combatant.boyFt`), boyutu değil. 189 ve altı aynen.
 */
import data from '../../data/boyut.json';
import type { ActiveEffect, BattleState, Combatant } from './types';

export const BOYUT_VERSION = 189;
export const BOYUT2_VERSION = 190;
export const boyutOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= BOYUT_VERSION;
export const boyut2On = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= BOYUT2_VERSION;

type Boy = Combatant['size'];
type Boylu = Pick<Combatant, 'size'> & Partial<Pick<Combatant, 'boyutAsil'>>;
const SIRA: readonly Boy[] = ['T', 'S', 'M', 'L', 'H', 'G'];
const GERCEK: ReadonlySet<string> = new Set(data.gercek);
const AYNI = data.ayniEtki as Record<string, string>;
/** Toplam büyümenin üst sınırı (kademe). */
const EN_COK = data.enCokBuyume;

/** Etki yaratığın boyutunu gerçekten değiştirenlerden mi (`data/boyut.json`; 190+ iksirler ve grubu yazılı paket etkileri de). */
export const gercekBoyut = (state: Pick<BattleState, 'kuralSurumu'>, e: Pick<ActiveEffect, 'id' | 'size' | 'k109'>): boolean =>
  !!e.size && (GERCEK.has(e.id) || (boyut2On(state) && (e.id in AYNI || !!e.k109?.sizeGrup)));
/** Boyut kademelerinin grubu (yoksa etkinin kendisi). */
export const boyutGrubu = (e: Pick<ActiveEffect, 'id' | 'k109'>): string => e.k109?.sizeGrup ?? AYNI[e.id] ?? e.id;
/** Yaratığın asıl boyutu (büyüten ya da küçülten etki yokken). */
export const asilBoyut = (c: Boylu): Boy => c.boyutAsil ?? c.size;
/** Asıl boyuta etkilerin kademeleri eklenmiş boyut. */
export function adimliBoyut(asil: Boy, effects: readonly ActiveEffect[] | undefined): Boy {
  // Grup başına en büyük kademe (189'da her grup tek etki), toplam en çok +2.
  const grup = new Map<string, number>();
  for (const e of effects ?? []) {
    const n = e.k109?.sizeStep;
    if (n !== undefined) grup.set(boyutGrubu(e), Math.max(grup.get(boyutGrubu(e)) ?? -Infinity, n));
  }
  const adim = Math.min(EN_COK, [...grup.values()].reduce((a, b) => a + b, 0));
  return SIRA[Math.min(SIRA.length - 1, Math.max(0, SIRA.indexOf(asil) + adim))] as Boy;
}
export const boyRank = (s: Boy): number => SIRA.indexOf(s);

// --- Aynı etki (190+; SRD 5.2.1 "Combining Spell Effects"): iksirler Enlarge/Reduce'un etkisini verir, üst üste binmez; sonuncusu işler. ---

/** Etkinin kimliği ve ömrü dışındaki yararları (gölgedeyken bekleyen alanlar). */
const YARAR = ['size', 'hitDie', 'saveAdv', 'saveDis', 'checkAdv', 'checkDis', 'damagePenalty', 'k109'] as const;
/** Bu etki eklenince aynı etki sayılan öncekiler gölgeye geçer (yararları `golge`de bekler; süre ve konsantrasyon kendi yolunda). */
export function golgele(effects: ActiveEffect[], eklenen: ActiveEffect): ActiveEffect[] {
  const g = eklenen.k109?.sizeGrup && AYNI[eklenen.id];
  if (!g || !effects.some((e) => e.id !== eklenen.id && AYNI[e.id] === g && !e.golge)) return effects;
  return effects.map((e) => {
    if (e.id === eklenen.id || AYNI[e.id] !== g || e.golge) return e;
    const kalan: Record<string, unknown> = { ...e }, golge: Record<string, unknown> = {};
    for (const k of YARAR) if (e[k] !== undefined) { golge[k] = e[k]; delete kalan[k]; }
    return { ...kalan, golge } as unknown as ActiveEffect;
  });
}
/** Gölgeleyen bitince en son eklenen geri işler. */
export function golgeKaldir(effects: ActiveEffect[]): ActiveEffect[] {
  if (!effects.some((e) => e.golge)) return effects;
  const son = new Map<string, ActiveEffect>();
  for (const e of effects) if (AYNI[e.id]) { const o = son.get(AYNI[e.id] as string); if (!o || o.golge) son.set(AYNI[e.id] as string, e); }
  return effects.map((e) => {
    if (!e.golge || son.get(AYNI[e.id] as string) !== e) return e;
    const { golge, ...kalan } = e;
    // `sizeTo`/`sizeAt` yalnız eklendiği andaki yer: kademe yeniden hesaplanır (`boyut.ts` `boyutEsitle`).
    const { sizeTo: _t, sizeAt: _a, ...k109 } = golge.k109 ?? {};
    return { ...kalan, ...golge, ...(golge.k109 ? { k109 } : {}) } as ActiveEffect;
  });
}
