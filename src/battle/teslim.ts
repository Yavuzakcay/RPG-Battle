/**
 * Görev TESLIM: Game Master'ın "Teslim oldu" kararı (`surrender`; tek düşman ya da kalanların hepsi) ve savaş sonundaki
 * "Bağışla / Esir al / Öldür" seçimi (`surrender_fate`). Yapay zekâ kendiliğinden teslim olmaz. Teslim olanın konsantrasyonu,
 * büyüleri (yaratıklardaki etkileri, alanları, çağrıları) ve süren etkileri biter; canı kaldığı gibi kalır, yenilmiş sayılır.
 * Hizalanmaya yazma savaşın dışında: `src/app/teslimSonuc.ts`.
 */
import { homeSide } from './allegiance';
import { fail, finish, type CommandResult } from './common';
import { carriersOf, putEvents } from './nesneAgirlik';
import { possessionEndEvents } from './possession';
import { POSSESS_FLOOR } from './possessionCore';
import { applyEvents } from './reduce';
import { TESLIM_KARARLARI, teslimOldu, teslimOn } from './teslimSurum';
import type { BattleEvent, BattleState, Combatant, Command, CommandContext } from './types';

/** Düşman teslim olabilir mi: neden ya da null. */
export function teslimProblem(state: BattleState, c: Combatant | undefined): string | null {
  if (!c) return 'Savaşçı bulunamadı.';
  if (homeSide(c) !== 'enemies' || c.civilian) return 'Yalnız düşman teslim olur.';
  if (c.summon) return 'Çağrılan yaratık teslim olmaz: sahibi teslim olunca kaybolur.';
  if (teslimOldu(c)) return `${c.name} zaten teslim oldu.`;
  if (c.life === 'dead' || (c.hp <= 0 && !c.regenPending)) return `${c.name} zaten yenildi.`;
  if (c.offFloor && c.offFloor !== POSSESS_FLOOR) return `${c.name} haritada değil.`;
  return null;
}

/** "Kalan düşmanların hepsi": savaşı sürdüren düşmanlar (uyuyan ejderha ve bayıltılan zaten savaş dışı sayılır). */
export const teslimOlabilenler = (state: BattleState): Combatant[] =>
  Object.values(state.combatants).filter((c) => !teslimProblem(state, c) && !(c.asleep && !c.group) && !c.knockedOut);

/** Teslim olanlar (savaş sonu sorusu ve sonuç tablosu). */
export const teslimOlanlar = (state: Pick<BattleState, 'combatants'>): Combatant[] => Object.values(state.combatants).filter(teslimOldu);

export function executeSurrender(state: BattleState, cmd: Extract<Command, { type: 'surrender' }>, ctx: CommandContext): CommandResult {
  if (!ctx.isGm) return fail('Teslimi yalnız Game Master kabul eder.');
  if (!teslimOn(state)) return fail('Teslim bu kayıtta yok (daha yeni bir kural sürümü gerekir).');
  if (state.status !== 'active') return fail('Savaş sürmüyor.');
  const ids = [...new Set(cmd.ids)];
  if (!ids.length) return fail('Teslim olan düşman seçilmedi.');
  for (const id of ids) { const p = teslimProblem(state, state.combatants[id]); if (p) return fail(p); }
  const events: BattleEvent[] = [];
  let cur = state;
  const push = (...ev: BattleEvent[]) => { if (ev.length) { events.push(...ev); cur = applyEvents(cur, ev); } };
  for (const id of ids) {
    const at = (): Combatant => cur.combatants[id] as Combatant;
    if (cur.timeStop?.actorId === id) push({ type: 'time_stop_ended', actorId: id });
    // Başka bedendeki teslim olan önce kendi bedenine döner (ele geçirme, zihin atlama).
    const host = at().possessing ? cur.combatants[at().possessing as string] : undefined;
    if (host) push(...possessionEndEvents(cur, host, 'gone', at().name));
    if (at().zihin?.konak) push({ type: 'mind_returned', jumperId: id, hostId: at().zihin?.konak as string, reason: 'leave' });
    if (at().riding && at().pos) push({ type: 'dismounted', actorId: id, at: at().pos!, cost: 0 });
    for (const o of cur.map?.objects ?? []) {
      if (!carriersOf(o).includes(id)) continue;
      const birak = putEvents(cur, at(), o);
      if (typeof birak !== 'string') push(...birak);
    }
    if (at().concentration) push({ type: 'concentration_ended', actorId: id, label: at().concentration!.spell });
  }
  push({ type: 'surrendered', ids });
  return finish(state, events);
}

/** Savaş bittikten sonra teslim olanların akıbeti (bir kez; Game Master). */
export function executeSurrenderFate(state: BattleState, cmd: Extract<Command, { type: 'surrender_fate' }>, ctx: CommandContext): CommandResult {
  if (!ctx.isGm) return fail('Kararı yalnız Game Master verir.');
  if (state.status !== 'finished') return fail('Karar savaş bitince verilir.');
  if (!teslimOlanlar(state).length) return fail('Teslim olan yok.');
  if (state.teslimKarari) return fail('Karar verildi.');
  if (!TESLIM_KARARLARI.includes(cmd.choice) || !Date.parse(cmd.zaman)) return fail('Bilinmeyen karar.');
  const events: BattleEvent[] = [{ type: 'surrender_fate', choice: cmd.choice, zaman: cmd.zaman }];
  return { ok: true, state: applyEvents(state, events), events };
}
