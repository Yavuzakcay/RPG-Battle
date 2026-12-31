/** Görev ZEMIN-SRD-2 (kural sürümü 226): F2, F3, F5, F6, F7 (`harita/belgeler/ZEMIN-SRD.md`) ve tehlike katmanında kar/kum. 225 ve altında eski davranış. */
import { describe, expect, it } from 'vitest';
import type { Offset } from '../rules/hex';
import type { CharacterSheet } from '../rules/stats';
import { blankCharacter } from '../rules/builder';
import { IZGARALAR as V2_IZGARALAR } from '../map/izgara/veri';
import { rampaEgimi } from '../map/izgara/model';
import { hazardHexes } from '../ui/hazardLayer';
import { terrainInfo } from '../ui/mapView';
import { setLang } from '../i18n';
import { combatantFromSheet, startBattle } from './create';
import { mk } from './fixtures';
import { weatherRoundEvents } from './havaTur';
import { yogunYagis } from './maprules';
import { moveCostFn } from './movement';
import { applyEvents } from './reduce';
import { ruzgarIndirir, ruzgarRoundEvents } from './ruzgar225';
import { executeSearch, passivePerception } from './stealth';
import { surfaceEvent } from './surfaces';
import type { BattleState, Combatant, MapObject } from './types';

const o = (col: number, row = 3): Offset => ({ col, row });
const C = (s: BattleState, id = 'A') => s.combatants[id] as Combatant;
const yer = (ch: string) => Array.from({ length: 9 }, () => ch.repeat(17));
const nesne = (kind: string, at: Offset, state?: string) => ({ id: `n-${kind}-${at.col}`, kind, at, hp: 10, ...(state ? { state } : {}) }) as unknown as MapObject;

interface Op { v?: number; harita?: string; tiles?: string[]; a?: Combatant; as?: Partial<Combatant>; bs?: Partial<Combatant>; hava?: string; kural?: Record<string, boolean>; map?: Partial<NonNullable<BattleState['map']>> }
function sahne(op: Op = {}): BattleState {
  const parts = [{ ...(op.a ?? mk('A', { ownerId: 'p1', hp: 60, maxHp: 60 })), ownerId: 'p1', ...op.as }, mk('B', { side: 'enemies', hp: 60, maxHp: 60, ...op.bs })];
  const st = startBattle('z', 'dag', parts, () => 0.5, { kuralSurumu: op.v ?? 226, map: { id: op.harita ?? 'buzul-acik', ...(op.hava ? { weather: op.hava } : {}), ...(op.kural ? { ruleToggles: op.kural } : {}) } } as never).state;
  const map = { ...(st.map as NonNullable<BattleState['map']>), tiles: op.tiles ?? yer('.'), objects: [], zones: [], heights: undefined, ramps: undefined, dikey: undefined, ...op.map } as NonNullable<BattleState['map']>;
  return { ...st, status: 'active', round: 1, order: ['A', 'B'], turnIndex: 0, map,
    combatants: { A: { ...C(st), pos: o(5), movementUsed: 0 }, B: { ...C(st, 'B'), pos: o(12) } } } as BattleState;
}
const maliyet = (s: BattleState, to = o(6)) => moveCostFn(s, C(s))(to, o(5));

