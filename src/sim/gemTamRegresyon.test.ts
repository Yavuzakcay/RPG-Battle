/**
 * Görev GEM-TAM (kural sürümü 132+): 131 altın imzası (`gemTam131-altin.json`, GEM-TAM öncesi ağaçtan) 131'de aynen; güncel sürüm
 * çökmesiz. Hızlı alt küme (her hattın Kadim'i, Yetişkin Alfa ve Omega; tohum 1). Bütün 20 × 2: `npx vite-node src/sim/gemTamSig.ts`.
 */
import { afterEach, describe, expect, it } from 'vitest';
import altin from './gemTam131-altin.json';
import { bossDengeSig } from './bossDengeSig';
import { GEM_TAM_SATIRLARI } from './gemTamSatir';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';

const A = altin as Record<string, string>;
const IDS = ['alphawyrm', 'omegawyrm', 'deltawyrm', 'sigmawyrm', 'gammawyrm', 'alphadrake', 'omegadrake'];
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('GEM-TAM: 131 eski = yeni', () => {
  for (const id of IDS) {
    it(`${id}: 131 imzası altınla aynı, güncel çökmesiz`, () => {
      expect(bossDengeSig(id, 1, 131, GEM_TAM_SATIRLARI[id]), id).toBe(A[`${id}:1`]);
      expect(bossDengeSig(id, 1, CURRENT_RULES, GEM_TAM_SATIRLARI[id])).toMatch(/^[0-9a-f]{12}$/);
    }, 600_000);
  }
});
