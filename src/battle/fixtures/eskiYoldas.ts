/**
 * Test yardımcısı (Görev YOLDAS-DUDUK): 179–214 düzeni: yoldaş savaşa ayrı savaşçı olarak baştan girer (`yol<n>`). Üretim kodu artık kurmaz;
 * süren eski savaşların aynı oynadığı bununla sınanır (`setDefaultRuleVersion(214)`).
 */
import { planParticipants, type BattlePlan } from '../../app/setup';
import { getMonster } from '../../data';
import type { SavedCharacter } from '../../rules/builder';
import type { Yoldas } from '../../rules/yoldas';
import { combatantFromMonster } from '../create';
import type { Combatant } from '../types';

export const ESKI_SURUM = 214;
/** Karaktere eski kayıt biçiminde yoldaş ekler (`d`: canı, hakları, ölümü). */
export function eskiYoldas<T extends SavedCharacter>(c: T, canavar: string, ad?: string, d: Partial<Yoldas> = {}): T {
  const l = c.yoldaslar ?? [], no = `y${l.length + 1}`;
  return { ...c, yoldaslar: [...l, { no, canavar, ...(ad ? { ad } : {}), ...d }], yoldasSecili: c.yoldasSecili ?? no };
}
const savasci = (ch: SavedCharacter, id: string): Combatant[] => {
  const y = ch.yoldaslar?.find((x) => x.no === ch.yoldasSecili && !x.olu && x.hp !== 0);
  if (!y) return [];
  const c = combatantFromMonster(getMonster(y.canavar), { id, ...(y.ad ? { name: y.ad } : {}) });
  return [{ ...c, side: 'party', ownerId: ch.id, hp: Math.max(1, Math.min(c.maxHp, y.hp ?? c.maxHp)), ...(y.bitkinlik ? { exhaustion: y.bitkinlik } : {}), yoldas: { no: y.no, ...(y.kaynak ? { kaynak: y.kaynak } : {}) } }];
};
/** Eski `planParticipants`: parti, yoldaşlar, düşmanlar. */
export function eskiSavascilar(plan: Omit<BattlePlan, 'party'> & { party: SavedCharacter[] }): Combatant[] {
  const p = planParticipants({ ...plan, party: plan.party.map(({ id, sheet, status }) => ({ id, sheet, ...(status ? { status } : {}) })) });
  return [...p.filter((c) => c.side === 'party'), ...plan.party.flatMap((c, i) => savasci(c, `yol${i + 1}`)), ...p.filter((c) => c.side !== 'party')];
}
