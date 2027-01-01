/**
 * Görev ELDIVEN-AILESI (kural sürümü 234): dövüş eldiveni ailesi. Silahsız vuruşun her yolunda bonus ve taş (Attack, Martial Arts,
 * Flurry of Blows, Aç El ve bonus vuruşu, fırsat saldırısı), zarın aynı kalması, boş el, uyum ve sınıf kilidi, biçim, başka eşyayla
 * toplanmama, yapay zekâ ve önizleme, veri; 233 ve altında eldiven yok, eldivensiz savaş 234 = 233.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { chooseCommand } from './ai';
import { magicalOption } from './bossSavunma';
import { setDefaultRuleVersion } from './create';
import { ELDIVEN_VERSION } from './eldivenSurum';
import { ellerBos, GLARGIN, acElDurumu } from './glarginCore';
import { replay } from './reduce';
import { CURRENT_RULES } from './ruleVersion';
import { buyucu, high, iyi, low, olay, secenek, ucSahne, ucSheet, type Sahne } from './ucKit';
import { esyaUygun } from '../app/akinOdul';
import { DEFAULT_SETTINGS, emptyStore } from '../app/discovery';
import { items } from '../data';
import { averageDamage } from '../rules/crEstimate';
import { seededRng } from '../rules/dice';
import { aileTabani, onerilenTakim } from '../rules/altSinifEsya';
import { kusan, kusanmaSatirlari, kusanmaTuru } from '../rules/kusanma';
import { socketHosts } from '../rules/sockets';
import { activeItemNames, type CharacterSheet } from '../rules/stats';
import { syncClassFields } from '../rules/multiclass';
import { mainAttack } from '../screens/builder/anaSaldiri';
import { applyReco, recommendedKit } from '../screens/builderDefaults';
import { newCharacter, switchClass } from '../rules/builder';
import { movePreview } from '../ui/preview/movePreview';
import { contextFor } from '../ui/session';
import aileler from '../../data/esya-aileleri.json';
import yerlesim from '../../data/yerlesim.json';
import type { AttackOption, BattleEvent, Command } from './types';

afterEach(() => setDefaultRuleVersion(CURRENT_RULES));
const OH = 'warrior-of-the-open-hand', AILE = 'starhunger-gauntlet', Y = 'unarmed-strike';
const nm = (id: string) => items.find((i) => i.id === id)!.name;
const eldiven = (evre: number) => nm(`${AILE}-l${evre}`);
const ATES = 'cracked-elemental-stone-fire';
type P = Partial<CharacterSheet>;
const giy = (evre: number, tas?: string, p: P = {}): P => ({ weapons: [], itemNames: [eldiven(evre)], ...(tas ? { yuvalar: { [AILE]: [tas] } } : {}), ...p });
const monk = (lv: number, sheet: P, o: Sahne = {}) => ucSahne('monk', OH, lv, { ...o, sheet });
const glargin = (lv: number, sheet: P, o: Sahne = {}) => ucSahne('warlock', GLARGIN, lv, { ...o, sheet });
type R = ReturnType<typeof ucSahne>;
const yumruk = (r: R) => secenek(r.c('A'), Y);
const saldir = (r: R): Command => ({ type: 'attack', actorId: 'A', targetId: 'B', option: yumruk(r) } as Command);
const vurus = (ev: BattleEvent[]) => olay(ev, 'attack_resolved').filter((e) => e.actorId === 'A');
/** İsabetin özeti: saldırı toplamı, asıl hasar, zar sayısı, ateş zarı. */
const ozet = (e: ReturnType<typeof vurus>[number]) => ({ toplam: e.total, hasar: e.rawDamage, zar: e.damageRolls.length, ates: e.extra?.filter((x) => x.type === 'fire').reduce((n, x) => n + x.rolls.length, 0) ?? 0 });
const kurallar = (s: unknown) => JSON.parse(JSON.stringify(s, (k, v: unknown) => (k === 'kuralSurumu' ? undefined : v)));

