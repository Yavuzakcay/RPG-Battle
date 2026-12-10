/**
 * Görev GEM-TAM (kural sürümü 132+): 131 altın imzası (`gemTam131-altin.json`, GEM-TAM öncesi ağaçtan) 131'de aynen; güncel sürüm
 * çökmesiz. Faz 2 (134): 132 altını (`gemTam132-altin.json`, Faz 2 öncesi birlesik ağacından) 132'de aynen. Faz 3 (135): 134 altını (`gemTam134-altin.json`, Faz 3 öncesi birlesik 88bef5e7 ağacından) 134'te aynen. Hızlı alt küme (her hattın Kadim'i, Yetişkin Alfa ve Omega; tohum 1). Bütün 20 × 2: `npx vite-node src/sim/gemTamSig.ts`.
 */
import { afterEach, describe, expect, it } from 'vitest';
import altin from './gemTam131-altin.json';
import altin132 from './gemTam132-altin.json';
import altin134 from './gemTam134-altin.json';
import { bossDengeSig } from './bossDengeSig';
import { GEM_TAM_SATIRLARI } from './gemTamSatir';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';

const A = altin as Record<string, string>;
const A132 = altin132 as Record<string, string>;
const A134 = altin134 as Record<string, string>;
const IDS = ['alphawyrm', 'omegawyrm', 'deltawyrm', 'sigmawyrm', 'gammawyrm', 'alphadrake', 'omegadrake'];
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('GEM-TAM: 131, 132 ve 134 eski = yeni', () => {
  for (const id of IDS) {
    it(`${id}: 131 imzası altınla aynı, güncel çökmesiz`, () => {
      expect(bossDengeSig(id, 1, 131, GEM_TAM_SATIRLARI[id]), id).toBe(A[`${id}:1`]);
      expect(bossDengeSig(id, 1, 132, GEM_TAM_SATIRLARI[id]), `${id} 132`).toBe(A132[`${id}:1`]);
      expect(bossDengeSig(id, 1, 134, GEM_TAM_SATIRLARI[id]), `${id} 134`).toBe(A134[`${id}:1`]);
      expect(bossDengeSig(id, 1, CURRENT_RULES, GEM_TAM_SATIRLARI[id])).toMatch(/^[0-9a-f]{12}$/);
    }, 600_000);
  }
});
