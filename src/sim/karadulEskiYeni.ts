/**
 * Görev KARADUL-BICIM "eski = yeni" derlemi: Karadul'lu Druid partisi (`k18-druid`), 7 ve 15. seviye; savaşın son durumunun özeti.
 * Yalnız görev öncesinde de var olan API'leri kullanır: `karadulBicim-altin.json` görev öncesi ağaçta (kural sürümü 217) üretildi.
 */
import { setDefaultRuleVersion } from '../battle/create';
import type { BattleState } from '../battle/types';
import { partyAt, playBattle, SCENARIOS, seeded, setPartyKind, setPartySubclass, setupBattle } from './balance';
import { hash12 } from './mc3EskiYeni';

export const KARADUL_VAKA: ReadonlyArray<[string, number]> = [['col', 7], ['orman', 7], ['col', 15], ['orman', 15]];

/** Görevle gelen kaynak eski savaşta yok; tavan listesindeki adı sayılmaz. */
const ozet = (s: BattleState): string => JSON.stringify(s, (k, v: unknown) => (k === 'karadulAna' ? undefined : v));

/** `ver` sürümünde bir savaş (`alt`: druid'in alt sınıfı). */
export function karadulSavasi(id: string, level: number, ver: number, seed = 1, alt = 'karadul-cemberi'): BattleState {
  setDefaultRuleVersion(ver);
  setPartyKind('k18-druid');
  setPartySubclass({ classId: 'druid', subclassId: alt, ...(alt === 'karadul-cemberi' ? { swap: ['con', 'cha'] as ['con', 'cha'] } : {}) });
  try {
    const s = SCENARIOS.find((x) => x.id === id)!;
    const rng = seeded(seed);
    return playBattle(setupBattle(s, rng, level), rng, 12);
  } finally { setPartySubclass(null); setPartyKind('standart'); }
}
export const karadulImza = (id: string, level: number, ver: number, alt?: string): string => hash12(ozet(karadulSavasi(id, level, ver, 1, alt)));
export const partidekiDruid = (level: number): boolean => partyAt(level, 'k18-druid').some((s) => s.classId === 'druid');
