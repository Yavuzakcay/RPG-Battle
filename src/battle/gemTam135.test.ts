/**
 * Görev GEM-TAM Faz 3 (kural sürümü 135): taş ejderha denge katmanı (`data/gem-tam3.json`). 134 ve altı aynen (ayrıntılı eski =
 * yeni imzası `src/sim/gemTamRegresyon.test.ts`).
 */
import { describe, expect, it } from 'vitest';
import { getMonster } from '../data';
import { combatantFromMonster } from './create';
import { gemImzaSetup } from './gemImzaCore';
import { GEM3, gemTam3Monster, scaleDice } from './gemTam3Core';
import { GEM2 } from './gemTam2Core';
import { GEM_TAM3_VERSION } from './gemTam3Surum';
import { CURRENT_RULES } from './ruleVersion';

const V = GEM_TAM3_VERSION;
const HATLAR = Object.values(GEM2.kimlikler);
const hpAt = (id: string, v: number): number => {
  const c = combatantFromMonster(getMonster(id), { id: 'X', kuralSurumu: v });
  gemImzaSetup({ kuralSurumu: v }, c);
  return c.maxHp;
};

describe('GEM-TAM Faz 3: sürüm ve katman', () => {
  it('135 güncel; 134 kaydı katmansız', () => {
    expect(V).toBe(135);
    expect(CURRENT_RULES).toBeGreaterThanOrEqual(V);
    for (const id of HATLAR.flat()) expect(gemTam3Monster(getMonster(id), V - 1)).toBe(getMonster(id));
  });
  it('131 can çarpanı 135\'te yok (baz çizgi çarpansız), 134\'te var', () => {
    const base = getMonster('omegawyrm').hp;
    expect(hpAt('omegawyrm', V - 1)).toBe(Math.round(base * 1.6));
    expect(hpAt('omegawyrm', V)).toBe(Math.round(base * (GEM3.ayar.omegawyrm?.can ?? 1)));
  });
  it('zar ölçekleme', () => {
    expect(scaleDice('3d10+6', 1.2)).toBe('4d10+7');
    expect(scaleDice('14d8', 0.8)).toBe('11d8');
    expect(scaleDice('1d4', 0.5)).toBe('1d4');
    expect(scaleDice('2d6-2', 1)).toBe('2d6-2');
  });
  it('saldırı başına ayar: Recharge, zar, alan (135+)', () => {
    const keep = GEM3.ayar.alphyr;
    try {
      GEM3.ayar.alphyr = { saldiri: { 'Tidal Surge': { recharge: 4, zar: '4d8', alanFt: 20 } } };
      const t = gemTam3Monster(getMonster('alphyr'), V).attacks.find((x) => x.name === 'Tidal Surge')!;
      expect(t).toMatchObject({ recharge: 4, damageDice: '4d8', range: [20, 20] });
      if (t.area) expect(t.area.sizeFt).toBe(20);
      expect(gemTam3Monster(getMonster('alphyr'), V - 1).attacks.find((x) => x.name === 'Tidal Surge')).toMatchObject({ recharge: 5, damageDice: '3d8' });
    } finally { if (keep) GEM3.ayar.alphyr = keep; else delete GEM3.ayar.alphyr; }
  });
  it('her kol baz değerin en çok ±%25\'i', () => {
    for (const [id, a] of Object.entries(GEM3.ayar)) {
      const m = getMonster(id);
      // Gerekçeli aşım `data/gem-tam3.json` `gerekce` (`<kimlik>.<kol>`).
      const ok = (kol: string) => !!GEM3.gerekce?.[`${id}.${kol}`];
      for (const [kol, k] of [['can', a.can], ['hasar', a.hasar]] as const) if (k !== undefined && !ok(kol)) expect(Math.abs(k - 1), `${id}.${kol}`).toBeLessThanOrEqual(0.25);
      if (a.ac !== undefined) expect(Math.abs(a.ac), id).toBeLessThanOrEqual(m.ac * 0.25);
      const bonus = Math.max(...m.attacks.filter((x) => !x.save).map((x) => x.bonus));
      const dc = Math.max(...m.attacks.filter((x) => x.save).map((x) => x.save!.dc));
      if (a.isabet !== undefined) expect(Math.abs(a.isabet), id).toBeLessThanOrEqual(bonus * 0.25);
      if (a.dc !== undefined) expect(Math.abs(a.dc), id).toBeLessThanOrEqual(dc * 0.25);
    }
  });
  it('can sırası: 135\'te her evre bir üstünün en çok %85\'i', () => {
    for (const ids of HATLAR) {
      const hp = ids.map((id) => hpAt(id, V));
      for (let i = 0; i < 3; i++) expect(hp[i]! / hp[i + 1]!, `${ids[i]} ${hp[i]} / ${ids[i + 1]} ${hp[i + 1]}`).toBeLessThanOrEqual(0.85);
    }
  });
});
