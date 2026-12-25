/**
 * Görev KUCUK-MOTOR 2 (kural sürümü 199; DECISIONS.md KUCUK-MOTOR 2): her satır gerçek motorla: etki oluyor, hakkı düşüyor, süresi bitiyor;
 * 198 eski davranış; replay aynı. Paketler depodaki `icerik/` dosyalarından.
 */
import { afterEach, describe, expect, it } from 'vitest';
import fighter from '../../icerik/ek-fighter.json';
import monk from '../../icerik/ek-monk.json';
import paladin from '../../icerik/ek-paladin.json';
import ranger from '../../icerik/ek-ranger.json';
import rogue from '../../icerik/ek-rogue.json';
import warlock from '../../icerik/ek-warlock.json';
import wizard from '../../icerik/ek-wizard.json';
import { validatePack } from '../content/schema';
import { applyPackSubclasses } from '../content/paket';
import { classData } from '../data';
import { KUCUK_MOTOR2_VERSION } from './altSinifVeriSurum';
import { GM, mk } from './fixtures';
import { high, kitArena, kitHero, low, mid } from './k54bKit';
import { chooseCommand } from './ai';
import { execute } from './commands';
import { replay, speedHexes } from './reduce';
import { skillBonus } from '../rules/skills';
import { deriveStats, type CharacterSheet } from '../rules/stats';
import { blankCharacter } from '../rules/builder';
import type { Rng } from '../rules/dice';
import type { AttackOption, BattleEvent, Combatant } from './types';

const PACKS = [fighter, monk, paladin, ranger, rogue, warlock, wizard];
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
const YENI = KUCUK_MOTOR2_VERSION;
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
const btn = (r: Run, feat: string, tetik = '') => (r.c('A').features ?? []).map((f) => f.key).find((k) => k.includes(`/${feat}`) && k.endsWith(tetik)) as string;
const use = (r: Run, feat: string, tetik: string, rest: Record<string, unknown> = {}) =>
  ({ type: 'use_feature', actorId: 'A', feature: btn(r, feat, tetik), ...rest }) as Parameters<Run['do']>[0];
/** Sırayı `id`'ye dek ilerlet (her tur `end_turn`). */
const until = (r: Run, id: string, rng: Rng = mid) => { for (let i = 0; i < 12; i++) { const now = r.state.order[r.state.turnIndex] as string; const cmd = { type: 'end_turn', actorId: now } as const; if (r.c(now).ownerId === 'p1') r.do(cmd, rng); else r.gm(cmd, rng); if (r.state.order[r.state.turnIndex] === id) return; } };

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
const kayip = (r: Run, id = 'B') => 300 - r.c(id).hp;


const vurulur = (r: Run, option: AttackOption = club, rng: Rng = tepkili(null)) => { sira(r, 'B'); r.fresh('B'); r.events = [{ type: 'battle_started', state: r.state } as BattleEvent]; const e = r.gm({ type: 'attack', actorId: 'B', targetId: 'A', option }, rng); same(r); return e; };

const spellHero = (names: string[], extra: Record<string, unknown> = {}) => ({ sheet: { spellNames: names, ...extra } as never });
const cast = (r: Run, spellName: string, rest: Record<string, unknown> = {}, rng: Rng = mid) =>
  r.do({ type: 'cast_spell', actorId: 'A', spellName, ...rest } as unknown as Parameters<Run['do']>[0], rng);
const hiz = (r: Run, id = 'A') => speedHexes(r.c(id), r.state);

/** Pasif aura ve ölümden dönüş komut sonunda kurulur: bir tur dön. */
const isit = (r: Run): Run => { until(r, 'A'); return r; };

