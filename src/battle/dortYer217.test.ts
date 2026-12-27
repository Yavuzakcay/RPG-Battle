/**
 * Görev TAS-VE-DORT-YER (kural sürümü 217): dört taş yeri. Taş yalnız kendi silahının isabetine işler, her isabette; küçük asa (büyü
 * saldırısı eki, yarım siper, taşı turda bir); kalkanda Sv.3 bağışıklık; eski savaşta eski kural; kaldırılan İlkel taşların geçişi.
 */
import { afterEach, describe, expect, it } from 'vitest';
import yuvaVeri from '../../data/yuva-kurallari.json';
import { items } from '../data';
import { kusan, kusanmaGecisi } from '../rules/kusanma';
import { eskiTasGecisi, socketHosts, STONE_IDS, stoneOf } from '../rules/sockets';
import { attunementCount, type CharacterSheet } from '../rules/stats';
import { newCharacter } from '../rules/builder';
import { damageProfile } from './common';
import { combatantFromSheet, setDefaultRuleVersion } from './create';
import { DORT_YER_VERSION } from './dortYerSurum';
import { buyucu, esyaSahnesi, isabet, o, zar, type Sahne } from './metinKit';
import { CURRENT_RULES } from './ruleVersion';
import { FRESH_ECONOMY } from './types';

const V = DORT_YER_VERSION, ONCE = V - 1;
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));
const ad = (id: string) => items.find((i) => i.id === id)!.name;
const boss = (tur: string) => STONE_IDS.find((id) => stoneOf(id)!.tur === tur && stoneOf(id)!.kademe === 3)!;
const kisi = (p: Partial<CharacterSheet>, ...takilan: string[]): CharacterSheet => takilan.map(ad).reduce((s, n) => kusan(s, n), { ...newCharacter('d').sheet, name: 'Dört', classId: 'fighter', raceId: 'human', lineageId: undefined, level: 17,
  baseScores: { str: 18, dex: 14, con: 14, int: 10, wis: 10, cha: 14 }, armorName: 'Chain Mail', shield: false, weapons: [], ...p } as CharacterSheet);

describe('silahtaki taş', () => {
  it('30 taş: 10 tür × 3 seviye; İlkel taş hiçbir listede yok', () => {
    const say = (k: number) => STONE_IDS.filter((id) => stoneOf(id)!.kademe === k).length;
    expect([STONE_IDS.length, say(1), say(2), say(3)]).toEqual([30, 10, 10, 10]);
    const eski = Object.entries(yuvaVeri.eskiTaslar.kayitlar as Record<string, { ad: string }>);
    expect(eski).toHaveLength(10);
    for (const [id, x] of eski) expect(items.some((i) => i.id === id || i.name === x.ad), id).toBe(false);
  });
  it('yalnız kendi silahına: ana kılıcın ateşi çakrama, çakramın soğuğu kılıca geçmez; Sv.3 her isabette +2d8', () => {
    const s = { ...kisi({ yuvalar: undefined }, 'chakram-l7', 'knight-sword-l7'), yuvalar: { 'knight-sword': [boss('fire')], chakram: [boss('cold')] } };
    const r = esyaSahnesi([], { cls: 'fighter', level: 17, sheet: s }, { surum: V });
    const vurus = (aile: string) => {
      const n = ad(`${aile}-l7`), opt = r.c('A').weaponOptions.find((q) => q.label.startsWith(n) && !q.ranged) ?? r.c('A').weaponOptions.find((q) => q.label.startsWith(n))!;
      r.yama('A', { economy: FRESH_ECONOMY });
      const y = r.yap({ type: 'attack', actorId: 'A', targetId: 'B', option: opt }, zar({ saldiri: 19 }));
      expect(y.hata, n).toBeUndefined();
      return (isabet(y)[0] as { extra?: Array<{ type: string; dice?: string; applied: number }> }).extra?.filter((e) => ['fire', 'cold'].includes(e.type)).map((e) => `${e.type}:${e.applied}`) ?? [];
    };
    // Aynı turda ikinci isabet de alır (turda bir değil): 2d8 orta zar 4 + 4.
    expect([vurus('knight-sword'), vurus('knight-sword'), vurus('chakram')]).toEqual([['fire:8'], ['fire:8'], ['cold:8']]);
  });
  it('kalkanda Sv.3: o türe bağışıklık; kalkanda ve silahta Savaş Sanatı düğmesi yok', () => {
    const s = { ...kisi({}, 'knight-sword-l7', 'knight-shield-l7'), yuvalar: { 'knight-shield': [boss('fire')], 'knight-sword': [boss('cold')] } };
    const c = combatantFromSheet(s, { id: 'A', ownerId: 'p1' });
    expect([damageProfile(c).immunities.includes('fire'), damageProfile(c).immunities.includes('cold')]).toEqual([true, false]);
    expect((c.features ?? []).filter((f) => f.key.includes(boss('fire')) || f.key.includes(boss('cold')))).toEqual([]);
  });
});

