/**
 * Görev YZ-DONUK-HAVA (173+): yapay zekânın kilit sayacı (reducer `turn_ended`; olay yok, kayıt sürümü aynı). Turu başlayan yaratığa
 * karşı tarafın can toplamı ve en yakın karşı tarafa uzaklığı yazılır (`kilitBas`); turu bitince:
 * - o tur karşı tarafın canı azaldıysa sayaç kalkar,
 * - azalmadı ve yaklaşmadıysa `kilitTur` + 1,
 * - yalnız yaklaştıysa sayaç aynı kalır (kilit kırıcının yürüyüşü yarıda kesilmesin).
 * Kararı `ai/kilit173.ts` okur.
 */
import { distance } from '../rules/hex';
import type { BattleState, Combatant } from './types';
import { donukHavaOn } from './donukHavaSurum';

function olc(s: BattleState, c: Combatant): { can: number; yakin: number } {
  let can = 0, yakin = Infinity;
  for (const f of Object.values(s.combatants)) {
    if (f.side === c.side || f.civilian || f.hp <= 0) continue;
    can += f.hp + (f.tempHp ?? 0);
    if (c.pos && f.pos) yakin = Math.min(yakin, distance(c.pos, f.pos));
  }
  return { can, yakin: Number.isFinite(yakin) ? yakin : -1 };
}

export function kilitSay(s: BattleState, biten: string, siradaki: string): BattleState {
  if (!donukHavaOn(s) || !s.map) return s;
  const combatants = { ...s.combatants };
  const c = combatants[biten];
  if (c?.kilitBas) {
    const { kilitBas: bas, kilitTur: tur, ...rest } = c;
    const son = olc(s, c);
    const n = son.can < bas.can ? 0 : son.yakin >= bas.yakin ? (tur ?? 0) + 1 : tur ?? 0;
    combatants[biten] = n ? { ...rest, kilitTur: n } : rest;
  }
  const y = combatants[siradaki];
  if (y && y.hp > 0 && !y.civilian) combatants[siradaki] = { ...y, kilitBas: olc(s, y) };
  return { ...s, combatants };
}
