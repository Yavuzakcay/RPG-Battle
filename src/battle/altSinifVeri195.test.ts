/**
 * Görev ALT-SINIF-VERI-1 (kural sürümü 195; DECISIONS.md ALT-SINIF-VERI-1): kartında yazdığı hâlde savaşta olmayan alt sınıf
 * etkileri. Her satır gerçek motorla: etki oluyor, hakkı düşüyor, süresi bitiyor; 194 eski davranış; replay aynı.
 * PR 1: Barbarian, Bard, Cleric, Druid, Fighter (paketler depodaki `icerik/` dosyalarından).
 */
import { afterEach, describe, expect, it } from 'vitest';
import barbarian from '../../icerik/ek-barbarian.json';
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
import { distance } from '../rules/hex';
import type { Rng } from '../rules/dice';
import type { AttackOption, BattleEvent, Combatant } from './types';

const PACKS = [barbarian, bard, cleric, druid, fighter];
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
  it('güncel kural sürümü en az 195', () => expect(kural.surum).toBeGreaterThanOrEqual(YENI));
  it('`s195` 195+ üstüne yazar, `kapali` düşürür, 194 ve altında atılır; `s156` ile birlikte sırayla', () => {
    const p = { tur: 'hasar', zar: '1d6', s156: { zar: '2d6' }, s195: { zar: '3d6' } } as unknown as Ilkel;
    expect(ilkel156(p, 155)).toEqual({ tur: 'hasar', zar: '1d6' });
    expect(ilkel156(p, ESKI)).toEqual({ tur: 'hasar', zar: '2d6' });
    expect(ilkel156(p, YENI)).toEqual({ tur: 'hasar', zar: '3d6' });
    const k = { tur: 'hasar', zar: '1d6', s195: { kapali: true } } as unknown as Ilkel;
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
  it('Gölge İrfanı: başarılı kurtarmada ne Charmed ne hasar; 194\'de hasar yok', () => {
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
  it('Kasırga Bozgunu: ikisi de reddedilirse tepki kalır; 194\'de eski silah karşılığı', () => {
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
  it('Alaca Barınak: süren etkinin verdiği korku da silinir ve geri gelmez; 194\'de düğme yok', () => {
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
  it('Küf Beden: Blinded, Deafened, Frightened bağışıklığı; 194\'de yalnız kurtarma avantajı', () => {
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
  it('Dolu Sadak (15): savaş başında ok kalmadıysa 1; okun varsa artmaz; 194\'de hiç', () => {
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
  it('Zirve Efsun (18): Patlama 4d6; 17\'de ve 194\'de 2d6', () => {
    expect(patlama(18, YENI).zar).toBe(4);
    expect(patlama(17, YENI).zar).toBe(2);
    expect(patlama(18, ESKI).zar).toBe(2);
  });
  it('Zirve Efsun: menzilli silah zarları artık ikiye katlanmaz (194\'de katlanır)', () => {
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

/** Onaylı değerler (kullanıcı, ALT-SINIF-VERI-1 PR 1 ikinci tur). */
const res = (r: Run, id: string, who = 'A') => { const k = Object.keys(r.c(who).resources).find((x) => x === id || x.endsWith(`-${id}`)) as string; return r.c(who).resources[k] as number; };
const kilic = (p: Partial<AttackOption> = {}): AttackOption => ({ label: 'Kılıç', attackBonus: 40, damage: '10', damageType: 'slashing', ranged: false, spell: false, tag: 'kilic', ...p }) as AttackOption;
const saldir = (r: Run, option: AttackOption, targetId = 'B', rng: Rng = mid) => {
  r.fresh();
  r.events = [{ type: 'battle_started', state: r.state } as BattleEvent];
  const evs = r.do({ type: 'attack', actorId: 'A', targetId, option }, rng);
  same(r);
  return evs;
};
const tepkili = (evet: string | null, zar = 0.5, sorulan: string[] = []): Rng => Object.assign(() => zar, { react: (q: { options: { id: string; name: string }[] }) => {
  sorulan.push(...q.options.map((x) => x.name));
  const o = q.options.find((x) => evet !== null && x.name.includes(evet));
  return o ? { option: o.id } : null;
} }) as unknown as Rng;
const sira = (r: Run, id: string) => { r.state = { ...r.state, turnIndex: r.state.order.indexOf(id) }; r.events = [{ type: 'battle_started', state: r.state } as BattleEvent]; };
/** B'nin verilen altıgene uzaklığı (itme yönü altıgen eşitliğinde iki yana da olabilir). */
const uzak = (r: Run, col = 3, row = 3) => distance({ col, row }, r.c('B').pos as { col: number; row: number });
const kayip = (r: Run, id = 'B') => 300 - r.c(id).hp;

describe('Barbarian (onaylı değerler)', () => {
  /** Öfkeye girer; vertigo zarı `d8` gelir (öfkenin ilk zarı). */
  const ofke = (d8: number, sonra = 0.01, v = YENI) => {
    const r = arena('barbarian', 'kaos-yolu', 3, v, { place: { C: { col: 3, row: 4 } } });
    let n = 0;
    const evs = r.do({ type: 'rage', actorId: 'A' }, () => (n++ === 0 ? (d8 - 0.5) / 8 : sonra));
    return { r, evs };
  };
  it('Vertigo 1–2: 10 ft patlama yalnız düşmana, 1d8 Force, DEX yarı', () => {
    const { r, evs } = ofke(1);
    expect(kayip(r)).toBe(1);
    expect(JSON.stringify(hurt(evs, 'B'))).toContain('force');
    expect(r.c('C').hp).toBe(20);
    same(r);
    expect(kayip(ofke(2, 0.99).r)).toBe(4);
  });
  it('Vertigo 5–6: ışık, CON başarısızsa 1 tur Blinded; başarılıysa yok', () => {
    const { r } = ofke(5);
    expect(r.c('B').conditions).toContain('Blinded');
    expect(kayip(r)).toBe(0);
    same(r);
    for (let i = 0; i < 2; i++) until(r, 'A');
    expect(r.c('B').conditions).not.toContain('Blinded');
    expect(ofke(6, 0.99).r.c('B').conditions).not.toContain('Blinded');
  });
  it('Vertigo 7–8: öfke sürdükçe +1 AC; 3–4: ışınlanma düğmesi 30 ft; 194\'de ikisi de yok', () => {
    const { r } = ofke(7);
    const ac = (x: Run) => (x.c('A').effects ?? []).reduce((n, e) => n + (e.ac ?? 0), 0);
    expect(ac(r)).toBe(1);
    same(r);
    const t = ofke(3).r;
    const k = (t.c('A').features ?? []).map((f) => f.key).filter((x) => x.startsWith('pk12:vertigo') && x.endsWith(':hemen'));
    expect(k).toHaveLength(1);
    t.do({ type: 'use_feature', actorId: 'A', feature: k[0] as string, to: { col: 9, row: 3 } } as Parameters<Run['do']>[0]);
    expect(t.c('A').pos).toEqual({ col: 9, row: 3 });
    expect(t.try({ type: 'use_feature', actorId: 'A', feature: k[0] as string, to: { col: 7, row: 3 } } as Parameters<Run['do']>[0]).ok, 'bedava yalnız bir kez').toBe(false);
    t.fresh();
    const b = (t.c('A').features ?? []).map((f) => f.key).find((x) => x.startsWith('pk12:vertigo') && x.endsWith(':isinlan')) as string;
    expect(t.try({ type: 'use_feature', actorId: 'A', feature: b, to: { col: 2, row: 3 } } as Parameters<Run['do']>[0]).ok, '35 ft').toBe(false);
    t.do({ type: 'use_feature', actorId: 'A', feature: b, to: { col: 5, row: 3 } } as Parameters<Run['do']>[0]);
    expect([t.c('A').pos, t.c('A').economy.bonus]).toEqual([{ col: 5, row: 3 }, true]);
    expect(ac(ofke(7, 0.01, ESKI).r)).toBe(0);
    expect(prims(ofke(7, 0.01, ESKI).r, 'vertigo').map((p) => p.tur)).toEqual(['hasar']);
  });

  const yaratik = (v: number, hp: number) => {
    const r = arena('barbarian', 'ilkelligin-yolu', 3, v);
    patch(r, 'A', { hp, maxHp: 100 });
    r.do({ type: 'rage', actorId: 'A' });
    return r;
  };
  it('Eksik Vicdan, Isırık: öfkede ve canın yarısının altında 1d8 can, turda bir; yarının üstünde ve 194\'de yok', () => {
    const r = yaratik(YENI, 20);
    saldir(r, kilic());
    expect(r.c('A').hp).toBe(25);
    saldir(r, kilic());
    expect(r.c('A').hp).toBe(25);
    const dolu = yaratik(YENI, 60); saldir(dolu, kilic()); expect(dolu.c('A').hp).toBe(60);
    const eski = yaratik(ESKI, 20); saldir(eski, kilic()); expect(eski.c('A').hp).toBe(20);
  });
  it('Eksik Vicdan, Pençe: öfkede bonus eylemle 1d6 Slashing vuruş; öfkesiz yok', () => {
    const r = yaratik(YENI, 100);
    r.fresh();
    const evs = r.do(use(r, 'eksik-vicdan', 'bonus', { targetId: 'B' }), () => 0.7);
    expect(evs.some((e) => e.type === 'attack_resolved' && e.actorId === 'A' && e.targetId === 'B')).toBe(true);
    expect(kayip(r)).toBeGreaterThan(0);
    expect(r.c('A').economy.bonus).toBe(true);
    expect(r.c('A').economy.action).toBe(false);
    const sakin = arena('barbarian', 'ilkelligin-yolu', 3, YENI);
    expect(sakin.try(use(sakin, 'eksik-vicdan', 'bonus', { targetId: 'B' })).ok).toBe(false);
  });
  it('Eksik Vicdan, Kuyruk: tepkiyle o vuruşa +4 AC (isabet ıskaya döner), tepki harcanır', () => {
    const dene = (v: number) => {
      const r = arena('barbarian', 'ilkelligin-yolu', 3, v);
      patch(r, 'A', { hp: 100, maxHp: 100, ac: 15 });
      sira(r, 'B');
      const sorulan: string[] = [];
      r.gm({ type: 'attack', actorId: 'B', targetId: 'A', option: { ...club, attackBonus: 6 } }, tepkili('Kuyruk', 0.5, sorulan));
      return { r, sorulan };
    };
    const { r } = dene(YENI);
    expect(r.c('A').hp).toBe(100);
    expect(r.c('A').economy.reaction).toBe(true);
    same(r);
    expect(dene(ESKI).r.c('A').hp).toBe(90);
  });
});

describe('Bard (onaylı değerler)', () => {
  it('Filiz Ezgisi: 5 ft patlama yalnız düşmana 1d6 + CHA Force, CON yarı; 1 ilham, eylem', () => {
    const dene = (rng: Rng) => {
      const r = arena('bard', 'varolus-koleji', 3, YENI, { place: { B: { col: 6, row: 3 }, C: { col: 6, row: 4 } } });
      const n = res(r, 'bardicInspiration');
      r.do(use(r, 'potansiyel-ezgi-tezahur', 'eylem', { to: { col: 6, row: 3 } }), rng);
      expect(res(r, 'bardicInspiration')).toBe(n - 1);
      expect(r.c('A').economy.action).toBe(true);
      expect(r.c('C').hp).toBe(20);
      same(r);
      return kayip(r);
    };
    expect(dene(low)).toBe(1 + 2);
    expect(dene(high)).toBe(4);
    expect(btn(arena('bard', 'varolus-koleji', 3, ESKI), 'potansiyel-ezgi-tezahur', 'eylem')).toBeUndefined();
  });
  it('Melodi Muhafızı: vuruşu 5 ft iter ve hızı 10 ft düşürür (sonraki tur başına dek); 194\'de yok', () => {
    const dene = (v: number) => {
      const r = arena('bard', 'varolus-koleji', 6, v, { place: { B: { col: 7, row: 3 } } });
      r.do(use(r, 'melodi-muhafizi', 'bonus'));
      const p = Object.values(r.state.combatants).find((c) => c.summon) as Combatant;
      patch(r, p.id, { pos: { col: 6, row: 3 } });
      until(r, p.id);
      r.events = [{ type: 'battle_started', state: r.state } as BattleEvent];
      r.do({ type: 'monster_attack', actorId: p.id, targetId: 'B', attackIndex: 0 }, high);
      same(r);
      const hiz = () => (r.c('B').effects ?? []).reduce((n, e) => n + (e.speedFt ?? 0), 0);
      const once = hiz();
      until(r, p.id);
      return { uzak: uzak(r, 6, 3), once, sonra: hiz() };
    };
    expect(dene(YENI)).toEqual({ uzak: 2, once: -10, sonra: 0 });
    expect(dene(ESKI)).toEqual({ uzak: 1, once: 0, sonra: 0 });
  });

  const akro = (v = YENI) => arena('bard', 'akrobat-koleji', 3, v);
  it('Kılıç Raksı: isabette hız +10 ft (turda bir)', () => {
    const r = akro();
    saldir(r, kilic()); saldir(r, kilic());
    expect((r.c('A').effects ?? []).filter((e) => e.speedFt === 10)).toHaveLength(1);
  });
  it('Kılıç Raksı, Savunma: +2 AC sonraki turunun başına dek, 1 ilham, eylemsiz', () => {
    const r = akro(); const n = res(r, 'bardicInspiration');
    const ac = () => (r.c('A').effects ?? []).reduce((x, e) => x + (e.ac ?? 0), 0);
    r.do(use(r, 'kilic-gosterisi', 'serbest'));
    expect([ac(), res(r, 'bardicInspiration'), r.c('A').economy.action, r.c('A').economy.bonus]).toEqual([2, n - 1, false, false]);
    expect(r.try(use(r, 'kilic-gosterisi', 'serbest')).ok, 'turda bir').toBe(false);
    until(r, 'B'); expect(ac()).toBe(2);
    until(r, 'A'); expect(ac()).toBe(0);
    same(r);
  });
  it('Kılıç Raksı, İtme: bonus eylem ve 1 ilham; bu turki ilk isabet 5 ft iter, sonraki tur itmez', () => {
    const r = akro(); const n = res(r, 'bardicInspiration');
    r.do(use(r, 'kilic-gosterisi', 'bonus'));
    expect([res(r, 'bardicInspiration'), r.c('A').economy.bonus]).toEqual([n - 1, true]);
    r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: kilic() });
    expect(uzak(r)).toBe(2);
    same(r);
    const s = akro();
    s.do(use(s, 'kilic-gosterisi', 'bonus')); until(s, 'A');
    s.do({ type: 'attack', actorId: 'A', targetId: 'B', option: kilic() });
    expect(uzak(s), 'süre bitti').toBe(1);
  });
  it('Kılıç Raksı, Çift Kesik: bir saldırının yerine tek vuruş, +1d8, 1 ilham; sonraki vuruşta yok', () => {
    const r = akro(); const n = res(r, 'bardicInspiration');
    patch(r, 'A', { weaponOptions: [kilic()] });
    const evs = r.do(use(r, 'kilic-gosterisi', 'eylem', { targetId: 'B' }));
    expect(evs.filter((e) => e.type === 'attack_resolved' && e.actorId === 'A')).toHaveLength(1);
    expect([kayip(r), res(r, 'bardicInspiration'), r.c('A').economy.action]).toEqual([15, n - 1, true]);
    same(r);
    saldir(r, kilic());
    expect(kayip(r)).toBe(25);
    // Yetişemediği hedefte ilham harcanmaz.
    patch(r, 'B', { pos: { col: 8, row: 3 } });
    until(r, 'A');
    expect(r.try(use(r, 'kilic-gosterisi', 'eylem', { targetId: 'B' })).ok).toBe(false);
    expect((r.c('A').features ?? []).filter((f) => f.key.includes('/kilic-gosterisi'))).toHaveLength(3);
    expect((akro(ESKI).c('A').features ?? []).filter((f) => f.key.includes('/kilic-gosterisi'))).toHaveLength(1);
  });
});

describe('Druid (onaylı değerler)', () => {
  it('Çağrılan yaratık: geçici can seviye kadar, AC +1, isabette 1d4; 194\'de yok', () => {
    const dene = (v: number) => {
      const r = arena('druid', 'cagri-cemberi', 10, v);
      patch(r, 'A', { spellNames: [...(r.c('A').spellNames ?? []), 'Summon Dragon'] });
      r.do({ type: 'cast_spell', actorId: 'A', spellName: 'Summon Dragon', slotLevel: 5, to: { col: 3, row: 5 } } as unknown as Parameters<Run['do']>[0]);
      const p = Object.values(r.state.combatants).find((c) => c.summon) as Combatant;
      same(r);
      return { temp: p.tempHp ?? 0, ac: (p.effects ?? []).reduce((n, e) => n + (e.ac ?? 0), 0), zar: (p.effects ?? []).find((e) => e.hitDie)?.hitDie };
    };
    expect(dene(YENI)).toEqual({ temp: 10, ac: 1, zar: '1d4' });
    expect(dene(ESKI)).toEqual({ temp: 0, ac: 0, zar: undefined });
  });
  it('Küllerden Doğuş: 0 HP\'de 10 ft\'te 4d10 Fire (DEX yarı), can yarıya; hak bir kez', () => {
    const dene = (v: number, rng: Rng) => {
      const r = arena('druid', 'anka-cemberi', 14, v, { place: { C: { col: 3, row: 4 } } });
      // Koruma etkisi ilk komutun sonunda kurulur (oyunda `start_battle`).
      until(r, 'B');
      patch(r, 'A', { hp: 5, maxHp: 80 });
      r.gm({ type: 'attack', actorId: 'B', targetId: 'A', option: club }, rng);
      same(r);
      return r;
    };
    const r = dene(YENI, () => 0.05);
    expect(r.c('A').hp).toBe(40);
    expect(kayip(r)).toBe(4);
    expect(res(r, 'kul')).toBe(0);
    expect(kayip(dene(YENI, high))).toBe(20);
    expect(kayip(dene(ESKI, () => 0.05))).toBe(0);
  });
  it('Küf Tacı: biçim sürerken yanında tura başlayan düşman CON\'da kalırsa 1d6 Necrotic; geçerse hasar yok; dost ve biçimsizken yok', () => {
    const dene = (v: number, rng: Rng, bicim = true) => {
      const r = arena('druid', 'curuyus-cemberi', 3, v, { place: { C: { col: 3, row: 4 } } });
      if (bicim) r.do(use(r, 'spor-halesi', 'bonus'));
      until(r, 'B', rng); until(r, 'C', rng);
      expect(r.c('C').hp).toBe(20);
      same(r);
      return kayip(r);
    };
    expect(dene(YENI, low)).toBe(1);
    expect(dene(YENI, high)).toBe(0);
    expect(dene(YENI, low, false)).toBe(0);
    expect(dene(ESKI, low)).toBe(0);
  });
});

describe('Fighter (onaylı değerler)', () => {
  it('Efsun Okları, Sarmaşık: 1 ok; bu turki ilk menzilli isabette STR ya da 1 tur Restrained', () => {
    const dene = (rng: Rng) => {
      const r = arena('fighter', 'sahin-gozlu', 3, YENI, { place: { B: { col: 8, row: 3 } } });
      const n = res(r, 'buyu-oku');
      r.do(use(r, 'buyulu-oklar', 'serbest'));
      expect(res(r, 'buyu-oku')).toBe(n - 1);
      r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: bow }, rng);
      same(r);
      return r;
    };
    const r = dene(() => 0.3);
    expect(r.c('B').conditions).toContain('Restrained');
    for (let i = 0; i < 2; i++) until(r, 'A');
    expect(r.c('B').conditions).not.toContain('Restrained');
    const yok = arena('fighter', 'sahin-gozlu', 3, YENI, { place: { B: { col: 8, row: 3 } } });
    yok.do({ type: 'attack', actorId: 'A', targetId: 'B', option: bow }, () => 0.3);
    expect(yok.c('B').conditions).not.toContain('Restrained');
  });
  it('Efsun Okları, Delici Çizgi: 30 ft çizgide 2d6 Force (18\'de 4d6), DEX yarı; 1 ok, bonus eylem', () => {
    const dene = (level: number, rng: Rng) => {
      const r = arena('fighter', 'sahin-gozlu', level, YENI, { place: { B: { col: 7, row: 3 }, C: { col: 3, row: 6 } } });
      const n = res(r, 'buyu-oku');
      r.do(use(r, 'buyulu-oklar', 'bonus', { to: { col: 7, row: 3 } }), rng);
      expect([res(r, 'buyu-oku'), r.c('A').economy.bonus, r.c('A').economy.action]).toEqual([n - 1, true, false]);
      same(r);
      return kayip(r);
    };
    expect(dene(3, low)).toBe(2);
    expect(dene(18, low)).toBe(4);
    expect(dene(3, high)).toBe(6);
  });

  it('Damga: işaretlenen başkasına dezavantajlı; sonraki turda bir kez +1d8, aynı vuruşta ve 194\'de yok', () => {
    const r = arena('fighter', 'capkin-kavalye', 3, YENI);
    saldir(r, kilic());
    expect(kayip(r), 'işaretleyen vuruş').toBe(10);
    until(r, 'A');
    saldir(r, kilic());
    expect(kayip(r), 'sonraki tur').toBe(25);
    saldir(r, kilic());
    expect(kayip(r), 'turda bir').toBe(35);
    const mode = (hedef: string) => {
      const x = execute({ ...r.state, turnIndex: r.state.order.indexOf('B') }, { type: 'attack', actorId: 'B', targetId: hedef, option: { ...bow } }, GM, mid);
      if (!x.ok) throw new Error(x.error);
      return JSON.stringify(x.events.find((e) => e.type === 'attack_resolved'));
    };
    expect(mode('C')).toContain('disadvantage');
    const eski = arena('fighter', 'capkin-kavalye', 3, ESKI);
    saldir(eski, kilic()); until(eski, 'A'); saldir(eski, kilic());
    expect(kayip(eski)).toBe(20);
  });

  it('Ruhsal Kudret: tepkiyle zar kadar az hasar (1 psi)', () => {
    const r = arena('fighter', 'hissi-kablel', 5, YENI);
    patch(r, 'A', { hp: 100, maxHp: 100 });
    sira(r, 'B');
    const n = res(r, 'psi');
    r.gm({ type: 'attack', actorId: 'B', targetId: 'A', option: club }, tepkili('Ruhsal Kudret'));
    expect([r.c('A').hp, res(r, 'psi'), r.c('A').economy.reaction]).toEqual([95, n - 1, true]);
    same(r);
  });
  it('Ruhsal Kudret: itme 1 psi; bu turki ilk isabet 10 ft iter, STR geçerse itmez', () => {
    const dene = (rng: Rng) => {
      const r = arena('fighter', 'hissi-kablel', 3, YENI);
      const n = res(r, 'psi');
      r.do(use(r, 'psiyonik-guc', 'serbest'));
      expect(res(r, 'psi')).toBe(n - 1);
      r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: kilic() }, rng);
      same(r);
      return uzak(r);
    };
    expect(dene(() => 0.3)).toBe(3);
    expect(dene(high)).toBe(1);
  });
  it('Zihin Uçuşu: Force hasarı alan STR\'de kalırsa 10 ft fırlar; psi yokken ve 194\'de fırlamaz', () => {
    const dene = (v: number, psi: boolean, rng: Rng = () => 0.3) => {
      const r = arena('fighter', 'hissi-kablel', 7, v);
      if (!psi) patch(r, 'A', { resources: Object.fromEntries(Object.entries(r.c('A').resources).map(([k, x]) => [k, k.endsWith('-psi') ? 0 : x])) as Combatant['resources'] });
      r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: kilic() }, rng);
      same(r);
      return uzak(r);
    };
    expect(dene(YENI, true)).toBe(3);
    expect(dene(YENI, true, high)).toBe(1);
    expect(dene(YENI, false)).toBe(1);
    expect(dene(ESKI, true)).toBe(1);
  });
});
