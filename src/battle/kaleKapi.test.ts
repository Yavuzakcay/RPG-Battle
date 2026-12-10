/**
 * Görev KALE-GECE-KAPISI (kural sürümü 128): kale gece kapısı. Fikstür `src/map/fixtures/kaleKapi.ts` (haritadan bağımsız;
 * kural `map.kapiKurali` ezmesiyle). Kademe geçişleri, zincir kırma (bir → eğik, iki → düşüş), köprüyü tutanlar (0/1/3,
 * kıran hariç), Athletics hasar tablosu ve bölüşme, kepenk aralıkları, kilit (3 başarısızlık), kapı kırma = gürültü,
 * Game Master düğmesi sessiz, gürültü → alarm + gizlilik biter + surdan ok/yağ, replay, 127'de kapı yok.
 */
import { describe, expect, it } from 'vitest';
import { dice, GM, mk, P1, scripted, sword } from './fixtures';
import { execute, startBattle } from './index';
import { applyEvents } from './reduce';
import { presetObjects } from './objects';
import { catchDice, gateImage, gateRoundEvents, gateState, liftOutcome } from './kaleKapi';
import { KALE_KAPI_VERSION } from './kaleKapiSurum';
import { KALE_KAPI_KURALI, KALE_KAPI_OBJECTS, KALE_KAPI_TILES } from '../map/fixtures/kaleKapi';
import type { Offset } from '../rules/hex';
import type { Rng } from '../rules/dice';
import { FRESH_ECONOMY, type BattleEvent, type BattleState, type Combatant, type Command, type KapiKademe } from './types';

const H = (col: number, row: number): Offset => ({ col, row });
const high: Rng = () => 0.99;

interface Opts { ver?: number; stage?: KapiKademe; noRule?: boolean }
function field(parts0: Combatant[], pos0: Record<string, Offset>, o: Opts = {}): BattleState {
  // Uzakta bir düşman (savaş taraf yokluğundan bitmesin; sur savunması ayakta düşman ister).
  const parts = [...parts0, mk('Z', { side: 'enemies' })];
  const pos = { ...pos0, Z: H(14, 0) };
  const s = startBattle('kk', 'kk', parts, () => 0.5, { kuralSurumu: o.ver ?? KALE_KAPI_VERSION,
    map: { id: 'col', variantId: 'gunduz', ruleToggles: { darkness: false, trap: false } } } as never).state;
  const combatants = { ...s.combatants };
  for (const [id, p] of Object.entries(pos)) combatants[id] = { ...(combatants[id] as Combatant), pos: p };
  const base: BattleState = { ...s, status: 'active', order: parts.map((c) => c.id), turnIndex: 0, combatants,
    map: { ...(s.map as NonNullable<BattleState['map']>), tiles: KALE_KAPI_TILES, objects: presetObjects(KALE_KAPI_OBJECTS),
      ...(o.noRule ? {} : { kapiKurali: { ...KALE_KAPI_KURALI, baslangic: 1 } }) } };
  if (!o.stage || o.stage === 1) return base;
  // Kademeye Game Master düğmesiyle (sessiz) gelinir.
  const r = execute(base, { type: 'gate_gm_open', to: o.stage }, GM, high);
  if (!r.ok) throw new Error(r.error);
  return r.state;
}
const A = (id = 'A', p: Partial<Combatant> = {}) => mk(id, { ownerId: 'p1', ...p });
const E = (id = 'E', p: Partial<Combatant> = {}) => mk(id, { side: 'enemies', ...p });
const run = (s: BattleState, cmd: Command, rng: Rng = high) => execute(s, cmd, P1, rng);
const ok = (r: ReturnType<typeof execute>) => { if (!r.ok) throw new Error(r.error); return r; };
const of = <T extends BattleEvent['type']>(evs: BattleEvent[], type: T) => evs.filter((e): e is Extract<BattleEvent, { type: T }> => e.type === type);
const obj = (s: BattleState, id: string) => s.map?.objects?.find((x) => x.id === id);
const tile = (s: BattleState, h: Offset) => s.map?.tiles[h.row]?.[h.col];
/** Zincirin HP'si (tek vuruşta kopsun diye). */
const weak = (s: BattleState, hp = 1): BattleState => ({ ...s, map: { ...(s.map as NonNullable<BattleState['map']>),
  objects: (s.map?.objects ?? []).map((x) => (x.kind === 'gate_chain' ? { ...x, hp } : x)) } });
