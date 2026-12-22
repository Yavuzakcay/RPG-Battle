/**
 * Görev MESAFE-GOVDE-3 (kural sürümü 169; DECISIONS.md MESAFE-GOVDE-3): ince ızgarada (3 ft altıgen, v2 haritalar) çapadan
 * okunan son üç yer: hedefin yanına ışınlanma/sıçrama varışı (`cagriYeri165.ts` `yanindaYer169`), yüzey tepkimeleri ve
 * yüzeyde durma (`ayak169`), yapay zekânın yol ve hedef aramaları (`uzak169`, `yakinCapalar169`).
 *
 * Kapı 165 ve 166 gibi iki koşullu: sürüm 169+ ve altıgen 5 ft'ten ince. Kapalıyken çapa altıgeni, eski hesap aynen. Yaprak
 * modül. Sabit `govde169Surum.ts`'te.
 */
import { distance, type Offset } from '../rules/hex';
import { footprintDistance } from '../rules/footprint';
import { HEX_FEET_DEFAULT, hexFeetOf } from '../rules/hexScale';
import { around165, govde165, type Mesafe165State } from './mesafe165';
import { nesneUzak166, uzak166, type Uc } from './mesafe166';
import { GOVDE169_VERSION } from './govde169Surum';
import type { Combatant, MapObject } from './types';

export { GOVDE169_VERSION };

export const govde169On = (s: Mesafe165State): boolean => (s?.kuralSurumu ?? 1) >= GOVDE169_VERSION && hexFeetOf(s) < HEX_FEET_DEFAULT;

const yeri = (u: Uc): Offset | null => ('pos' in u ? u.pos : u);

/** İki uç (yaratık ya da altıgen) arası, altıgen: 169+ ince ızgarada gövdeden, değilse iki çapa arası. */
export function uzak169(s: Mesafe165State, a: Uc, b: Uc): number {
  if (govde169On(s)) return uzak166(s, a, b);
  const p = yeri(a), q = yeri(b);
  return p && q ? distance(p, q) : Infinity;
}

/** Yaratık ile nesne arası: 169+ ince ızgarada gövdeden nesnenin en yakın altıgenine, değilse iki çapa arası. */
export const nesneUzak169 = (s: Mesafe165State, a: Uc, o: Pick<MapObject, 'at' | 'kaplar'>): number => (govde169On(s) ? nesneUzak166(s, a, o) : uzak169(s, a, o.at));

/** Yaratığın üstünde durduğu altıgenler (yüzey, zemin): 169+ ince ızgarada gövdesi, değilse yalnız çapa; konumsuzsa boş. */
export function ayak169(s: Mesafe165State, c: (Pick<Combatant, 'size' | 'pos'> & { riding?: string }) | undefined | null): Offset[] {
  if (!c?.pos) return [];
  return govde169On(s) ? govde165(s, c, c.pos) : [c.pos];
}

/** `c`nin çapasının durabileceği yerler: gövdesi `hedef`in gövdesine tam bitişik (1 altıgen); sığma denetimi çağıranda (169 yolu). */
export function yakinCapalar169(s: Mesafe165State, c: Pick<Combatant, 'size'> & { riding?: string }, hedef: Pick<Combatant, 'size' | 'pos'> & { riding?: string }, size: { cols: number; rows: number }): Offset[] {
  if (!hedef.pos) return [];
  const govde = govde165(s, hedef, hedef.pos);
  // Çapa gövdenin kenarından en çok 3 altıgen içeridedir (Gargantuan, 3 ft).
  return around165(s, hedef, hedef.pos, 4, size).filter((h) => footprintDistance(govde165(s, c, h), govde) === 1);
}
