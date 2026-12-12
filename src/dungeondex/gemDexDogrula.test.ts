/**
 * Görev GEM-IMZA-DOGRULA: taş ejderhaların Dungeondex metni savaştaki değerlerle aynı (baz yaratık doğrulaması). Kayıt
 * (`data/canavarlar-kadim.json` `canavarlar`) baz kalır; savaş katmanı (`create.ts`: 135 + 138 kolları) Dungeondex'te de gösterilir.
 * Metinler `node scripts/katalog-f2-kadim.mjs` üretir.
 */
import { describe, expect, it } from 'vitest';
import { getMonster } from '../data';
import { combatantFromMonster } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { gemTam3Monster } from '../battle/gemTam3Core';
import { gemSpec } from '../battle/gemImzaCore';
import kadim from '../../data/canavarlar-kadim.json';
import tr from '../../data/aciklamalar-tr-canavar.json';
import en from '../../data/aciklamalar-en-canavar.json';

const K = kadim as unknown as { hatlar: Record<string, { kimlikler: string[] }>; dex: Record<string, { hpZar: string; kazma?: number }>;
  ozellikler: Record<string, Array<{ anahtar: string; ad: string; tur: string }>> };
const TR = (tr as unknown as { canavar: Record<string, string> }).canavar;
const EN = (en as unknown as { canavar: Record<string, string> }).canavar;
const HATLAR = ['alpha', 'omega', 'delta', 'sigma', 'gamma'];
const ids = HATLAR.flatMap((h) => K.hatlar[h]!.kimlikler.map((id, evre) => ({ id, hat: h, evre })));
const zarOrt = (s: string): number => {
  const m = /^(\d+)d(\d+)(?: ([+−]) (\d+))?$/.exec(s);
  if (!m) throw new Error(s);
  return Math.floor(Number(m[1]) * (Number(m[2]) + 1) / 2) + (m[3] ? (m[3] === '+' ? 1 : -1) * Number(m[4]) : 0);
};

describe('GEM-IMZA-DOGRULA: Dungeondex = savaş değerleri', () => {
  it('20 evre', () => expect(ids).toHaveLength(20));
  for (const { id, hat, evre } of ids) {
    it(id, () => {
      const c = combatantFromMonster(getMonster(id), { id: 'x', kuralSurumu: CURRENT_RULES });
      // Can zarının ortalaması savaştaki azami can.
      expect(zarOrt(K.dex[id]!.hpZar), 'hpZar').toBe(c.maxHp);
      // Dungeondex'in gösterdiği CA (`catalog.ts` aynı katmanı uygular).
      expect(gemTam3Monster(getMonster(id), CURRENT_RULES).ac).toBe(c.ac);
      const feats = K.ozellikler[id]!;
      // İmza nefesi: DC savaştakiyle aynı.
      const breathAtk = c.attacks.find((a) => a.save && a.area?.shape === 'cone');
      expect(breathAtk, 'nefes').toBeTruthy();
      const nefes = feats.find((f) => TR[f.anahtar]?.startsWith('İmza nefesi'))!;
      expect(TR[nefes.anahtar]).toContain(`DC ${breathAtk!.save!.dc}`);
      expect(nefes.ad).toContain(`Recharge ${breathAtk!.recharge ?? 5}–6`);
      // Bite: isabet savaştakiyle aynı.
      const bite = c.attacks.find((a) => a.name === 'Bite')!;
      expect(EN[`${id}/action:bite`]).toContain(`+${bite.bonus},`);
      // İmza satırları (TR ve EN).
      const bonus = feats.filter((f) => f.tur === 'bonus');
      if (hat !== 'alpha' || evre === 3) expect(bonus.length, 'imza').toBe(1);
      for (const f of feats) { expect(TR[f.anahtar], f.anahtar).toBeTruthy(); expect(EN[f.anahtar], f.anahtar).toBeTruthy(); }
      const has = (slug: string) => feats.some((f) => f.anahtar === `${id}/trait:${slug}`);
      if (hat === 'omega') expect(has('swallow')).toBe(evre >= 1);
      if (hat === 'sigma') expect(has('prism-ward')).toBe(true);
      if (hat === 'delta') expect(has('storm-veil')).toBe(true);
      if (hat === 'gamma') expect(has('frozen-dread')).toBe(true);
      // Derin kazan Omega'nın kazma hızı hız satırında.
      if (hat === 'omega') expect(K.dex[id]!.kazma ?? 0).toBe(evre >= 2 ? (gemSpec({ kuralSurumu: CURRENT_RULES } as never, c)?.kazmaFt ?? -1) : 0);
    });
  }
});
