/**
 * Görev ALT-SINIF-VERI-1 (kural sürümü 192; DECISIONS.md ALT-SINIF-VERI-1): kartında yazdığı hâlde savaşta olmayan alt sınıf
 * etkileri. Her satır gerçek motorla: etki oluyor, hakkı düşüyor, süresi bitiyor; 191 eski davranış; replay aynı.
 * PR 1: Barbarian, Bard, Cleric, Druid, Fighter (paketler depodaki `icerik/` dosyalarından).
 */
import { afterEach, describe, expect, it } from 'vitest';
import bard from '../../icerik/ek-bard.json';
import cleric from '../../icerik/ek-cleric.json';
import druid from '../../icerik/ek-druid.json';
import fighter from '../../icerik/ek-fighter.json';
import kural from '../../data/kural-surumu.json';
import { validatePack } from '../content/schema';
import { applyPackSubclasses } from '../content/paket';
import { classData } from '../data';
import { armorProficient } from '../rules/stats';
import { ALT_SINIF_VERI_VERSION } from './altSinifVeriSurum';
import { startBattle } from './create';
import { execute } from './commands';
import { GM, mk } from './fixtures';
import { high, kitArena, kitHero, low, mid } from './k54bKit';
import { ilkel156 } from './paket/paket155';
import type { Ilkel } from './paket/bag';
import { replay } from './reduce';
import type { Rng } from '../rules/dice';
import type { AttackOption, BattleEvent, Combatant } from './types';

const PACKS = [bard, cleric, druid, fighter];
afterEach(() => applyPackSubclasses([]));
const load = (id: string) => {
  for (const pack of PACKS) {
    const only = { ...pack, subclasses: (pack.subclasses as { id: string }[]).filter((s) => s.id === id) };
    if (!only.subclasses.length) continue;
    const r = validatePack(only, { taken: classData.subclasses.map((s) => s.id), packs: [] });
    if (!r.ok) throw new Error(JSON.stringify(r.errors));
    applyPackSubclasses(r.pack.subclasses);
  }
};
type Run = ReturnType<typeof kitArena>;
const YENI = ALT_SINIF_VERI_VERSION;
const ESKI = YENI - 1;
const arena = (cls: string, sub: string, level: number, kuralSurumu: number, extra: Partial<Parameters<typeof kitArena>[0]> = {}): Run => {
  load(sub);
  return kitArena({ cls, sub, level, kuralSurumu, enemy: { hp: 300, maxHp: 300, weaponOptions: [club, bow] }, ...extra });
};
const club: AttackOption = { label: 'Club', attackBonus: 40, damage: '10', damageType: 'bludgeoning', ranged: false, spell: false, tag: 'club' };
const bow: AttackOption = { label: 'Bow', attackBonus: 40, damage: '10', damageType: 'piercing', ranged: true, rangeFt: 80, spell: false, tag: 'bow' } as AttackOption;
const patch = (r: Run, id: string, p: Partial<Combatant>) => {
  r.state = { ...r.state, combatants: { ...r.state.combatants, [id]: { ...(r.state.combatants[id] as Combatant), ...p } } };
  r.events = [{ type: 'battle_started', state: r.state } as BattleEvent];
};
const same = (r: Run) => expect(JSON.stringify(replay(r.events).combatants)).toBe(JSON.stringify(r.state.combatants));
const prims = (r: Run, feat: string) => r.c('A').paket?.ozellikler.find((f) => f.key.endsWith(`/${feat}`))?.ilkeller ?? [];
const btn = (r: Run, feat: string, tetik = '') => (r.c('A').features ?? []).map((f) => f.key).find((k) => k.includes(`/${feat}`) && k.endsWith(tetik)) as string;
const use = (r: Run, feat: string, tetik: string, rest: Record<string, unknown> = {}) =>
  ({ type: 'use_feature', actorId: 'A', feature: btn(r, feat, tetik), ...rest }) as Parameters<Run['do']>[0];
/** Sırayı `id`'ye dek ilerlet (her tur `end_turn`). */
const until = (r: Run, id: string, rng: Rng = mid) => { for (let i = 0; i < 12; i++) { const now = r.state.order[r.state.turnIndex] as string; const cmd = { type: 'end_turn', actorId: now } as const; if (r.c(now).ownerId === 'p1') r.do(cmd, rng); else r.gm(cmd, rng); if (r.state.order[r.state.turnIndex] === id) return; } };
const hurt = (evs: BattleEvent[], id: string) => evs.filter((e) => (e as { targetId?: string }).targetId === id);

