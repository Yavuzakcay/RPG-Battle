/**
 * Görev TAS-VE-DORT-YER ek kararı (kural sürümü 217): her zırh, kalkan, silah ve değnek 1 taş yuvası taşır; kademe nadirlikten, bütün
 * türlerde aynı tablo. Yer (ana / yan), tek yerde tek taş, uyum, yuvasız eşyalar, eski savaş ve eski kayıt.
 */
import { afterEach, describe, expect, it } from 'vitest';
import kademe from '../../data/yuva-kademe.json';
import { armor, items, weapons, type Item } from '../data';
import { newCharacter } from '../rules/builder';
import { itemTier } from '../rules/itemCategory';
import { cikar, esyaSil, kusan, kusanmaGecisi, kusanmaTuru, tabanAdaylari, yuvaDuzelt } from '../rules/kusanma';
import { socketedStones, socketHosts, STONE_IDS, stoneOf, weaponSocketHits } from '../rules/sockets';
import { activeItemNames, type CharacterSheet } from '../rules/stats';
import { degnekMi, esyaYuvasi, yuvasizMi } from '../rules/yuvaKademe';
import { setLang } from '../i18n';
import { itemSummary } from '../ui/equipmentText';
import { kusanmaDegeri } from '../ui/kusanmaMetni';
import { damageProfile } from './common';
import { combatantFromSheet, setDefaultRuleVersion } from './create';
import { DORT_YER_VERSION } from './dortYerSurum';
import { buyucu, esyaSahnesi, isabet, zar } from './metinKit';
import { CURRENT_RULES } from './ruleVersion';
import { FRESH_ECONOMY } from './types';

const V = DORT_YER_VERSION;
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setLang('tr'); });
const byId = (id: string): Item => items.find((i) => i.id === id)!;
const ad = (id: string) => byId(id).name;
const tas = (tur: string, k: number) => STONE_IDS.find((id) => stoneOf(id)!.tur === tur && stoneOf(id)!.kademe === k)!;
const kisi = (p: Partial<CharacterSheet>, ...takilan: string[]): CharacterSheet => takilan.map(ad).reduce((s, n) => kusan(s, n), { ...newCharacter('y').sheet, name: 'Yuva', classId: 'fighter', raceId: 'human', lineageId: undefined, level: 1,
  baseScores: { str: 18, dex: 14, con: 14, int: 10, wis: 10, cha: 14 }, armorName: 'Zırhsız', shield: false, weapons: [], ...p } as CharacterSheet);
const savas = (s: CharacterSheet) => combatantFromSheet(s, { id: 'A', ownerId: 'p1' });
const yerler = (s: CharacterSheet) => socketHosts(s).map((h) => `${h.yer}:${h.key}:${h.tier}`);
const taslar = (s: CharacterSheet) => (savas(s).itemHits ?? []).filter((h) => !h.vs).map((h) => `${h.bound}:${h.dice}:${h.type}`);

const NADIRLIK = ['siradan', 'olagandisi', 'nadir', 'cokNadir', 'efsanevi'] as const, BEKLENEN = { siradan: 1, olagandisi: 1, nadir: 2, cokNadir: 2, efsanevi: 3 };
const nadirligi = (i: Item) => (kademe.nadirlikEk as Record<string, (typeof NADIRLIK)[number]>)[i.id] ?? itemTier(i);
const tekParca = items.filter((i) => !i.aile && !i.gizli && !yuvasizMi(i));
const turu = (i: Item) => (degnekMi(i) ? 'değnek' : kusanmaTuru(i) ?? (i.katalog?.tur === 'zirh' ? 'cübbe' : null));

