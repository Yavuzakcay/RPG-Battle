/**
 * Görev YZ-DONUK-HAVA (kural sürümü 173): kırılan Wall of Ice panelinde kalan donuk hava duvar değildir (geçilir, görüşü kesmez,
 * CON kurtarmalı soğuk hasarı); yapay zekânın kilit kırıcısı. 172 ve altı eski davranış.
 */
import { describe, expect, it } from 'vitest';
import { spells } from '../data';
import { chooseCommand } from './ai';
import { kilitYolu, yolHasari } from './ai/kilit173';
import { surfaceAt } from './climbing';
import { execute } from './index';
import { GM, mk, P1 } from './fixtures';
import { field } from './k19spells.test';
import { solidWallAt, terrainAt } from './movement';
import { replay } from './reduce';
import type { BattleEvent, BattleState, Combatant, SpellZone } from './types';

type Yer = { col: number; row: number };
const sutun = (col: number, bos: number[] = []): Yer[] => [0, 1, 2, 3, 4, 5, 6].filter((r) => !bos.includes(r)).map((row) => ({ col, row }));
const DUVAR = () => spells.find((s) => s.id === 'wall-of-ice')!.mechanics.k62!.zone!;
const ortak = { spellId: 'wall-of-ice', casterId: 'E', side: 'enemies' as const, dc: 17, slotLevel: 6 };
/** Her altıgeni ayrı donuk hava alanı (`walls.ts` `frigidAirEvent` biçimi). */
const donuk = (hexes: Yer[], damage = '5d6'): SpellZone[] => hexes.map((h) => ({ ...ortak, id: `w:perde:${h.col},${h.row}`, name: 'Donuk hava', hexes: [h], damage,
  spec: { rounds: 100, on: ['enter'], once: true, save: 'con', damage: '5d6', damageType: 'cold', half: true, color: '#d6f0ff', icon: '❄' } }) as SpellZone);
const duvar = (hexes: Yer[]): SpellZone => ({ ...ortak, id: 'w', name: 'Wall of Ice', hexes, spec: { ...DUVAR() } }) as SpellZone;
const kilic = { label: 'Longsword', attackBonus: 8, damage: '1d8+5', damageType: 'slashing', ranged: false, reachFt: 5, spell: false, tag: 'longsword' } as never;
const pence = { name: 'Claw', bonus: 8, damage: '20', damageDice: '4d8+5', damageType: 'slashing', ranged: false, reachFt: 5, repeat: 0 } as never;

function sahne(surum: number, zones: SpellZone[], p: Partial<Combatant> = {}, ilk: 'P' | 'E' = 'P', yer = { P: { col: 5, row: 3 }, E: { col: 9, row: 3 } }): BattleState {
  const P = mk('P', { ownerId: 'p1', hp: 100, maxHp: 100, weaponOptions: [kilic], ...(ilk === 'P' ? p : {}) });
  const E = mk('E', { side: 'enemies', hp: 200, maxHp: 200, attacks: [pence], weaponOptions: [], ...(ilk === 'E' ? p : {}) });
  const s = field(ilk === 'P' ? [P, E] : [E, P], yer, surum);
  return { ...s, map: { ...s.map!, zones } };
}
/** Sırası gelen yaratığın bütün turunu yapay zekâ oynar. */
function tur(s0: BattleState, rng = () => 0.5): { state: BattleState; events: BattleEvent[] } {
  let state = s0; const events: BattleEvent[] = []; const id = s0.order[s0.turnIndex]!;
  for (let i = 0; i < 20; i++) {
    const cmd = chooseCommand(state);
    const r = execute(state, cmd, state.combatants[id]!.side === 'enemies' ? GM : P1, rng);
    if (!r.ok) throw new Error(r.error);
    state = r.state; events.push(...r.events);
    if (cmd.type === 'end_turn') break;
  }
  return { state, events };
}
const yurudu = (ev: BattleEvent[], id = 'P'): Yer[] => ev.flatMap((e) => (e.type === 'moved' && e.actorId === id ? e.path : []));

describe('donuk hava duvar değildir (173)', () => {
  it('172: geçilmez ve görüşü keser; 173: ikisi de değil; ayakta duran panel iki sürümde de duvar', () => {
    const h = { col: 7, row: 3 };
    const eski = sahne(172, donuk(sutun(7))), yeni = sahne(173, donuk(sutun(7)));
    expect(terrainAt(eski, h)).toMatchObject({ movement: 'blocked', blocksSight: true });
    expect(terrainAt(yeni, h).movement).toBe('normal');
    expect(terrainAt(yeni, h).blocksSight).toBeFalsy();
    expect(solidWallAt(yeni, h)).toBeNull();
    for (const v of [172, 173]) expect(terrainAt(sahne(v, [duvar(sutun(7))]), h)).toMatchObject({ movement: 'blocked', blocksSight: true });
  });
  it('tırmanma yüzeyi: taş duvarın üstündeki donuk hava 172 tırmanılmaz büyü duvarı sayılıyordu, 173 alttaki duvar', () => {
    const h = { col: 7, row: 3 };
    const tas = (v: number, z: SpellZone[]) => { const s = sahne(v, z); return { ...s, map: { ...s.map!, tiles: Array.from({ length: 7 }, () => '.......s.......') } }; };
    expect(surfaceAt(tas(172, []), h)).not.toBeNull();
    expect(surfaceAt(tas(172, donuk([h])), h)).toBeNull();
    expect(surfaceAt(tas(173, donuk([h])), h)).toEqual(surfaceAt(tas(173, []), h));
    expect(surfaceAt(tas(173, [duvar([h])]), h)).toBeNull();
  });
  it('geçen CON kurtarması atar, soğuk hasarı alır; replay aynı', () => {
    const s = sahne(173, donuk(sutun(7)), { speed: 30 });
    const r = execute(s, { type: 'move', actorId: 'P', to: { col: 8, row: 3 } }, P1, () => 0.5);
    if (!r.ok) throw new Error(r.error);
    expect(r.events.find((e) => e.type === 'save_resolved')).toMatchObject({ ability: 'con', damageType: 'cold', dc: 17 });
    expect(r.state.combatants.P!.hp).toBeLessThan(100);
    expect(replay([{ type: 'battle_started', state: s }, ...r.events] as BattleEvent[])).toEqual(r.state);
  });
});