describe('ALT-SINIF-VERI-1: sürüm katmanı', () => {
  it('güncel kural sürümü en az 192', () => expect(kural.surum).toBeGreaterThanOrEqual(YENI));
  it('`s192` 192+ üstüne yazar, `kapali` düşürür, 191 ve altında atılır; `s156` ile birlikte sırayla', () => {
    const p = { tur: 'hasar', zar: '1d6', s156: { zar: '2d6' }, s192: { zar: '3d6' } } as unknown as Ilkel;
    expect(ilkel156(p, 155)).toEqual({ tur: 'hasar', zar: '1d6' });
    expect(ilkel156(p, ESKI)).toEqual({ tur: 'hasar', zar: '2d6' });
    expect(ilkel156(p, YENI)).toEqual({ tur: 'hasar', zar: '3d6' });
    const k = { tur: 'hasar', zar: '1d6', s192: { kapali: true } } as unknown as Ilkel;
    expect(ilkel156(k, ESKI)).toEqual({ tur: 'hasar', zar: '1d6' });
    expect(ilkel156(k, YENI)).toBeNull();
  });
});

describe('Bard', () => {
  it('Varoluş Koleji 14: tek kullanımla iki kukla (ikisi de +10 geçici can), süresi biter; 13. seviyede bir', () => {
    const count = (level: number, v: number) => {
      const r = arena('bard', 'varolus-koleji', level, v);
      const before = r.c('A').resources.bardicInspiration as number;
      r.do(use(r, 'melodi-muhafizi', 'bonus'));
      expect(r.c('A').resources.bardicInspiration).toBe(before - 1);
      expect(r.c('A').economy.bonus).toBe(true);
      same(r);
      return { r, pets: Object.values(r.state.combatants).filter((c) => c.summon && !c.summon.gone) };
    };
    const { r, pets } = count(14, YENI);
    expect(pets).toHaveLength(2);
    for (const p of pets) expect(p.tempHp).toBe(10);
    for (let i = 0; i < 11; i++) until(r, 'A');
    expect(Object.values(r.state.combatants).filter((c) => c.summon && !c.summon.gone)).toHaveLength(0);
    expect(count(13, YENI).pets).toHaveLength(1);
    expect(count(14, ESKI).pets).toHaveLength(1);
  });

  const irfan = (v: number, rng: Rng) => {
    const r = arena('bard', 'islik-koleji', 14, v);
    r.do(use(r, 'golge-irfani', 'eylem', { targetId: 'B' }), rng);
    return r;
  };
  it('Gölge İrfanı: başarısız kurtarmada Charmed ve tur başı 2d6 Psychic; ikisi birlikte biter', () => {
    const r = irfan(YENI, low);
    expect(r.c('A').economy.action).toBe(true);
    expect(r.c('B').conditions).toContain('Charmed');
    const hp: number[] = [r.c('B').hp];
    const charmed: boolean[] = [];
    for (let i = 0; i < 5; i++) { until(r, 'B', low); hp.push(r.c('B').hp); charmed.push(r.c('B').conditions.includes('Charmed')); }
    const loss = hp.slice(1).map((h, i) => (hp[i] as number) - h);
    expect(loss).toEqual([2, 2, 2, 0, 0]);
    expect(charmed).toEqual([true, true, true, false, false]);
    expect(r.events.some((e) => e.type === 'effect_tick' && e.damageType === 'psychic')).toBe(true);
    same(r);
  });
  it('Gölge İrfanı: başarılı kurtarmada ne Charmed ne hasar; 191\'de hasar yok', () => {
    const ok = irfan(YENI, high);
    expect(ok.c('B').conditions).not.toContain('Charmed');
    until(ok, 'B');
    expect(ok.c('B').hp).toBe(300);
    const old = irfan(ESKI, low);
    expect(old.c('B').conditions).toContain('Charmed');
    until(old, 'B', low);
    expect(old.c('B').hp).toBe(300);
  });
});

