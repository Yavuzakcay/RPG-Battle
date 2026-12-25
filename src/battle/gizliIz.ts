/**
 * Görev YZ-GIZLI (191+): karşı tarafın gizlenmiş yaratık hakkında bildiği. Reducer yazar, olay yok, kayıt sürümü aynı; yalnız yapay
 * zekâ okur (`ai/gizli191.ts`), gerçek konuma bakmaz.
 * - `Combatant.turYolu`: gizli olmayanın bu tur bastığı altıgenler (başlangıcı dahil; tur sonunda silinir).
 * - `Combatant.gizliIz.yer`: gizlendiği turda bir düşmanın onu en son görebildiği altıgen (yolun sonundan geriye doğru); kimse
 *   görmediyse tura başladığı yer. Yanında tur başlatan düşman orayı kesin görür: hâlâ gizliyse yer düşer.
 * - `Combatant.gizliIz.bakilan`: o gizliyken karşı tarafın turunu bitirdiği altıgenler (aynı yere yeniden bakılmasın).
 */
import type { Offset } from '../rules/hex';
import { adjacentFt } from '../rules/hexScale';
import { uzak166 } from './mesafe166';
import { moduleSlots } from './moduleHooks';
import type { BattleState, Combatant } from './types';
import { yzGizliOn } from './yzGizliSurum';

export interface GizliIz { yer?: Offset; bakilan: Offset[] }
/** Hatırlanan en çok bakılmış yer. */
const BAKILAN = 40;

const yaz = (s: BattleState, c: Combatant): BattleState => ({ ...s, combatants: { ...s.combatants, [c.id]: c } });
const duz = (h: Offset): Offset => ({ col: h.col, row: h.row });

/** İsteyerek (ya da ışınlanarak) yer değiştiren, gizli olmayan yaratığın yolu. */
export function yolYaz(s: BattleState, once: Combatant, path: readonly Offset[]): BattleState {
  const c = s.combatants[once.id];
  if (!yzGizliOn(s) || !s.map || !c || c.hidden || !once.pos || !path.length) return s;
  return yaz(s, { ...c, turYolu: [...(once.turYolu ?? [duz(once.pos)]), ...path.map(duz)] });
}

/** Gizlenen yaratığın son görüldüğü yer. */
export function izKur(s: BattleState, id: string): BattleState {
  const c = s.combatants[id];
  if (!yzGizliOn(s) || !c?.pos) return s;
  return yaz(s, { ...c, gizliIz: { yer: duz(moduleSlots.gorulen?.(s, c) ?? c.pos), bakilan: [] } });
}

/** Ortaya çıkan yaratıkta iz kalkar. */
export function izSil(s: BattleState, id: string): BattleState {
  const c = s.combatants[id];
  if (!c?.gizliIz) return s;
  const { gizliIz: _i, ...rest } = c;
  return yaz(s, rest);
}

/** Tur geçişi: biten yaratığın baktığı yer yazılır, sırası gelenin yanındaki "son görülen yer" düşer; tur yolları silinir. */
export function izTur(s: BattleState, biten: string, siradaki: string): BattleState {
  if (!yzGizliOn(s) || !s.map) return s;
  const b = s.combatants[biten], y = s.combatants[siradaki];
  const bakar = (c: Combatant | undefined, x: Combatant): boolean => !!c?.pos && c.side !== x.side && c.hp > 0 && !c.asleep && !c.civilian;
  let next = s;
  for (const c of Object.values(s.combatants)) {
    let yeni = c;
    if (yeni.turYolu) { const { turYolu: _y, ...rest } = yeni; yeni = rest; }
    // Turun başında gizli olan (kurulum, eski olay) için de iz tutulur: bilinen yeri yok, yalnız bakılan yerler.
    if (c.hidden && c.hp > 0) {
      const iz: GizliIz = c.gizliIz ?? { bakilan: [] };
      const bak = bakar(b, c) && !iz.bakilan.some((h) => h.col === b!.pos!.col && h.row === b!.pos!.row);
      const dus = !!iz.yer && bakar(y, c) && adjacentFt(uzak166(s, y as Combatant, iz.yer), s);
      if (bak || dus) yeni = { ...yeni, gizliIz: { ...(iz.yer && !dus ? { yer: iz.yer } : {}), bakilan: bak ? [...iz.bakilan, duz(b!.pos as Offset)].slice(-BAKILAN) : iz.bakilan } };
    }
    if (yeni !== c) next = yaz(next, yeni);
  }
  return next;
}
