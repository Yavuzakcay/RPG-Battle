/**
 * Görev DENGE-SIFIR (kural sürümü 138): yalnız süregelen/gecikmeli hasar taşıyan etki değerlendiricide zayıflatma sayılmaz;
 * Multiattack'ı yalnız büyüye inmiş canavar önce yakın dövüşe yürür.
 */
import { GOVDE158_VERSION } from './govde158Surum';
import { SIGMA_GORUNMEZ_VERSION } from './sigmaGorunmezSurum';
import { afterEach, describe, expect, it } from 'vitest';
import { effectWeight } from './ai/preview';
import { DENGE_SIFIR_VERSION, dengeSifirOn } from './dengeSifirSurum';
import { GEM_DOGRULA_VERSION } from './gemDogrulaSurum';
import { OMEGA_DREN_VERSION } from './omegaDrenSurum';
import { mk } from './fixtures';
import { startBattle } from './index';
import { chooseCommand } from './ai';
import { combatantFromMonster, setDefaultRuleVersion } from './create';
import { CURRENT_RULES } from './ruleVersion';
import { getMonster } from '../data';
import { distance } from '../rules/hex';
import { gemImzaSetup } from './gemImzaCore';
import { GEM3, gemAyarAt } from './gemTam3Core';
import { GEM2 } from './gemTam2Core';
import type { ActiveEffect, BattleState, Combatant, Command } from './types';

describe('DENGE-SIFIR: gecikmeli hasar etkisinin değeri', () => {
  const acid = { id: 'acid-arrow', name: 'Acid Arrow', sourceId: 'x', delayed: { dice: '2d4', type: 'acid' } } as unknown as ActiveEffect;
  it('137 ve altı: tanınmayan etki varsayılan değer (eski davranış)', () => {
    expect(effectWeight(acid)).toBeCloseTo(0.25);
    expect(dengeSifirOn({ kuralSurumu: DENGE_SIFIR_VERSION - 1 })).toBe(false);
  });
  it('138+: yalnız gecikmeli/süregelen hasar 0; denetim alanı varsa değeri aynı', () => {
    expect(dengeSifirOn({ kuralSurumu: DENGE_SIFIR_VERSION })).toBe(true);
    expect(effectWeight(acid, true)).toBe(0);
    expect(effectWeight({ ...acid, delayed: undefined, ongoing: { dice: '1d6' } } as unknown as ActiveEffect, true)).toBe(0);
    const dis = { ...acid, attackDis: {} } as unknown as ActiveEffect;
    expect(effectWeight(dis, true)).toBeCloseTo(effectWeight(dis));
    const plain = { id: 'x', name: 'x', sourceId: 'x' } as unknown as ActiveEffect;
    expect(effectWeight(plain, true)).toBeCloseTo(0.25);
  });
});

describe('DENGE-SIFIR: yalnız büyüye inmiş Multiattack yerine yaklaşma', () => {
  // Erişimde düşman yokken Multiattack planı yalnız yerine geçen büyüden oluşur (Yetişkin Kara: Acid Arrow). 138+'da canavar
  // önce saldırılarını yapabileceği yere yürür; 137'de uzaktan büyülü Multiattack (eski davranış).
  const sword = { label: 'Longsword', attackBonus: 5, damage: '1d8+3', damageType: 'slashing', ranged: false, spell: false, tag: 'longsword' } as never;
  const run = (ver: number) => {
    setDefaultRuleVersion(ver);
    const drag = { ...combatantFromMonster(getMonster('adult-black-dragon'), { id: 'D', kuralSurumu: ver }), side: 'enemies' as const,
      flySpeed: 0, attacks: combatantFromMonster(getMonster('adult-black-dragon'), { id: 'D', kuralSurumu: ver }).attacks.map((a) => ({ ...a, recharge: undefined, used: true })) };
    const pc = mk('F', { ownerId: 'p1', weaponOptions: [sword], hp: 300, maxHp: 300 });
    const s0 = startBattle('ds', 'ds', [drag as never, pc], () => 0.5, { kuralSurumu: ver, map: { id: 'col', variantId: 'gunduz', ruleToggles: { darkness: false, trap: false } } } as never).state;
    const combatants = { ...s0.combatants, D: { ...(s0.combatants.D as Combatant), pos: { col: 9, row: 3 } }, F: { ...(s0.combatants.F as Combatant), pos: { col: 3, row: 3 } } };
    const s: BattleState = { ...s0, status: 'active', order: ['D', 'F'], turnIndex: 0, combatants, map: { ...(s0.map as NonNullable<BattleState['map']>), objects: [] } };
    return chooseCommand(s) as Command;
  };
  afterEach(() => setDefaultRuleVersion(CURRENT_RULES));
  it('138+: düşmana bitişik yere yürür; 137: büyü menzilinde uzakta durur', () => {
    const yeni = run(DENGE_SIFIR_VERSION);
    const eski = run(DENGE_SIFIR_VERSION - 1);
    const F = { col: 3, row: 3 };
    expect(yeni.type === 'move' && distance(yeni.to, F)).toBe(1);
    expect(eski.type === 'move' && distance(eski.to, F)).toBeGreaterThan(1);
  });
});

