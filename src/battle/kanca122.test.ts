/**
 * Görev KANCA-122 (kural sürümü 122) Bölüm A: isabet sonrası ilkellerde kritik (A1a), eşya ilkellerinin bağlı silah süzgeci (A1b),
 * zorunlu tür `forceType` (A1c), aura `duyma`/`dcKademe`, canavar `ozel.relentless`, ilkeller `iyilesmeYok`/`canCal`, alanKurtulma
 * `dezavantajTur`, koşullar `kendiDurum:`/`yutuldu`/`hedefTutan`/hedefsiz `dostBitisik`, zarEtkisi `tepkiYok` + isaret `sure: "tur"`
 * (ikiz yolu). Her yeni alan: 122'de davranış, 121'de eski davranış; uçtan uca komutlar baştan oynatılınca aynı durum.
 * Kurgusal fikstür `tests/fixtures/paket-122.json`.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import k122 from '../../tests/fixtures/paket-122.json';
import { validatePack } from '../content/schema';
import { applyPackSubclasses } from '../content/paket';
import { ilkelErrors } from '../content/ilkelSema';
import { classData, getMonster, items, type Item } from '../data';
import { kitArena, o } from './k54bKit';
import { replay } from './reduce';
import { mk } from './fixtures';
import { auraDc, auraTriggerEvents, type AuraSpec } from './auraCore';
import { kosulOk, type Ilkel, type PaketOzellik } from './paket/core';
import { itemBag } from './paket/bag';
import { alanKurtulmaRun } from './paket/p113';
import { combatantFromMonster, combatantFromSheet, setDefaultRuleVersion, startBattle } from './create';
import { damageEffects } from './damage-effects';
import { CURRENT_RULES } from './ruleVersion';
import { KANCA122_VERSION } from './kanca122Surum';
import { blankCharacter } from '../rules/builder';
import type { AttackOption, BattleEvent, BattleState, Combatant } from './types';
import type { CharacterSheet } from '../rules/stats';
import type { Rng } from '../rules/dice';

const OLD = KANCA122_VERSION - 1;
const load = () => {
  const r = validatePack(k122, { taken: classData.subclasses.map((s) => s.id), packs: [] });
  if (!r.ok) throw new Error(JSON.stringify(r.errors));
  applyPackSubclasses(r.pack.subclasses);
};
beforeEach(load);
afterEach(() => { applyPackSubclasses([]); setDefaultRuleVersion(CURRENT_RULES); });

type Run = ReturnType<typeof kitArena>;
const club: AttackOption = { label: 'Sopa', attackBonus: 9, damage: '2d6+2', damageType: 'slashing', ranged: false, spell: false, tag: 'y' };
const sword: AttackOption = { ...club, label: 'Longsword', weaponId: 'longsword', tag: 'ls' };
const dagger: AttackOption = { ...club, label: 'Dagger', weaponId: 'dagger', tag: 'dg' };
const patch = (r: Run, id: string, p: Partial<Combatant>) => { r.state = { ...r.state, combatants: { ...r.state.combatants, [id]: { ...(r.state.combatants[id] as Combatant), ...p } } }; };
const only = (r: Run, id: string, ...feats: string[]) => { const c = r.c(id); patch(r, id, { paket: { ...(c.paket as NonNullable<Combatant['paket']>), ozellikler: (c.paket?.ozellikler ?? []).filter((f) => feats.some((x) => f.key.endsWith(`/${x}`))) } }); };
const rebase = (r: Run) => { r.events = [{ type: 'battle_started', state: r.state } as BattleEvent]; };
const same = (r: Run) => expect(JSON.stringify(replay(r.events).combatants)).toBe(JSON.stringify(r.state.combatants));
const fixed = (v: number): Rng => () => v;
const atk = (evs: BattleEvent[], by = 'A') => evs.find((e) => e.type === 'attack_resolved' && e.actorId === by) as Extract<BattleEvent, { type: 'attack_resolved' }>;

function arena(feats: string[], v = KANCA122_VERSION, extra: Partial<Parameters<typeof kitArena>[0]> = {}): Run {
  setDefaultRuleVersion(v);
  const r = kitArena({ cls: 'fighter', sub: 'kanca-muhafizi', level: 5, kuralSurumu: v, ...extra });
  only(r, 'A', ...feats);
  patch(r, 'A', { weaponOptions: [club, sword, dagger] });
  patch(r, 'B', { weaponOptions: [club], hp: 200, maxHp: 200 });
  rebase(r);
  return r;
}
/** A'nın paketine elle eşya özelliği (bağlı silah `silah`). */
const withItemFeat = (r: Run, ilkeller: Ilkel[], silah?: string | null) => {
  const f: PaketOzellik = { key: 'esya:test-kanca', ad: 'Test Kanca', ilkeller, ...(silah !== undefined ? { silah } : {}) };
  patch(r, 'A', { paket: { altSinif: 'esya', ozellikler: [f] } });
  rebase(r);
};

