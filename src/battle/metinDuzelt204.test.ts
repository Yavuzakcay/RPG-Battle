/**
 * Görev METIN-DUZELT PR D (kural sürümü 204): Ray of Sickness'ın Poisoned'ı, üç boss eşyasının yükü ve eksik kalan eşya güçleri.
 * 203 ve altı aynen.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { kagitBosslar, sheetFoeCombatant } from '../app/sheetFoe';
import { applyBattleResult, withStatus } from '../app/partyStatus';
import type { SavedCharacter } from '../app/types';
import { items } from '../data';
import { blankCharacter } from '../rules/builder';
import { fullStatus, longRestStatus, shortRestStatus } from '../rules/characterRest';
import { itemResources } from '../rules/itemCharges';
import type { CharacterSheet } from '../rules/stats';
import { resourceLabel } from '../ui/classLabel';
import { combatantFromSheet, setDefaultRuleVersion } from './create';
import { esyaAdi, esyaSahnesi, zar, type Kahraman } from './metinKit';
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

  it('isabette hedef, büyücünün bir sonraki turunun sonuna dek Poisoned; ıskada ve 203\'te değil', () => {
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