describe('DENGE-SIFIR: taş ejderha denge katmanı 138 (`data/gem-tam3.json` `s138`)', () => {
  const HATLAR = Object.values(GEM2.kimlikler);
  const hpAt = (id: string, v: number): number => {
    const c = combatantFromMonster(getMonster(id), { id: 'X', kuralSurumu: v });
    gemImzaSetup({ kuralSurumu: v }, c);
    return c.maxHp;
  };
  it('138+ `s138` satırı 135 ayarının üstüne yazılır; 137 aynen', () => {
    expect(gemAyarAt('alphyr', DENGE_SIFIR_VERSION - 1)).toEqual(GEM3.ayar.alphyr);
    expect(gemAyarAt('alphyr', DENGE_SIFIR_VERSION)?.can).toBe(1.1);
    expect(hpAt('alphyr', DENGE_SIFIR_VERSION)).toBe(Math.round(getMonster('alphyr').hp * 1.1));
    expect(hpAt('alphyr', DENGE_SIFIR_VERSION - 1)).toBe(Math.round(getMonster('alphyr').hp * 1.4));
  });
  // Görev GEM-IMZA-DOGRULA: 140 (s140 katmanı), OMEGA-DREN: 142 (s142) için de aynı sınırlar.
  it.each([DENGE_SIFIR_VERSION, GEM_DOGRULA_VERSION, OMEGA_DREN_VERSION, GOVDE158_VERSION, SIGMA_GORUNMEZ_VERSION])('%i birleşik ayarda her kol ±%%25 (gerekçesiz) ve can sırası korunur', (V) => {
    for (const id of Object.keys({ ...GEM3.s138, ...GEM3.s140, ...GEM3.s142, ...GEM3.s158, ...GEM3.s159 }).filter((k) => !k.startsWith('_'))) {
      // Yalnız o sürümde etkin katmanı olan kimlik (s142'deki Omegatain 140'ta katmansız).
      const a = gemAyarAt(id, V);
      if (!a) continue;
      const m = getMonster(id);
      for (const k of [a.can, a.hasar]) if (k !== undefined) expect(Math.abs(k - 1), id).toBeLessThanOrEqual(0.25);
      if (a.ac !== undefined) expect(Math.abs(a.ac), id).toBeLessThanOrEqual(m.ac * 0.25);
      const dc = Math.max(...m.attacks.filter((x) => x.save).map((x) => x.save!.dc));
      if (a.dc !== undefined) expect(Math.abs(a.dc), id).toBeLessThanOrEqual(dc * 0.25);
    }
    for (const ids of HATLAR) {
      const hp = ids.map((id) => hpAt(id, V));
      for (let i = 0; i < 3; i++) expect(hp[i]! / hp[i + 1]!, `${ids[i]} / ${ids[i + 1]}`).toBeLessThanOrEqual(0.85);
    }
  });
});
