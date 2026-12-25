/**
 * Görev MESAFE-GOVDE-3FT eki (kural sürümü 165; CANAVAR-EFEKT-TARAMA bulgusu): ince ızgarada (3 ft) çağrılanın yeri çağıranın
 * gövdesinin dışında aranır (`cagriYeri165.ts`). Her çağırıcıda: çağırma çalışır, çağrılanın gövdesi hiçbir gövdeyle çakışmaz ve
 * menzil içindedir. 164 ve altı ile 5 ft ızgara eski yerleri verir.
 */
import { afterEach, describe, expect, it } from 'vitest';
import p7 from '../../tests/fixtures/paket-p7.json';
import yetenekler from '../../data/canavar-yetenekleri.json';
import guclar from '../../data/katalog-gucler.json';
import { classData, getMonster } from '../data';
import { validatePack } from '../content/schema';
import { applyPackSubclasses } from '../content/paket';
import { combatantFromMonster, startBattle } from './create';
import { execute } from './commands';
import { applyEvents } from './reduce';
import { bodyAt, gap } from './body';
import { cagriYerleri165 } from './cagriYeri165';
import { spawnMonsters } from './katalog109Faz';
import { monsterAfterEvents } from './monsterAbilities';
import { kitHero } from './k54bKit';
import { registerFixtureMap } from '../map/fixtures/ucFt';
import { distance, type Offset } from '../rules/hex';
import { desertRoundEvents } from './desert';
import { forestRoundEvents } from './forest';
import { setVarsayilanIzgara } from '../map/maps';
import { GM, mk, P1 } from './fixtures';
import type { BattleEvent, BattleState, Combatant, Command } from './types';

registerFixtureMap();
const high = () => 0.95;
const O: Offset = { col: 20, row: 15 };
const C = (s: BattleState, id: string) => s.combatants[id] as Combatant;
const canavar = (id: string, m: string, surum: number, ek: Partial<Combatant> = {}): Combatant =>
  ({ ...combatantFromMonster(getMonster(m), { id, kuralSurumu: surum }), side: 'enemies' as const, ...ek }) as Combatant;

/** 41 × 31 düz sahne: `cs[0]` ortada ve sırada, öbürleri verilen yerde; `ft` 3 (v2 haritalar gibi çok altıgen açık) ya da 5. */
function sahne(cs: Combatant[], yer: Record<string, Offset> = {}, { surum = 165, ft = 3, coklu = ft === 3, status = 'active' }: { surum?: number; ft?: 3 | 5; coklu?: boolean; status?: BattleState['status'] } = {}): BattleState {
  const s0 = startBattle('c165', 'c165', cs, () => 0.5, { kuralSurumu: surum, map: { id: ft === 3 ? 'uc-ft-ornek' : 'col' } } as never).state;
  const { hexFeet: _h, ...base } = s0 as BattleState & { hexFeet?: number };
  const combatants = Object.fromEntries(Object.values(s0.combatants).map((c, i) => [c.id, { ...c, pos: yer[c.id] ?? (c.id === cs[0]!.id ? O : { col: 2 + i * 3, row: 2 }) }]));
  return { ...base, ...(ft === 3 ? { hexFeet: 3 } : {}), multiHex: coklu, status, order: [cs[0]!.id, ...cs.slice(1).map((c) => c.id)], turnIndex: 0, combatants,
    map: { ...(s0.map as NonNullable<BattleState['map']>), tiles: Array.from({ length: 31 }, () => '.'.repeat(41)), objects: [], zones: [] } } as BattleState;
}
const cagrilan = (evs: BattleEvent[]) => evs.flatMap((e) => (e.type === 'summoned' ? [e.combatant] : []));

/** Çağrılanların gövdesi harita içinde ve hiçbir gövdeyle çakışmıyor; çağırana uzaklığı en çok `enUzak` altıgen. */
function temiz(s: BattleState, sahip: Combatant, yeni: Combatant[], enUzak: number): void {
  const dolu = new Map<string, string>();
  for (const c of Object.values(s.combatants)) {
    if (!c.pos || c.summon?.gone || (c.hp <= 0 && !yeni.some((y) => y.id === c.id))) continue;
    for (const h of bodyAt(s, c, c.pos)) {
      const k = `${h.col},${h.row}`;
      if (dolu.has(k) && (yeni.some((y) => y.id === c.id || y.id === dolu.get(k)))) throw new Error(`${c.id} ile ${dolu.get(k)} çakışıyor (${k})`);
      dolu.set(k, c.id);
      expect(s.map?.tiles[h.row]?.[h.col], `${c.id} harita içinde`).toBeDefined();
    }
  }
  for (const y of yeni) {
    const d = gap(s, sahip, C(s, y.id));
    expect(d, y.id).toBeGreaterThanOrEqual(1);
    expect(d, y.id).toBeLessThanOrEqual(enUzak);
  }
}
const yap = (s: BattleState, cmd: Command, ctx = GM) => { const r = execute(s, cmd, ctx, high); if (!r.ok) throw new Error(r.error); return r; };