describe('KANCA-122 şema', () => {
  it('fikstür geçerli; yeni alanlar denetlenir', () => {
    const ctx = { kaynaklar: new Set<string>(), sinifKaynaklari: new Set<string>(), yaratiklar: new Set<string>() };
    expect(ilkelErrors([{ tur: 'canCal', tetik: 'isabet', oran: 0.5 }], 't', ctx).length).toBeGreaterThan(0); // hasarTuru zorunlu
    expect(ilkelErrors([{ tur: 'canCal', tetik: 'isabet', hasarTuru: 'necrotic', oran: 0.5, turdaBir: true }], 't', ctx)).toEqual([]);
    expect(ilkelErrors([{ tur: 'ekHasar', zar: '1d6', hasarTuru: 'acid', kosul: ['kendiDurum:Grappled/Restrained', 'yutuldu', 'hedefTutan'] }], 't', ctx)).toEqual([]);
    expect(ilkelErrors([{ tur: 'ekHasar', zar: '1d6', hasarTuru: 'acid', kosul: ['kendiDurum:'] }], 't', ctx).length).toBeGreaterThan(0);
    expect(ilkelErrors([{ tur: 'isaret', id: 'x', tetik: 'isabet', hedef: 'vurulan', sure: 'tur' }], 't', ctx)).toEqual([]);
    expect(ilkelErrors([{ tur: 'alanKurtulma', tetik: 'eylem', sekil: 'yayilim', boyFt: 15, save: { yetenek: 'con', dc: 15 }, dezavantajTur: ['undead', 'fiend'] }], 't', ctx)).toEqual([]);
    expect(ilkelErrors([{ tur: 'alanKurtulma', tetik: 'eylem', sekil: 'yayilim', boyFt: 15, save: { yetenek: 'con', dc: 15 }, dezavantajTur: ['ejderha'] }], 't', ctx).length).toBeGreaterThan(0);
  });
});

describe('A1a: isabet sonrası ilkellerde kritik', () => {
  const go = (v: number) => {
    const r = arena(['kritik-darbe'], v);
    const a = atk(r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: club }, fixed(0.99)));
    return { r, a };
  };
  it('122: kritik vuruşta durumUygula işler', () => {
    const { r, a } = go(KANCA122_VERSION);
    expect(a.critical).toBe(true);
    expect(r.c('B').effects?.some((e) => e.grants?.includes('Blinded'))).toBe(true);
    same(r);
  });
  it('121: kritik bilgisi yok, işlemez', () => {
    const { r, a } = go(OLD);
    expect(a.critical).toBe(true);
    expect(r.c('B').effects?.some((e) => e.grants?.includes('Blinded')) ?? false).toBe(false);
  });
});

