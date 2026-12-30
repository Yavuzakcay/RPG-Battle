/**
 * Görev BIYOM-BINEK (kural sürümü 224): lav canlıları (yüzer, üstünde yürür, dayanır), binicileri, lava gelmenin tek denetimi, biyom
 * alışkanlığı ve eğitimli binek listesi. 223'te eski davranış.
 */
import { afterEach, describe, expect, it } from 'vitest';
import binek from '../../data/binek.json';
import biyom from '../../data/biyom.json';
import { getMonster } from '../data';
import type { Offset } from '../rules/hex';
import type { Rng } from '../rules/dice';
import { chooseCommand } from './ai';
import { egitimliBinek, mountControlled } from './binekMb2';
import { alisikZeminler } from './biyom';
import { execute } from './commands';
import { currentActorId } from './common';
import { combatantFromMonster, startBattle } from './create';
import { cagriSigar } from './duduk';
import { GM, P1, mk } from './fixtures';
import { forcedMoveEvents, pushOutcome } from './forced';
import { forcedMove } from './motion';
import { lavCleanup, lavSonucu } from './lav';
import { isBog, roundStartMapEvents, saplandi } from './maprules';
import { getMap, setVarsayilanIzgara } from '../map/maps';
import { createMapBattle, planParticipants } from '../app/setup';
import { demoCharacters } from '../screens/fixtures';
import { seeded } from '../sim/balance';
import { contextFor } from '../ui/session';
import { lavda, lavIsisizi, syncLav } from './lavCore';
import { moveCostFn } from './movement';
import { applyEvents, replay, speedHexes } from './reduce';
import { teleportProblem } from './teleport';
import type { AttackOption, BattleEvent, BattleState, Combatant, Command } from './types';

const o = (col: number, row = 3): Offset => ({ col, row });
const lo: Rng = () => 0.5;
/** Sütun 5–10 lav, iki yanı kara. */
const LAV = Array.from({ length: 7 }, () => '.....~~~~~~....');
const sword: AttackOption = { label: 'Longsword', attackBonus: 9, damage: '1d8+3', damageType: 'slashing', ranged: false, spell: false, tag: 'longsword' };

/** A binici, H canavar, B düşman; sıra A, H, B. */
function sahne(id: string, op: { v?: number; tiles?: string[]; a?: Offset; h?: Offset; b?: Offset; hs?: Partial<Combatant>; as?: Partial<Combatant>; taraf?: 'party' | 'enemies'; sira?: string[]; kural?: Record<string, boolean> } = {}): BattleState {
  const v = op.v ?? 224;
  const taraf = op.taraf ?? 'party';
  const parts = [
    mk('A', { ownerId: 'p1', size: 'M', speed: 30, hp: 200, maxHp: 200, initiative: 15, weaponOptions: [sword], ...op.as }),
    { ...combatantFromMonster(getMonster(id), { id: 'H', kuralSurumu: v }), side: taraf, ...(taraf === 'party' ? { ownerId: 'p1' } : {}), initiative: 5 } as Combatant,
    mk('B', { side: 'enemies', hp: 90, maxHp: 90, initiative: 3, weaponOptions: [sword] }),
  ];
  const s0 = startBattle('b', 'd-z-zemin', parts, lo, { kuralSurumu: v, map: { id: 'volkan', variantId: 'sakin', ruleToggles: op.kural ?? {} } } as never).state;
  const cs = { ...s0.combatants };
  for (const [k, p] of [['A', op.a ?? o(3)], ['H', op.h ?? o(4)], ['B', op.b ?? o(13, 0)]] as const) cs[k] = { ...(cs[k] as Combatant), pos: p };
  cs.H = { ...(cs.H as Combatant), ...op.hs };
  const map = { ...(s0.map as NonNullable<BattleState['map']>), tiles: op.tiles ?? LAV, objects: [], zones: [], heights: undefined, ramps: undefined, dikey: undefined } as NonNullable<BattleState['map']>;
  return syncLav({ ...s0, kuralSurumu: v, status: 'active', round: 1, order: op.sira ?? ['A', 'H', 'B'], turnIndex: 0, combatants: cs, map });
}
const C = (s: BattleState, id: string) => s.combatants[id] as Combatant;
const dene = (s: BattleState, cmd: Command, rng: Rng = lo) => execute(s, cmd, 'actorId' in cmd && C(s, cmd.actorId as string)?.ownerId === 'p1' ? P1 : GM, rng);
function yap(s: BattleState, cmd: Command, rng: Rng = lo): { state: BattleState; events: BattleEvent[] } {
  const r = dene(s, cmd, rng);
  if (!r.ok) throw new Error(`${cmd.type}: ${r.error}`);
  return r;
}
const hata = (s: BattleState, cmd: Command) => { const r = dene(s, cmd); return r.ok ? null : r.error; };
const bin = (s: BattleState) => yap(s, { type: 'mount', actorId: 'A', mountId: 'H' }).state;
const kisi = (s: BattleState, id: string, p: Partial<Combatant>): BattleState => syncLav({ ...s, combatants: { ...s.combatants, [id]: { ...C(s, id), ...p } } });
const karada = (s: BattleState, id: string) => s.map!.tiles[C(s, id).pos!.row]![C(s, id).pos!.col] === '.';
const lavMaliyeti = (s: BattleState, id: string) => moveCostFn(s, C(s, id))(o(5), o(4));

