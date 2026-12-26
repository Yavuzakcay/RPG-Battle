/**
 * Görev GEM-TAM Faz 2 (kural sürümü 134; DECISIONS.md GEM-TAM-2): taş ejderhanın yoldaş güçleri. Yalnız müttefik, yoldaş ya da
 * binek iken (düşman sürümünde ve simülasyonda yok). Yalnız veri (`data/gem-tam2.json` `yoldas`) + saf fonksiyon. Görev
 * YOLDAS-SAVAS (179+): karakterin yoldaşında bağlı (savaş `battle/yoldas179.ts`, dinlenme `rules/yoldasDinlenme.ts`).
 */
import data from '../../data/gem-tam2.json';

export type Hat = 'alpha' | 'omega' | 'delta' | 'sigma' | 'gamma';
const D = data as unknown as { kimlikler: Record<Hat, string[]>; yoldas: Record<Hat, Record<string, unknown> & { ad: string }> };

/** Hat → evre sırasıyla canavar kimlikleri. */
export const HATLAR: Record<Hat, string[]> = D.kimlikler;
/** Yoldaş ejderhanın hattı, evresi (0 Yavru … 3 Kadim) ve yoldaş gücünün adı; taş ejderha değilse undefined. */
export function gemYoldasOf(monsterId: string): { hat: Hat; evre: number; ad: string } | undefined {
  for (const [hat, ids] of Object.entries(D.kimlikler) as Array<[Hat, string[]]>) {
    const evre = ids.indexOf(monsterId);
    if (evre >= 0) return { hat, evre, ad: D.yoldas[hat].ad };
  }
  return undefined;
}
/** Hattın yoldaş gücünün adı. */
export const hatGucu = (hat: Hat): string => D.yoldas[hat].ad;
/** Sigma "Radiant Mending": zaferden sonra bir kez partideki herkese iyileştirme zarı. */
export const radiantMendingDice = (evre: number): string => (D.yoldas.sigma.zafer as string[])[evre] ?? '2d8';
/** Gamma "Force Bulwark": savaş başında partideki herkese geçici can. */
export const forceBulwarkTempHp = (evre: number): number => (D.yoldas.gamma.geciciCan as number[])[evre] ?? 0;
/** Alfa "Tide Passage": parti su soluma ve yüzme kazanır, derin su sınırı (`deepWaterLimit`) parti için kalkar, su sınavına avantaj. */
export const tidePassage = (): { suSoluma: boolean; yuzme: boolean; derinSuSiniriYok: boolean; suSinaviAvantaj: boolean } => ({
  suSoluma: !!D.yoldas.alpha.suSoluma, yuzme: !!D.yoldas.alpha.yuzme, derinSuSiniriYok: !!D.yoldas.alpha.derinSuSiniriYok, suSinaviAvantaj: !!D.yoldas.alpha.suSinaviAvantaj });
/** Omega "Earthen Path": ejderhanın bu yarıçapında (ft) partiye zorlu arazi yok; gizli geçit sınavına avantaj. */
export const earthenPath = (): { zorluAraziYokFt: number; gizliGecitAvantaj: boolean } => ({
  zorluAraziYokFt: Number(D.yoldas.omega.zorluAraziYokFt ?? 0), gizliGecitAvantaj: !!D.yoldas.omega.gizliGecitAvantaj });
/** Delta "Serene Presence": dinlenmede Exhaustion'ın ek azalması (Yavru yalnız uzun dinlenmede). */
export function sereneExhaustion(evre: number, dinlenme: 'kisa' | 'uzun'): number {
  const ek = Number(D.yoldas.delta.bitkinlikEk ?? 0);
  if (evre === 0 && D.yoldas.delta.yavruYalnizUzun && dinlenme === 'kisa') return 0;
  return ek;
}