describe('A1b: eşya isabet ilkelleri yalnız bağlı silahla', () => {
  const fire: Ilkel = { tur: 'ekHasar', zar: '1d6', hasarTuru: 'fire', saldiri: 'silah' };
  const mark: Ilkel = { tur: 'zarEtkisi', tetik: 'isabet', hedef: 'vurulan', dezavantaj: ['saldiri'], sure: 1 };
  const go = (v: number, option: AttackOption, silah?: string | null) => {
    const r = arena([], v);
    withItemFeat(r, [fire, mark], silah);
    const a = atk(r.do({ type: 'attack', actorId: 'A', targetId: 'B', option }, fixed(0.6)));
    return { r, a, fire: !!a.extra?.some((x) => x.label === 'Test Kanca'), marked: !!r.c('B').effects?.some((e) => e.name === 'Test Kanca') };
  };
  it('122: bağlı silahla işler, başka silahla işlemez', () => {
    const s = go(KANCA122_VERSION, sword, 'longsword');
    expect(s.a.hit).toBe(true);
    expect([s.fire, s.marked]).toEqual([true, true]);
    same(s.r);
    const d = go(KANCA122_VERSION, dagger, 'longsword');
    expect(d.a.hit).toBe(true);
    expect([d.fire, d.marked]).toEqual([false, false]);
    // Uygun silah yok (null): hiçbir saldırıda.
    expect(go(KANCA122_VERSION, sword, null).fire).toBe(false);
    // Bağsız özellik (yüzük, alt sınıf): her silahla.
    expect(go(KANCA122_VERSION, dagger).fire).toBe(true);
  });
  it('121: bütün silah saldırılarında (s110 ekHasar hatası dahil, eski davranış)', () => {
    const d = go(OLD, dagger, 'longsword');
    expect([d.fire, d.marked]).toEqual([true, true]);
  });
  it('itemBag bağlı silahı özelliğe yazar', () => {
    const bag = itemBag(['Under Flame'], KANCA122_VERSION, () => 'longsword');
    expect(bag?.bag.ozellikler.every((f) => f.silah === 'longsword')).toBe(true);
    expect(itemBag(['Under Flame'], KANCA122_VERSION)?.bag.ozellikler.every((f) => f.silah === undefined)).toBe(true);
    // 121 ve altı: bağ yazılmaz (savaşçı kopyası, kayıt ve replay eskisiyle aynı).
    expect(itemBag(['Under Flame'], OLD, () => 'longsword')?.bag.ozellikler.every((f) => !('silah' in f))).toBe(true);
  });
});

describe('A1c: forceType', () => {
  const ITEM = { id: 'k122-zorunlu-tur', name: 'K122 Zorunlu Tür Kılıcı', text: '', effects: {}, onHit: { dice: '1d4', type: 'radiant', weaponId: 'longsword', replaceType: true, forceType: 'radiant' } } as unknown as Item;
  beforeEach(() => { if (!items.some((i) => i.id === ITEM.id)) items.push(ITEM); });
  afterEach(() => { const i = items.findIndex((x) => x.id === ITEM.id); if (i >= 0) items.splice(i, 1); });
  const hero = (v: number) => {
    setDefaultRuleVersion(v);
    const sheet = { ...blankCharacter('k122').sheet, name: 'Kılıç', classId: 'fighter', level: 5, raceId: 'human',
      weapons: [{ name: 'Longsword' }, { name: 'Dagger' }], itemNames: [ITEM.name] } as unknown as CharacterSheet;
    const c = combatantFromSheet(sheet, { id: 'A', ownerId: 'p1' });
    const B = mk('B', { side: 'enemies' });
    return startBattle('k122', 'k122', [c, B], () => 0.5, { map: { id: 'col' }, kuralSurumu: v }).state.combatants.A as Combatant;
  };
  it('122: bağlı silahın bütün hasarı zorunlu türde, seçenek yok; öteki silah aynen', () => {
    const a = hero(KANCA122_VERSION);
    const ls = a.weaponOptions.filter((x) => x.weaponId === 'longsword');
    expect(ls.length).toBeGreaterThan(0);
    for (const x of ls) { expect(x.damageType).toBe('radiant'); expect(x.altDamageType).toBeUndefined(); }
    expect(a.weaponOptions.find((x) => x.weaponId === 'dagger')?.damageType).toBe('piercing');
  });
  it('121: TE99 en iyi tür seçeneği (altDamageType) kalır', () => {
    const a = hero(OLD);
    const ls = a.weaponOptions.find((x) => x.weaponId === 'longsword');
    expect(ls?.damageType).toBe('slashing');
    expect(ls?.altDamageType).toBe('radiant');
  });
});

