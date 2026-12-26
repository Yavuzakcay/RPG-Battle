/**
 * Görev HEX-TAKIM (kural sürümü 214): Kaltakkıran ve Hex'in Paladin Zırhı kartındaki gibi (`harita/belgeler/METIN-DENETIM-2.md`
 * satır 26, 27, 28, 75, 76, 77). 213'de kurulan savaş eskisi gibi.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { items } from '../data';
import { ilkelErrors } from '../content/ilkelSema';
import { blankCharacter, characterIssues } from '../rules/builder';
import type { ReactionRequest } from '../rules/reactionChoice';
import { activeItemNames, attunementCount, type CharacterSheet } from '../rules/stats';
import { itemBag } from './paket/bag';
import { damageProfile } from './common';
import { setDefaultRuleVersion } from './create';
import { meleeOf } from './features';
import { HEX_TAKIM_VERSION } from './hexTakim214Surum';
import { esyaAdi, esyaSahnesi, guc, o, olay, zar, type Kahraman, type Kur, type Sahne, type Zarlar } from './metinKit';
import { CURRENT_RULES } from './ruleVersion';
import { applyEvents } from './reduce';
import { surfacesAt } from './surfaces';
import type { AttackOption, Combatant, Command } from './types';

const V = HEX_TAKIM_VERSION, ONCE = V - 1;
const KILIC = 'kaltakkirans-maw-chain-greatsword', ZIRH = 'kaltakkirans-paladin-armor';
const TASLAR = ['ember-core', 'frost-heart', 'storm-spire', 'resonance-seal', 'dissolution-drop', 'venom-essence', 'blinding-sun-shard', 'sepulcher-orb', 'whisper-crystal', 'void-fracture'];
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

const yuva = (n: number) => ({ yuvalar: { [ZIRH]: TASLAR.slice(0, n) } });
const kur = (v: number, k: Kahraman & { tas?: number; zirh?: boolean } = {}, x: Partial<Kur> = {}): Sahne => esyaSahnesi(k.zirh === false ? KILIC : [ZIRH, KILIC],
  { cls: 'paladin', level: 9, silah: 'Greatsword', ...k, sheet: { armorName: 'Plate Armor', silahBagi: { [esyaAdi(KILIC)]: 'Greatsword' }, weaponMasteries: ['greatsword'], ...yuva(k.tas ?? 0), ...k.sheet } }, { surum: v, ...x });
const satir = (r: Sahne, form: 'kilic' | 'zincir') => r.c('A').weaponOptions.find((q) => q.ikiForm?.form === form) as AttackOption;
/** Adaptif türü ve zincirin isabetini seçen karar; gerisi öneri. */
const sec = (tur?: string, zincir?: string) => (q: ReactionRequest) => {
  const l = q.info?.label ?? '';
  const id = /adaptif hasar türü/.test(l) ? tur : /zincirin isabeti/.test(l) ? zincir : undefined;
  return id ? { option: 'choice', choice: id } : q.suggested ?? null;
};
const vur = (r: Sahne, form: 'kilic' | 'zincir', hedef = 'B', z: Zarlar = {}) => {
  r.taze('A');
  const s = r.yap({ type: 'attack', actorId: 'A', targetId: hedef, option: satir(r, form) } as unknown as Command, zar(z));
  if (s.hata) throw new Error(s.hata);
  return s;
};
const ekler = (s: ReturnType<typeof vur>) => olay(s, 'attack_resolved').flatMap((e) => (e.extra ?? []).map((x) => `${x.type}:${x.rolls.length}`));
const UZAK = { place: { A: o(3, 3), B: o(5, 3), D: o(5, 5), C: o(1, 1) } };
const sarmal = (r: Sahne, id = 'B') => r.c(id).effects?.find((e) => e.sarmal214);
const sar = (r: Sahne, tur = 'fire', z: Zarlar = {}) => { r.taze('A'); const s = guc(r, `${KILIC}/o2`, { z: { kurtulma: 1, tepki: sec(tur), ...z } }); if (s.hata) throw new Error(s.hata); return s; };

