/**
 * Görev ZEMIN-SRD-2 (226+; SRD 5.2.1 Difficult Terrain): yaratığa ve eğime bağlı zorlu arazi.
 * - F2: masa, varil ve sandık yalnız kendi boyundaki ya da daha küçük yaratığa zorlu ("furniture that is sized for creatures of your size or
 *   larger"); eşyanın altındaki zemin (kar, taşlık) zorluysa o kalır.
 * - F3: 20° ve üstü rampa zorlu (`map.dikRampa`, ızgaradan derlenir); basamak ve merdiven normal.
 * Saf.
 */
import veri from '../../data/zemin-zorlu.json';
import { hexKey, type Offset } from '../rules/hex';
import { zeminOf } from './maprules';
import { OBJECTS, objectAt } from './objectData';
import type { BattleState, Combatant } from './types';
import { zemin226On } from './zemin226Surum';

const BOY = 'TSMLHG';
const NESNELER = new Set<string>(veri.esya.nesneler);
const ZEMIN = veri.esya.zemin as Record<string, string>;

/** Altıgenin zorluğu yalnız bu yaratıktan küçük eşyadan mı geliyor (yaratığı yavaşlatmaz). */
export function kucukEsya(state: BattleState, c: Pick<Combatant, 'size'>, h: Offset): boolean {
  if (!zemin226On(state)) return false;
  const ch = state.map?.tiles[h.row]?.[h.col] ?? '#';
  const o = objectAt(state, h);
  if (o && !NESNELER.has(o.kind)) return false;
  const boylar = [...(o ? [OBJECTS[o.kind].size] : []), ...(ZEMIN[ch] ? [ZEMIN[ch] as string] : [])];
  if (!boylar.length || (!ZEMIN[ch] && zeminOf(state, ch).movement === 'difficult')) return false;
  return boylar.every((b) => BOY.indexOf(b.charAt(0)) < BOY.indexOf(c.size));
}
/** Altıgen dik (20° ve üstü) rampa mı. */
export const dikRampada = (state: BattleState, h: Offset): boolean => zemin226On(state) && !!state.map?.dikRampa?.includes(hexKey(h));