const lavaLaCanli = (c: Combatant) => !!c.monsterId && c.monsterId in biyom.lav;
const YUZEN = ['lava-seadragon-young', 'lava-seadragon', 'lava-seadragon-elder'];
const GIREN = [...YUZEN, 'ember-axolotl'];
const DAYANAN = ['basalt-rhino', 'ember-oryx'];

describe('lava girme', () => {
  it.each(GIREN)('%s: lava girer, lav hızıyla gider, içinde durur; binicisi üstünde zarar görmez', (id) => {
    const s0 = sahne(id);
    let s = bin(s0); const ev: BattleEvent[] = [];
    const ad = (cmd: Command) => { const r = yap(s, cmd); s = r.state; ev.push(...r.events); };
    const basta = s;
    ad({ type: 'move', actorId: 'A', to: o(5) });
    expect(lavda(s, C(s, 'H'))).toBe(true);
    expect(C(s, 'H').lavHizi).toBe((biyom.lav as Record<string, { hizFt?: number }>)[id]!.hizFt);
    expect(speedHexes(C(s, 'H'), s)).toBe(C(s, 'H').lavHizi! / 5);
    ad({ type: 'move', actorId: 'A', to: o(8) }); // toplam 4 altıgen = 20 ft
    ad({ type: 'end_turn', actorId: 'A' });
    while (currentActorId(s) !== 'A') ad({ type: 'end_turn', actorId: currentActorId(s) as string });
    ad({ type: 'end_turn', actorId: 'A' });
    for (const k of ['A', 'H']) expect(C(s, k), k).toMatchObject({ hp: C(basta, k).hp, pos: o(8) });
    expect(C(s, 'A').life).not.toBe('dead');
    expect(replay([{ type: 'battle_started', state: basta }, ...ev])).toEqual(s);
  });
  it('karada yürüme hızı geçerli: lavdan çıkınca lav hızının artığı karada kullanılamaz', () => {
    // Kor Aksolotl: karada 30, lavda 80. Lavda 6 altıgen (30 ft) gidip karada 1 altıgen daha gidemez.
    const s = bin(sahne('ember-axolotl', { a: o(4), h: o(5) }));
    const uzak = yap(s, { type: 'move', actorId: 'A', to: o(10) }).state;
    expect(C(uzak, 'H').pos).toEqual(o(10));
    expect(hata(uzak, { type: 'move', actorId: 'A', to: o(14) })).not.toBeNull();
  });
  it.each(DAYANAN)('%s: kendi isteğiyle giremez (binicisiyle de); tek başına da', (id) => {
    const s = sahne(id);
    expect(lavMaliyeti(s, 'H')).toBeNull();
    expect(hata(bin(s), { type: 'move', actorId: 'A', to: o(5) })).not.toBeNull();
  });
  it('sıradan yaratık ve 223: lav bugünkü gibi kapalı', () => {
    expect(lavMaliyeti(sahne('polar-horse'), 'H')).toBeNull();
    for (const id of GIREN) expect(lavMaliyeti(sahne(id, { v: 223 }), 'H'), id).toBeNull();
    expect(lavMaliyeti(sahne('ember-axolotl'), 'A')).toBeNull();
  });
  it('Köz Pirana: lavda yüzer, lavdan çıkamaz, kıyıdakini ısırır', () => {
    const s = sahne('swarm-of-cinder-piranhas', { taraf: 'enemies', h: o(6), a: o(4), sira: ['H', 'A', 'B'] });
    expect(hata(s, { type: 'move', actorId: 'H', to: o(4, 2) })).toMatch(/lavdan çıkamaz/);
    const y = yap(s, { type: 'move', actorId: 'H', to: o(5) }).state;
    expect(C(y, 'H').pos).toEqual(o(5));
    const r = yap(y, { type: 'monster_attack', actorId: 'H', targetId: 'A', attackIndex: 0 }, () => 0.9);
    expect(C(r.state, 'A').hp).toBeLessThan(200);
  });
});

