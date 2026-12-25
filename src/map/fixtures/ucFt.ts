/**
 * Görev V2-HARITA B (PR-B3) test fikstürü: 3 ft (ince) ızgaralı örnek harita ("uc-ft-ornek", 25×12). Katalogda (harita/<bolge>/)
 * yer almaz, hiçbir gerçek harita 3 ft değil (v2 haritalar V2-HARITA C'de). Testler `registerFixtureMap` ile savaş kataloğuna ekler.
 * Düzen (0 tabanlı): 12. sütunda 3–8. satır taş duvar (`s`), geri kalanı açık zemin. 3 ft ızgarada 25 sütun ≈ 75 ft.
 */
import { RAW_MAPS, loadMap, maps, type BattleMap, type RawMap } from '../maps';

export const UC_FT_TILES = Array.from({ length: 12 }, (_, r) => Array.from({ length: 25 }, (_, c) => (c === 12 && r >= 3 && r <= 8 ? 's' : '.')).join(''));

export const UC_FT: RawMap = {
  id: 'uc-ft-ornek',
  name: '3 ft örnek (test)',
  environmentId: 'yeralt-ma-ara',
  orientation: 'flat-top',
  offset: 'odd-q',
  size: { cols: 25, rows: 12 },
  hexFeet: 3,
  tiles: UC_FT_TILES,
  startZones: { players: { colRange: [1, 3] }, enemies: { colRange: [21, 23] } },
  variants: [{ id: 'varsayilan', name: 'Örnek', image: 'maps/yeralti/yeralti-zindan.webp', rules: [] }],
};

/** Yalnız testler: fikstürü savaş kataloğuna ekler (`getMap`/`resolveMapChoice` bulur); test dosyası başına bir kez, `setVarsayilanIzgara` ardından yeniden. */
export function registerFixtureMap(raw: RawMap = UC_FT): void {
  if (!(RAW_MAPS as RawMap[]).some((m) => m.id === raw.id)) (RAW_MAPS as RawMap[]).push(raw);
  // `setVarsayilanIzgara` kataloğu baştan kurar: ardından yeniden çağrılınca fikstür geri gelir.
  if (!(maps as BattleMap[]).some((m) => m.id === raw.id)) (maps as BattleMap[]).push(loadMap(raw));
}
