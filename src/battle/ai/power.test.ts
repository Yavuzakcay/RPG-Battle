/**
 * Görev YZ-STRATEJI-1: güç modeli (`power.ts`) saf, ucuz ve YZ kararından bağımsız.
 */
import { describe, expect, it } from 'vitest';
import { mk, setup, sword } from '../fixtures';
import { chooseCommand } from '../ai';
import { diceAvg, failP, hitP, powerLine, powerReport } from './power';
import { SCENARIOS, seeded, setupBattle } from '../../sim/balance';
import type { AttackOption, BattleState, Combatant } from '../types';

const bow: AttackOption = { label: 'Longbow', attackBonus: 5, damage: '1d8+3', damageType: 'piercing', ranged: true, spell: false, tag: 'longbow', range: [150, 600] };
const patch = (s: BattleState, id: string, p: Partial<Combatant>): BattleState => ({ ...s, combatants: { ...s.combatants, [id]: { ...(s.combatants[id] as Combatant), ...p } } });

describe('YZ-STRATEJI-1 güç modeli', () => {
  it('zar ortalaması, isabet ve kurtulma olasılığı', () => {
    expect(diceAvg('1d8+3')).toBe(7.5);
    expect(diceAvg('2d6+1d4')).toBe(9.5);
    expect(diceAvg('5')).toBe(5);
    expect(diceAvg(undefined)).toBe(0);
    expect(hitP(5, 15)).toBeCloseTo(0.55);
    expect(hitP(30, 10)).toBe(0.95);
    expect(hitP(-10, 30)).toBe(0.05);
    expect(failP(2, 15)).toBeCloseTo(0.6);
  });

  it('iki kılıçlı parti tek kılıçlı düşmana karşı önde; oranlar karşılıklı', () => {
    const s = setup('Düz', { A: { weaponOptions: [sword] }, B: { weaponOptions: [sword] }, C: { weaponOptions: [sword] } });
    const r = powerReport(s);
    expect(r.party.count).toBe(2);
    expect(r.enemies.count).toBe(1);
    expect(r.party.dpr).toBeCloseTo(r.enemies.dpr * 2);
    expect(r.ratio.party).toBeGreaterThan(1);
    expect(r.ratio.party * r.ratio.enemies).toBeCloseTo(1);
    // 20 + 20 can / B'nin hasarı ↔ 20 can / iki kılıç: oran 4.
    expect(r.ratio.party).toBeCloseTo(4);
    expect(powerLine(r)).toContain('Tur');
  });

  it('direnç etkin canı katlar (karşı tarafın baskın türüne göre); zayıflık yarılar', () => {
    const base = setup('Düz', { A: { weaponOptions: [sword] }, B: { weaponOptions: [sword] }, C: { weaponOptions: [sword] } });
    const resist = patch(base, 'B', { resistances: ['slashing'] });
    expect(powerReport(resist).enemies.threatType).toBe('slashing');
    expect(powerReport(resist).enemies.ehp).toBeCloseTo(powerReport(base).enemies.ehp * 2);
    const vuln = patch(base, 'B', { vulnerabilities: ['slashing'] });
    expect(powerReport(vuln).enemies.ehp).toBeCloseTo(powerReport(base).enemies.ehp / 2);
  });

  it('menzilli pay, uçan pay, hız, AC ve kontrol/iyileştirme', () => {
    const s = setup('Düz', {
      A: { weaponOptions: [bow], fly: 60 }, C: { weaponOptions: [sword], ac: 18 },
      B: { weaponOptions: [sword], spellNames: ['Hold Person', 'Cure Wounds'], spellSlots: [2, 2, 0, 0, 0, 0, 0, 0, 0], spellSaveDc: 13, spellMod: 3 },
    });
    const r = powerReport(s);
    expect(r.party.rangedShare).toBeCloseTo(0.5);
    expect(r.party.flyShare).toBe(0.5);
    expect(r.party.speedFt).toBe(45);
    expect(r.party.ac).toBeCloseTo(15);
    expect(r.enemies.control).toBeGreaterThan(0);
    expect(r.enemies.heal).toBeGreaterThan(0);
    expect(r.party.control).toBe(0);
  });

  it('alan büyüsü beklenen hedef sayısıyla; yerde/ölü/masum sayılmaz', () => {
    const one = setup('Düz', { B: { spellNames: ['Fireball'], spellSlots: [0, 0, 2, 0, 0, 0, 0, 0, 0], spellSaveDc: 15 } });
    const fire = powerReport(one).enemies.dpr;
    expect(fire).toBeGreaterThan(0);
    const down = patch(one, 'C', { hp: 0, life: 'dying' });
    expect(powerReport(down).party.count).toBe(1);
    // Tek hedef kaldı: alan çarpanı 1'e iner.
    expect(powerReport(down).enemies.dpr).toBeCloseTo(fire / 2);
    const civ = patch(one, 'A', { civilian: true });
    expect(powerReport(civ).party.count).toBe(1);
  });

  it('saf: durumu değiştirmez, aynı durumda aynı nesne; boş taraf sınırda', () => {
    const s = setup('Düz', { A: { weaponOptions: [sword] }, B: { weaponOptions: [sword] }, C: { weaponOptions: [sword] } });
    const before = JSON.stringify(s);
    const r = powerReport(s);
    expect(JSON.stringify(s)).toBe(before);
    expect(powerReport(s)).toBe(r);
    const none = patch(s, 'B', { hp: 0, life: 'dead' });
    expect(powerReport(none).ratio.party).toBe(10);
    expect(powerReport(none).ttk.party).toBe(0);
    const harmless = setup('Düz', {});
    expect(powerReport(harmless).ratio.party).toBe(1);
    expect(mk('X').weaponOptions).toEqual([]);
  });

  it('senaryo kurulumunda sonlu değerler; YZ kararı rapordan etkilenmez', () => {
    const sc = SCENARIOS.find((x) => x.id === 'kale');
    if (!sc) throw new Error('kale yok');
    const state = setupBattle(sc, seeded(1), 3);
    const cmd0 = JSON.stringify(chooseCommand(state));
    const r = powerReport(state);
    for (const v of [r.party.dpr, r.enemies.dpr, r.party.ehp, r.enemies.ehp, r.ratio.party, r.party.contactTurns]) expect(Number.isFinite(v)).toBe(true);
    expect(r.party.count).toBeGreaterThan(0);
    expect(r.enemies.count).toBeGreaterThan(0);
    expect(JSON.stringify(chooseCommand(state))).toBe(cmd0);
  });
});
