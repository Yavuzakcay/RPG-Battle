/**
 * Görev ALT-SINIF-VERI-1 PR 3 (kural sürümü 197; DECISIONS.md ALT-SINIF-VERI-1): Sorcerer, Warlock, Wizard. Her satır gerçek
 * motorla: etki oluyor, hakkı düşüyor, süresi bitiyor; 196 eski davranış; replay aynı. Paketler depodaki `icerik/` dosyalarından.
 */
import { afterEach, describe, expect, it } from 'vitest';
import sorcerer from '../../icerik/ek-sorcerer.json';
import warlock from '../../icerik/ek-warlock.json';
import wizard from '../../icerik/ek-wizard.json';
import { validatePack } from '../content/schema';
import { applyPackSubclasses } from '../content/paket';
import { classData } from '../data';
import { characterIssues, blankCharacter, spellOptions } from '../rules/builder';
import { ALT_SINIF_VERI3_VERSION } from './altSinifVeriSurum';
import { execute } from './commands';
import { GM, mk } from './fixtures';
import { lightLevelAt } from './maprules';
import { high, kitArena, low, mid } from './k54bKit';
import { profileIn } from './zones';
import { replay, speedHexes } from './reduce';
import { distance } from '../rules/hex';
import type { Rng } from '../rules/dice';
import type { AttackOption, BattleEvent, Combatant } from './types';

const PACKS = [sorcerer, warlock, wizard];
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
const YENI = ALT_SINIF_VERI3_VERSION;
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

const spellHero = (names: string[], extra: Record<string, unknown> = {}) => ({ sheet: { spellNames: names, ...extra } as never });
const cast = (r: Run, spellName: string, rest: Record<string, unknown> = {}, rng: Rng = mid) =>
  r.do({ type: 'cast_spell', actorId: 'A', spellName, ...rest } as unknown as Parameters<Run['do']>[0], rng);
const hiz = (r: Run, id = 'A') => speedHexes(r.c(id), r.state);