/** Sıralı d20'ler: verilen doğal zarlar, bitince `son`. Tepki: yalnız adı `evet` içeren seçenek (null: hiçbiri). */
const zarla = (d20: number[], evet: string | null, son = 0.5, sorulan: string[] = []): Rng => {
  let n = 0;
  return Object.assign(() => (n < d20.length ? ((d20[n++] as number) - 0.5) / 20 : son), { react: (tepkili(evet, 0.5, sorulan) as unknown as { react: unknown }).react }) as unknown as Rng;
};
const normalClub: AttackOption = { ...club, attackBonus: 5 };
const vurB = (r: Run, targetId: string, rng: Rng, option: AttackOption = normalClub) => {
  sira(r, 'B'); r.fresh('B'); r.events = [{ type: 'battle_started', state: r.state } as BattleEvent];
  const evs = r.gm({ type: 'attack', actorId: 'B', targetId, option }, rng); same(r);
  return evs.find((e) => e.type === 'attack_resolved' && e.actorId === 'B') as Extract<BattleEvent, { type: 'attack_resolved' }>;
};

const basla = (r: Run) => { r.events = [{ type: 'battle_started', state: r.state } as BattleEvent]; };
/** Seçimli istekte (`choices`) verilen seçim; öbür tepkilere hayır. Sorulanlar listeye. */
const secen = (secim: string | null, zar = 0.5, istekler: Array<{ trigger: string; suggested: unknown; options: Array<{ id: string; name: string; choices?: Array<{ id: string }> }> }> = []): Rng =>
  Object.assign(() => zar, { react: (q: (typeof istekler)[number]) => { istekler.push(q); const o = q.options.find((x) => x.choices?.some((c) => c.id === secim)); return o ? { option: o.id, choice: secim } : null; } }) as unknown as Rng;
const yumruk: AttackOption = { label: 'Unarmed Strike', weaponId: 'unarmed-strike', attackBonus: 40, damage: '10', damageType: 'bludgeoning', ranged: false, spell: false, martialArts: true, tag: 'unarmed' } as AttackOption;

describe('Fıçı Dansı (monk 3)', () => {
  it('Flurry of Blows ıskalansa da bedava Disengage ve +10 ft; tur bitince kalkar; Flurry yoksa hız artmaz; 198: hep +10 ft', () => {
    const r = isit(arena('monk', 'ayyaslik-disiplini', 3, YENI));
    const once = hiz(r); expect(r.c('A').economy.disengaged ?? false).toBe(false);
    r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: { ...yumruk, attackBonus: -40 } }, mid);
    const bonus = r.c('A').economy.bonus;
    r.do({ type: 'focus_action', actorId: 'A', action: 'flurry-of-blows' } as never, mid);
    expect([bonus, hiz(r), r.c('A').economy.disengaged]).toEqual([false, once + 2, true]); same(r);
    until(r, 'B'); expect(hiz(r)).toBe(once); same(r);
    const e = isit(arena('monk', 'ayyaslik-disiplini', 3, ESKI)); expect(hiz(e)).toBe(once + 2);
  });
});

