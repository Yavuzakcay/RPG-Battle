/**
 * Görev HAVA-H3-EK (kural sürümü 125 aynı): kapalı mekân muafiyeti (tavan altında hava işlemez; Game Master açarsa işler),
 * Volkan/Lav Salonu kıvılcımının yerel ortam efekti sayılması, yağmurda aktif Algı −5 ve 1. turda hava etkisi olmaması.
 */
import { describe, expect, it } from 'vitest';
import { execute } from './commands';
import { startBattle } from './create';
import { GM, P1, mk } from './fixtures';
import { applyEvents } from './reduce';
import { weatherAttack } from './wilds';
import { passivePerception, rainPenalty } from './stealth';
import { surfaceEvent } from './surfaces';
import { weatherRoundEvents } from './havaTur';
import { havaKapali, kapaliHarita } from './hava';
import { getMap } from '../map/maps';
import { oldWeatherRuleKeys, withOldWeatherEffects } from '../map/havaEski';
import eski from '../../data/hava-eski.json';
import { weatherMask } from '../ui/weather/weatherMask';
import type { Rng } from '../rules/dice';
import type { Offset } from '../rules/hex';
import type { AttackOption, BattleEvent, BattleState, Combatant } from './types';

const o = (col: number, row: number): Offset => ({ col, row });
const LOW = { str: -10, dex: -10, con: -10, int: -10, wis: -10, cha: -10 };
const bow: AttackOption = { label: 'Yay', attackBonus: 20, damage: '1d2', damageType: 'piercing', ranged: true, spell: false, tag: 'x', range: [600, 600] };
const C = (s: BattleState, id: string) => s.combatants[id] as Combatant;

interface Opt { weather?: string; indoor?: boolean; toggles?: Record<string, boolean>; a?: Partial<Combatant>; b?: Partial<Combatant> }
function battle(mapId: string, pos: Record<string, Offset>, opt: Opt = {}): BattleState {
  const parts = [
    mk('A', { ownerId: 'p1', hp: 60, maxHp: 60, saves: LOW, weaponOptions: [bow], ...opt.a }),
    mk('B', { side: 'enemies', hp: 60, maxHp: 60, ac: 5, saves: LOW, ...opt.b }),
  ];
  const st = startBattle('hava', 'dag', parts, () => 0.5, {
    map: { id: mapId, ...(opt.weather ? { weather: opt.weather, ...(opt.indoor ? { weatherIndoor: true } : {}) } : {}), ...(opt.toggles ? { ruleToggles: opt.toggles } : {}) },
  }).state;
  const combatants = Object.fromEntries(Object.entries(st.combatants).map(([id, c]) => [id, { ...(c as Combatant), pos: pos[id] ?? null }]));
  return { ...st, status: 'active', order: Object.keys(pos), turnIndex: 0, combatants } as BattleState;
}

// Kale ve avlu: tavan bölgesi [22..24, 4..6] (karma harita); Mağara: harita geneli tavan 20 ft (kapalı).
const UNDER = o(23, 5);
const UNDER2 = o(22, 4);
const OPEN = o(10, 5);