describe('silahsız vuruşun her yolunda bonus ve taş', () => {
  /** Aynı karakterin eldivensiz ve eldivenli (+2, Sv.1 ateş taşı) sahnesi. */
  const cift = (kur: (p: P) => R) => [kur({ weapons: [], itemNames: [] }), kur(giy(5, ATES))] as const;
  const fark = (a: BattleEvent[], b: BattleEvent[]) => {
    const [x, y] = [vurus(a), vurus(b)];
    expect(x.length).toBeGreaterThan(0);
    expect(y.length).toBe(x.length);
    x.forEach((e, i) => expect(ozet(y[i]!)).toEqual({ ...ozet(e), toplam: e.total + 2, hasar: e.rawDamage + 2, ates: 1 }));
  };

  it('Monk: Attack eylemi, Martial Arts bonus vuruşu, Flurry of Blows', () => {
    const [a, b] = cift((p) => monk(5, p));
    fark(a.do(saldir(a), high), b.do(saldir(b), high));
    fark(a.do(saldir(a), high), b.do(saldir(b), high));
    const bonus: Command = { type: 'bonus_strike', actorId: 'A', targetId: 'B' } as Command;
    fark(a.do(bonus, high), b.do(bonus, high));
    a.taze(); b.taze();
    const fl = { type: 'focus_action', actorId: 'A', action: a.c('A').focusActions!.find((x) => x.strikes)!.id } as Command;
    for (const r of [a, b]) { r.do(saldir(r), high); r.do(saldir(r), high); r.do(fl, high); }
    for (let i = 0; i < 2; i++) fark(a.do({ ...bonus, technique: 'addle' } as Command, high), b.do({ ...bonus, technique: 'addle' } as Command, high));
    expect(replay(b.events)).toEqual(b.state);
  });

  it('Glargin: Aç El, bonus vuruşu ve boş el zarı aynı', () => {
    const [a, b] = cift((p) => glargin(17, p));
    for (const r of [a, b]) { expect(ellerBos(r.c('A'))).toBe(true); expect(acElDurumu(r.state, r.c('A'), yumruk(r))).toEqual({ zar: '2d8', bos: true }); }
    fark(a.do(saldir(a), high), b.do(saldir(b), high));
    const bonus: Command = { type: 'bonus_strike', actorId: 'A', targetId: 'B' } as Command;
    fark(a.do(bonus, high), b.do(bonus, high));
    expect(replay(b.events)).toEqual(b.state);
  });

  it.each([['Monk', monk], ['Glargin', glargin]] as const)('%s: fırsat saldırısı', (_ad, kur) => {
    const [a, b] = cift((p) => kur(11, p));
    const git = { type: 'move', actorId: 'B', to: { col: 9, row: 3 } } as Command;
    a.sira('B'); b.sira('B');
    fark(a.do(git, high), b.do(git, high));
  });

  it('kritikte taşın zarı iki kat; Sv.3 taş (7. evre) her isabette 2d8', () => {
    const r = monk(17, giy(7, 'blinding-sun-shard'));
    for (let i = 0; i < 2; i++) expect(vurus(r.do(saldir(r), high))[0]!.extra!.find((x) => x.type === 'radiant')!.rolls).toHaveLength(2);
    r.taze();
    const k = vurus(r.do(saldir(r), () => 0.999))[0]!;
    expect([k.critical, k.extra!.find((x) => x.type === 'radiant')!.rolls.length]).toEqual([true, 4]);
  });
});