describe('Sorcerer', () => {
  it('İlahi Köken: Cleric büyüsü seçilebilir ve hazırlanan sayısına girer; öbür alt sınıfta seçilemez', () => {
    load('ilahi-kan');
    expect(spellOptions('sorcerer', 5, 'ilahi-kan')).toEqual(expect.arrayContaining(['Cure Wounds', 'Fire Bolt']));
    expect(spellOptions('sorcerer', 5, 'ilahi-kan')).not.toContain('Entangle');
    expect(spellOptions('sorcerer', 5)).not.toContain('Cure Wounds');
    const c = blankCharacter('x');
    expect(characterIssues({ ...c, sheet: { ...c.sheet, classId: 'sorcerer', subclassId: 'ilahi-kan', level: 5, spellNames: ['Cure Wounds', 'Bless'] } } as never).filter((i) => /Cure Wounds|Bless|listelerden/.test(JSON.stringify(i)))).toEqual([]);
  });
  it('Gölgeden Gölgeye: varış da loş ya da karanlık olmalı; parlak yere gidilmez; 196\'da gidilir', () => {
    const dene = (v: number, to: { col: number; row: number }) => {
      const r = arena('sorcerer', 'lanetli', 14, v);
      const map = r.state.map as NonNullable<typeof r.state.map>;
      const karanlik = Array.from({ length: 9 }, (_, row) => Array.from({ length: 7 }, (_x, col) => ({ col, row }))).flat();
      r.state = { ...r.state, map: { ...map, zones: [{ id: 'z', spellId: 'darkness', name: 'Darkness', ownerId: 'C', dc: 0, level: 2, hexes: karanlik } as never] } };
      return { los: lightLevelAt(r.state, to), ok: r.try(use(r, 'golge-adimi', 'bonus', { to })) };
    };
    const los = dene(YENI, { col: 3, row: 6 }); const parlak = dene(YENI, { col: 10, row: 3 });
    expect([los.los !== 'bright', parlak.los]).toEqual([true, 'bright']);
    expect(parlak.ok.ok).toBe(false);
    expect(dene(ESKI, { col: 10, row: 3 }).ok.ok).toBe(true);
  });
  it('Gölge Sureti: biçimdeyken duvardan geçer, biçim bitince geçemez; 196\'da geçemez', () => {
    const dene = (v: number, bicim: boolean) => {
      const r = arena('sorcerer', 'lanetli', 18, v, { place: { B: { col: 12, row: 7 } } });
      const map = r.state.map as NonNullable<typeof r.state.map>;
      r.state = { ...r.state, map: { ...map, tiles: map.tiles.map((t) => `${t.slice(0, 5)}s${t.slice(6)}`) } };
      r.events = [{ type: 'battle_started', state: r.state } as BattleEvent];
      if (bicim) r.do(use(r, 'golge-sureti', 'bonus'));
      same(r);
      return { gecer: r.try({ type: 'move', actorId: 'A', to: { col: 6, row: 3 } }).ok, r };
    };
    expect(dene(YENI, true).gecer).toBe(true);
    expect(dene(YENI, false).gecer).toBe(false);
    expect(dene(ESKI, true).gecer).toBe(false);
    const { r } = dene(YENI, true);
    r.state = { ...r.state, round: r.state.round + 10 };
    until(r, 'A');
    expect(r.try({ type: 'move', actorId: 'A', to: { col: 6, row: 3 } }).ok).toBe(false);
  });
  it('Rüzgar Fısıltısı: yalnız seviyeli büyüden sonra; fırsat saldırısı yok, tur sonunda biter', () => {
    const r = arena('sorcerer', 'paratoner', 5, YENI, spellHero(['Magic Missile', 'Fire Bolt']));
    expect(r.try(use(r, 'ruzgar-fisiltisi', 'bonus')).ok, 'büyüsüz').toBe(false);
    cast(r, 'Fire Bolt', { targetId: 'B' });
    expect(r.try(use(r, 'ruzgar-fisiltisi', 'bonus')).ok, 'cantrip').toBe(false);
    r.fresh(); r.events = [{ type: 'battle_started', state: r.state } as BattleEvent];
    cast(r, 'Magic Missile', { slotLevel: 1, targetId: 'B' });
    r.do(use(r, 'ruzgar-fisiltisi', 'bonus'));
    const evs = r.do({ type: 'move', actorId: 'A', to: { col: 1, row: 3 } });
    expect(evs.some((e) => e.type === 'attack_resolved')).toBe(false);
    same(r);
    until(r, 'A');
    expect(r.c('A').effects?.some((e) => e.noProvoke)).toBeFalsy();
  });
  it('Yıldırım Gazabı: yıldırım büyüsünden sonra 10 ft içindeki düşmanlara Seviye/2, turda bir; dosta, ateş büyüsüne ve 196\'da yok', () => {
    const dene = (v: number, spell: string) => {
      const r = arena('sorcerer', 'paratoner', 7, v, { ...spellHero([spell]), place: { C: { col: 3, row: 4 } }, extra: [mk('D', { side: 'enemies', hp: 300, maxHp: 300, monsterId: 'bandit' }), mk('E', { side: 'enemies', hp: 300, maxHp: 300, monsterId: 'bandit' })] });
      patch(r, 'D', { pos: { col: 3, row: 1 } }); patch(r, 'E', { pos: { col: 3, row: 7 } });
      cast(r, spell, { targetId: 'B' }); same(r);
      return [kayip(r, 'D'), kayip(r, 'E'), r.c('C').hp];
    };
    expect(dene(YENI, 'Shocking Grasp')).toEqual([3, 0, 20]);
    expect(dene(YENI, 'Fire Bolt')).toEqual([0, 0, 20]);
    expect(dene(ESKI, 'Shocking Grasp')).toEqual([0, 0, 20]);
  });
  it('Kasırga Öfkesi: tepkiyle saldırana Seviye kadar Lightning ve 20 ft fırlatma; reddedilince tepki kalır; 196\'da silah karşılığı', () => {
    const dene = (v: number, rng: Rng) => {
      const r = arena('sorcerer', 'paratoner', 14, v, { place: { C: { col: 0, row: 8 } } });
      patch(r, 'A', { hp: 200, maxHp: 200 }); sira(r, 'B');
      const evs = r.gm({ type: 'attack', actorId: 'B', targetId: 'A', option: club }, rng); same(r);
      return { can: kayip(r), uzak: uzak(r), tepki: evs.some((e) => e.type === 'reaction_used'), r };
    };
    const a = dene(YENI, tepkili('Kasırga'));
    expect([a.can, a.uzak, a.tepki]).toEqual([14, 5, true]);
    const b = dene(YENI, tepkili(null));
    expect([b.can, b.uzak, b.tepki]).toEqual([0, 1, false]);
    expect(dene(ESKI, mid).uzak).toBe(1);
  });
  it('Kül Zırhı ve Ateş Bükücü: ateş direnci yok sayılır, bağışıklık sürer; 196\'da direnç işler', () => {
    const dene = (v: number, p: Partial<Combatant>) => {
      const r = arena('sorcerer', 'alevbaz', 6, v, spellHero(['Fire Bolt']));
      patch(r, 'B', p); cast(r, 'Fire Bolt', { targetId: 'B' }, () => 0.7); same(r);
      return kayip(r);
    };
    const tam = dene(YENI, {});
    expect(tam).toBeGreaterThan(0);
    expect(dene(YENI, { resistances: ['fire'] })).toBe(tam);
    expect(dene(ESKI, { resistances: ['fire'] })).toBe(Math.floor(tam / 2));
    expect(dene(YENI, { immunities: ['fire'] })).toBe(0);
  });
});

