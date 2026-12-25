/**
 * Görev METIN-DUZELT PR A (198+; DECISIONS.md METIN-DUZELT PR A): "ilk zar" etkisi (`firstRoll`: Yıldız Falı) yetenek kontrolünde de.
 * Kontrolün kipine girer (`ruleVersion.ts` `checkBase`; zar atılmayan pasif skorlara girmez) ve kontrolün olayıyla biter (`reduce.ts`
 * `consumeSingles`; saldırı ve kurtulmadaki kural gibi). Etkinin `on` listesinde `check` yalnız 198+ savaşta bulunur (`data/imza.json`
 * `metin`): eski kayıtta hiçbir şey değişmez. Yaprak modül, saf.
 */
import { SKILLS } from '../rules/skills';
import type { ActiveEffect, BattleEvent, BattleState, Combatant } from './types';

type Kip = 'normal' | 'advantage' | 'disadvantage';
const kontrolde = (e: ActiveEffect): boolean => !!e.firstRoll?.on.includes('check');
const BECERI_ADLARI = new Set(Object.values(SKILLS).map((s) => s.name));

/** Savaşçının bir sonraki kontrolünü etkileyen ilk zar etkileri (gösterimdeki nedenleriyle). */
export const ilkKontrol = (c: Pick<Combatant, 'effects'>): Array<{ effect: 'advantage' | 'disadvantage'; reason: string }> =>
  (c.effects ?? []).filter(kontrolde).map((e) => ({ effect: e.firstRoll?.mode ?? 'advantage', reason: e.name }));

/** Kontrolün kipine ilk zar etkileri (avantaj ile dezavantaj birbirini götürür). */
export function ilkKontrolKipi(c: Pick<Combatant, 'effects'>, kip: Kip): Kip {
  const ilk = ilkKontrol(c);
  if (!ilk.length) return kip;
  const adv = kip === 'advantage' || ilk.some((x) => x.effect === 'advantage');
  const dis = kip === 'disadvantage' || ilk.some((x) => x.effect === 'disadvantage');
  return adv === dis ? 'normal' : adv ? 'advantage' : 'disadvantage';
}

/** Olay bir yetenek kontrolüyse zarı atan (Healer's Kit ile zarsız stabilize sayılmaz); değilse `undefined`. */
export function kontrolAtan(state: BattleState, e: BattleEvent): string | undefined {
  switch (e.type) {
    case 'skill_checked': case 'hide_attempted': case 'searched': case 'grapple_escape': case 'dive_grab': case 'dragon_perception': case 'gate_roll':
    case 'jump_check': return e.actorId;
    case 'stabilized': return state.combatants[e.actorId]?.traits?.includes('healers-kit') ? undefined : e.actorId;
    case 'height_changed': return e.check ? e.actorId : undefined;
    case 'map_effect': return e.roll && BECERI_ADLARI.has(e.roll.label) ? e.targetId : undefined;
    default: return undefined;
  }
}
/** İlk zar etkisi kontrolle biter (yaratık bu olayda kontrol attıysa). */
export const kontrolleBiter = kontrolde;

/** Kontrolü atanı olayında yazmayan yerler (kilit açma, `object_changed`): biten etkilerin olayları. */
export const ilkKontrolBitti = (c: Combatant): BattleEvent[] =>
  (c.effects ?? []).filter(kontrolde).map((e) => ({ type: 'effect_ended', targetId: c.id, effectId: e.id, name: e.name, reason: 'used' }));