describe('lava gelmenin tek denetimi', () => {
  // Sütun 5 ve 10 kıyılı (5 ft içinde kara), 6–9 kıyısız.
  /** Komut sonu denetimi: `once`de bir şey olur, `state`te kişi lavda. */
  const son = (once: BattleState, state: BattleState, rng: Rng = lo) => { const ev = lavCleanup(state, once, rng); return { ev, s: applyEvents(state, ev) }; };
  const tur = (ev: BattleEvent[]) => ev.map((e) => (e.type === 'map_effect' ? e.rule : e.type));
  const gel = (id: string, sutun: number, op: Parameters<typeof sahne>[1] = {}) => { const a = sahne(id, op); return { ...son(a, kisi(a, 'H', { pos: o(sutun) })), a }; };
  const saplanan = (op: Parameters<typeof sahne>[1] = {}) => gel('ember-oryx', 7, op).s;

  it('sonuç: kıyılıda yanar, kıyısızda ölür; ateşe bağışık çıkar ya da saplanır; lav canlısı etkilenmez; 223: hep ölüm', () => {
    const son4 = (id: string, v = 224) => [5, 7, 10].map((x) => { const s = kisi(sahne(id, { v }), 'H', { pos: o(x) }); return lavSonucu(s, C(s, 'H')); });
    expect(son4('polar-horse')).toEqual(['yanar', 'olur', 'yanar']);
    for (const id of DAYANAN) expect(son4(id), id).toEqual(['kiyi', 'saplanir', 'kiyi']);
    for (const id of GIREN) expect(son4(id), id).toEqual(['guvende', 'guvende', 'guvende']);
    for (const id of ['polar-horse', ...DAYANAN, ...GIREN]) expect(son4(id, 223), id).toEqual(['olur', 'olur', 'olur']);
    // Lav canlısı işareti olmayan her ateşe bağışık (doğuştan ya da etkiyle) aynı kuralda.
    expect(son4('fire-giant')).toEqual(['kiyi', 'saplanir', 'kiyi']);
    const kure = kisi(sahne('polar-horse', { hs: { immunities: ['fire'] } }), 'H', { pos: o(7) });
    expect(lavSonucu(kure, C(kure, 'H'))).toBe('saplanir');
  });
  it('kıyı 5 ft içinde: ince ızgarada iki altıgen, duvar arkası sayılmaz; büyük gövdenin tek altıgeni yeter', () => {
    const at = (s: BattleState, x: number) => { const y = kisi(s, 'A', { pos: o(x) }); return lavSonucu(y, C(y, 'A')); };
    const ince = { ...sahne('polar-horse'), hexFeet: 2.5 } as BattleState;
    expect([5, 6, 7].map((x) => at(ince, x))).toEqual(['yanar', 'yanar', 'olur']);
    const duvarli = { ...ince, map: { ...ince.map!, tiles: LAV.map(() => '....#~~~~~....#') } } as BattleState;
    expect(at(duvarli, 5)).toBe('olur');
    const buyuk = kisi({ ...sahne('mammoth'), multiHex: true } as BattleState, 'H', { pos: o(6) });
    expect(C(buyuk, 'H').size).toBe('H');
    expect(lavSonucu(buyuk, C(buyuk, 'H'))).toBe('yanar');
    const orta = kisi(buyuk, 'H', { pos: o(7) });
    expect(lavSonucu(orta, C(orta, 'H'))).toBe('olur');
  });
  it('itme önizlemesi sonucu yazar; itilen kıyılıda yanıp çıkar, kıyısızda ölür', () => {
    const not = (id: string, from: number, v = 224) => { const s = kisi(sahne(id, { v }), 'H', { pos: o(from) }); const p = pushOutcome(s, C(s, 'H'), o(from), o(from + 1)); return p.ok ? [p.kind, p.note] : null; };
    expect(not('polar-horse', 4)).toEqual(['lava', 'Kıyılı lav! 10d10 ateş, kıyıya çıkar']);
    expect(not('polar-horse', 5)).toEqual(['lava', 'Kıyısız lav! Düşerse ölür']);
    expect(not('basalt-rhino', 4)).toEqual(['lava', 'Kıyılı lav: ateşe bağışık, hasarsız kıyıya çıkar']);
    expect(not('basalt-rhino', 5)).toEqual(['lava', 'Kıyısız lav! Yanmaz ama saplanır, batarsa ölür']);
    expect(not('ember-axolotl', 5)).toEqual(['move', 'Lav (etkilenmez)']);
    expect(not('polar-horse', 4, 223)).toEqual(['lava', 'Lav! Düşerse ölür']);
    const s = sahne('polar-horse', { hs: { hp: 200, maxHp: 200 } });
    const it = (from: number) => { const a = kisi(s, 'H', { pos: o(from) }); const p = pushOutcome(a, C(a, 'H'), o(from), o(from + 1)); if (!p.ok) throw new Error(p.reason); const ev = forcedMoveEvents(a, 'H', p, 'A', lo); return { ev, s: applyEvents(a, ev) }; };
    const kiyi = it(4), acik = it(5);
    expect(tur(kiyi.ev)).toEqual(['pushed', 'lavdanCikis']);
    expect(karada(kiyi.s, 'H')).toBe(true);
    expect(C(kiyi.s, 'H').hp).toBeGreaterThanOrEqual(100); expect(C(kiyi.s, 'H').hp).toBeLessThanOrEqual(190);
    expect(tur(acik.ev)).toEqual(['pushed', 'fell_into_lava']);
    expect(C(acik.s, 'H').life).toBe('dead');
  });
  it('uzun itme: lavın üstünden sürüklenir, sonucu durduğu altıgen belirler; öte yana varan da yanar', () => {
    const it = (ft: number, v = 224) => { const a = sahne('polar-horse', { v, hs: { hp: 200, maxHp: 200 } }); const ev = forcedMove(a, 'H', 'push', ft, 'A', lo, { origin: o(3) }); return { ev, h: C(applyEvents(a, ev), 'H') }; };
    expect([5, 10, 30, 35].map((ft) => tur(it(ft).ev).filter((t) => t !== 'pushed'))).toEqual([['lavdanCikis'], ['fell_into_lava'], ['lavdanCikis'], ['lavdanCikis']]);
    expect([it(5).h.pos!.col, it(35).h.pos!.col]).toEqual([4, 11]);
    expect(tur(it(10, 223).ev)).toEqual(['pushed', 'fell_into_lava']);
  });
  it('kıyılıda 0 cana inen kıyıda kalır: oyuncu ölüm kurtarmasına başlar', () => {
    const a = sahne('polar-horse');
    const { s } = son(a, kisi(a, 'A', { pos: o(5), hp: 20 }));
    expect(C(s, 'A')).toMatchObject({ hp: 0 });
    expect(C(s, 'A').life).not.toBe('dead');
    expect(karada(s, 'A')).toBe(true);
  });
  it('ışınlanma, düdük ya da uçuş bitişiyle lava inen aynı denetimden geçer', () => {
    expect([gel('polar-horse', 5), gel('polar-horse', 7)].map((x) => tur(x.ev))).toEqual([['lavdanCikis'], ['fell_into_lava']]);
    for (const id of DAYANAN) {
      const k = gel(id, 5);
      expect(tur(k.ev), id).toEqual(['lavdanCikis']);
      expect(karada(k.s, 'H')).toBe(true);
      expect(C(k.s, 'H').hp).toBe(C(k.a, 'H').hp);
      const u = gel(id, 7);
      expect(tur(u.ev), id).toEqual(['lavSaplanma']);
      expect(C(u.s, 'H')).toMatchObject({ pos: o(7), hp: C(u.a, 'H').hp, mapStatus: { sink: 1 } });
    }
    for (const id of GIREN) expect(gel(id, 7).ev, id).toEqual([]);
  });
  it('lav bineği ölen, kaybolan ya da bineğinden düşen binici de aynı denetimde: kıyılıda 10d10, kıyısızda ölür', () => {
    for (const [sutun, beklenen] of [[5, 'lavdanCikis'], [7, 'fell_into_lava']] as const) {
      const b = yap(bin(sahne('ember-axolotl')), { type: 'move', actorId: 'A', to: o(sutun) }).state;
      for (const H of [{ hp: 0, life: 'dead' as const }, { summon: { gone: true } as never }]) {
        const { ev, s } = son(b, kisi(b, 'H', H));
        expect(tur(ev)).toEqual(['dismounted', beklenen]);
        expect(C(s, 'A').riding).toBeUndefined();
        if (sutun === 5) { expect(karada(s, 'A')).toBe(true); expect(C(s, 'A').hp).toBeLessThan(200); expect(C(s, 'A').hp).toBeGreaterThan(0); }
        else expect(C(s, 'A').life).toBe('dead');
      }
      // Gerçek komut: binek düşmanın vuruşuyla ölür.
      const vur = kisi(kisi(b, 'H', { hp: 1 }), 'B', { pos: o(sutun, 2) });
      const r = yap({ ...vur, turnIndex: 2 }, { type: 'attack', actorId: 'B', targetId: 'H', option: sword }, () => 0.95);
      expect(C(r.state, 'H').hp).toBe(0);
      expect(C(r.state, 'A').life === 'dead').toBe(sutun === 7);
    }
  });
  it('lav canlısı biçimi ya da ateş bağışıklığı lavda biten: aynı denetim', () => {
    for (const [sutun, beklenen] of [[5, 'lavdanCikis'], [7, 'fell_into_lava']] as const) {
      const a = kisi(sahne('polar-horse'), 'A', { pos: o(sutun), shape: { form: 'ember-axolotl', monster: 'ember-axolotl' } as never });
      expect(lavSonucu(a, C(a, 'A'))).toBe('guvende');
      expect(tur(son(a, kisi(a, 'A', { shape: undefined })).ev)).toEqual([beklenen]);
    }
    const s = saplanan();
    expect(son(s, s).ev).toEqual([]);
    expect(tur(son(s, kisi(s, 'H', { immunities: [] })).ev)).toEqual(['fell_into_lava']);
  });
  it('sıradan binek ve dayanan binek binicisiyle: ikisi de kendi sonucunu alır', () => {
    const it = (id: string, x: number, as: Partial<Combatant> = {}) => { const a = bin(sahne(id, { as, hs: { hp: 200, maxHp: 200 } })); return son(a, kisi(kisi(a, 'H', { pos: o(x) }), 'A', { pos: o(x) })); };
    const g = it('basalt-rhino', 5);
    expect([C(g.s, 'H').hp, C(g.s, 'A').hp < 200, C(g.s, 'A').hp > 0]).toEqual([200, true, true]);
    expect(C(g.s, 'A').pos).toEqual(C(g.s, 'H').pos);
    expect(karada(g.s, 'H')).toBe(true);
    const u = it('basalt-rhino', 7);
    expect([C(u.s, 'H').mapStatus.sink, C(u.s, 'A').life]).toEqual([1, 'dead']);
    // Ateşe bağışık binici saplanan bineğin sırtında kalır.
    const b = it('basalt-rhino', 7, { immunities: ['fire'] });
    expect([C(b.s, 'H').mapStatus.sink, C(b.s, 'A').riding, C(b.s, 'A').hp]).toEqual([1, 'H', 200]);
    const at = it('polar-horse', 5);
    expect([C(at.s, 'H').hp, C(at.s, 'A').hp].every((x) => x < 200 && x > 0)).toBe(true);
    const ol = it('polar-horse', 7);
    expect([C(ol.s, 'H').life, C(ol.s, 'A').life]).toEqual(['dead', 'dead']);
  });
  it('lav yükselmesi: kıyısı kalmayan ölür, kıyısı olan yanar', () => {
    const kur = (x: number) => { const s = kisi(sahne('polar-horse', { h: o(1, 0) }), 'A', { pos: o(x) }); return { ...s, round: 3, map: { ...s.map!, lavaWarning: { round: 2, hexes: [2, 3, 4].flatMap((c) => LAV.map((_, r) => o(c, r))) } } } as BattleState; };
    expect([2, 4].map((x) => tur(roundStartMapEvents(kur(x), lo)).filter((t) => t !== 'tile_changed'))).toEqual([['lavdanCikis'], ['fell_into_lava']]);
  });

  describe('saplanma (bataklık kuralı)', () => {
    const sirada = (s: BattleState, id: string): BattleState => ({ ...s, turnIndex: s.order.indexOf(id) });
    it('sayılar derin bataktakiyle aynı; hasar ve zehir yok', () => {
      const bog = getMap('bataklik').variants.flatMap((v) => v.rules).find((r) => r.id === 'bog') as unknown as Record<string, Record<string, unknown>>;
      expect(biyom.lavSaplanma).toEqual({ sinkCounter: bog.onEnter!.sinkCounter, sinkCounterPlus: bog.startOfOwnTurn!.sinkCounterPlus, drownAtCounter: bog.drownAtCounter,
        escape: { skill: bog.escape!.skill, dc: bog.escape!.dc }, allyPull: { skill: bog.allyPull!.skill, dc: bog.allyPull!.dc } });
    });
    it('yürüyemez; sayaç tur başında artar, 3 olunca batıp ölür', () => {
      let s = saplanan();
      expect(saplandi(s, C(s, 'H'))).toBe(true);
      expect(hata(sirada(s, 'H'), { type: 'move', actorId: 'H', to: o(6) })).toMatch(/Lava saplandı/);
      const sayac: number[] = [];
      for (let i = 0; i < 9 && C(s, 'H').life !== 'dead'; i++) {
        s = yap(s, { type: 'end_turn', actorId: currentActorId(s) as string }).state;
        if (currentActorId(s) === 'H') sayac.push(C(s, 'H').mapStatus.sink);
      }
      expect(sayac[0]).toBe(2);
      expect(C(s, 'H').life).toBe('dead');
      expect(C(s, 'H').conditions).not.toContain('Poisoned');
    });
    it('eylemle Athletics çıkarır (kıyı ne kadar uzak olursa olsun); başarısızsa kalır', () => {
      const s = sirada(saplanan(), 'H');
      const iyi = yap(s, { type: 'escape', actorId: 'H' }, () => 0.95), kotu = yap(s, { type: 'escape', actorId: 'H' }, () => 0.01);
      expect(karada(iyi.state, 'H')).toBe(true);
      expect(C(iyi.state, 'H')).toMatchObject({ hp: C(s, 'H').hp, mapStatus: { sink: 0, lingeringPoison: false } });
      expect(C(iyi.state, 'H').economy.action).toBe(true);
      expect(C(kotu.state, 'H').pos).toEqual(o(7));
      const genis = sirada(kisi({ ...s, map: { ...s.map!, tiles: LAV.map(() => '.~~~~~~~~~~~~~.') } } as BattleState, 'A', { pos: o(0) }), 'H');
      expect(karada(yap(genis, { type: 'escape', actorId: 'H' }, () => 0.95).state, 'H')).toBe(true);
    });
    it('bitişik dost çeker; bitişik değilse çekemez; saplanmamış çekilmez', () => {
      const s = kisi(saplanan(), 'A', { pos: o(6), fly: 30, altitudeFt: 5 });
      expect(hata(kisi(s, 'A', { pos: o(4), altitudeFt: 0 }), { type: 'pull', actorId: 'A', targetId: 'H' })).toMatch(/bitişik/);
      const r = yap(s, { type: 'pull', actorId: 'A', targetId: 'H' }, () => 0.95);
      expect(karada(r.state, 'H')).toBe(true);
      expect(C(r.state, 'H').mapStatus.sink).toBe(0);
      expect(hata(sahne('ember-oryx'), { type: 'pull', actorId: 'A', targetId: 'H' })).toMatch(/saplanmış değil/);
    });
    it('3 ft haritada Large lav bineğinin binicisi, bineği bitişikse dostunu çeker', () => {
      const genis = Array.from({ length: 9 }, () => '....~~~~~~~~~~....');
      const kur = (h: Offset) => {
        const a = kisi({ ...sahne('ember-axolotl', { tiles: genis, h, a: h }), hexFeet: 3, multiHex: true } as BattleState, 'A', { riding: 'H' });
        return kisi(kisi(a, 'H', { rider: 'A' }), 'B', { side: 'party', size: 'L', pos: o(8, 1), immunities: ['fire'], mapStatus: { ...C(a, 'B').mapStatus, sink: 1 } });
      };
      expect(C(yap(kur(o(8, 4)), { type: 'pull', actorId: 'A', targetId: 'B' }, () => 0.95).state, 'B').mapStatus.sink).toBe(0);
      expect(hata(kur(o(8, 6)), { type: 'pull', actorId: 'A', targetId: 'B' })).toMatch(/bitişik/);
    });
    it('kıyılı altıgene çekilen ya da itilen çıkar; ışınlanıp çıkanın sayacı sıfırlanır; saplanan bineğe binilmez', () => {
      const s = saplanan();
      const p = pushOutcome(kisi(s, 'H', { pos: o(6) }), { ...C(s, 'H'), pos: o(6) }, o(6), o(5));
      if (!p.ok) throw new Error(p.reason);
      const it = applyEvents(kisi(s, 'H', { pos: o(6) }), forcedMoveEvents(kisi(s, 'H', { pos: o(6) }), 'H', p, 'A', lo));
      expect([karada(it, 'H'), C(it, 'H').mapStatus.sink]).toEqual([true, 0]);
      const isin = son(s, kisi(s, 'H', { pos: o(3, 1) }));
      expect(C(isin.s, 'H').mapStatus.sink).toBe(0);
      expect(hata(kisi(s, 'A', { pos: o(6), fly: 30 }), { type: 'mount', actorId: 'A', mountId: 'H' })).toMatch(/saplanmış/);
    });
    it('yapay zekâ saplanınca çıkmayı dener', () => {
      expect(chooseCommand(sirada(saplanan({ taraf: 'enemies' }), 'H'))).toEqual({ type: 'escape', actorId: 'H' });
    });
  });
  it('lav üstünde inilmez: yalnız bitişik karaya', () => {
    const uzak = yap(bin(sahne('ember-axolotl')), { type: 'move', actorId: 'A', to: o(7) }).state;
    expect(hata(uzak, { type: 'dismount', actorId: 'A' })).toMatch(/karaya/);
    const yakin = yap(bin(sahne('ember-axolotl')), { type: 'move', actorId: 'A', to: o(5) }).state;
    const r = yap(yakin, { type: 'dismount', actorId: 'A' });
    expect(karada(r.state, 'A')).toBe(true);
    expect(C(r.state, 'A').hp).toBe(200);
  });
  it('ışınlanma: lav canlısı lava ışınlanır, öbürleri hayır; düdük lav canlısını lava da çağırır', () => {
    const p = (id: string, k: string, v = 224) => { const s = sahne(id, { v }); return teleportProblem(s, C(s, k), o(6), { rangeFt: 60 } as never); };
    expect(p('ember-axolotl', 'H')).toBeNull();
    for (const [id, k, v] of [['basalt-rhino', 'H', 224], ['ember-axolotl', 'A', 224], ['ember-axolotl', 'H', 223]] as const) expect(p(id, k, v), id).not.toBeNull();
    const yer = (id: string) => { const s = sahne('polar-horse'); return cagriSigar(s, C(s, 'A'), id)?.yerler.some((h) => s.map!.tiles[h.row]![h.col] === '~') ?? false; };
    expect(yer('ember-axolotl')).toBe(true);
    expect(yer('ember-oryx')).toBe(false);
    // Pirana yalnız lava gelir.
    const s = sahne('polar-horse');
    const p1 = cagriSigar(s, C(s, 'A'), 'swarm-of-cinder-piranhas')!.yerler;
    expect(p1.length > 0 && p1.every((h) => s.map!.tiles[h.row]![h.col] === '~')).toBe(true);
  });
  it('lav kenarı ısısı: lav canlısına ve sırtındaki biniciye işlemez, yaya herkese işler', () => {
    const s = sahne('ember-axolotl'), b = bin(s);
    expect([lavIsisizi(s, C(s, 'H')), lavIsisizi(s, C(s, 'A')), lavIsisizi(b, C(b, 'A'))]).toEqual([true, false, true]);
    const g = bin(sahne('basalt-rhino'));
    expect([lavIsisizi(g, C(g, 'H')), lavIsisizi(g, C(g, 'A'))]).toEqual([true, false]);
  });
});