/** Kılıçla zincire vuruş: d20 15 (isabet), hasar 8. */
const hitChain = (s: BattleState, actorId: string, chain: string) =>
  run(s, { type: 'attack_object', actorId, objectId: chain, option: sword }, scripted([20, 15], [8, 8]));

describe('KALE-GECE-KAPISI: kademeler ve Game Master düğmesi', () => {
  it('başlangıç kademe 1, köprü kalkık; Game Master sırayla açar, sessiz (gürültü yok), köprü altıgenleri p olur', () => {
    let s = field([A()], { A: H(1, 3) });
    expect(gateState(s)).toMatchObject({ stage: 1, bridge: 'up' });
    expect(tile(s, H(4, 3))).toBe('w');
    const stages: number[] = [];
    for (let i = 0; i < 3; i++) {
      const r = ok(execute(s, { type: 'gate_gm_open' }, GM, high));
      expect(of(r.events, 'gate_noise')).toEqual([]);
      s = r.state;
      stages.push(gateState(s).stage);
    }
    expect(stages).toEqual([2, 3, 4]);
    expect([tile(s, H(4, 3)), tile(s, H(5, 3))]).toEqual(['p', 'p']);
    expect([obj(s, 'kopru')?.state, obj(s, 'kepenk')?.state, obj(s, 'kapi')?.state]).toEqual(['open', 'open', 'open']);
    expect(execute(s, { type: 'gate_gm_open' }, GM, high).ok).toBe(false);
  });
  it('Game Master `to` ile birden açar; oyuncu açamaz; kademe görseli kuraldan', () => {
    const s = field([A()], { A: H(1, 3) });
    expect(execute(s, { type: 'gate_gm_open' }, P1, high).ok).toBe(false);
    expect(gateImage(s)).toBe('maps/test/kale-kapi-1.webp');
    const r = ok(execute(s, { type: 'gate_gm_open', to: 4 }, GM, high));
    expect(of(r.events, 'gate_stage_changed').map((e) => e.stage)).toEqual([2, 3, 4]);
    expect(gateImage(r.state)).toBe('maps/test/kale-kapi-4.webp');
  });
  it('127 ve altında kapı yok: Game Master düğmesi ve kepenk reddedilir', () => {
    const s = field([A()], { A: H(5, 3) }, { ver: KALE_KAPI_VERSION - 1 });
    expect(execute(s, { type: 'gate_gm_open' }, GM, high).ok).toBe(false);
    expect(run(s, { type: 'gate_lift', actorId: 'A' }).ok).toBe(false);
  });
  it('Game Master anahtarı kapalıyken kapı kuralı yok', () => {
    const s = field([A()], { A: H(1, 3) });
    const off = { ...s, map: { ...(s.map as NonNullable<BattleState['map']>), ruleToggles: { ...s.map?.ruleToggles, kapiGecidi: false } } };
    expect(execute(off, { type: 'gate_gm_open' }, GM, high).ok).toBe(false);
  });
});

describe('KALE-GECE-KAPISI: zincirler ve köprü', () => {
  it('zincir yalnız kesici/ateş/yıldırım/soğukla hasar alır (ezici 0)', () => {
    const s = field([A()], { A: H(3, 2) });
    const mace = { ...sword, label: 'Mace', damageType: 'bludgeoning' };
    const r = ok(run(s, { type: 'attack_object', actorId: 'A', objectId: 'zincir-kuzey', option: mace }, scripted([20, 15], [8, 8])));
    expect(of(r.events, 'object_damaged')[0]).toMatchObject({ damage: 0, hpAfter: 15 });
    const r2 = ok(hitChain(s, 'A', 'zincir-kuzey'));
    expect(of(r2.events, 'object_damaged')[0]).toMatchObject({ damage: 11, hpAfter: 4 });
  });
  it('bir zincir kopunca köprü eğilir (kademe 1), ikincisi kopunca köprü düşer (kademe 2)', () => {
    const s = weak(field([A(), A('B')], { A: H(3, 2), B: H(3, 4) }));
    const r1 = ok(hitChain(s, 'A', 'zincir-kuzey'));
    expect(gateState(r1.state)).toMatchObject({ stage: 1, bridge: 'tilted' });
    expect(obj(r1.state, 'kopru')?.state).toBe('tipped');
    const s2 = { ...r1.state, turnIndex: 1 };
    const r2 = ok(hitChain(s2, 'B', 'zincir-guney'));
    expect(gateState(r2.state)).toMatchObject({ stage: 2, bridge: 'down' });
    expect(tile(r2.state, H(4, 3))).toBe('p');
    // Tutan yok: köprü gürültüyle düşer.
    expect(of(r2.events, 'gate_noise')).toHaveLength(1);
  });
  it('köprü indikten sonra zincire ve köprüye saldırılmaz; kepenk inikken kapıya saldırılmaz', () => {
    const s = field([A()], { A: H(5, 3) }, { stage: 2 });
    expect(hitChain(s, 'A', 'zincir-kuzey').ok).toBe(false);
    expect(run(s, { type: 'attack_object', actorId: 'A', objectId: 'kepenk', option: sword }).ok).toBe(false);
    expect(run({ ...s, combatants: { ...s.combatants, A: { ...(s.combatants.A as Combatant), pos: H(6, 3) } } },
      { type: 'attack_object', actorId: 'A', objectId: 'kapi', option: sword }).ok).toBe(false);
  });
});