describe('HEX-TAKIM: veri', () => {
  it('ilkeller şemadan geçer; formun ilkelleri 214ten önce yok', () => {
    const it0 = items.find((i) => i.id === KILIC) as unknown as { paket: { s136: { ozellikler: Array<{ id: string; ilkeller: Array<Record<string, unknown>> }> } } };
    const hepsi = it0.paket.s136.ozellikler;
    for (const f of hepsi) expect(ilkelErrors(f.ilkeller as never, `${KILIC}/${f.id}`, { kaynaklar: new Set(['y']), sinifKaynaklari: new Set(), yaratiklar: new Set() }), f.id).toEqual([]);
    for (const f of hepsi) for (const p of f.ilkeller) if (['kiskac', 'silahFormu'].includes(p.tur as string)) expect(p.surumMin).toBe(V);
  });
  it('213: tek Greatsword satırı, eski düğmeler; 214: iki form satırı', () => {
    const eski = kur(ONCE).c('A'), yeni = kur(V).c('A');
    expect(eski.weaponOptions.some((q) => q.ikiForm)).toBe(false);
    expect(eski.kilitliSilah).toBeUndefined();
    expect(yeni.weaponOptions.filter((q) => q.ikiForm).map((q) => [q.label, q.reachFt, q.mastery])).toEqual([['Kaltakkıran (Kilitli Kılıç)', 5, 'graze'], ['Kaltakkıran (Açık Zincir)', 15, 'topple']]);
  });
});

describe('1. Zırha Kilitli Bağ', () => {
  it('zırhsız kılıç kullanılmaz: satır yok, düğme ve komut nedeniyle reddedilir; 213 kullanır', () => {
    const r = kur(V, { zirh: false }), a = r.c('A');
    expect(a.weaponOptions.some((q) => q.ikiForm || q.weaponId?.includes(KILIC))).toBe(false);
    expect(a.kilitliSilah?.secenekler).toHaveLength(2);
    const neden = /yalnız Hex'in Paladin Zırhı giyiliyken/;
    for (const g of ['o1-2', 'o2']) expect(guc(r, `${KILIC}/${g}`).hata).toMatch(neden);
    expect(r.yap({ type: 'attack', actorId: 'A', targetId: 'B', option: a.kilitliSilah!.secenekler[0]! } as Command).hata).toMatch(neden);
    expect(kur(ONCE, { zirh: false }).c('A').weaponOptions.some((q) => !q.spell && q.weaponId !== 'unarmed-strike')).toBe(true);
  });
  it('+3 saldırı ve hasar; isabet üç fiziksel türden 1d6, 3 + STR en az dirençli olana; uyum yuvası istemez', () => {
    const r = kur(V, { B: { resistances: ['slashing', 'piercing'] } }), a = r.c('A'), k = satir(r, 'kilic');
    expect(k.damage).toBe(`1d6+${a.modifiers.str + 3}`);
    expect(k.attackBonus).toBe(a.modifiers.str + 4 + 3);
    const s = vur(r, 'kilic', 'B', { tepki: sec('fire') }), e = olay(s, 'attack_resolved')[0]!;
    expect([e.damageType, e.rawDamage]).toEqual(['bludgeoning', 3 + a.modifiers.str + 3]);
    expect(ekler(s).sort()).toEqual(['fire:2', 'piercing:1', 'slashing:1']);
    expect(items.find((i) => i.id === KILIC)!.attunement).toBe(false);
  });
  it('kritikte bütün zarlar iki kat', () => {
    expect(ekler(vur(kur(V), 'kilic', 'B', { saldiri: 20, tepki: sec('cold') })).sort()).toEqual(['bludgeoning:2', 'cold:4', 'piercing:2']);
  });
});