describe('yapay zekâ', () => {
  const oyna = (s: BattleState, id: string, enCok = 12): BattleState => {
    for (let i = 0; i < enCok && currentActorId(s) === id; i++) {
      const cmd = chooseCommand(s);
      const r = execute(s, cmd, GM, lo);
      if (!r.ok) throw new Error(`${cmd.type}: ${r.error}`);
      s = r.state;
    }
    return s;
  };
  it('pirana lavda kalıp kıyıya yaklaşanı kovalar ve ısırır; kıyıdan uzaktakine çıkmaz', () => {
    const s = oyna(sahne('swarm-of-cinder-piranhas', { taraf: 'enemies', h: o(10, 5), a: o(4, 1), sira: ['H', 'A', 'B'] }), 'H');
    expect(lavda(s, C(s, 'H'))).toBe(true);
    expect(C(s, 'H').pos!.col).toBe(5);
    expect(C(s, 'A').hp).toBeLessThan(200);
    const u = oyna(sahne('swarm-of-cinder-piranhas', { taraf: 'enemies', h: o(10, 5), a: o(0, 3), sira: ['H', 'A', 'B'] }), 'H');
    expect(lavda(u, C(u, 'H'))).toBe(true);
    expect(C(u, 'H').pos!.col).toBeLessThan(10);
  });
  it.each(GIREN)('%s: lavın öte yanındaki düşmana lavdan geçer', (id) => {
    let s = sahne(id, { taraf: 'enemies', h: o(12), a: o(4), sira: ['H', 'A', 'B'] });
    for (let t = 0; t < 4 && C(s, 'A').hp === 200; t++) { s = oyna(s, 'H'); s = { ...s, turnIndex: 0, round: s.round + 1, combatants: { ...s.combatants, H: { ...C(s, 'H'), movementUsed: 0, economy: C(sahne(id), 'H').economy } } }; }
    expect(C(s, 'A').hp).toBeLessThan(200);
    expect(C(s, 'H').life).not.toBe('dead');
  });
  it('kıyısız lava itme öldürücüdür: lav bineğindeki düşmanı açık lava iter; kıyıya yanmadan çıkanı itmez', () => {
    const kur = (bagisik: boolean) => {
      const a = sahne('ember-axolotl', { taraf: 'enemies', h: o(6), a: o(14, 0), b: o(13, 0), sira: ['H', 'A', 'B'] });
      const m = { ...C(sahne('ember-axolotl'), 'H'), id: 'M', side: 'party', pos: o(7), rider: 'A' } as Combatant;
      return kisi({ ...a, combatants: { ...a.combatants, M: m } }, 'A', { pos: o(7), riding: 'M', immunities: bagisik ? ['fire'] : [], saves: { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 } });
    };
    expect(chooseCommand(kur(false))).toMatchObject({ type: 'shove', actorId: 'H', targetId: 'A', effect: 'push' });
    // Kıyılı lava itilince yanmadan çıkan (ateşe bağışık) itme fırsatı değil.
    const k = sahne('stone-giant', { taraf: 'enemies', h: o(3), a: o(4), sira: ['H', 'A', 'B'], as: { immunities: ['fire'], saves: { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 } } });
    expect(chooseCommand(k).type).not.toBe('shove');
  });
  it('dayanan ve sıradan yaratık lava girmez', () => {
    for (const id of [...DAYANAN, 'polar-kangal']) {
      const s = oyna(sahne(id, { taraf: 'enemies', h: o(12), a: o(3), sira: ['H', 'A', 'B'] }), 'H');
      expect(karada(s, 'H'), id).toBe(true);
    }
  });
});

