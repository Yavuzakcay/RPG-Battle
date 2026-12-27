/**
 * Görev KARADUL-BICIM (kural sürümü 220): Karadul Çemberi'nin dört biçimi: seviyeye göre değerler, tırmanma (her biçim ayrı: duvar ve
 * tavan), Darkvision, Hayalet'in Ethereal Jaunt'ı, gövde sığma; Karadul Ana'nın üç saldırısı, efsanevi eylemleri, Legendary Resistance'ı,
 * tek kullanımı, çıkışı, boss sayılmaması; çoklu sınıf; yapay zekâ; 219 ve altı eski biçimlerle.
 */
import { describe, expect, it } from 'vitest';
import veri from '../../data/karadul.json';
import { monsters } from '../data';
import { seededRng, type Rng } from '../rules/dice';
import { blankCharacter } from '../rules/builder';
import { saveDice } from './effectDice';
import type { CharacterSheet } from '../rules/stats';
import { abilitiesOf } from './monsterAbilities';
import { chooseCommand } from './ai';
import { altitudeCapFt, atCeiling } from './altitude';
import { bossEfsanevi, legendaryEvents, legendaryOf } from './boss';
import { execute } from './commands';
import { combatantFromSheet, startBattle } from './create';
import { P1, mk } from './fixtures';
import { ANA_KEY, BACAK_WEAPON, GAZE_KEY, KARADUL_ID, SPIDER_KEY, SPIDER_WEAPON, karadulDc } from './karadul';
import { KARADUL_ANA, KARADUL_BICIMLERI, bicimCani, efsaneviYaratik } from './karadulBicim';
import { KARADUL_BICIM_VERSION } from './karadulBicimSurum';
import { kontrolSiniri } from './paket/p199';
import { applyEvents, replay } from './reduce';
import type { BattleEvent, BattleState, Combatant, Command } from './types';