describe('2. Çift Form Geçişi', () => {
  it('kılıç 5 ft ve Graze; zincir 15 ft ve Topple ya da 5 ft çekme', () => {
    const uzak = kur(V, {}, UZAK);
    expect(uzak.yap({ type: 'attack', actorId: 'A', targetId: 'B', option: satir(uzak, 'kilic') } as Command, zar()).hata).toBeTruthy();
    const iska = vur(kur(V), 'kilic', 'B', { saldiri: 1 });
    expect(olay(iska, 'mastery_applied').map((e) => e.mastery)).toEqual(['graze']);
    const t = vur(kur(V, {}, UZAK), 'zincir', 'B', { tepki: sec('fire', 'topple') });
    expect(olay(t, 'mastery_applied').map((e) => e.mastery)).toEqual(['topple']);
    const r = kur(V, {}, UZAK), c = vur(r, 'zincir', 'B', { tepki: sec('fire', 'cek') });
    expect(olay(c, 'mastery_applied')).toEqual([]);
    expect(r.c('B').pos).toEqual(o(4, 3));
    expect(ekler(c)).toContain('fire:1');
  });
  it('ustalığı seçilmemiş silahta Graze ve Topple yok, çekme var', () => {
    const r = kur(V, { sheet: { weaponMasteries: [], silahBagi: { [esyaAdi(KILIC)]: 'Greatsword' }, armorName: 'Plate Armor' } }, UZAK);
    expect(satir(r, 'zincir').mastery).toBeUndefined();
    const s = vur(r, 'zincir', 'B');
    expect(olay(s, 'mastery_applied')).toEqual([]);
    expect(r.c('B').pos).toEqual(o(4, 3));
  });
  it('form düğmesi bonus eylem; satırı seçmek serbest geçiş; fırsat saldırısının erişimi etkin formdan', () => {
    const r = kur(V, {}, UZAK);
    expect(meleeOf(r.c('A'))?.reachFt).toBe(5);
    expect(guc(r, `${KILIC}/o1-1`).hata).toMatch(/zaten bu formda/);
    expect(guc(r, `${KILIC}/o1-2`).hata).toBeUndefined();
    expect(r.c('A').economy.bonus).toBe(true);
    expect(meleeOf(r.c('A'))?.reachFt).toBe(15);
    r.yama('B', { pos: o(4, 3) });
    vur(r, 'kilic');
    expect(meleeOf(r.c('A'))?.reachFt).toBe(5);
    expect(r.c('A').economy.bonus).toBe(false);
  });
  it('adaptif tür sorulur; öneri hedefin zayıf, yoksa dirençsiz olduğu tür (yapay zekâ öneriyi alır)', () => {
    const sorulan: ReactionRequest[] = [];
    vur(kur(V), 'kilic', 'B', { sorulan });
    expect(sorulan.find((q) => /adaptif/.test(q.info?.label ?? ''))?.options[0]?.choices).toHaveLength(10);
    const oneri = (B: Partial<Combatant>) => ekler(vur(kur(V, { B }), 'kilic', 'B', { tepki: (q) => q.suggested ?? null })).at(-1);
    expect(oneri({ vulnerabilities: ['thunder'] })).toBe('thunder:2');
    expect(oneri({ immunities: ['fire'], resistances: ['cold'] })).toBe('lightning:2');
  });
});

