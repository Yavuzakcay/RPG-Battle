/**
 * Görev ALT-SINIF-VERI-1 PR 2 (kural sürümü 196; DECISIONS.md ALT-SINIF-VERI-1): Monk, Paladin, Ranger, Rogue. Her satır gerçek
 * motorla: etki oluyor, hakkı düşüyor, süresi bitiyor; 195 eski davranış; replay aynı. Paketler depodaki `icerik/` dosyalarından.
 */
import { afterEach, describe, expect, it } from 'vitest';
import barbarian from '../../icerik/ek-barbarian.json';
import monk from '../../icerik/ek-monk.json';
import paladin from '../../icerik/ek-paladin.json';
import ranger from '../../icerik/ek-ranger.json';
import rogue from '../../icerik/ek-rogue.json';
import { validatePack } from '../content/schema';
import { applyPackSubclasses } from '../content/paket';
import { classData } from '../data';
import { skillBonus } from '../rules/skills';
import { ALT_SINIF_VERI2_VERSION } from './altSinifVeriSurum';
import { execute } from './commands';
import { GM, mk } from './fixtures';
import { high, kitArena, low, mid } from './k54bKit';
import { profileIn } from './zones';
import { replay, speedHexes } from './reduce';
import { distance } from '../rules/hex';
import type { Rng } from '../rules/dice';
import type { AttackOption, BattleEvent, Combatant } from './types';

const PACKS = [barbarian, monk, paladin, ranger, rogue];
afterEach(() => applyPackSubclasses([]));
const load = (id: string) => {
  for (const pack of PACKS) {
    const only = { ...pack, subclasses: (pack.subclasses as { id: string }[]).filter((s) => s.id === id) };
    if (!only.subclasses.length) continue;
    const r = validatePack(only, { taken: classData.subclasses.map((s) => s.id).filter((x) => x !== id), packs: [] });
    if (!r.ok) throw new Error(JSON.stringify(r.errors));
    applyPackSubclasses(r.pack.subclasses);
  }
};
type Run = ReturnType<typeof kitArena>;
const YENI = ALT_SINIF_VERI2_VERSION;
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


const FOCUS = 'focus';
const saldiri = (evs: BattleEvent[], id = 'A') => evs.filter((e) => e.type === 'attack_resolved' && e.actorId === id) as Extract<BattleEvent, { type: 'attack_resolved' }>[];
const vurulur = (r: Run, option: AttackOption = club, rng: Rng = tepkili(null)) => { sira(r, 'B'); r.fresh('B'); r.events = [{ type: 'battle_started', state: r.state } as BattleEvent]; const e = r.gm({ type: 'attack', actorId: 'B', targetId: 'A', option }, rng); same(r); return e; };

