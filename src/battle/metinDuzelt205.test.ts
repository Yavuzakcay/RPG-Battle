/**
 * Görev METIN-DUZELT PR D (kural sürümü 205): Ray of Sickness'ın Poisoned'ı, üç boss eşyasının yükü ve eksik kalan eşya güçleri.
 * 204 ve altı aynen.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { kagitBosslar, sheetFoeCombatant } from '../app/sheetFoe';
import { applyBattleResult, withStatus } from '../app/partyStatus';
import type { SavedCharacter } from '../rules/builder';
import { items } from '../data';
import { blankCharacter } from '../rules/builder';
import { fullStatus, longRestStatus, shortRestStatus } from '../rules/characterRest';
import { itemResources } from '../rules/itemCharges';
import type { CharacterSheet } from '../rules/stats';
import { resourceLabel } from '../ui/classLabel';
import { combatantFromSheet, setDefaultRuleVersion } from './create';
import { esyaAdi, esyaSahnesi, guc, hasarlar, isabet, o, olay, vur, zar, type Kahraman, type Sahne, type Sonuc } from './metinKit';
import { METIN_DUZELT4_VERSION } from './metinDuzelt4Surum';
import { CURRENT_RULES } from './ruleVersion';

const V = METIN_DUZELT4_VERSION, ONCE = V - 1;
const KAHRAMAN = (itemNames: string[]): CharacterSheet => ({ ...blankCharacter('metin').sheet, name: 'A', classId: 'wizard', level: 9, baseScores: { str: 20, dex: 14, con: 14, int: 18, wis: 18, cha: 14 }, itemNames });
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('Ray of Sickness (SRD 5.2.1 s. 158)', () => {
  const BUYUCU: Kahraman = { cls: 'wizard', level: 5, sheet: { spellNames: ['Ray of Sickness'] } };
  const at = (surum: number, k: Kahraman = BUYUCU, saldiri = 14) => {
    const r = esyaSahnesi([], k, { surum });
    const s = r.yap({ type: 'cast_spell', actorId: 'A', spellName: 'Ray of Sickness', targetId: 'B', targetIds: ['B'], slotLevel: 1 }, zar({ saldiri }));
    if (s.hata) throw new Error(s.hata);
    return r;
  };
  const zehirli = (r: ReturnType<typeof at>) => r.c('B').conditions.includes('Poisoned');

  it('isabette hedef, büyücünün bir sonraki turunun sonuna dek Poisoned; ıskada ve 204\'te değil', () => {
    const r = at(V);
    expect([zehirli(r), zehirli(at(V, BUYUCU, 2)), zehirli(at(ONCE))]).toEqual([true, false, false]);
    r.turaGel('A');
    expect(zehirli(r)).toBe(true);
    r.son();
    expect(zehirli(r)).toBe(false);
  });

  it('Poisoned bağışığı hasar alır, zehirlenmez', () => {
    const r = at(V, { ...BUYUCU, B: { effects: [{ id: 'b', name: 'b', sourceId: 'B', immune: ['Poisoned'] }] } });
    expect([zehirli(r), r.c('B').hp < 300]).toEqual([false, true]);
  });
});

describe('üç boss eşyasının yükü karakterde kalır', () => {
  const K = 'pk-esya-abandoned-phylactery-pendulum-korku', YANKI = 'pk-esya-abandoned-phylactery-pendulum-yanki';
  const GOLGE = 'pk-esya-robe-of-the-blindspot-golge', PERDE = 'pk-esya-robe-of-the-blindspot-perde', SAVURUS = 'pk-esya-mountain-crushers-chained-monolith-savurus';
  const DOLU = { [K]: 6, [YANKI]: 1, [GOLGE]: 2, [PERDE]: 1, [SAVURUS]: 2 };
  const itemNames = ['abandoned-phylactery-pendulum', 'robe-of-the-blindspot', 'mountain-crushers-chained-monolith'].map(esyaAdi);
  const yukler = (r: Record<string, number>) => Object.fromEntries(Object.keys(DOLU).map((k) => [k, r[k]]));

  it('savaşta harcanan yük karaktere yazılır, sonraki savaş kalanla başlar', () => {
    const r = esyaSahnesi([], { cls: 'wizard', sheet: KAHRAMAN(itemNames) }, { surum: V });
    expect(yukler(r.c('A').resources)).toEqual(DOLU);
    const sheet = KAHRAMAN(itemNames);
    const ch = { id: 'p1', sheet, status: fullStatus(sheet) } as SavedCharacter;
    const KALAN = { [K]: 1, [YANKI]: 0, [GOLGE]: 1, [PERDE]: 0, [SAVURUS]: 0 };
    r.yama('A', { resources: { ...r.c('A').resources, ...KALAN } });
    const [sonra] = applyBattleResult([ch], { ...r.state, status: 'finished' });
    expect(yukler(sonra!.status!.resources)).toEqual(KALAN);
    expect(yukler(withStatus(combatantFromSheet(sheet, { id: 'A', ownerId: 'p1' }), sonra!).resources)).toEqual(KALAN);
    // Kartındaki dinlenme: kısa dinlenme doldurmaz; uzun dinlenmede Korku Yükü 1d4+2, öbürleri dolar.
    expect(yukler(shortRestStatus(sheet, sonra!.status!, 0, () => 0.5).status.resources)).toEqual(KALAN);
    expect(yukler(longRestStatus(sheet, sonra!.status!, () => 0).resources)).toEqual({ ...DOLU, [K]: 4 });
    expect(yukler(longRestStatus(sheet, sonra!.status!, () => 0.99).resources)).toEqual(DOLU);
  });

  it('boss kendi savaşına dolu başlar', () => {
    const dolu = (ad: string) => kagitBosslar().filter((k) => k.sheet.itemNames.includes(ad)).map((k) => sheetFoeCombatant(k.sheet, { id: 'X' }).resources);
    expect(itemNames.map((ad) => dolu(ad).length > 0)).toEqual([true, true, true]);
    for (const r of dolu(itemNames[0]!)) expect([r[K], r[YANKI]]).toEqual([6, 1]);
    for (const r of dolu(itemNames[1]!)) expect([r[GOLGE], r[PERDE]]).toEqual([2, 1]);
    for (const r of dolu(itemNames[2]!)) expect(r[SAVURUS]).toBe(2);
  });

  it('yüklerin kartta okunur adı var (ham kimlik yok)', () => {
    expect([K, GOLGE, PERDE, 'item:staff-of-fire'].map((id) => resourceLabel(id)))
      .toEqual(['Abandoned Phylactery Pendulum: Korku Yükü', 'Robe of the Blindspot: Gölge Kayması', 'Robe of the Blindspot: Zihin Perdesi', 'Staff of Fire']);
    const ham = items.flatMap((i) => Object.keys(itemResources(KAHRAMAN([i.name])))).filter((id) => /^item:|^pk-esya-/.test(resourceLabel(id)));
    expect(ham).toEqual([]);
  });
});

const iki = <T>(f: (surum: number) => T): [T, T] => [f(ONCE), f(V)];

describe('adıyla istenen eşya güçleri', () => {
  it('Elementler Asası: seçilen elementte hasar veren büyü turda bir +1d6 (kurtarmalı büyü dahil), başka elementte gelmez', () => {
    const at = (surum: number, spellName: string, slotLevel: number) => {
      const r = esyaSahnesi('staff-of-the-confluence', { cls: 'wizard', level: 9, silah: 'Quarterstaff', sheet: { spellNames: ['Fire Bolt', 'Fireball', 'Ray of Frost'] } }, { surum });
      expect(guc(r, 'staff-of-the-confluence/o3-2').hata).toBeUndefined();
      return hasarlar(r.yap({ type: 'cast_spell', actorId: 'A', spellName, targetId: 'B', targetIds: ['B'], targetHex: o(5, 4), slotLevel } as never), /Element Uyumu/);
    };
    expect(iki((v) => at(v, 'Fire Bolt', 0))).toEqual([[], ['fire:3']]);
    expect(iki((v) => at(v, 'Fireball', 3))).toEqual([[], ['fire:3']]);
    expect(at(V, 'Ray of Frost', 0)).toEqual([]);
  });

  it('Gök Yıldırımı Mızrağı: atış 100 ft, isabette 10 ft itme ve Prone; Huge hedef itilmez; atışın dışındaki isabet itmez', () => {
    const at = (surum: number, uzak: number, size: 'M' | 'L' | 'H' = 'M') => {
      const r = esyaSahnesi('skybolt-spear', { cls: 'fighter', silah: 'Spear', B: { size } }, { surum, place: { A: o(0, 3), B: o(uzak, 3), D: o(1, 7) }, tiles: Array.from({ length: 9 }, () => '.'.repeat(24)) });
      const s = guc(r, 'skybolt-spear/o1', { tetik: 'eylem' });
      return { r, s, itme: olay(s, 'pushed').length, prone: r.c('B').conditions.includes('Prone') };
    };
    expect(iki((v) => { const x = at(v, 6); return [x.s.hata, x.itme, x.prone]; })).toEqual([[undefined, 0, false], [undefined, 2, true]]);
    expect(iki((v) => at(v, 17).s.hata)).toEqual(['60 ft içinde olmalı.', undefined]);
    const { itme, prone } = at(V, 6, 'H');
    expect([itme, prone]).toEqual([0, false]);
    const yakin = at(V, 1);
    yakin.r.taze('A');
    yakin.r.yama('B', { pos: o(1, 3), conditions: [] });
    expect(olay(vur(yakin.r, 'spear'), 'pushed')).toHaveLength(0);
  });

  it('Kutsama Tacı: Shove, Hold Person, Topple, Sap, Slow ve Vex sayılır; Cleave sayılmaz', () => {
    const at = (surum: number, k: Kahraman, wid: string, f: (r: Sahne) => Sonuc) => {
      const r = esyaSahnesi('diadem-of-spellstrike', k, { surum });
      expect(f(r).hata).toBeUndefined();
      r.taze('A');
      return hasarlar(vur(r, wid), /Büyüsel Ahenk/);
    };
    const W: Kahraman = { cls: 'wizard', level: 9, scores: { int: 18 }, sheet: { weapons: [{ name: 'Quarterstaff' }], spellNames: ['Hold Person'] } };
    expect(iki((v) => at(v, W, 'quarterstaff', (r) => r.yap({ type: 'shove', actorId: 'A', targetId: 'B', effect: 'prone' })))).toEqual([[], ['bludgeoning:4']]);
    expect(iki((v) => at(v, W, 'quarterstaff', (r) => r.yap({ type: 'cast_spell', actorId: 'A', spellName: 'Hold Person', targetId: 'B', targetIds: ['B'], slotLevel: 2 })))).toEqual([[], ['bludgeoning:4']]);
    const F = (ad: string): Kahraman => ({ cls: 'fighter', scores: { int: 18 }, sheet: { weapons: [{ name: ad }], weaponMasteries: [ad.toLowerCase()] } as never });
    const ustalik = (surum: number) => ['Quarterstaff', 'Longsword', 'Club', 'Shortsword', 'Greataxe'].map((ad) => at(surum, F(ad), ad.toLowerCase(), (r) => vur(r, ad.toLowerCase()))[0] ?? null);
    expect(iki(ustalik)).toEqual([[null, null, null, null, null], ['bludgeoning:4', 'slashing:4', 'bludgeoning:4', 'piercing:4', null]]);
  });

  it('Dikenli Parmak İzi Kalkanı: tutan Shove turda bir hasar ve kanama verir, itme 10 ft olur; itilmeye karşı STR kurtarması avantajlı', () => {
    const at = (surum: number, effect: 'push' | 'prone', hexFeet?: 3) => {
      const r = esyaSahnesi('barbed-monolith-shield', { cls: 'fighter', sheet: { shield: true, weapons: [{ name: 'Longsword' }] } }, { surum, ...(hexFeet ? { state: { hexFeet } as never } : {}) });
      const s = r.yap({ type: 'shove', actorId: 'A', targetId: 'B', effect });
      return { r, s, ozet: [hasarlar(s, /Dikenli İtiş/), olay(s, 'pushed').length] };
    };
    expect(iki((v) => at(v, 'push').ozet)).toEqual([[[], 1], [['piercing:4', 'psychic:2'], 2]]);
    expect(iki((v) => at(v, 'prone').ozet)).toEqual([[[], 0], [['piercing:4', 'psychic:2'], 0]]);
    expect(at(V, 'push', 3).ozet).toEqual([['piercing:4', 'psychic:2'], 3]);
    const { r } = at(V, 'prone');
    // Aynı turda ikinci Shove hasar vermez; kanama iki tur sürer.
    expect(hasarlar(r.yap({ type: 'shove', actorId: 'A', targetId: 'B', effect: 'push' }), /Dikenli İtiş/)).toEqual([]);
    expect([1, 2, 3].map(() => r.turaGel('A').filter((e) => e.type === 'effect_tick').length)).toEqual([1, 1, 0]);
    // Shove'u savuşturan düşmana bir şey olmaz.
    const t = esyaSahnesi('barbed-monolith-shield', { cls: 'fighter', sheet: { shield: true, weapons: [{ name: 'Longsword' }] }, B: { saves: { str: 9, dex: 9, con: 9, int: 9, wis: 9, cha: 9 } } }, { surum: V });
    expect(hasarlar(t.yap({ type: 'shove', actorId: 'A', targetId: 'B', effect: 'push' }, zar({ kurtulma: 20 })), /Dikenli İtiş/)).toEqual([]);
  });

  it('"zırhsızken" güçleri alt sınıfı olmayan karakterde de işler; zırhla ya da kalkanla işlemez', () => {
    const sandalet = (surum: number, sheet: Kahraman['sheet'] = {}) => {
      const r = esyaSahnesi('windstep-sandals', { cls: 'monk', level: 2, scores: { wis: 16 }, sheet }, { surum });
      return [hasarlar(vur(r, 'unarmed-strike'), /Bilge Adım/), r.c('A').effects?.some((e) => e.speedFt === 5) ?? false];
    };
    expect(iki((v) => sandalet(v))).toEqual([[[], false], [['bludgeoning:1'], true]]);
    expect(sandalet(V, { armorName: 'Leather Armor' })).toEqual([[], false]);
    expect(sandalet(V, { shield: true })).toEqual([[], false]);
    const asa = (surum: number, armorName: string, giyilen: string[] = []) => {
      const r = esyaSahnesi(['unbound-balance-staff', ...giyilen], { cls: 'fighter', level: 2, silah: 'Quarterstaff', sheet: { armorName } }, { surum });
      vur(r, 'quarterstaff');
      return r.c('A').effects?.find((e) => e.saveMod)?.saveMod?.str ?? 0;
    };
    expect(iki((v) => asa(v, 'Zırhsız'))).toEqual([0, 1]);
    expect(asa(V, 'Leather Armor')).toBe(0);
    // KUSANMA: kuşanılan büyülü zırh da zırhtır (kâğıtta "Zırhsız" yazsa da); alt sınıfı olan karakterde de (`kusanma`: eğitimi olmasa da giymiş).
    expect(asa(V, 'Zırhsız', ['ravenwing-leather'])).toBe(0);
    for (const level of [2, 5]) {
      const r = esyaSahnesi(['windstep-sandals', 'ravenwing-leather'], { cls: 'monk', level, scores: { wis: 16 }, sheet: { armorName: 'Zırhsız', kusanma: 1, ...(level > 2 ? { subclassId: 'warrior-of-the-open-hand' } : {}) } }, { surum: V });
      expect(r.c('A').paket?.zirhsiz, String(level)).toBeUndefined();
      expect(hasarlar(vur(r, 'unarmed-strike'), /Bilge Adım/)).toEqual([]);
    }
  });
});
