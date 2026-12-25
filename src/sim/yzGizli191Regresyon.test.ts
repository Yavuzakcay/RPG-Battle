/**
 * Kural sürümü 191 (YZ-GIZLI) regresyonu: Çöl/Kale/Mağara/Orman, 1 tohum, 5 ft (v1) ve 3 ft (v2) ızgara.
 * - 190, 175 altınıyla aynı (`s177-altin.json`; standart parti, Rogue'lu).
 * - **Gizlenen yokken 191 = 190:** bonus eylemle gizlenebilen kimsenin olmadığı savaş (Rogue'suz `buyucu` partisi; goblinli Kale'de
 *   düşman Kolay). 191'in gizlenmeye bağlı olmayan tek kuralı, menzilli düşmanın siperli atış yeri (`yz191.siperAday`), burada kapalı.
 * Hepsi: `$env:YZGIZLI191_TAM=1` (yoksa 3 ft'te yalnız Orman).
 */
import { afterEach, describe, expect, it } from 'vitest';
import altin from './s177-altin.json';
import yz from '../../data/yapay-zeka.json';
import { setPartyKind, setSimYz } from './balance';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { YZ_GIZLI_VERSION } from '../battle/yzGizliSurum';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.YZGIZLI191_TAM === '1';
const HEPSI = ['col', 'kale', 'magara', 'orman'];
const SIPER = yz.yz191.siperAday;
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); setPartyKind('standart'); setSimYz(undefined); yz.yz191.siperAday = SIPER; });

describe('YZ-GIZLI: gizlenen yokken savaş aynı', () => {
  it('güncel sürüm en az 191', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(YZ_GIZLI_VERSION));
  for (const izgara of [1, 2] as const) for (const id of HEPSI) {
    if (!TAM && izgara === 2 && id !== 'orman') continue;
    const ad = `${izgara === 1 ? '5 ft' : '3 ft'} ${id}`;
    it(`${ad}: 190 = 175 altını`, () => {
      setVarsayilanIzgara(izgara);
      expect(signature(id, 1, YZ_GIZLI_VERSION - 1)).toBe((altin as Record<string, string>)[`${izgara}:${id}:175`]);
    }, 1_800_000);
    it(`${ad}: gizlenebilen yokken 191 = 190`, () => {
      setVarsayilanIzgara(izgara);
      setPartyKind('buyucu');
      if (id === 'kale') setSimYz({ zorluk: { enemies: 'kolay' } });
      yz.yz191.siperAday = 0;
      expect(signature(id, 1, YZ_GIZLI_VERSION)).toBe(signature(id, 1, YZ_GIZLI_VERSION - 1));
    }, 1_800_000);
  }
});