describe('Monk', () => {
  it('Büyülü Çelik: Keşiş Zarı kadar hasar (6: d8, 11: d10, 17: d12), 1 Ki; silahlar büyülü', () => {
    const dene = (level: number, v: number) => {
      const r = arena('monk', 'keskinlik-disiplini', level, v);
      const n = res(r, FOCUS);
      r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: kilic() }, () => 0.999);
      same(r);
      expect(res(r, FOCUS)).toBe(n - 1);
      return { ek: kayip(r) - 20, buyulu: !!r.c('A').effects?.some((e) => e.pkMagic) };
    };
    // Kritik: sabit silah hasarı iki kat olmaz; zar iki kez.
    const tek = (level: number, v: number) => { const r = arena('monk', 'keskinlik-disiplini', level, v); const e = saldiri(r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: kilic() }, () => 0.9))[0]; return Math.max(...((e as { extra?: { rolls: number[] }[] }).extra ?? []).flatMap((x) => x.rolls)); };
    expect(dene(6, YENI).buyulu).toBe(true);
    expect(dene(6, ESKI).buyulu).toBe(false);
    expect([6, 11, 17].map((l) => tek(l, YENI))).toEqual([8, 10, 11]);
    expect(tek(17, ESKI)).toBe(6);
  });
  it('Bilenmiş Ağız: 1, 2, 3 Ki ile +1, +2, +3 isabet ve hasar; 10 tur sonra biter', () => {
    const r = arena('monk', 'keskinlik-disiplini', 11, YENI);
    const n = res(r, FOCUS);
    const olc = () => { const s = { ...r.state, combatants: { ...r.state.combatants, A: { ...r.c('A'), resources: Object.fromEntries(Object.entries(r.c('A').resources).map(([k, x]) => [k, k === FOCUS ? 0 : x])) } } } as Run['state'];
      const x = execute(s, { type: 'attack', actorId: 'A', targetId: 'B', option: kilic() }, { playerId: 'p1', isGm: false }, mid); if (!x.ok) throw new Error(x.error); const e = saldiri(x.events)[0] as { total: number; appliedDamage: number }; return [e.total, e.appliedDamage]; };
    const [t0, d0] = olc() as [number, number];
    expect(r.try(use(r, 'keskin-bicak', 'serbest')).ok, 'önce +1').toBe(false);
    r.do(use(r, 'keskin-bicak', 'bonus'));
    expect([olc(), res(r, FOCUS)]).toEqual([[t0 + 1, d0 + 1], n - 1]);
    r.do(use(r, 'keskin-bicak', 'serbest'));
    expect([olc(), res(r, FOCUS)]).toEqual([[t0 + 2, d0 + 2], n - 2]);
    r.do(use(r, 'keskin-bicak', 'serbest'));
    expect([olc(), res(r, FOCUS)]).toEqual([[t0 + 3, d0 + 3], n - 3]);
    same(r);
    for (let i = 0; i < 11; i++) until(r, 'A');
    expect(olc()).toEqual([t0, d0]);
    const eski = arena('monk', 'keskinlik-disiplini', 11, ESKI);
    eski.do(use(eski, 'keskin-bicak', 'bonus'));
    expect(res(eski, FOCUS)).toBe(n - 2);
  });
  it('Yüce Ejderha: Ejder Soluğu 17. seviyede 3d10', () => {
    const zar = (level: number, v: number) => {
      const r = arena('monk', 'ejderha-disiplini', level, v);
      r.do(use(r, 'ejderha-nefesi', 'eylem', { to: { col: v === ESKI ? 3 : 4, row: 3 } }), () => 0.999);
      same(r);
      return kayip(r);
    };
    // 16'da B kurtarmayı geçer (yarı: 9), 17'de DC artar, kalır (30 ve eski 18).
    expect([zar(17, YENI), zar(16, YENI), zar(17, ESKI)]).toEqual([30, 9, 18]);
  });
  it('Yakıcı Alev: 15 ft koni, 3d6 Ateş, DEX yarı, 2 Ki, bonus eylem; arkadaki ve uzaktaki etkilenmez', () => {
    const dene = (B: { col: number; row: number }, rng: Rng) => {
      const r = arena('monk', 'isik-disiplini', 6, YENI, { place: { B, C: { col: 2, row: 6 } } });
      const n = res(r, FOCUS);
      r.do(use(r, 'yakici-alev', 'bonus', { to: { col: 6, row: 3 } }), rng);
      expect([res(r, FOCUS), r.c('A').economy.bonus, r.c('A').economy.action]).toEqual([n - 2, true, false]);
      same(r);
      return kayip(r);
    };
    expect([dene({ col: 6, row: 3 }, low), dene({ col: 6, row: 3 }, high), dene({ col: 7, row: 3 }, low), dene({ col: 1, row: 3 }, low)]).toEqual([3, 9, 0, 0]);
    expect(btn(arena('monk', 'isik-disiplini', 6, ESKI), 'yakici-alev', 'eylem')).toBeDefined();
  });
  it('Işık Zırhı: yakından vurana tepkisiz 5 + WIS Radiant (her vuruşta), 30 ft ışık; uzaktan vurana yok', () => {
    const r = arena('monk', 'isik-disiplini', 17, YENI);
    patch(r, 'A', { hp: 200, maxHp: 200 });
    const e = vurulur(r);
    expect(kayip(r)).toBe(7);
    expect(JSON.stringify(hurt(e, 'B'))).toContain('radiant');
    expect(r.c('A').economy.reaction).toBe(false);
    vurulur(r);
    expect(kayip(r)).toBe(14);
    expect(r.c('A').effects?.some((x) => x.light === 6)).toBe(true);
    vurulur(r, bow);
    patch(r, 'B', { pos: { col: 9, row: 3 }, hp: 300 });
    vurulur(r, bow);
    expect(kayip(r)).toBe(0);
  });
});