describe('zar, silah satırı, büyülü vuruş, boş el', () => {
  it.each([5, 11, 17])('seviye %i: zar değişmez, ayrı satır açılmaz, başka silah etkilenmez', (lv) => {
    const a = monk(lv, { itemNames: [] }), b = monk(lv, { ...giy(5, ATES), weapons: [{ name: 'Dagger' }] });
    const zar = (o: AttackOption) => /^\d+d\d+/.exec(o.damage)![0];
    expect(b.c('A').weaponOptions.map((o) => o.weaponId)).toEqual(a.c('A').weaponOptions.map((o) => o.weaponId));
    expect([zar(yumruk(b)), yumruk(b).attackBonus]).toEqual([zar(yumruk(a)), yumruk(a).attackBonus + 2]);
    expect(zar(b.c('A').bonusStrike!)).toBe(zar(a.c('A').bonusStrike!));
    expect(secenek(b.c('A'), 'dagger')).toEqual(secenek(a.c('A'), 'dagger'));
    expect(vurus(b.do({ type: 'attack', actorId: 'A', targetId: 'B', option: secenek(b.c('A'), 'dagger') } as Command, high))[0]!.extra?.some((x) => x.type === 'fire') ?? false).toBe(false);
  });

  it('+1 ve üstü büyülü sayılır; 1. evre (taşsız) sayılmaz', () => {
    const buyulu = (evre: number, tas?: string) => { const r = monk(5, giy(evre, tas)); return magicalOption(r.state, r.c('A'), yumruk(r)); };
    expect([1, 2, 5, 7].map((e) => buyulu(e))).toEqual([false, true, true, true]);
    expect(buyulu(1, ATES)).toBe(true);
  });

  it('el doldurmaz: Grapple, Somatic büyü, Martial Arts ve kol kalkanı', () => {
    const r = glargin(5, giy(5, ATES, { itemNames: [eldiven(5), nm('folding-buckler-l5'), nm('spell-wand-l5')] }));
    expect(ellerBos(r.c('A'))).toBe(true);
    expect(r.hata({ type: 'grapple', actorId: 'A', targetId: 'B' } as Command)).toBeNull();
    const m = monk(5, giy(5)), y = monk(5, { weapons: [], itemNames: [] });
    expect(m.c('A').bonusStrike).toBeDefined();
    expect([m.c('A').ac, m.c('A').speed, m.hata({ type: 'grapple', actorId: 'A', targetId: 'B' } as Command)]).toEqual([y.c('A').ac, y.c('A').speed, null]);
    const b = glargin(5, giy(5), { hero: { ...buyucu('Eldritch Blast'), level: 5 } });
    expect(b.hata({ type: 'cast_spell', actorId: 'A', spellName: 'Eldritch Blast', targetId: 'B' } as Command)).toBeNull();
  });
});

describe('uyum ve sınıf şartı', () => {
  const yok = (r: R, y: R) => {
    expect(r.c('A').eldiven).toBeUndefined();
    expect([yumruk(r), r.c('A').bonusStrike, r.c('A').itemHits?.some((h) => h.bound === Y) ?? false]).toEqual([yumruk(y), y.c('A').bonusStrike, false]);
  };
  it('uyum isteyen evrede uyum yoksa bonus ve taş çalışmaz; uyumla çalışır', () => {
    const it = items.find((i) => i.name === eldiven(5))!;
    const uyumlu = items.filter((i) => i.attunement && !i.uyumSinif && !i.uyumKosul && !i.requires && !kusanmaTuru(i) && !i.muhur).slice(0, 3).map((i) => i.name);
    it.attunement = true;
    try {
      const p = giy(5, ATES, { itemNames: [...uyumlu, eldiven(5)] });
      expect(activeItemNames(ucSheet('monk', OH, 5, p))).not.toContain(eldiven(5));
      yok(monk(5, p), monk(5, { ...p, itemNames: uyumlu, yuvalar: {} }));
      expect(monk(5, giy(5, ATES)).c('A').eldiven?.bonus).toBe(2);
    } finally { it.attunement = false; }
  });
  it('Monk değilse ve Warlock Glargin değilse işlemez; her Monk alt sınıfında işler', () => {
    for (const [c, alt] of [['fighter', 'champion'], ['warlock', 'imza_astrolog']] as const) yok(ucSahne(c, alt, 5, { sheet: giy(5, ATES) }), ucSahne(c, alt, 5, { sheet: { weapons: [], itemNames: [] } }));
    for (const alt of ['imza_bilge', 'keskinlik-disiplini', OH]) expect(ucSahne('monk', alt, 5, { sheet: giy(5) }).c('A').eldiven?.bonus, alt).toBe(2);
  });
});