describe('kademe: her tür × her nadirlik', () => {
  const satirlar = (['zirh', 'cübbe', 'kalkan', 'silah', 'değnek'] as const).flatMap((tur) => NADIRLIK.flatMap((n) => { const i = tekParca.find((x) => turu(x) === tur && nadirligi(x) === n); return i ? [[tur, n, i.id] as const] : []; }));
  it('tabloda her türden en az üç nadirlik var; sıradanlar Sv.1', () => {
    for (const tur of ['zirh', 'kalkan', 'silah', 'değnek']) expect(satirlar.filter((x) => x[0] === tur).length, tur).toBeGreaterThanOrEqual(3);
    expect(yerler(kisi({ armorName: 'Chain Mail', shield: true, weapons: [{ name: 'Longsword' }, { name: 'Handaxe' }] }))).toEqual(['govde:$armor:1', 'kalkan:$shield:1', 'ana:$w:longsword:1', 'yan:$w:handaxe:1']);
    expect(yerler(kisi({}))).toEqual(['govde:$armor:1']);
  });
  it.each(satirlar)('%s, %s (%s): kademesindeki taş çalışır, bir üstü takılmaz', (tur, n, id) => {
    const it = byId(id), k = BEKLENEN[n], s0 = kisi({ level: 1, classId: 'fighter' }, id);
    const h = socketHosts(s0).find((x) => (tur === 'zirh' && !it.katalog ? x.key === '$armor' : tur === 'kalkan' && !it.katalog ? x.key === '$shield' : x.key === id))!;
    expect([h?.tier, esyaYuvasi(it)?.kademe]).toEqual([k, k]);
    // Uyum isteyen eşya kuşanılınca uyumludur; taş etkisi savaşçıda.
    const dene = (kd: number) => ({ ...s0, yuvalar: { [h.key]: [tas('fire', kd)] } });
    if (k < 3) expect(socketedStones(dene(k + 1))).toEqual([]);
    const c = savas(dene(k));
    if (tur === 'silah') expect(c.itemHits?.filter((x) => x.bound?.endsWith(`#${id}`) && x.label?.includes(':')).map((x) => [x.dice, x.type])).toEqual([[{ 1: '1d8', 2: '2d6', 3: '2d8' }[k], 'fire']]);
    else if (tur === 'değnek') expect(c.paket?.ozellikler.find((f) => f.key === `esya:${id}-tas`)?.ilkeller[0]).toMatchObject({ saldiri: 'buyu', turdaBir: true, hasarTuru: 'fire' });
    else { const p = damageProfile(c); expect(k === 3 ? p.immunities : k === 2 ? p.resistances : (c.effects ?? []).map((e) => e.id)).toContain(k === 1 ? `yuva:${h.key}:${tas('fire', 1)}` : 'fire'); }
  });
  it("aile eşyası: evre 1–4 Sv.1, 5–6 Sv.2, 7 Sv.3; Weapon/Armor/Shield +N ve War Mage nadirliği SRD'deki gibi", () => {
    for (const i of items.filter((x) => x.aile)) expect(esyaYuvasi(i), i.id).toMatchObject({ kademe: i.evre! >= 7 ? 3 : i.evre! >= 5 ? 2 : 1, yer: i.yer });
    expect(socketHosts(kisi({}, 'knight-sword-l1', 'spell-wand-l2', 'knight-shield-l1')).map((h) => h.tier)).toEqual([1, 1, 1, 1]);
    const k = (l: string) => [1, 2, 3].map((n) => esyaYuvasi(byId(`${l}-${n}`))!.kademe);
    expect([k('weapon'), k('shield'), k('armor'), k('wand-of-the-war-mage')]).toEqual([[1, 2, 2], [1, 2, 2], [2, 2, 3], [1, 2, 2]]);
  });
  it('zırhın yuvası seviyeyle de büyür, yükseği geçerli; cübbe ve kıyafet 1. seviyeden', () => {
    const k = (level: number, ...z: string[]) => socketHosts(kisi({ level }, ...z))[0]!.tier;
    expect([1, 10, 11, 17].map((n) => k(n))).toEqual([1, 1, 2, 3]);
    expect([1, 17].map((n) => k(n, 'hellforge-plate'))).toEqual([3, 3]);
    expect([1, 11, 17].map((n) => k(n, 'venomweaver-robe'))).toEqual([1, 2, 3]);
  });
});

