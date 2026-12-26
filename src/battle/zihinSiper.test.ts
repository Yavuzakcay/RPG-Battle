/**
 * Görev UNUTULANLAR-1 PR 3 (kural sürümü 204): Anka Ateşi Meşalesi. Taşıyan ayaktayken kendisi ve 10 ft içindeki dostları zihin
 * atlamaya ve ele geçirmeye bağışık; başlamış olan sürer; yapay zekâ bağışık hedefe atlamaz; 203'te alan okunmaz.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { getMonster, items } from '../data';
import { seededRng } from '../rules/dice';
import { newCharacter } from '../rules/builder';
import { chooseCommand } from './ai';
import { combatantFromMonster, combatantFromSheet, setDefaultRuleVersion } from './create';
import { GM, mk } from './fixtures';
import { execute } from './index';
import { field as kurAlan } from './k19spells.test';
import { possessionProblem, possessSpecOf } from './possession';
import { CURRENT_RULES } from './ruleVersion';
import type { ActiveEffect, BattleState, Combatant } from './types';
import { mindTargetProblem, nextMindTarget } from './zihinAtlama';
import { mindWardOn } from './zihinSiper';
import { ZIHIN_SIPER_VERSION as V } from './zihinSiperSurum';

afterEach(() => setDefaultRuleVersion(CURRENT_RULES));
const MESALE = 'Phoenix Flame Torch';
const siper = (): ActiveEffect => ({ id: 'item:phoenix-flame-torch', name: MESALE, sourceId: 'T', mindWardFt: 10 } as ActiveEffect);
const LOW = { str: -10, dex: -10, con: -10, int: -10, wis: -10, cha: -10 };
const kisi = (id: string, p: Partial<Combatant> = {}) => mk(id, { ownerId: 'p1', hp: 40, maxHp: 40, saves: LOW, ...p });
const tasiyan = (p: Partial<Combatant> = {}) => kisi('T', { effects: [siper()], ...p });
const boss = () => mk('M', { side: 'enemies', ownerId: null, bossProfil: { zihinAtlama: { dc: 30, yetenek: 'wis' } } } as Partial<Combatant>);
const hayalet = (): Combatant => ({ ...combatantFromMonster(getMonster('ghost'), { id: 'G' }), side: 'enemies', ownerId: null });
/** 5 ft altıgen: Y taşıyana 10 ft, U 15 ft uzakta. */
const POS = { M: { col: 2, row: 3 }, G: { col: 6, row: 4 }, T: { col: 6, row: 3 }, Y: { col: 8, row: 3 }, U: { col: 9, row: 3 } };
const field = (parts: Combatant[], pos: Record<string, { col: number; row: number }>, v: number) =>
  kurAlan(parts, Object.fromEntries(parts.map((c) => [c.id, pos[c.id]!])), v);
const C = (s: BattleState, id: string) => s.combatants[id] as Combatant;

describe('Anka Ateşi Meşalesi (204)', () => {
  it('eşya verisi savaşçıya süren etki olarak gelir', () => {
    expect(items.find((i) => i.name === MESALE)?.passive).toMatchObject({ mindWardFt: 10, light: 4, lightDim: 4 });
    const sheet = { ...newCharacter('x').sheet, itemNames: [MESALE] };
    expect(combatantFromSheet(sheet, { id: 'T', ownerId: 'p1' }).effects?.some((e) => e.mindWardFt === 10)).toBe(true);
  });
  it('zihin atlama: taşıyan ve 10 ft içindeki dost bağışık, uzaktaki değil; taşıyan düşünce koruma biter; 203 aynen', () => {
    const s = field([boss(), tasiyan(), kisi('Y'), kisi('U')], POS, V);
    expect(['T', 'Y', 'U'].map((id) => mindTargetProblem(s, C(s, 'M'), C(s, id)))).toEqual([MESALE, MESALE, null]);
    expect(nextMindTarget(s, C(s, 'M'))?.id).toBe('U');
    const dusmus = { ...s, combatants: { ...s.combatants, T: { ...C(s, 'T'), hp: 0 } } };
    expect(mindTargetProblem(dusmus, C(s, 'M'), C(s, 'Y'))).toBeNull();
    const eski = field([boss(), tasiyan(), kisi('Y'), kisi('U')], POS, V - 1);
    expect(['T', 'Y', 'U'].map((id) => mindTargetProblem(eski, C(eski, 'M'), C(eski, id)))).toEqual([null, null, null]);
  });
  it('düşmanın taşıdığı meşale partiyi korumaz', () => {
    const s = field([boss(), tasiyan({ side: 'enemies', ownerId: null }), kisi('Y')], POS, V);
    expect(mindWardOn(s, C(s, 'Y'))).toBeNull();
  });
  it('ele geçirme reddedilir; yapay zekâ bağışık hedefe denemez; 203 aynen', () => {
    const kur = (v: number) => { const s = field([hayalet(), tasiyan()], POS, v); return { ...s, turnIndex: s.order.indexOf('G') }; };
    const s = kur(V), e = kur(V - 1);
    const i = C(s, 'G').attacks.findIndex((a) => a.name === 'Possession');
    const spec = possessSpecOf(s, C(s, 'G'))!;
    expect(possessionProblem(s, C(s, 'G'), C(s, 'T'), spec)).toContain(MESALE);
    expect(possessionProblem(e, C(e, 'G'), C(e, 'T'), spec)).toBeNull();
    const cmd = { type: 'monster_attack' as const, actorId: 'G', targetId: 'T', attackIndex: i };
    expect(execute(s, cmd, GM, seededRng(3)).ok).toBe(false);
    expect(execute(e, cmd, GM, seededRng(3)).ok).toBe(true);
    expect(chooseCommand(s)).not.toMatchObject({ attackIndex: i, type: 'monster_attack' });
  });
  it('başlamış ele geçirme meşaleyle bitmez', () => {
    const e = field([hayalet(), kisi('T')], POS, V);
    const s = { ...e, turnIndex: e.order.indexOf('G') };
    const i = C(s, 'G').attacks.findIndex((a) => a.name === 'Possession');
    const r = execute(s, { type: 'monster_attack', actorId: 'G', targetId: 'T', attackIndex: i }, GM, seededRng(3));
    if (!r.ok) throw new Error(r.error);
    const sonra = { ...r.state, combatants: { ...r.state.combatants, T: { ...C(r.state, 'T'), effects: [...(C(r.state, 'T').effects ?? []), siper()] } } };
    const son = execute(sonra, { type: 'end_turn', actorId: 'G' }, GM, seededRng(3));
    expect(C(son.ok ? son.state : sonra, 'T').effects?.some((x) => x.possessed)).toBe(true);
  });
});