describe('Wild Shape ve Polymorph', () => {
  const mk = (p: P) => monk(5, p, { dost: buyucu('Polymorph') });
  it('Polymorph: biçimde bonus ve taş yok, bitince aynen geri gelir', () => {
    const r = mk(giy(5, ATES)), y = mk({ weapons: [], itemNames: [] }), once = r.c('A');
    for (const x of [r, y]) { x.sira('C'); x.do({ type: 'cast_spell', actorId: 'C', spellName: 'Polymorph', targetId: 'A', slotLevel: 4 } as Command, high); }
    const a = r.c('A');
    expect(a.shape?.polymorph).toBe(true);
    expect([a.bonusStrike, a.weaponOptions, a.attacks]).toEqual([y.c('A').bonusStrike, y.c('A').weaponOptions, y.c('A').attacks]);
    r.sira('A');
    const ek = (o: AttackOption) => vurus(r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: o } as Command, high))[0]!.extra?.some((x) => x.type === 'fire') ?? false;
    expect(ek({ ...once.weaponOptions.find((o) => o.weaponId === Y)! })).toBe(false);
    r.koy('A', { tempHp: 0 });
    r.do({ type: 'end_turn', actorId: 'A' } as Command, low);
    const s = r.c('A');
    expect(s.shape).toBeUndefined();
    expect([s.bonusStrike, s.weaponOptions, s.eldiven]).toEqual([once.bonusStrike, once.weaponOptions, once.eldiven]);
    expect(replay(r.events)).toEqual(r.state);
  });
  it('Wild Shape (Monk / Druid): bonus vuruşu eldivensiz, bırakınca eldivenli', () => {
    const cs = (p: P) => syncClassFields({ ...ucSheet('monk', OH, 9), ...p, wildShapeForms: ['wolf'], classes: [{ classId: 'monk', subclassId: OH, level: 5 }, { classId: 'druid', level: 4 }] } as CharacterSheet);
    const r = monk(9, cs(giy(5, ATES))), y = monk(9, cs({ weapons: [], itemNames: [] })), once = r.c('A').bonusStrike;
    for (const x of [r, y]) x.do({ type: 'wild_shape', actorId: 'A', form: 'wolf' } as Command, high);
    expect(r.c('A').shape).toBeDefined();
    expect(r.c('A').bonusStrike).toEqual(y.c('A').bonusStrike);
    expect(once!.attackBonus).toBe(r.c('A').bonusStrike!.attackBonus + 2);
    r.taze();
    r.do({ type: 'wild_shape', actorId: 'A' } as Command, high);
    expect(r.c('A').bonusStrike).toEqual(once);
  });
});

