/**
 * Görev PAKET-DUZELT-154 (kural sürümü 154; DECISIONS.md PAKET-DUZELT-154): ilkellerin sürüm katmanı. Veride ilkelin `s154`
 * alanı (aynı ilkelin alanları) 154+ savaşta savaş başında ilkelin üstüne yazılır, 153 ve altında atılır: eski kayıt ve
 * eski sürümle kurulan savaş eski davranışla oynar (torba savaşçıda kopya; replay paketten bağımsız). Yaprak modül.
 */
import type { Combatant } from '../types';
import type { Ilkel, PaketBag } from './bag';
import { PAKET154_VERSION } from '../paket154Surum';

/** İlkelin 154 katmanı (154+ birleşir, altında atılır). Katmansız ilkel aynen döner. */
export function ilkel154(p: Ilkel, rules: number): Ilkel {
  const layer = p.s154;
  if (layer === undefined) return p;
  const { s154: _s, ...rest } = p;
  return (rules >= PAKET154_VERSION && typeof layer === 'object' && layer !== null ? { ...rest, ...(layer as Record<string, unknown>) } : rest) as Ilkel;
}

/** Torbadaki bütün ilkellere sürüm katmanı. */
export function bag154(bag: PaketBag, rules: number): PaketBag {
  if (!bag.ozellikler.some((f) => f.ilkeller.some((p) => p.s154 !== undefined))) return bag;
  return { ...bag, ozellikler: bag.ozellikler.map((f) => (f.ilkeller.some((p) => p.s154 !== undefined) ? { ...f, ilkeller: f.ilkeller.map((p) => ilkel154(p, rules)) } : f)) };
}

/** Savaş başı (`create.ts` `startBattle`): savaşçının paket torbası savaşın kural sürümüyle. */
export function paket154(c: Combatant, rules: number): Combatant {
  if (!c.paket) return c;
  const bag = bag154(c.paket, rules);
  return bag === c.paket ? c : { ...c, paket: bag };
}