describe('iyilesmeYok ve canCal', () => {
  it('122: vurulan bir sonraki turunun sonuna dek can kazanamaz', () => {
    const r = arena(['kapanmayan-yara']);
    r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: club }, fixed(0.6));
    const fx = r.c('B').effects?.find((e) => e.noHeal);
    expect(fx).toBeTruthy();
    expect(fx?.endAfterSourceTurn).toBe(r.state.round);
    same(r);
    const old = arena(['kapanmayan-yara'], OLD);
    old.do({ type: 'attack', actorId: 'A', targetId: 'B', option: club }, fixed(0.6));
    expect(old.c('B').effects?.some((e) => e.noHeal) ?? false).toBe(false);
  });
  it('122: verilen türdeki uygulanan hasarın oranı kadar can, turda bir', () => {
    const r = arena(['kan-emme']);
    patch(r, 'A', { hp: 10 });
    rebase(r);
    const a = atk(r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: club }, fixed(0.6)));
    expect(a.hit).toBe(true);
    const heal = Math.floor(a.appliedDamage * 0.5);
    expect(r.c('A').hp).toBe(Math.min(r.c('A').maxHp, 10 + heal));
    same(r);
    // Turda bir: ikinci isabet can vermez.
    r.fresh();
    const hp = r.c('A').hp;
    r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: club }, fixed(0.6));
    expect(r.c('A').hp).toBe(hp);
    // Tür tutmazsa (ateş) can yok.
    const f = arena(['kan-emme']);
    patch(f, 'A', { hp: 10, weaponOptions: [{ ...club, damageType: 'fire' }] });
    rebase(f);
    f.do({ type: 'attack', actorId: 'A', targetId: 'B', option: { ...club, damageType: 'fire' } }, fixed(0.6));
    expect(f.c('A').hp).toBe(10);
    const old = arena(['kan-emme'], OLD);
    patch(old, 'A', { hp: 10 });
    rebase(old);
    old.do({ type: 'attack', actorId: 'A', targetId: 'B', option: club }, fixed(0.6));
    expect(old.c('A').hp).toBe(10);
  });
});

describe('ikiz yolu: isaret sure "tur" + isaretli + tepkiYok', () => {
  it('122: ilk isabet işaretler, aynı turda ikinci isabet tepkiyi keser; hedefin turunun başında biter', () => {
    const r = arena(['kanca-izi']);
    r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: club }, fixed(0.6));
    expect(r.c('B').effects?.some((e) => e.noReactions) ?? false).toBe(false);
    expect(r.c('B').effects?.some((e) => e.id.startsWith('pk-isaret:iz:A'))).toBe(true);
    r.fresh();
    r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: club }, fixed(0.6));
    const nr = r.c('B').effects?.find((e) => e.noReactions);
    expect(nr?.untilOwnTurnStart).toBe(true);
    same(r);
    // A'nın turu biter: işaret düşer; B'nin turu başlar: tepki yasağı biter.
    r.do({ type: 'end_turn', actorId: 'A' });
    expect(r.c('B').effects?.some((e) => e.id.startsWith('pk-isaret:iz:A')) ?? false).toBe(false);
    let guard = 0;
    while (r.state.order[r.state.turnIndex] !== 'B' && guard++ < 5) {
      const who = r.state.order[r.state.turnIndex] as string;
      if (r.c(who).side === 'party') r.do({ type: 'end_turn', actorId: who }); else r.gm({ type: 'end_turn', actorId: who });
    }
    expect(r.state.order[r.state.turnIndex]).toBe('B');
    expect(r.c('B').effects?.some((e) => e.noReactions) ?? false).toBe(false);
    same(r);
  });
});