describe('Ejder Soluğu (monk 3)', () => {
  const nefes = (r: Run, rng: Rng) => r.do(use(r, 'ejderha-nefesi', ':eylem', { to: { col: 14, row: 3 }, targetId: undefined }), rng);
  it('koni 3. seviyede 20 ft, 11. seviyede 30 ft (198: 20 ft)', () => {
    const boy = (lv: number, v: number) => { const r = isit(arena('monk', 'ejderha-disiplini', lv, v)); return (nefes(r, secen('fire')).find((e) => e.type === 'area_used') as { sizeFt: number }).sizeFt; };
    expect([boy(3, YENI), boy(10, YENI), boy(11, YENI), boy(11, ESKI)]).toEqual([20, 20, 30, 20]);
  });
  for (const tur of ['acid', 'cold', 'fire', 'lightning', 'poison']) it(`${tur}: nefes ve o turun vuruşu bu türde; tur bitince kalkar`, () => {
    const r = isit(arena('monk', 'ejderha-disiplini', 5, YENI)); const ki = res(r, 'focus');
    const n = nefes(r, secen(tur)).find((e) => e.type === 'save_resolved') as { damageType: string; appliedDamage: number };
    expect([n.damageType, n.appliedDamage > 0, ki - res(r, 'focus')]).toEqual([tur, true, 1]);
    const v = r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: yumruk }, mid).find((e) => e.type === 'attack_resolved') as { damageType: string };
    expect(v.damageType).toBe(tur); same(r);
    until(r, 'B'); until(r, 'A');
    expect((r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: yumruk }, mid).find((e) => e.type === 'attack_resolved') as { damageType: string }).damageType).toBe('bludgeoning'); same(r);
  });
  it('nefessiz seçim: ücretsiz, vuruşa geçer, silahı ve nefesi yeniden sormaz; öneri hedefe en çok işleyen tür', () => {
    const r = isit(arena('monk', 'ejderha-disiplini', 5, YENI)); const ki = res(r, 'focus');
    r.do(use(r, 'ejderha-nefesi', ':serbest'), secen('cold'));
    expect([res(r, 'focus'), r.c('A').economy.action]).toEqual([ki, false]);
    const vur = (o: AttackOption) => (r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: o }, mid).find((e) => e.type === 'attack_resolved') as { damageType: string }).damageType;
    expect(vur(yumruk)).toBe('cold');
    const istek: never[] = []; const e = nefes(r, secen('fire', 0.5, istek)); expect([istek.length, (e.find((x) => x.type === 'save_resolved') as { damageType: string }).damageType]).toEqual([0, 'cold']); same(r);
    const k = isit(arena('monk', 'ejderha-disiplini', 5, YENI)); k.do(use(k, 'ejderha-nefesi', ':serbest'), secen('cold')); expect((k.do({ type: 'attack', actorId: 'A', targetId: 'B', option: kilic() }, mid).find((x) => x.type === 'attack_resolved') as { damageType: string }).damageType).toBe('slashing');
    const o = isit(arena('monk', 'ejderha-disiplini', 5, YENI)); patch(o, 'B', { immunities: ['fire'], resistances: ['acid'], vulnerabilities: ['poison'] });
    expect((nefes(o, mid).find((x) => x.type === 'save_resolved') as { damageType: string }).damageType).toBe('poison');
  });
});

describe('Korku Aurası (paladin 7)', () => {
  const korkut = (r: Run, kim: string) => patch(r, 'B', { conditions: ['Frightened'], conditionTimers: [{ condition: 'Frightened', sourceId: kim, label: 'x', until: 99 }] as never });
  it('yalnız senden korkanın hızı 10 ft içinde 0; uzakta, korkmayan ve başkasından korkanda değil; hasar da öyle', () => {
    const dene = (kim: string | null, col: number, v = YENI) => {
      const r = arena('paladin', 'fetih-yemini', 7, v, { place: { B: { col, row: 3 } } }); if (kim) korkut(r, kim);
      until(r, 'C'); const h = r.c('B').hp; until(r, 'B'); const s = hiz(r, 'B'), d = h - r.c('B').hp; same(r); return [s, d];
    };
    const [tam] = dene(null, 4); expect(tam).toBeGreaterThan(0);
    expect(dene('A', 4)).toEqual([0, 2]); expect(dene('A', 5)).toEqual([0, 2]); expect(dene('A', 7)).toEqual([tam, 0]);
    expect(dene('C', 4)).toEqual([tam, 0]); expect(dene(null, 4)).toEqual([tam, 0]);
    expect(dene('A', 4, ESKI)).toEqual([tam, 2]);
  });
  it('hızı 0 olan yürüyemez; korku bitince yürür', () => {
    const r = arena('paladin', 'fetih-yemini', 7, YENI); korkut(r, 'A'); until(r, 'B');
    expect(execute(r.state, { type: 'move', actorId: 'B', to: { col: 5, row: 3 } }, GM, mid).ok).toBe(false);
    patch(r, 'B', { conditions: [], conditionTimers: [] }); isit(r); until(r, 'B');
    expect(execute(r.state, { type: 'move', actorId: 'B', to: { col: 5, row: 3 } }, GM, mid).ok).toBe(true);
  });
});