describe('Cleric', () => {
  const sayfa = (sub: string) => ({ subclassId: sub, level: 3 });
  it('Kasırga Bozgunu ve Silahlı Ruhban: ağır zırh ve harp silahı yetkinliği', () => {
    const duzen = { 'cleric:divine-order': 'thaumaturge' };
    expect(armorProficient('cleric', 'heavy', duzen)).toBe(false);
    for (const sub of ['firtina-alani', 'savas-alani']) {
      load(sub);
      expect(armorProficient('cleric', 'heavy', duzen, sayfa(sub)), sub).toBe(true);
      const saldiri = (id: string) => (kitHero({ cls: 'cleric', sub: id, level: 3, scores: { str: 14 }, sheet: { weapons: [{ name: 'Longsword' }], featureChoices: duzen } }).weaponOptions ?? []).find((w) => w.label.includes('Longsword'))?.attackBonus;
      expect(saldiri(sub), sub).toBe(2 + 2);
      applyPackSubclasses([]);
      expect(saldiri('yok'), 'yetkinliksiz').toBe(2);
    }
  });

  /** Tepki sorularına verilen yanıtla vuruş: `evet` listesindeki ad kabul edilir. */
  const vur = (r: Run, option: AttackOption, evet: string | null) => {
    const rng: Rng = Object.assign(() => 0.5, { react: (q: { options: { id: string; name: string }[] }) => {
      sorulan.push(...q.options.map((x) => x.name));
      const o = q.options.find((x) => evet !== null && x.name.includes(evet));
      return o ? { option: o.id } : null;
    } }) as unknown as Rng;
    return r.gm({ type: 'attack', actorId: 'B', targetId: 'A', option }, rng);
  };
  let sorulan: string[] = [];
  const firtina = (v: number, place?: Record<string, { col: number; row: number }>) => {
    sorulan = [];
    const r = arena('cleric', 'firtina-alani', 3, v, place ? { place } : {});
    patch(r, 'A', { hp: 100, maxHp: 100 });
    r.state = { ...r.state, turnIndex: r.state.order.indexOf('B') };
    r.events = [{ type: 'battle_started', state: r.state } as BattleEvent];
    return r;
  };
  it('Kasırga Bozgunu: vurana tepkiyle 2d8 Yıldırım ya da Ses (seçilen), tepki harcanır, turda ikinci kez yok', () => {
    for (const [ad, tur] of [['Yıldırım', 'lightning'], ['Ses', 'thunder']] as const) {
      const r = firtina(YENI);
      const evs = vur(r, club, ad);
      expect(300 - r.c('B').hp, ad).toBe(10);
      expect(JSON.stringify(hurt(evs, 'B')), ad).toContain(`"${tur}"`);
      expect(evs.some((e) => e.type === 'attack_resolved' && e.actorId === 'A'), 'silah saldırısı yok').toBe(false);
      expect(r.c('A').economy.reaction).toBe(true);
      r.fresh('B');
      vur(r, club, ad);
      expect(300 - r.c('B').hp, `${ad} ikinci vuruş`).toBe(10);
      same(r);
    }
  });
  it('Kasırga Bozgunu: ikisi de reddedilirse tepki kalır; 191\'de eski silah karşılığı', () => {
    const r = firtina(YENI);
    vur(r, club, null);
    expect(sorulan.filter((x) => x.includes('Kasırga'))).toHaveLength(2);
    expect(r.c('B').hp).toBe(300);
    expect(r.c('A').economy.reaction).toBe(false);
    expect(prims(firtina(ESKI), 'firtinanin-gazabi').map((p) => p.tur)).toEqual(['yetkinlik', 'tepki']);
    expect(prims(firtina(YENI), 'firtinanin-gazabi').map((p) => p.tur)).toEqual(['yetkinlik', 'hasar', 'hasar']);
  });

  it('Kör Eden Parıltı: Light büyüsü hazır gelir ve yapılır', () => {
    const r = arena('cleric', 'aydin-alani', 3, YENI);
    expect(r.c('A').spellNames).toContain('Light');
    r.do({ type: 'cast_spell', actorId: 'A', spellName: 'Light', targetId: 'A' });
    expect(r.c('A').effects?.some((e) => e.light)).toBe(true);
    expect(r.c('A').economy.action).toBe(true);
    same(r);
  });

  it('Alaca Barınak: sürerken turda bir dostun Frightened/Charmed durumu silinir; hakkı düşer, süresi biter', () => {
    const r = arena('cleric', 'yakamoz-alani', 3, YENI, { ally: { hp: 0, maxHp: 30 }, place: { C: { col: 3, row: 4 } } });
    patch(r, 'A', { conditions: ['Frightened'] });
    const sil = (id: string) => use(r, 'alacakaranlik-siginagi', 'serbest', { targetId: id });
    expect(r.try(sil('A')).ok, 'barınak açılmadan').toBe(false);
    const cd = r.c('A').resources.channelDivinity as number;
    r.do(use(r, 'alacakaranlik-siginagi', 'eylem'));
    expect(r.c('A').resources.channelDivinity).toBe(cd - 1);
    expect(r.c('A').economy.action).toBe(true);
    r.do(sil('A'));
    expect(r.c('A').conditions).not.toContain('Frightened');
    expect(r.try(sil('C')).ok, 'turda bir').toBe(false);
    same(r);
    until(r, 'A');
    // 0 HP'deki dost: durum silinir, can gelmez.
    patch(r, 'C', { hp: 0, life: 'dying', conditions: ['Unconscious', 'Charmed'] });
    r.do(sil('C'));
    expect(r.c('C')).toMatchObject({ hp: 0, life: 'dying', conditions: ['Unconscious'] });
    same(r);
    for (let i = 0; i < 10; i++) until(r, 'A');
    expect(r.try(sil('A')).ok, 'süre bitti').toBe(false);
  });
  it('Alaca Barınak: süren etkinin verdiği korku da silinir ve geri gelmez; 191\'de düğme yok', () => {
    const r = arena('cleric', 'yakamoz-alani', 3, YENI);
    r.do(use(r, 'alacakaranlik-siginagi', 'eylem'));
    const fx = { type: 'effect_added', targetId: 'A', effect: { id: 'korku', name: 'Korku', sourceId: 'B', grants: ['Frightened'], until: 99 } } as unknown as BattleEvent;
    r.events.push(fx);
    r.state = replay(r.events);
    expect(r.c('A').conditions).toContain('Frightened');
    r.do(use(r, 'alacakaranlik-siginagi', 'serbest', { targetId: 'A' }));
    until(r, 'A');
    expect(r.c('A').conditions).not.toContain('Frightened');
    same(r);
    expect(btn(arena('cleric', 'yakamoz-alani', 3, ESKI), 'alacakaranlik-siginagi', 'serbest')).toBeUndefined();
  });
});