const high: Rng = () => 0.99, low: Rng = () => 0.01;
const LOW = { str: -10, dex: -10, con: -10, int: -10, wis: -10, cha: -10 };
/** STR 8, CHA 16, WIS 15, CON 8, DEX 14 (insan): biçimde saldırı eki max(CHA 3, DEX 2) = 3. */
const sheet = (level: number, patch: Partial<CharacterSheet> = {}): CharacterSheet => ({
  ...blankCharacter('kd').sheet, name: 'Lilith', raceId: 'human', classId: 'druid', subclassId: KARADUL_ID, gender: 'kadin', level,
  baseScores: { str: 8, dex: 14, con: 8, int: 10, wis: 15, cha: 16 }, armorName: 'Leather Armor', weapons: [{ name: 'Quarterstaff' }], ...patch,
});
interface Kur { ver?: number; b?: Partial<Combatant>; b2?: Partial<Combatant>; map?: [string, string]; bPos?: { col: number; row: number }; tiles?: string[]; patch?: Partial<CharacterSheet>; aPos?: { col: number; row: number }; ek?: Record<string, unknown> }
function sahne(level: number, o: Kur = {}) {
  const parts = [combatantFromSheet(sheet(level, o.patch), { id: 'A', ownerId: 'p1' }), mk('C', { ownerId: 'p1', hp: 40, maxHp: 40 }),
    mk('B', { side: 'enemies', hp: 400, maxHp: 400, ac: 5, saves: LOW, ...o.b }), ...(o.b2 ? [mk('B2', { side: 'enemies', hp: 400, maxHp: 400, ac: 5, saves: LOW, ...o.b2 })] : [])];
  const [id, variantId] = o.map ?? ['col', 'gunduz'];
  const s0 = startBattle('kb', 'kb', parts, () => 0.5, { map: { id, variantId, ruleToggles: { darkness: false, trap: false } }, ...(o.ver ? { kuralSurumu: o.ver } : {}), ...o.ek } as never).state;
  const pos: Record<string, { col: number; row: number }> = { A: o.aPos ?? { col: 6, row: 3 }, C: { col: 0, row: 0 }, B: o.bPos ?? { col: 7, row: 3 }, B2: { col: 6, row: 5 } };
  const combatants = Object.fromEntries(Object.entries(s0.combatants).map(([k, c]) => [k, { ...c, pos: pos[k] ?? null }]));
  const state: BattleState = { ...s0, status: 'active', order: Object.keys(combatants), turnIndex: 0, combatants,
    map: { ...(s0.map as NonNullable<BattleState['map']>), tiles: o.tiles ?? Array.from({ length: 7 }, () => '.'.repeat(15)) } };
  const run = {
    state, bas: state, events: [] as BattleEvent[],
    do(cmd: Command, rng: Rng = seededRng(3)) {
      const r = execute(run.state, cmd, 'actorId' in cmd && cmd.actorId.startsWith('B') ? { playerId: 'gm', isGm: true } : P1, rng);
      if (!r.ok) throw new Error(r.error);
      run.state = r.state; run.events.push(...r.events);
      expect(replay([{ type: 'battle_started', state: run.bas }, ...run.events] as BattleEvent[])).toEqual(run.state);
      return r.events;
    },
    fail: (cmd: Command) => { const r = execute(run.state, cmd, P1, seededRng(3)); return r.ok ? null : r.error; },
    /** Durumu elle değiştirir (replay buradan başlar). */
    koy(id2: string, p: Partial<Combatant>) { run.state = { ...run.state, combatants: { ...run.state.combatants, [id2]: { ...(run.state.combatants[id2] as Combatant), ...p } } }; run.bas = run.state; run.events = []; },
    taze: () => run.koy('A', { movementUsed: 0, economy: mk('x').economy }),
    c: (id2: string) => run.state.combatants[id2] as Combatant,
  };
  return run;
}
type Sahne = ReturnType<typeof sahne>;
const bicim = (ana = false): Command => ({ type: 'use_feature', actorId: 'A', feature: ana ? ANA_KEY : SPIDER_KEY });
const vur = (r: Sahne, w: string, hedef = 'B') => ({ type: 'attack', actorId: 'A', targetId: hedef, option: r.c('A').weaponOptions.find((x) => x.weaponId === w) }) as Command;
const vurus = (evs: BattleEvent[]) => evs.find((e) => e.type === 'attack_resolved') as Extract<BattleEvent, { type: 'attack_resolved' }>;
const dikey = (toFt: number): Command => ({ type: 'vertical_move', actorId: 'A', toFt });
const gir = (level: number, o: Kur = {}) => { const r = sahne(level, o); r.do(bicim(level >= 14)); r.taze(); return r; };

const TABLO = [
  { id: 'karadul-genc', level: 3, size: 'M', can: 11, ac: 13, hiz: 40, zar: '1d4+3', src: 'karadul/karadul-genc.webp' },
  { id: 'karadul-genc', level: 5, size: 'M', can: 11, ac: 13, hiz: 40, zar: '1d4+3', src: 'karadul/karadul-genc.webp' },
  { id: 'karadul-dikenli', level: 6, size: 'L', can: 26, ac: 14, hiz: 30, zar: '1d8+3', src: 'karadul/karadul-dikenli.webp' },
  { id: 'karadul-dikenli', level: 9, size: 'L', can: 26, ac: 14, hiz: 30, zar: '1d8+3', src: 'karadul/karadul-dikenli.webp' },
  { id: 'karadul-hayalet', level: 10, size: 'L', can: 45, ac: 14, hiz: 30, zar: '1d10+3', src: 'karadul/karadul-hayalet.webp' },
  { id: 'karadul-hayalet', level: 20, size: 'L', can: 45, ac: 14, hiz: 30, zar: '1d10+3', src: 'karadul/karadul-hayalet.webp' },
] as const;