describe('Merhamet Elçisi (paladin 20)', () => {
  it('vuran düşman, alınan hasarın yarısını aynı türde geri alır; her isabette, tepki harcanmaz; ıskada yok; 198 yok', () => {
    const dene = (v: number, option: AttackOption) => { const r = isit(arena('paladin', 'kefaret-yemini', 20, v)); patch(r, 'A', { hp: 200, maxHp: 200, ac: 15 }); vurulur(r, option); return [200 - r.c('A').hp, kayip(r), !!r.c('A').economy.reaction]; };
    const sert = { ...club, damage: '20' };
    expect(dene(YENI, sert)).toEqual([10, 5, false]); expect(dene(YENI, { ...sert, damageType: 'psychic' })).toEqual([10, 5, false]);
    expect(dene(YENI, { ...sert, attackBonus: -40 })).toEqual([0, 0, false]); expect(dene(ESKI, sert)).toEqual([10, 0, false]);
    const r = isit(arena('paladin', 'kefaret-yemini', 20, YENI)); patch(r, 'A', { hp: 200, maxHp: 200, ac: 15 }); vurulur(r, sert); vurulur(r, sert); expect(kayip(r)).toBe(10);
  });
});

describe('Kök Hışmı: Kov (paladin 3)', () => {
  it('30 ft içindeki Fey ve Fiend 1 dk Frightened; başka tür etkilenmez ve hak harcanmaz; Kilitle ayrı düğme', () => {
    for (const [tur, col, tutar] of [['fey', 8, true], ['fiend', 8, true], ['humanoid', 4, false], ['fey', 10, false]] as const) {
      const r = isit(arena('paladin', 'antik-yemin', 3, YENI, { place: { B: { col, row: 3 } } })); patch(r, 'B', { creatureType: tur }); const cd = res(r, 'channelDivinity');
      const e = r.try(use(r, 'doganin-gazabi', ':eylem:kov'), mid);
      expect(e.ok, tur).toBe(tutar);
      if (!e.ok) { expect(res(r, 'channelDivinity')).toBe(cd); continue; }
      r.do(use(r, 'doganin-gazabi', ':eylem:kov'), mid);
      expect([r.c('B').conditions.includes('Frightened'), cd - res(r, 'channelDivinity'), r.c('B').effects?.find((x) => x.grants?.includes('Frightened'))?.until]).toEqual([true, 1, r.state.round + 9]); same(r);
    }
    const g = isit(arena('paladin', 'antik-yemin', 3, YENI)); patch(g, 'B', { creatureType: 'fey' }); g.do(use(g, 'doganin-gazabi', ':eylem:kov'), high); expect(g.c('B').conditions).not.toContain('Frightened');
    const k = isit(arena('paladin', 'antik-yemin', 3, YENI)); k.do(use(k, 'doganin-gazabi', ':eylem'), mid); expect(k.c('B').conditions).toContain('Restrained');
    const x = isit(arena('paladin', 'antik-yemin', 3, ESKI)); expect(btn(x, 'doganin-gazabi', ':eylem:kov')).toBeUndefined();
  });
});