describe('F2: masa, varil, sandık yalnız kendi boyundaki ve küçük yaratığa zorlu', () => {
  const m = (size: string, map: Op['map'], v = 226, tiles?: string[]) => maliyet(sahne({ v, tiles, map, as: { size: size as Combatant['size'] } }));
  it('Medium masa: Small ve Medium 2, Large 1; 225 herkese 2', () => {
    const map = { objects: [nesne('table', o(6))] };
    expect(['S', 'M', 'L'].map((b) => m(b, map))).toEqual([2, 2, 1]);
    expect(m('L', map, 225)).toBe(2);
  });
  it('Small sandık ve barut fıçısı: Small 2, Medium 1; yağ fıçısı Medium', () => {
    for (const k of ['chest', 'powderKeg']) expect(['S', 'M'].map((b) => m(b, { objects: [nesne(k, o(6))] })), k).toEqual([2, 1]);
    expect(m('M', { objects: [nesne('oilBarrel', o(6))] })).toBe(2);
  });
  it('zemin harfi `x` Medium eşya; eşyanın altı karsa ve başka nesnede (taş) zorlu kalır', () => {
    expect([m('M', {}, 226, yer('x')), m('L', {}, 226, yer('x')), m('L', {}, 225, yer('x'))]).toEqual([2, 1, 2]);
    expect(m('L', { objects: [nesne('table', o(6))] }, 226, yer('q'))).toBe(2);
    expect(m('L', { objects: [nesne('rock', o(6))] })).toBe(2);
  });
  it('Human yurdu aynen: Medium masayı yavaşlamadan geçer', () => {
    const a = combatantFromSheet({ ...blankCharacter('z226').sheet, name: 'Y', raceId: 'human', lineageId: 'pure-city' } as CharacterSheet, { id: 'A', ownerId: 'p1' });
    const y = sahne({ a, map: { objects: [nesne('table', o(6))] } });
    expect([maliyet(y), maliyet(sahne({ v: 225, a, map: { objects: [nesne('table', o(6))] } }))]).toEqual([1, 1]);
  });
  it('altıgen bilgisi nedenini yazar (TR/EN)', async () => {
    const s = sahne({ as: { size: 'L' }, map: { objects: [nesne('table', o(6))] } });
    expect(terrainInfo(s, o(6), C(s))).toContain('küçük eşya: yavaşlatmaz');
    await setLang('en');
    expect(terrainInfo(s, o(6), C(s))).toContain('furniture is smaller than');
    await setLang('tr');
  });
});

describe('F3: 20° ve üstü rampa zorlu, basamak normal', () => {
  const map = { heights: Array.from({ length: 9 }, () => Array.from({ length: 17 }, (_, c) => (c >= 6 ? 1 : 0))), ramps: ['6,3', '6,4'], dikRampa: ['6,3'] };
  it('dik rampa 2, öbür rampa ve basamak 1; 225 hepsi 1; uçan etkilenmez', () => {
    expect([maliyet(sahne({ map })), maliyet(sahne({ map: { ...map, dikRampa: undefined } })), maliyet(sahne({ map, v: 225 }))]).toEqual([2, 1, 1]);
    expect(maliyet(sahne({ tiles: yer('l') }))).toBe(1);
  });
  it('eğim: 10 ft yükseliş 9 altıgende (27 ft) dik, 10 altıgende (30 ft) değil', () => {
    const r = (n: number) => rampaEgimi({ alan: [1, 1, 1, n], alt: 0, ust: 1, eksen: 'satir' }, 3, 10);
    expect([r(9) >= 20, r(10) >= 20]).toEqual([true, false]);
  });
  it('v2 haritalarının bütün rampaları merdiven, basamak ya da sahanlık: hiçbirinde dik rampa yok', () => {
    const rampalar = V2_IZGARALAR.flatMap((v) => (v.rampa ?? []).map((r) => ({ harita: v.id, ...r })));
    expect(rampalar.length).toBeGreaterThan(30);
    expect(rampalar.filter((r) => r.tur !== 'basamak')).toEqual([]);
  });
});

describe('F5: fırtınada uçuş iki kat değil', () => {
  it('uçan 1 (225: 2); rüzgâr yine indirir', () => {
    const s = (v: number) => sahne({ v, hava: 'firtina', as: { fly: 60, altitudeFt: 20 } });
    expect([maliyet(s(226)), maliyet(s(225))]).toEqual([1, 2]);
    expect(ruzgarIndirir(s(226), C(s(226)))).toBe(true);
  });
});

