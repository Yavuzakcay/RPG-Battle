/**
 * Görev HAVA-H3 (kural sürümü 125): hava yalnız Game Master'ın `map.weather` seçiminden. Haritanın eski hava kuralları 124 ve
 * altında (data/hava-eski.json), 125'te hava seçilmezse hiçbiri; havanın mekaniği anahtarla; parti ve düşman aynı kuralla.
 */
import { describe, expect, it } from 'vitest';
import { execute } from './commands';
import { startBattle } from './create';
import { GM, P1, mk } from './fixtures';
import { applyEvents, replay } from './reduce';
import { ruleOf, stormNow } from './maprules';
import { weatherAttack, weatherOf } from './wilds';
import { passivePerception } from './stealth';
import { surfaceEvent } from './surfaces';
import { weatherRoundEvents, SIMSEK_NOTU } from './havaTur';
import { HAVA_VERSION } from './havaSurum';
import { CURRENT_RULES } from './ruleVersion';
import { getMap } from '../map/maps';
import { oldWeatherRuleKeys } from '../map/havaEski';
import hava from '../../data/hava.json';
import type { Rng } from '../rules/dice';
import type { Offset } from '../rules/hex';
import type { AttackOption, BattleEvent, BattleState, Combatant } from './types';

const o = (col: number, row: number): Offset => ({ col, row });
const LOW = { str: -10, dex: -10, con: -10, int: -10, wis: -10, cha: -10 };
const bow: AttackOption = { label: 'Yay', attackBonus: 20, damage: '1d2', damageType: 'piercing', ranged: true, spell: false, tag: 'x', range: [600, 600] };
const seq = (...v: number[]): Rng => { let i = 0; return () => v[Math.min(i++, v.length - 1)] as number; };
const C = (s: BattleState, id: string) => s.combatants[id] as Combatant;

interface Opt { weather?: string; variant?: string; v?: number; toggles?: Record<string, boolean>; a?: Partial<Combatant>; b?: Partial<Combatant> }
function battle(mapId: string, pos: Record<string, Offset>, opt: Opt = {}): BattleState {
  const parts = [
    mk('A', { ownerId: 'p1', hp: 60, maxHp: 60, saves: LOW, weaponOptions: [bow], ...opt.a }),
    mk('B', { side: 'enemies', hp: 60, maxHp: 60, ac: 5, saves: LOW, ...opt.b }),
  ];
  const st = startBattle('hava', 'dag', parts, () => 0.5, {
    map: { id: mapId, ...(opt.weather ? { weather: opt.weather } : {}), ...(opt.variant ? { variantId: opt.variant } : {}), ...(opt.toggles ? { ruleToggles: opt.toggles } : {}) },
    ...(opt.v ? { kuralSurumu: opt.v } : {}),
  }).state;
  const combatants = Object.fromEntries(Object.entries(st.combatants).map(([id, c]) => [id, { ...(c as Combatant), pos: pos[id] ?? null }]));
  return { ...st, status: 'active', order: Object.keys(pos), turnIndex: 0, combatants } as BattleState;
}

describe('HAVA-H3: haritanın eski hava kuralları yalnız 124 ve altında', () => {
  it('tek sabit, güncel sürüm', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(HAVA_VERSION));
  it('harita verisinde hava kuralı kalmadı; eski tanımlar data/hava-eski.json\'da', () => {
    const ids = new Set(hava.eski.kurallar);
    expect(oldWeatherRuleKeys().length).toBe(21);
    for (const key of oldWeatherRuleKeys()) {
      const [mapId, variantId] = key.split('/') as [string, string];
      const v = getMap(mapId).variants.find((x) => x.id === variantId);
      expect(v?.rules.some((r) => ids.has(r.id)), key).toBe(false);
    }
  });
  it('Buzul (kar), Bataklık/Dağ (sis), Çöl (kum fırtınası), Deniz (fırtına): 124\'te eski kural, 125\'te hava seçilmezse yok', () => {
    const cases: Array<[string, string | undefined, string]> = [
      ['buzul-acik', undefined, 'snowfall'], ['batak-cukur', 'gece', 'fog'], ['dag-karakol', 'gece', 'fog'],
      ['col-sutun-harabesi', undefined, 'sandstorm'], ['col-sutun-harabesi', undefined, 'wind'], ['buzul-kayalik', 'gece', 'sandstorm'],
      ['col', 'aksam', 'sandstorm'], ['ada', 'firtina', 'storm'],
    ];
    for (const [m, variant, id] of cases) {
      expect(ruleOf(battle(m, {}, { variant, v: 124 }), id), `${m} 124 ${id}`).toBeTruthy();
      expect(ruleOf(battle(m, {}, { variant }), id), `${m} 125 ${id}`).toBeUndefined();
    }
    // Hava olmayan harita mekaniği kalır (soğuk maruziyeti, çadır yangını rüzgârı, sıcak).
    expect(ruleOf(battle('orman-ork-kampi', {}), 'wind')).toBeTruthy();
    expect(ruleOf(battle('col-sutun-harabesi', {}), 'heat')).toBeTruthy();
  });
  it('124\'te hava seçilse de hava mekaniği yok (yalnız görsel)', () => {
    const s = battle('kale-avlu', { A: o(0, 0), B: o(12, 0) }, { weather: 'sis', v: 124 });
    expect(weatherOf(s)).toBeNull();
    expect(weatherRoundEvents(s, () => 0.99)).toEqual([]);
  });
});

