/** Görev UC-ALT-SINIF (228): Dans Koleji: eş (dost/düşman), yer değiştirme, Ritim, Tempo Ver, Büyük Final; 227'de yok; replay aynı. */
import { describe, expect, it } from 'vitest';
import { dansYolu, ritimOf } from './imzaDans';
import { replay } from './reduce';
import { sword } from './fixtures';
import { UC_VERSION } from './ucAltSinifSurum';
import { findSubclass } from '../rules/subclasses';
import { iyi, mid, olay, secenek, ucSahne, type Sahne } from './ucKit';
import type { ActiveEffect, Combatant, Command } from './types';

const K = (f: string) => `imza:imza_dans/${f}`;
const S = (lv: number, o: Sahne = {}) => ucSahne('bard', 'imza_dans', lv, o);
const F = (f: string, x: object = {}): Command => ({ type: 'use_feature', actorId: 'A', feature: K(f), ...x } as Command);
const yuru = (...p: Array<[number, number]>): Command => ({ type: 'move', actorId: 'A', to: { col: p[0]![0], row: p[0]![1] } } as Command);
const ritimsiz = (c: Combatant): ActiveEffect[] => (c.effects ?? []).filter((e) => e.name !== 'Ritim');
const ritim = (n: number): ActiveEffect => ({ id: `${K('rhythm')}:A`, name: 'Ritim', sourceId: 'A', ritim: n, dice: { on: ['attack'], die: String(n), sign: 1 }, until: 99999 } as ActiveEffect);