describe('Warlock', () => {
  it('Elementel Uçuş: uçuşla birlikte 100 tur Fire direnci, hak bir kez; 196\'da direnç yok', () => {
    const r = arena('warlock', 'cin', 6, YENI);
    expect(profileIn(r.state, r.c('A')).resistances).not.toContain('fire');
    r.do(use(r, 'elementel-ucus', 'bonus')); same(r);
    expect(profileIn(r.state, r.c('A')).resistances).toContain('fire');
    expect(res(r, 'kullanim-ucus-cin')).toBe(0);
    r.state = { ...r.state, round: r.state.round + 100 }; until(r, 'A');
    expect(profileIn(r.state, r.c('A')).resistances).not.toContain('fire');
    const e = arena('warlock', 'cin', 6, ESKI); e.do(use(e, 'elementel-ucus', 'bonus'));
    expect(profileIn(e.state, e.c('A')).resistances).not.toContain('fire');
  });
  it('Korku Kılığı: kılıktayken Frightened bağışıklığı, bitince yok; 196\'da yok', () => {
    const bag = (r: Run) => (r.c('A').effects ?? []).some((e) => e.immune?.includes('Frightened'));
    const r = arena('warlock', 'gulyabani', 5, YENI);
    expect(bag(r)).toBe(false);
    r.do(use(r, 'dehset-sureti', 'bonus')); same(r);
    expect(bag(r)).toBe(true);
    r.state = { ...r.state, round: r.state.round + 10 }; until(r, 'A');
    expect(bag(r)).toBe(false);
    const e = arena('warlock', 'gulyabani', 5, ESKI); e.do(use(e, 'dehset-sureti', 'bonus'));
    expect(bag(e)).toBe(false);
  });
  it('Ruh Ayrışması: açıkken Necrotic vuruşun yarısı kadar iyileşir; kapalıyken, başka türde ve 196\'da yok', () => {
    const dene = (v: number, ac: boolean, tur: string) => {
      const r = arena('warlock', 'gulyabani', 14, v);
      if (ac) r.do(use(r, 'ruh-ayrismasi', 'bonus'));
      patch(r, 'A', { hp: 10, maxHp: 100 });
      saldir(r, kilic({ damageType: tur }));
      return r.c('A').hp - 10;
    };
    expect(dene(YENI, true, 'necrotic')).toBeGreaterThanOrEqual(5);
    expect(dene(YENI, false, 'necrotic')).toBe(0);
    expect(dene(YENI, true, 'slashing')).toBeLessThan(dene(YENI, true, 'necrotic'));
    expect(dene(ESKI, true, 'necrotic')).toBe(0);
  });
  it('Gecikmeli Darbe: vuruş anında hasar yok; hedefin sonraki turunda bir kez 1d10 Force ve yarım hız, tur sonunda biter', () => {
    const r = arena('warlock', 'paradoks', 6, YENI);
    const tam = hiz(r, 'B');
    saldir(r, kilic());
    expect(kayip(r)).toBe(10);
    saldir(r, kilic());
    expect(kayip(r)).toBe(20);
    until(r, 'B');
    expect(kayip(r)).toBe(26);
    expect(hiz(r, 'B')).toBe(Math.floor(tam / 2));
    until(r, 'A');
    expect(hiz(r, 'B')).toBe(tam);
    until(r, 'B');
    expect(kayip(r)).toBe(26);
    const e = arena('warlock', 'paradoks', 6, ESKI); saldir(e, kilic());
    expect(kayip(e)).toBe(16);
  });
  it('Gecikmeli Darbe: büyü saldırısında da (Eldritch Blast); çok ışın isabetinde tek mühür; ıskada ve kurtarmalı büyüde yok; 196\'da büyüde yok', () => {
    const dene = (v: number, spell: string, rng: Rng = mid, enemy: Partial<Combatant> = {}) => {
      const r = arena('warlock', 'paradoks', 6, v, { ...spellHero([spell]), enemy: { hp: 300, maxHp: 300, ac: 5, weaponOptions: [club], ...enemy } });
      cast(r, spell, { targetId: 'B' }, rng); same(r);
      const vurus = kayip(r); const muhur = (r.c('B').effects ?? []).filter((e) => e.ongoing).length;
      const tam = hiz(r, 'A');
      until(r, 'B');
      return { vurus, muhur, sonra: kayip(r) - vurus, yavas: hiz(r, 'B') === Math.floor(tam / 2) };
    };
    const a = dene(YENI, 'Eldritch Blast');
    expect(a.vurus).toBeGreaterThan(6); // iki ışın
    expect([a.muhur, a.sonra, a.yavas]).toEqual([1, 6, true]);
    expect(dene(YENI, 'Eldritch Blast', low).sonra).toBe(0);
    expect(dene(YENI, 'Poison Spray', mid, { ac: 40 }).sonra).toBe(0);
    for (const s of ['Chill Touch', 'Poison Spray']) expect(dene(YENI, s).sonra, s).toBe(6);
    expect(dene(YENI, 'Hex').muhur).toBe(0);
    expect(dene(ESKI, 'Eldritch Blast').sonra).toBe(0);
  });
  it('Kara Sayıklama: 60 ft, tek WIS kurtarması, üç durum 1 dakika; her tur sonunda yeniden kurtarma, uzun dinlenmede bir; 196\'da iki kurtarma, hak yok', () => {
    const dur = (r: Run) => ['Restrained', 'Blinded', 'Frightened'].filter((d) => (r.c('B').effects ?? []).some((e) => e.grants?.includes(d)));
    const dene = (v: number, rng: Rng = mid, B = { col: 4, row: 3 }) => {
      const r = arena('warlock', 'ruhsar', 14, v, { place: { B, C: { col: 0, row: 8 } } });
      const evs = r.do(use(r, 'karanlik-hezeyan', 'eylem', v === YENI ? { to: B } : { targetId: 'B' }), rng); same(r);
      return { r, kurtarma: evs.filter((e) => e.type === 'save_resolved').length };
    };
    const { r, kurtarma } = dene(YENI);
    expect([kurtarma, dur(r)]).toEqual([1, ['Restrained', 'Blinded', 'Frightened']]);
    expect([res(r, 'sayiklama'), hiz(r, 'B')]).toEqual([0, 0]);
    r.fresh();
    expect(r.try(use(r, 'karanlik-hezeyan', 'eylem', { to: { col: 4, row: 3 } })).ok, 'ikinci kez').toBe(false);
    until(r, 'B'); until(r, 'A', low);
    expect(dur(r), 'başarısız yeniden kurtarma').toHaveLength(3);
    until(r, 'B'); until(r, 'A', high);
    expect(dur(r), 'başarılı yeniden kurtarma').toEqual([]);
    expect(dur(dene(YENI, high).r)).toEqual([]);
    const uzun = dene(YENI).r; uzun.state = { ...uzun.state, round: uzun.state.round + 9 };
    until(uzun, 'A', low);
    expect(dur(uzun), '1 dakika').toEqual([]);
    expect(dur(dene(YENI, mid, { col: 14, row: 3 }).r), '55 ft').toHaveLength(3);
    const e = dene(ESKI);
    expect([e.kurtarma, dur(e.r)]).toEqual([2, ['Blinded', 'Frightened']]);
    expect(e.r.c('A').resources.sayiklama).toBeUndefined();
  });
  it('Küllerinden Doğuş: 0 HP\'de yarı can + 30 ft 2d8 + CHA Radiant (CON yarı) ve Blinded; dosta yok; Şifa Pınarı düşer; 196\'da patlama yok', () => {
    const kor = (r: Run) => (r.c('B').effects ?? []).some((e) => e.grants?.includes('Blinded'));
    const dene = (v: number, zar: number) => {
      const r = arena('warlock', 'melek', 14, v, { place: { C: { col: 3, row: 4 } } });
      const once = res(r, 'pinar');
      until(r, 'B'); patch(r, 'A', { hp: 5, maxHp: 80 });
      r.gm({ type: 'attack', actorId: 'B', targetId: 'A', option: club }, tepkili(null, zar)); same(r);
      return { r, can: r.c('A').hp, hasar: kayip(r), dost: r.c('C').hp, kor: kor(r), harcanan: once - res(r, 'pinar') };
    };
    const a = dene(YENI, 0.5);
    expect([a.can, a.hasar, a.dost, a.kor, a.harcanan]).toEqual([40, 12, 20, true, 1]);
    until(a.r, 'A'); expect(kor(a.r), 'saldıranın sonraki turuna dek').toBe(true);
    until(a.r, 'B'); expect(kor(a.r)).toBe(true);
    until(a.r, 'A'); expect(kor(a.r), 'sonraki tur bitince').toBe(false);
    const b = dene(YENI, 0.99);
    expect([b.hasar, b.kor]).toEqual([9, false]);
    const e = dene(ESKI, 0.5);
    expect([e.can, e.hasar, e.kor]).toEqual([40, 0, false]);
  });
  it('Korku Kılığı: kılıktayken turda bir vuruşta WIS, hedefin sonraki turunun sonuna dek Frightened; kılıksız, kurtulunca ve 196\'da yok', () => {
    const kork = (r: Run) => (r.c('B').effects ?? []).some((e) => e.grants?.includes('Frightened'));
    const dene = (v: number, kilik: boolean, rng: Rng = mid) => {
      const r = arena('warlock', 'gulyabani', 5, v);
      if (kilik) r.do(use(r, 'dehset-sureti', 'bonus'));
      r.events = [{ type: 'battle_started', state: r.state } as BattleEvent];
      const kur = () => r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: kilic() }, rng).filter((e) => e.type === 'save_resolved').length;
      const ilk = kur();
      r.state = { ...r.state, combatants: { ...r.state.combatants, A: { ...r.c('A'), economy: { ...r.c('A').economy, action: false } } } };
      r.events = [{ type: 'battle_started', state: r.state } as BattleEvent];
      return { r, ilk, ikinci: kur() };
    };
    const { r, ilk, ikinci } = dene(YENI, true);
    expect([ilk, ikinci, kork(r)]).toEqual([1, 0, true]);
    until(r, 'B'); expect(kork(r)).toBe(true);
    until(r, 'A'); expect(kork(r)).toBe(false);
    expect(kork(dene(YENI, false).r)).toBe(false);
    const b = arena('warlock', 'gulyabani', 5, YENI, spellHero(['Eldritch Blast']));
    b.do(use(b, 'dehset-sureti', 'bonus')); cast(b, 'Eldritch Blast', { targetId: 'B' }); same(b);
    expect(kork(b), 'büyü saldırısı').toBe(true);
    expect(kork(dene(YENI, true, high).r)).toBe(false);
    expect(kork(dene(ESKI, true).r)).toBe(false);
  });
  it('Nekrotik Patlama: 0 HP\'de 1 HP + 30 ft 2d10 + CHA Necrotic (CON yarı), savaşta bir; dosta yok; 196\'da yalnız 1 HP', () => {
    const dene = (v: number, zar: number) => {
      const r = arena('warlock', 'gulyabani', 10, v, { place: { C: { col: 3, row: 4 } } });
      until(r, 'B'); patch(r, 'A', { hp: 5, maxHp: 80 });
      const vur = () => r.gm({ type: 'attack', actorId: 'B', targetId: 'A', option: club }, tepkili(null, zar));
      vur(); same(r);
      return { r, vur, can: r.c('A').hp, hasar: kayip(r), dost: r.c('C').hp };
    };
    const a = dene(YENI, 0.5);
    expect([a.can, a.hasar, a.dost]).toEqual([1, 14, 20]);
    a.r.fresh('B'); a.vur();
    expect([a.r.c('A').hp, kayip(a.r)]).toEqual([0, 14]);
    expect(dene(YENI, 0.99).hasar).toBe(11);
    const e = dene(ESKI, 0.5);
    expect([e.can, e.hasar]).toEqual([1, 0]);
  });
});

