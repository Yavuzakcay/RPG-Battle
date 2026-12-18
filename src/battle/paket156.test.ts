/**
 * Görev PAKET-DUZELT-156 (kural sürümü 156; DECISIONS.md PAKET-DUZELT-156): `harita/belgeler/PAKET-HATA-TARAMA.md`
 * bulgularının düzeltmesi. Paketler depodaki `icerik/` dosyalarından; 155 ve altı eski davranış. Replay aynı.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import ranger from '../../icerik/ek-ranger.json';
import warlock from '../../icerik/ek-warlock.json';
import wizard from '../../icerik/ek-wizard.json';
import cleric from '../../icerik/ek-cleric.json';
import paladin from '../../icerik/ek-paladin.json';
import monk from '../../icerik/ek-monk.json';
import sorcerer from '../../icerik/ek-sorcerer.json';
import bard from '../../icerik/ek-bard.json';
import rogue from '../../icerik/ek-rogue.json';
import druid from '../../icerik/ek-druid.json';
import { execute } from './commands';
import { GM } from './fixtures';
import { lightLevelAt } from './maprules';
import { canPay, type Ilkel } from './paket/core';
import { validatePack } from '../content/schema';
import { applyPackSubclasses } from '../content/paket';
import { classData } from '../data';
import { kitArena } from './k54bKit';
import { replay } from './reduce';
import { PAKET156_VERSION } from './paket156Surum';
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

describe('PAKET-DUZELT-156', () => {
  it('güncel kural sürümü 156', () => {
    expect(PAKET156_VERSION).toBe(156);
    expect(kural.surum).toBeGreaterThanOrEqual(PAKET156_VERSION);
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

  it('Sürü Formu (156): serbest düğme yok; hasar yarılanır, tepki harcanır, 30 ft ışınlanma', () => {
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

  it('Sürü Formu (155): eski serbest ışınlanma düğmesi', () => {
    const r = arena('ranger', 'kovanci', 15, 155);
    expect(prims(r, 'suru-formu').map((p) => p.tur)).toEqual(['isinlan']);
    expect(prims(r, 'suru-formu')[0]?.tetik).toBe('serbest');
    bHits(r);
    expect(r.c('A').maxHp - r.c('A').hp).toBe(10);
    expect(r.c('A').pos).toEqual({ col: 3, row: 3 });
  });

  it('Pus Firarı (156): hasar alınca tepkiyle 60 ft ışınlanma + Görünmez; ikinci hasarda tepki yok', () => {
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

  it('Pus Firarı (155): ışınlanma serbest düğme, Görünmez eylem düğmesi; hasar alınca bir şey olmaz', () => {
    const r = arena('warlock', 'ruhsar', 6, 155);
    expect(prims(r, 'sisli-kacis').slice(0, 2).map((p) => p.tetik)).toEqual(['serbest', 'eylem']);
    bHits(r);
    expect(r.c('A').pos).toEqual({ col: 3, row: 3 });
    expect(r.c('A').economy.reaction).toBe(false);
  });

  it('Alev Kanatlı Kaçış (156): hasar alınca tepkiyle 30 ft ışınlanma', () => {
    const r = arena('wizard', 'anka-ogretisi', 10);
    expect(prims(r, 'alev-kanatli-kacis')[0]).toMatchObject({ tur: 'isinlan', tetik: 'hasarAlinca', tepkiyle: true });
    bHits(r);
    expect(r.c('A').economy.reaction).toBe(true);
    expect(r.c('A').pos).not.toEqual({ col: 3, row: 3 });
    same(r);
  });

  it('Işınlanan Saldırı (156): serbest düğme turda bir; 155 sınırsız', () => {
    const use = (r: Run) => r.try({ type: 'use_feature', actorId: 'A', feature: buttons(r).find((k) => k.includes('isinlanan-saldiri')) as string,
      to: r.c('A').pos?.col === 2 ? { col: 3, row: 3 } : { col: 2, row: 3 } });
    const r = arena('ranger', 'seyyah', 11, undefined, false);
    const first = use(r);
    expect(first.ok).toBe(true);
    if (first.ok) { r.state = first.state; r.events.push(...first.events); }
    expect(use(r).ok).toBe(false);
    const old = arena('ranger', 'seyyah', 11, 155, false);
    const a = use(old);
    expect(a.ok).toBe(true);
    if (a.ok) old.state = a.state;
    expect(use(old).ok).toBe(true);
  });
});

describe('İki imza alt sınıfı (çoklu sınıf)', () => {
  const sheet = () => {
    const c = newCharacter('p156');
    return syncClassFields({ ...c.sheet, backgroundBonuses: {}, baseScores: { str: 14, dex: 14, con: 14, int: 10, wis: 14, cha: 10 }, armorName: 'Zırhsız', shield: false,
      weapons: [], offHand: undefined, advancements: [],
      classes: [{ classId: 'barbarian', subclassId: 'imza_geride_kalan', level: 3 }, { classId: 'ranger', subclassId: 'imza_dalgic', level: 4 }] } as CharacterSheet);
  };
  const start = (kuralSurumu: number) => startBattle('p156', 'p156', [combatantFromSheet(sheet(), { id: 'A', ownerId: 'p1' }), mk('B', { side: 'enemies' })], () => 0.5,
    { map: { id: 'col' }, kuralSurumu }).state.combatants.A as Combatant;
  const fx = (c: Combatant) => (c.effects ?? []).map((e) => e.id);

  it('156: iki imzanın pasifleri yüklenir, her biri kendi sınıf seviyesiyle', () => {
    const a = start(156);
    expect(a.imza).toBe('imza_geride_kalan');
    expect(a.imzalar).toEqual(['imza_geride_kalan', 'imza_dalgic']);
    expect(fx(a)).toContain('imza:imza_geride_kalan/standing-in-rage');
    expect(fx(a)).toContain('imza:imza_dalgic/deep-breath');
    expect(imzaLevelOf(a, 'imza_dalgic')).toBe(4);
    expect(imzaLevelOf(a, 'imza_geride_kalan')).toBe(3);
    expect(hasImza(a, 'imza_dalgic')).toBe(true);
    expect(harpoonOf({ ...minState, kuralSurumu: 156 } as BattleState, a)).not.toBeNull();
  });

  it('155: yalnız ilk imzanın pasifleri (eski davranış)', () => {
    const a = start(155);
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
  const sheet = () => syncClassFields({ ...newCharacter('p156cd').sheet, backgroundBonuses: {}, baseScores: { str: 14, dex: 10, con: 14, int: 10, wis: 14, cha: 14 },
    armorName: 'Zırhsız', shield: false, weapons: [], offHand: undefined, advancements: [],
    classes: [{ classId: 'cleric', subclassId: 'aydin-alani', level: 3 }, { classId: 'paladin', subclassId: 'intikam-yemini', level: 3 }] } as CharacterSheet);
  const start = (kuralSurumu: number) => startBattle('p156', 'p156', [combatantFromSheet(sheet(), { id: 'A', ownerId: 'p1' }), mk('B', { side: 'enemies' })], () => 0.5,
    { map: { id: 'col' }, kuralSurumu }).state.combatants.A as Combatant;
  const prim = (c: Combatant, feat: string) => c.paket?.ozellikler.find((f) => f.key.endsWith(`/${feat}`))?.ilkeller[0] as Ilkel;

  it('156: paket ilkeli kendi sınıfının havuzunu harcar', () => {
    const a = start(156);
    expect(a.resources['channelDivinity@cleric']).toBeGreaterThan(0);
    expect(a.resources['channelDivinity@paladin']).toBeGreaterThan(0);
    expect((prim(a, 'safak-patlamasi').kaynak as { id: string }).id).toBe('channelDivinity@cleric');
    expect((prim(a, 'dusman-yemini').kaynak as { id: string }).id).toBe('channelDivinity@paladin');
    expect(canPay(a, prim(a, 'safak-patlamasi'))).toBe(true);
    expect(canPay(a, prim(a, 'dusman-yemini'))).toBe(true);
  });

  it('155: eski kimlik (havuz bulunamaz)', () => {
    const a = start(155);
    expect((prim(a, 'safak-patlamasi').kaynak as { id: string }).id).toBe('channelDivinity');
    expect(canPay(a, prim(a, 'safak-patlamasi'))).toBe(false);
  });
});

describe('Kalıp 2: metni koşul söyleyen özellikler (156)', () => {
  const PACKS = [ranger, warlock, wizard, cleric, paladin, monk, sorcerer, bard, rogue, druid];
  const load = (ids: string[]) => {
    const subs = [];
    for (const pack of PACKS) {
      const only = { ...pack, subclasses: (pack.subclasses as { id: string }[]).filter((s) => ids.includes(s.id)) };
      if (!only.subclasses.length) continue;
      const r = validatePack(only, { taken: classData.subclasses.map((s) => s.id), packs: [] });
      if (!r.ok) throw new Error(JSON.stringify(r.errors));
      subs.push(...r.pack.subclasses);
    }
    applyPackSubclasses(subs);
  };
  const arena = (cls: string, sub: string, level: number, kuralSurumu?: number, extra: Partial<Parameters<typeof kitArena>[0]> = {}) => {
    load([sub]);
    return kitArena({ cls, sub, level, ...(kuralSurumu ? { kuralSurumu } : {}), ...extra });
  };
  /** A'nın altıgenine büyülü karanlık (Darkness alanı) koy ya da kaldır. */
  const dark = (r: Run, on: boolean) => {
    const map = r.state.map as NonNullable<BattleState['map']>;
    const zones = (map.zones ?? []).filter((z) => z.id !== 't-dark');
    const z = { id: 't-dark', spellId: 'darkness', name: 'Darkness', casterId: 'B', side: 'enemies', hexes: [r.c('A').pos], until: 99 } as unknown as NonNullable<typeof map.zones>[number];
    r.state = { ...r.state, map: { ...map, zones: on ? [...zones, z] : zones } };
  };
  const btn = (r: Run, feat: string) => buttons(r).find((k) => k.includes(feat)) as string;

  it('Karanlık Disiplini Karanlıkta Sıçrama: 156 yalnız loş/karanlıkta, 155 her yerde', () => {
    const r = arena('monk', 'karanlik-disiplini', 6);
    const go = (x: Run) => x.try({ type: 'use_feature', actorId: 'A', feature: btn(x, 'golge-adimi'), to: { col: 1, row: 3 } });
    dark(r, false);
    expect(lightLevelAt(r.state, r.c('A').pos as { col: number; row: number })).toBe('bright');
    expect(go(r).ok).toBe(false);
    dark(r, true);
    expect(lightLevelAt(r.state, r.c('A').pos as { col: number; row: number })).not.toBe('bright');
    expect(go(r).ok).toBe(true);
    const old = arena('monk', 'karanlik-disiplini', 6, 155);
    dark(old, false);
    expect(go(old).ok).toBe(true);
  });

  it('Harp Koleji Kombinasyon: 156 yalnız büyü yapılan tur', () => {
    const r = arena('bard', 'harp-koleji', 14);
    expect(prims(r, 'kombinasyon')[0]?.kosul).toEqual(['buyuTurunda']);
    expect(r.try({ type: 'use_feature', actorId: 'A', feature: btn(r, 'kombinasyon'), targetId: 'B' }).ok).toBe(false);
    expect(prims(arena('bard', 'harp-koleji', 14, 155), 'kombinasyon')[0]?.kosul).toBeUndefined();
  });

  it('Fırtına Manastırı Gök Savuruşu: 156 şimşek hasarında, silah isabetinde değil', () => {
    const r = arena('cleric', 'firtina-alani', 6);
    expect(prims(r, 'yildirim-itisi')[0]).toMatchObject({ tetik: 'hasarVerince', olayTurleri: ['lightning'], hedef: 'olaydaki' });
    expect(prims(arena('cleric', 'firtina-alani', 6, 155), 'yildirim-itisi')[0]?.tetik).toBe('isabet');
  });

  it('Psişik Kirpi Zihin Kesisi, Fetih Korku Aurası, Element Vahşi Darbe, Alevbaz, Sığınak, Harp Öğretisi: 156 katmanı; 155 eski', () => {
    const cases: [string, string, number, string, Record<string, unknown>][] = [
      ['rogue', 'psisik-hancerler-kirpi', 17, 'zihin-yirtici', { saldiriTuru: 'silah' }],
      ['paladin', 'fetih-yemini', 7, 'korku-aurasi', { hedefDurum: 'Frightened' }],
      ['druid', 'element-cemberi', 6, 'ilkel-vurus', { kosul: ['kendiSekilli'] }],
      ['sorcerer', 'alevbaz', 3, 'termal-intikal', { tetik: 'hasarVerince', olayTurleri: ['fire'] }],
      ['wizard', 'siginak-ogretisi', 6, 'buyulu-kalkan', { tetik: 'buyuYuvasi', okul: 'Abjuration' }],
      ['wizard', 'harp-ogretisi', 6, 'guc-deposu', { olay: 'karsiBuyu' }],
      ['paladin', 'kefaret-yemini', 3, 'baris-elcisi', { hasarTuru: 'radiant' }],
      ['sorcerer', 'lanetli', 14, 'golge-adimi', { kosul: ['kendiLos'] }],
      ['cleric', 'yakamoz-alani', 6, 'karanlik-adimlari', { kosul: ['kendiLos'] }],
      ['monk', 'karanlik-disiplini', 11, 'golge-pelerini', { kosul: ['kendiLos'] }],
    ];
    for (const [cls, sub, level, feat, layer] of cases) {
      expect(prims(arena(cls, sub, level), feat)[0], `${sub}/${feat}`).toMatchObject(layer);
      const old = prims(arena(cls, sub, level, 155), feat)[0] as Record<string, unknown>;
      for (const k of Object.keys(layer)) expect(old[k], `${sub}/${feat} 155 ${k}`).not.toEqual(layer[k]);
    }
  });

  it('Sığınak Sihir Zırhı: 156 savaş başında geçici can yok', () => {
    const r = arena('wizard', 'siginak-ogretisi', 6, undefined, { scores: { int: 14 } });
    const s = execute({ ...r.state, status: 'setup' }, { type: 'start_battle' }, GM, () => 0.5);
    expect(s.ok && (s.state.combatants.A?.tempHp ?? 0)).toBe(0);
    const old = arena('wizard', 'siginak-ogretisi', 6, 155, { scores: { int: 14 } });
    const s2 = execute({ ...old.state, status: 'setup' }, { type: 'start_battle' }, GM, () => 0.5);
    expect(s2.ok && s2.state.combatants.A?.tempHp).toBe(2 * 6 + 2);
  });

  it('Sığınak Sihir Zırhı (156): Abjuration slotlu büyüsünde geçici can, başka okulda yok', () => {
    const r = arena('wizard', 'siginak-ogretisi', 6, undefined, { scores: { int: 14 } });
    patch(r, 'A', { spellNames: ['Mage Armor', 'Magic Missile'], spellSlots: [4, 3, 3, 0, 0, 0, 0, 0, 0] });
    rebase(r);
    r.do({ type: 'cast_spell', actorId: 'A', spellName: 'Magic Missile', slotLevel: 1, targetId: 'B' });
    expect(r.c('A').tempHp ?? 0).toBe(0);
    r.fresh();
    rebase(r);
    r.do({ type: 'cast_spell', actorId: 'A', spellName: 'Mage Armor', slotLevel: 1, targetId: 'A' });
    expect(r.c('A').tempHp).toBe(2 * 6 + 2);
    same(r);
  });

  it('Kefaret Sulh Habercisi (156): dosta vurulan hasar Radiant olarak geri yansır', () => {
    const run = (v?: number) => {
      const r = arena('paladin', 'kefaret-yemini', 3, v, { enemy: { weaponOptions: [club], hp: 200, maxHp: 200 }, place: { C: { col: 5, row: 3 } } });
      r.state = { ...r.state, turnIndex: r.state.order.indexOf('B') };
      rebase(r);
      return r.gm({ type: 'attack', actorId: 'B', targetId: 'C', option: club });
    };
    const typeTo = (evs: BattleEvent[]) => JSON.stringify(evs.filter((e) => (e as { targetId?: string }).targetId === 'B'));
    expect(typeTo(run())).toContain('"radiant"');
    expect(typeTo(run(155))).not.toContain('"radiant"');
  });
});