describe('3. Boğucu Kıskaç ve Zaaf Akımı', () => {
  it('saldırı zarı tutmazsa kurtulma yok; tutar ve DC 18 geçilirse sarmal yok', () => {
    const r = kur(V, {}, UZAK), s = sar(r, 'fire', { saldiri: 1 });
    expect([olay(s, 'attack_resolved')[0]!.hit, olay(s, 'save_resolved').length, sarmal(r)]).toEqual([false, 0, undefined]);
    const r2 = kur(V, { B: { saves: { str: -5, dex: 9, con: 0, int: 0, wis: 0, cha: 0 } } }, UZAK), s2 = sar(r2, 'fire', { kurtulma: 10 });
    expect(olay(s2, 'save_resolved').map((e) => [e.ability, e.dc, e.success])).toEqual([['dex', 18, true]]);
    expect(sarmal(r2)).toBeUndefined();
  });
  it('geçemeyen Restrained olur, türe zayıflık alır, direnci kırılır, altı yüzeye döner, tur başı 2d6', () => {
    const r = kur(V, { B: { resistances: ['cold'] } }, UZAK);
    sar(r, 'cold');
    const b = r.c('B');
    expect(b.conditions).toContain('Restrained');
    const p = damageProfile(b);
    expect([p.resistances.includes('cold'), p.vulnerabilities.includes('cold')]).toEqual([false, true]);
    expect(surfacesAt(r.state, b.pos!).map((z) => z.surface)).toEqual(['ice']);
    expect(r.c('A').resources[Object.keys(r.c('A').resources).find((k) => k.includes(KILIC))!]).toBe(1);
    const tick = r.turaGel('B', zar()).find((e) => e.type === 'effect_tick' && e.targetId === 'B') as { damageRolls: number[]; appliedDamage: number };
    expect([tick.damageRolls.length, tick.appliedDamage]).toEqual([2, 12]);
    // Kaçış: eylemle DC 18.
    expect(r.yap({ type: 'escape', actorId: 'B' } as Command, zar({ kontrol: 20 })).hata).toBeUndefined();
    expect([sarmal(r), r.c('B').conditions.includes('Restrained')]).toEqual([undefined, false]);
  });
  it('karşılığı olmayan türde yüzey değişmez; Restrained bağışığı sarmalanmaz', () => {
    const r = kur(V, {}, UZAK); sar(r, 'psychic');
    expect([!!sarmal(r), surfacesAt(r.state, r.c('B').pos!).length]).toEqual([true, 0]);
    const r2 = kur(V, { B: { effects: [{ id: 'bagisik', name: 'x', sourceId: 'B', immune: ['Restrained'] }] as never } }, UZAK); sar(r2, 'fire');
    expect(sarmal(r2)).toBeUndefined();
  });
  it('sarmaldaki hedefe zincir 2d6; başkasına vurmak ya da kılıca dönmek sarmalı bırakır; uzaklaşınca çözülür', () => {
    const r = kur(V, {}, UZAK); sar(r, 'fire');
    expect(ekler(vur(r, 'zincir', 'B', { tepki: sec('cold', 'topple') }))).toContain('cold:2');
    expect(sarmal(r)).toBeTruthy();
    vur(r, 'zincir', 'D', { tepki: sec('cold', 'topple') });
    expect([sarmal(r), r.c('B').conditions.includes('Restrained')]).toEqual([undefined, false]);
    const r2 = kur(V, {}, UZAK); sar(r2, 'fire'); r2.taze('A');
    guc(r2, `${KILIC}/o1-1`);
    expect(sarmal(r2)).toBeUndefined();
    const r3 = kur(V, {}, UZAK); sar(r3, 'fire');
    r3.yama('B', { pos: o(9, 3) }); r3.son();
    expect(sarmal(r3)).toBeUndefined();
  });
  it('Jiletli Geri Çekiş yalnız sarmaldakine: 2d6, 10 ft çekme, Prone; zincir kılıca döner', () => {
    const r = kur(V, {}, { place: { A: o(3, 3), B: o(6, 3), D: o(12, 7), C: o(1, 1) } });
    r.yama('B', { conditions: ['Restrained'] });
    expect(guc(r, `${KILIC}/o3`).hata).toMatch(/koşul/);
    r.yama('B', { conditions: [] });
    sar(r, 'force'); r.taze('A');
    const s = guc(r, `${KILIC}/o3`, { z: { kurtulma: 1 } });
    expect(s.hata).toBeUndefined();
    expect([r.c('B').pos, r.c('B').conditions, sarmal(r), meleeOf(r.c('A'))?.reachFt]).toEqual([o(4, 3), ['Prone'], undefined, 5]);
  });
});

describe('4. Taş Yankısı', () => {
  it('seçilen tür zırhtaki taşla eşleşirse kılıçta ve sarmalda 3d6; zincirin 1d6sı değişmez', () => {
    expect(ekler(vur(kur(V, { tas: 1 }), 'kilic', 'B', { tepki: sec('fire') }))).toContain('fire:3');
    expect(ekler(vur(kur(V, { tas: 1 }), 'kilic', 'B', { tepki: sec('cold') }))).toContain('cold:2');
    const r = kur(V, { tas: 1 }, UZAK);
    expect(ekler(vur(r, 'zincir', 'B', { tepki: sec('fire', 'topple') }))).toContain('fire:1');
    sar(r, 'fire');
    expect(sarmal(r)?.ongoing?.dice).toBe('3d6');
    expect(ekler(vur(r, 'zincir', 'B', { tepki: sec('fire', 'topple') }))).toContain('fire:3');
  });
});

