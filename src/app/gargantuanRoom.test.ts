import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { gargantuanHasRoom, gargantuanNoRoom } from './setup';
import { setVarsayilanIzgara } from '../map/maps';

// GARGANTUAN-UCUS (yalnız arayüz): Game Master seçicisi boyut yetse de haritada Gargantuan'ın sığacağı açık alan yoksa uyarır.
describe('Gargantuan için açık alan (v2 haritalar)', () => {
  beforeEach(() => setVarsayilanIzgara(2));
  afterEach(() => setVarsayilanIzgara(1));

  it('Buzul Tapınağı ve Ork Kampı: 35×18 ama 37 altıgenlik gövdeye yer yok', () => {
    expect(gargantuanHasRoom('buzul-tapinak', 'gunduz')).toBe(false);
    expect(gargantuanHasRoom('orman-ork-kampi', 'gunduz')).toBe(false);
    expect(gargantuanNoRoom('buzul-tapinak', 'gunduz', [{ monster: { size: 'G' } }], true)).toBe(true);
  });

  it('Açık Buzul: yer var; çok altıgen kapalıyken ya da Gargantuan yokken uyarı yok', () => {
    expect(gargantuanHasRoom('buzul-acik', 'gunduz')).toBe(true);
    expect(gargantuanNoRoom('buzul-acik', 'gunduz', [{ monster: { size: 'G' } }], true)).toBe(false);
    expect(gargantuanNoRoom('buzul-tapinak', 'gunduz', [{ monster: { size: 'G' } }], false)).toBe(false);
    expect(gargantuanNoRoom('buzul-tapinak', 'gunduz', [{ monster: { size: 'H' } }], true)).toBe(false);
  });
});
