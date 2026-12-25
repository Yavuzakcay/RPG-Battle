/** Görev NEFES-IKI-KIP: canavar saldırısının görünen adı (Türkçe arayüzde `adTr` varsa o) ve kipi (Işın / Beam, Nefes / Breath). Yalnız arayüz. */
import type { BattleState, CombatantAttack } from '../battle/types';
import { getLang, t } from '../i18n';
import { motorText } from './motorText';

type Named = Pick<CombatantAttack, 'name'> & Partial<Pick<CombatantAttack, 'adTr' | 'kip'>>;

export const attackName = (a: Named): string => (getLang() !== 'en' && a.adTr ? a.adTr : motorText(a.name));
export const attackLabel = (a: Named): string => `${attackName(a)}${a.kip ? ` · ${t().area.kip[a.kip]}` : ''}`;

/** Olay etiketinin (saldırının İngilizce adı) görünen hâli: etiket savaşçının `adTr`'li saldırısıysa o ad, değilse aynen. */
export function eventAttackName(state: BattleState, actorId: string, label: string): string {
  const a = state.combatants[actorId]?.attacks.find((x) => x.adTr && x.name === label);
  return a ? attackName(a) : label;
}
