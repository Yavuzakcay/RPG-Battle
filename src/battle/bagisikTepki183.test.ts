/**
 * Görev BAGISIK-TEPKI (kural sürümü 183; DECISIONS.md BAGISIK-TEPKI): büyü seviyesine bağışık yaratık (Kara Malek) hasar almadığı büyüye
 * Hellish Rebuke ile karşılık vermez; bağışıklığın üstündeki büyüye ve silaha verir. 182 ve altı eskisi gibi.
 */
import { describe, expect, it } from 'vitest';
import { spells } from '../data';
import type { Offset } from '../rules/hex';
import { arena, caster } from './b93fixtures';
import { buyuSeviyesi } from './buyuKapsam';
import { mk } from './fixtures';
import { TEPKI183_VERSION } from './tepki183Surum';
import type { AttackOption, BattleEvent, Combatant, Command } from './types';

const o = (col: number, row: number): Offset => ({ col, row });
const REBUKE = [{ id: 'spells:hellish-rebuke', name: 'Hellish Rebuke', kind: 'rebuke', slot: true, save: 'dex' }] as unknown as Combatant['reactions'];
const boss = (p: Partial<Combatant> = {}): Partial<Combatant> => ({ hp: 400, maxHp: 400, ac: 5, buyuSeviyeBagisik: 6, reactions: REBUKE, spellSlots: [4, 3, 3, 3, 3, 1, 1, 1, 1], spellSaveDc: 20, ...p });
const buyucu = (spell: string) => caster({ hp: 300, maxHp: 300, level: 20, spellNames: [spell], spellSlots: [4, 3, 3, 3, 3, 2, 2, 1, 1] });
const tepki = (evs: BattleEvent[], id = 'B') => evs.filter((e) => e.type === 'reaction_used' && e.actorId === id && e.trigger === 'damaged');
const oyna = (cmd: Command, spell: string, rules: number, b: Partial<Combatant> = {}) => {
  const r = arena(buyucu(spell), [['B', boss(b), o(5, 3)]], { rules });
  const evs = r.do(cmd);
  r.replays();
  return { r, evs };
};
const cast = (spellName: string, p: Record<string, unknown> = {}): Command => ({ type: 'cast_spell', actorId: 'A', spellName, targetId: 'B', ...p }) as Command;

describe('BAGISIK-TEPKI', () => {
  it.each([
    ['büyü saldırısı', cast('Fire Bolt'), 'Fire Bolt'],
    ['kendiliğinden isabet', cast('Magic Missile', { slotLevel: 2 }), 'Magic Missile'],
    ['tek hedefli kurtarma', cast('Sacred Flame'), 'Sacred Flame'],
    ['alan', cast('Fireball', { targetId: undefined, targetHex: o(5, 3), slotLevel: 6 }), 'Fireball'],
  ])('%s: 183\'de tepki yok, tepki hakkı, slot ve saldıranın canı yerinde; 182\'de var', (_ad, cmd, spell) => {
    const yeni = oyna(cmd, spell, TEPKI183_VERSION);
    expect(yeni.evs.some((e) => e.type === 'spell_immune' && e.targetId === 'B')).toBe(true);
    expect(tepki(yeni.evs)).toEqual([]);
    expect(yeni.r.c('B')).toMatchObject({ hp: 400, spellSlots: boss().spellSlots });
    expect(yeni.r.c('B').economy.reaction).toBe(false);
    const eski = oyna(cmd, spell, TEPKI183_VERSION - 1);
    expect(tepki(eski.evs)).toHaveLength(1);
    expect(eski.r.c('B').hp).toBe(400);
    expect(eski.r.c('A').hp).toBeLessThan(300);
  });
  it('bağışıklığın üstündeki seviyeye, bağışık değilken ve silaha tepki verir', () => {
    const ust = oyna(cast('Fireball', { targetId: undefined, targetHex: o(5, 3), slotLevel: 7 }), 'Fireball', TEPKI183_VERSION);
    expect(ust.r.c('B').hp).toBeLessThan(400);
    expect(tepki(ust.evs)).toHaveLength(1);
    expect(tepki(oyna(cast('Fire Bolt'), 'Fire Bolt', TEPKI183_VERSION, { buyuSeviyeBagisik: undefined }).evs)).toHaveLength(1);
    const kilic: AttackOption = { label: 'Longsword', attackBonus: 15, damage: '1d8+3', damageType: 'slashing', ranged: false, spell: false, tag: 'longsword', weaponId: 'longsword' };
    const s = arena(mk('A', { ownerId: 'p1', hp: 300, maxHp: 300 }), [['B', boss(), o(4, 3)]], { rules: TEPKI183_VERSION });
    expect(tepki(s.do({ type: 'attack', actorId: 'A', targetId: 'B', option: kilic }))).toHaveLength(1);
  });
  it('alanda yalnız bağışık olan susar; komut bitince kapsam kapanır', () => {
    const r = arena(buyucu('Fireball'), [['B', boss(), o(5, 3)], ['E', boss({ buyuSeviyeBagisik: undefined }), o(5, 4)]], { rules: TEPKI183_VERSION });
    const evs = r.do(cast('Fireball', { targetId: undefined, targetHex: o(5, 3), slotLevel: 3 }));
    expect(tepki(evs, 'B')).toEqual([]);
    expect(tepki(evs, 'E')).toHaveLength(1);
    expect(buyuSeviyesi('A')).toBeNull();
  });
  it('bütün hasarlı büyüler: hepsine bağışık yaratık hiçbirine tepki vermez (yapım ve süren tekrar)', () => {
    let denenen = 0, eskiTepki = 0;
    for (const sp of spells) {
      const adaylar: Command[] = [cast(sp.name), cast(sp.name, { targetIds: ['B'] }), cast(sp.name, { targetId: undefined, targetHex: o(5, 3) }), cast(sp.name, { targetId: undefined })];
      for (const rules of [TEPKI183_VERSION, TEPKI183_VERSION - 1]) {
        const r = arena(buyucu(sp.name), [['B', boss({ buyuSeviyeBagisik: 9 }), o(4, 3)]], { rules });
        const ilk = adaylar.map((c) => r.try(c)).find((x) => x.ok);
        if (!ilk?.ok) continue;
        const evs = [...ilk.events];
        // Süren büyünün tekrarı sonraki turda.
        const sonra = { ...ilk.state, combatants: { ...ilk.state.combatants, A: { ...(ilk.state.combatants.A as Combatant), economy: (r.c('A')).economy } } };
        const s2 = arena(buyucu(sp.name), [['B', {}, o(4, 3)]], { rules });
        s2.state = sonra;
        for (const p of [{ targetId: 'B' }, { targetHex: o(4, 3) }]) { const t = s2.try({ type: 'spell_followup', actorId: 'A', ...p } as Command); if (t.ok) evs.push(...t.events); }
        const n = tepki(evs).length;
        if (rules === TEPKI183_VERSION) { denenen++; expect(n, sp.name).toBe(0); } else eskiTepki += n > 0 ? 1 : 0;
      }
    }
    expect(denenen).toBeGreaterThan(150);
    expect(eskiTepki).toBeGreaterThan(30);
  });
});