describe('Paladin', () => {
  it('Sadakat Töresi Büyüleri: 9, 13 ve 17. seviye satırları hazır gelir', () => {
    const ad = ['Aid', 'Beacon of Hope', 'Dispel Magic', 'Freedom of Movement', 'Guardian of Faith', 'Commune', 'Flame Strike'];
    const say = (level: number) => ad.filter((x) => arena('paladin', 'oath-of-devotion', level, YENI).c('A').spellNames?.includes(x)).length;
    expect([8, 9, 13, 17].map(say)).toEqual([1, 3, 5, 7]);
    const r = arena('paladin', 'oath-of-devotion', 17, YENI);
    r.do({ type: 'cast_spell', actorId: 'A', spellName: 'Flame Strike', slotLevel: 5, targetId: 'B' }, low);
    expect(kayip(r)).toBeGreaterThan(0);
  });
  it('Yüce Muhafız: 30 ft içindeki dostlar WIS kurtarmalarında avantajlı; 195\'te yok', () => {
    const dene = (v: number) => {
      load('biat-yemini');
      const r = kitArena({ cls: 'paladin', sub: 'biat-yemini', level: 20, kuralSurumu: v, place: { C: { col: 5, row: 5 } } });
      const s = execute({ ...r.state, status: 'setup' }, { type: 'start_battle' }, GM, mid);
      if (!s.ok) throw new Error(s.error);
      return ['A', 'C', 'B'].map((id) => s.state.combatants[id]?.effects?.some((e) => e.saveAdv?.length === 1 && e.saveAdv[0] === 'wis') ?? false);
    };
    expect(dene(YENI)).toEqual([true, true, false]);
    expect(dene(ESKI)).toEqual([false, false, false]);
  });
  it('Boyut Muhafızı: Celestial, Elemental, Fey, Fiend, Aberration hedefe avantajlı; Humanoid\'e değil', () => {
    const mode = (tur: string, v: number) => {
      const r = arena('paladin', 'muhafiz-yemini', 20, v);
      patch(r, 'B', { creatureType: tur as Combatant['creatureType'] });
      const e = saldir(r, kilic());
      return saldiri(e)[0]?.mode;
    };
    for (const t of ['aberration', 'celestial', 'elemental', 'fey', 'fiend']) expect(mode(t, YENI), t).toBe('advantage');
    expect([mode('humanoid', YENI), mode('fiend', ESKI)]).toEqual(['normal', 'normal']);
  });
  it('Dehşet Vuruşu: 1 Channel Divinity ile tek saldırıya +10', () => {
    const r = arena('paladin', 'fetih-yemini', 5, YENI);
    const n = res(r, 'channelDivinity');
    const top = () => saldiri(r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: kilic({ attackBonus: 5 }) }))[0]?.total;
    r.do(use(r, 'dehset-vurusu', 'serbest'));
    expect([res(r, 'channelDivinity'), r.c('A').economy.action]).toEqual([n - 1, false]);
    const a = top() as number, b = top() as number;
    expect(a - b).toBe(10);
    same(r);
    const s = arena('paladin', 'fetih-yemini', 5, YENI);
    const acik = () => !!s.c('A').effects?.some((e) => e.id.includes('dehset'));
    s.do(use(s, 'dehset-vurusu', 'serbest')); until(s, 'A');
    expect(acik(), 'saldırı yapılmadıysa sonraki turunda da durur').toBe(true);
    until(s, 'A');
    expect(acik(), 'ondan sonra biter').toBe(false);
    expect(btn(arena('paladin', 'fetih-yemini', 5, ESKI), 'dehset-vurusu', 'serbest')).toBeUndefined();
  });
  it('Yenilmez Azap: yakından vuran her düşmana CHA kadar Psychic, tepkisiz', () => {
    const r = arena('paladin', 'fetih-yemini', 15, YENI, { scores: { cha: 18 } });
    patch(r, 'A', { hp: 200, maxHp: 200 });
    const cha = r.c('A').modifiers.cha;
    const e = vurulur(r); vurulur(r);
    expect(kayip(r)).toBe(2 * cha);
    expect(JSON.stringify(hurt(e, 'B'))).toContain('psychic');
    expect(r.c('A').economy.reaction).toBe(false);
  });
  it('Demir Hükümdar: 10 tur bütün hasara direnç (Psychic dahil), 19\'da kritik, turda bir ek saldırı', () => {
    const r = arena('paladin', 'fetih-yemini', 20, YENI);
    patch(r, 'A', { weaponOptions: [kilic()] });
    r.do(use(r, 'demir-hukumdar', 'bonus'));
    expect(profileIn(r.state, r.c('A')).resistances).toContain('psychic');
    const vur = (rng: Rng = mid) => r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: kilic() }, rng);
    expect(saldiri(vur()).length, 'ilk isabet + ek saldırı').toBe(2);
    const ikinci = saldiri(vur(() => 0.92));
    expect(ikinci).toHaveLength(1);
    expect(ikinci[0]?.critical).toBe(true);
    same(r);
    for (let i = 0; i < 11; i++) until(r, 'A');
    expect(saldiri(vur(() => 0.92)).map((e) => e.critical)).toEqual([false]);
    const eski = arena('paladin', 'fetih-yemini', 20, ESKI);
    patch(eski, 'A', { weaponOptions: [kilic()] });
    eski.do(use(eski, 'demir-hukumdar', 'bonus'));
    expect(saldiri(eski.do({ type: 'attack', actorId: 'A', targetId: 'B', option: kilic() }))).toHaveLength(1);
  });
  it('Sulh Habercisi: İkna +10', () => {
    const b = (v: number) => skillBonus(arena('paladin', 'kefaret-yemini', 3, v).c('A'), 'persuasion');
    expect(b(YENI) - b(ESKI)).toBe(10);
  });
});