describe('Ölülere Hükmet (paladin 3)', () => {
  const kur = (over: Partial<Combatant> = {}, v = YENI, lv = 5) => { const r = isit(arena('paladin', 'asi-yemin-bozan', lv, v)); patch(r, 'B', { creatureType: 'undead', monsterId: 'zombie', ...over }); return r; };
  const hukmet = (r: Run, targetId = 'B') => use(r, 'olumsuzu-yonet-dehset', ':eylem:hukmet', { targetId });
  it('Undead senin tarafına geçer, 1 dk sürer, 1 Channel Divinity; kurtulan geçmez; Korku Yayma ayrı düğme', () => {
    const r = kur(); const cd = res(r, 'channelDivinity'); r.do(hukmet(r), mid);
    expect([r.c('B').side, r.c('B').ownerId, cd - res(r, 'channelDivinity'), r.c('B').effects?.find((x) => x.dominate)?.until]).toEqual([r.c('A').side, 'p1', 1, r.state.round + 9]); same(r);
    expect(chooseCommand(kur().state)).toMatchObject({ type: 'use_feature', feature: 'pk:asi-yemin-bozan/olumsuzu-yonet-dehset:eylem:hukmet' });
    const s = kur({ saves: { str: 0, dex: 0, con: 0, int: 0, wis: 30, cha: 0 } }); s.do(hukmet(s), mid); expect(s.c('B').side).toBe('enemies');
    const k = kur({}, ESKI); expect(btn(k, 'olumsuzu-yonet-dehset', ':eylem:hukmet')).toBeUndefined();
    const f = kur(); f.do(use(f, 'olumsuzu-yonet-dehset', ':eylem'), mid); expect(f.c('B').conditions).toContain('Frightened');
  });
  it('Undead olmayan, CR paladin seviyesine eşit ya da yüksek, efsanevi ve boss yönetilemez; hak harcanmaz', () => {
    const neden = (over: Partial<Combatant>, lv = 5) => { const r = kur(over, YENI, lv); const cd = res(r, 'channelDivinity'); const x = r.try(hukmet(r), mid); expect(res(r, 'channelDivinity')).toBe(cd); return x.ok ? 'oldu' : x.error; };
    expect(neden({ creatureType: 'humanoid' })).toMatch(/türü/);
    expect(neden({ monsterId: 'vampire-spawn' })).toMatch(/CR/); expect(neden({ monsterId: 'vampire-spawn' }, 6)).toBe('oldu');
    expect(neden({ monsterId: 'lich' }, 20)).toMatch(/Efsanevi/);
    expect(neden({ monsterId: undefined, bossProfil: { efsanevi: undefined } as never })).toMatch(/Efsanevi/);
  });
  it('aynı anda en çok bir: yenisi tutunca öncekisi serbest; tutmazsa öncekisi kalır', () => {
    const iki = (zar: Rng, over: Partial<Combatant> = {}) => {
      const r = isit(arena('paladin', 'asi-yemin-bozan', 5, YENI, { extra: [mk('D', { side: 'enemies', hp: 60, maxHp: 60, monsterId: 'zombie' }), mk('E', { side: 'enemies', hp: 60, maxHp: 60, monsterId: 'bandit' })], place: { D: { col: 4, row: 4 }, E: { col: 14, row: 8 } } }));
      for (const id of ['B', 'D']) patch(r, id, { creatureType: 'undead', monsterId: 'zombie', saves: { str: -5, dex: -5, con: -5, int: -5, wis: -5, cha: -5 }, ...(id === 'D' ? over : {}) });
      r.do(hukmet(r), mid); r.state = { ...r.state, combatants: { ...r.state.combatants, A: { ...r.c('A'), resources: { ...r.c('A').resources, channelDivinity: 2 } } } }; r.fresh(); basla(r);
      r.do(hukmet(r, 'D'), zar); same(r); return [r.c('B').side === r.c('A').side, r.c('D').side === r.c('A').side];
    };
    expect(iki(mid)).toEqual([false, true]);
    expect(iki(mid, { saves: { str: 0, dex: 0, con: 0, int: 0, wis: 30, cha: 0 } })).toEqual([true, false]);
  });
});

