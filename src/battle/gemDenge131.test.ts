/**
 * Görev GEM-KADIM-DENGE (kural sürümü 131): taş ejderha imzalarının denge katmanı (`data/gem-imza.json` `s131`). Her hat;
 * 130 savaşı 130 değerleriyle aynen.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { mk } from './fixtures';
import { execute, startBattle } from './index';
import { setDefaultRuleVersion } from './create';
import { CURRENT_RULES } from './ruleVersion';
import { GEM_DENGE_VERSION } from './gemDengeSurum';
import { gemFx131, gemFxId, gemSpec, GEM_IMZA_ID } from './gemImzaCore';
import { abilitiesOf } from './monsterAbilities';
import { auraResistOf, syncAuras } from './auras';
import { chooseCommand } from './ai';
import { freeShapeArea, freeShapeOf } from './freeShape';
import { spells } from '../data';
import type { Offset } from '../rules/hex';
import type { BattleEvent, BattleState, Combatant, Command } from './types';

const V = GEM_DENGE_VERSION;
const H = (col: number, row = 3): Offset => ({ col, row });
const ground = () => Array.from({ length: 7 }, () => '.'.repeat(15));
const BITE = [{ name: 'Bite', bonus: 30, damageDice: '2d10+10', damageType: 'piercing', repeat: 1, ranged: false, reachFt: 10, text: 'Bite' }] as never;
const sword = { label: 'Longsword', attackBonus: 30, damage: '1d8+4', damageType: 'slashing', ranged: false, spell: false, tag: 'longsword' } as never;
const GM = { playerId: 'gm', isGm: true };
const P1 = { playerId: 'p1', isGm: false };
const DRAGON = (id: string, extra: Partial<Combatant> = {}) => mk('D', { side: 'enemies', monsterId: id, attacks: BITE, hp: 400, maxHp: 400, size: 'L', ...extra } as Partial<Combatant>);
const PC = (extra: Partial<Combatant> = {}) => mk('F', { ownerId: 'p1', weaponOptions: [sword], hp: 300, maxHp: 300, ...extra } as Partial<Combatant>);

function field(ver: number, dragon: Combatant, pc = PC(), fPos = H(7)): BattleState {
  const s = startBattle('g131', 'l-kavurucu-s-cak', [dragon, pc], () => 0.5, {
    kuralSurumu: ver, map: { id: 'col', variantId: 'gunduz', ruleToggles: { darkness: false, trap: false } },
  } as never).state;
  const combatants = { ...s.combatants, D: { ...(s.combatants.D as Combatant), pos: H(8) }, F: { ...(s.combatants.F as Combatant), pos: fPos } };
  return syncAuras({ ...s, status: 'active', order: ['D', 'F'], turnIndex: 0, combatants,
    map: { ...(s.map as NonNullable<BattleState['map']>), tiles: ground(), objects: [] } });
}
const of = (s: BattleState, id: string) => s.combatants[id] as Combatant;
const ok = (r: ReturnType<typeof execute>): { state: BattleState; events: BattleEvent[] } => { if (!r.ok) throw new Error(r.error); return r; };
const imza: Command = { type: 'monster_ability', actorId: 'D', abilityId: GEM_IMZA_ID };
const bite: Command = { type: 'monster_attack', actorId: 'D', targetId: 'F', attackIndex: 0 };
const endD: Command = { type: 'end_turn', actorId: 'D' };
const atkF = { type: 'attack', actorId: 'F', targetId: 'D', option: sword } as Command;
const endF: Command = { type: 'end_turn', actorId: 'F' };
const hasFx = (s: BattleState, id: string, fx: string) => !!of(s, id).effects?.some((e) => e.id === fx);

afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('GEM-KADIM-DENGE (131): veri katmanı', () => {
  it('s131 yalnız 131+ savaşta birleşir', () => {
    expect(gemSpec({ kuralSurumu: V - 1 }, { monsterId: 'gammawyrm' })).toMatchObject({ auraFt: 60, recharge: 5 });
    expect(gemSpec({ kuralSurumu: V }, { monsterId: 'gammawyrm' })).toMatchObject({ auraFt: 20, recharge: 6, kalkan: 10 });
    expect(gemSpec({ kuralSurumu: V - 1 }, { monsterId: 'gammawyrm' })).toMatchObject({ kalkan: 200 });
    expect([2, 5, 50, 10]).toEqual(['gamlet', 'gammyr', 'gammadrake', 'gammawyrm'].map((id) => gemSpec({ kuralSurumu: V }, { monsterId: id })?.kalkan));
    expect(gemSpec({ kuralSurumu: V }, { monsterId: 'sigmawyrm' })).toMatchObject({ yansitma: 0.8, konumGizli: true });
    expect(gemSpec({ kuralSurumu: V }, { monsterId: 'omegawyrm' })?.canCarpani).toBe(1.6);
    expect(gemSpec({ kuralSurumu: V }, { monsterId: 'deltawyrm' })).toMatchObject({ canCarpani: 1.3, dalisZar: '4d6' });
    expect(gemSpec({ kuralSurumu: V - 1 }, { monsterId: 'omegawyrm' })?.canCarpani).toBeUndefined();
    expect(gemSpec({ kuralSurumu: V }, { monsterId: 'omegawyrm' })).toMatchObject({ kazi: 'derin', tekTur: true, zorunlu: true });
    expect(gemSpec({ kuralSurumu: V }, { monsterId: 'omegadrake' })).toMatchObject({ kazi: 'derin' });
    expect(gemSpec({ kuralSurumu: V }, { monsterId: 'omegadrake' })?.tekTur).toBeUndefined();
  });
});

describe('Kadim can çarpanı (131)', () => {
  it('savaş başında bir kez; 130 aynen', () => {
    const at = (ver: number) => of(startBattle('g131c', 'l-kavurucu-s-cak', [DRAGON('omegawyrm', { hp: 500, maxHp: 500 }), PC()], () => 0.5, { kuralSurumu: ver } as never).state, 'D');
    expect(at(V)).toMatchObject({ hp: 800, maxHp: 800, gemCan: true });
    expect(at(V - 1)).toMatchObject({ hp: 500, maxHp: 500 });
  });
});

describe('Gamma: aura 5/10/15/20 ft, Recharge 6', () => {
  it('aura yarıçapı küçüldü; Recharge 6', () => {
    const at10 = (ver: number) => of(field(ver, DRAGON('gamlet'), PC({ hp: 100 }), H(6)), 'F').auraNoHeal;
    expect(at10(V - 1)).toBe(true);
    expect(at10(V)).toBeFalsy();
    expect(of(field(V, DRAGON('gamlet'), PC({ hp: 100 })), 'F').auraNoHeal).toBe(true);
    expect(of(field(V, DRAGON('gammyr'), PC({ hp: 100 }), H(6)), 'F').auraNoHeal).toBe(true);
    const ab = (ver: number) => abilitiesOf(field(ver, DRAGON('gammadrake')), of(field(ver, DRAGON('gammadrake')), 'D')).find((a) => a.id === GEM_IMZA_ID);
    expect(ab(V - 1)?.recharge).toBe(5);
    expect(ab(V)?.recharge).toBe(6);
  });
});

describe('Sigma: konum gizleme', () => {
  it('görünmez ve yeri açık değilken hedef seçilemez; saldırınca sonraki kendi turuna dek açık', () => {
    const r = ok(execute(field(V, DRAGON('sigmawyrm')), imza, GM, () => 0.5));
    const e1 = ok(execute(r.state, endD, GM, () => 0.5));
    const blocked = execute(e1.state, atkF, P1, () => 0.5);
    expect(blocked.ok).toBe(false);
    // 130: hedeflenebilir (yalnız dezavantaj).
    const r130 = ok(execute(field(V - 1, DRAGON('sigmawyrm')), imza, GM, () => 0.5));
    expect(execute(ok(execute(r130.state, endD, GM, () => 0.5)).state, atkF, P1, () => 0.5).ok).toBe(true);
    // Saldırdı: yeri açık, parti hedefler.
    const a = ok(execute(r.state, bite, GM, () => 0.5));
    expect(hasFx(a.state, 'D', gemFx131('acik', 'D'))).toBe(true);
    const e2 = ok(execute(a.state, endD, GM, () => 0.5));
    const hit = ok(execute(e2.state, atkF, P1, () => 0.5));
    expect(of(hit.state, 'D').conditions).toContain('Invisible');
    // Sigma'nın sonraki tur başında yeniden gizli.
    const e3 = ok(execute(hit.state, endF, P1, () => 0.5));
    expect(hasFx(e3.state, 'D', gemFx131('acik', 'D'))).toBe(false);
  });
});

describe('Delta: yüksekte yarı hasar, dalış', () => {
  it('20 ft ve üstünde bütün hasara direnç (130 yok, Yavru 10 ft yok)', () => {
    const up = (ver: number, id: string, ft: number) => {
      const s = field(ver, DRAGON(id, { fly: 100 }));
      return auraResistOf(s, { ...of(s, 'D'), altitudeFt: ft });
    };
    expect(up(V, 'deltawyrm', 20)).toEqual(expect.arrayContaining(['slashing', 'fire', 'force']));
    expect(up(V, 'deltawyrm', 15)).not.toContain('slashing');
    expect(up(V - 1, 'deltawyrm', 60)).not.toContain('slashing');
  });

  it('motor yolu: yüksekteki Delta saldırıdan yarı hasar alır (savaşçıda auraResist)', () => {
    const bow = { label: 'Longbow', attackBonus: 30, damage: '1d8+4', damageType: 'piercing', ranged: true, rangeFt: 150, longFt: 600, spell: false, tag: 'longbow' } as never;
    const s = field(V, DRAGON('deltawyrm', { fly: 100 }), PC({ weaponOptions: [bow] }), H(4));
    const up = ok(execute(s, imza, GM, () => 0.5));
    expect(of(up.state, 'D').auraResist).toContain('piercing');
    const e1 = ok(execute(up.state, endD, GM, () => 0.5));
    const hit = ok(execute(e1.state, { type: 'attack', actorId: 'F', targetId: 'D', option: bow } as Command, P1, () => 0.5));
    const a = hit.events.find((e) => e.type === 'attack_resolved') as Extract<BattleEvent, { type: 'attack_resolved' }>;
    expect(a.hit).toBe(true);
    expect(a.damageNote).toBe('resistant');
    expect(a.appliedDamage).toBe(Math.floor(a.rawDamage / 2));
  });

  it('alçalıp ilk yakın dövüş isabetinde +4d6 ve DEX save ya da Prone (bir kez)', () => {
    const s0 = field(V, DRAGON('deltawyrm', { fly: 100, altitudeFt: 20 }));
    const down = ok(execute(s0, { type: 'vertical_move', actorId: 'D', toFt: 0 }, GM, () => 0.5));
    expect(hasFx(down.state, 'D', gemFx131('dalis', 'D'))).toBe(true);
    const a = ok(execute(down.state, bite, GM, () => 0.5));
    const dive = a.events.filter((e) => e.type === 'map_effect' && (e as { rule?: string }).rule === 'gemDalis');
    expect(dive).toHaveLength(2);
    expect(of(a.state, 'F').conditions).toContain('Prone');
    expect(hasFx(a.state, 'D', gemFx131('dalis', 'D'))).toBe(false);
    // 130: dalış yok.
    const d130 = ok(execute(field(V - 1, DRAGON('deltawyrm', { fly: 100, altitudeFt: 20 })), { type: 'vertical_move', actorId: 'D', toFt: 0 }, GM, () => 0.5));
    expect(hasFx(d130.state, 'D', gemFx131('dalis', 'D'))).toBe(false);
  });
});

describe('Omega Kadim: derin kazı, art arda en çok bir tur', () => {
  it('tur sonu kazar; yer altında başladığı turun sonunda yüzeye çıkar ve o tur kazamaz; sonraki tur yine kazar', () => {
    const s0 = field(V, DRAGON('omegawyrm'));
    expect(of(s0, 'D').burrowFt).toBe(50);
    const t1 = ok(execute(s0, endD, GM, () => 0.5));
    expect(of(t1.state, 'D').burrowed).toBe(true);
    expect(execute(t1.state, atkF, P1, () => 0.5).ok).toBe(false);
    const t2 = ok(execute(ok(execute(t1.state, endF, P1, () => 0.5)).state, endD, GM, () => 0.5));
    expect(of(t2.state, 'D').burrowed).toBeFalsy();
    expect(hasFx(t2.state, 'D', gemFx131('yorgun', 'D'))).toBe(true);
    expect(execute(t2.state, atkF, P1, () => 0.5).ok).toBe(true);
    const t3 = ok(execute(ok(execute(t2.state, endF, P1, () => 0.5)).state, endD, GM, () => 0.5));
    expect(of(t3.state, 'D').burrowed).toBe(true);
  });

  it('yer altından kendi turunda çıkınca o tur yeniden kazamaz', () => {
    const t1 = ok(execute(field(V, DRAGON('omegawyrm')), endD, GM, () => 0.5));
    const t2 = ok(execute(t1.state, endF, P1, () => 0.5));
    const up = ok(execute(t2.state, { type: 'vertical_move', actorId: 'D', toFt: 0 }, GM, () => 0.5));
    expect(of(up.state, 'D').burrowed).toBeFalsy();
    expect(execute(up.state, imza, GM, () => 0.5).ok).toBe(false);
    expect(of(ok(execute(up.state, endD, GM, () => 0.5)).state, 'D').burrowed).toBeFalsy();
  });

  it('130: Kadim sığ kazı (değişmedi)', () => {
    const e = ok(execute(field(V - 1, DRAGON('omegawyrm')), endD, GM, () => 0.5));
    expect(hasFx(e.state, 'D', gemFxId('sig', 'D'))).toBe(true);
    expect(of(e.state, 'D').burrowed).toBeFalsy();
  });
});

describe('Omega Kadim: yapay zekâ ve yer altı muafiyeti', () => {
  it('imzayla kazdığı (eylemi kullanılmış) tur yer altında kalır; yüzeye çıkmaz', () => {
    const s0 = field(V, DRAGON('omegawyrm'));
    const used = { ...s0, combatants: { ...s0.combatants, D: { ...of(s0, 'D'), economy: { ...of(s0, 'D').economy, action: true } } } };
    const dug = ok(execute(used, imza, GM, () => 0.5));
    expect(of(dug.state, 'D').burrowed).toBe(true);
    const next = chooseCommand(dug.state);
    expect(next).not.toMatchObject({ type: 'vertical_move', toFt: 0 });
    // Genel `vertical_move` kazısı yok (yalnız imzayla).
    expect(execute(s0, { type: 'vertical_move', actorId: 'D', toFt: -5 }, GM, () => 0.5).ok).toBe(false);
  });

  it('serbest şekilli alan (Fire Storm) yer altındakini kapsamaz (131; 130 kapsıyordu)', () => {
    const fs = spells.find((s) => s.name === 'Fire Storm');
    expect(fs).toBeDefined();
    for (const [ver, want] of [[V, false], [V - 1, true]] as const) {
      const s = ok(execute(field(ver, DRAGON(ver === V ? 'omegawyrm' : 'omegadrake')), ver === V ? endD : imza, GM, () => 0.5)).state;
      expect(of(s, 'D').burrowed).toBe(true);
      const pick = freeShapeArea(s, of(s, 'F'), fs as never, freeShapeOf(s, fs as never) as never, [H(8)]);
      expect('reached' in pick).toBe(true);
      expect((pick as { reached: Array<{ c: Combatant }> }).reached.some((r) => r.c.id === 'D')).toBe(want);
    }
  });
});
