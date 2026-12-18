/**
 * Görev PAKET-DUZELT-155 (kural sürümü 155; DECISIONS.md PAKET-DUZELT-155): `harita/belgeler/PAKET-HATA-TARAMA.md`
 * bulgularının düzeltmesi. Paketler depodaki `icerik/` dosyalarından; 154 ve altı eski davranış. Replay aynı.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import ranger from '../../icerik/ek-ranger.json';
import warlock from '../../icerik/ek-warlock.json';
import wizard from '../../icerik/ek-wizard.json';
import cleric from '../../icerik/ek-cleric.json';
import paladin from '../../icerik/ek-paladin.json';
import { canPay, type Ilkel } from './paket/core';
import { validatePack } from '../content/schema';
import { applyPackSubclasses } from '../content/paket';
import { classData } from '../data';
import { kitArena } from './k54bKit';
import { replay } from './reduce';
import { PAKET155_VERSION } from './paket155Surum';
import kural from '../../data/kural-surumu.json';
import { combatantFromSheet, startBattle } from './create';
import { mk } from './fixtures';
import { hasImza, imzaLevelOf } from './imzaCore';
import { harpoonOf } from './imza122';
import { newCharacter } from '../rules/builder';
import { syncClassFields } from '../rules/multiclass';
import type { CharacterSheet } from '../rules/stats';
import type { AttackOption, BattleEvent, BattleState, Combatant } from './types';

const minState = { houseRules: {}, map: undefined } as unknown as BattleState;

const USED = ['kovanci', 'seyyah', 'ruhsar', 'anka-ogretisi'];
beforeEach(() => {
  const subs = [];
  for (const pack of [ranger, warlock, wizard]) {
    const only = { ...pack, subclasses: pack.subclasses.filter((s) => USED.includes(s.id)) };
    const r = validatePack(only, { taken: classData.subclasses.map((s) => s.id), packs: [] });
    if (!r.ok) throw new Error(JSON.stringify(r.errors));
    subs.push(...r.pack.subclasses);
  }
  applyPackSubclasses(subs);
});
afterEach(() => applyPackSubclasses([]));

type Run = ReturnType<typeof kitArena>;
const club: AttackOption = { label: 'Club', attackBonus: 40, damage: '10', damageType: 'bludgeoning', ranged: false, spell: false, tag: 'club' };
const patch = (r: Run, id: string, p: Partial<Combatant>) => { r.state = { ...r.state, combatants: { ...r.state.combatants, [id]: { ...(r.state.combatants[id] as Combatant), ...p } } }; };
const rebase = (r: Run) => { r.events = [{ type: 'battle_started', state: r.state } as BattleEvent]; };
const same = (r: Run) => expect(JSON.stringify(replay(r.events).combatants)).toBe(JSON.stringify(r.state.combatants));
/** B (düşman) A'ya vurur: B'nin sırası. */
const bHits = (r: Run) => r.gm({ type: 'attack', actorId: 'B', targetId: 'A', option: club });
const prims = (r: Run, feat: string) => r.c('A').paket?.ozellikler.find((f) => f.key.endsWith(`/${feat}`))?.ilkeller ?? [];
const buttons = (r: Run) => (r.c('A').features ?? []).map((f) => f.key);

describe('PAKET-DUZELT-155', () => {
  it('güncel kural sürümü 155', () => {
    expect(PAKET155_VERSION).toBe(155);
    expect(kural.surum).toBeGreaterThanOrEqual(PAKET155_VERSION);
  });
});