describe('KARADUL-BICIM: biçimler ve değerleri', () => {
  for (const b of TABLO) it(`${b.level}. seviye: ${b.id}`, () => {
    const r = sahne(b.level);
    r.do(bicim());
    const a = r.c('A');
    expect({ id: a.shape?.form, size: a.size, can: a.tempHp, ac: a.ac, hiz: a.speed, zar: a.weaponOptions[0]?.damage, src: a.avatar?.src })
      .toEqual({ id: b.id, size: b.size, can: b.can, ac: b.ac, hiz: b.hiz, zar: b.zar, src: b.src });
    expect(a.weaponOptions).toHaveLength(1);
    expect([a.weaponOptions[0]?.attackBonus, a.weaponOptions[0]?.reachFt, a.attacksPerAction]).toEqual([a.proficiency + 3, 5, 1]);
    expect(a.darkvision).toBe(60);
    expect(legendaryOf(r.state, a)).toBeNull();
    // Bırakınca her şey döner (görüş, biçim canı, tırmanma).
    r.koy('A', { economy: mk('x').economy });
    r.do(bicim());
    const h = r.c('A');
    expect([h.shape, h.tempHp ?? 0, h.darkvision, h.size, h.effects?.some((e) => e.climb) ?? false]).toEqual([undefined, 0, r.bas.combatants.A!.shape!.prev.mon!.darkvision, 'M', false]);
  });
  it('Karadul Ana: 14 / 17 / 20. seviyede biçim canı 110 / 150 / 200; Huge, AC 18, hız 40', () => {
    for (const [level, can] of [[14, 110], [16, 110], [17, 150], [19, 150], [20, 200]] as const) {
      const r = sahne(level);
      r.do(bicim(true));
      const a = r.c('A');
      expect([level, a.shape?.form, a.size, a.tempHp, a.ac, a.speed, a.darkvision, a.avatar?.src]).toEqual([level, 'karadul-ana', 'H', can, 18, 40, 60, 'karadul/karadul-ana.webp']);
    }
    expect(sahne(13).c('A').features?.some((f) => f.key === ANA_KEY)).toBe(false);
    expect(bicimCani(KARADUL_ANA, 18)).toBe(150);
  });
  it('biçimler yalnız Karadul\'un: canavar listesinde yok, jetonu `monsters/` dışında', () => {
    for (const b of KARADUL_BICIMLERI) { expect(monsters.some((m) => m.id === b.id)).toBe(false); expect(b.jeton.startsWith('karadul/')).toBe(true); }
    expect(veri.bicimler).toHaveLength(4);
  });
  it('kendi 120 ft Darkvision\'ı olan karakterde görüş düşmez', () => {
    const r = sahne(6); r.koy('A', { darkvision: 120 }); r.do(bicim());
    expect(r.c('A').darkvision).toBe(120);
  });
  it('büyük biçim sığmıyorsa girilmez (Wild Shape\'teki gibi), nedeni yazar; Genç Karadul sığar', () => {
    const tiles = ['sssssssssssssss', 'sssssssssssssss', 'sssssssssssssss', 'ssssss..sssssss', 'sssssssssssssss', 'sssssssssssssss', 'sssssssssssssss'];
    const ek = { multiHex: true };
    expect(sahne(6, { tiles, ek }).fail(bicim())).toMatch(/Dikenli Karadul: gövdesi buraya sığmıyor/);
    expect(sahne(14, { tiles, ek }).fail(bicim(true))).toMatch(/Karadul Ana: gövdesi buraya sığmıyor/);
    expect(sahne(3, { tiles, ek }).fail(bicim())).toBeNull();
    // Yer varken sığar (gerekirse çapası kayar).
    expect(sahne(6, { ek, bPos: { col: 12, row: 3 } }).fail(bicim())).toBeNull();
  });
});

