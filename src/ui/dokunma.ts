/**
 * Görev DOKUNMA (yalnız arayüz): haritada dokunulan altıgenin hangi yaratığa ait olduğu ve dokunuşun jetona mı altıgene mi
 * sayılacağı. Çok altıgenli gövdede (3 ft ızgarada Small/Medium üç altıgen) dokunma daireleri gövdenin yarısından azını örter;
 * dairelerin arasına (resmin tam ortasına) düşen dokunuş altıgene gelir. Karar burada, komutu ve menüyü `MapBattle` yürütür.
 *
 * Alan nişanı, ışınlanma, çağırma, yerleştirme gibi altıgen seçilen kipler bu kararı sormaz (`JETON_KIPLERI` dışında: altıgen).
 */
import type { BattleState, Combatant } from '../battle';
import { bodyOf } from '../battle/body';
import { hexKey, sameHex, type Offset } from '../rules/hex';
import { moverFor } from './mountUi';

/** Hedefi yaratık olan kipler. */
export const JETON_KIPLERI: ReadonlySet<string> = new Set([
  'attack', 'spell', 'shove', 'help', 'stabilize', 'followup', 'pull', 'offhand', 'feature', 'strike', 'effect', 'horde', 'item', 'pick',
]);

/** Dokunma sırası: sonraki üstte. Yerdeki havadakinin üstünde, altıgeni paylaşan sürü en üstte; gerisi çizim sırasıyla. */
export function dokunmaSirasi<T extends { c: Combatant }>(jetonlar: T[], o: { paylasan: (c: Combatant) => boolean; havada: (c: Combatant) => boolean }): T[] {
  const puan = (x: T) => Number(o.paylasan(x.c)) * 2 + Number(!o.havada(x.c));
  return [...jetonlar].sort((a, b) => puan(a) - puan(b));
}

/** Altıgeni gövdesiyle kaplayan en üstteki yaratık (`sirali`: görünenler, dokunma sırasıyla). Görünmeyen yaratık listede olmaz. */
export function govdedeki(state: BattleState, sirali: Combatant[], h: Offset): Combatant | null {
  for (let i = sirali.length - 1; i >= 0; i--) {
    const c = sirali[i] as Combatant;
    if (bodyOf(state, c).some((x) => sameHex(x, h))) return c;
  }
  return null;
}

/** Sıradakiyle birlikte dokunulanlar: kendisi, bindiği (kontrollüyse yürüttüğü) binek ve sıradaki binekse üstündeki binici. */
export function kendiYigini(state: BattleState, actorId: string): Set<string> {
  const me = state.combatants[actorId];
  return new Set([actorId, moverFor(state, actorId), ...(me?.riding ? [me.riding] : []), ...(me?.rider ? [me.rider] : [])]);
}

/** Yaratıkların kapladığı bütün altıgenler (hedef boyaması: yalnız çapa değil, gövdenin tamamı). */
export function govdeAltigenleri(state: BattleState, ids: Iterable<string>): string[] {
  return [...ids].flatMap((id) => { const c = state.combatants[id]; return c?.pos ? bodyOf(state, c).map(hexKey) : []; });
}

/** Sıradakinin (ve bineğinin) gövde altıgenleri: dokunmak yürütmez, menüyü açar (Hareket ▸ Yürü seçiliyken yürütür). */
export const kendiGovdesi = (state: BattleState, actorId: string): Set<string> => new Set(govdeAltigenleri(state, kendiYigini(state, actorId)));

/**
 * Dokunuş jetona mı sayılır? `c`: altıgeni kaplayan görünen yaratık. `yurunur`: boşta bu altıgene yürünebiliyor (paylaşılan
 * altıgen, uçanın altı, "Yürü" seçiliyken kendi gövdesi). `ozel`: altıgenin kendi hedefi var (nesne, duvar paneli, yanıcı hane);
 * parlamayan yaratığın önüne geçer.
 */
export function jetonaMi(p: { mode: string; c: Combatant | null; actorId: string; parlayan: ReadonlySet<string>; yurunur: boolean; ozel: boolean }): boolean {
  if (!p.c) return false;
  if (p.mode === 'idle') return !p.yurunur;
  if (!JETON_KIPLERI.has(p.mode)) return false;
  return p.parlayan.has(p.c.id) || (p.c.id === p.actorId && !p.ozel);
}