describe('silah ve değnek taşı', () => {
  it('yalnız o silahın her isabetinde; silahın kendi ek hasarıyla toplanır', () => {
    const s = { ...kisi({ weapons: [{ name: 'Longsword' }] }, 'frost-brand'), esyaTaban: { [ad('frost-brand')]: 'Greatsword' } };
    const t = { ...s, yuvalar: { 'frost-brand': [tas('fire', 2)] } };
    const r = esyaSahnesi([], { cls: 'fighter', level: 5, sheet: t }, { surum: V });
    const vur = (id: string) => {
      r.yama('A', { economy: FRESH_ECONOMY });
      const y = r.yap({ type: 'attack', actorId: 'A', targetId: 'B', option: r.c('A').weaponOptions.find((o) => o.weaponId === id)! }, zar({ saldiri: 19 }));
      expect(y.hata, id).toBeUndefined();
      return ((isabet(y)[0] as { extra?: Array<{ type: string }> }).extra ?? []).map((e) => e.type).sort();
    };
    expect([vur('greatsword#frost-brand'), vur('greatsword#frost-brand'), vur('longsword')]).toEqual([['cold', 'fire'], ['cold', 'fire'], []]);
  });
  it('sıradan silah: yalnız kendisine; Unarmed Strike almaz, Dryleaf sargısı alır', () => {
    const s = kisi({ classId: 'monk', weapons: [{ name: 'Spear' }], yuvalar: { '$w:spear': [tas('cold', 1)] } });
    expect(taslar(s)).toEqual(['spear:1d8:cold']);
    expect(socketHosts(s).some((h) => /unarmed/i.test(h.name))).toBe(false);
    expect(socketHosts(kisi({ classId: 'monk' }, 'dryleaf-handwraps')).find((h) => h.yer === 'ana')).toMatchObject({ key: 'dryleaf-handwraps', tier: 2, weapon: true });
  });
  it('değnek: büyü saldırısı isabetine turda bir; silahtaki taşla aynı isabette toplanmaz (True Strike)', () => {
    const s = { ...kisi({ classId: 'warlock', level: 5, weapons: [{ name: 'Spear' }] }, 'wand-of-the-war-mage-1'), yuvalar: { 'wand-of-the-war-mage-1': [tas('fire', 1)], '$w:spear': [tas('cold', 1)] } };
    const r = esyaSahnesi([], { cls: 'warlock', level: 5, sheet: s }, { surum: V });
    r.yama('A', { ...buyucu(['Guiding Bolt', 'True Strike']), spellAttack: r.c('A').spellAttack, level: 5 });
    const ek = (spellName: string) => { r.taze('A'); const y = r.yap({ type: 'cast_spell', actorId: 'A', spellName, targetId: 'B' } as never, zar({ saldiri: 19 })); expect(y.hata, spellName).toBeUndefined(); return (isabet(y) as Array<{ extra?: Array<{ type: string }> }>).flatMap((e) => (e.extra ?? []).map((x) => x.type)).filter((x) => x === 'fire' || x === 'cold'); };
    expect(ek('True Strike').length).toBeLessThanOrEqual(1);
    expect(ek('Guiding Bolt')).toEqual(['fire']);
  });
});

describe('yerler', () => {
  it('küçük silah ve değnek yan, ötekiler ana; aynı yerde yalnız bir taş çalışır', () => {
    expect(yerler(kisi({ weapons: [{ name: 'Greatsword' }] }, 'blooddrinker')).slice(1)).toEqual([`ana:$w:greatsword:1`, `yan:blooddrinker:${esyaYuvasi(byId('blooddrinker'))!.kademe}`]);
    const s = { ...kisi({ level: 17 }, 'stormbrand', 'knight-sword-l7'), yuvalar: { stormbrand: [tas('fire', 1)], 'knight-sword': [tas('cold', 1)] } };
    expect(socketHosts(s).filter((h) => h.yer === 'ana')).toHaveLength(1);
    expect(weaponSocketHits(s).map((h) => h.type)).toEqual(['cold']);
    expect(yuvaDuzelt(s).sheet).toMatchObject({ yuvalar: { 'knight-sword': [tas('cold', 1)] }, canta: expect.arrayContaining([ad(tas('fire', 1))]) });
    // Taş hangisindeyse o çalışır.
    const t = { ...s, yuvalar: { stormbrand: [tas('fire', 1)] } };
    expect(weaponSocketHits(t).map((h) => h.type)).toEqual(['fire']);
    expect(socketHosts(t).find((h) => h.yer === 'ana')!.adaylar!.map((h) => h.key)).toEqual(['knight-sword', 'stormbrand']);
  });
  it('yalnız hançer taşıyan: ilk küçük silah ana, ikincisi yan; ana silah gelince ikisi yanda, fazla taş çantaya', () => {
    expect(yerler(kisi({ weapons: [{ name: 'Dagger' }] })).slice(1)).toEqual(['ana:$w:dagger:1']);
    const s = kisi({ weapons: [{ name: 'Dagger' }, { name: 'Handaxe' }], yuvalar: { '$w:dagger': [tas('fire', 1)], '$w:handaxe': [tas('cold', 1)] } });
    expect(yerler(s).slice(1)).toEqual(['ana:$w:dagger:1', 'yan:$w:handaxe:1']);
    expect(taslar(s)).toEqual(['dagger:1d8:fire', 'handaxe:1d8:cold']);
    const t = yuvaDuzelt({ ...s, weapons: [...s.weapons!, { name: 'Longsword' }] });
    expect([t.taslar, t.sheet.yuvalar, t.sheet.canta]).toEqual([[ad(tas('cold', 1))], { '$w:dagger': [tas('fire', 1)] }, [ad(tas('cold', 1))]]);
    expect(yerler(kisi({ weapons: [{ name: 'Dagger' }] }, 'spell-wand-l1')).slice(1)).toEqual(['ana:$w:dagger:1', 'yan:spell-wand:1']);
  });
  it('sıradan silah taşırken ailenin taşı evre değişiminde kaybolmaz', () => {
    const s = { ...kisi({ level: 11, weapons: [{ name: 'Longsword' }] }, 'war-halberd-l4'), yuvalar: { 'war-halberd': [tas('fire', 1)] } };
    expect(kusan(esyaSil(s, ad('war-halberd-l4')), ad('war-halberd-l5')).yuvalar).toEqual({ 'war-halberd': [tas('fire', 1)] });
    expect(cikar({ ...kisi({}, 'stormbrand'), yuvalar: { stormbrand: [tas('fire', 1)] } }, ad('stormbrand'))).toMatchObject({ canta: expect.arrayContaining([ad(tas('fire', 1))]) });
  });
});