/** Biçim başına ayrı test: açık alanda duvar (20 ft), mağarada (tavan 20 ft) duvar ve tavan. */
describe('KARADUL-BICIM: Spider Climb', () => {
  for (const [ad, level] of [['Genç Karadul', 3], ['Dikenli Karadul', 6], ['Hayalet Karadul', 10], ['Karadul Ana', 14]] as const) {
    it(`${ad}: duvarda tırmanır, tutunur ve iner`, () => {
      const r = gir(level, { aPos: { col: 0, row: 3 }, bPos: { col: 13, row: 3 } });
      expect(r.c('A').shape?.name).toBe(ad);
      r.do(dikey(20));
      expect([r.c('A').altitudeFt, r.c('A').climbing]).toEqual([20, true]);
      r.do({ type: 'end_turn', actorId: 'A' });
      expect(r.c('A').altitudeFt).toBe(20);
      r.koy('A', { movementUsed: 0 }); r.state = { ...r.state, turnIndex: 0 }; r.bas = r.state;
      r.do(dikey(0));
      expect(r.c('A').altitudeFt ?? 0).toBe(0);
    });
    it(`${ad}: tavanda yürür, düşmez; insan biçimindeyken bunu yapamaz`, () => {
      const o: Kur = { map: ['magara', 'magara'], aPos: { col: 0, row: 3 }, bPos: { col: 13, row: 3 } };
      const r = gir(level, o);
      const tavan = altitudeCapFt(r.state, r.c('A'));
      expect(tavan).toBe({ M: 15, L: 10, H: 5 }[r.c('A').size as 'M']);
      r.do(dikey(tavan));
      expect(atCeiling(r.state, r.c('A'))).toBe(true);
      r.taze();
      r.do({ type: 'move', actorId: 'A', to: { col: 4, row: 3 } });
      expect(r.c('A').pos).toEqual({ col: 4, row: 3 });
      r.do({ type: 'end_turn', actorId: 'A' });
      expect([r.c('A').altitudeFt, r.c('A').hp]).toEqual([tavan, r.c('A').maxHp]);
      const insan = sahne(level, { ...o, aPos: { col: 6, row: 3 } });
      expect(insan.fail(dikey(5))).not.toBeNull();
    });
  }
  it('biçim tavanda biterse düşer', () => {
    const r = gir(3, { map: ['magara', 'magara'], aPos: { col: 0, row: 3 }, bPos: { col: 13, row: 3 } });
    r.do(dikey(15));
    r.taze();
    const evs = r.do(bicim());
    expect(evs.some((e) => e.type === 'map_effect' && e.rule === 'fall')).toBe(true);
    expect(r.c('A').altitudeFt ?? 0).toBe(0);
  });
});

describe('KARADUL-BICIM: Hayalet Karadul', () => {
  it('Ethereal Jaunt bonus eylemle: hedef alınamaz, geri döner; biçim bitince kapanır; öteki biçimlerde yok', () => {
    const r = gir(10);
    expect(abilitiesOf(r.state, r.c('A')).map((x) => x.id)).toEqual(['ethereal-jaunt']);
    const jaunt: Command = { type: 'monster_ability', actorId: 'A', abilityId: 'ethereal-jaunt' };
    r.do(jaunt);
    expect(r.c('A').effects?.some((e) => e.ethereal)).toBe(true);
    expect(r.c('A').economy.bonus).toBe(true);
    r.taze();
    r.do(bicim());
    expect(r.c('A').shape).toBeUndefined();
    expect(r.c('A').effects?.some((e) => e.ethereal) ?? false).toBe(false);
    for (const l of [3, 6, 14]) { const x = gir(l); expect(abilitiesOf(x.state, x.c('A'))).toEqual([]); }
  });
});