describe('Kalıp 4: bedava ışınlanmalar hasar alınca tepkiyle', () => {
  const arena = (cls: string, sub: string, level: number, kuralSurumu?: number, bTurn = true) => {
    const r = kitArena({ cls, sub, level, enemy: { weaponOptions: [club], hp: 200, maxHp: 200 }, ...(kuralSurumu ? { kuralSurumu } : {}) });
    patch(r, 'A', { hp: 60, maxHp: 60 });
    if (bTurn) r.state = { ...r.state, turnIndex: r.state.order.indexOf('B') };
    rebase(r);
    return r;
  };

  it('Sürü Formu (155): serbest düğme yok; hasar yarılanır, tepki harcanır, 30 ft ışınlanma', () => {
    const r = arena('ranger', 'kovanci', 15);
    expect(prims(r, 'suru-formu').map((p) => p.tur)).toEqual(['tepki']);
    expect(buttons(r).some((k) => k.includes('suru-formu'))).toBe(false);
    bHits(r);
    const a = r.c('A');
    expect(a.maxHp - a.hp).toBe(5);
    expect(a.economy.reaction).toBe(true);
    expect(a.pos).not.toEqual({ col: 3, row: 3 });
    same(r);
  });

  it('Sürü Formu (154): eski serbest ışınlanma düğmesi', () => {
    const r = arena('ranger', 'kovanci', 15, 154);
    expect(prims(r, 'suru-formu').map((p) => p.tur)).toEqual(['isinlan']);
    expect(prims(r, 'suru-formu')[0]?.tetik).toBe('serbest');
    bHits(r);
    expect(r.c('A').maxHp - r.c('A').hp).toBe(10);
    expect(r.c('A').pos).toEqual({ col: 3, row: 3 });
  });

  it('Pus Firarı (155): hasar alınca tepkiyle 60 ft ışınlanma + Görünmez; ikinci hasarda tepki yok', () => {
    const r = arena('warlock', 'ruhsar', 6);
    expect(prims(r, 'sisli-kacis').slice(0, 2).map((p) => p.tetik)).toEqual(['hasarAlinca', 'hasarAlinca']);
    bHits(r);
    const a = r.c('A');
    expect(a.maxHp - a.hp).toBe(10);
    expect(a.economy.reaction).toBe(true);
    expect(a.pos).not.toEqual({ col: 3, row: 3 });
    expect(a.effects?.some((e) => e.grants?.includes('Invisible'))).toBe(true);
    // Aynı turda yeni hasar: tepki harcandı, yeniden ışınlanmaz.
    const at = a.pos;
    r.gm({ type: 'adjust_hp', targetId: 'A', hp: a.hp - 3 });
    expect(r.c('A').pos).toEqual(at);
    same(r);
  });

  it('Pus Firarı (154): ışınlanma serbest düğme, Görünmez eylem düğmesi; hasar alınca bir şey olmaz', () => {
    const r = arena('warlock', 'ruhsar', 6, 154);
    expect(prims(r, 'sisli-kacis').slice(0, 2).map((p) => p.tetik)).toEqual(['serbest', 'eylem']);
    bHits(r);
    expect(r.c('A').pos).toEqual({ col: 3, row: 3 });
    expect(r.c('A').economy.reaction).toBe(false);
  });

  it('Alev Kanatlı Kaçış (155): hasar alınca tepkiyle 30 ft ışınlanma', () => {
    const r = arena('wizard', 'anka-ogretisi', 10);
    expect(prims(r, 'alev-kanatli-kacis')[0]).toMatchObject({ tur: 'isinlan', tetik: 'hasarAlinca', tepkiyle: true });
    bHits(r);
    expect(r.c('A').economy.reaction).toBe(true);
    expect(r.c('A').pos).not.toEqual({ col: 3, row: 3 });
    same(r);
  });

  it('Işınlanan Saldırı (155): serbest düğme turda bir; 154 sınırsız', () => {
    const use = (r: Run) => r.try({ type: 'use_feature', actorId: 'A', feature: buttons(r).find((k) => k.includes('isinlanan-saldiri')) as string,
      to: r.c('A').pos?.col === 2 ? { col: 3, row: 3 } : { col: 2, row: 3 } });
    const r = arena('ranger', 'seyyah', 11, undefined, false);
    const first = use(r);
    expect(first.ok).toBe(true);
    if (first.ok) { r.state = first.state; r.events.push(...first.events); }
    expect(use(r).ok).toBe(false);
    const old = arena('ranger', 'seyyah', 11, 154, false);
    const a = use(old);
    expect(a.ok).toBe(true);
    if (a.ok) old.state = a.state;
    expect(use(old).ok).toBe(true);
  });
});