describe('gerçek lav haritasında bütün savaş (yapay zekâ iki tarafta)', () => {
  afterEach(() => setVarsayilanIzgara(1));
  it.each([1, 2] as const)('ızgara %s: pirana hep lavda başlar ve kalır, lav canlısı lavda ölmez, komut reddi yok', (g) => {
    setVarsayilanIzgara(g);
    const party = demoCharacters().slice(0, 4);
    const enemies = ['swarm-of-cinder-piranhas', 'ember-axolotl', 'lava-seadragon-young', 'basalt-rhino'].map((id) => ({ monster: getMonster(id), count: 1 }));
    const plan = { party, enemies, mapId: 'derinlikler-lav-salonu', variantId: getMap('derinlikler-lav-salonu').variants[0]!.id };
    const rng = seeded(5); // ZEMIN-SRD: 4 numaralı tohumda (225) karaya çıkan canlı lava girmeden savaş bitiyor
    let s = createMapBattle(planParticipants(plan), plan, rng).state;
    const bas = execute(s, { type: 'start_battle' }, GM, rng);
    if (!bas.ok) throw new Error(bas.error);
    s = bas.state;
    const pir = Object.values(s.combatants).find((c) => c.monsterId === 'swarm-of-cinder-piranhas')!.id;
    let lavaGiren = 0;
    for (let i = 0; i < 900 && s.status === 'active' && s.round <= 8; i++) {
      const cmd = chooseCommand(s), r = execute(s, cmd, contextFor(s, currentActorId(s) as string), rng);
      if (!r.ok) throw new Error(`${cmd.type}: ${r.error}`);
      s = r.state;
      for (const e of r.events) if (e.type === 'fell_into_lava') expect(lavaLaCanli(C(s, e.actorId)), C(s, e.actorId).name).toBe(false);
      expect(lavda(s, C(s, pir)), `${cmd.type} ${s.round}`).toBe(true);
      if (Object.values(s.combatants).some((c) => c.id !== pir && c.monsterId && c.hp > 0 && lavda(s, c))) lavaGiren++;
    }
    expect(s.round).toBeGreaterThan(1);
    expect(lavaGiren).toBeGreaterThan(0);
  }, 120_000);
});