describe('5. Uyum bedeli', () => {
  const U = ['Ring of Protection', 'Cloak of Protection'];
  const sayfa = (tas: number, ek: number): CharacterSheet => ({ ...blankCharacter('x').sheet, name: 'X', classId: 'paladin', level: 5, armorName: 'Plate Armor', itemNames: [...U.slice(0, ek), esyaAdi(ZIRH)], ...yuva(tas) } as CharacterSheet);
  it('0–4 taşta 1, 5–9 taşta 2, 10 taşta 3 yuva', () => {
    expect([0, 4, 5, 9, 10].map((n) => { const s = sayfa(n, 0); return attunementCount(s.itemNames, s); })).toEqual([1, 1, 2, 2, 3]);
  });
  it('taşan kayıt bozulmaz: zırh çalışır, öteki uyumlu eşya etkisiz; oluşturucu sorun bildirir', () => {
    const s = sayfa(10, 2), acik = activeItemNames(s);
    expect([acik.includes(esyaAdi(ZIRH)), ...U.slice(0, 2).map((n) => acik.includes(n))]).toEqual([true, false, false]);
    expect(activeItemNames(sayfa(5, 2)).filter((n) => U.includes(n))).toEqual([U[0]]);
    const sorun = (x: CharacterSheet) => characterIssues({ ...blankCharacter('x'), sheet: x }).filter((q) => q.step === 'equipment').map((q) => q.text).join(' ');
    expect(sorun(s)).toMatch(/5/);
    expect(sorun(s)).not.toBe(sorun(sayfa(10, 0)));
  });
  it('213de kurulan savaşçıda bedel 1', () => {
    const kac = (v: number) => { setDefaultRuleVersion(v); return esyaSahnesi([ZIRH], { cls: 'paladin', sheet: { itemNames: [...U.slice(0, 2), esyaAdi(ZIRH)], armorName: 'Plate Armor', ...yuva(10) } }, { surum: v }).c('A'); };
    expect(kac(ONCE).ac - kac(V).ac).toBe(2);
  });
});

describe('6. Kalıcı Kaynaşma', () => {
  it('on taşın her gücü (temel etki ve Savaş Sanatı) zırhtan da, tek başına taşınınca olduğu gibi yüklenir', () => {
    const a = kur(V, { tas: 10 }).c('A');
    const gucler = (key: string) => a.paket!.ozellikler.filter((f) => f.key.startsWith(`esya:${key}/`)).map((f) => `${f.key} ${f.ilkeller.length}`).sort();
    for (const t of TASLAR) {
      const tek = itemBag([esyaAdi(t)], V)!.bag.ozellikler.map((f) => `${f.key} ${f.ilkeller.length}`).sort();
      expect(tek.length, t).toBeGreaterThan(0);
      expect(gucler(t).map((x) => x.split(' ')[0]), t).toEqual(tek.map((x) => x.split(' ')[0]));
      const kart = items.find((i) => i.id === t) as unknown as { katalog: { ozellikler: Array<{ oyuncuNotu?: string; durum: string }> } };
      expect(kart.katalog.ozellikler.every((q) => !q.oyuncuNotu && q.durum === 'calisir'), t).toBe(true);
    }
  });
});

it('sonraki tur ve yeniden oynatma: olaylar başlangıca uygulanınca aynı durum', () => {
  const r = kur(V, { tas: 3 }, UZAK), once = r.state;
  expect(guc(r, `${KILIC}/o2`, { z: { kurtulma: 1, tepki: sec('fire') } }).hata).toBeUndefined();
  r.son(zar({ kurtulma: 1 })); r.turaGel('A', zar({ kurtulma: 1 }));
  expect(JSON.stringify(applyEvents(once, r.events))).toBe(JSON.stringify(r.state));
  expect(r.c('B').hp).toBeLessThan(300);
});