describe('uyum, yuvasızlar, eski savaş', () => {
  it('uyumlanılmamış eşyanın taşı çalışmaz', () => {
    const uyumlu = ['ring-of-protection', 'cloak-of-protection', 'amulet-of-health'].map(ad);
    const s0 = kisi({}, 'frost-brand', 'wand-of-the-war-mage-1');
    const s = (l: string[]) => ({ ...s0, itemNames: l, yuvalar: { 'frost-brand': [tas('fire', 1)], 'wand-of-the-war-mage-1': [tas('cold', 1)] } });
    const cift = [ad('frost-brand'), ad('wand-of-the-war-mage-1')], var0 = (x: CharacterSheet) => [taslar(x).filter((h) => h.endsWith('1d8:fire')).length, savas(x).paket?.ozellikler.some((f) => f.key.endsWith('-tas')) ?? false];
    expect(var0(s(cift))).toEqual([1, true]);
    const dolu = s([...uyumlu, ...cift]);
    expect(activeItemNames(dolu)).not.toContain(ad('frost-brand'));
    expect(var0(dolu)).toEqual([0, false]);
  });
  it('yuva almayanlar: Kaltakkıran, barding, düdük, cephane, çalgı, aksesuar', () => {
    expect([...kademe.yuvasiz].sort()).toEqual(['barding', 'kaltakkirans-maw-chain-greatsword']);
    for (const id of [...kademe.yuvasiz, 'silver-whistle', 'ammunition-1', 'ring-of-protection', 'cloak-of-protection', 'robe-of-the-archmagi']) if (byId(id)) expect(esyaYuvasi(byId(id)), id).toBeNull();
    for (const i of items.filter((x) => ['aksesuar', 'calgi', 'tuketilebilir'].includes(x.katalog?.tur ?? '') && x.id !== 'guardian-dragon-sigil')) expect(esyaYuvasi(i), i.id).toBeNull();
    expect(yerler(kisi({ level: 17 }, 'kaltakkirans-maw-chain-greatsword'))).toEqual(['govde:$armor:3']);
    // Taşınan binek zırhı sahibinin zırh yuvasını kapatmaz.
    expect(yerler(kisi({ armorName: 'Chain Mail', itemNames: [ad('barding')] }))).toEqual(['govde:$armor:1']);
  });
  it.each([['khopesh', 2, 'ana'], ['kanabo', 2, 'ana'], ['samurai-armor', 2, 'govde'], ['roped-harpoon', 1, 'ana'], ['war-scythe', 2, 'ana'], ['frost-giants-axe', 2, 'ana'], ['ice-devils-spear', 2, 'ana'], ['salamander-spear', 2, 'ana'],
    ['mountain-crushers-chained-monolith', 3, 'ana'], ['champions-crag-harness', 3, 'govde'], ['robe-of-the-blindspot', 3, 'govde'], ['abandoned-phylactery-pendulum', 3, 'ana']] as const)('oyuncunun elinde %s: Sv.%i, %s', (id, k, yer) => {
    const s = kisi({}, id);
    expect([esyaYuvasi(byId(id)), yerler(s)]).toEqual([{ kademe: k, yer, sayi: 1 }, expect.arrayContaining([`${yer}:${id}:${k}`])]);
    const t = { ...s, yuvalar: { [id]: [tas('fire', k)] } };
    if (yer === 'ana') expect(weaponSocketHits(t).map((h) => [h.tier, h.type])).toEqual([[k, 'fire']]);
    else expect(k === 3 ? damageProfile(savas(t)).immunities : damageProfile(savas(t)).resistances).toContain('fire');
  });
  it('216 ve altı: tek parça silahta, değnekte, SRD zırhında ve ilk iki evrede yuva yok; taş savaşa girmez', () => {
    const s = { ...kisi({ weapons: [{ name: 'Spear' }] }, 'frost-brand', 'wand-of-the-war-mage-2', 'knight-sword-l2', 'armor-3'), yuvalar: { 'frost-brand': [tas('fire', 1)], '$w:spear': [tas('cold', 1)], 'wand-of-the-war-mage-2': [tas('acid', 1)], 'knight-sword': [tas('radiant', 1)], $armor: [tas('necrotic', 3)] } };
    expect(socketHosts({ ...s, dortYerEski: true }).map((h) => `${h.key}:${h.tier}`)).toEqual(['$armor:1']);
    setDefaultRuleVersion(V - 1);
    const c = savas(s);
    expect([(c.itemHits ?? []).some((h) => /Stone/.test(h.label ?? '')), (c.effects ?? []).some((e) => e.id.startsWith('yuva:')), c.paket?.ozellikler.some((f) => f.key.endsWith('-tas')) ?? false]).toEqual([false, false, false]);
  });
  it('eski kayıt: katalog kalkanı ve zırhındaki taş yerinde kalır; boss cübbesindeki de; yuvası olmayandaki çantaya döner, kaybolmaz', () => {
    const eski = { ...kisi({ level: 11 }, 'twilight-leather', 'walking-bastion-shield'), yuvalar: { 'twilight-leather': [tas('fire', 2)], 'walking-bastion-shield': [tas('cold', 2)] } };
    expect(kusanmaGecisi([{ sheet: eski }]).list[0]!.sheet.yuvalar).toEqual(eski.yuvalar);
    const boss = { ...kisi({ level: 11 }, 'robe-of-the-blindspot'), yuvalar: { 'robe-of-the-blindspot': [tas('fire', 2)] } };
    expect(kusanmaGecisi([{ sheet: boss }]).list[0]!.sheet.yuvalar).toEqual(boss.yuvalar);
    const g = kusanmaGecisi([{ sheet: { ...kisi({ level: 11 }, 'kaltakkirans-maw-chain-greatsword'), yuvalar: { 'kaltakkirans-maw-chain-greatsword': [tas('fire', 2)] } } }]);
    expect([g.list[0]!.sheet.yuvalar, g.list[0]!.sheet.canta, g.notlar[0]?.not.taslar]).toEqual([undefined, [ad(tas('fire', 2))], [ad(tas('fire', 2))]]);
  });
});

