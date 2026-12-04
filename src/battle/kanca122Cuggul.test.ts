/**
 * Görev KANCA-122 B1: Cuggul Korucusu (`imza_ciftci`, eski Çiftçi). Ad ve eski ad, Ağ Bilgisi uzmanlığı, 122'de yeni eylemler
 * (Kök Sal, Savunma Sporu, Ağın Sezgisi, Ağla Bir), 121 kaydında eski mekanik (Hasat: Orakla; yeni özellik yok); replay aynı.
 */
import { describe, it, expect } from 'vitest';
import { execute } from './commands';
import { combatantFromSheet, startBattle } from './create';
import { replay } from './reduce';
import { GM, P1, mk, sword } from './fixtures';
import { blankCharacter } from '../rules/builder';
import { deriveStats, type CharacterSheet } from '../rules/stats';
import { findSubclass } from '../rules/subclasses';
import { defensiveSporeEvents } from './imza122';
import { KANCA122_VERSION } from './kanca122Surum';
import { auraTriggerEvents } from './auraCore';
import type { Rng } from '../rules/dice';
import type { BattleEvent, BattleState, Combatant, Command } from './types';

const low: Rng = () => 0.01;
const mid: Rng = () => 0.5;
const OLD = KANCA122_VERSION - 1;
const sheet = (level: number, sub = 'imza_ciftci'): CharacterSheet => ({
  ...blankCharacter('cg').sheet, name: 'Korucu', raceId: 'human', classId: 'ranger', subclassId: sub, level, gender: 'kadin',
  baseScores: { str: 14, dex: 16, con: 14, int: 12, wis: 16, cha: 10 }, weapons: [{ name: 'Shortsword' }], skills: ['nature', 'survival', 'perception'],
});
const hero = (level: number) => combatantFromSheet(sheet(level), { id: 'A', ownerId: 'p1' });

function arena(level: number, opts: { kuralSurumu?: number; foes?: number } = {}) {
  const foes = Array.from({ length: opts.foes ?? 1 }, (_, i) => mk(i ? `B${i}` : 'B', { side: 'enemies', hp: 60, maxHp: 60, monsterId: 'bandit',
    saves: { str: -5, dex: -5, con: -5, int: -5, wis: -5, cha: -5 }, weaponOptions: [sword] }));
  const s0 = startBattle('cg', 'd-z-zemin', [hero(level), mk('C', { ownerId: 'p1', hp: 10, maxHp: 30 }), ...foes], () => 0.5, {
    map: { id: 'col' }, ...(opts.kuralSurumu ? { kuralSurumu: opts.kuralSurumu } : {}) }).state;
  const combatants = { ...s0.combatants };
  const place: Record<string, { col: number; row: number }> = { A: { col: 3, row: 3 }, C: { col: 3, row: 4 }, B: { col: 4, row: 3 }, B1: { col: 4, row: 4 } };
  for (const [id, p] of Object.entries(place)) if (combatants[id]) combatants[id] = { ...(combatants[id] as Combatant), pos: p };
  const state: BattleState = { ...s0, status: 'active', order: Object.keys(combatants), turnIndex: 0, combatants,
    map: { ...(s0.map as NonNullable<BattleState['map']>), tiles: Array.from({ length: 7 }, () => '.'.repeat(15)) } };
  const run = {
    state, events: [{ type: 'battle_started', state } as BattleEvent],
    do(cmd: Command, rng: Rng = mid, gm = false) {
      const r = execute(run.state, cmd, gm ? GM : P1, rng);
      if (!r.ok) throw new Error(r.error);
      run.state = r.state; run.events.push(...r.events);
      return r.events;
    },
    try: (cmd: Command, rng: Rng = mid) => execute(run.state, cmd, P1, rng),
    c: (id: string) => run.state.combatants[id] as Combatant,
    bonus: () => { run.state = { ...run.state, combatants: { ...run.state.combatants, A: { ...run.c('A'), economy: { ...run.c('A').economy, bonus: false } } } }; },
  };
  return run;
}
const use = (feature: string, targetId?: string): Command => ({ type: 'use_feature', actorId: 'A', feature, ...(targetId ? { targetId } : {}) });
const keys = (c: Combatant) => (c.features ?? []).map((f) => f.key).filter((k) => k.startsWith('imza:imza_ciftci/'));