describe('KALE-GECE-KAPISI: köprüyü tutma (Athletics)', () => {
  it('hasar tablosu: (15 − toplam) d6; ≥ 15 hasarsız; ≤ 0 → 15d6', () => {
    expect([catchDice(14), catchDice(5), catchDice(0), catchDice(-4), catchDice(15), catchDice(22)]).toEqual([1, 10, 15, 15, 0, 0]);
  });
  it('hazırlanma: köprü altında, en çok 3; dışarıdan reddedilir; vazgeçilir', () => {
    const parts = [A('A'), A('B'), A('C'), A('D'), A('X')];
    let s = field(parts, { A: H(3, 2), B: H(3, 3), C: H(3, 4), D: H(3, 3), X: H(1, 1) });
    expect(run(s, { type: 'bridge_catch', actorId: 'X', on: true }).ok).toBe(false);
    for (const id of ['A', 'B', 'C']) s = ok(run(s, { type: 'bridge_catch', actorId: id, on: true })).state;
    expect(run(s, { type: 'bridge_catch', actorId: 'D', on: true }).ok).toBe(false);
    s = ok(run(s, { type: 'bridge_catch', actorId: 'B', on: false })).state;
    expect(gateState(s).catchers).toEqual(['A', 'C']);
  });
  function fallWith(catchers: string[], rolls: Array<[number, number]>, skill = 3) {
    const parts = [A('K', { skills: { athletics: skill } }), A('A', { skills: { athletics: skill } }), A('B', { skills: { athletics: skill } }), A('C', { skills: { athletics: skill } })];
    // K zinciri kırar (köprü altında olsa da tutamaz); diğer zincir zaten kopmuş.
    let s = weak(field(parts, { K: H(3, 2), A: H(3, 3), B: H(3, 4), C: H(3, 3) }));
    s = { ...s, map: { ...(s.map as NonNullable<BattleState['map']>), objects: (s.map?.objects ?? []).filter((x) => x.id !== 'zincir-guney') } };
    for (const id of [...(catchers.length < 3 ? ['K'] : []), ...catchers]) s = ok(run(s, { type: 'bridge_catch', actorId: id, on: true })).state;
    return ok(run(s, { type: 'attack_object', actorId: 'K', objectId: 'zincir-kuzey', option: sword }, scripted([20, 15], [8, 8], ...rolls)));
  }
  it('tutan yok (kıran hariç): gürültü; bir tutan: sessiz, hasar bölünmez', () => {
    const none = fallWith([], []);
    expect(of(none.events, 'map_effect').filter((e) => e.rule === 'kapiGecidi')).toEqual([]);
    expect(of(none.events, 'gate_noise')).toHaveLength(1);
    // A: d20 10 + 3 = 13 → 2d6 = 4 + 5 = 9, tek tutan → 9.
    const one = fallWith(['A'], [[20, 10], ...dice(6, 4, 5)]);
    const fx = of(one.events, 'map_effect').filter((e) => e.rule === 'kapiGecidi');
    expect(fx.map((e) => e.targetId)).toEqual(['A']);
    expect(fx[0]).toMatchObject({ roll: { total: 13 }, damage: { rolls: [4, 5], raw: 9 } });
    expect(of(one.events, 'gate_noise')).toEqual([]);
    expect(gateState(one.state).stage).toBe(2);
  });
  it('üç tutan: her biri kendi zarını atar, kendi hasarı ÷ 3 yukarı yuvarlanır; 15+ hasarsız', () => {
    // A 13 → 2d6 (6+5 = 11 → 4), B 16 → 0, C 4 → 11d6 (hepsi 1 = 11 → 4).
    const r = fallWith(['A', 'B', 'C'], [[20, 10], ...dice(6, 6, 5), [20, 13], [20, 1], ...dice(6, ...Array(11).fill(1))]);
    const fx = of(r.events, 'map_effect').filter((e) => e.rule === 'kapiGecidi');
    expect(fx.map((e) => [e.targetId, e.roll?.total, e.damage?.raw ?? 0])).toEqual([['A', 13, 4], ['B', 16, 0], ['C', 4, 4]]);
    expect(fx[2]?.damage?.rolls).toHaveLength(11);
    expect(of(r.events, 'gate_noise')).toEqual([]);
  });
});

