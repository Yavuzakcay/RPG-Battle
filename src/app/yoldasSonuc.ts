/** Görev YOLDAS-SAVAS: biten savaştan yoldaşın kaydı (ana parçada: motoru içe aktarmaz; savaşa giriş `app/yoldas.ts`). */
import type { BattleEvent, BattleState } from '../battle/types';
import { olumNedeni } from '../battle/olumNedeni';
import { kalanHaklar } from '../battle/yoldasHak';
import type { SavedCharacter } from '../rules/builder';
import { yoldasDurumYaz, yoldaslarOf, type YoldasDurumu } from '../rules/yoldas';

/** Sahibinin kaydındaki yoldaş: kalan can, Exhaustion, azalan haklar; öldüyse zaman, harita ve neden. Yoldaş savaşta değilse aynı nesne. */
export function yoldasSonucu(ch: SavedCharacter, state: BattleState, ek?: { olaylar?: readonly BattleEvent[]; zaman?: string }): SavedCharacter {
  const c = Object.values(state.combatants).find((x) => x.yoldas && (x.allegiance?.ownerId ?? x.ownerId) === ch.id);
  const y = c && yoldaslarOf(ch).find((k) => k.no === c.yoldas!.no);
  if (!c || !y || state.status !== 'finished') return ch;
  const harita = state.map?.id, kaynak = kalanHaklar(c);
  const d: YoldasDurumu = c.life === 'dead'
    ? { hp: 0, olu: true, olum: { zaman: ek?.zaman ?? new Date().toISOString(), neden: 'savas', ...(harita ? { harita } : {}), ...olumNedeni(state, ek?.olaylar, c.id) } }
    : { ...(c.hp < (c.yoldas!.tam ?? c.maxHp) ? { hp: Math.max(0, c.hp) } : {}), ...((c.exhaustion ?? 0) > 0 ? { bitkinlik: c.exhaustion } : {}), ...(kaynak ? { kaynak } : {}) };
  return yoldasDurumYaz(ch, y.no, d);
}