describe('KANCA-122 B1: Cuggul Korucusu', () => {
  it('ad Cuggul Korucusu / Cuggul Warden, eski ad kayıtta; kimlik aynı', () => {
    const sub = findSubclass('ranger', 'imza_ciftci');
    expect(sub?.name).toEqual({ tr: 'Cuggul Korucusu', en: 'Cuggul Warden' });
    expect(sub?.eskiAd).toEqual({ tr: 'Çiftçi', en: 'Farmer' });
    expect(sub?.features.map((f) => f.name.tr)).toEqual(['Ağ Bilgisi', 'Spor Kesesi', 'Savunma Sporu', 'Spor Bulutu', 'Mantar Kanı', 'Olgun Spor', 'Ağın Sezgisi', 'Ağla Bir']);
  });
  it('Ağ Bilgisi: Nature uzmanlığı (yeterlilik iki kat), 3. seviyeden', () => {
    const s3 = deriveStats(sheet(3));
    const hunter = deriveStats(sheet(3, 'hunter'));
    expect(s3.skills.nature).toBe(1 + 2 * 2);
    expect(hunter.skills.nature).toBe(1 + 2);
    expect(deriveStats(sheet(2)).skills.nature).toBe(1 + 2);
  });
  it('122: Kök Sal var, Hasat: Orakla yok; 121: tersi', () => {
    expect(keys(arena(7).c('A'))).toContain('imza:imza_ciftci/root');
    expect(keys(arena(7).c('A'))).not.toContain('imza:imza_ciftci/scythe');
    const old = arena(7, { kuralSurumu: OLD }).c('A');
    expect(keys(old)).toContain('imza:imza_ciftci/scythe');
    expect(keys(old)).not.toContain('imza:imza_ciftci/root');
    expect(keys(arena(15, { kuralSurumu: OLD }).c('A'))).not.toContain('imza:imza_ciftci/one-with-web');
  });
  it('121 kaydı: eski Hasat: Orakla çalışır (DEX kurtulması, kesme hasarı), Savunma Sporu yok; replay aynı', () => {
    const r = arena(7, { kuralSurumu: OLD });
    r.do(use('imza:imza_ciftci/scythe'), low);
    expect(r.c('B').hp).toBeLessThan(60);
    expect(r.events.some((e) => e.type === 'save_resolved' && e.ability === 'dex' && e.damageType === 'slashing')).toBe(true);
    expect(r.try(use('imza:imza_ciftci/root')).ok).toBe(false);
    expect(replay(r.events)).toEqual(r.state);
  });
  it('Şifa Sporu ve Zehir Sporu (eski Başak/Mantar) aynı mekanik, yeni adlar', () => {
    const r = arena(7);
    r.do(use('imza:imza_ciftci/grain', 'C'));
    expect(r.c('C').hp).toBeGreaterThan(10);
    r.bonus();
    r.do(use('imza:imza_ciftci/fungus', 'B'));
    expect(r.c('B').effects?.some((e) => e.name === 'Zehir Sporu' && e.speedMult === 0.5)).toBe(true);
    expect(replay(r.events)).toEqual(r.state);
  });
  it('Kök Sal: bitişik düşman STR kurtulamazsa Restrained (2 spor), hasar yok', () => {
    const r = arena(7, { foes: 2 });
    const n0 = r.c('A').resources.imzaUrun ?? 0;
    r.do(use('imza:imza_ciftci/root'), low);
    for (const id of ['B', 'B1']) {
      expect(r.c(id).effects?.some((e) => e.name === 'Kök Sal' && e.grants?.includes('Restrained'))).toBe(true);
      expect(r.c(id).hp).toBe(60);
    }
    expect(r.c('A').resources.imzaUrun).toBe(n0 - 2);
    expect(replay(r.events)).toEqual(r.state);
  });
  it('Savunma Sporu (122): yakın dövüş isabeti hasarında tepki + 1 spor; saldıran CON kurtulamazsa 1 tur Poisoned', () => {
    const r = arena(7);
    const n0 = r.c('A').resources.imzaUrun ?? 0;
    const ev = defensiveSporeEvents(r.state, 'A', 'B', low);
    expect(ev.some((e) => e.type === 'reaction_used' && e.actorId === 'A')).toBe(true);
    expect(ev.some((e) => e.type === 'feature_used' && e.feature === 'imzaUrun' && e.remaining === n0 - 1)).toBe(true);
    const fx = ev.find((e) => e.type === 'effect_added') as Extract<BattleEvent, { type: 'effect_added' }>;
    expect(fx.targetId).toBe('B');
    expect(fx.effect.grants).toEqual(['Poisoned']);
    expect(fx.effect.until).toBe(r.state.round + 1);
    // 121: yok; 3. seviye: yok.
    expect(defensiveSporeEvents(arena(7, { kuralSurumu: OLD }).state, 'A', 'B', low)).toEqual([]);
    expect(defensiveSporeEvents(arena(3).state, 'A', 'B', low)).toEqual([]);
  });
  it('Savunma Sporu uçtan uca: düşmanın yakın dövüş isabeti tepkiyi tetikler; replay aynı', () => {
    const r = arena(7);
    r.state = { ...r.state, turnIndex: r.state.order.indexOf('B') };
    r.events = [{ type: 'battle_started', state: r.state } as BattleEvent];
    const ev = r.do({ type: 'attack', actorId: 'B', targetId: 'A', option: sword }, () => 0.9, true);
    const hit = ev.find((e) => e.type === 'attack_resolved') as Extract<BattleEvent, { type: 'attack_resolved' }>;
    expect(hit.hit).toBe(true);
    expect(ev.some((e) => e.type === 'reaction_used' && e.actorId === 'A' && e.reaction === 'imza-savunma-sporu')).toBe(true);
    expect(replay(r.events)).toEqual(r.state);
  });
  it('Ağın Sezgisi (122, 11. seviye): 30 ft Tremorsense; 121 ve 7. seviyede yok', () => {
    expect(arena(11).c('A').senses?.tremorsense).toBe(30);
    expect(arena(11, { kuralSurumu: OLD }).c('A').senses?.tremorsense ?? 0).toBe(0);
    expect(arena(7).c('A').senses?.tremorsense ?? 0).toBe(0);
  });
  it('Ağla Bir (122, 15. seviye): seninle yürüyen 15 ft aura; düşmana tur başı CON (2d6 zehir + Poisoned), dosta 1d8 iyileşme', () => {
    const r = arena(15);
    r.do(use('imza:imza_ciftci/one-with-web'));
    const fx = r.c('A').effects?.find((e) => e.name === 'Ağla Bir');
    expect(fx?.auras?.map((a) => a.radius)).toEqual([3, 3]);
    expect(r.c('A').resources.imzaAglaBir).toBe(0);
    const foe = auraTriggerEvents(r.state, 'B', 'turnStart', low);
    expect(foe.some((e) => e.type === 'effect_added' && e.targetId === 'B' && e.effect.grants?.includes('Poisoned'))).toBe(true);
    expect(foe.some((e) => e.type === 'map_effect' && e.targetId === 'B' && !!e.damage)).toBe(true);
    const ally = auraTriggerEvents(r.state, 'C', 'turnStart', mid);
    expect(ally.some((e) => e.type === 'healed' && e.targetId === 'C' && e.amount > 0)).toBe(true);
    expect(replay(r.events)).toEqual(r.state);
  });
});
