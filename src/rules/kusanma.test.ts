/** Görev KUSANMA: kuşanma çekirdeği, eski sayfanın geçişi, el ve ağırlık kuralları (saf; savaş kısmı `src/battle/kusanma204.test.ts`). */
import { describe, expect, it } from 'vitest';
import { armor, classes, items, weapons, type Item } from '../data';
import { blankCharacter } from './builder';
import { carriedWeight } from './carry';
import { offHandOptionProblem, offHandProblem, otherHandFree } from './hands';
import { cikar, eskidenKusan, esyaKazan, esyaSil, esyasiVar, esyaTabani, kusan, kusanilanlar, kusanmaGecisi, kusanmaTuru, kusanmaUygun, silahGirdileri, tabanAdaylari, tabansizlar } from './kusanma';
import { kusanili } from './kusanmaHook';
import { deriveStats, type CharacterSheet } from './stats';

const kisi = (p: Partial<CharacterSheet> = {}): CharacterSheet => ({ ...blankCharacter('k').sheet, name: 'K', raceId: 'human', classId: 'fighter', level: 9, armorName: 'Zırhsız', shield: false, itemNames: [], weapons: [],
  baseScores: { str: 16, dex: 14, con: 14, int: 10, wis: 10, cha: 10 }, ...p });
const ad = (id: string): string => (items.find((i) => i.id === id) as Item).name;
const list = (t: 'silah' | 'zirh' | 'kalkan'): Item[] => items.filter((i) => kusanmaTuru(i) === t);
const ac = (s: CharacterSheet) => deriveStats(s).ac;
const agirlikOf = (n: string) => (armor.find((a) => a.name === n) ?? weapons.find((w) => w.name === n))?.weight ?? 0;