describe('başka eşyayla birlikte: aynı türden bonus toplanmaz, büyük olan geçer', () => {
  const B = (p: P, evre?: number, tas?: string) => { const e = evre ? giy(evre, tas) : {}; return monk(11, { weapons: [], ...p, ...(e.yuvalar ? { yuvalar: { ...p.yuvalar, ...e.yuvalar } } : {}), itemNames: [...(p.itemNames ?? []), ...(evre ? [eldiven(evre)] : [])] }); };
  const kisa = (r: R) => { const e = vurus(r.do(saldir(r), high))[0]!; return { toplam: e.total, hasar: e.rawDamage + (e.extra ?? []).filter((x) => x.type === e.damageType).reduce((n, x) => n + x.raw, 0) }; };
  const arti = (a: ReturnType<typeof kisa>, n: number, h = n) => ({ toplam: a.toplam + n, hasar: a.hasar + h });
  const yalin = () => kisa(B({}));

  it('dövüş sargısı +1 ile eldiven +2: +2; ayak sargısı +2 ile eldiven +1: +2', () => {
    const sargi = (id: string, evre?: number) => { const s = kusan(ucSheet('monk', OH, 11, { weapons: [], itemNames: [] }), nm(id)); return monk(11, evre ? kusan(s, eldiven(evre)) : s); };
    for (const [id, evre, beklenen] of [['dryleaf-handwraps', 5, 2], ['gale-footwraps', 2, 2], ['gale-footwraps', 7, 3]] as const) {
      const [a, b] = [sargi(id), sargi(id, evre)], kendi = items.find((i) => i.id === id)!.bonus!.weapon!;
      expect(b.c('A').eldiven?.bonus, id).toBe(items.find((i) => i.name === eldiven(evre))!.bonus!.unarmed);
      expect(yumruk(b).attackBonus - yumruk(a).attackBonus, id).toBe(beklenen - kendi);
      expect(averageDamage(yumruk(b).damage) - averageDamage(yumruk(a).damage), id).toBe(beklenen - kendi);
    }
  });
  it('bütün silahlara +1 veren eldiven (Dexterous Silk Gloves) ve sabit hasar veren sandalet', () => {
    // İpek eldiven DEX'i 18 yapar: fark yalnız +1 saldırı olsun diye kahramanın DEX'i zaten 18.
    const dex = { baseScores: { str: 10, dex: 18, con: 14, int: 10, wis: 10, cha: 16 } }, ipek = { ...dex, itemNames: [nm('dexterous-silk-gloves')] }, sandalet = { itemNames: [nm('windstep-sandals')] };
    expect(kisa(B(ipek))).toEqual(arti(kisa(B(dex)), 1, 0));
    expect(kisa(B(ipek, 5))).toEqual(arti(kisa(B(dex)), 2));
    expect(kisa(B(sandalet))).toEqual(arti(yalin(), 0, 1));
    expect(kisa(B(sandalet, 5))).toEqual(arti(yalin(), 2));
    // 1. evrenin bonusu yok: öteki eşyanınki aynen.
    expect(kisa(B(sandalet, 1))).toEqual(arti(yalin(), 0, 1));
  });
  it('aynı türden ek zar taşla toplanmaz, başka türden zar kalır', () => {
    const turler = (r: R) => (vurus(r.do(saldir(r), high))[0]!.extra ?? []).map((x) => `${x.rolls.length}${x.type}`).sort();
    const ates = { itemNames: [nm('blazing-fist-gauntlets')] }, ruh = { itemNames: [nm('soulcatcher-gauntlets')] };
    expect(turler(B(ates))).toEqual(['1fire']);
    expect(turler(B(ates, 5, ATES))).toEqual(['1fire']);
    expect(turler(B(ates, 5, 'cracked-elemental-stone-cold'))).toEqual(['1cold', '1fire']);
    expect(turler(B(ruh, 5, 'cracked-elemental-stone-force'))).toEqual(['1force']);
    expect(turler(B(ruh, 5, ATES))).toEqual(['1fire', '1force']);
  });
  it('sargının taşı ile eldivenin taşı: yalnız büyük olan', () => {
    const s = { ...kusan(ucSheet('monk', OH, 11, { weapons: [], itemNames: [] }), nm('gale-footwraps')) };
    const kur = (e: string, f: string) => monk(11, { ...kusan(s, eldiven(5)), yuvalar: { [AILE]: [e], 'gale-footwraps': [f] } });
    const host = socketHosts(kusan(s, eldiven(5)));
    const ek = (r: R) => (vurus(r.do(saldir(r), high))[0]!.extra ?? []).map((x) => x.type);
    // Aynı yeri paylaşan iki eşyadan yalnız taşı takılan çalışır; ayrı yerdeyse büyüğü işler.
    expect(host.some((h) => h.silah === Y)).toBe(true);
    expect(ek(kur('awakened-elemental-stone-cold', ATES))).toEqual(['cold']);
  });
  it('veri: silahsız vuruşa ek element zarı veren hiçbir eşya en küçük taştan büyük değil', () => {
    const en = averageDamage(aileler.tasHasari['1']);
    for (const i of items) if (i.onHit?.weaponId === Y) expect(averageDamage(i.onHit.dice), i.id).toBeLessThanOrEqual(en);
    for (const i of items) for (const v of Object.values((i.paket ?? {}) as Record<string, { ozellikler?: Array<{ bag?: string; ilkeller: Array<Record<string, unknown>> }> }>)) for (const o of v.ozellikler ?? []) {
      if (o.bag === 'silahsiz') for (const p of o.ilkeller) if (p.tur === 'ekHasar' && /\dd\d/.test(String(p.zar))) expect(averageDamage(String(p.zar)), i.id).toBeLessThanOrEqual(en);
    }
  });
});