describe('KALE-GECE-KAPISI: kepenk', () => {
  it('aralıklar toplamdan: 10 kalkmaz, 11 ve 15 sesli, 16 ve 20 sessiz', () => {
    expect([10, 11, 15, 16, 20].map(liftOutcome)).toEqual(['kalkmaz', 'sesli', 'sesli', 'sessiz', 'sessiz']);
  });
  it('kalkmaz: eylem harcanır, aynı tur yeniden denenmez; sesli: kademe 3 + gürültü; sessiz: kademe 3, gürültü yok', () => {
    const s = field([A('A', { skills: { athletics: 0 } }), A('B', { skills: { athletics: 0 } })], { A: H(5, 3), B: H(5, 2) }, { stage: 2 });
    const fail1 = ok(run(s, { type: 'gate_lift', actorId: 'A' }, scripted([20, 10])));
    expect(of(fail1.events, 'gate_roll')[0]).toMatchObject({ outcome: 'kalkmaz', total: 10 });
    expect(gateState(fail1.state).stage).toBe(2);
    expect(run({ ...fail1.state, combatants: { ...fail1.state.combatants, A: { ...(fail1.state.combatants.A as Combatant), economy: FRESH_ECONOMY } } },
      { type: 'gate_lift', actorId: 'A' }).ok).toBe(false);
    const loud = ok(run(s, { type: 'gate_lift', actorId: 'A' }, scripted([20, 11])));
    expect([gateState(loud.state).stage, of(loud.events, 'gate_noise').length, obj(loud.state, 'kepenk')?.state]).toEqual([3, 1, 'open']);
    const quiet = ok(run(s, { type: 'gate_lift', actorId: 'A' }, scripted([20, 16])));
    expect([gateState(quiet.state).stage, of(quiet.events, 'gate_noise').length]).toEqual([3, 0]);
  });
  it('bitişik olmayan ve köprü inmeden kaldıramaz', () => {
    expect(run(field([A()], { A: H(1, 3) }, { stage: 2 }), { type: 'gate_lift', actorId: 'A' }).ok).toBe(false);
    expect(run(field([A()], { A: H(5, 3) }), { type: 'gate_lift', actorId: 'A' }).ok).toBe(false);
  });
});

describe('KALE-GECE-KAPISI: kapı (kilit ve kırma)', () => {
  const thief = (p: Partial<Combatant> = {}) => A('A', { toolProfs: ['thieves-tools'], ...p });
  it("Thieves' Tools gerekir; başarı sessiz açar (kademe 4)", () => {
    expect(run(field([A()], { A: H(6, 3) }, { stage: 3 }), { type: 'gate_pick', actorId: 'A' }).ok).toBe(false);
    const r = ok(run(field([thief()], { A: H(6, 3) }, { stage: 3 }), { type: 'gate_pick', actorId: 'A' }, scripted([20, 13])));
    expect([gateState(r.state).stage, of(r.events, 'gate_noise').length, obj(r.state, 'kapi')?.state]).toEqual([4, 0, 'open']);
  });
  it('3 başarısızlıkta kilit bozulur, sonra yalnız kırılır; bozulma gürültü değil', () => {
    let s = field([thief()], { A: H(6, 3) }, { stage: 3 });
    for (let i = 1; i <= 3; i++) {
      const r = ok(run({ ...s, combatants: { ...s.combatants, A: { ...(s.combatants.A as Combatant), economy: FRESH_ECONOMY } } },
        { type: 'gate_pick', actorId: 'A' }, scripted([20, 2])));
      expect(of(r.events, 'gate_noise')).toEqual([]);
      s = r.state;
      expect(gateState(s).lockFails).toBe(i);
    }
    expect(gateState(s).lockBroken).toBe(true);
    expect(run(s, { type: 'gate_pick', actorId: 'A' }).ok).toBe(false);
  });
  it('kapıyı kırmak: kademe 4 ve gürültü', () => {
    let s = field([A()], { A: H(6, 3) }, { stage: 3 });
    s = { ...s, map: { ...(s.map as NonNullable<BattleState['map']>), objects: (s.map?.objects ?? []).map((x) => (x.id === 'kapi' ? { ...x, hp: 1 } : x)) } };
    const r = ok(run(s, { type: 'attack_object', actorId: 'A', objectId: 'kapi', option: sword }, scripted([20, 19], [8, 8])));
    expect(obj(r.state, 'kapi')).toBeUndefined();
    expect([gateState(r.state).stage, of(r.events, 'gate_noise').length]).toEqual([4, 1]);
  });
});