describe('Ranger ve Rogue', () => {
  it('Büyülü Sürü: isabetten sonra turda bir 10 ft kayma (eylemsiz); isabetsiz ve 195\'te yok', () => {
    const r = arena('ranger', 'kovanci', 3, YENI);
    const kay = (to: { col: number; row: number }) => use(r, 'buyulu-suru', 'serbest', { to });
    expect(r.try(kay({ col: 1, row: 3 })).ok, 'vurmadan').toBe(false);
    r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: kilic() });
    expect(r.try(kay({ col: 0, row: 3 })).ok, '15 ft').toBe(false);
    r.do(kay({ col: 1, row: 3 }));
    expect([r.c('A').pos, r.c('A').economy.bonus]).toEqual([{ col: 1, row: 3 }, false]);
    expect(r.try(kay({ col: 2, row: 3 })).ok, 'turda bir').toBe(false);
    same(r);
    until(r, 'A');
    expect(r.try(kay({ col: 2, row: 3 })).ok, 'yeni tur, isabetsiz').toBe(false);
    expect(btn(arena('ranger', 'kovanci', 3, ESKI), 'buyulu-suru', 'serbest')).toBeUndefined();
  });
  it('Yadigar Nefesi: 30 ft koni 8d6, DEX yarı; günde bir; arkadaki etkilenmez', () => {
    const dene = (B: { col: number; row: number }, rng: Rng) => {
      const r = arena('ranger', 'ejder-muhafizi', 11, YENI, { place: { B, C: { col: 3, row: 8 } } });
      r.do(use(r, 'ejderha-nefesi', 'eylem', { to: { col: 8, row: 3 } }), rng);
      expect(res(r, 'nefes')).toBe(0);
      same(r);
      return kayip(r);
    };
    expect([dene({ col: 8, row: 3 }, low), dene({ col: 8, row: 3 }, high), dene({ col: 1, row: 3 }, low), dene({ col: 11, row: 3 }, low)]).toEqual([8, 24, 0, 0]);
  });
  it('Gizli Akıncı: ilk turda vurduğun hedefe dostlar avantajlı; ikinci turda işaret yok', () => {
    const r = arena('rogue', 'kasif', 13, YENI, { place: { C: { col: 5, row: 3 } } });
    patch(r, 'C', { weaponOptions: [kilic()] });
    r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: kilic() });
    same(r);
    const s = execute({ ...r.state, turnIndex: r.state.order.indexOf('C') }, { type: 'attack', actorId: 'C', targetId: 'B', option: kilic() }, { playerId: 'p1', isGm: true }, mid);
    if (!s.ok) throw new Error(s.error);
    expect(saldiri(s.events, 'C')[0]?.mode).toBe('advantage');
    until(r, 'A');
    expect(r.c('B').effects?.some((e) => e.attackedAdv), 'süre bitti').toBeFalsy();
    r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: kilic() });
    expect(r.c('B').effects?.some((e) => e.attackedAdv), '2. tur').toBeFalsy();
  });
});

