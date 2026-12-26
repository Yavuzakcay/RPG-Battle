/**
 * Görev YOLDAS-SIGMA: yoldaşın dar haritadaki yeri (saf). Tek ortak işlev `yoldasGirisi`: yoldaşın sığdığı boyu ve yeri bulur,
 * boyunu değiştirir ya da giremediğini söyler. Yoldaş savaş ortasında düdükle çağrılır (`duduk.ts`).
 *
 * - Boyunu değiştirebilen yoldaş (canavar yeteneği `resize`: Size Shift) sığdığı en büyük boyda girer (en az Medium). Boy, Size Shift'in
 *   kendi etkisiyle yazılır (`k109.sizeTo`), turun hakkından düşmez; `k109.darGiris` yalnız gösterim (jeton notu): yetenek kullanılınca kalkar.
 * - Verilen yerlerin hiçbirine sığmayan yoldaş giremez: çağırma reddedilir, eylem ve hak yanmaz.
 */
import { abilitiesOf, BOY_ADI } from './monsterAbilities';
import { adjacentFt } from '../rules/hexScale';
import type { Offset } from '../rules/hex';
import { gap } from './body';
import { yerlesmeSorunu } from './movement';
import { applyEvents } from './reduce';
import type { ActiveEffect, BattleEvent, BattleState, Combatant } from './types';

type Boy = Combatant['size'];
const SIRA: readonly Boy[] = ['G', 'H', 'L', 'M'];

/** Yoldaşın savaşa girebileceği boylar, en büyükten: kendi boyu, `resize` yeteneği varsa Medium'a dek küçükleri. */
export function girisBoylari(state: BattleState, c: Combatant): Boy[] {
  const boy = c.size;
  return abilitiesOf(state, c).some((a) => a.kind === 'resize') ? [boy, ...SIRA.slice(SIRA.indexOf(boy) + 1)] : [boy];
}

/** Yoldaşı dar yere küçük boyda sokan olay (Size Shift'in etkisi; hak harcamaz). */
function darGirisOlayi(state: BattleState, c: Combatant, boy: Boy): BattleEvent {
  const a = abilitiesOf(state, c).find((x) => x.kind === 'resize');
  return { type: 'effect_added', targetId: c.id, effect: { id: `k109:size:${c.id}`, name: `${a?.tr ?? 'Size Shift'}: ${boy}`, sourceId: c.id, k109: { sizeTo: boy, darGiris: true } } as ActiveEffect };
}
/** Yoldaş dar yere küçülerek girdi ve boyunu daha değiştirmedi. */
export const darGiren = (c: Pick<Combatant, 'effects'>): boolean => !!c.effects?.some((e) => e.k109?.darGiris);

export const darGirisNotu = (boy: Boy): string => `Dar yer: ${BOY_ADI[boy]} boyda girdi, Size Shift ile büyüyebilir.`;

/**
 * **Yoldaşın savaşa girişi (ortak işlev).** Boylar en büyükten denenir (`girisBoylari`); her boyda verilen
 * yerlerden (oyuncunun seçtiği altıgen; yapay zekâda adaylar sırasıyla) gövdesi sığan ve düşmana bitişik olmayan ilki, yoksa bitişik de olsa
 * sığan ilki. Sığarsa `events` sırayla: küçüldüyse boy etkisi, `placed`, küçüldüyse günlük notu; hiçbir boy sığmazsa `at: null`, boş liste.
 * `c` durumda olmayabilir: savaşa sonradan giren yaratık önce `summoned` ile (`pos: null`) eklenir, sonra bu olaylar uygulanır.
 */
export function yoldasGirisi(state: BattleState, c: Combatant, yerler: readonly Offset[]): { at: Offset | null; boy: Boy; events: BattleEvent[] } {
  const dusmanlar = Object.values(state.combatants).filter((o) => o.side !== c.side && o.pos && o.hp > 0);
  for (const boy of girisBoylari(state, c)) {
    const boyOlayi = boy === c.size ? [] : [darGirisOlayi(state, c, boy)];
    const s = boyOlayi.length ? applyEvents({ ...state, combatants: { ...state.combatants, [c.id]: c } }, boyOlayi) : state;
    const g = boyOlayi.length ? s.combatants[c.id] as Combatant : c;
    const bitisik = (at: Offset): boolean => dusmanlar.some((o) => adjacentFt(gap(s, { size: g.size, pos: at }, o), s));
    const sigar = (at: Offset): boolean => yerlesmeSorunu(s, g, at) === null;
    const at = yerler.find((h) => sigar(h) && !bitisik(h)) ?? yerler.find(sigar);
    if (at) return { at, boy, events: [...boyOlayi, { type: 'placed', actorId: c.id, at }, ...(boyOlayi.length ? [{ type: 'map_note' as const, text: `${c.name}: ${darGirisNotu(boy)}` }] : [])] };
  }
  return { at: null, boy: c.size, events: [] };
}
