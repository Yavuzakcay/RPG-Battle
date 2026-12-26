/** Görev YOLDAS-SAVAS: 215 öncesi yoldaş kaydının okunması (düdüğe geçiş `duduk.test.ts`). */
import { expect, it } from 'vitest';
import { demoCharacters } from '../screens/fixtures';
import type { SavedCharacter } from './builder';
import { yoldasGoc, type Yoldas } from './yoldas';

const CH = demoCharacters()[0] as SavedCharacter;
it('dosyadan gelen bozuk satırlar atlanır, değerler kırpılır; yoldaşsız karakter aynı nesne', () => {
  const c = yoldasGoc({ ...CH, yoldasSecili: 'y9', yoldaslar: [{ no: 'y1', canavar: 'wolf', hp: -3, bitkinlik: 9, ad: 'x'.repeat(90) }, { no: 'y1', canavar: 'wolf' }, { no: '1', canavar: 'wolf' }, null, { no: 'y2' }] as unknown as Yoldas[] });
  expect(c.yoldaslar).toEqual([{ no: 'y1', canavar: 'wolf', ad: 'x'.repeat(40), bitkinlik: 5 }]);
  expect(c.yoldasSecili).toBeUndefined();
  expect(yoldasGoc(CH)).toBe(CH);
});