describe('İki imza alt sınıfı (çoklu sınıf)', () => {
  const sheet = () => {
    const c = newCharacter('p155');
    return syncClassFields({ ...c.sheet, backgroundBonuses: {}, baseScores: { str: 14, dex: 14, con: 14, int: 10, wis: 14, cha: 10 }, armorName: 'Zırhsız', shield: false,
      weapons: [], offHand: undefined, advancements: [],
      classes: [{ classId: 'barbarian', subclassId: 'imza_geride_kalan', level: 3 }, { classId: 'ranger', subclassId: 'imza_dalgic', level: 4 }] } as CharacterSheet);
  };
  const start = (kuralSurumu: number) => startBattle('p155', 'p155', [combatantFromSheet(sheet(), { id: 'A', ownerId: 'p1' }), mk('B', { side: 'enemies' })], () => 0.5,
    { map: { id: 'col' }, kuralSurumu }).state.combatants.A as Combatant;
  const fx = (c: Combatant) => (c.effects ?? []).map((e) => e.id);

  it('155: iki imzanın pasifleri yüklenir, her biri kendi sınıf seviyesiyle', () => {
    const a = start(155);
    expect(a.imza).toBe('imza_geride_kalan');
    expect(a.imzalar).toEqual(['imza_geride_kalan', 'imza_dalgic']);
    expect(fx(a)).toContain('imza:imza_geride_kalan/standing-in-rage');
    expect(fx(a)).toContain('imza:imza_dalgic/deep-breath');
    expect(imzaLevelOf(a, 'imza_dalgic')).toBe(4);
    expect(imzaLevelOf(a, 'imza_geride_kalan')).toBe(3);
    expect(hasImza(a, 'imza_dalgic')).toBe(true);
    expect(harpoonOf({ ...minState, kuralSurumu: 155 } as BattleState, a)).not.toBeNull();
  });

  it('154: yalnız ilk imzanın pasifleri (eski davranış)', () => {
    const a = start(154);
    expect(a.imzalar).toBeUndefined();
    expect(fx(a)).toContain('imza:imza_geride_kalan/standing-in-rage');
    expect(fx(a)).not.toContain('imza:imza_dalgic/deep-breath');
  });
});

describe('Cleric + Paladin: Channel Divinity havuzları', () => {
  beforeEach(() => {
    const subs = [];
    for (const [pack, id] of [[cleric, 'aydin-alani'], [paladin, 'intikam-yemini']] as const) {
      const only = { ...pack, subclasses: pack.subclasses.filter((s) => s.id === id) };
      const r = validatePack(only, { taken: classData.subclasses.map((s) => s.id), packs: [] });
      if (!r.ok) throw new Error(JSON.stringify(r.errors));
      subs.push(...r.pack.subclasses);
    }
    applyPackSubclasses(subs);
  });
  const sheet = () => syncClassFields({ ...newCharacter('p155cd').sheet, backgroundBonuses: {}, baseScores: { str: 14, dex: 10, con: 14, int: 10, wis: 14, cha: 14 },
    armorName: 'Zırhsız', shield: false, weapons: [], offHand: undefined, advancements: [],
    classes: [{ classId: 'cleric', subclassId: 'aydin-alani', level: 3 }, { classId: 'paladin', subclassId: 'intikam-yemini', level: 3 }] } as CharacterSheet);
  const start = (kuralSurumu: number) => startBattle('p155', 'p155', [combatantFromSheet(sheet(), { id: 'A', ownerId: 'p1' }), mk('B', { side: 'enemies' })], () => 0.5,
    { map: { id: 'col' }, kuralSurumu }).state.combatants.A as Combatant;
  const prim = (c: Combatant, feat: string) => c.paket?.ozellikler.find((f) => f.key.endsWith(`/${feat}`))?.ilkeller[0] as Ilkel;

  it('155: paket ilkeli kendi sınıfının havuzunu harcar', () => {
    const a = start(155);
    expect(a.resources['channelDivinity@cleric']).toBeGreaterThan(0);
    expect(a.resources['channelDivinity@paladin']).toBeGreaterThan(0);
    expect((prim(a, 'safak-patlamasi').kaynak as { id: string }).id).toBe('channelDivinity@cleric');
    expect((prim(a, 'dusman-yemini').kaynak as { id: string }).id).toBe('channelDivinity@paladin');
    expect(canPay(a, prim(a, 'safak-patlamasi'))).toBe(true);
    expect(canPay(a, prim(a, 'dusman-yemini'))).toBe(true);
  });

  it('154: eski kimlik (havuz bulunamaz)', () => {
    const a = start(154);
    expect((prim(a, 'safak-patlamasi').kaynak as { id: string }).id).toBe('channelDivinity');
    expect(canPay(a, prim(a, 'safak-patlamasi'))).toBe(false);
  });
});
