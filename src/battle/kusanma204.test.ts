/** Görev KUSANMA (204): büyülü silah savaşta kendi başına; bonus, isabet eki ve güç yalnız kendi satırında; 203 ve altı eski bağ. */
import { afterEach, describe, expect, it } from 'vitest';
import { classes, items, weapons, type Item } from '../data';
import { blankCharacter } from '../rules/builder';
import { kusan, kusanmaTuru, tabanAdaylari } from '../rules/kusanma';
import { silahEsyasi, silahTabani } from '../rules/silahKimlik';
import type { CharacterSheet } from '../rules/stats';
import { combatantFromSheet, setDefaultRuleVersion } from './create';
import { itemHitsFor } from './itemEffects';
import { KUSANMA_VERSION } from './kusanmaSurum';
import { esyaSahnesi, zar } from './metinKit';
import { CURRENT_RULES } from './ruleVersion';
import type { AttackOption } from './types';
import { kartSecenekleri } from './weapons';

afterEach(() => setDefaultRuleVersion(CURRENT_RULES));
const V = KUSANMA_VERSION;
const kisi = (p: Partial<CharacterSheet> = {}): CharacterSheet => ({ ...blankCharacter('k').sheet, name: 'K', raceId: 'human', classId: 'fighter', level: 9, armorName: 'Zırhsız', shield: false, itemNames: [], weapons: [],
  baseScores: { str: 16, dex: 14, con: 14, int: 10, wis: 10, cha: 10 }, ...p });
const sav = (s: CharacterSheet) => combatantFromSheet(s, { id: 'A', ownerId: 'p1' });
const silahlar = items.filter((i) => kusanmaTuru(i) === 'silah');
const yakinVur = (r: ReturnType<typeof esyaSahnesi>, o: AttackOption) => r.yap({ type: 'attack', actorId: 'A', targetId: 'B', option: o }, zar({ saldiri: 18 }));

describe('büyülü silah taban silahsız', () => {
  it('her büyülü silah kendi satırını üretir: zar, tür, özellik ve menzil tabandan, kimlik kendinden', () => {
    for (const it of silahlar) {
      // Görev HEX-TAKIM (214+): zırhı şart koşan iki formlu silah zırhsız elde kapalı (`hexTakim214.test.ts`).
      if (it.ikiForm) { expect(sav(kusan(kisi(), it.name)).kilitliSilah?.secenekler, it.id).toHaveLength(2); continue; }
      // Görev KATALOG-GUC (218+): el ve ayak sargısı elde silah değil, Unarmed Strike (`katalogGuc218.test.ts`).
      if (it.silahsizVurus) { expect(sav(kusan(kisi(), it.name)).weaponOptions.map((x) => x.weaponId), it.id).toEqual(['unarmed-strike']); continue; }
      const taban = tabanAdaylari(it)[0]!, w = weapons.find((x) => x.name === taban)!;
      const c = sav(kusan(kisi(), it.name, { taban }));
      const o = kartSecenekleri(c.weaponOptions).find((x) => silahEsyasi(x.weaponId) === it.id);
      expect(o, it.id).toBeDefined();
      expect(silahTabani(o!.weaponId!), it.id).toBe(w.id);
      // Yalnız kendisi (ve silahsız vuruş): düz taban silah satırı uydurulmaz.
      expect(new Set(c.weaponOptions.map((x) => x.weaponId)), it.id).toEqual(new Set([o!.weaponId, 'unarmed-strike']));
    }
  });
  it('her büyülü silahla vurulabilir (savaşta, taban silah olmadan)', () => {
    for (const it of silahlar) {
      const r = esyaSahnesi(it.id, { sheet: kusan(kisi({ level: 17 }), it.name) }, { surum: V });
      const o = r.c('A').weaponOptions.find((x) => silahEsyasi(x.weaponId) === it.id)!;
      const s = yakinVur(r, o);
      expect(s.hata, it.id).toBeUndefined();
      expect(s.events.some((e) => e.type === 'attack_resolved' && e.hit), it.id).toBe(true);
    }
  }, 120_000);
  it('12 sınıf: yetkinlik ve Weapon Mastery taban silaha göre', () => {
    const katalog = silahlar.filter((i) => i.katalog?.taban).slice(0, 60);
    for (const cls of classes) for (const it of katalog) {
      const taban = tabanAdaylari(it)[0]!, id = weapons.find((w) => w.name === taban)!.id;
      const p = { classId: cls.id, weaponMasteries: [id] };
      const duz = sav(kisi({ ...p, weapons: [{ name: taban }] })).weaponOptions[0]!;
      const o = sav(kusan(kisi(p), it.name)).weaponOptions[0]!;
      const cha = (it.paket as { s136?: unknown } | undefined)?.s136;
      expect(!!o.mastery, `${cls.id} ${it.id}`).toBe(!!duz.mastery);
      // Bonussuz ham seçenek: aynı yetenek ve yetkinlik (özelliği yetenek değiştiren eşya hariç).
      if (!cha && !it.bonus?.weapon && !it.silahEk && !Object.keys(it.effects).length) expect(o.attackBonus, `${cls.id} ${it.id}`).toBe(duz.attackBonus);
    }
  });
});