describe('yapay zekâ: donuk hava kilidi', () => {
  it('en küçük fikstür: arada yalnız donuk hava; 172 iki taraf da boş geçer, 173 geçip vurur', () => {
    for (const ilk of ['P', 'E'] as const) {
      const eski = tur(sahne(172, donuk(sutun(7)), {}, ilk)), yeni = tur(sahne(173, donuk(sutun(7)), {}, ilk));
      expect(eski.events.some((e) => e.type === 'attack_resolved')).toBe(false);
      expect(yurudu(yeni.events, ilk).some((h) => h.col === 7)).toBe(true);
      expect(yeni.events.some((e) => (e.type === 'attack_resolved' || e.type === 'shove_resolved') && e.actorId === ilk)).toBe(true);
    }
  });
  it('beklenen hasar canını bitirecekse donuk havaya girmez', () => {
    const r = tur(sahne(173, donuk(sutun(7)), { hp: 8 }));
    expect(yurudu(r.events).some((h) => h.col === 7)).toBe(false);
    expect(r.state.combatants.P!.hp).toBe(8);
  });
  it('kilit sayacı: sonuçsuz tur +1, hasar verince silinir; 172 yazmaz; replay aynı', () => {
    const kapali = [duvar(sutun(7))];
    let s = sahne(173, kapali, {}, 'E');
    // Turu elle başlat: ilk turun ölçümü önceki `turn_ended`'de yazılır.
    s = tur(tur(s).state).state;
    const bir = tur(s);
    expect(bir.state.combatants.E!.kilitTur).toBe(1);
    expect(replay([{ type: 'battle_started', state: s }, ...bir.events] as BattleEvent[])).toEqual(bir.state);
    const vurur = sahne(173, [], { kilitTur: 5, kilitBas: { can: 200, yakin: 1 } }, 'P', { P: { col: 8, row: 3 }, E: { col: 9, row: 3 } });
    expect(tur(vurur, () => 0.8).state.combatants.P!.kilitTur).toBeUndefined();
    // Sıradan ıskalama ve tutan kurtarma kilit değildir: saldırı zarı atılan tur sayacı artırmaz, siler.
    const iska = tur(vurur, () => 0.01);
    expect(iska.events.some((e) => e.type === 'attack_resolved' && !e.hit)).toBe(true);
    expect(iska.state.combatants.E!.hp).toBe(200);
    expect(iska.state.combatants.P!.kilitTur).toBeUndefined();
    const eski = tur(tur(tur(sahne(172, kapali, {}, 'E')).state).state).state.combatants.E!;
    expect(eski.kilitTur ?? eski.kilitBas).toBeUndefined();
  });
  it('kendi duvarının arkasında kilitli kalan yaratık panelini kırar; iki turdan önce ve 172 altında kırmaz', () => {
    const kir = (v: number, n: number) => tur(sahne(v, [duvar(sutun(7))], { kilitTur: n }, 'E', { P: { col: 5, row: 3 }, E: { col: 8, row: 3 } })).events.some((e) => e.type === 'zone_panel_damaged');
    expect(kir(173, 2)).toBe(true);
    expect(kir(173, 1)).toBe(false);
    expect(kir(172, 2)).toBe(false);
  });
  it('kilit yolu: dolaşma yolu varken hasarsız dolaşır', () => {
    const s = sahne(173, donuk(sutun(7, [0])), { kilitTur: 2 });
    const y = kilitYolu(s, s.combatants.P!, [s.combatants.E!], () => false)!;
    expect(yolHasari(s, s.combatants.P!, y.yol)).toEqual({ ort: 0, enCok: 0 });
    expect(y.yol.some((h) => h.col === 7 && h.row === 0)).toBe(true);
  });
  it('kilit yolu: sağ kalma en kötü zara göre; ölümcül/yasak zeminden geçmez', () => {
    const yol = (hp: number, yasak = (_: Yer) => false) => { const s = sahne(173, donuk(sutun(7)), { hp, kilitTur: 2 }); return kilitYolu(s, s.combatants.P!, [s.combatants.E!], yasak); };
    expect(yol(31)).not.toBeNull();
    expect(yol(30)).toBeNull();
    expect(yol(100, (h) => h.col === 7)).toBeNull();
    const lav = sahne(173, []);
    const s = { ...lav, map: { ...lav.map!, tiles: Array.from({ length: 7 }, () => '.......~.......') } };
    expect(terrainAt(s, { col: 7, row: 3 }).movement).toBe('deadly');
    expect(kilitYolu(s, s.combatants.P!, [s.combatants.E!], () => false)).toBeNull();
  });
  it('soğuğa bağışık yaratık için donuk hava maliyet değildir', () => {
    const s = sahne(173, donuk(sutun(7)), { immunities: ['cold'], hp: 5 });
    const y = kilitYolu(s, s.combatants.P!, [s.combatants.E!], () => false)!;
    expect(yolHasari(s, s.combatants.P!, y.yol).enCok).toBe(0);
  });
});