describe('Dans Koleji', () => {
  it('ad, özellikler, seviyeler; 226 savaşta düğme yok', () => {
    const s = findSubclass('bard', 'imza_dans');
    expect(s?.name).toEqual({ tr: 'Dans Koleji', en: 'College of the Whirl' });
    expect(s?.features.map((f) => [f.level, f.name.tr])).toEqual([[3, 'Eş'], [3, 'Sahne Silahları'], [3, 'Ritim'], [6, 'Tempo Ver'], [6, 'Extra Attack'], [14, 'Büyük Final']]);
    const say = (lv: number, surum?: number) => (S(lv, surum ? { surum } : {}).c('A').features ?? []).filter((f) => f.key.startsWith('imza:')).length;
    expect([say(3), say(6), say(14), say(14, UC_VERSION - 1)]).toEqual([3, 4, 5, 0]);
  });

  it('3: dost eşle yer değiştirir: 5 ft hareket, turda bir, fırsat saldırısı yok, 30 ft; eş tek', () => {
    const r = S(3);
    expect(r.hata(F('swap-places'))).toMatch(/Dost eşin yok/);
    r.do(F('partner-ally', { targetId: 'C' }));
    expect(r.c('A').resources.imzaDansEs).toBe(1); // yeterlilik 2, biri harcandı
    const ev = r.do(F('swap-places'));
    expect(r.c('A').pos).toEqual({ col: 3, row: 3 });
    expect(r.c('C').pos).toEqual({ col: 5, row: 3 });
    expect(r.c('A').movementUsed).toBe(1);
    expect(olay(ev, 'attack_resolved')).toEqual([]);
    expect(r.hata(F('swap-places'))).toMatch(/turda bir kez/);
    expect(replay(r.events)).toEqual(r.state);
    // Uzaktaki eş ve biten hareket.
    r.tur();
    r.koy('C', { pos: { col: 14, row: 6 } });
    expect(r.hata(F('swap-places'))).toMatch(/30 ft/);
    r.koy('C', { pos: { col: 5, row: 3 } }); r.koy('A', { movementUsed: 6 });
    expect(r.hata(F('swap-places'))).toMatch(/hareket/);
  });

  it('3: düşman eş WIS kurtulması; tutmazsa başkasına saldırısı dezavantajlı, sana değil; yeni eş eskisini bitirir', () => {
    const r = S(3);
    r.do(F('partner-ally', { targetId: 'C' }));
    r.taze();
    r.do(F('partner-foe', { targetId: 'B' }));
    expect(r.c('C').effects?.some((e) => e.name === 'Dans Eşi') ?? false).toBe(false);
    expect(r.c('B').effects?.find((e) => e.name === 'Dans Eşi')?.tauntBy).toBe('A');
    r.koy('C', { pos: { col: 7, row: 3 } });
    r.sira('B');
    const vur = (t: string) => olay(r.do({ type: 'attack', actorId: 'B', targetId: t, option: sword }), 'attack_resolved')[0]!.mode;
    expect(vur('C')).toBe('disadvantage');
    r.taze('B');
    expect(vur('A')).toBe('normal');
    const r2 = S(3, { foes: [{ id: 'B', saves: iyi }] });
    r2.do(F('partner-foe', { targetId: 'B' }));
    expect(r2.c('B').effects ?? []).toEqual([]);
  });

  it('3: Ritim: turda 15 ft yürüyünce +1 (turda bir, en çok 3), saldırı zarına eklenir, yürümeyen tur 1 düşürür', () => {
    // GLARGIN-MIDE (229): savaş 1 Ritimle başlar; yürümeyen tur sıfırlamaz, 1 düşürür.
    const r = S(3, { foes: [{ id: 'B', pos: null }], yer: { B: { col: 14, row: 0 }, C: { col: 14, row: 6 } } });
    r.do(yuru([7, 3]));
    expect([dansYolu(r.state, r.c('A')), ritimOf(r.c('A'))]).toEqual([10, 1]);
    r.do(yuru([8, 3]));
    expect(ritimOf(r.c('A'))).toBe(2);
    r.do(yuru([11, 3]));
    expect(ritimOf(r.c('A'))).toBe(2);
    for (const x of [8, 5, 8]) { r.tur(); r.do(yuru([x, 3])); }
    expect(ritimOf(r.c('A'))).toBe(3);
    r.koy('B', { pos: { col: 9, row: 3 } });
    const a = olay(r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: secenek(r.c('A'), 'dagger') }, mid), 'attack_resolved')[0]!;
    expect(a.bonusDice?.find((b) => b.label === 'Ritim')).toMatchObject({ value: 3 });
    expect(replay(r.events)).toEqual(r.state);
    r.tur();
    r.do({ type: 'end_turn', actorId: 'A' });
    expect(ritimOf(r.c('A'))).toBe(2);
  });

  it('6: Tempo Ver: 3 Ritim, dost eşe kullanımsız Bardic Inspiration', () => {
    const r = S(6);
    r.do(F('partner-ally', { targetId: 'C' })); r.taze();
    expect(r.hata(F('give-tempo'))).toMatch(/3 Ritim/);
    r.koy('A', { effects: [...ritimsiz(r.c('A')), ritim(3)] });
    const once = r.c('A').resources.bardicInspiration;
    r.do(F('give-tempo'));
    expect(r.c('C').effects?.some((e) => e.inspire)).toBe(true);
    expect([r.c('A').resources.bardicInspiration, ritimOf(r.c('A')), r.c('A').economy.bonus]).toEqual([once, 0, true]);
    expect(replay(r.events)).toEqual(r.state);
  });

  it('14: Büyük Final: Ritim başına 2d8 Psychic + Prone, başaran yarım ve ayakta; dost etkilenmez; uzun dinlenmede bir', () => {
    const r = S(14, { foes: [{ id: 'B' }, { id: 'B1', saves: iyi }] });
    r.koy('A', { effects: ritimsiz(r.c('A')) });
    expect(r.hata(F('grand-finale'))).toMatch(/Ritim/);
    r.koy('A', { effects: [...ritimsiz(r.c('A')), ritim(3)] });
    const ev = olay(r.do(F('grand-finale'), mid), 'save_resolved');
    const [b, b1] = ['B', 'B1'].map((id) => ev.find((e) => e.targetId === id)!);
    expect(b!.damageRolls).toHaveLength(6);
    expect(b1!.appliedDamage).toBe(Math.floor(b!.appliedDamage / 2));
    expect([r.c('B').conditions.includes('Prone'), r.c('B1').conditions.includes('Prone'), r.c('C').hp, ritimOf(r.c('A'))]).toEqual([true, false, 60, 0]);
    r.taze(); r.koy('A', { effects: [ritim(1)] });
    expect(r.hata(F('grand-finale'))).not.toBeNull();
    expect(replay(r.events)).toEqual(r.state);
  });
});