describe('KARADUL-BICIM: Karadul Ana', () => {
  it('Attack eylemi 1 ısırık + 2 bacak darbesi; fazlası olmaz; bacak 10 ft\'ten vurur, ısırık vurmaz', () => {
    const r = gir(14, { bPos: { col: 8, row: 3 } });
    const [isirik, bacak] = r.c('A').weaponOptions;
    expect([isirik?.damage, isirik?.reachFt, bacak?.damage, bacak?.reachFt, bacak?.damageType, bacak?.attackBonus]).toEqual(['2d10+3', 5, '2d8+3', 10, 'piercing', r.c('A').proficiency + 3]);
    expect(r.fail(vur(r, SPIDER_WEAPON))).not.toBeNull();
    r.do(vur(r, BACAK_WEAPON));
    r.do(vur(r, BACAK_WEAPON));
    expect(r.fail(vur(r, BACAK_WEAPON))).toMatch(/1 Bite \+ 2 Leg Strike/);
    r.koy('B', { pos: { col: 7, row: 3 } });
    r.do(vur(r, SPIDER_WEAPON));
    expect(r.c('A').economy.attacksLeft).toBe(0);
    expect(r.fail(vur(r, SPIDER_WEAPON))).not.toBeNull();
  });
  it('Karadul Zehri, Tatlı Tuzak ve Son Öpücük yalnız ısırıkta', () => {
    const kur = () => {
      const r = sahne(14);
      r.do({ type: 'use_feature', actorId: 'A', feature: GAZE_KEY, targetId: 'B' }, low);
      r.koy('B', { monsterId: 'bandit' });
      r.taze();
      r.do(bicim(true));
      return r;
    };
    const b = kur(), bacak = vurus(b.do(vur(b, BACAK_WEAPON), () => 0.6));
    expect(bacak.hit).toBe(true);
    expect((bacak.extra ?? []).map((x) => x.label).filter((x) => /Karadul|Tuzak|Öpücük/.test(x))).toEqual([]);
    expect([b.c('B').conditions.includes('Poisoned'), b.c('A').resources.karadulKiss]).toEqual([false, 1]);
    const i = kur(), isirik = vurus(i.do(vur(i, SPIDER_WEAPON), () => 0.6));
    expect((isirik.extra ?? []).map((x) => x.label)).toEqual(expect.arrayContaining(['Karadul Zehri', 'Tatlı Tuzak']));
    expect(i.c('A').resources.karadulKiss).toBe(0);
  });
  it('uzun dinlenmede bir: hak bitince Örümcek Biçimi Hayalet Karadul verir; düğmeler yalnız kendi biçimini bırakır', () => {
    const r = gir(14);
    expect(r.c('A').resources.karadulAna).toBe(0);
    expect(r.fail(bicim())).toBe('Başka bir biçimdesin.');
    r.do(bicim(true));
    expect(r.c('A').shape).toBeUndefined();
    r.taze();
    expect(r.fail(bicim(true))).toMatch(/kullanım kalmadı \(uzun dinlenmede yenilenir\)/);
    r.do(bicim());
    expect(r.c('A').shape?.form).toBe('karadul-hayalet');
    r.taze();
    expect(r.fail(bicim(true))).toBe('Başka bir biçimdesin.');
  });
  it('biçim canı bitince artan hasar cana geçer ve insan biçimine döner (öteki biçimlerdeki gibi)', () => {
    const sonuc = (ana: boolean) => {
      const r = sahne(14); r.do(bicim(ana)); r.koy('A', { tempHp: 5 });
      const hp = r.c('A').hp;
      r.state = { ...r.state, turnIndex: 2 }; r.bas = r.state;
      r.do({ type: 'attack', actorId: 'B', targetId: 'A', option: { label: 'x', attackBonus: 40, damage: '1d2+13', damageType: 'force', ranged: false, spell: false, tag: 'x' } }, () => 0.5);
      return [hp - r.c('A').hp, r.c('A').shape, r.c('A').tempHp ?? 0];
    };
    expect(sonuc(true)).toEqual([10, undefined, 0]);
    expect(sonuc(false)).toEqual(sonuc(true));
  });
  it('Legendary Resistance 2 yalnız bu biçimde; çıkınca kalan hak ve efsanevi eylem sayacı düşer', () => {
    const r = gir(14);
    expect(r.c('A').resources.legendaryResistance).toBe(2);
    expect(saveDice(r.c('A'), 'wis').some((x) => x.resource === 'legendaryResistance')).toBe(true);
    r.koy('A', { legendaryLeft: 1, legendaryUsed: ['web-burst'] });
    r.do(bicim(true));
    const h = r.c('A');
    expect(['legendaryResistance' in h.resources, h.legendaryLeft, h.legendaryUsed]).toEqual([false, undefined, undefined]);
    expect(legendaryOf(r.state, h)).toBeNull();
    expect(gir(10).c('A').resources.legendaryResistance).toBeUndefined();
  });
});