describe('Efsunlu Baskın (rogue 9)', () => {
  const kur = (v: number) => { const r = isit(arena('rogue', 'illuzyonist', 9, v, spellHero(['Sacred Flame', 'Shatter']) as never)); patch(r, 'A', { spellNames: ['Sacred Flame', 'Shatter'], spellSaveDc: 15, spellSlots: [4, 3, 3, 0, 0, 0, 0, 0, 0] }); return r; };
  /** Çöl haritasının sıcağı ateşli büyüde ayrıca dezavantaj verir: neden kaydına bakılır. */
  const kip = (evs: BattleEvent[]) => { const e = evs.find((x) => x.type === 'save_resolved') as { mode: string; modeWhy?: { key: string }[] }; return e.modeWhy?.some((w) => w.key === 'pkSpell') ? e.mode : 'normal'; };
  it('turun ilk büyüsünde kurtarma dezavantajlı, ikincisinde normal, sonraki turda yeniden; silah isabeti artık etki koymaz', () => {
    const r = kur(YENI);
    expect(kip(cast(r, 'Sacred Flame', { targetId: 'B' }))).toBe('disadvantage'); same(r);
    r.fresh(); basla(r); expect(kip(cast(r, 'Sacred Flame', { targetId: 'B' }))).toBe('normal'); same(r);
    until(r, 'B'); until(r, 'A'); basla(r); const alan = (x: Run) => (cast(x, 'Shatter', { targetHex: { col: 6, row: 3 } }).find((e) => e.type === 'save_resolved') as { d20: number[] }).d20.length; // alan olayında `mode` temel kiptir
    expect(alan(r), 'alan büyüsü').toBe(2); same(r); r.fresh(); basla(r); expect(alan(r), 'ikinci büyü').toBe(1);
    const k = kur(YENI); k.do({ type: 'attack', actorId: 'A', targetId: 'B', option: kilic() }, mid); expect((k.c('B').effects ?? []).some((e) => e.saveDis)).toBe(false);
    const e = kur(ESKI); expect(kip(cast(e, 'Sacred Flame', { targetId: 'B' }))).toBe('normal');
  });
});

describe('Peri Cazibesi (ranger 3)', () => {
  it('bütün CHA becerilerine WIS (yetkin olsun olmasın), öbürlerine değil; negatif WIS düşürmez; 2. seviyede yok; savaşta da aynı', () => {
    load('avare');
    const s = (over: Partial<CharacterSheet>): CharacterSheet => ({ ...blankCharacter('x').sheet, raceId: 'human', classId: 'ranger', subclassId: 'avare', level: 3, baseScores: { str: 10, dex: 14, con: 12, int: 10, wis: 16, cha: 12 }, skills: ['persuasion'], ...over }) as CharacterSheet;
    const fark = (over: Partial<CharacterSheet> = {}) => { const a = deriveStats(s(over)), b = deriveStats(s({ ...over, subclassId: undefined })); return (['deception', 'intimidation', 'performance', 'persuasion', 'insight', 'perception'] as const).map((k) => skillBonus(a, k) - skillBonus(b, k)); };
    expect(fark()).toEqual([3, 3, 3, 3, 0, 0]);
    expect(fark({ level: 2 })).toEqual([0, 0, 0, 0, 0, 0]);
    expect(fark({ baseScores: { str: 10, dex: 14, con: 12, int: 10, wis: 8, cha: 12 } })).toEqual([0, 0, 0, 0, 0, 0]);
    const r = arena('ranger', 'avare', 3, YENI); const k = r.c('A'); expect(skillBonus(k, 'intimidation')).toBe(k.modifiers.cha + k.modifiers.wis);
  });
});

