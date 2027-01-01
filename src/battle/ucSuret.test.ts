/** Görev UC-ALT-SINIF (228): Binbir Suret: Ödünç Yüz, Kandırma, hep hazır büyüler, Yanlış Kişi, Kimliksiz, Gerçek Suret; 227'de yok. */
import { describe, expect, it } from 'vitest';
import { kandirilmis } from './imzaSuret';
import { replay } from './reduce';
import { sword } from './fixtures';
import { UC_VERSION } from './ucAltSinifSurum';
import { deriveStats } from '../rules/stats';
import { high, iyi, mid, olay, secenek, ucSahne, ucSheet, type Sahne } from './ucKit';
import type { BattleState, Command } from './types';

const K = (f: string) => `imza:imza_binbir_suret/${f}`;
const S = (lv: number, o: Sahne = {}) => ucSahne('warlock', 'imza_binbir_suret', lv, o);
const F = (f: string, x: object = {}): Command => ({ type: 'use_feature', actorId: 'A', feature: K(f), ...x } as Command);
const vur = (r: ReturnType<typeof S>, who: string, t: string, rng = high) => r.do({ type: 'attack', actorId: who, targetId: t, option: who === 'A' ? secenek(r.c('A'), 'dagger') : sword } as Command, rng);

describe('Binbir Suret', () => {
  it('3: Deception ve Insight yetkinliği; hep hazır büyüler 3, 7, 9; 226 savaşta düğme yok', () => {
    const d = deriveStats(ucSheet('warlock', 'imza_binbir_suret', 3));
    expect(d.proficiency).toBe(2);
    const b = (lv: number) => S(lv).c('A').spellNames;
    expect(b(3)).toEqual(expect.arrayContaining(['Disguise Self', 'Alter Self', 'Invisibility', 'Detect Thoughts']));
    expect(b(3)).not.toContain('Polymorph');
    expect(b(7)).toEqual(expect.arrayContaining(['Polymorph', 'Greater Invisibility']));
    expect(b(9)).toEqual(expect.arrayContaining(['Mislead', 'Dominate Person']));
    expect((S(14, { surum: UC_VERSION - 1 }).c('A').features ?? []).some((f) => f.key.startsWith('imza:'))).toBe(false);
  });

  it('3: Ödünç Yüz: gördüğün herhangi biri, sınırsız, CHA kontrolleri avantajlı', () => {
    const r = S(3);
    for (const t of ['C', 'B']) { r.do(F('borrowed-face', { targetId: t })); r.taze(); }
    const y = (r.c('A').effects ?? []).filter((e) => e.name.startsWith('Ödünç Yüz'));
    expect(y).toHaveLength(1);
    expect([y[0]!.name, y[0]!.checkAdv]).toEqual(['Ödünç Yüz (B)', ['cha']]);
  });

  it('3: Kandırma: sana saldıramaz, dostuna saldırır; sen vurunca (ıskada da) biter, dostunun vuruşu bitirmez', () => {
    const r = S(3, { yer: { C: { col: 6, row: 2 } } });
    r.do(F('beguile', { targetId: 'B' }));
    expect(kandirilmis(r.c('B'), 'A')).toBe(true);
    r.sira('C'); vur(r, 'C', 'B');
    expect(kandirilmis(r.c('B'), 'A')).toBe(true);
    r.sira('B');
    expect(r.hata({ type: 'attack', actorId: 'B', targetId: 'A', option: sword })).not.toBeNull();
    vur(r, 'B', 'C');
    r.sira('A');
    vur(r, 'A', 'B', () => 0.01);
    expect(kandirilmis(r.c('B'), 'A')).toBe(false);
    expect(replay(r.events)).toEqual(r.state);
    const r2 = S(3, { foes: [{ id: 'B', saves: iyi }] });
    r2.do(F('beguile', { targetId: 'B' }));
    expect(kandirilmis(r2.c('B'), 'A')).toBe(false);
  });

  it('3: Kandırma kurtulmalı büyü hasarında da biter', () => {
    const r = S(3, { hero: { spellNames: ['Sacred Flame'] } });
    r.do(F('beguile', { targetId: 'B' }));
    r.do({ type: 'cast_spell', actorId: 'A', spellName: 'Sacred Flame', targetId: 'B' });
    expect(kandirilmis(r.c('B'), 'A')).toBe(false);
  });

  it('6: ilk turda saldırılar avantajlı (5. seviyede değil, 2. turda değil)', () => {
    const kip = (lv: number, tur2 = false) => { const r = S(lv); if (tur2) r.tur(); return olay(vur(r, 'A', 'B', mid), 'attack_resolved')[0]!.mode; };
    expect([kip(5), kip(6), kip(6, true)]).toEqual(['normal', 'advantage', 'normal']);
  });

  it('6: Yanlış Kişi: isabet 5 ft içindeki başka düşmana döner; yanında başka düşman yoksa dönmez; kısa dinlenmede bir', () => {
    const r = S(6, { foes: [{ id: 'B' }, { id: 'B1' }], hero: { ac: 5 } });
    r.sira('B');
    const hp = r.c('A').hp;
    vur(r, 'B', 'A');
    expect(r.c('A').hp).toBe(hp);
    expect(r.c('B1').hp).toBeLessThan(200);
    expect([r.c('B').hp, r.c('A').resources.imzaYanlisKisi]).toEqual([200, 0]);
    r.taze('B'); vur(r, 'B', 'A');
    expect(r.c('A').hp).toBeLessThan(hp);
    expect(replay(r.events)).toEqual(r.state);
    const t = S(6, { hero: { ac: 5 } });
    t.sira('B'); vur(t, 'B', 'A');
    expect(t.c('A').hp).toBeLessThan(hp);
  });

  it('10: Kimliksiz: Charmed bağışıklığı; kandırılana ilk vuruş avantajlı ve +3d8 Psychic, ikincisi değil (büyü ışını da)', () => {
    const r = S(10, { hero: { attacksPerAction: 2 } });
    r.tur();
    r.do(F('beguile', { targetId: 'B' }));
    const a1 = olay(vur(r, 'A', 'B'), 'attack_resolved')[0]!, a2 = olay(vur(r, 'A', 'B'), 'attack_resolved')[0]!;
    expect([a1.mode, a1.extra?.find((x) => x.label === 'Kimliksiz')?.rolls.length, a2.mode, a2.extra?.some((x) => x.label === 'Kimliksiz') ?? false]).toEqual(['advantage', 3, 'normal', false]);
    const q = S(10, { hero: { spellNames: ['Eldritch Blast'] }, yer: { B: { col: 8, row: 3 } } });
    q.tur();
    q.do(F('beguile', { targetId: 'B' }));
    const isin = olay(q.do({ type: 'cast_spell', actorId: 'A', spellName: 'Eldritch Blast', targetId: 'B' }, high), 'attack_resolved');
    expect(isin.map((e) => [e.mode, e.extra?.some((x) => x.label === 'Kimliksiz') ?? false])).toEqual([['advantage', true], ['normal', false]]);
    expect(r.c('A').effects?.find((e) => e.name === 'Kimliksiz')?.immune ?? (r.c('A') as { conditionImmunities?: string[] }).conditionImmunities).toContain('Charmed');
  });

  it('14: Gerçek Suret: 8d10 Psychic + Frightened (tur sonunda yeniden dener), başaran yarım; uzun dinlenmede bir', () => {
    const r = S(14);
    const e = olay(r.do(F('true-visage', { targetId: 'B' })), 'save_resolved')[0]!;
    expect(e.damageRolls).toHaveLength(8); // GLARGIN-MIDE (229): 4d10 → 8d10
    const korku = (s: BattleState) => (s.combatants.B?.effects ?? []).some((x) => x.name === 'Gerçek Suret') || !!s.combatants.B?.conditions.includes('Frightened');
    expect(korku(r.state)).toBe(true);
    r.koy('B', { saves: iyi });
    r.sira('B'); r.do({ type: 'end_turn', actorId: 'B' });
    expect(korku(r.state)).toBe(false);
    r.sira('A');
    expect(r.hata(F('true-visage', { targetId: 'B' }))).not.toBeNull();
    const y = S(14, { foes: [{ id: 'B', saves: iyi }] });
    expect(olay(y.do(F('true-visage', { targetId: 'B' })), 'save_resolved')[0]!.appliedDamage).toBe(Math.floor(e.appliedDamage / 2));
    expect(korku(y.state)).toBe(false);
  });
});