describe('yapay zekâ ve önizleme', () => {
  it('yapay zekâ: eldivenli Open Hand Monk ve Glargin silahsız vurur', () => {
    for (const r of [monk(5, { ...giy(5, ATES), weapons: [{ name: 'Dagger' }] }), glargin(5, giy(5, ATES))]) {
      const c = chooseCommand(r.state);
      expect(c?.type === 'attack' && c.option.weaponId).toBe(Y);
    }
  });
  it('yapay zekâ: bonussuz 1. evrede bile taşlı yumruk, aynı zarlı taşsız silahın önünde', () => {
    const sec = (p: P) => { const c = chooseCommand(monk(5, { ...p, weapons: [{ name: 'Shortsword' }] }).state); return c?.type === 'attack' ? c.option.weaponId : c?.type; };
    expect(sec(giy(1, ATES))).toBe(Y);
  });
  it('önizleme kartı bonusu ve taşı sayar', () => {
    const pv = (p: P) => { const r = monk(5, p, { foes: [{ id: 'B', ac: 18 }] }); return movePreview(r.state, saldir(r), contextFor(r.state, 'A'), emptyStore(), DEFAULT_SETTINGS).lines.find((l) => l.id === 'B')!; };
    const a = pv({ weapons: [], itemNames: [] }), b = pv(giy(5, ATES)), c = pv(giy(5));
    expect(c.hitP! - a.hitP!).toBeCloseTo(0.1);
    expect([c.damage.min - a.damage.min, b.damage.min - a.damage.min]).toEqual([2, 3]);
  });
  it('özet satırında ana saldırı silahsız vuruş', () => {
    expect(mainAttack(ucSheet('monk', OH, 5, giy(5)))).toContain('Unarmed Strike');
  });
});

describe('veri, donanım ve kuşanma', () => {
  it('7 evre: bonus, nadirlik, fiyat, kademe öbür ailelerle aynı; ana yer; uyumsuz; 7. evre dükkânda yok, Akın ödülünde var', () => {
    for (const e of aileler.evreler) {
      const i = items.find((x) => x.id === `${AILE}-l${e.evre}`)!, es = items.find((x) => x.id === `pact-blade-l${e.evre}`)!;
      expect([i.aile, i.evre, i.yer, i.eldiven, i.attunement, i.bonus?.unarmed ?? 0, i.katalog?.nadirlik, i.katalog?.fiyatGp]).toEqual([AILE, e.evre, 'ana', true, es.attunement, e.bonus, es.katalog?.nadirlik, es.katalog?.fiyatGp]);
      expect(i.bonus?.weapon).toBeUndefined();
      expect([kusanmaTuru(i), aileTabani(i)]).toEqual(['eldiven', undefined]);
      expect(yerlesim.dukkan.some((u) => u.id === i.id), i.id).toBe(e.evre !== 7);
    }
    expect([eldiven(7), items.find((i) => i.id === `${AILE}-l7`)!.katalog!.tr]).toEqual(['Starhunger Gauntlet', 'Aç Yıldız Eldiveni']);
    const son = items.find((i) => i.id === `${AILE}-l7`)!;
    expect([['monk', 'imza_bilge'], ['warlock', GLARGIN], ['warlock', 'imza_astrolog']].map(([c, alt]) => esyaUygun(ucSheet(c!, alt!, 17, { itemNames: [] }), son))).toEqual([true, true, false]);
  });
  it('hazır donanım: Glargin ve Open Hand eldivenle, öbür Monk ve Warlock aynı', () => {
    const ana = (c: string, alt: string, lv = 5) => onerilenTakim(ucSheet(c, alt, lv, { itemNames: [], weapons: [], invocations: c === 'warlock' ? ['pact-of-the-blade'] : [] })).ana?.aile;
    expect([ana('monk', OH), ana('warlock', GLARGIN), ana('monk', 'imza_bilge'), ana('monk', 'keskinlik-disiplini'), ana('warlock', 'muhterem')]).toEqual([AILE, AILE, 'wayfarer-staff', 'katana', 'arcane-staff']);
    const c0 = switchClass({ ...newCharacter('g'), buyuluOneri: true }, 'warlock');
    const g = applyReco({ ...c0, sheet: { ...c0.sheet, level: 5, subclassId: GLARGIN, invocations: ['pact-of-the-blade'] } }, 'kit').sheet;
    expect([g.itemNames.includes(eldiven(2)), g.pactWeapon ?? null]).toEqual([true, null]); // eldiven pakt silahı olmaz
    const s = ucSheet('monk', OH, 5, { itemNames: [] });
    expect(recommendedKit('monk', s, true).weapons).toEqual([{ name: 'Dagger' }]);
    expect(recommendedKit('monk', s).weapons).toEqual([{ name: 'Spear' }, { name: 'Dagger' }]);
  });
  it('ana yerde tek aile eşyası: eldiven takılınca asa çantaya, yeni evre eskisinin yerine; taşı yeni evreye geçer', () => {
    const s = kusan(kusan(ucSheet('monk', OH, 5, { itemNames: [] }), nm('wayfarer-staff-l3')), eldiven(3));
    expect([s.itemNames, s.canta]).toEqual([[eldiven(3)], [nm('wayfarer-staff-l3')]]);
    const y = kusan({ ...s, yuvalar: { [AILE]: [ATES] } }, eldiven(5));
    expect([y.itemNames, y.canta, y.yuvalar]).toEqual([[eldiven(5)], [nm('wayfarer-staff-l3'), eldiven(3)], { [AILE]: [ATES] }]);
    expect(kusanmaSatirlari(y).ustunde.map((x) => x.tur)).toContain('eldiven');
    expect(socketHosts(y).filter((h) => h.family === AILE).map((h) => [h.yer, h.tier, h.weapon, h.silah])).toEqual([['ana', 2, true, Y]]);
  });
});