describe('HAVA-H3-EK: kapalı mekân muafiyeti', () => {
  it('kapalı harita yalnız varyantın tavanıyla; açık üstlü iç mekânlar (Portal Salonu, Lav Tapınağı, Volkanik Demirhane) tavansız', () => {
    expect(kapaliHarita('magara', 'magara')).toBe(true);
    expect(kapaliHarita('taverna', 'ic-mekan')).toBe(true);
    for (const id of ['isinlanma-salonu', 'lav-tapinagi', 'volkanik-demirhane', 'kale-avlu', 'buzul-acik']) expect(kapaliHarita(id, undefined), id).toBe(false);
  });
  it('kapalı harita: hava işlemez; Game Master açtıysa (weatherIndoor) işler', () => {
    const s = battle('magara', { A: o(0, 3), B: o(9, 3) }, { weather: 'sis' });
    expect(havaKapali(s, o(5, 3))).toBe(true);
    expect(weatherAttack(s, C(s, 'A'), C(s, 'B'), true)).toEqual({ sources: [] });
    const gm = battle('magara', { A: o(0, 3), B: o(9, 3) }, { weather: 'sis', indoor: true });
    expect(havaKapali(gm, o(5, 3))).toBe(false);
    expect(weatherAttack(gm, C(gm, 'A'), C(gm, 'B'), true).fail).toMatch(/Sis/);
    // Zehir ve yağmur da: kapalıda yok, Game Master açınca var.
    const z = battle('magara', { A: o(0, 3), B: o(3, 3) }, { weather: 'zehir', toggles: { havaZehir: true } });
    expect(weatherRoundEvents(z, () => 0.99)).toEqual([]);
    const zi = battle('magara', { A: o(0, 3), B: o(3, 3) }, { weather: 'zehir', indoor: true, toggles: { havaZehir: true } });
    expect(weatherRoundEvents(zi, () => 0.99).length).toBeGreaterThan(0);
    const dry = battle('magara', { A: o(0, 3), B: o(3, 3) });
    const rain = battle('magara', { A: o(0, 3), B: o(3, 3) }, { weather: 'yagmur' });
    expect(passivePerception(rain, C(rain, 'B'), o(0, 3))).toBe(passivePerception(dry, C(dry, 'B'), o(0, 3)));
  });
  it('açık harita: her yerde işler', () => {
    const s = battle('isinlanma-salonu', { A: o(0, 3), B: o(9, 3) }, { weather: 'sis' });
    expect(havaKapali(s, o(5, 3))).toBe(false);
    expect(weatherAttack(s, C(s, 'A'), C(s, 'B'), true).fail).toMatch(/Sis/);
  });
  it('karma harita (Kale ve avlu): tavan altı muaf, açık alanda sürer; iki uç tavan altındaysa saldırıya hava yok', () => {
    const s = battle('kale-avlu', { A: UNDER, B: OPEN }, { weather: 'zehir', toggles: { havaZehir: true } });
    expect(havaKapali(s, UNDER)).toBe(true);
    expect(havaKapali(s, OPEN)).toBe(false);
    const after = applyEvents(s, weatherRoundEvents(s, () => 0.99));
    expect(C(after, 'A').hp).toBe(60);
    expect(C(after, 'B').hp).toBeLessThan(60);
    // Sis: tavan altından açığa atış havaya girer; iki uç tavan altında muaf.
    const fog = battle('kale-avlu', { A: UNDER, B: o(12, 5) }, { weather: 'sis' });
    expect(weatherAttack(fog, C(fog, 'A'), C(fog, 'B'), true).fail).toMatch(/Sis/);
    const inside = battle('kale-avlu', { A: UNDER, B: UNDER2 }, { weather: 'sis', a: { pos: UNDER } });
    expect(weatherAttack(inside, C(inside, 'A'), C(inside, 'B'), true)).toEqual({ sources: [] });
  });
  it('karma harita: yağmur yalnız açıktaki alev altıgenlerini söndürür', () => {
    const s = battle('kale-avlu', { A: OPEN, B: o(12, 5) }, { weather: 'firtina' });
    const hexes = [o(22, 4), o(23, 4), o(10, 1), o(11, 1)];
    const lit = applyEvents(s, [surfaceEvent(s, 'fire', hexes, 'A', 'party')]);
    const after = applyEvents(lit, weatherRoundEvents(lit, () => 0.1));
    expect(after.map?.zones?.find((z) => z.surface === 'fire')?.hexes).toEqual([o(22, 4), o(23, 4)]);
  });
  it('görsel aynı kurala bağlı: kapalıda katman yok, Game Master açınca tam, karmada maske, açıkta maskesiz', () => {
    expect(weatherMask(battle('magara', {}, { weather: 'yagmur' }))).toBe('none');
    expect(weatherMask(battle('magara', {}, { weather: 'yagmur', indoor: true }))).toBeNull();
    expect(weatherMask(battle('kale-avlu', {}, { weather: 'yagmur' }))).toMatch(/^url\("data:image\/svg\+xml,/);
    expect(weatherMask(battle('isinlanma-salonu', {}, { weather: 'yagmur' }))).toBeNull();
    expect(weatherMask(battle('kale-avlu', {}))).toBeNull();
  });
});

describe('HAVA-H3-EK: Volkan kıvılcımı yerel ortam efekti', () => {
  const VOLKAN: Array<[string, string]> = [['volkan', 'normal'], ['volkan', 'uyuyan-ejderha'], ['isinlanma-salonu', 'varsayilan'],
    ['lav-tapinagi', 'varsayilan'], ['kanyon-koprusu', 'varsayilan'], ['volkanik-demirhane', 'varsayilan'], ['derinlikler-lav-salonu', 'varsayilan']];
  it('kıvılcım harita verisinde (hava seçiminden bağımsız, 125\'te de çizilir); data/hava-eski.json\'da yok', () => {
    for (const [m, v] of VOLKAN) {
      const variant = getMap(m).variants.find((x) => x.id === v);
      expect(variant?.effects?.some((e) => e.type === 'sparks'), `${m}/${v}`).toBe(true);
      expect((eski.efektler as Record<string, unknown>)[`${m}/${v}`], `${m}/${v}`).toBeUndefined();
      // 124 ve altı: eski efekt listesi aynı (kıvılcım bir kez, kendi yerinde).
      const old = withOldWeatherEffects(m, v, variant?.effects ?? []);
      expect(old.filter((e) => e.type === 'sparks')).toHaveLength(variant?.effects?.filter((e) => e.type === 'sparks').length ?? 0);
    }
    expect(JSON.stringify(eski)).not.toContain('"sparks"');
    expect(oldWeatherRuleKeys().length).toBe(21);
  });
});

describe('HAVA-H3-EK: yağmurda aktif Algı −5 ve 1. tur', () => {
  it('Arama: yağmurda görmeye dayalı Algı zarı −5; Blindsight menzilinde ve tavan altında ceza yok', () => {
    const hid = (s: BattleState) => ({ ...s, combatants: { ...s.combatants, B: { ...C(s, 'B'), hidden: { dc: 0 } } } }) as BattleState;
    const search = (s: BattleState): BattleEvent & { type: 'searched' } => {
      const r = execute(s, { type: 'search', actorId: 'A' }, P1, () => 0.5);
      if (!r.ok) throw new Error(r.error);
      return r.events.find((e) => e.type === 'searched') as BattleEvent & { type: 'searched' };
    };
    const dry0 = hid(battle('isinlanma-salonu', { A: o(0, 3), B: o(4, 3) }));
    const total = search(dry0).total;
    const withDc = (s: BattleState) => ({ ...s, combatants: { ...s.combatants, B: { ...C(s, 'B'), hidden: { dc: total } } } }) as BattleState;
    expect(search(withDc(dry0)).found).toEqual(['B']);
    const rain = withDc(battle('isinlanma-salonu', { A: o(0, 3), B: o(4, 3) }, { weather: 'yagmur' }));
    expect(rainPenalty(rain, C(rain, 'A'), o(4, 3))).toBe(5);
    // ZEMIN-SRD (225): −5 yerine dezavantaj (iki zardan düşüğü); 224 ve altında toplamdan −5.
    const r225 = execute(rain, { type: 'search', actorId: 'A' }, P1, ((i) => () => [0.5, 0.2][Math.min(i++, 1)] as number)(0));
    expect(r225.ok && r225.events.flatMap((e) => (e.type === 'searched' ? e.found : []))).toEqual([]);
    expect(search({ ...rain, kuralSurumu: 224 }).found).toEqual([]);
    const blind = withDc(battle('isinlanma-salonu', { A: o(0, 3), B: o(4, 3) }, { weather: 'yagmur', a: { senses: { blindsight: 30 } } }));
    expect(search(blind).found).toEqual(['B']);
    const blindP = battle('isinlanma-salonu', { A: o(0, 3), B: o(4, 3) }, { weather: 'yagmur', b: { senses: { blindsight: 30 } } });
    const dryP = battle('isinlanma-salonu', { A: o(0, 3), B: o(4, 3) }, { b: { senses: { blindsight: 30 } } });
    expect(passivePerception(blindP, C(blindP, 'B'), o(0, 3))).toBe(passivePerception(dryP, C(dryP, 'B'), o(0, 3)));
    const roofed = withDc(battle('magara', { A: o(0, 3), B: o(4, 3) }, { weather: 'yagmur' }));
    expect(search(roofed).found).toEqual(['B']);
  });
  it('hava etkileri yeni turun başında: 1. turda yok, 2. turun başında var', () => {
    const rng: Rng = () => 0.99;
    const s = battle('isinlanma-salonu', { A: o(3, 3), B: o(6, 3) }, { weather: 'zehir', toggles: { havaZehir: true } });
    expect(s.round).toBe(1);
    const r1 = execute(s, { type: 'end_turn', actorId: 'A' }, P1, rng);
    if (!r1.ok) throw new Error(r1.error);
    expect(r1.events.some((e) => e.type === 'map_effect' && e.rule === 'havaZehir')).toBe(false);
    expect(C(r1.state, 'A').hp).toBe(60);
    const r2 = execute(r1.state, { type: 'end_turn', actorId: 'B' }, GM, rng);
    if (!r2.ok) throw new Error(r2.error);
    expect(r2.state.round).toBe(2);
    expect(r2.events.some((e) => e.type === 'map_effect' && e.rule === 'havaZehir')).toBe(true);
  });
});