describe('dört yer', () => {
  it('bir ana, bir yan ve bir kalkan birlikte; aynı yere ikincisi öncekini çantaya gönderir; aile eşyası uyum harcamaz', () => {
    let s = kisi({}, 'chakram-l6', 'knight-sword-l6', 'knight-shield-l6');
    expect(socketHosts(s).map((h) => [h.yer, h.tier])).toEqual([['govde', 3], ['kalkan', 2], ['ana', 2], ['yan', 2]]);
    expect(attunementCount(s.itemNames, s)).toBe(0);
    s = kusan(s, ad('boomerang-l6'));
    expect([s.itemNames.includes(ad('chakram-l6')), s.canta]).toEqual([false, expect.arrayContaining([ad('chakram-l6')])]);
    expect(socketHosts(s).map((h) => h.family).filter(Boolean)).toEqual(['knight-shield', 'knight-sword', 'boomerang']);
  });
  it('yan silah iki elli silahla da kuşanılır; ikisi de saldırı seçeneği', () => {
    const s = kisi({ classId: 'paladin' }, 'chakram-l4', 'oath-greatsword-l4');
    const c = combatantFromSheet(s, { id: 'A', ownerId: 'p1' });
    for (const id of ['chakram-l4', 'oath-greatsword-l4']) expect(c.weaponOptions.some((q) => q.label.startsWith(ad(id))), id).toBe(true);
  });
  it('giyilen zırhın yuvası seviyeyle büyür; daha iyi yuvası olan zırh geri gitmez', () => {
    const k = (level: number, zirh?: string) => socketHosts(kisi({ level }, ...(zirh ? [zirh] : []))).find((h) => h.yer === 'govde')!.tier;
    expect([4, 5, 10, 11, 16, 17].map((n) => k(n))).toEqual([1, 1, 1, 2, 2, 3]);
    expect([5, 11, 17].map((n) => k(n, 'twilight-leather'))).toEqual([2, 2, 3]);
  });
  it("Hex'in zırhı zırh yerini kaplar, 10 yuvası ayrı; öteki üç yer durur", () => {
    const s = { ...kisi({ classId: 'paladin' }), itemNames: [ad('kaltakkirans-paladin-armor'), ad('knight-sword-l7')], shield: true, kusanma: 1 } as CharacterSheet;
    expect(socketHosts(s).map((h) => [h.yer, h.slots, !!h.permanent])).toEqual([['govde', 10, true], ['kalkan', 1, false], ['ana', 1, false]]);
  });
});

describe('küçük asa', () => {
  const kur = (evre: number, surum = V, tas?: string): Sahne => {
    const s = kisi({ classId: 'warlock', armorName: 'Zırhsız', weapons: [{ name: 'Dagger' }] }, `spell-wand-l${evre}`);
    const r = esyaSahnesi([], { cls: 'warlock', level: 17, sheet: { ...s, ...(tas ? { yuvalar: { 'spell-wand': [tas] } } : {}) } }, { surum });
    r.yama('A', { ...buyucu(['Guiding Bolt', 'Eldritch Blast']), spellAttack: r.c('A').spellAttack, level: 4 });
    return r;
  };
  it('evrenin eki yalnız büyü saldırısına; Wand of the War Mage ile toplanmaz', () => {
    const c = (...l: string[]) => combatantFromSheet(kisi({ classId: 'warlock', armorName: 'Zırhsız', itemNames: l.filter((x) => !x.startsWith('spell')).map(ad) }, ...l.filter((x) => x.startsWith('spell'))), { id: 'A', ownerId: 'p1' });
    const duz = c();
    expect([1, 2, 3, 4, 5, 6, 7].map((e) => c(`spell-wand-l${e}`).spellAttack! - duz.spellAttack!)).toEqual([0, 1, 1, 1, 2, 2, 3]);
    expect(c('spell-wand-l7').spellSaveDc).toBe(duz.spellSaveDc);
    const wm = items.find((i) => i.name === 'Wand of the War Mage, +2')!.id;
    expect([c(wm).spellAttack! - duz.spellAttack!, c(wm, 'spell-wand-l4').spellAttack! - duz.spellAttack!, c(wm, 'spell-wand-l7').spellAttack! - duz.spellAttack!]).toEqual([2, 2, 3]);
  });
  it('yarım siperi yok sayar (217); taşı büyü saldırısı isabetine turda bir kez', () => {
    const at = (r: Sahne) => { r.taze('A'); return r.yap({ type: 'cast_spell', actorId: 'A', spellName: 'Eldritch Blast', targetId: 'D' } as never, zar({ saldiri: 19 })); };
    // C, A ile D'nin arasında: yarım siper.
    const ac = (surum: number) => { const r = kur(4, surum); r.yama('B', { pos: o(4, 3) }); r.yama('D', { pos: o(6, 3), ac: 12 }); const y = at(r); expect(y.hata).toBeUndefined(); return (isabet(y)[0] as { targetAc?: number }).targetAc; };
    expect([ac(ONCE), ac(V)]).toEqual([14, 12]);
    const r = kur(7, V, boss('fire')), ek = (y: ReturnType<typeof at>) => (isabet(y) as Array<{ extra?: Array<{ type: string }> }>).flatMap((e) => (e.extra ?? []).filter((x) => x.type === 'fire'));
    const tur = r.c('A').traitTurns;
    expect(ek(at(r))).toHaveLength(1);
    const isaret = r.c('A').traitTurns;
    r.yama('A', { economy: FRESH_ECONOMY });
    const iki = r.yap({ type: 'cast_spell', actorId: 'A', spellName: 'Eldritch Blast', targetId: 'D' } as never, zar({ saldiri: 19 }));
    expect([iki.hata, ek(iki).length, JSON.stringify(isaret) !== JSON.stringify(tur)]).toEqual([undefined, 0, true]);
  });
});