describe('kart', () => {
  it('her zırh, kalkan, silah ve değnek kartında yuva kademesi, TR ve EN', async () => {
    for (const lang of ['tr', 'en'] as const) {
      await setLang(lang);
      for (const i of tekParca) {
        const y = esyaYuvasi(i);
        if (!y) continue;
        const metin = kusanmaTuru(i) ? kusanmaDegeri(i, tabanAdaylari(i)[0] ?? null) : itemSummary(i);
        expect(metin, `${lang} ${i.id}`).toContain(lang === 'tr' ? `Sv.${y.kademe} taş yuvası` : `level ${y.kademe} stone socket`);
      }
    }
  });
  it('taban verisi tam: yan tabanlar silah tablosunda; sayım', () => {
    for (const id of kademe.yanTaban) expect(weapons.some((w) => w.id === id), id).toBe(true);
    expect(armor.length).toBeGreaterThan(0);
    const say = (yer: string) => tekParca.filter((i) => kusanmaTuru(i) === 'silah' && tabanAdaylari(i).length === 1 && esyaYuvasi(i)?.yer === yer);
    const secmeli = tekParca.filter((i) => kusanmaTuru(i) === 'silah' && tabanAdaylari(i).length > 1);
    expect({ ana: say('ana').length, yan: say('yan').length, secmeli: secmeli.length, degnek: tekParca.filter(degnekMi).length }).toEqual({ ana: 146, yan: 19, secmeli: 22, degnek: 21 });
  });
});