describe('Taş Perde (fighter 7)', () => {
  const kur = (v: number, col = 5) => { const r = isit(arena('fighter', 'pehlivan', 7, v, { place: { A: { col: 0, row: 3 }, C: { col, row: 3 }, B: { col: col + 1, row: 3 } } })); patch(r, 'C', { ac: 15, hp: 30, maxHp: 30 }); return r; };
  const vur = (r: Run, zar: number[], evet: string | null, kim = 'C', option: AttackOption = normalClub) => { const e = vurB(r, kim, zarla(zar, null), option); void evet; return e; };
  const evet = (zar: number[]): Rng => { let n = 0; return Object.assign(() => (n < zar.length ? ((zar[n++] as number) - 0.5) / 20 : 0.5), { react: (q: { trigger: string; reactorId: string }) => (q.trigger === 'boon' && q.reactorId === 'A' ? { option: 'use' } : null) }) as unknown as Rng; };
  it('dosta isabette zar yeniden atılır, yeni zar geçerli; tepki harcanır; reddedince isabet kalır', () => {
    const a = kur(YENI); const x = vurB(a, 'C', evet([18, 3])); expect([x.hit, !!a.c('A').economy.reaction, a.c('C').hp]).toEqual([false, true, 30]);
    const b = kur(YENI); const y = vurB(b, 'C', evet([18, 17])); expect([y.hit, y.total, !!b.c('A').economy.reaction]).toEqual([true, 22, true]);
    const k = kur(YENI); expect(vurB(k, 'C', evet([20, 3])).hit, 'kritik').toBe(false);
    const n = kur(YENI); expect([vur(n, [18, 3], null).hit, !!n.c('A').economy.reaction]).toEqual([true, false]);
    let n0 = 0; const oz = kur(YENI); expect([vurB(oz, 'C', (() => [0.875, 0.1][n0++] ?? 0.5) as Rng).hit, !!oz.c('A').economy.reaction], 'yapay zekâ da kullanır').toEqual([false, true]);
    const i = kur(YENI); expect([vurB(i, 'C', evet([3, 18])).hit, !!i.c('A').economy.reaction], 'ıskada sorulmaz').toEqual([false, false]);
  });
  it('30 ft dışındaki dosta, kendine ve tepkisi harcanmışken yok; 198: kesin ıska', () => {
    const u = kur(YENI, 8); expect(vurB(u, 'C', evet([18, 3])).hit).toBe(true);
    const s = kur(YENI); patch(s, 'A', { ac: 15, hp: 90, maxHp: 90, pos: { col: 6, row: 4 } }); expect(vurB(s, 'A', evet([18, 3])).hit).toBe(true);
    const t = kur(YENI); expect(vurB(t, 'C', evet([18, 3])).hit).toBe(false); expect(vurB(t, 'C', evet([18, 3])).hit).toBe(true);
    const e = kur(ESKI); expect(vurB(e, 'C', zarla([18, 17], 'Taş Perde')).hit).toBe(false);
  });
});

describe('Zırh Kıran Lanet (warlock 10)', () => {
  const kur = (v: number, lanet: 'hex' | 'curse' | 'kargis' | 'baska' | null) => {
    const r = isit(arena('warlock', 'kargisci', 14, v)); patch(r, 'A', { hp: 90, maxHp: 90, ac: 15, ...(lanet === 'hex' ? { concentration: { spell: 'Hex', slotLevel: 1, targetId: 'B' } as never } : {}) });
    const fx = (id: string, sourceId: string) => patch(r, 'B', { effects: [{ id, name: 'Lanet', sourceId }] as never });
    if (lanet === 'curse') fx('spells:bestow-curse', 'A'); if (lanet === 'baska') fx('spells:bestow-curse', 'C'); if (lanet === 'kargis') fx('pk-isaret:kargis:A', 'A');
    return r;
  };
  /** d20 = 18, d6 = `d6` (sıradaki ikinci zar hasar: sabit). */
  const vur = (r: Run, d6: number, evet: string | null = 'Zırh Kıran') => { let n = 0; const z = Object.assign(() => (n++ === 0 ? 0.875 : (d6 - 0.5) / 6), { react: (tepkili(evet) as unknown as { react: unknown }).react }) as unknown as Rng; const e = vurB(r, 'A', z); return [e.hit, !!r.c('A').economy.reaction]; };
  it('lanetlediğin saldırganda d6: 4+ ıska, 1–3 isabet; tepki harcanır; lanetsiz ya da başkasının lanetinde sorulmaz', () => {
    for (const l of ['hex', 'curse', 'kargis'] as const) { expect(vur(kur(YENI, l), 4), l).toEqual([false, true]); expect(vur(kur(YENI, l), 3), l).toEqual([true, true]); }
    expect(vur(kur(YENI, null), 6)).toEqual([true, false]); expect(vur(kur(YENI, 'baska'), 6)).toEqual([true, false]);
    expect(vur(kur(YENI, 'hex'), 6, null)).toEqual([true, false]);
    expect(vur(kur(ESKI, null), 1)).toEqual([false, true]);
    const r = kur(YENI, 'hex'); vur(r, 3); expect(r.c('A').hp).toBe(80);
  });
});

