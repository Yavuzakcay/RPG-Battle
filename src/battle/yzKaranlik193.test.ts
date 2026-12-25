/**
 * Görev YZ-KARANLIK (kural sürümü 193): karanlıkta hiç düşman görmeyen yaratık yerinde beklemez, karşı tarafı gerçek yerini
 * okumadan arar. 192 ve altında turunu bitirirdi.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { execute, startBattle } from './index';
import type { BattleEvent, BattleState, Combatant, Command } from './index';
import { chooseCommand, chooseEnemyCommand } from './ai';
import { currentActorId } from './common';
import { combatantFromMonster } from './create';
import { GM, P1, mk, scripted, sword } from './fixtures';
import { canSee } from './maprules';
import { YZ_KARANLIK_VERSION as V } from './yzKaranlikSurum';
import { cuggulMonsters, getMonster } from '../data';
import { UC_FT, registerFixtureMap } from '../map/fixtures/ucFt';
import type { RawMap } from '../map/maps';
import { seededRng } from '../rules/dice';
import { distance, type Offset } from '../rules/hex';

const SUTUN = 40, SATIR = 11;
const KARANLIK = { id: 'darkness', darkvisionFt: 60, unlitSightFt: 10, unseenTargetsUntargetable: true, unseenAttackerAdvantage: true, lights: [] };
const harita = (id: string, hexFeet: 5 | 3, rules: unknown[]): RawMap => ({ ...UC_FT, id, size: { cols: SUTUN, rows: SATIR }, hexFeet,
  tiles: Array.from({ length: SATIR }, () => '.'.repeat(SUTUN)), startZones: { players: { colRange: [2, 4] }, enemies: { colRange: [37, 39] } },
  variants: [{ ...UC_FT.variants![0]!, rules }] } as unknown as RawMap);
for (const m of [harita('kr-5', 5, [KARANLIK]), harita('kr-3', 3, [KARANLIK]), harita('kr-gunduz', 5, []), harita('kr-gece', 5, [{ id: 'night', lights: [] }])]) registerFixtureMap(m);

const o = (col: number, row: number): Offset => ({ col, row });
const pence = { name: 'Claw', bonus: 4, damageDice: '1d6+2', damageType: 'slashing', repeat: 1, ranged: false, reachFt: 5, text: '' };
const dusman = (id: string, p: Partial<Combatant> = {}) => mk(id, { side: 'enemies', hp: 40, maxHp: 40, attacks: [pence], ...p });
const kahraman = (id: string, p: Partial<Combatant> = {}) => mk(id, { ownerId: 'p1', hp: 40, maxHp: 40, weaponOptions: [sword], ...p });
/** İlk yazılan önce oynar. */
function sahne(parts: Combatant[], at: Record<string, Offset>, id = 'kr-5', surum = V): BattleState {
  const { state } = startBattle('s', 'd-z-zemin', parts, scripted(...parts.map((_, i) => [20, 20 - i] as [number, number])), { kuralSurumu: surum, map: { id } });
  return { ...state, status: 'active', combatants: Object.fromEntries(Object.entries(state.combatants).map(([k, c]) => [k, { ...(c as Combatant), pos: at[k] ?? null }])) };
}
const c = (s: BattleState, id: string) => s.combatants[id] as Combatant;
const sec = (s: BattleState): Command => (c(s, currentActorId(s)).side === 'enemies' ? chooseEnemyCommand(s) : chooseCommand(s));
const uygula = (s: BattleState, cmd: Command, rng = scripted([20, 10], [20, 10], [6, 3])): { state: BattleState; events: BattleEvent[] } => {
  const r = execute(s, cmd, c(s, currentActorId(s)).side === 'enemies' ? GM : P1, rng);
  if (!r.ok) throw new Error(`${JSON.stringify(cmd)}: ${r.error}`);
  return r;
};
/** Sıradakinin turu, bitirilmiş. */
function tur(s: BattleState, rng = scripted([20, 10], [20, 10], [6, 3])): { state: BattleState; adimlar: Command[]; events: BattleEvent[] } {
  const id = currentActorId(s), adimlar: Command[] = [], events: BattleEvent[] = [];
  for (let i = 0; i < 12 && currentActorId(s) === id && s.status === 'active'; i++) {
    const cmd = sec(s), r = uygula(s, cmd, rng);
    adimlar.push(cmd); events.push(...r.events); s = r.state;
  }
  return { state: s, adimlar, events };
}
/** Biri ötekini görene dek turlar (en çok `n` raunt); görüldüğü raunt, yoksa null. */
function gorusme(s: BattleState, n: number): number | null {
  const rng = seededRng(1);
  while (s.round <= n && s.status === 'active') {
    s = tur(s, rng).state;
    if (canSee(s, c(s, 'A'), c(s, 'B')) || canSee(s, c(s, 'B'), c(s, 'A'))) return s.round;
  }
  return null;
}
const yer = (s: BattleState, id: string) => c(s, id).pos as Offset;

