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
import { pushOutcome } from './forced';
import { lavCleanup } from './lav';
import { isBog } from './maprules';
import { getMap, setVarsayilanIzgara } from '../map/maps';
import { createMapBattle, planParticipants } from '../app/setup';
import { demoCharacters } from '../screens/fixtures';
import { seeded } from '../sim/balance';
import { contextFor } from '../ui/session';
import { lavda, lavIsisizi, lavSonucu, syncLav } from './lavCore';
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
  it('itme: sıradan ölür, dayanan hasarsız kıyıya, lav canlısı lavda kalır', () => {
    const it = (s: BattleState, id: string) => { const p = pushOutcome(s, C(s, id), o(4), o(5)); if (!p.ok) throw new Error('itilemedi'); return p.kind; };
    expect(it(sahne('polar-horse'), 'H')).toBe('lava');
    expect(lavSonucu(kisi(sahne('polar-horse'), 'H', { pos: o(5) }), { ...C(sahne('polar-horse'), 'H'), pos: o(5) })).toBe('olur');
    for (const id of DAYANAN) {
      const s = sahne(id, { taraf: 'enemies', as: { size: 'L' } });
      const r = yap(s, { type: 'shove', actorId: 'A', targetId: 'H', effect: 'push' }, () => 0.01);
      expect(r.events.some((e) => e.type === 'fell_into_lava'), id).toBe(false);
      if (r.events.some((e) => e.type === 'pushed')) { expect(karada(r.state, 'H'), id).toBe(true); expect(C(r.state, 'H').hp, id).toBe(C(s, 'H').hp); }
    }
  });
  /** Komut sonu denetimi: `once`de bir şey olur, `son`da kişi lavda. */
  const son = (once: BattleState, state: BattleState) => { const ev = lavCleanup(state, once, lo); return { ev, s: applyEvents(state, ev) }; };
  it('ışınlanma, düdük ya da uçuş bitişiyle lava inen: sıradan ölür, dayanan çıkar, lav canlısı durur', () => {
    const say = (id: string) => { const a = sahne(id); return son(a, kisi(a, 'H', { pos: o(7) })); };
    expect(say('polar-horse').ev.map((e) => e.type)).toEqual(['fell_into_lava']);
    for (const id of DAYANAN) {
      const { ev, s } = say(id);
      expect(ev).toHaveLength(1);
      expect(ev[0]).toMatchObject({ type: 'map_effect', rule: 'lavdanCikis' });
      expect(karada(s, 'H')).toBe(true);
      expect(C(s, 'H').hp).toBe(C(s, 'H').maxHp);
    }
    for (const id of GIREN) expect(say(id).ev, id).toEqual([]);
  });
  it('lav üstünde bineği ölen, kaybolan ya da bineğinden düşen binici ölmez: 10d10 ateş, en yakın boş kıyı', () => {
    const b = yap(bin(sahne('ember-axolotl')), { type: 'move', actorId: 'A', to: o(7) }).state;
    for (const op of [{ H: { hp: 0, life: 'dead' as const } }, { H: { summon: { gone: true } as never } }]) {
      let once = kisi(b, 'H', {}); once = once;
      const { ev, s } = son(once, kisi(b, 'H', op.H));
      const yan = ev.find((e) => e.type === 'map_effect');
      expect(yan).toMatchObject({ rule: 'lavdanCikis', targetId: 'A' });
      expect(ev.some((e) => e.type === 'fell_into_lava')).toBe(false);
      expect(C(s, 'A').hp).toBeGreaterThanOrEqual(100); expect(C(s, 'A').hp).toBeLessThanOrEqual(190);
      expect(karada(s, 'A')).toBe(true);
      expect(C(s, 'A').riding).toBeUndefined();
    }
    // Gerçek komut: bineğin ölümü (Game Master hasarı yerine düşmanın vuruşu).
    const vur = kisi(kisi(b, 'H', { hp: 1 }), 'B', { pos: o(7, 2), economy: { ...C(b, 'B').economy } });
    const sira = { ...vur, turnIndex: 2 };
    const r = dene(sira, { type: 'attack', actorId: 'B', targetId: 'H', option: sword }, () => 0.95);
    expect(r.ok).toBe(true);
    if (r.ok) { expect(C(r.state, 'H').hp).toBe(0); expect(karada(r.state, 'A')).toBe(true); expect(C(r.state, 'A').hp).toBeLessThan(200); expect(C(r.state, 'A').hp).toBeGreaterThan(0); }
  });
  it('lav canlısı biçimi lavda biten oyuncu ölmez: yanar, kıyıya çıkar', () => {
    const a = kisi(sahne('polar-horse'), 'A', { pos: o(7), shape: { form: 'ember-axolotl', monster: 'ember-axolotl' } as never });
    expect(lavda(a, C(a, 'A'))).toBe(true);
    const bicimli = lavSonucu(a, C(a, 'A'));
    expect(bicimli).toBe('guvende');
    const { ev, s } = son(a, kisi(a, 'A', { shape: undefined }));
    expect(ev.map((e) => e.type)).toEqual(['map_effect']);
    expect(karada(s, 'A')).toBe(true);
  });
  it('dayanan binek binicisiyle itilirse: binek hasarsız, binici yanar, birlikte kıyıya çıkarlar', () => {
    const a = bin(sahne('basalt-rhino'));
    const { s } = son(a, kisi(kisi(a, 'H', { pos: o(6) }), 'A', { pos: o(6) }));
    expect(C(s, 'H').hp).toBe(C(s, 'H').maxHp);
    expect(C(s, 'A').hp).toBeLessThan(200);
    expect(C(s, 'A').pos).toEqual(C(s, 'H').pos);
    expect(karada(s, 'H')).toBe(true);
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
    const rng = seeded(4);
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
