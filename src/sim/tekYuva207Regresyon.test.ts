/** Görev KUSANMA PR 2 (kural sürümü 207) regresyonu: Mühür Taşı takılı olmayan savaşta **207 = 206**. Hepsi: `$env:TEKYUVA207_TAM=1` (yoksa 3 ft'te yalnız Orman). */
import { afterEach, describe, expect, it } from 'vitest';
import { signature } from './mc3EskiYeni';
import { TEK_YUVA_VERSION } from '../battle/kusanmaSurum';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.TEKYUVA207_TAM === '1';
afterEach(() => { setVarsayilanIzgara(1); });

describe('KUSANMA PR 2: yuvasız savaş aynı', () => {
  for (const izgara of [1, 2] as const) for (const id of ['col', 'kale', 'magara', 'orman']) {
    if (!TAM && izgara === 2 && id !== 'orman') continue;
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: 207 = 206`, () => {
      setVarsayilanIzgara(izgara);
      expect(signature(id, 1, TEK_YUVA_VERSION)).toBe(signature(id, 1, TEK_YUVA_VERSION - 1));
    }, 1_800_000);
  }
});
