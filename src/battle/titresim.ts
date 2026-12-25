/**
 * Titreşim algısının (Tremorsense) "yerini bilir" kuralı: gözlemci ve hedef ikisi de zemine değerken (irtifa ≤ 0, süzülme ve havada
 * etkisi yok) menzildeki gizlenmiş yaratığın yeri bilinir; Incapacitated iken sezilmez. Cuggul Korucusu Ağın Sezgisi (137+,
 * `imza122.ts`) ve Karadul Ağ Duyusu (200+, `karadul.ts`) kullanır. Yaprak, saf.
 */
import { gap165 } from './mesafe165';
import { hexToFt } from '../rules/hexScale';
import { isIncapacitated } from '../rules/conditions';
import type { BattleState, Combatant } from './types';

const yerde = (c: Combatant): boolean => (c.altitudeFt ?? 0) <= 0 && !c.effects?.some((e) => e.airborne || e.hover);

export function titresimBilir(state: Pick<BattleState, 'map' | 'kuralSurumu'> & Partial<Pick<BattleState, 'hexFeet'>>, observer: Combatant, target: Combatant): boolean {
  if (isIncapacitated(observer.conditions) || !observer.pos || !target.pos || !yerde(observer) || !yerde(target)) return false;
  return hexToFt(gap165(state, observer, target), state as BattleState) <= (observer.senses?.tremorsense ?? 0);
}