describe('F6: yoğun yağmur açık alevi tam söndürür', () => {
  const alevli = (v: number, hava: string) => {
    const s = sahne({ v, hava, map: { objects: [nesne('brazier', o(2)), nesne('cauldron', o(3)), nesne('tent', o(9))] } });
    return applyEvents(s, [surfaceEvent(s, 'fire', [o(7), o(8), o(7, 4), o(8, 4)], 'B', 'enemies')]);
  };
  const tur = (s: BattleState) => { const a = applyEvents(s, ruzgarRoundEvents(s)); return applyEvents(a, weatherRoundEvents(a, () => 0.01)); };
  it.each(['yagmur', 'firtina'])('%s: alev yüzeyi, mangal ve kazan söner; ikinci tur olay yok', (hava) => {
    const s = tur(alevli(226, hava));
    expect([s.map!.zones!.length, ...s.map!.objects!.slice(0, 2).map((x) => x.state)]).toEqual([0, 'out', 'out']);
    expect(weatherRoundEvents(s, () => 0.01).filter((e) => e.type === 'object_changed' || e.type === 'zone_ended')).toEqual([]);
  });
  it('225 yağmurunda yarısı söner, mangal yanar', () => {
    const s = tur(alevli(225, 'yagmur'));
    expect([s.map!.zones![0]!.hexes.length, s.map!.objects![0]!.state]).toEqual([2, undefined]);
  });
  it('tavan altı, çadır yangını ve alev zemini hariç', () => {
    const s0 = alevli(226, 'yagmur');
    const tavan = { ...s0, map: { ...s0.map!, dikey: { tavan: Object.fromEntries([o(2), o(3), o(7), o(8), o(7, 4), o(8, 4)].map((h) => [`${h.col},${h.row}`, 20])) } } } as unknown as BattleState;
    const t = tur(tavan);
    expect([t.map!.zones![0]!.hexes.length, t.map!.objects![0]!.state]).toEqual([4, undefined]);
    const z = s0.map!.zones![0]!;
    const cadir = { ...s0, map: { ...s0.map!, tiles: yer('f'), zones: [{ ...z, id: `yangin:${s0.map!.objects![2]!.id}` }] } } as BattleState;
    const c = tur(cadir);
    expect([c.map!.zones!.length, c.map!.tiles[0]![0]]).toEqual([1, 'f']);
  });
});

describe('F7: kum fırtınasında Algı', () => {
  const p = (s: BattleState) => passivePerception(s, C(s), o(8));
  it('pasif −5, birikmez; 225 cezasız', () => {
    const duz = p(sahne());
    expect(p(sahne({ hava: 'kum' }))).toBe(duz - 5);
    expect(p(sahne({ hava: 'kum', v: 225 }))).toBe(p(sahne({ v: 225 })));
    const iki = sahne({ hava: 'kum' });
    const web = applyEvents(iki, [{ type: 'effect_added', targetId: 'A', effect: { id: 'x', name: 'x', sourceId: 'B', checkDis: ['perception'] } } as never]);
    expect(p(web)).toBeGreaterThanOrEqual(duz - 5);
  });
  it('Ara zarı dezavantajlı: iki zardan düşüğü', () => {
    const ara = (v: number) => {
      const s = sahne({ hava: 'kum', v }); const z = [0.9, 0.1]; let i = 0;
      const r = executeSearch(s, C(s), () => z[i++ % 2] as number);
      if (!r.ok) throw new Error(r.error);
      return (r.events[0] as { natural: number }).natural;
    };
    expect([ara(226), ara(225)]).toEqual([3, 19]);
  });
  it('yurdu çöl olan (Khadyrga) muaf değil', () => {
    const a = combatantFromSheet({ ...blankCharacter('z226').sheet, name: 'Y', raceId: 'human', lineageId: 'khadyrga' } as CharacterSheet, { id: 'A', ownerId: 'p1' });
    expect(p(sahne({ a, hava: 'kum' }))).toBe(p(sahne({ a })) - 5);
  });
  it('hafif örtü ve yağışla birikmeyen tek kapı', () => expect([yogunYagis(sahne({ hava: 'kum' })), yogunYagis(sahne({ hava: 'sis' }))]).toEqual([true, false]));
});

describe('C: derin kar, derin kum ve kum tepesi seçilebilir', () => {
  it('tehlike katmanında; altıgen bilgisinde adı ve zorlu arazi (TR/EN)', async () => {
    const adlar: Record<string, [string, string]> = { q: ['Kar', 'Snow'], D: ['Derin kum', 'Deep sand'], d: ['Kum tepesi', 'Dune'] };
    for (const [ch, [tr, en]] of Object.entries(adlar)) {
      const s = sahne({ tiles: yer('.').map((r, i) => (i === 3 ? `${r.slice(0, 6)}${ch}${r.slice(7)}` : r)) });
      expect([...hazardHexes(s, {})].filter(([, k]) => k.includes('rough')).map(([k]) => k), ch).toEqual(['6,3']);
      await setLang('tr');
      expect(terrainInfo(s, o(6))).toContain(tr); expect(terrainInfo(s, o(6))).toContain('zorlu arazi');
      await setLang('en');
      expect(terrainInfo(s, o(6))).toContain(en); expect(terrainInfo(s, o(6))).toContain('Difficult Terrain');
    }
    await setLang('tr');
  });
});