describe('koşullar: kendiDurum, yutuldu, hedefTutan, hedefsiz dostBitisik', () => {
  const st = (v: number) => arena([], v).state;
  const A = (s: BattleState, p: Partial<Combatant> = {}) => ({ ...(s.combatants.A as Combatant), ...p });
  it('122 doğru, 121 hep yanlış', () => {
    for (const [v, want] of [[KANCA122_VERSION, true], [OLD, false]] as const) {
      const s = st(v);
      const B = s.combatants.B as Combatant;
      expect(kosulOk(s, A(s, { conditions: ['Restrained'] }), { tur: 'ekHasar', kosul: ['kendiDurum:Grappled/Restrained'] }, B, false), `kendi ${v}`).toBe(want);
      expect(kosulOk(s, A(s), { tur: 'ekHasar', kosul: ['kendiDurum:Grappled/Restrained'] }, B, false)).toBe(false);
      expect(kosulOk(s, A(s, { effects: [{ id: 'yut', name: 'Yutuldu', sourceId: 'B', swallowedBy: 'B' }] }), { tur: 'ekHasar', kosul: ['yutuldu'] }, B, false), `yut ${v}`).toBe(want);
      expect(kosulOk(s, A(s), { tur: 'ekHasar', kosul: ['yutuldu'] }, B, false)).toBe(false);
      expect(kosulOk(s, A(s, { grapple: { by: 'B', escapeDc: 12, restrained: false } }), { tur: 'ekHasar', kosul: ['hedefTutan'] }, B, false), `tutan ${v}`).toBe(want);
      expect(kosulOk(s, A(s, { grapple: { by: 'X', escapeDc: 12, restrained: false } }), { tur: 'ekHasar', kosul: ['hedefTutan'] }, B, false)).toBe(false);
    }
  });
  it('hedefsiz dostBitisik: bitişik bilinçli dost (122)', () => {
    const s = st(KANCA122_VERSION);
    const near: BattleState = { ...s, combatants: { ...s.combatants, C: { ...(s.combatants.C as Combatant), pos: o(3, 2) } } };
    expect(kosulOk(near, near.combatants.A as Combatant, { tur: 'zarEtkisi', kosul: ['dostBitisik'] }, undefined, false)).toBe(true);
    const asleep: BattleState = { ...near, combatants: { ...near.combatants, C: { ...(near.combatants.C as Combatant), conditions: ['Unconscious'] } } };
    expect(kosulOk(asleep, asleep.combatants.A as Combatant, { tur: 'zarEtkisi', kosul: ['dostBitisik'] }, undefined, false)).toBe(false);
    expect(kosulOk(s, s.combatants.A as Combatant, { tur: 'zarEtkisi', kosul: ['dostBitisik'] }, undefined, false)).toBe(false);
  });
  it('uçtan uca: tutulmuşken ek asit hasarı (122), 121 yok', () => {
    for (const [v, want] of [[KANCA122_VERSION, true], [OLD, false]] as const) {
      const r = arena(['kurtulus-vurusu'], v);
      patch(r, 'A', { grapple: { by: 'B', escapeDc: 12, restrained: false }, conditions: ['Grappled'] });
      rebase(r);
      const a = atk(r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: club }, fixed(0.6)));
      expect(a.extra?.filter((x) => x.type === 'acid').length ?? 0, `v${v}`).toBe(want ? 2 : 0); // kendiDurum + hedefTutan
      same(r);
    }
  });
});