describe('Siper Ezgisi (wizard 10)', () => {
  const kur = (v: number, slots = [4, 3, 2, 0, 0, 0, 0, 0, 0]) => { const r = isit(arena('wizard', 'kilic-sarkisi-ogretisi', 10, v)); patch(r, 'A', { hp: 90, maxHp: 90, ac: 10, spellSlots: slots }); return r; };
  const vur = (r: Run, hasar: number, rng: Rng) => { vurulur(r, { ...club, damage: String(hasar) }, rng); return [90 - r.c('A').hp, r.c('A').spellSlots.slice(0, 3), !!r.c('A').economy.reaction]; };
  it('seçilen yuva harcanır, hasar seviye × 5 azalır; her seviye seçilebilir; reddedince hepsi kalır', () => {
    expect(vur(kur(YENI), 22, secen('1'))).toEqual([17, [3, 3, 2], true]);
    expect(vur(kur(YENI), 22, secen('2'))).toEqual([12, [4, 2, 2], true]);
    expect(vur(kur(YENI), 22, secen('3'))).toEqual([7, [4, 3, 1], true]);
    expect(vur(kur(YENI), 12, secen('3'))).toEqual([0, [4, 3, 1], true]);
    expect(vur(kur(YENI), 22, secen(null))).toEqual([22, [4, 3, 2], false]);
  });
  it('öneri: yeten en küçük yuva, yetmiyorsa en büyüğü; küçük hasarda yok; öldürecek küçük hasarda var; yuva ya da tepki yoksa sorulmaz', () => {
    expect(vur(kur(YENI), 10, mid)).toEqual([0, [4, 2, 2], true]); expect(vur(kur(YENI), 40, mid)).toEqual([25, [4, 3, 1], true]);
    expect(vur(kur(YENI), 9, mid)).toEqual([9, [4, 3, 2], false]);
    const o = kur(YENI); patch(o, 'A', { hp: 4 }); vurulur(o, { ...club, damage: '6' }, mid); expect([o.c('A').hp, o.c('A').spellSlots[1]]).toEqual([4, 2]);
    const bos: never[] = []; expect(vur(kur(YENI, [0, 0, 0, 0, 0, 0, 0, 0, 0]), 22, secen('1', 0.5, bos))).toEqual([22, [0, 0, 0], false]); expect(bos.filter((q: { trigger: string }) => q.trigger === 'damaged')).toEqual([]);
    const t = kur(YENI); vur(t, 22, secen('1')); vur(t, 22, secen('1')); expect([90 - t.c('A').hp, t.c('A').spellSlots[0]]).toEqual([17 + 22, 3]);
  });
  it('saldırı dışı hasarda da (büyü); 198: kesin ıska, yuvasız', () => {
    const b = isit(arena('wizard', 'kilic-sarkisi-ogretisi', 10, YENI, { extra: [{ ...kitHero({ cls: 'sorcerer', sub: 'alevbaz', level: 11, sheet: { spellNames: ['Fireball'] } as never }, 'D'), side: 'enemies', ownerId: undefined as never } as Combatant] }));
    patch(b, 'A', { hp: 90, maxHp: 90, spellSlots: [4, 3, 2, 0, 0, 0, 0, 0, 0] }); patch(b, 'D', { pos: { col: 9, row: 3 }, spellNames: ['Fireball'] }); sira(b, 'D');
    b.gm({ type: 'cast_spell', actorId: 'D', spellName: 'Fireball', targetHex: { col: 1, row: 3 } } as never, secen('3')); same(b);
    expect([b.c('A').spellSlots[2], !!b.c('A').economy.reaction]).toEqual([1, true]);
    expect(vur(kur(ESKI), 22, tepkili('Siper Ezgisi'))).toEqual([0, [4, 3, 2], true]);
  });
});