describe('Druid', () => {
  it('Küf Beden: Blinded, Deafened, Frightened bağışıklığı; 191\'de yalnız kurtarma avantajı', () => {
    const dene = (v: number) => {
      const r = arena('druid', 'curuyus-cemberi', 14, v);
      for (const d of ['Blinded', 'Deafened', 'Frightened', 'Charmed']) {
        r.events.push({ type: 'effect_added', targetId: 'A', effect: { id: `x-${d}`, name: d, sourceId: 'B', grants: [d], until: 99 } } as unknown as BattleEvent);
        r.state = replay(r.events);
      }
      return r.c('A').conditions;
    };
    expect(dene(YENI)).toEqual(['Charmed']);
    expect(dene(ESKI)).toEqual(['Blinded', 'Deafened', 'Frightened', 'Charmed']);
  });
});

describe('Fighter', () => {
  const sahin = (level: number, v: number, ok: number) => {
    load('sahin-gozlu');
    const hero = kitHero({ cls: 'fighter', sub: 'sahin-gozlu', level });
    const s = startBattle('t', 't', [{ ...hero, resources: { ...hero.resources, [okId(hero)]: ok } }, mk('B', { side: 'enemies' })], () => 0.5, { map: { id: 'col' }, kuralSurumu: v }).state;
    const combatants = { ...s.combatants, A: { ...(s.combatants.A as Combatant), pos: { col: 3, row: 3 } }, B: { ...(s.combatants.B as Combatant), pos: { col: 6, row: 3 } } };
    const r = execute({ ...s, combatants, status: 'setup' }, { type: 'start_battle' }, GM, () => 0.5);
    if (!r.ok) throw new Error(r.error);
    return r.state.combatants.A?.resources[okId(hero)];
  };
  const okId = (c: Combatant) => Object.keys(c.resources).find((k) => k.includes('buyu-oku')) as string;
  it('Dolu Sadak (15): savaş başında ok kalmadıysa 1; okun varsa artmaz; 191\'de hiç', () => {
    expect(sahin(15, YENI, 0)).toBe(1);
    expect(sahin(15, YENI, 1)).toBe(1);
    expect(sahin(15, YENI, 2)).toBe(2);
    expect(sahin(14, YENI, 0)).toBe(0);
    expect(sahin(15, ESKI, 0)).toBe(0);
  });

  const patlama = (level: number, v: number) => {
    const r = arena('fighter', 'sahin-gozlu', level, v);
    const id = okId(r.c('A'));
    const n = r.c('A').resources[id] as number;
    const evs = r.do(use(r, 'buyulu-oklar', 'eylem', { targetId: 'B', to: { col: 4, row: 3 } }), low);
    expect(r.c('A').resources[id]).toBe(n - 1);
    same(r);
    return { r, zar: (evs.find((e) => e.type === 'save_resolved' && e.targetId === 'B') as { damageRolls?: number[] } | undefined)?.damageRolls?.length };
  };
  it('Zirve Efsun (18): Patlama 4d6; 17\'de ve 191\'de 2d6', () => {
    expect(patlama(18, YENI).zar).toBe(4);
    expect(patlama(17, YENI).zar).toBe(2);
    expect(patlama(18, ESKI).zar).toBe(2);
  });
  it('Zirve Efsun: menzilli silah zarları artık ikiye katlanmaz (191\'de katlanır)', () => {
    const ok = (v: number) => {
      const r = arena('fighter', 'sahin-gozlu', 18, v, { place: { B: { col: 8, row: 3 } } });
      patch(r, 'A', { weaponOptions: [{ ...bow, damage: '1d8' }] });
      r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: { ...bow, damage: '1d8' } });
      return 300 - r.c('B').hp;
    };
    expect(ok(ESKI)).toBeGreaterThan(ok(YENI));
    expect(ok(YENI)).toBe(5);
  });
});