/** Onaylı değerler (kullanıcı, PR 2 ikinci tur). */
describe('Monk (onaylı değerler)', () => {
  const ek = (evs: BattleEvent[]) => saldiri(evs).flatMap((e) => ((e as { extra?: { label: string; raw: number }[] }).extra ?? []).map((x) => x.raw));
  it('Kalkan Beden: turda bir vuruşa Keşiş Zarı (11: d10, 17: d12)', () => {
    const r = arena('monk', 'astral-disiplini', 11, YENI);
    const vur = () => ek(r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: kilic() }, () => 0.94));
    expect(vur()).toEqual([10]);
    expect(vur(), 'turda bir').toEqual([]);
    same(r);
    until(r, 'A');
    expect(vur()).toEqual([10]);
    const u = arena('monk', 'astral-disiplini', 17, YENI);
    expect(ek(u.do({ type: 'attack', actorId: 'A', targetId: 'B', option: kilic() }, () => 0.94))).toEqual([12]);
    expect(ek(saldir(arena('monk', 'astral-disiplini', 11, ESKI), kilic()))).toEqual([]);
  });
  it('Doğa Gücü Hamleleri: Ateş Kırbacı 1 Ki, Su Kamçısı 2 Ki (3d10, 25 ft çekme, başarıda yarı ve çekme yok), Hava İtişi 1 Ki (20 ft)', () => {
    const dene = (feat: string, rng: Rng, col = 9) => {
      const r = arena('monk', 'element-disiplini', 3, YENI, { place: { B: { col, row: 3 } } });
      const n = res(r, FOCUS), d = uzak(r);
      r.do(use(r, feat, 'eylem', { targetId: 'B' }), rng);
      same(r);
      expect(r.c('A').economy.action).toBe(true);
      return [n - res(r, FOCUS), kayip(r), uzak(r) - d];
    };
    expect(dene('su-kamcisi', low)).toEqual([2, 3, -5]);
    expect(dene('su-kamcisi', high)).toEqual([2, 15, 0]);
    expect(dene('hava-itisi', low, 5)).toEqual([1, 0, 4]);
    expect(dene('hava-itisi', high, 5)).toEqual([1, 0, 0]);
    expect(dene('element-disiplinleri', low)).toEqual([1, 2, 0]);
    const uzakta = arena('monk', 'element-disiplini', 3, YENI, { place: { B: { col: 10, row: 3 } } });
    for (const f of ['su-kamcisi', 'hava-itisi']) expect(uzakta.try(use(uzakta, f, 'eylem', { targetId: 'B' })).ok, '35 ft').toBe(false);
    expect(btn(arena('monk', 'element-disiplini', 3, ESKI), 'su-kamcisi', 'eylem')).toBeUndefined();
  });
  it('Buz Konisi: 60 ft koni, 8d8, CON yarı, 4 Ki; arkadaki etkilenmez', () => {
    const dene = (B: { col: number; row: number }, rng: Rng) => {
      const r = arena('monk', 'element-disiplini', 17, YENI, { place: { B, C: { col: 1, row: 8 } } });
      patch(r, 'B', { saves: { ...r.c('B').saves, con: 0 + (rng === high ? 40 : 0) } });
      const n = res(r, FOCUS);
      r.do(use(r, 'buz-konisi', 'eylem', { to: { col: 10, row: 3 } }), rng);
      expect(n - res(r, FOCUS)).toBe(4);
      same(r);
      return kayip(r);
    };
    expect([dene({ col: 14, row: 3 }, low), dene({ col: 10, row: 3 }, high), dene({ col: 1, row: 3 }, low)]).toEqual([8, 32, 0]);
  });
  it('Usta Silahlar: +2 AC yalnız aynı turda kılıç sonra tekme isabetinden sonra, sonraki tur başına dek; bonus eylemle oka +1d4', () => {
    const r = arena('monk', 'keskinlik-disiplini', 5, YENI);
    const ac = (x: Run = r) => (x.c('A').effects ?? []).reduce((n, e) => n + (e.ac ?? 0), 0);
    const tekme = { type: 'bonus_strike', actorId: 'A', targetId: 'B' } as Parameters<Run['do']>[0];
    const yum = r.c('A').weaponOptions.find((o) => o.weaponId === 'unarmed-strike') as AttackOption;
    expect([ac(), ac(arena('monk', 'keskinlik-disiplini', 5, ESKI))]).toEqual([0, 2]);
    r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: kilic() });
    expect(ac(), 'yalnız kılıç').toBe(0);
    r.do(tekme, () => 0.9);
    expect(ac()).toBe(2);
    same(r);
    until(r, 'B');
    expect(ac(), 'düşmanın turunda sürer').toBe(2);
    until(r, 'A');
    expect(ac()).toBe(0);
    r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: { ...yum, attackBonus: 40 } });
    expect(ac(), 'yalnız tekme').toBe(0);
    const y = arena('monk', 'keskinlik-disiplini', 5, YENI, { place: { B: { col: 7, row: 3 } } });
    const ok: AttackOption = { ...bow, weaponId: 'shortbow' };
    y.do(use(y, 'kensei-silahlari', 'bonus'));
    expect(y.c('A').economy.bonus).toBe(true);
    const atis = () => { const h = y.c('B').hp; y.do({ type: 'attack', actorId: 'A', targetId: 'B', option: ok }, () => 0.94); return h - y.c('B').hp; };
    expect([atis(), atis()]).toEqual([14, 10]);
    same(y);
    y.do({ type: 'end_turn', actorId: 'A' });
    const z = arena('monk', 'keskinlik-disiplini', 5, YENI, { place: { B: { col: 7, row: 3 } } });
    z.do(use(z, 'kensei-silahlari', 'bonus')); until(z, 'A');
    z.do({ type: 'attack', actorId: 'A', targetId: 'B', option: ok }, () => 0.94);
    expect(kayip(z), 'kullanılmazsa tur sonunda biter').toBe(10);
  });
  it('Dokunuşta Şifa ve Zehir: Keşiş Zarı + WIS; CON başarısızsa hedefin sonraki turunun sonuna dek Poisoned', () => {
    const dene = (level: number, rng: Rng, feat = 'sifa-ve-zarar-eli') => {
      const r = arena('monk', 'azizlik-disiplini', level, YENI);
      const n = res(r, FOCUS);
      r.do(use(r, feat, 'eylem', { targetId: 'B' }), rng);
      expect(n - res(r, FOCUS)).toBe(1);
      same(r);
      return r;
    };
    const r = dene(3, low);
    expect([kayip(r), r.c('B').conditions.includes('Poisoned')]).toEqual([1 + r.c('A').modifiers.wis, true]);
    until(r, 'B');
    expect(r.c('B').conditions).toContain('Poisoned');
    until(r, 'A');
    expect(r.c('B').conditions).not.toContain('Poisoned');
    const h = dene(3, high);
    expect([kayip(h), h.c('B').conditions.includes('Poisoned')]).toEqual([6 + h.c('A').modifiers.wis, false]);
    expect(kayip(dene(17, high))).toBe(12 + h.c('A').modifiers.wis);
    patch(h, 'A', { hp: 5 }); h.fresh();
    h.do(use(h, 'sifa-ve-zarar-eli', 'bonus', { targetId: 'A' }), high);
    expect(h.c('A').hp).toBe(11 + h.c('A').modifiers.wis);
    // Tabip Sırrı (6): kurtarmasız.
    const t = dene(6, high, 'zarar-eli-zehir');
    expect(t.c('B').conditions).toContain('Poisoned');
    until(t, 'B'); until(t, 'A');
    expect(t.c('B').conditions).not.toContain('Poisoned');
    expect(btn(arena('monk', 'azizlik-disiplini', 5, YENI), 'zarar-eli-zehir', 'eylem')).toBeUndefined();
  });
  it('Ejder Soluğu: 20 ft koni bir saldırının yerine, 1 Ki, turda bir', () => {
    const r = arena('monk', 'ejderha-disiplini', 5, YENI);
    const n = res(r, FOCUS);
    r.do(use(r, 'ejderha-nefesi', 'eylem', { to: { col: 4, row: 3 } }), low);
    expect([kayip(r), n - res(r, FOCUS), r.c('A').economy.attacksLeft]).toEqual([3, 1, 1]);
    expect(r.try(use(r, 'ejderha-nefesi', 'eylem', { to: { col: 4, row: 3 } })).ok, 'turda bir').toBe(false);
    r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: kilic() });
    same(r);
    const uz = (col: number) => { const x = arena('monk', 'ejderha-disiplini', 5, YENI, { place: { B: { col, row: 3 } } }); x.do(use(x, 'ejderha-nefesi', 'eylem', { to: { col: 7, row: 3 } }), low); return kayip(x); };
    expect([uz(7), uz(8), uz(1)]).toEqual([3, 0, 0]);
  });
  it('Ejderha Aurası: 1 Ki, 10 ft, dostlara beş direnç ve düşmana korku 10 tur; Yüce Ejderha 30 ft', () => {
    const dir = (r: Run, id: string) => profileIn(r.state, r.c(id)).resistances;
    const kur = (level: number, feat: string, C = { col: 4, row: 4 }) => {
      const r = arena('monk', 'ejderha-disiplini', level, YENI, { place: { C } });
      const n = res(r, FOCUS);
      expect(dir(r, 'C')).not.toContain('fire');
      r.do(use(r, feat, 'bonus'), low);
      expect([n - res(r, FOCUS), r.c('A').economy.bonus]).toEqual([1, true]);
      same(r);
      return r;
    };
    const r = kur(11, 'ejderha-aurasi');
    for (const id of ['A', 'C']) expect(dir(r, id)).toEqual(expect.arrayContaining(['acid', 'cold', 'fire', 'lightning', 'poison']));
    expect(dir(r, 'B')).not.toContain('fire');
    expect(r.c('B').conditions).toContain('Frightened');
    expect(dir(kur(11, 'ejderha-aurasi', { col: 7, row: 3 }), 'C'), '20 ft').not.toContain('fire');
    expect(dir(kur(17, 'yuce-ejderha', { col: 9, row: 3 }), 'C'), '30 ft').toContain('fire');
    for (let i = 0; i < 11; i++) until(r, 'A');
    expect([dir(r, 'C').includes('fire'), r.c('B').conditions.includes('Frightened')]).toEqual([false, false]);
  });
});