describe('HAVA-H3: hava mekanikleri (125)', () => {
  it('Sis: görüş 4 altıgen; Blindsight/Tremorsense menzilinde etkisiz; anahtar kapalıyken yalnız görsel', () => {
    const s = battle('kale-avlu', { A: o(0, 0), B: o(6, 0) }, { weather: 'sis' });
    expect(weatherOf(s)?.sight).toBe(4);
    expect(weatherAttack(s, C(s, 'A'), C(s, 'B'), true).fail).toMatch(/Sis/);
    const blind = battle('kale-avlu', { A: o(0, 0), B: o(6, 0) }, { weather: 'sis', a: { senses: { blindsight: 30 } } });
    expect(weatherAttack(blind, C(blind, 'A'), C(blind, 'B'), true)).toEqual({ sources: [] });
    const tremor = battle('kale-avlu', { A: o(0, 0), B: o(6, 0) }, { weather: 'sis', a: { senses: { tremorsense: 60 } } });
    expect(weatherAttack(tremor, C(tremor, 'A'), C(tremor, 'B'), true)).toEqual({ sources: [] });
    expect(weatherOf(battle('kale-avlu', {}, { weather: 'sis', toggles: { havaSis: false } }))).toBeNull();
    // Düşman da aynı kuralla.
    expect(execute(s, { type: 'attack', actorId: 'A', targetId: 'B', option: bow }, P1, () => 0.99).ok).toBe(false);
  });
  it('Kar orta, Tipi şiddetli + rüzgâr 2; Kum fırtınası; varyantın rüzgârıyla birleşir', () => {
    expect(weatherOf(battle('kale-avlu', {}, { weather: 'kar' }))?.sight).toBe(6);
    const tipi = battle('kale-avlu', {}, { weather: 'tipi' });
    expect(weatherOf(tipi)?.snowDifficult).toBe(true);
    expect(ruleOf(tipi, 'wind')?.strength).toBe(2);
    expect(ruleOf(battle('kale-avlu', {}, { weather: 'kum' }), 'sandstorm')).toMatchObject({ kind: 'kum', visibilityFt: 40 });
    expect(ruleOf(battle('orman-ork-kampi', {}, { weather: 'tipi' }), 'wind')).toMatchObject({ kind: 'fire', dir: 'NE', strength: 2 });
    expect(ruleOf(battle('kale-avlu', {}, { weather: 'kar', toggles: { havaKar: false } }), 'snowfall')).toBeUndefined();
  });
  // ZEMIN-SRD-2 (226): yağmur alevin hepsini söndürür, fırtınada uçuş ×2 değil (`zemin226.test.ts`); buradaki yarım sönme 225 ve altı.
  it('Yağmur: pasif Algı −5, alev yüzeyinin yarısı söner (225); Fırtına: hepsi söner, menzilli dezavantaj', () => {
    const dry = battle('kale-avlu', { A: o(0, 0), B: o(3, 0) });
    const rain = battle('kale-avlu', { A: o(0, 0), B: o(3, 0) }, { weather: 'yagmur' });
    expect(passivePerception(rain, C(rain, 'B'), o(0, 0))).toBe(passivePerception(dry, C(dry, 'B'), o(0, 0)) - 5);
    expect(stormNow(rain)).toBe(false);
    const fireHexes = [o(5, 5), o(6, 5), o(7, 5), o(8, 5)];
    const lit = (s: BattleState) => applyEvents(s, [surfaceEvent(s, 'fire', fireHexes, 'A', 'party')]);
    const r1 = lit(battle('kale-avlu', { A: o(0, 0), B: o(3, 0) }, { weather: 'yagmur', v: 225 }));
    const after = applyEvents(r1, weatherRoundEvents(r1, () => 0.5));
    expect(after.map?.zones?.find((z) => z.surface === 'fire')?.hexes).toHaveLength(2);
    const storm = battle('kale-avlu', { A: o(0, 0), B: o(3, 0) }, { weather: 'firtina' });
    expect(stormNow(storm)).toBe(true);
    const s1 = lit(storm);
    const gone = applyEvents(s1, weatherRoundEvents(s1, () => 0.1));
    expect(gone.map?.zones?.some((z) => z.surface === 'fire')).toBe(false);
    const off = lit(battle('kale-avlu', {}, { weather: 'yagmur', toggles: { havaYagmur: false } }));
    expect(weatherRoundEvents(off, () => 0.5)).toEqual([]);
  });
  it('Fırtına şimşeği: d6 = 6 çakar, herkes WIS save, başarısız 1 tur Frightened; Frightened bağışığı etkilenmez; replay aynı', () => {
    const s = battle('kale-avlu', { A: o(0, 0), B: o(3, 0) }, { weather: 'firtina', b: { effects: [{ id: 'imm', name: 'imm', sourceId: '', until: 99, immune: ['Frightened'] }] } });
    expect(weatherRoundEvents(s, seq(0.5))).toEqual([]);
    const evs = weatherRoundEvents(s, seq(0.99, 0.01));
    expect(evs.some((e) => e.type === 'map_note' && e.text === SIMSEK_NOTU)).toBe(true);
    const after = applyEvents(s, evs);
    expect(C(after, 'A').effects?.some((e) => e.id === 'hava-simsek' && e.grants?.includes('Frightened'))).toBe(true);
    expect(C(after, 'B').effects?.some((e) => e.id === 'hava-simsek')).toBe(false);
    // Gerçek tur geçişinde motor atar ve replay aynı durumu verir.
    const rng: Rng = () => 0.99;
    const r1 = execute(s, { type: 'end_turn', actorId: 'A' }, P1, rng);
    if (!r1.ok) throw new Error(r1.error);
    const r2 = execute(r1.state, { type: 'end_turn', actorId: 'B' }, GM, rng);
    if (!r2.ok) throw new Error(r2.error);
    expect(r2.events.some((e) => e.type === 'map_note' && e.text === SIMSEK_NOTU)).toBe(true);
    expect(replay([{ type: 'battle_started', state: s }, ...r1.events, ...r2.events])).toEqual(r2.state);
  });
  it('Zehir (varsayılan kapalı): 1d4 poison, save\'de yarı; zehir bağışığı etkilenmez', () => {
    expect(weatherRoundEvents(battle('kale-avlu', { A: o(0, 0), B: o(3, 0) }, { weather: 'zehir' }), () => 0.99)).toEqual([]);
    const s = battle('kale-avlu', { A: o(0, 0), B: o(3, 0) }, { weather: 'zehir', toggles: { havaZehir: true }, b: { immunities: ['poison'] } });
    const after = applyEvents(s, weatherRoundEvents(s, () => 0.99));
    expect(C(after, 'A').hp).toBeLessThan(60);
    expect(C(after, 'B').hp).toBe(60);
  });
  it('Mantar sporu (varsayılan kapalı): CON save, başarısız 1 tur Poisoned; Poisoned bağışığı (Mantar Kanı gibi) etkilenmez', () => {
    const s = battle('kale-avlu', { A: o(0, 0), B: o(3, 0) }, { weather: 'spor', toggles: { havaSpor: true },
      b: { effects: [{ id: 'mantar-kani', name: 'Mantar Kanı', sourceId: '', until: 99, immune: ['Poisoned'] }] } });
    const after = applyEvents(s, weatherRoundEvents(s, () => 0.01));
    expect(C(after, 'A').conditions).toContain('Poisoned');
    expect(C(after, 'B').conditions).not.toContain('Poisoned');
  });
  it('kül, toz, yaprak: yalnız görsel', () => {
    for (const w of ['kul', 'toz', 'yaprak']) {
      const s = battle('kale-avlu', { A: o(0, 0) }, { weather: w });
      expect(weatherOf(s)).toBeNull();
      expect(weatherRoundEvents(s, () => 0.99) as BattleEvent[]).toEqual([]);
    }
  });
});