type Cagri = { id: string; en: string; monster: string; count: number; adjacent?: boolean; kind: string };
/** Verideki bitişiğe çağıran bütün canavar yetenekleri (yeni kayıt kendiliğinden teste girer). */
const BITISIK: [string, Cagri][] = [
  ...Object.entries(yetenekler as unknown as Record<string, { abilities?: Cagri[] }>).flatMap(([m, y]) => (y.abilities ?? []).map((a): [string, Cagri] => [m, a])),
  ...Object.entries((guclar as unknown as { canavarlar: Record<string, { yetenekEkle?: Cagri[] }> }).canavarlar).flatMap(([m, y]) => (y.yetenekEkle ?? []).map((a): [string, Cagri] => [m, a])),
].filter(([, a]) => a?.kind === 'summon' && a.adjacent);

describe('Canavar yeteneğiyle çağırma (3 ft)', () => {
  it('tarama listesi: altı canavar', () => {
    expect(BITISIK.map(([m]) => m).sort()).toEqual(['bone-keeper', 'horned-huntsman', 'leech-mother', 'mirage', 'orc-hornblower', 'walking-grove']);
  });
  it.each(BITISIK.map(([m, a]) => [m, a.en, a] as const))('%s · %s: hepsi gövdenin yanında, çakışmadan', (m, _en, a) => {
    const cs = (v: number) => [canavar('D', m, v), mk('A', { ownerId: 'p1' })];
    const s = sahne(cs(165));
    const r = yap(s, { type: 'monster_ability', actorId: 'D', abilityId: a.id });
    const yeni = cagrilan(r.events);
    expect(yeni).toHaveLength(a.count);
    temiz(r.state, C(r.state, 'D'), yeni, 2);
    // 5 ft: 164 = 165 (tek altıgen ve çok altıgen açıkken).
    for (const coklu of [false, true]) {
      const yer = [164, 165].map((v) => {
        const x = execute(sahne(cs(v), {}, { surum: v, ft: 5, coklu }), { type: 'monster_ability', actorId: 'D', abilityId: a.id }, GM, high);
        return x.ok ? cagrilan(x.events).map((c) => c.pos) : x.error;
      });
      expect(yer[1]).toEqual(yer[0]);
    }
  });
  it.each(['bone-keeper', 'leech-mother', 'walking-grove'])('164 (eski kayıt): %s 3 ft\'te çağıramaz, aynen', (m) => {
    const a = BITISIK.find(([x]) => x === m)![1];
    const r = execute(sahne([canavar('D', m, 164), mk('A')], {}, { surum: 164 }), { type: 'monster_ability', actorId: 'D', abilityId: a.id }, GM, high);
    expect(r.ok ? cagrilan(r.events) : []).toEqual([]);
  });
  it('Wraith Create Specter: ceset 10 ft ölçüsü gövdeden, hortlak cesedin yerinde; Treant Animate Trees: ağaçlar çakışmaz', () => {
    const olu = mk('X', { hp: 0, life: 'dead', creatureType: 'humanoid' } as Partial<Combatant>);
    const s = sahne([canavar('D', 'wraith', 165), olu, mk('A')], { X: { col: 20, row: 18 } });
    const r = yap(s, { type: 'monster_ability', actorId: 'D', abilityId: 'create-specter' });
    expect(cagrilan(r.events).map((c) => c.pos)).toEqual([{ col: 20, row: 18 }]);
    const orman = sahne([canavar('D', 'treant', 165), mk('A')]);
    const agacli = { ...orman, map: { ...orman.map!, tiles: orman.map!.tiles.map((t, i) => (i % 5 === 0 ? t.replace(/\./g, (_x, j: number) => (j % 6 === 0 ? 'a' : '.')) : t)) } };
    const t = execute(agacli, { type: 'monster_ability', actorId: 'D', abilityId: 'animate-trees' }, GM, high);
    if (t.ok) { const y = cagrilan(t.events); expect(y).toHaveLength(2); temiz(t.state, C(t.state, 'D'), y, 25); } else throw new Error(t.error);
  });
  it('dolu çevre: çağrılacak yer yoksa kimse gelmez, dar yerde sığan kadar gelir', () => {
    const s = sahne([canavar('D', 'bone-keeper', 165), mk('A')]);
    const govde = new Set(bodyAt(s, C(s, 'D'), O).map((h) => `${h.col},${h.row}`));
    const duvar = (acik: number) => ({ ...s, map: { ...s.map!, tiles: s.map!.tiles.map((t, row) => [...t].map((_, col) => (govde.has(`${col},${row}`) || (row >= 14 && row <= 16 && col > 20 && col <= 20 + acik) ? '.' : 's')).join('')) } });
    const cagir = (st: BattleState) => { const r = execute(st, { type: 'monster_ability', actorId: 'D', abilityId: 'raise-bones' }, GM, high); return r.ok ? cagrilan(r.events) : []; };
    expect(cagir(duvar(0))).toEqual([]);
    expect(cagir(duvar(4)).length).toBe(1);
  });
});

