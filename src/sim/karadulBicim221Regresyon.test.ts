/**
 * Kural sürümü 221 (KARADUL-BICIM) regresyonu. (1) Karadul'lu partide **217 ve 220 = görev öncesi ağaç** (`karadulBicim-altin.json`: `k18-druid`,
 * Çöl/Orman, 7 ve 15. seviye). (2) Karadul yoksa **221 = 220**: Çöl/Kale/Mağara/Orman, 5 ft (v1) ve 3 ft (v2) ızgara; Toprak Çemberi'li Druid
 * partisi. Hepsi: `$env:KARADUL221_TAM=1` (yoksa 3 ft'te yalnız Orman).
 */
import { afterEach, describe, expect, it } from 'vitest';
import altin from './karadulBicim-altin.json';
import { KARADUL_VAKA, karadulImza, karadulSavasi } from './karadulEskiYeni';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { KARADUL_BICIM_VERSION as V } from '../battle/karadulBicimSurum';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.KARADUL221_TAM === '1';
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('KARADUL-BICIM: eski sürüm aynı', () => {
  it('güncel sürüm en az KARADUL_BICIM_VERSION', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(V));
  for (const [v, imza] of [[217, altin.imza], [V - 1, altin.imza220]] as const) for (const [id, level] of KARADUL_VAKA) it(`Karadul ${id}/${level}: ${v} = görev öncesi`, () => {
    expect(karadulImza(id, level, v)).toBe((imza as Record<string, string>)[`${id}/${level}`]);
  }, 600_000);
  it('Karadul 15. seviye: 221\'de Veshrathul Vidua savaşa girer', () => {
    const c = Object.values(karadulSavasi('orman', 15, V).combatants).find((x) => x.features?.some((f) => f.key === 'ev:karadul/matriarch'));
    expect(c?.resources.karadulAna).toBe(0);
  }, 600_000);
  it('Toprak Çemberi: 221 = 220 (son durum, sürüm alanı hariç)', () => {
    const son = (v: number) => { const { kuralSurumu: _k, ...s } = karadulSavasi('col', 7, v, 1, 'circle-of-the-land'); return JSON.stringify(s); };
    expect(son(V)).toBe(son(V - 1));
  }, 600_000);
  for (const izgara of [1, 2] as const) for (const id of ['col', 'kale', 'magara', 'orman']) {
    if (!TAM && izgara === 2 && id !== 'orman') continue;
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: yeni = eski`, () => {
      setVarsayilanIzgara(izgara);
      expect(signature(id, 1, V)).toBe(signature(id, 1, V - 1));
    }, 1_800_000);
  }
});