describe('aura duyma ve dcKademe', () => {
  const spec: AuraSpec = { id: 'k122-ses', name: 'Çığlık', radius: 2, filter: 'enemies', trigger: 'turnStart', effect: { kind: 'condition', condition: 'Frightened' }, save: { ability: 'wis', dc: 15 }, duyma: true, dcKademe: 4 };
  const go = (v: number, b: Partial<Combatant>, a: Partial<Combatant> = {}) => {
    const r = arena([], v);
    patch(r, 'A', { effects: [{ id: 'aura-k122', name: 'Çığlık', sourceId: 'A', auras: [spec] }], ...a });
    patch(r, 'B', b);
    return r.state;
  };
  it('122: sağır ya da sessizlikteki yaratığa işlemez; 121 işler', () => {
    expect(auraTriggerEvents(go(KANCA122_VERSION, { conditions: ['Deafened'] }), 'B', 'turnStart', fixed(0.5))).toEqual([]);
    expect(auraTriggerEvents(go(KANCA122_VERSION, { silenced: true }), 'B', 'turnStart', fixed(0.5))).toEqual([]);
    expect(auraTriggerEvents(go(KANCA122_VERSION, {}), 'B', 'turnStart', fixed(0.5)).length).toBeGreaterThan(0);
    expect(auraTriggerEvents(go(OLD, { conditions: ['Deafened'] }), 'B', 'turnStart', fixed(0.5)).length).toBeGreaterThan(0);
  });
  it('122: sahibinin yitirdiği can kademesi kadar DC düşer; 121 aynen', () => {
    const s = go(KANCA122_VERSION, {}, { hp: 20, maxHp: 40 });
    expect(auraDc(s, s.combatants.A as Combatant, spec)).toBe(13);
    const full = go(KANCA122_VERSION, {}, { hp: 40, maxHp: 40 });
    expect(auraDc(full, full.combatants.A as Combatant, spec)).toBe(15);
    const s3 = go(KANCA122_VERSION, {}, { hp: 9, maxHp: 40 });
    expect(auraDc(s3, s3.combatants.A as Combatant, spec)).toBe(12);
    const old = go(OLD, {}, { hp: 20, maxHp: 40 });
    expect(auraDc(old, old.combatants.A as Combatant, spec)).toBe(15);
  });
  it('paket aurası alanları taşır', () => {
    const r = arena(['kanca-cigligi']);
    const aura = (r.c('A').effects ?? []).flatMap((e) => e.auras ?? []).find((x) => x.name === 'Kanca Çığlığı');
    expect(aura?.duyma).toBe(true);
    expect(aura?.dcKademe).toBe(4);
  });
});

describe('canavar ozel.relentless', () => {
  it('122: savaşta bir kez 0 yerine 1 HP; 121 yok', () => {
    const base = getMonster('goblin-warrior') ?? getMonster('goblin');
    expect(base).toBeTruthy();
    const m = { ...base!, ozel: { relentless: true } };
    const c = combatantFromMonster(m, { id: 'G', kuralSurumu: KANCA122_VERSION });
    expect(c.traits).toContain('relentless-endurance');
    expect(c.resources.relentlessEndurance).toBe(1);
    const fx = damageEffects(c, c.hp + 1, 'slashing', false, () => 0.5);
    expect(fx.hpAfter).toBe(1);
    expect(fx.effects.some((e) => e.kind === 'relentless_endurance')).toBe(true);
    // Kullanıldıktan sonra yok.
    const used = { ...c, resources: { ...c.resources, relentlessEndurance: 0 } };
    expect(damageEffects(used, c.hp + 1, 'slashing', false, () => 0.5).hpAfter).toBe(0);
    const old = combatantFromMonster(m, { id: 'G', kuralSurumu: OLD });
    expect(old.traits ?? []).not.toContain('relentless-endurance');
    expect(damageEffects(old, old.hp + 1, 'slashing', false, () => 0.5).hpAfter).toBe(0);
  });
});

describe('alanKurtulma dezavantajTur', () => {
  const p = { tur: 'alanKurtulma', sekil: 'yayilim', boyFt: 10, save: { yetenek: 'con', dc: 15, yari: true }, hasarlar: [{ zar: '2d8', hasarTuru: 'radiant' }], dezavantajTur: ['undead', 'fiend'] };
  const modeOf = (v: number, type: string) => {
    const r = arena([], v);
    patch(r, 'B', { creatureType: type });
    const evs = alanKurtulmaRun(r.state, r.c('A'), p, 'Nur', 'k122', fixed(0.5));
    if (typeof evs === 'string') throw new Error(evs);
    return (evs.find((e) => e.type === 'save_resolved' && e.targetId === 'B') as Extract<BattleEvent, { type: 'save_resolved' }>).mode;
  };
  it('122: listedeki türler dezavantajlı; ötekiler ve 121 normal', () => {
    expect(modeOf(KANCA122_VERSION, 'Undead')).toBe('disadvantage');
    expect(modeOf(KANCA122_VERSION, 'humanoid')).toBe('normal');
    expect(modeOf(OLD, 'undead')).toBe('normal');
  });
});