describe('kuşanma türü ve taban', () => {
  it('her büyülü silah ve zırhın en az bir geçerli tabanı var', () => {
    expect(list('silah').length).toBeGreaterThan(200);
    expect(list('zirh').length).toBeGreaterThan(40);
    expect(list('kalkan').length).toBeGreaterThan(12);
    for (const it of list('silah')) { const t = tabanAdaylari(it); expect(t.length, it.id).toBeGreaterThan(0); for (const n of t) expect(weapons.some((w) => w.name === n), `${it.id} ${n}`).toBe(true); }
    for (const it of list('zirh')) { const t = tabanAdaylari(it); expect(t.length, it.id).toBeGreaterThan(0); for (const n of t) expect(armor.find((a) => a.name === n)?.type ?? 'none', `${it.id} ${n}`).not.toBe('none'); }
  });
  it('katalog silahı, zırhı ve kalkanı kendi türünde; cüppe, Mühür Taşı, efsun ve cephane değil', () => {
    for (const it of items) {
      const t = it.katalog?.tur;
      if (it.muhur || it.cerceve) expect(kusanmaTuru(it), it.id).toBeNull();
      else if (t === 'kalkan') expect(kusanmaTuru(it), it.id).toBe(it.kolKalkani ? 'kol' : 'kalkan');
      else if (t === 'zirh') expect(kusanmaTuru(it), it.id).toBe(it.gizli || it.katalog?.taban === 'Zırhsız' ? null : 'zirh');
    }
    expect(kusanmaTuru(items.find((i) => i.id.startsWith('ammunition-1')))).toBeNull();
  });
  it('CANAVAR-ESYA (#293): silahları ve zırhı tablolarda, tabanı kartındaki; Barding\'i karakter giyemez', () => {
    const yeni = items.filter((i) => /^OZGUN#8\d\d$/.test(i.katalog?.ref ?? '') && kusanmaTuru(i));
    expect(Object.fromEntries(yeni.map((i) => [i.id, tabanAdaylari(i)]))).toEqual({
      khopesh: ['Scimitar'], kanabo: ['Maul'], 'samurai-armor': ['Half Plate Armor'], 'roped-harpoon': ['Spear'], 'war-scythe': ['Glaive'],
      'frost-giants-axe': ['Greataxe'], 'ice-devils-spear': ['Spear'], 'salamander-spear': ['Spear'],
    });
    expect(kusanmaTuru(items.find((i) => i.id === 'barding'))).toBeNull();
  });
  it('SRD zırhı ve kalkanı (adında Armor/Shield/Mail/Plate geçen, bonuslu ya da dirençli) unutulmamış', () => {
    const kacan = items.filter((i) => !i.katalog && (i.effects.armorAcBonus || i.effects.shieldAcBonus) && !kusanmaTuru(i)).map((i) => i.id);
    expect(kacan).toEqual([]);
  });
});

describe('zırh', () => {
  it('her büyülü zırhın AC\'si kendi tabanından; üstündeki zırhtan bağımsız', () => {
    for (const it of list('zirh')) for (const taban of tabanAdaylari(it)) {
      const a = armor.find((x) => x.name === taban)!;
      for (const once of ['Zırhsız', 'Plate Armor', 'Leather Armor']) {
        const s = kusan(kisi({ armorName: once }), it.name, { taban });
        const d = deriveStats(s), dex = a.type === 'light' ? 2 : a.type === 'medium' ? Math.min(2, d.modifiers.dex) : 0;
        const etkin = d.acParts.filter((p) => p.kind === 'item').reduce((n, p) => n + p.value, 0);
        expect(d.acParts.find((p) => p.kind === 'armor'), `${it.id} ${taban}`).toMatchObject({ value: a.baseAc, name: taban });
        // DEX artıran eşya yok: parça tabanın sınırında.
        if (d.modifiers.dex === 2) expect(d.ac, `${it.id} ${taban}`).toBe(a.baseAc + dex + etkin);
      }
    }
  }, 120_000);
  it('Shadowknight Half Plate artık Plate Armor\'ın üstüne eklenmez', () => {
    const id = items.find((i) => i.name === 'Shadowknight Half Plate')!.id;
    const eski = kisi({ armorName: 'Plate Armor', itemNames: [ad(id)] });
    expect(ac({ ...eski, kusanmaKapali: true })).toBe(20);
    const s = kusan(kisi({ armorName: 'Plate Armor' }), ad(id));
    expect(s.armorName).toBe('Breastplate');
    expect(ac(s)).toBe(14 + 2 + 2);
  });
  it('tek gövde zırhı ve tek kalkan: ikincisi birincinin yerine, birincisi çantaya', () => {
    const [z1, z2] = list('zirh').filter((i) => tabanAdaylari(i).length === 1) as [Item, Item];
    const [k1, k2] = list('kalkan') as [Item, Item];
    let s = kusan(kusan(kisi(), z1.name), z2.name);
    expect(s.itemNames).toEqual([z2.name]); expect(s.canta).toEqual([z1.name]);
    s = kusan(kusan(s, k1.name), k2.name);
    expect(s.shield).toBe(true); expect(s.itemNames).toEqual([z2.name, k2.name]); expect(s.canta).toEqual([z1.name, k1.name]);
    // Elle yazılmış fazlalık da bir kez sayılır.
    expect(kusanili({ ...s, itemNames: [z2.name, z1.name, k2.name, k1.name] }).itemNames).toEqual([z2.name, k2.name]);
    s = cikar(cikar(s, z2.name), k2.name);
    expect(s).toMatchObject({ armorName: 'Zırhsız', shield: false, itemNames: [] });
    expect(s.canta).toHaveLength(4);
  });
  it('Güç şartı ve gizlenme tabandan; Mithral ve Hellforge muaf', () => {
    const zayif = kisi({ baseScores: { str: 10, dex: 14, con: 14, int: 10, wis: 10, cha: 10 } });
    expect(deriveStats(kusan(zayif, 'Armor, +1', { taban: 'Plate Armor' })).armorStrengthShort).toBe(15);
    expect(deriveStats(kusan(zayif, ad('mithral-armor'), { taban: 'Plate Armor' })).armorStrengthShort).toBeUndefined();
    expect(deriveStats(kusan(kisi({ classId: 'paladin', baseScores: zayif.baseScores }), ad('hellforge-plate'))).armorStrengthShort).toBeUndefined();
  });
  it('zırhsız cüppe gövde zırhı sayılmaz: zırhsız AC kuralı aynen', () => {
    const cuppe = items.filter((i) => i.katalog?.tur === 'zirh' && i.katalog.taban === 'Zırhsız');
    expect(cuppe.length).toBeGreaterThan(5);
    for (const it of cuppe) { const s = kisi({ classId: 'wizard', itemNames: [it.name] }); expect(ac(s), it.id).toBe(ac({ ...s, kusanmaKapali: true })); expect(kusanili(s)).toBe(s); }
  });
});

describe('eller ve ağırlık', () => {
  it('yan el, Light, iki elli ve kalkan büyülü silahta da', () => {
    let s = kusan(kisi({ weapons: [{ name: 'Shortsword' }] }), 'Weapon, +1', { taban: 'Shortsword' });
    expect(silahGirdileri(s).map((w) => [w.name, w.esya])).toEqual([['Shortsword', 'Weapon, +1'], ['Shortsword', undefined]]);
    // Aynı türden ikinci (büyülü) kılıç "farklı bir Light silah".
    expect(offHandOptionProblem(s, 'Weapon, +1')).toBeNull();
    s = { ...s, offHand: 'Weapon, +1' };
    expect(offHandProblem(s)).toBeNull(); expect(otherHandFree(s)).toBe(false);
    const iki = kusan(s, 'Flame Tongue', { taban: 'Greatsword' });
    expect(iki.offHand).toBeUndefined();
    expect(offHandOptionProblem(iki, 'Weapon, +1')).not.toBeNull();
    const kalkanli = kusan(s, list('kalkan')[0]!.name);
    expect(kalkanli.offHand).toBeUndefined(); expect(offHandOptionProblem(kalkanli, 'Weapon, +1')).not.toBeNull(); expect(otherHandFree(kalkanli)).toBe(false);
  });
  it('ağırlık bir kez: büyülü silah ve zırh kendi ağırlığı ya da tabanınki; çanta dahil', () => {
    for (const it of [...list('silah'), ...list('zirh')]) {
      const s = kusan(kisi(), it.name), t = esyaTabani(s, it)!;
      expect(carriedWeight(s), it.id).toBe(it.weight || agirlikOf(t));
    }
    const s = kusan(kisi({ armorName: 'Plate Armor' }), 'Armor, +1', { taban: 'Chain Mail', duzSakla: true });
    expect(carriedWeight(s)).toBe((items.find((i) => i.name === 'Armor, +1')!.weight || 55) + 65);
  });
});

describe('eski sayfa', () => {
  const goc = (p: Partial<CharacterSheet>) => { const s = kisi(p); return { s, ...eskidenKusan(s) }; };
  it('büyülü eşyası olmayan sayfa aynı nesne; geçiş bir kez', () => {
    const s = kisi({ itemNames: ['Cloak of Protection'], weapons: [{ name: 'Longsword' }] });
    expect(eskidenKusan(s).sheet).toBe(s); expect(kusanili(s)).toBe(s);
    const a = goc({ armorName: 'Plate Armor', itemNames: ['Armor, +1'] });
    expect(eskidenKusan(a.sheet)).toEqual({ sheet: a.sheet, not: null });
    const liste = [{ sheet: a.sheet }]; expect(kusanmaGecisi(liste).list).toBe(liste);
  });
  it('Armor, +1 giyilen zırhın türünü alır: AC aynı, düz zırh o zırhın kendisi, not yok', () => {
    const a = goc({ armorName: 'Plate Armor', itemNames: ['Armor, +1'] });
    expect(a.sheet).toMatchObject({ armorName: 'Plate Armor', esyaTaban: { 'Armor, +1': 'Plate Armor' }, itemNames: ['Armor, +1'] });
    expect(a.not).toBeNull(); expect(ac(a.sheet)).toBe(ac({ ...a.s, kusanmaKapali: true }));
  });
  it('birden çok zırhta en yüksek AC giyilir, kalanı ve düz zırh çantada', () => {
    const a = goc({ armorName: 'Chain Mail', itemNames: ['Shadowknight Half Plate', 'Dwarven Plate'] });
    expect(a.sheet.itemNames).toEqual(['Dwarven Plate']);
    expect(ac(a.sheet)).toBe(20);
    expect(a.sheet.canta).toEqual(expect.arrayContaining(['Chain Mail', 'Shadowknight Half Plate']));
    expect(a.not).toMatchObject({ giyilen: 'Dwarven Plate' });
  });
  it('AC düşüyorsa ya da eğitim yoksa bugünkü zırh üstünde kalır, büyülü çantada', () => {
    const a = goc({ armorName: 'Plate Armor', itemNames: ['Shadowknight Half Plate'], baseScores: { str: 16, dex: 8, con: 14, int: 10, wis: 10, cha: 10 } });
    expect(a.sheet).toMatchObject({ armorName: 'Plate Armor', itemNames: [], canta: ['Shadowknight Half Plate'] });
    expect(a.not).toEqual({ kalan: 'Plate Armor', canta: ['Shadowknight Half Plate'] });
    expect(ac(a.sheet)).toBe(18);
    const w = goc({ classId: 'rogue', armorName: 'Leather Armor', itemNames: ['Dwarven Plate'] });
    expect(w.sheet).toMatchObject({ armorName: 'Leather Armor', canta: ['Dwarven Plate'] });
  });
  it('hiçbir eşya silinmez; hiçbir sınıfta geçiş eğitimsiz zırh giydirmez ve düz zırhın AC\'sini düşürmez', () => {
    const zirhlar = [...list('zirh'), ...list('kalkan')];
    for (const cls of classes) for (const armorName of ['Zırhsız', 'Leather Armor', 'Half Plate Armor', 'Plate Armor']) for (const it of zirhlar) for (const shield of [false, true]) {
      const s = kisi({ classId: cls.id, armorName, shield, itemNames: [it.name] });
      const { sheet } = eskidenKusan(s);
      expect(esyasiVar(sheet, it.name)).toBe(true);
      if (sheet.armorName !== armorName && armorName !== 'Zırhsız') expect(sheet.canta).toContain(armorName);
      expect(ac(sheet), `${cls.id} ${armorName} ${it.id}`).toBeGreaterThanOrEqual(ac({ ...s, itemNames: [] }));
    }
  }, 240_000);
  it('silah: taban silah kalır, türü ondan; pact, yan el ve silah yuvasındaki Mühür Taşı büyülüyü izler', () => {
    const tas = items.find((i) => i.muhur === 'tas')!.name;
    const a = goc({ weapons: [{ name: 'Dagger' }, { name: 'Shortsword' }], itemNames: ['Weapon, +1', tas], silahBagi: { 'Weapon, +1': 'Shortsword', [tas]: 'Shortsword' }, muhurYuva: { [tas]: 'silah' }, offHand: 'Shortsword', pactWeapon: 'Shortsword' });
    expect(a.sheet).toMatchObject({ weapons: [{ name: 'Dagger' }, { name: 'Shortsword' }], esyaTaban: { 'Weapon, +1': 'Shortsword' }, offHand: 'Weapon, +1', pactWeapon: 'Weapon, +1', silahBagi: { [tas]: 'Weapon, +1' } });
    expect(a.not).toBeNull();
  });
  it('taban silahı taşınmayan sabit tabanlı silah artık kullanılır; türü seçilen eşyada seçim istenir', () => {
    expect(silahGirdileri(kisi({ itemNames: ['Dwarven Thrower', 'Weapon, +1'] })).map((w) => w.esya)).toEqual(['Dwarven Thrower']);
    expect(tabansizlar(kisi({ itemNames: ['Dwarven Thrower', 'Weapon, +1'] })).map((i) => i.name)).toEqual(['Weapon, +1']);
  });
  it('kalkan: elinde kalkan yoksa yayı ya da iki elli silahı olanın eline verilmez', () => {
    const k = list('kalkan')[0]!.name;
    expect(goc({ itemNames: [k], weapons: [{ name: 'Longbow' }] }).sheet).toMatchObject({ shield: false, canta: [k] });
    expect(goc({ itemNames: [k], weapons: [{ name: 'Longsword' }] }).sheet).toMatchObject({ shield: true, itemNames: [k] });
  });
});

describe('kazan, sil, kart', () => {
  it('kazanılan zırh üstündekinden iyiyse giyilir (düz zırh çantada), değilse çantaya; silinince düz zırh geri giyilir', () => {
    const s = esyaKazan(kisi({ armorName: 'Chain Mail' }), 'Dwarven Plate');
    expect(s).toMatchObject({ armorName: 'Plate Armor', itemNames: ['Dwarven Plate'], canta: ['Chain Mail'] });
    expect(esyaSil(s, 'Dwarven Plate')).toMatchObject({ armorName: 'Chain Mail', itemNames: [] });
    expect(esyaKazan(kisi({ classId: 'wizard' }), 'Dwarven Plate')).toMatchObject({ armorName: 'Zırhsız', itemNames: [], canta: ['Dwarven Plate'] });
    expect(kusanmaUygun(kisi({ classId: 'wizard' }), items.find((i) => i.name === 'Dwarven Plate')!)).toBe(false);
  });
  it('karttaki adlar: "+1" ve seçilen tür', () => {
    let s = kusan(kisi({ weapons: [{ name: 'Dagger' }] }), 'Weapon, +2', { taban: 'Longsword' });
    s = kusan(kusan(s, 'Flame Tongue', { taban: 'Greatsword' }), 'Armor, +1', { taban: 'Plate Armor' });
    expect(kusanilanlar(s)).toEqual({ armor: 'Plate Armor +1', shield: false, weapons: ['Dagger', 'Longsword +2', 'Flame Tongue (Greatsword)'], items: [] });
  });
});
