/**
 * Görev KALE-GECE-KAPISI (kural sürümü 128) test fikstürü: kale gece kapısı (15×7). Katalogda (harita/<bolge>/) yer almaz;
 * gerçek kale haritaları (v2 gece görselleri) harita kuyruğunun Yerleşim aşamasında bağlanacak. Testler zemini, nesneleri ve
 * kuralı savaş durumuna ezme olarak koyar (`MapState.tiles`, `MapState.objects`, `MapState.kapiKurali`). Düzen (0 tabanlı):
 * - 0–3. sütun dış kıyı; 4–5. sütun hendek (`w`), köprü (4, 3)–(5, 3) düşünce `p`.
 * - Zincirler hendekte (4, 2) ve (4, 4); köprü altı (tutanların yeri) kıyıda (3, 2)–(3, 4).
 * - 6. sütun sur (`s`), kapı aralığında kepenk (6, 3); 7. sütun sur, aralığında kale kapısı (7, 3); 8–14. sütun avlu.
 * - Kapı önü (kızgın yağ) (5, 3).
 */
import type { KapiKurali } from '../../battle/types';
import type { Offset } from '../../rules/hex';

export const KALE_KAPI_TILES = [
  '....wwss.......',
  '....wwss.......',
  '....wwss.......',
  '....ww.........',
  '....wwss.......',
  '....wwss.......',
  '....wwss.......',
];

const o = (col: number, row: number): Offset => ({ col, row });

/** Kapının nesneleri (0 tabanlı; `presetObjects` girdisi). */
export const KALE_KAPI_OBJECTS: Array<{ id: string; kind: string; at: Offset }> = [
  { id: 'zincir-kuzey', kind: 'gate_chain', at: o(4, 2) },
  { id: 'zincir-guney', kind: 'gate_chain', at: o(4, 4) },
  { id: 'kopru', kind: 'gate_bridge', at: o(4, 3) },
  { id: 'kepenk', kind: 'gate_portcullis', at: o(6, 3) },
  { id: 'kapi', kind: 'gate_door', at: o(7, 3) },
];

/** Varyant kuralı (1 tabanlı [sütun, satır], harita verisindeki gibi); `gorseller` yalnız şema örneği. */
export const KALE_KAPI_KURALI: KapiKurali = {
  id: 'kapiGecidi',
  surum: 128,
  baslangic: 1,
  kopru: [[5, 4], [6, 4]],
  kopruAlti: [[4, 3], [4, 4], [4, 5]],
  kapiOnu: [[6, 4]],
  gorseller: { 1: 'maps/test/kale-kapi-1.webp', 2: 'maps/test/kale-kapi-2.webp', 3: 'maps/test/kale-kapi-3.webp', 4: 'maps/test/kale-kapi-4.webp' },
};