describe('İlkel taşlı eski kayıt', () => {
  const ILKEL = 'primal-elemental-stone-fire', ilkelAd = yuvaVeri.eskiTaslar.kayitlar[ILKEL].ad, uyanmis = 'awakened-elemental-stone-fire';
  it('aynı türün boss taşına döner, yuvadaki yerinde; o taş varsa Uyanmış taş; ikinci geçiş aynı nesne', () => {
    const s = { ...kisi({}, 'knight-sword-l7'), yuvalar: { 'knight-sword': [ILKEL] } };
    const a = eskiTasGecisi(s);
    expect(a.yuvalar).toEqual({ 'knight-sword': [boss('fire')] });
    expect(eskiTasGecisi(a)).toBe(a);
    expect(eskiTasGecisi({ ...s, yuvalar: { 'knight-sword': [ILKEL], 'kaltakkirans-paladin-armor': [boss('fire')] } }).yuvalar!['knight-sword']).toEqual([uyanmis]);
    expect(eskiTasGecisi({ ...s, yuvalar: undefined, canta: [ilkelAd, ad(boss('fire'))], itemNames: [...s.itemNames, ilkelAd] })).toMatchObject({ canta: [expect.anything(), ad(boss('fire'))] });
    expect(eskiTasGecisi({ itemNames: [], canta: [ilkelAd] }).canta).toEqual([ad(boss('fire'))]);
    for (const [id, x] of Object.entries(yuvaVeri.eskiTaslar.kayitlar as Record<string, { ad: string; tur: string }>)) expect(eskiTasGecisi({ itemNames: [], canta: [x.ad] }).canta, id).toEqual([ad(boss(x.tur))]);
  });
  it('kayıtlı karakter: taş kaybolmaz, savaşa boss taşıyla girer; aynı yerdeki ikinci taş çantaya', () => {
    const eski = { ...kisi({}, 'knight-sword-l7'), yuvalar: { 'knight-sword': [ILKEL] } };
    const g = kusanmaGecisi([{ sheet: eski }]).list[0]!.sheet;
    expect(g.yuvalar).toEqual({ 'knight-sword': [boss('fire')] });
    expect(combatantFromSheet(eski, { id: 'A', ownerId: 'p1' }).itemHits?.filter((h) => h.type === 'fire').map((h) => h.dice)).toEqual(['2d8']);
    // Eskiden iki aile silahı da taşlıydı: aynı yerden biri kalır, ötekinin taşı çantaya döner.
    const iki = { ...eski, itemNames: [ad('knight-sword-l7'), ad('war-yataghan-l7')], weapons: [{ name: 'Longsword', esya: ad('knight-sword-l7') }, { name: 'Scimitar', esya: ad('war-yataghan-l7') }], yuvalar: { 'knight-sword': [boss('cold')], 'war-yataghan': [boss('fire')] } } as CharacterSheet;
    const y = kusanmaGecisi([{ sheet: iki }]).list[0]!.sheet;
    const taslar = [...Object.values(y.yuvalar ?? {}).flat().map(ad), ...(y.canta ?? [])].filter((n) => [ad(boss('cold')), ad(boss('fire'))].includes(n));
    expect(taslar.sort()).toEqual([ad(boss('cold')), ad(boss('fire'))].sort());
    expect(Object.keys(y.yuvalar ?? {})).toHaveLength(1);
  });
});
