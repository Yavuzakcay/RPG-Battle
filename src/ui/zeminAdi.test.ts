/** KUCUK-ARTIK-1: haritaya özgü zemin adı (Şehir Meydanı'nda `k` alçak duvar); öbür haritalarda katalog adı, kural aynı. */
import { afterEach, describe, expect, it } from 'vitest';
import { createMapBattle, planParticipants } from '../app/setup';
import { terrainAt } from '../battle/movement';
import type { BattleState } from '../battle/types';
import { setLang } from '../i18n';
import { setVarsayilanIzgara, V2_FILES, validateMap, type RawMap } from '../map/maps';
import { TERRAIN } from '../map/terrain';
import { terrainInfo } from './mapView';
import { zeminAdi } from './zeminAdi';

const kur = (mapId: string, variantId: string): BattleState => {
  setVarsayilanIzgara(2);
  return createMapBattle(planParticipants({ party: [], enemies: [], mapId, variantId }), { mapId, variantId }, () => 0.5).state;
};
const ilkK = (s: BattleState) => { const row = s.map!.tiles.findIndex((l) => l.includes('k')); return { col: s.map!.tiles[row]!.indexOf('k'), row }; };
afterEach(async () => { setVarsayilanIzgara(1); await setLang('tr'); });

describe('haritaya özgü zemin adı', () => {
  it.each(['gun', 'gece'])('Şehir Meydanı (%s): "k" Alçak duvar / Low wall, zeminin kendisi aynı', async (v) => {
    const s = kur('sehir-meydani', v), at = ilkK(s);
    expect(zeminAdi(s, at)).toBe('Alçak duvar');
    expect(terrainInfo(s, at)).toContain('Alçak duvar');
    expect(terrainAt(s, at)).toEqual(TERRAIN.k);
    await setLang('en');
    expect(zeminAdi(s, at)).toBe('Low wall');
  });
  it('resminde duvar olmayan haritada katalog adı: Alçak engel / Low obstacle', async () => {
    const s = kur('col-sutun-harabesi', 'gunduz');
    expect(zeminAdi(s, ilkK(s))).toBe('Alçak engel');
    await setLang('en');
    expect(zeminAdi(s, ilkK(s))).toBe('Low obstacle');
    expect(Object.values(V2_FILES).filter((m) => (m as RawMap).zeminAdlari).map((m) => m.id)).toEqual(['sehir-meydani']);
  });
  it('geçersiz harf ya da eksik dil haritayı reddeder', () => {
    const ham = Object.values(V2_FILES).find((m) => m.id === 'sehir-meydani') as RawMap;
    expect(validateMap({ ...ham, zeminAdlari: { '?': { tr: 'a', en: 'b' } } }).join()).toContain('zeminAdlari');
    expect(validateMap({ ...ham, zeminAdlari: { k: { tr: 'a', en: '' } } }).join()).toContain('zeminAdlari');
  });
});