describe('karanlıkta düşman görmeyen yaratık arar', () => {
  for (const id of ['kr-5', 'kr-3']) {
    it(`${id}: düşman da parti de karşı başlangıç bölgesine yürür; 192 yerinde bekler`, () => {
      const s = sahne([dusman('B'), kahraman('A')], { B: o(37, 5), A: o(2, 5) }, id);
      expect(canSee(s, c(s, 'B'), c(s, 'A'))).toBe(false);
      const t = tur(s);
      expect([...new Set(t.adimlar.map((x) => x.type))]).toEqual(['move', 'end_turn']);
      expect(yer(t.state, 'B').col).toBeLessThan(33);
      const p = tur(t.state);
      expect([...new Set(p.adimlar.map((x) => x.type))]).toEqual(['move', 'end_turn']);
      expect(yer(p.state, 'A').col).toBeGreaterThan(6);
      expect(sec({ ...s, kuralSurumu: V - 1 }).type).toBe('end_turn');
      expect(gorusme(s, 6)).not.toBeNull();
      expect(gorusme({ ...s, kuralSurumu: V - 1 }, 6)).toBeNull();
    });
  }

  it('gerçek yeri okumaz: görülmeyen düşman nerede olursa olsun ilk iki turu aynı', () => {
    const rota = (a: Offset): Command[] => {
      let s = sahne([dusman('B'), kahraman('A', { speed: 0 })], { B: o(37, 5), A: a });
      const l: Command[] = [];
      for (let i = 0; i < 4; i++) { const t = tur(s); s = t.state; l.push(...t.adimlar); }
      return l;
    };
    const bir = rota(o(2, 5));
    expect(bir.filter((x) => x.type === 'move').length).toBeGreaterThan(3);
    expect(rota(o(20, 0))).toEqual(bir);
    expect(rota(o(39, 10))).toEqual(bir);
  });

  it('başlangıç bölgesi boşsa haritanın bakılmamış yerlerini arar ve bulur', () => {
    const s = sahne([dusman('B'), kahraman('A', { speed: 0 })], { B: o(37, 5), A: o(20, 0) });
    const n = gorusme(s, 25);
    expect(n).toBeGreaterThan(6);
  });

  it('dostunun gördüğü düşmana gider', () => {
    // C 60 ft görür ve A'nın yanındadır; B görmez: başlangıç bölgesine (sol) değil, sağ alttaki A'ya yürür.
    const s = sahne([dusman('B'), dusman('C', { darkvision: 60 }), kahraman('A')], { B: o(25, 1), C: o(36, 9), A: o(37, 9) });
    expect([canSee(s, c(s, 'B'), c(s, 'A')), canSee(s, c(s, 'C'), c(s, 'A'))]).toEqual([false, true]);
    const once = distance(yer(s, 'B'), yer(s, 'A'));
    expect(distance(yer(tur(s).state, 'B'), yer(s, 'A'))).toBeLessThan(once - 4);
  });

  it('gözden kaybolanı önce en son gördüğü yerde arar', () => {
    const s = sahne([dusman('B'), kahraman('A')], { B: o(20, 5), A: o(2, 5) });
    const iz = { ...s, karanlikIz: { enemies: { son: [o(35, 5)], bakilan: [] } } };
    expect(yer(tur(iz).state, 'B').col).toBeGreaterThan(24);
    expect(yer(tur(s).state, 'B').col).toBeLessThan(16);
  });

  it('iz: görürken yeri yazılır, görmeden biten turda bakılan yer eklenir; olaylarda yok', () => {
    const s = sahne([dusman('B', { darkvision: 60, speed: 0 }), kahraman('A', { speed: 0 })], { B: o(12, 5), A: o(2, 5) });
    const t = uygula(s, { type: 'end_turn', actorId: 'B' });
    expect(t.state.karanlikIz?.enemies).toEqual({ son: [o(2, 5)], bakilan: [] });
    const p = uygula(t.state, { type: 'end_turn', actorId: 'A' });
    expect(p.state.karanlikIz?.party).toEqual({ bakilan: [{ ...o(2, 5), r: 2 }] });
    expect(JSON.stringify([...t.events, ...p.events])).not.toContain('karanlikIz');
  });
});

