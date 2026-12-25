/**
 * Görev YZ-KARANLIK (194+): bir tarafın karanlıktaki karşı taraf hakkında bildiği. Reducer tur sonunda yazar, olay yok, kayıt sürümü
 * aynı; yalnız yapay zekâ okur (`ai/karanlik194.ts`).
 * - `son`: karşı tarafın en son görüldüğü altıgenler (turunu bitirenin o an gördükleri).
 * - `bakilan`: ondan sonra kimseyi görmeden biten turların yolu (`turYolu`, görüş menzili aralıklarla) ve oradaki görüş menzili
 *   (altıgen); aynı yere yeniden gidilmesin.
 */
import { distance, type Offset } from '../rules/hex';
import { isTargetable } from './common';
import { moduleSlots } from './moduleHooks';
import type { BattleState, Combatant, Side } from './types';
import { yzKaranlikOn } from './yzKaranlikSurum';

export interface KaranlikIz { son?: Offset[]; bakilan: Array<Offset & { r: number }> }
/** Taraf başına hatırlanan en çok bakılmış ve son görülen yer. */
const BAKILAN = 60, SON = 12;

/** `side`'ın karşısındaki uyanık, habersiz olmayan, gizlenmemiş yaratıklar (uyuyan ve habersiz grup aranmaz). */
export const uyanikKarsi = (s: BattleState, side: Side): Combatant[] => Object.values(s.combatants).filter((c) => c.side !== side && c.hp > 0 && !!c.pos
  && !c.hidden && !c.asleep && !c.unaware && !c.civilian && isTargetable(c) && !c.summon?.intangible);

/** Yaratığın bu tur baktığı yerler: durduğu yer ve yolundan en az görüş menzili aralıklı altıgenler. */
export function turBakisi(c: Combatant, r: number): KaranlikIz['bakilan'] {
  const l = c.pos ? [{ col: c.pos.col, row: c.pos.row, r }] : [];
  for (const h of [...(c.turYolu ?? [])].reverse()) if (l.every((b) => distance(b, h) >= Math.max(1, r))) l.push({ col: h.col, row: h.row, r });
  return l.reverse();
}

/** `once`: turu bitenin tur yolu silinmemiş hâli. */
export function karanlikTur(s: BattleState, biten: string, once: Combatant | undefined): BattleState {
  const c = s.combatants[biten], g = moduleSlots.karanlik;
  if (!yzKaranlikOn(s) || !s.map || !g || !c?.pos || c.hp <= 0 || c.asleep || c.unaware || c.civilian || !g.var(s)) return s;
  const karsi = uyanikKarsi(s, c.side);
  if (!karsi.length) return s;
  const duz = (h: Offset): Offset => ({ col: h.col, row: h.row });
  const gorulen = karsi.filter((f) => g.gorur(s, c, f)).map((f) => duz(f.pos as Offset)).slice(0, SON);
  const eski = s.karanlikIz?.[c.side];
  const iz: KaranlikIz = gorulen.length ? { son: gorulen, bakilan: [] }
    : { ...(eski?.son ? { son: eski.son } : {}), bakilan: [...(eski?.bakilan ?? []), ...turBakisi({ ...c, turYolu: once?.turYolu }, g.menzil(s, c))].slice(-BAKILAN) };
  return { ...s, karanlikIz: { ...s.karanlikIz, [c.side]: iz } };
}