describe('aynı tabandan iki silah', () => {
  it('bonus yalnız büyülü satırda; 203\'te taban silahta', () => {
    const s = kisi({ weapons: [{ name: 'Longsword' }], itemNames: ['Weapon, +2'] });
    const satir = (surum: number) => { setDefaultRuleVersion(surum); return kartSecenekleri(sav(s).weaponOptions).filter((o) => o.weaponId !== 'unarmed-strike').map((o) => [o.label, o.weaponId, o.attackBonus, o.damage]); };
    expect(satir(V)).toEqual([['Longsword +2', 'longsword#weapon-2', 9, '1d10+5'], ['Longsword', 'longsword', 7, '1d10+3']]);
    expect(satir(V - 1)).toEqual([['Longsword', 'longsword', 9, '1d10+5']]);
  });
  it('isabet eki ve güç yalnız kendi silahında', () => {
    const it0 = silahlar.find((i) => i.onHit && !i.onHit.vs && !i.onHit.critOnly && i.katalog && !weapons.find((w) => w.id === i.katalog!.taban)?.ranged) as Item;
    const taban = tabanAdaylari(it0)[0]!;
    const r = esyaSahnesi(it0.id, { sheet: { ...kusan(kisi({ weapons: [{ name: taban }] }), it0.name) } }, { surum: V });
    const A = r.c('A'), [buyulu, duz] = [A.weaponOptions.find((o) => silahEsyasi(o.weaponId) === it0.id)!, A.weaponOptions.find((o) => o.weaponId === silahTabani(o.weaponId!) && o.weaponId !== 'unarmed-strike')!];
    expect(itemHitsFor(A, buyulu, r.c('B')).length).toBeGreaterThan(0);
    expect(itemHitsFor(A, duz, r.c('B'))).toEqual([]);
    expect(A.buyuluSilahlar).toEqual([buyulu.weaponId]);
  });
  it('yan eldeki büyülü silahın bonusu yan el saldırısında', () => {
    const s = { ...kusan(kisi({ weapons: [{ name: 'Shortsword' }] }), 'Weapon, +2', { taban: 'Shortsword' }), offHand: 'Weapon, +2' };
    const o = sav(s).offHandOption!;
    expect([o.label, o.weaponId, o.attackBonus, o.damage]).toEqual(['Shortsword +2 (yan el)', 'shortsword#weapon-2', 9, '1d6+2']);
    const r = esyaSahnesi('weapon-2', { sheet: s }, { surum: V });
    expect(yakinVur(r, r.c('A').weaponOptions.find((x) => x.weaponId === 'shortsword')!).hata).toBeUndefined();
    expect(r.yap({ type: 'offhand_attack', actorId: 'A', targetId: 'B' }).hata).toBeUndefined();
  });
});

describe('zırh ve kalkan savaşta', () => {
  it('eğitim, gizlenme ve ağır zırh işareti tabandan', () => {
    const plate = sav(kusan(kisi(), 'Dwarven Plate'));
    expect(plate).toMatchObject({ ac: 20, heavyArmor: true, stealthDisadvantage: true, armored: true });
    const buyucu = sav(kusan(kisi({ classId: 'wizard' }), 'Dwarven Plate'));
    expect(buyucu.effects?.some((e) => e.id === 'armor:untrained')).toBe(true);
    // Elven Chain: eğitimsiz de giyilir (SRD).
    expect(sav(kusan(kisi({ classId: 'wizard' }), 'Elven Chain')).effects?.some((e) => e.id === 'armor:untrained')).toBeFalsy();
  });
  it('büyülü kalkan elde tutulur: iki elli büyülü silahla saldırılamaz', () => {
    const k = items.find((i) => kusanmaTuru(i) === 'kalkan')!.name;
    const s = kusan(kusan(kisi(), 'Flame Tongue', { taban: 'Greatsword' }), k);
    expect(sav(s).shieldHeld).toBe(true);
    const r = esyaSahnesi([], { sheet: s }, { surum: V });
    expect(r.c('A').weaponOptions.map((o) => o.weaponId)).toEqual(['unarmed-strike']);
  });
});

describe('sürüm', () => {
  it('güncel sürüm en az 204; büyülü silahı, zırhı ve kalkanı olmayan savaşçı 203 ile aynı', () => {
    expect(CURRENT_RULES).toBeGreaterThanOrEqual(V);
    for (const cls of classes) {
      const s = kisi({ classId: cls.id, weapons: [{ name: 'Dagger' }, { name: 'Shortsword' }], offHand: 'Dagger', armorName: 'Leather Armor', itemNames: ['Cloak of Protection', 'Ring of Protection'] });
      setDefaultRuleVersion(V - 1); const a = sav(s);
      setDefaultRuleVersion(V); expect(sav(s), cls.id).toEqual(a);
    }
  });
  it('203: büyülü zırh giyilen zırha ek, silah eşyası taban silah olmadan satır üretmez', () => {
    setDefaultRuleVersion(V - 1);
    expect(sav(kisi({ armorName: 'Plate Armor', itemNames: ['Shadowknight Half Plate'] })).ac).toBe(20);
    expect(sav(kisi({ itemNames: ['Dwarven Thrower'] })).weaponOptions.map((o) => o.weaponId)).toEqual(['unarmed-strike']);
  });
});
