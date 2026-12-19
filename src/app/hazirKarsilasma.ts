/**
 * Görev ODA-8b (ODA-TASARIM §11.7): Game Master kurulumunda "Hazır karşılaşma: tek tıkla yerleştir". Var olan bölge
 * karşılaşma üretecinin (`src/journey/encounter.ts` `regionEncounter`) kuruluma bağlanması. Saf; zar yalnız verilen `rng`
 * ile (savaşın zarı değil). Savaşa giren düşman listesi elle seçilenle aynı biçimde (`counts` → `BattlePlan.enemies`):
 * kural sürümü, kayıt sürümü ve oda protokolü değişmez; mesaj yok, çevrimdışı tek cihazda da çalışır.
 *
 * - Bölge: seçili haritanın `REGIONS` kaydı (`data/bolge-karsilasma.json` `bolgeler`, `harita.mapId` eşleşir) varsa o
 *   (çarpanıyla); yoksa haritadan kurulur: `{ id: harita, harita: { mapId, variantId }, carpan: 1 }` (ortam havuzu haritanın
 *   kendi ortam listesi, `data/monster-ortamlari.json`).
 * - Seviyeler partiden (kâğıt düşmanlar sayılmaz).
 * - `uygun`: Game Master seçicisinin bugünkü Gargantuan süzgeci (`gargantuanTooBig`, `gargantuanNoRoom`): üretilen liste
 *   kurulumda Gargantuan sorununa (`planProblems` ek uyarıları) düşmez.
 */
import { REGIONS, regionEncounter, type Region } from '../journey/encounter';
import type { EncounterDifficulty } from '../rules/budget';
import type { Rng } from '../rules/dice';
import { getMonster } from '../data';
import { gargantuanNoRoom, gargantuanTooBig } from './setup';

export const HAZIR_ZORLUKLAR: readonly EncounterDifficulty[] = ['low', 'moderate', 'high'];

/** Haritanın bölgesi: kayıtlıysa o (çarpanıyla), değilse haritadan kurulan sözde bölge (çarpan 1). */
export function hazirBolge(mapId: string, variantId: string): Region {
  return REGIONS.find((r) => r.harita.mapId === mapId)
    ?? { id: mapId, ad: { tr: mapId, en: mapId }, harita: { mapId, variantId }, carpan: 1 };
}

export interface HazirHarita {
  id: string;
  variantId: string;
  size?: { cols: number; rows: number };
  hexFeet?: number;
}

/** Seçicinin Gargantuan süzgeci: çok altıgen kapalıyken her canavar; açıkken boyut ve açık alan denetimi. */
export function hazirUygun(map: HazirHarita, multiHex: boolean): (id: string) => boolean {
  return (id) => {
    let monster;
    try { monster = getMonster(id); } catch { return false; }
    if (monster.size !== 'G') return true;
    const e = [{ monster }];
    return !gargantuanTooBig(map.size, e, multiHex, map.hexFeet) && !gargantuanNoRoom(map.id, map.variantId, e, multiHex);
  };
}

export interface HazirKarsilasma {
  /** Canavar kimliği → adet (seçicinin `counts` biçimi). */
  enemies: Record<string, number>;
  /** Bütçe (bölge ve seviye çarpanlı) ve harcanan SRD XP'si. */
  budget: number;
  xp: number;
  difficulty: EncounterDifficulty;
  bolge: Region;
}

/**
 * Hazır karşılaşma: haritanın bölgesi, partinin seviyeleri ve zorlukla `regionEncounter`. Parti boşsa ya da havuzda
 * canavar yoksa `enemies` boş döner (arayüz "uygun canavar yok" der).
 */
export function hazirKarsilasma(map: HazirHarita, levels: readonly number[], difficulty: EncounterDifficulty, rng: Rng, opts: { multiHex?: boolean } = {}): HazirKarsilasma {
  const bolge = hazirBolge(map.id, map.variantId);
  if (levels.length === 0) return { enemies: {}, budget: 0, xp: 0, difficulty, bolge };
  const enc = regionEncounter(bolge, [...levels], rng, { difficulty, uygun: hazirUygun(map, opts.multiHex ?? false) });
  return { enemies: enc.enemies, budget: enc.budget, xp: enc.xp, difficulty, bolge };
}