describe('233 ve altı', () => {
  it('233 ile kurulan ya da 233 savaşına giren savaşçıda eldiven yok', () => {
    setDefaultRuleVersion(ELDIVEN_VERSION - 1);
    const eski = monk(5, giy(5, ATES), { surum: ELDIVEN_VERSION - 1 }), yalin = monk(5, { weapons: [], itemNames: [] }, { surum: ELDIVEN_VERSION - 1 });
    setDefaultRuleVersion(ELDIVEN_VERSION);
    const giren = monk(5, giy(5, ATES), { surum: ELDIVEN_VERSION - 1 });
    for (const r of [eski, giren]) {
      // Giyilen eşyanın adı ve ağırlığı kalır; kural alanlarının hepsi eldivensizle aynı.
      const { giyilen: _g, carried: _t, carryUsedLb: _l, ...c } = r.c('A'), { giyilen: _h, carried: _u, carryUsedLb: _m, ...y } = yalin.c('A');
      expect(c).toEqual(y);
      expect(vurus(r.do(saldir(r), high))[0]!.extra).toBeUndefined();
    }
  });
  it.each([['monk', OH], ['warlock', GLARGIN], ['fighter', 'champion']] as const)('%s: eldivensiz savaş 234 = 233 (yapay zekâ, üç tohum)', (c, alt) => {
    const oyna = (v: number, tohum: number) => {
      setDefaultRuleVersion(v);
      const r = ucSahne(c, alt, 7, { surum: v, sheet: { itemNames: [] }, foes: [{ id: 'B', hp: 60, maxHp: 60, saves: iyi }, { id: 'B2', hp: 60, maxHp: 60 }] }), rng = seededRng(tohum);
      for (let i = 0; i < 40 && r.state.status === 'active'; i++) r.do(chooseCommand(r.state) ?? ({ type: 'end_turn', actorId: r.state.order[r.state.turnIndex] } as Command), rng);
      return kurallar([r.state, r.events.slice(1)]);
    };
    for (const t of [1, 2, 3]) expect(oyna(ELDIVEN_VERSION, t)).toEqual(oyna(ELDIVEN_VERSION - 1, t));
  });
});
