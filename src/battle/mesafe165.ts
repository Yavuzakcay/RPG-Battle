/**
 * Görev MESAFE-GOVDE-3FT (kural sürümü 165; DECISIONS.md MESAFE-GOVDE-3FT): ince ızgarada (3 ft altıgen, v2 haritalar) çok
 * altıgenli gövdenin mesafesi çapa altıgeninden değil gövdenin en yakın altıgeninden ölçülür. Mekanik matrisin 3 ft sahnesinin
 * bulduğu beş hata (`harita/belgeler/MEKANIK-MATRIS-3FT.md`): Arcane Hand'in 5 ft'i, yaratığa bağlı alan (Conjure Elemental,
 * Spirit Guardians, canavar aurası alanları), Tree Stride'ın ağaca bitişikliği, duyu menzilleri (Blindsight, Truesight,
 * Tremorsense, Divine Sense…) ve Control Water girdabının slot başına yuvarlaması. Çağrılan yaratığın yeri aynı kapıyla `cagriYeri165.ts`'te.
 *
 * Kapı iki koşullu: sürüm 165+ ve altıgen 5 ft'ten ince. 5 ft ızgarada (çok altıgen açıkken de) ve tek altıgenli gövdede
 * sonuç 164 ile aynı. Yaprak modül (`bodyLeaf.ts` gibi savaş modüllerine döngü açmaz). Sabit `mesafe165Surum.ts`'te.
 */
import { sizeGap, type FootprintSize } from '../rules/footprint';
import { HEX_FEET_DEFAULT, hexFeetOf } from '../rules/hexScale';
import { distance, withinRange, type Offset } from '../rules/hex';
import { body64At, body64Size } from './bodyLeaf';
import { MESAFE165_VERSION } from './mesafe165Surum';
import type { BattleState, Combatant } from './types';

export { MESAFE165_VERSION };

/** Durumun gereken alanları; dar `Pick` tipli çağıranlarda da çalışma anında bütün savaş durumu gelir. */
export type Mesafe165State = Partial<Pick<BattleState, 'kuralSurumu' | 'multiHex' | 'multiHexMax' | 'hexFeet'>> | null | undefined;
type Govde = Pick<Combatant, 'size'> & { riding?: string };

export const mesafe165On = (s: Mesafe165State): boolean => (s?.kuralSurumu ?? 1) >= MESAFE165_VERSION && hexFeetOf(s) < HEX_FEET_DEFAULT;

/** `at` çapasındaki gövdenin altıgenleri; kapı kapalıyken, tek altıgenli yaratıkta ve binicide yalnız `at` (`body.ts` `isMultiHex`). */
export function govde165(s: Mesafe165State, c: Govde, at: Offset): Offset[] {
  if (!mesafe165On(s) || c.riding) return [at];
  return body64At(s as BattleState, c.size, at) ?? [at];
}

/** Görev YZ-HIZ: `govde165`'in gövde boyutu (tek altıgenliyse null); mesafeler `sizeGap` ile altıgen dizisi kurmadan. */
export const boy165 = (s: Mesafe165State, c: Govde): FootprintSize | null => (!mesafe165On(s) || c.riding ? null : body64Size(s as BattleState, c.size));

/** `at` çapasındaki gövde ile bir altıgen arası (altıgen): gövdenin en yakın altıgeninden; kapı kapalıyken çapadan. */
export function hexGap165(s: Mesafe165State, c: Govde, at: Offset, h: Offset): number {
  return sizeGap(hexFeetOf(s), boy165(s, c), at, null, h);
}

/** İki yaratık arası (altıgen): gövdelerin en yakın iki altıgeni; kapı kapalıyken iki çapa arası (164 ve altı). */
export function gap165(s: Mesafe165State, a: Govde & Pick<Combatant, 'pos'>, b: Govde & Pick<Combatant, 'pos'>): number {
  if (!a.pos || !b.pos) return Infinity;
  return sizeGap(hexFeetOf(s), boy165(s, a), a.pos, boy165(s, b), b.pos);
}

/** Gövdenin çevresi: `radius` altıgen içindeki bütün altıgenler (gövde dahil); kapı kapalıyken çapanın çevresi. */
export function around165(s: Mesafe165State, c: Govde, at: Offset, radius: number, size: { cols: number; rows: number }): Offset[] {
  const body = govde165(s, c, at);
  if (body.length === 1) return withinRange(at, radius, size);
  const reach = Math.max(...body.map((h) => distance(at, h)));
  return withinRange(at, radius + reach, size).filter((h) => hexGap165(s, c, at, h) <= radius);
}