describe('biyom alışkanlığı ve eğitimli liste', () => {
  const maliyet = (id: string, ch: string, v = 224) => { const s = sahne(id, { v, tiles: Array.from({ length: 7 }, () => `....${ch.repeat(11)}`) }); return moveCostFn(s, C(s, 'H'))(o(5), o(4)); };
  it('kar, buz, çamur ve batak alışık olana zorlu değil', () => {
    for (const id of ['polar-kangal', 'polar-horse', 'polar-camel']) for (const ch of ['i', 'q']) expect(maliyet(id, ch), `${id} ${ch}`).toBe(1);
    for (const id of ['giant-toad', 'bogmaw']) for (const ch of ['n', 'b']) expect(maliyet(id, ch), `${id} ${ch}`).toBe(1);
    expect([maliyet('riding-horse', 'q'), maliyet('riding-horse', 'n'), maliyet('polar-horse', 'q', 223)].map((x) => Number(x) > 1)).toEqual([true, true, true]);
    for (const id of ['camel', 'kiwi-camel', 'polar-camel', 'desert-bear']) expect(maliyet(id, 'd'), id).toBe(1);
  });
  it('batak ve batıran çamur alışık olanı batırmaz (223: batırır)', () => {
    const batakta = (id: string, v = 224) => { const s = sahne(id, { v }); return isBog({ ...s, map: { ...s.map!, id: 'bataklik', variantId: getMap('bataklik').variants[0]!.id, tiles: s.map!.tiles.map((r) => r.replace(/~/g, 'b')) } }, o(6), C(s, 'H')); };
    expect([batakta('giant-toad'), batakta('bogmaw'), batakta('riding-horse'), batakta('giant-toad', 223)]).toEqual([false, false, true, true]);
  });
  it('kartta alışkın zeminler', () => {
    expect(alisikZeminler('polar-camel').map((z) => z.tr)).toEqual(['Kum', 'Buz ve kar']);
    expect(alisikZeminler('wolf')).toEqual([]);
    for (const id of [...Object.keys(biyom.alisik), ...Object.keys(biyom.lav)]) expect(getMonster(id).id).toBe(id);
  });
  it('224 listesi kontrollü, 223 değil; Deve Kuşu 60 ft (223: 30)', () => {
    expect(binek.egitimli224).toHaveLength(14);
    for (const id of binek.egitimli224) {
      expect(mountControlled({ monsterId: id }, { kuralSurumu: 224 }), id).toBe(true);
      expect(mountControlled({ monsterId: id }, { kuralSurumu: 223 }), id).toBe(false);
      expect(egitimliBinek({ id }), id).toBe(true);
    }
    for (const id of ['desert-bear', 'swarm-of-cinder-piranhas']) expect(egitimliBinek({ id }), id).toBe(false);
    const hiz = (v: number) => combatantFromMonster(getMonster('kiwi-camel'), { id: 'x', kuralSurumu: v }).speed;
    expect([hiz(224), hiz(223)]).toEqual([60, 30]);
  });
});

describe('Lav Ejderi', () => {
  it.each(YUZEN)('%s: binince +2 AC ve ateş direnci; Magma Jet ateş', (id) => {
    const s = bin(sahne(id));
    expect(C(s, 'A').effects?.find((e) => e.sourceId === 'H')).toMatchObject({ resist: ['fire'] });
    expect(C(s, 'H').attacks.find((a) => a.name === 'Magma Jet')).toMatchObject({ damageType: 'fire' });
    expect(C(s, 'H').attacks.some((a) => a.name === 'Water Jet')).toBe(false);
  });
});