describe('Wizard', () => {
  for (const [ad, sub, feat, level, kaynak, uzakta, disari] of [
    ['Büyüleyici Nazar', 'aldatma-ogretisi', 'hipnotik-bakis', 5, 'nazar', 4, 5],
    ['Ani Donuş', 'zamanalti-ogretisi', 'anlik-durgunluk', 6, 'donus', 14, 0],
  ] as const) it(`${ad}: hız 0 ve Incapacitated, hedefin sonraki turunun sonuna dek; menzil, kurtarma, yeterlilik bonusu kadar hak; 196'da hız kesilmez`, () => {
    const inc = (r: Run) => (r.c('B').effects ?? []).some((e) => e.grants?.includes('Incapacitated'));
    const dene = (v: number, col: number, rng: Rng = mid) => {
      const r = arena('wizard', sub, level, v, { place: { B: { col, row: 3 } } });
      const ok = r.try(use(r, feat, 'eylem', { targetId: 'B' })).ok;
      if (ok) { r.do(use(r, feat, 'eylem', { targetId: 'B' }), rng); same(r); }
      return { r, ok };
    };
    const { r } = dene(YENI, uzakta);
    expect([inc(r), hiz(r, 'B'), res(r, kaynak)]).toEqual([true, 0, 2]);
    until(r, 'B'); expect([inc(r), hiz(r, 'B')]).toEqual([true, 0]);
    until(r, 'A'); expect([inc(r), hiz(r, 'B') > 0]).toEqual([false, true]);
    for (let i = 0; i < 2; i++) { r.fresh(); r.do(use(r, feat, 'eylem', { targetId: 'B' })); }
    r.fresh(); expect(r.try(use(r, feat, 'eylem', { targetId: 'B' })).ok, 'hak bitti').toBe(false);
    expect(inc(dene(YENI, uzakta, high).r), 'kurtuldu').toBe(false);
    if (disari) expect(dene(YENI, disari).ok, 'menzil dışı').toBe(false);
    const e = dene(ESKI, uzakta).r;
    expect([inc(e), hiz(e, 'B') > 0]).toEqual([true, true]);
  });
  it('Muska Sahibi: büyü kurtarması avantajlı ve büyü hasarı yarım; büyü dışı kurtarmada avantaj yok; 196\'da tersi', () => {
    const dene = (v: number) => {
      const r = arena('wizard', 'siginak-ogretisi', 14, v, { place: { C: { col: 3, row: 5 } }, ally: { spellNames: ['Fireball'], spellSlots: [4, 4, 4], spellSaveDc: 15, casterTag: 'wizard' } as Partial<Combatant> });
      return r.c('A').effects ?? [];
    };
    const y = dene(YENI); const e = dene(ESKI);
    expect(y.some((x) => x.saveAdvAgainst?.includes('spell'))).toBe(true);
    expect(y.some((x) => x.saveAdv)).toBe(false);
    expect(e.some((x) => x.saveAdv)).toBe(true);
    const r = arena('wizard', 'siginak-ogretisi', 14, YENI);
    expect(profileIn(r.state, r.c('A'), true).resistances).toEqual(expect.arrayContaining(['buyu']));
  });
  it('Keskin Tını: konsantrasyon kurtarmasına INT eklenir, moddan çıkınca yok; 196\'da yok', () => {
    const dene = (v: number, mod: boolean, int = 18) => {
      const r = arena('wizard', 'kilic-sarkisi-ogretisi', 5, v, { scores: { int }, place: { C: { col: 0, row: 8 } } });
      if (mod) r.do(use(r, 'kilic-sarkisi', 'bonus'));
      patch(r, 'A', { hp: 200, maxHp: 200, ac: 5, concentration: { spellName: 'Haste', targetId: 'A' } as never }); sira(r, 'B');
      const evs = r.gm({ type: 'attack', actorId: 'B', targetId: 'A', option: club }); same(r);
      return JSON.stringify(evs).match(/"concentration[^}]*?"total":(\d+)/)?.[1];
    };
    const taban = Number(dene(YENI, false));
    expect(Number(dene(YENI, true)) - taban).toBe(4);
    expect(Number(dene(YENI, true, 10)) - Number(dene(YENI, false, 10))).toBe(0);
    expect(Number(dene(ESKI, true)) - taban).toBe(0);
  });
  it('Taktiksel Sapma: tepkiyle başarısız kurtarmaya +4 (yetiyorsa), tepki harcanır; yetmezse harcanmaz; 196\'da yok', () => {
    const dene = (v: number, dc: number) => {
      const r = arena('wizard', 'harp-ogretisi', 5, v, { enemy: { hp: 300, maxHp: 300, weaponOptions: [club], spellNames: ['Hold Person'], spellSlots: [4, 4], spellSaveDc: dc } as Partial<Combatant> });
      until(r, 'B');
      patch(r, 'A', { resources: { ...r.c('A').resources, heroicInspiration: 0 } });
      const evs = r.gm({ type: 'cast_spell', actorId: 'B', spellName: 'Hold Person', slotLevel: 2, targetId: 'A' } as never, mid); same(r);
      const s = evs.find((e) => e.type === 'save_resolved' || e.type === 'condition_save') as { success: boolean; bonusDice?: { label: string }[] } | undefined;
      return [s?.success, r.c('A').economy.reaction, s?.bonusDice?.some((x) => x.label.includes('Taktiksel'))];
    };
    // WIS kurtarması 11 + 5 = 16.
    expect(dene(YENI, 18)).toEqual([true, true, true]);
    expect(dene(YENI, 25)[0]).toBe(false);
    expect(dene(YENI, 25)[1]).toBeFalsy();
    expect(dene(ESKI, 18)[0]).toBe(false);
  });
  it('Vakit Kaydırma: tepkiyle dostun başarısız saldırısı yeniden atılır; 30 ft dışında ve 196\'da yok', () => {
    const dene = (v: number, uzakta = false) => {
      const r = arena('wizard', 'zamanalti-ogretisi', 5, v, { place: { C: { col: 4, row: 4 }, ...(uzakta ? { A: { col: 13, row: 3 } } : {}) } });
      until(r, 'C');
      let n = 0;
      const evs = r.do({ type: 'attack', actorId: 'C', targetId: 'B', option: kilic({ attackBonus: 5 }) }, () => (n++ === 0 ? 0.05 : 0.9)); same(r);
      return [kayip(r), !!r.c('A').economy.reaction, evs.some((e) => JSON.stringify(e).includes('Vakit Kaydırma'))];
    };
    expect(dene(YENI)).toEqual([10, true, true]);
    expect(dene(YENI, true)).toEqual([0, false, false]);
    expect(dene(ESKI)).toEqual([0, false, false]);
  });
  it('Kızıl Odak: ateşle düşman düşürünce sonraki turda +10 ft; başka türde, düşürmeden ve 196\'da yok', () => {
    const dene = (v: number, spell: string, hp: number) => {
      const r = arena('wizard', 'anka-ogretisi', 5, v, { ...spellHero([spell]), extra: [mk('D', { side: 'enemies', hp: 300, maxHp: 300, monsterId: 'bandit' })] });
      patch(r, 'D', { pos: { col: 14, row: 8 } }); patch(r, 'B', { hp });
      const once = hiz(r);
      cast(r, spell, { targetId: 'B' }, () => 0.7); same(r);
      until(r, 'A');
      const sonraki = hiz(r) - once;
      until(r, 'A');
      return [sonraki, hiz(r) - once];
    };
    expect(dene(YENI, 'Fire Bolt', 1)).toEqual([2, 0]);
    expect(dene(YENI, 'Fire Bolt', 200)).toEqual([0, 0]);
    expect(dene(YENI, 'Ray of Frost', 1)).toEqual([0, 0]);
    expect(dene(ESKI, 'Fire Bolt', 1)).toEqual([0, 0]);
  });
  it('Anka Kıyameti: 0 HP\'de kendiliğinden 30 ft 8d6 Fire + 4d6 Radiant (DEX yarı), can yarıya, savaşta bir; düğme kalktı; 196\'da eski düğme', () => {
    const dene = (v: number, rng: Rng) => {
      const r = arena('wizard', 'anka-ogretisi', 14, v, { place: { C: { col: 3, row: 4 } } });
      until(r, 'B'); patch(r, 'A', { hp: 5, maxHp: 80 });
      const vur = () => r.gm({ type: 'attack', actorId: 'B', targetId: 'A', option: club }, rng);
      vur(); same(r);
      return { r, vur, can: r.c('A').hp, hasar: kayip(r), dost: r.c('C').hp };
    };
    const a = dene(YENI, tepkili(null, 0.05));
    // Alev Kanatlı Kaçış (10) reddedilir: yoksa patlamadan önce ışınlanır.
    expect([a.can, a.hasar, a.dost]).toEqual([40, 12, 20]);
    expect(dene(YENI, tepkili(null, 0.99)).hasar).toBe(36);
    expect(btn(a.r, 'anka-kiyameti', 'eylem')).toBeUndefined();
    patch(a.r, 'A', { hp: 5 }); a.r.fresh('B'); a.vur();
    expect(a.r.c('A').hp).toBe(0);
    const e = dene(ESKI, tepkili(null, 0.05));
    expect([e.can, e.hasar]).toEqual([40, 0]);
    expect(btn(e.r, 'anka-kiyameti', 'eylem')).toBeDefined();
  });
});