describe('Paladin, Ranger, Rogue, Barbarian (onaylı değerler)', () => {
  it('Hükümdar Çağrısı: 30 ft, WIS başarısızsa hız 0 sonraki turunun sonuna dek; şifa ve tek Channel Divinity', () => {
    const dene = (rng: Rng, B = { col: 9, row: 3 }) => {
      const r = arena('paladin', 'biat-yemini', 3, YENI, { place: { B, C: { col: 4, row: 4 } } });
      patch(r, 'C', { hp: 3 });
      const n = res(r, 'channelDivinity');
      r.do(use(r, 'hukumdar-cagrisi', 'eylem'), rng);
      expect(n - res(r, 'channelDivinity')).toBe(1);
      expect(r.c('C').hp).toBeGreaterThan(3);
      expect(kayip(r)).toBe(0);
      same(r);
      return r;
    };
    const hiz = (r: Run) => speedHexes(r.c('B'), r.state);
    const r = dene(low);
    expect(hiz(r)).toBe(0);
    until(r, 'B');
    expect(hiz(r)).toBe(0);
    until(r, 'A');
    expect(hiz(r)).toBeGreaterThan(0);
    expect(hiz(dene(high))).toBeGreaterThan(0);
    expect(hiz(dene(low, { col: 10, row: 3 })), '35 ft').toBeGreaterThan(0);
  });
  it('Kısas Meleği: eylemle 30 ft Frightened 10 tur, uzun dinlenmede bir; uçuş sürer', () => {
    const r = arena('paladin', 'intikam-yemini', 20, YENI, { place: { B: { col: 9, row: 3 } } });
    r.do(use(r, 'intikam-melegi', 'eylem'), low);
    expect(r.c('B').conditions).toContain('Frightened');
    expect(r.c('A').effects?.some((e) => (e.fly ?? 0) === 60)).toBe(true);
    same(r);
    r.fresh();
    expect(r.try(use(r, 'intikam-melegi', 'eylem')).ok, 'bir kez').toBe(false);
    for (let i = 0; i < 11; i++) until(r, 'A');
    expect(r.c('B').conditions).not.toContain('Frightened');
  });
  it('Gür Sürü: kaydırma sonraki tur başına dek +2 AC (11+); 3. seviyede yok', () => {
    const ac = (x: Run) => (x.c('A').effects ?? []).reduce((n, e) => n + (e.ac ?? 0), 0);
    const kay = (level: number) => {
      const r = arena('ranger', 'kovanci', level, YENI);
      r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: kilic() });
      expect(ac(r), 'kaymadan').toBe(0);
      r.do(use(r, 'buyulu-suru', 'serbest', { to: { col: 1, row: 3 } }));
      same(r);
      return r;
    };
    const r = kay(11);
    expect(ac(r)).toBe(2);
    until(r, 'B');
    expect(ac(r)).toBe(2);
    until(r, 'A');
    expect(ac(r)).toBe(0);
    expect(ac(kay(3))).toBe(0);
  });
  it('Zihin Bıçakları: 60 ft, 1d6 + DEX Psychic, Sneak Attack çalışır; öbür silahlara eski +1d6 yok', () => {
    const at = (col: number) => arena('rogue', 'psisik-hancerler-kirpi', 5, YENI, { place: { B: { col, row: 3 }, C: { col, row: 4 } } });
    const r = at(14);
    const e = r.do(use(r, 'ruh-bicaklari', 'eylem', { targetId: 'B' }), () => 0.9);
    const s = saldiri(e)[0] as { damageType: string; extra?: { label: string }[]; critical: boolean };
    expect(s.damageType).toBe('psychic');
    expect(s.extra?.map((x) => x.label)).toEqual(['Sneak Attack']);
    expect([kayip(r), r.c('A').economy.action]).toEqual([6 + r.c('A').modifiers.dex + 18, true]);
    same(r);
    const u = at(14);
    patch(u, 'A', { pos: { col: 0, row: 3 } });
    expect(u.try(use(u, 'ruh-bicaklari', 'eylem', { targetId: 'B' })).ok, '65 ft').toBe(false);
    const yakin = at(4);
    expect(saldiri(yakin.do(use(yakin, 'ruh-bicaklari', 'eylem', { targetId: 'B' })))[0]?.mode).toBe('normal');
    const kisa = (v: number) => { const x = arena('rogue', 'psisik-hancerler-kirpi', 5, v); return ((saldiri(saldir(x, kilic()))[0] as { extra?: unknown[] }).extra ?? []).length; };
    expect([kisa(YENI), kisa(ESKI)]).toEqual([0, 1]);
  });
  it('Zihin Zarı: başarısız yetenek kontrolüne 1d6; tutarsa harcanır (yeterlilik bonusu kadar), tutmazsa kalır', () => {
    const kac = (dc: number) => {
      const r = arena('rogue', 'psisik-hancerler-kirpi', 5, YENI);
      until(r, 'A');
      patch(r, 'A', { conditions: ['Grappled'], grapple: { by: 'B', escapeDc: dc, restrained: false }, resources: { ...r.c('A').resources, heroicInspiration: 0 } });
      const n = res(r, 'zihin-zari');
      expect(n).toBe(3);
      r.do({ type: 'escape_grapple', actorId: 'A' }, () => 0.5);
      same(r);
      return [r.c('A').conditions.includes('Grappled'), n - res(r, 'zihin-zari')];
    };
    const bonus = Math.max(skillBonus(arena('rogue', 'psisik-hancerler-kirpi', 5, YENI).c('A'), 'athletics'), skillBonus(arena('rogue', 'psisik-hancerler-kirpi', 5, YENI).c('A'), 'acrobatics'));
    expect(kac(11 + bonus + 3)).toEqual([false, 1]);
    expect(kac(11 + bonus + 9)).toEqual([true, 0]);
  });
  it('İllüzyon Avcısı: eylemle 100 tur 30 ft Truesight; önce ve sonra yok', () => {
    const r = arena('rogue', 'dedektif', 13, YENI);
    const g = () => Math.max(0, ...(r.c('A').effects ?? []).map((e) => e.pkTruesight ?? 0));
    expect([g(), r.c('A').effects?.some((e) => e.seeInvisible)]).toEqual([0, false]);
    r.do(use(r, 'illuzyon-avcisi', 'eylem'));
    expect([g(), r.c('A').economy.action]).toEqual([30, true]);
    expect(r.c('A').effects?.find((e) => e.pkTruesight)?.until).toBe(r.state.round + 99);
    same(r);
  });
  it('Kaos Yolu: Kaosa Dizgin iki zardan seçtirir; Denge Arayışı hasar alınca tepkiyle yeniden atar', () => {
    const satir = (r: Run) => r.c('A').effects?.find((e) => e.pkVertigo)?.name ?? '';
    const zar = (list: number[], sec: string | null = null, react = false): Rng => { let n = 0; return Object.assign(() => ((list[Math.min(n++, list.length - 1)] as number) - 0.5) / 8, {
      react: (q: { trigger?: string; options: { id: string; name: string }[] }) => (q.trigger === 'choice' ? (sec ? { option: 'choice', choice: sec } : null) : react ? { option: (q.options.find((x) => x.name.includes('vertigo')) ?? q.options[0])?.id } : null) }) as unknown as Rng; };
    const ofke = (level: number, rng: Rng) => { const r = arena('barbarian', 'kaos-yolu', level, YENI); r.do({ type: 'rage', actorId: 'A' }, rng); return r; };
    const ac = (x: Run) => (x.c('A').effects ?? []).reduce((n, e) => n + (e.ac ?? 0), 0);
    expect(ac(ofke(10, zar([3, 7]))), 'tek zar').toBe(0);
    expect([ac(ofke(14, zar([3, 7], 'b'))), ac(ofke(14, zar([3, 7], 'a')))]).toEqual([1, 0]);
    const vur = (level: number, react: boolean) => {
      const r = ofke(level, zar([3]));
      const once = satir(r);
      sira(r, 'B'); r.fresh('B');
      let n = 0;
      const base = zar([7], null, react) as unknown as { react: unknown };
      const rng = Object.assign(() => (n++, 0.85), { react: base.react }) as unknown as Rng;
      r.gm({ type: 'attack', actorId: 'B', targetId: 'A', option: club }, rng);
      return { degisti: satir(r) !== once || ac(r) === 1, tepki: r.c('A').economy.reaction, ac: ac(r) };
    };
    expect(vur(10, true)).toEqual({ degisti: true, tepki: true, ac: 1 });
    expect(vur(10, false)).toMatchObject({ tepki: false, ac: 0 });
    expect(vur(9, true)).toMatchObject({ tepki: false, ac: 0 });
  });
});