describe('değişmeyenler', () => {
  it('uyuyan ve habersiz düşman aranmaz; uyuyan ve habersiz yaratık beklemeyi sürdürür', () => {
    for (const hal of [{ asleep: true }, { unaware: true }] as Array<Partial<Combatant>>) {
      const s = sahne([kahraman('A'), dusman('B', hal)], { A: o(2, 5), B: o(37, 5) });
      expect(sec(s).type).toBe('end_turn');
      const d = sahne([dusman('B', hal), kahraman('A')], { A: o(2, 5), B: o(37, 5) });
      expect(sec(d).type).toBe('end_turn');
    }
  });
  it('sakin Cuggul yerinde kalır', () => {
    const m = cuggulMonsters()[0]!;
    const s = sahne([{ ...combatantFromMonster(getMonster(m.id), { id: 'B' }) }, kahraman('A')], { B: o(37, 5), A: o(2, 5) });
    expect(sec(s).type).toBe('end_turn');
  });
  it('gündüz ve 192\'de iz tutulmaz, karar aynı', () => {
    const g = sahne([dusman('B'), kahraman('A')], { B: o(37, 5), A: o(2, 5) }, 'kr-gunduz');
    expect(sec(g)).toEqual(sec({ ...g, kuralSurumu: V - 1 }));
    expect(tur(g).state.karanlikIz).toBeUndefined();
    const s = sahne([dusman('B'), kahraman('A')], { B: o(37, 5), A: o(2, 5) }, 'kr-5', V - 1);
    expect(tur(s).state.karanlikIz).toBeUndefined();
  });
});

describe('siperli yer karanlıkta hedefi kaybettirmez', () => {
  it('okçu artık göremeyeceği sipere geçmez, atışını yapar; 192 geçip hedefini kaybederdi', () => {
    const scout = { ...combatantFromMonster(getMonster('scout'), { id: 'B' }), darkvision: 60 };
    const s0 = sahne([scout, kahraman('A', { darkvision: 60 })], { B: o(14, 5), A: o(2, 5) }, 'kr-gece');
    // Kum tepesi (`d`, yarım siper) iki altıgen geride: oradan iki taraf da ötekini görmez, kör atışın artısı ile eksisi birbirini götürür.
    const s = { ...s0, map: { ...s0.map!, tiles: s0.map!.tiles.map((t, r) => (r === 5 ? `${t.slice(0, 16)}d${t.slice(17)}` : t)) } };
    const atis = (l: BattleEvent[]) => l.filter((e) => e.type === 'attack_resolved').length;
    const eski = tur({ ...s, kuralSurumu: V - 1 }), yeni = tur(s);
    expect(eski.adimlar[0]).toMatchObject({ type: 'move', to: o(16, 5) });
    expect(atis(eski.events)).toBe(0);
    expect(atis(yeni.events)).toBeGreaterThan(0);
    expect(canSee(yeni.state, c(yeni.state, 'B'), c(yeni.state, 'A'))).toBe(true);
  });
});