describe('Aynı kalıbı kullanan öbür çağırıcılar (3 ft)', () => {
  it('Cerbones Faz 2 iskeletleri ve bütün faz çağrıları: gövdenin dışında', () => {
    const s = sahne([canavar('D', 'cerbones', 165), mk('A')]);
    const evs = spawnMonsters(s, C(s, 'D'), 'skeleton', 4, 'faz2t-skeleton');
    const son = applyEvents(s, evs);
    expect(cagrilan(evs)).toHaveLength(4);
    temiz(son, C(son, 'D'), cagrilan(evs), 6);
    for (const coklu of [false, true]) expect(cagrilan(spawnMonsters(sahne([canavar('D', 'cerbones', 165)], {}, { ft: 5, coklu }), C(sahne([canavar('D', 'cerbones', 165)], {}, { ft: 5, coklu }), 'D'), 'skeleton', 4, 'x')).map((c) => c.pos))
      .toEqual(cagrilan(spawnMonsters(sahne([canavar('D', 'cerbones', 164)], {}, { ft: 5, coklu, surum: 164 }), C(sahne([canavar('D', 'cerbones', 164)], {}, { ft: 5, coklu, surum: 164 }), 'D'), 'skeleton', 4, 'x')).map((c) => c.pos));
  });
  it.each([['gonca-i-bukrek', 2], ['han-i-yagma', 1], ['cursed-executioner', 1]] as const)('%s: savaş başı bağlı gövdeleri sahibinin içinde değil', (m, n) => {
    const s = sahne([canavar('D', m, 165), mk('A', { ownerId: 'p1' })], {}, { status: 'setup' });
    const r = yap(s, { type: 'start_battle' });
    const y = Object.values(r.state.combatants).filter((c) => c.yeniBag?.owner === 'D');
    expect(y).toHaveLength(n);
    temiz(r.state, C(r.state, 'D'), y, 41);
  });
  it('Ochre Jelly bölünmesi: küçük jöle gövdenin yanında', () => {
    const s = sahne([canavar('D', 'ochre-jelly', 165, { hp: 40 }), mk('A')]);
    const hit = [{ type: 'map_effect', rule: 'x', targetId: 'D', text: 'x', damage: { applied: 10, type: 'slashing' }, hpAfter: 30 } as unknown as BattleEvent];
    const evs = monsterAfterEvents(applyEvents(s, hit), high, hit);
    const y = cagrilan(evs);
    expect(y).toHaveLength(1);
    const son = applyEvents(applyEvents(s, hit), evs);
    temiz(son, C(son, 'D'), y, 2);
  });
  describe('ek paket çağrısı', () => {
    afterEach(() => applyPackSubclasses([]));
    it('`cagir` ilkeli: yaratığın gövdesi çağıranla ve düşmanla çakışmaz', () => {
      const v = validatePack(p7, { taken: classData.subclasses.map((x) => x.id), packs: [] });
      if (!v.ok) throw new Error('fikstür');
      applyPackSubclasses(v.pack.subclasses);
      const hero = kitHero({ cls: 'druid', sub: 'suru-cemberi', level: 5 } as never);
      const s = sahne([hero, canavar('E', 'ogre', 165)], { E: { col: 20, row: 18 } });
      const f = C(s, 'A').features!.find((x) => /suru\b.*bonus/.test(x.key))!;
      const r = yap(s, { type: 'use_feature', actorId: 'A', feature: f.key }, P1);
      expect(cagrilan(r.events)).toHaveLength(1);
      temiz(r.state, C(r.state, 'A'), cagrilan(r.events), 20);
    });
  });
});

