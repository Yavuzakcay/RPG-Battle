/** Test sahnesi (Görev UC-ALT-SINIF): düz 15×7 haritada yeni alt sınıftan kahraman (A), dost (C) ve düşmanlar. Yalnız testler. */
import { execute } from './commands';
import { combatantFromSheet, startBattle } from './create';
import { GM, P1, mk, sword } from './fixtures';
import { blankCharacter } from '../rules/builder';
import { currentStatus, type CharacterStatus } from '../rules/characterRest';
import type { CharacterSheet } from '../rules/stats';
import type { Rng } from '../rules/dice';
import type { AttackOption, BattleEvent, BattleState, Combatant, Command } from './types';

export const low: Rng = () => 0.01;
export const high: Rng = () => 0.85; // d20 18: isabet, kritik değil
export const mid: Rng = () => 0.5;
export const kotu = { str: -9, dex: -9, con: -9, int: -9, wis: -9, cha: -9 };
export const iyi = { str: 40, dex: 40, con: 40, int: 40, wis: 40, cha: 40 };

export const ucSheet = (classId: string, subclassId: string, level: number, p: Partial<CharacterSheet> = {}): CharacterSheet => ({
  ...blankCharacter('uc').sheet, name: 'Kahraman', raceId: 'human', classId, subclassId, level, gender: 'erkek',
  baseScores: { str: 10, dex: 16, con: 14, int: 10, wis: 10, cha: 16 }, weapons: [{ name: 'Dagger' }], armorName: 'Zırhsız', shield: false, skills: [], ...p });

export interface Sahne { surum?: number; sheet?: Partial<CharacterSheet>; foes?: Array<Partial<Combatant> & { id: string }>; dost?: Partial<Combatant>; yer?: Record<string, { col: number; row: number }>; hero?: Partial<Combatant>; durum?: CharacterStatus }
export function ucSahne(classId: string, subclassId: string, level: number, o: Sahne = {}) {
  const sheet = ucSheet(classId, subclassId, level, o.sheet);
  const hero = { ...combatantFromSheet(sheet, { id: 'A', ownerId: 'p1', ...(o.durum ? { status: currentStatus(sheet, o.durum) } : {}) } as never), ...o.hero };
  const foes = (o.foes ?? [{ id: 'B' }]).map(({ id, ...p }) => mk(id, { side: 'enemies', hp: 200, maxHp: 200, saves: kotu, weaponOptions: [sword], ...p }));
  const s0 = startBattle('uc', 'd-z-zemin', [hero, mk('C', { ownerId: 'p1', hp: 60, maxHp: 60, weaponOptions: [sword], ...o.dost }), ...foes], () => 0.5, { map: { id: 'col' }, ...(o.surum ? { kuralSurumu: o.surum } : {}) }).state;
  const combatants = { ...s0.combatants };
  for (const [id, pos] of Object.entries({ A: { col: 5, row: 3 }, C: { col: 3, row: 3 }, B: { col: 6, row: 3 }, B1: { col: 6, row: 4 }, B2: { col: 9, row: 3 }, ...o.yer })) if (combatants[id]) combatants[id] = { ...(combatants[id] as Combatant), pos };
  const state: BattleState = { ...s0, status: 'active', order: Object.keys(combatants), turnIndex: Object.keys(combatants).indexOf('A'), combatants,
    map: { ...(s0.map as NonNullable<BattleState['map']>), tiles: Array.from({ length: 7 }, () => '.'.repeat(15)) } };
  const yetkili = (cmd: Command) => ('actorId' in cmd && run.state.combatants[cmd.actorId]?.side === 'party' ? P1 : GM);
  const run = {
    state, sheet, events: [{ type: 'battle_started', state } as BattleEvent],
    do(cmd: Command, rng: Rng = mid): BattleEvent[] {
      const r = execute(run.state, cmd, yetkili(cmd), rng);
      if (!r.ok) throw new Error(r.error);
      run.state = r.state; run.events.push(...r.events);
      return r.events;
    },
    hata(cmd: Command, rng: Rng = mid): string | null { const r = execute(run.state, cmd, yetkili(cmd), rng); return r.ok ? null : r.error; },
    c: (id: string) => run.state.combatants[id] as Combatant,
    koy(id: string, p: Partial<Combatant>) { run.state = { ...run.state, combatants: { ...run.state.combatants, [id]: { ...run.c(id), ...p } } }; run.events = [{ type: 'battle_started', state: run.state } as BattleEvent]; },
    taze(id = 'A') { run.koy(id, { economy: { ...run.c(id).economy, action: false, bonus: false, attacksLeft: 0 } }); },
    /** Turu verilen yaratığa getirir (aradakiler turu bitirir). */
    sira(id: string, rng: Rng = mid) { for (let i = 0; i < 12 && run.state.order[run.state.turnIndex] !== id; i++) run.do({ type: 'end_turn', actorId: run.state.order[run.state.turnIndex] as string }, rng); },
    tur(rng: Rng = mid) { run.do({ type: 'end_turn', actorId: 'A' }, rng); run.sira('A', rng); },
  };
  return run;
}
export const olay = <T extends BattleEvent['type']>(evs: BattleEvent[], type: T): Array<Extract<BattleEvent, { type: T }>> => evs.filter((e): e is Extract<BattleEvent, { type: T }> => e.type === type);
export const secenek = (c: Combatant, id: string): AttackOption => c.weaponOptions.find((o) => o.weaponId === id) as AttackOption;
/** Büyü yapan (dost ya da düşman) için alanlar. */
export const buyucu = (...names: string[]): Partial<Combatant> => ({ spellNames: names, spellSlots: [4, 4, 4, 4, 4, 4, 4, 4, 4], spellSaveDc: 15, spellAttack: 9, spellMod: 4, level: 17 });