describe('KARADUL-BICIM: efsanevi eylemler', () => {
  const efs = (r: Sahne, rng: Rng = seededRng(5), biten = 'B') => {
    const evs = legendaryEvents(r.state, biten, rng);
    r.state = applyEvents(r.state, evs);
    return { evs, id: (evs.find((e) => e.type === 'legendary_used') as Extract<BattleEvent, { type: 'legendary_used' }> | undefined)?.actionId };
  };
  it('Ağ Sağanağı: 15 ft\'teki düşmanlar, dost etkilenmez; alt sınıf DC\'si, 3d8 poison, Restrained; turda bir, sonra Bacak Darbesi; turda 3', () => {
    const r = gir(14, { b2: {} });
    r.koy('C', { pos: { col: 5, row: 3 } });
    const ilk = efs(r);
    expect(ilk.id).toBe('web-burst');
    const save = ilk.evs.filter((e) => e.type === 'save_resolved') as Array<Extract<BattleEvent, { type: 'save_resolved' }>>;
    expect(save.map((e) => e.targetId).sort()).toEqual(['B', 'B2']);
    for (const e of save) expect([e.ability, e.dc, e.damageType, e.damageRolls.length]).toEqual(['dex', karadulDc(r.c('A')), 'poison', 3]);
    expect([r.c('B').conditions.includes('Restrained'), r.c('B2').conditions.includes('Restrained'), r.c('C').conditions.includes('Restrained')]).toEqual([true, true, false]);
    const iki = efs(r);
    expect([iki.id, vurus(iki.evs).label]).toEqual(['leg-strike', 'Leg Strike']);
    expect(efs(r).id).toBe('leg-strike');
    expect(efs(r).id).toBeUndefined();
    expect(r.c('A').legendaryLeft).toBe(0);
  });
  it('Ağ Sağanağı\'ndan kurtulan yarım hasar alır, Restrained olmaz', () => {
    const r = gir(14, { b: { saves: { ...LOW, dex: 60 } } });
    const x = efs(r);
    const e = x.evs.find((y) => y.type === 'save_resolved') as Extract<BattleEvent, { type: 'save_resolved' }>;
    const atilan = e.damageRolls.reduce((t, n) => t + n, 0);
    expect(e.damageRolls).toHaveLength(3);
    expect([e.success, e.appliedDamage, r.c('B').conditions.includes('Restrained')]).toEqual([true, Math.floor(atilan / 2), false]);
    expect(e.appliedDamage).toBeGreaterThan(0);
  });
  it('Sıçrayış: erişimde düşman yokken hızının yarısı kadar yürüyüp bacakla vurur', () => {
    const r = gir(14, { aPos: { col: 3, row: 3 }, bPos: { col: 7, row: 3 } });
    const x = efs(r);
    expect(x.id).toBe('pounce');
    expect(x.evs.some((e) => e.type === 'moved')).toBe(true);
    expect(x.evs.some((e) => e.type === 'attack_resolved')).toBe(true);
    // Kendi turu bitince ve menzil dışında oynamaz.
    const y = gir(14); expect(efs(y, seededRng(5), 'A').evs).toEqual([]);
    const u = gir(14, { aPos: { col: 0, row: 3 }, bPos: { col: 14, row: 3 } }); expect(efs(u).evs).toEqual([]);
  });
  it('düşmanın turu bitince kendiliğinden oynar, kendi turunun başında hak yenilenir', () => {
    const r = gir(14);
    r.do({ type: 'end_turn', actorId: 'A' });
    r.do({ type: 'end_turn', actorId: 'C' });
    r.do({ type: 'end_turn', actorId: 'B' });
    expect(r.events.filter((e) => e.type === 'legendary_used').length).toBeGreaterThanOrEqual(2);
    expect(r.events.some((e) => e.type === 'legendary_refresh')).toBe(true);
    expect([r.c('A').legendaryLeft, r.c('A').legendaryUsed]).toEqual([3, []]);
  });
  it('boss sayılmaz', () => {
    const r = gir(14);
    const a = r.c('A');
    expect(legendaryOf(r.state, a)?.uses).toBe(3);
    expect(bossEfsanevi(r.state, a)).toBeNull();
    expect(efsaneviYaratik({ ...a, legendaryLeft: 1 })).toBe(false);
    expect(kontrolSiniri(r.state, r.c('B'), a, { bossHaric: true } as never)).toBeNull();
  });
});

