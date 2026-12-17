/**
 * Gargantuan gövdesine haritada yer var mı (saf; React/DOM yok). GARGANTUAN-UCUS'ta Game Master seçicisi için `app/setup.ts`'te
 * yazıldı; URETEC-GARGANTUAN'da Serüven bölge üreteci de kullansın diye buraya taşındı (`journey/` `app/`'i içe aktarmaz).
 *
 * Haritanın (varyantın) en az bir çapasında gövdenin bütün altıgenleri geçerli zemindeyse (`placeProblem`: harita içi, engel,
 * ölümcül zemin, yüzemeyen için derin su değil) yer var. Diğer yaratıklar hesaba katılmaz. Sonuç önbellekte.
 */
import type { BattleState } from './types';
import { buildMapState, defaultRuleVersion, multiHexDefault } from './create';
import { placeProblem } from './movement';
import { izgaraSurumu } from './v2HaritaSurum';
import { getMap } from '../map/maps';
import { footprint, gargantuanFits, type FootprintSize } from '../rules/footprint';

/** Yeni savaşın ızgarası (güncel kural sürümüyle: v2 kapatılmamışsa 2). */
export const yeniIzgara = (): 1 | 2 => izgaraSurumu(defaultRuleVersion());

const cache = new Map<string, boolean>();

/**
 * `shape`: `'G'` gerçek Gargantuan gövdesi (boyut sınırının altındaki haritada yer yok), `'auto'` motorun yedeğiyle aynı
 * (sınırın altında Huge şekli, `multiHexMax`).
 */
export function gargantuanRoomAt(mapId: string, variantId: string, swims = false, shape: 'G' | 'auto' = 'auto'): boolean {
  const izgara = yeniIzgara();
  const key = `${mapId}:${variantId}:${swims ? 1 : 0}:${shape}:${izgara}`;
  const hit = cache.get(key);
  if (hit !== undefined) return hit;
  const m = getMap(mapId, { variantId, izgara });
  const hexFeet = m.hexFeet ?? 5;
  const fits = gargantuanFits(m.size, { hexFeet });
  let ok = false;
  if (fits || shape === 'auto') {
    const size: FootprintSize = fits ? 'G' : 'H';
    const rules = defaultRuleVersion();
    const state = { id: 'oda-tarama', environmentId: m.environmentId, status: 'setup', round: 1, order: [], turnIndex: 0, combatants: {},
      map: buildMapState(m, variantId, {}, undefined, undefined, rules), kuralSurumu: rules, multiHex: true,
      ...(hexFeet !== 5 ? { hexFeet } : {}) } as unknown as BattleState;
    const actor = swims ? { swimFt: 30 } : undefined;
    for (let row = 0; row < m.size.rows && !ok; row++) for (let col = 0; col < m.size.cols && !ok; col++) {
      ok = footprint({ col, row }, size, hexFeet).every((h) => placeProblem(state, h, actor) === null);
    }
  }
  cache.set(key, ok);
  return ok;
}

/**
 * URETEC-GARGANTUAN: kurulumda çok altıgen açık olacaksa (`multiHexDefault`: 3 ft v2 haritası) Gargantuan gerçek gövdesiyle
 * (37 altıgen) bu haritanın verilen varyantlarının hepsinde yer bulmalı; çok altıgen kapalıysa (5 ft) gövde tek altıgen, hep sığar.
 */
export function gargantuanPlaceable(mapId: string, variantIds: readonly string[], swims = false): boolean {
  const hexFeet = getMap(mapId, { izgara: yeniIzgara() }).hexFeet ?? 5;
  if (!multiHexDefault(hexFeet)) return true;
  return variantIds.every((v) => gargantuanRoomAt(mapId, v, swims, 'G'));
}