describe('KALE-GECE-KAPISI: gürültü', () => {
  it('gürültü: uyuyan grup alarm verir, gizlenen parti üyesi görünür; Game Master düğmesi gürültü yapmaz', () => {
    let s = field([A('A', { skills: { athletics: 0 } }), A('B'), E('E')], { A: H(5, 3), B: H(5, 2), E: H(12, 3) }, { stage: 2 });
    s = { ...s, groups: [{ id: 'nobet', state: 'asleep', hexes: [H(12, 3)], members: ['E'] }],
      combatants: { ...s.combatants, B: { ...(s.combatants.B as Combatant), hidden: { dc: 15 } as never }, E: { ...(s.combatants.E as Combatant), asleep: true } } };
    const loud = ok(run(s, { type: 'gate_lift', actorId: 'A' }, scripted([20, 12])));
    expect(of(loud.events, 'revealed').map((e) => e.actorId)).toEqual(['B']);
    expect(of(loud.events, 'group_alarmed').map((e) => e.groupId)).toEqual(['nobet']);
    const gm = ok(execute(s, { type: 'gate_gm_open' }, GM, high));
    expect([of(gm.events, 'gate_noise').length, of(gm.events, 'group_alarmed').length, of(gm.events, 'revealed').length]).toEqual([0, 0, 0]);
  });
  it('gürültüden sonra kapı açılana dek tur başında surdan ok ve kızgın yağ; kapı açılınca durur', () => {
    let s = field([A('A', { skills: { athletics: 0 }, ac: 10 }), E('E')], { A: H(5, 3), E: H(12, 3) }, { stage: 2 });
    s = ok(run(s, { type: 'gate_lift', actorId: 'A' }, scripted([20, 12]))).state;
    const mid: Rng = () => 0.5;
    expect(gateRoundEvents(s, mid)).toEqual([]);
    const later = { ...s, round: s.round + 1 };
    const evs = gateRoundEvents(later, mid);
    const fx = of(evs, 'map_effect');
    // İki ok (savunucu başına) + kapı önündeki A'ya kızgın yağ.
    expect(fx).toHaveLength(3);
    expect(fx[2]).toMatchObject({ targetId: 'A', roll: { label: 'DEX save' }, damage: { type: 'fire' } });
    const open = ok(execute(later, { type: 'gate_gm_open' }, GM, high)).state;
    expect(gateRoundEvents(open, high)).toEqual([]);
  });
});

describe('KALE-GECE-KAPISI: replay', () => {
  it('olaylar baştan oynatılınca aynı kapı durumu', () => {
    const s0 = weak(field([A('A', { skills: { athletics: 3 } }), A('B', { skills: { athletics: 3 } })], { A: H(3, 2), B: H(3, 4) }));
    const all: BattleEvent[] = [];
    let s = s0;
    const step = (cmd: Command, rng: Rng, ctx = P1) => { const r = ok(execute(s, cmd, ctx, rng)); all.push(...r.events); s = r.state; };
    step({ type: 'bridge_catch', actorId: 'B', on: true }, high);
    step({ type: 'attack_object', actorId: 'A', objectId: 'zincir-kuzey', option: sword }, scripted([20, 15], [8, 8]));
    // İkinci zincire bitişik yere (konum olaylarda değil; karşılaştırma kapı, zemin ve tutanın canı).
    s = { ...s, combatants: { ...s.combatants, A: { ...(s.combatants.A as Combatant), pos: H(3, 3), economy: FRESH_ECONOMY } } };
    step({ type: 'attack_object', actorId: 'A', objectId: 'zincir-guney', option: sword }, scripted([20, 15], [8, 8], [20, 9], ...dice(6, 2, 2, 2)));
    step({ type: 'gate_gm_open', to: 4 }, high, GM);
    const base = applyEvents(s0, []);
    const again = applyEvents(base, all);
    expect(again.map?.kapiGecidi).toEqual(s.map?.kapiGecidi);
    expect(again.map?.tiles).toEqual(s.map?.tiles);
    expect(again.combatants.B?.hp).toBe(s.combatants.B?.hp);
    expect(s.combatants.B?.hp).toBeLessThan(20);
  });
});