describe('Haritanın çağrıları (gerçek v2 haritalar, 3 ft)', () => {
  afterEach(() => setVarsayilanIzgara(1));
  /** v2 haritada savaş; konumlar 1 tabanlı [sütun, satır]. */
  function v2(mapId: string, cs: Combatant[], yer: Record<string, [number, number]>, params: object, surum = 165): BattleState {
    setVarsayilanIzgara(2);
    const st = startBattle('h165', 'h', cs, () => 0.5, { kuralSurumu: surum, map: { id: mapId, ruleParams: params } } as never).state;
    expect(st.hexFeet).toBe(3);
    const combatants = Object.fromEntries(Object.values(st.combatants).map((c) => { const y = yer[c.id]!; return [c.id, { ...c, pos: { col: y[0] - 1, row: y[1] - 1 } }]; }));
    return { ...st, multiHex: true, status: 'active', order: cs.map((c) => c.id), turnIndex: 0, combatants } as BattleState;
  }
  const kahraman = (id: string) => mk(id, { ownerId: 'p1', size: 'M' });
  it('Kum pususu: yaratık hedefin gövdesinin dışında, bitişiğinde', () => {
    const s = { ...v2('col-vaha', [kahraman('A'), canavar('E', 'ogre', 165)], { A: [4, 13], E: [26, 16] }, {}), round: 3 };
    const evs = desertRoundEvents(s, high);
    const son = applyEvents(s, evs);
    expect(cagrilan(evs).map((c) => c.id)).toEqual(['kum-solucani']);
    temiz(son, C(son, 'A'), cagrilan(evs), 2);
  });
  it('Kemik yığını: üstünde gövde varsa iskelet dışına kalkar', () => {
    const cs = [kahraman('A'), canavar('E', 'ogre', 165)];
    const s = { ...v2('orman-kemik-acikligi', cs, { A: [5, 9], E: [22, 13] }, { boneRise: { rounds: 1 } }), round: 2 };
    const evs = forestRoundEvents(s, high);
    const son = applyEvents(s, evs);
    expect(cagrilan(evs)).toHaveLength(3);
    for (const y of cagrilan(evs)) temiz(son, C(son, 'A'), [y], 40);
  });
  it('Ork takviyesi: çadırın yanındaki gövdeye değmeden gelir', () => {
    const s0 = v2('orman-ork-kampi', [kahraman('A'), canavar('E', 'ogre', 165)], { A: [22, 15], E: [13, 8] }, {});
    const s = { ...s0, round: 4, map: { ...s0.map!, hornRound: 2 } } as BattleState;
    const evs = forestRoundEvents(s, high);
    const son = applyEvents(s, evs);
    expect(cagrilan(evs).length).toBeGreaterThan(0);
    temiz(son, C(son, 'A'), cagrilan(evs), 40);
  });
  it('Buz mühür: pusu yaratıkları birbiriyle ve kırandan ayrı', () => {
    const club = { label: 'Sopa', attackBonus: 20, damage: '1d2+40', damageType: 'bludgeoning', ranged: false, spell: false, tag: 'x' };
    const s = v2('buzul-kayalik', [{ ...kahraman('A'), weaponOptions: [club] } as Combatant, canavar('E', 'ogre', 165)], { A: [21, 7], E: [30, 6] }, { iceSeal: { content: 1 } });
    const r = yap(s, { type: 'attack_object', actorId: 'A', objectId: 'muhur', option: club } as Command, P1);
    expect(cagrilan(r.events)).toHaveLength(2);
    temiz(r.state, C(r.state, 'A'), cagrilan(r.events), 20);
  });
});

describe('cagriYerleri165', () => {
  it.each(['T', 'M', 'L', 'H', 'G'] as const)('%s çağıran, Medium ve Large çağrı: bitişik, sıralı, deterministik', (size) => {
    const s = sahne([canavar('D', 'bone-keeper', 165, { size })]);
    expect(s.hexFeet).toBe(3);
    for (const boy of ['M', 'L'] as const) {
      const y = cagriYerleri165(s, { size, pos: O }, boy, 3, 2, () => true);
      expect(y).toHaveLength(3);
      expect(cagriYerleri165(s, { size, pos: O }, boy, 3, 2, () => true)).toEqual(y);
      for (const at of y) expect(gap(s, C(s, 'D'), { size: boy, pos: at })).toBeGreaterThanOrEqual(1);
      expect(distance(y[0]!, y[1]!)).toBeGreaterThan(0);
    }
  });
});
