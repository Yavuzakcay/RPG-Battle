/**
 * Görev UNUTULANLAR-1 PR 3 (`ZIHIN_SIPER_VERSION`): zihin siperi. Süren etkisinde `mindWardFt` olan (Anka Ateşi Meşalesi) ayaktayken kendisi ve bu
 * uzaklıktaki dostları zihin atlamaya (Mora'nın Zihin Bükücü'sü, `zihinAtlama.ts`) ve ele geçirmeye (`possession.ts`) bağışık.
 * Yalnız yeni atlamayı ve ele geçirmeyi engeller; başlamış olan sürer (Protection from Evil and Good gibi). Uzaklık aura ölçüsüyle
 * (3B gövde aralığı; döşeme ve kapalı kutu keser). Yapay zekâ hedefi aynı sorgulardan süzer, bağışığa denemez.
 */
import { hexToFt } from '../rules/hexScale';
import { auraDist } from './adjacency';
import { homeSide } from './allegiance';
import type { BattleState, Combatant } from './types';
import { zihinSiperOn } from './zihinSiperSurum';

/** Hedefi koruyan etkinin adı (taşıyan ayakta ve menzilde); yoksa null. */
export function mindWardOn(state: BattleState, target: Combatant): string | null {
  if (!zihinSiperOn(state)) return null;
  for (const c of Object.values(state.combatants)) {
    const e = c.effects?.find((x) => x.mindWardFt);
    if (!e?.mindWardFt || c.hp <= 0 || c.life === 'dead') continue;
    if (c.id === target.id) return e.name;
    if (homeSide(c) !== homeSide(target) || !c.pos || !target.pos || c.offFloor || target.offFloor) continue;
    if (hexToFt(auraDist(state, c, target), state) <= e.mindWardFt) return e.name;
  }
  return null;
}
