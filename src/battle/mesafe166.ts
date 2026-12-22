/**
 * Görev MESAFE-GOVDE-2 (kural sürümü 166; DECISIONS.md MESAFE-GOVDE-2): ince ızgarada (3 ft altıgen, v2 haritalar) kalan
 * "N ft içinde" denetimleri ve aura menzilleri de yaratığın çapa altıgeninden değil gövdesinin kenarından ölçülür
 * (SRD 5.2.1: uzaklık yaratığın kapladığı alandan sayılır; Emanation yaratıktan dışa çıkar). 3 ft'te Small/Medium 3, Large 7
 * altıgen kapladığı için iki Medium'un çapası bitişikken bile 2 altıgen uzak: dokunma denetimleri hiç tutmuyordu.
 *
 * Kapı `mesafe165On` gibi iki koşullu: sürüm 166+ ve altıgen 5 ft'ten ince. 165 ve altında, 5 ft ızgarada (çok altıgen açıkken
 * de) iki çapa arası `distance` aynen. Yaprak modül. Sabit `mesafe166Surum.ts`'te.
 *
 * Yeni "N ft içinde" denetimi bunu kullanır; yaratığın kendi yolu, itme/yön hesabı ve yakınlık sıralaması çapadan kalır.
 */
import { AXIAL_DIRECTIONS, axialToOffset, directionTo, distance, offsetToAxial, type Offset } from '../rules/hex';
import { footprintDistance } from '../rules/footprint';
import { HEX_FEET_DEFAULT, hexesWithin, hexFeetOf } from '../rules/hexScale';
import { around165, govde165, type Mesafe165State } from './mesafe165';
import { objectHexes } from './objectData';
import { MESAFE166_VERSION } from './mesafe166Surum';
import type { Combatant, MapObject } from './types';

export { MESAFE166_VERSION };

/** Uç: yaratık (gövdesi) ya da altıgen (nokta). */
export type Uc = Offset | (Pick<Combatant, 'size'> & { pos: Offset | null; riding?: string });

export const mesafe166On = (s: Mesafe165State): boolean => (s?.kuralSurumu ?? 1) >= MESAFE166_VERSION && hexFeetOf(s) < HEX_FEET_DEFAULT;

const noktaMi = (u: Uc): u is Offset => !('pos' in u);

/** İki uç arası (altıgen): 166+ ince ızgarada yaratığın gövdesinin en yakın altıgeninden; değilse iki çapa arası. */
export function uzak166(s: Mesafe165State, a: Uc, b: Uc): number {
  const p = noktaMi(a) ? a : a.pos;
  const q = noktaMi(b) ? b : b.pos;
  if (!p || !q) return Infinity;
  if (!mesafe166On(s)) return distance(p, q);
  return footprintDistance(noktaMi(a) ? [p] : govde165(s, a, p), noktaMi(b) ? [q] : govde165(s, b, q));
}

/** Yaratık (ya da nokta) ile harita nesnesi arası (altıgen): 166+ ince ızgarada nesnenin en yakın altıgeni. */
export function nesneUzak166(s: Mesafe165State, a: Uc, o: Pick<MapObject, 'at' | 'kaplar'>): number {
  return mesafe166On(s) ? Math.min(...objectHexes(o).map((h) => uzak166(s, a, h))) : uzak166(s, a, o.at);
}

/** 5 ft'e göre sabit altıgen yazılmış menzil: 166+ ince ızgarada ft'ten (10 ft = 3 altıgen), değilse eski sayı (`ft / 5`). */
export const menzil166 = (s: Mesafe165State, ft: number): number => (mesafe166On(s) ? hexesWithin(ft, s) : ft / HEX_FEET_DEFAULT);

/**
 * İki gövdenin değdiği yönler (`AXIAL_DIRECTIONS` sırası; a → b): itme ve hücum "hedef bitişik ve bu yönde" sorusu için (yalnız
 * 166+ ince ızgarada çağrılır). Değmiyorlarsa boş. İlk öğe hedefi a'nın çapasından en çok uzaklaştıran yön (eşitse küçük sıra).
 */
export function degenYonler(s: Mesafe165State, a: Pick<Combatant, 'size' | 'pos'> & { riding?: string }, b: Pick<Combatant, 'size' | 'pos'> & { riding?: string }): number[] {
  if (!a.pos || !b.pos) return [];
  const yon = new Set<number>();
  for (const x of govde165(s, a, a.pos)) for (const y of govde165(s, b, b.pos)) if (distance(x, y) === 1) yon.add(directionTo(x, y) as number);
  const p = a.pos, t = offsetToAxial(b.pos);
  const uzaklik = (d: number) => { const v = AXIAL_DIRECTIONS[d] as { q: number; r: number }; return distance(p, axialToOffset({ q: t.q + 3 * v.q, r: t.r + 3 * v.r })); };
  return [...yon].sort((m, n) => uzaklik(n) - uzaklik(m) || m - n);
}

/** Yaratıktan `radius` altıgen içindeki altıgenler (yayılım, ışık, alan): 166+ ince ızgarada gövdenin çevresi, değilse çapanın. */
export function cevre166(s: Mesafe165State, c: Pick<Combatant, 'size'> & { riding?: string }, at: Offset, radius: number, size: { cols: number; rows: number }): Offset[] {
  return around165(mesafe166On(s) ? s : null, c, at, radius, size);
}

/** Yaratık altıgen kümesinde mi (`col,row` anahtarları; patlama alanı): 166+ ince ızgarada gövdenin herhangi bir altıgeni, değilse çapa. */
export function alanda166(s: Mesafe165State, c: Pick<Combatant, 'size' | 'pos'> & { riding?: string }, keys: ReadonlySet<string>): boolean {
  return !!c.pos && (mesafe166On(s) ? govde165(s, c, c.pos) : [c.pos]).some((h) => keys.has(`${h.col},${h.row}`));
}