describe('KARADUL-BICIM: çoklu sınıf, yapay zekâ, eski sürüm', () => {
  it('çoklu sınıfta Karadul seviyesi geçerli (Druid 6 / Wizard 9: Dikenli Karadul, Karadul Ana yok; Druid 14 / Wizard 4: 110 can)', () => {
    const cok = (d: number, w: number): Partial<CharacterSheet> => ({ level: d + w, classes: [{ classId: 'druid', level: d, subclassId: KARADUL_ID }, { classId: 'wizard', level: w }] });
    const r = sahne(15, { patch: cok(6, 9) });
    expect(r.c('A').features?.some((f) => f.key === ANA_KEY)).toBe(false);
    r.do(bicim());
    expect([r.c('A').shape?.form, r.c('A').tempHp]).toEqual(['karadul-dikenli', 26]);
    const y = sahne(18, { patch: cok(14, 4) });
    y.do(bicim(true));
    expect([y.c('A').shape?.form, y.c('A').tempHp]).toEqual(['karadul-ana', 110]);
  });
  it('yapay zekâ zorlu savaşta Karadul Ana olur ve slotu varken de bırakmaz; kolay savaşta açmaz', () => {
    const r = sahne(14, { bPos: { col: 10, row: 3 } });
    expect(chooseCommand(r.state)).toMatchObject({ type: 'use_feature', feature: ANA_KEY });
    r.do(chooseCommand(r.state));
    expect(r.c('A').spellSlots.some((n) => n > 0)).toBe(true);
    for (let tur = 0; tur < 2; tur++) {
      r.state = { ...r.state, round: r.state.round + 1 }; r.taze();
      for (let i = 0; i < 8; i++) {
        const cmd = chooseCommand(r.state);
        if (cmd.type === 'end_turn') break;
        expect(cmd).not.toMatchObject({ type: 'use_feature', feature: ANA_KEY });
        r.do(cmd);
      }
      expect(r.c('A').shape?.form).toBe('karadul-ana');
      expect(r.events.filter((e) => e.type === 'attack_resolved')).toHaveLength(3);
    }
    const kolay = sahne(14, { b: { hp: 10, maxHp: 10 } });
    expect(chooseCommand(kolay.state)).not.toMatchObject({ feature: ANA_KEY });
  });
  it('219 ve altı: SRD örümcekleriyle eski üç biçim, Karadul Ana ve hakkı yok', () => {
    for (const [level, form, can] of [[3, 'giant-wolf-spider', 11], [6, 'giant-spider', 26], [14, 'phase-spider', 45]] as const) {
      const r = sahne(level, { ver: KARADUL_BICIM_VERSION - 1 });
      expect([r.c('A').features?.some((f) => f.key === ANA_KEY), 'karadulAna' in r.c('A').resources]).toEqual([false, false]);
      r.do(bicim());
      expect([r.c('A').shape?.form, r.c('A').tempHp, r.c('A').shape?.monster]).toEqual([form, can, undefined]);
    }
  });
  it('yeni ve eski biçimin AC, hız, boy ve ısırık zarı aynı (ilk üç)', () => {
    for (const level of [3, 6, 10]) {
      const [y, e] = [sahne(level), sahne(level, { ver: KARADUL_BICIM_VERSION - 1 })].map((r) => { r.do(bicim(), high); const a = r.c('A'); return [a.size, a.tempHp, a.weaponOptions[0]?.damage, a.weaponOptions[0]?.attackBonus, a.modifiers, a.saves, a.ac]; });
      expect([level, y]).toEqual([level, e]);
    }
  });
});
