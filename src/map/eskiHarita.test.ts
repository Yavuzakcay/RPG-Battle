/**
 * ESKI-HARITA: Game Master seçicisinde yalnız 3 ft (v2) haritalar var. Kalkan 5 ft haritalar silinmedi: eski kayıt, sim ve
 * Serüven açar; yalnız onlarda yaşayan canavar kalmadı.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import seruven from '../../data/seruven.json';
import senaryolar from '../../data/sim-senaryolar.json';
import { katalogEnvs } from '../data';
import { MONSTER_ENVS, fitsMap } from '../data/monsterEnv';
import { setLang, t } from '../i18n';
import { MAP_ALIASES, getMap, maps, pickerVisible, resolveMapChoice, setVarsayilanIzgara } from './maps';

/** Geçici istisna: Taht Salonu'nun v2'si ESKI-HARITA PR-2'de gelir; o PR bu listeyi boşaltır. Yeni kimlik eklenmez. */
const V2_BEKLEYEN = ['kale-taht-salonu'];
const KALKAN = ['bataklik', 'beyaz-sehir-dis-kapi', 'dag', 'derinlikler-mezar-labirenti', 'dungeon', 'kasaba-lagim', 'magara'];

beforeAll(() => setVarsayilanIzgara(2));
afterAll(() => setVarsayilanIzgara(1));

describe('ESKI-HARITA', () => {
  it('seçicide v2\'si olmayan harita yok', () => {
    expect(maps.filter((m) => pickerVisible(m) && (m.izgara !== 2 || m.hexFeet !== 3)).map((m) => m.id)).toEqual(V2_BEKLEYEN);
  });

  it('kalkan haritalar seçicide yok, kimlikle ve her varyantıyla açılır', () => {
    for (const id of KALKAN) {
      const m = maps.find((x) => x.id === id)!;
      expect([id, pickerVisible(m)]).toEqual([id, false]);
      expect(getMap(id).id).toBe(id);
      for (const v of m.variants) expect(resolveMapChoice(id, v.id)).toEqual({ id, variantId: v.id });
    }
    // Sim senaryoları ve Serüven düğümleri hâlâ gerçek bir kayda bağlı (bulunamayan kimlik ilk haritaya düşerdi).
    const bagli = [...JSON.stringify([senaryolar, seruven]).matchAll(/"(?:mapId|harita)":"([^"]+)"/g)].map((x) => x[1]!);
    expect(KALKAN.some((id) => bagli.includes(id))).toBe(true);
    expect([...new Set(bagli)].filter((id) => getMap(id).id !== (MAP_ALIASES[id] ?? id))).toEqual([]);
  });

  it('yalnız gizli haritada yaşayan seçilebilir canavar yok', () => {
    const acik = maps.filter((m) => pickerVisible(m)).map((m) => m.id);
    const kalan = [...MONSTER_ENVS, ...katalogEnvs.values()].filter((e) => !acik.some((id) => fitsMap(e.id, id))).map((e) => e.id);
    expect(kalan).toEqual([]);
  });

  it('Taverna kimliği aynı, adı iki dilde Han İçi; Şehir Meydanı ve Han İçi 3 ft', () => {
    expect([getMap('taverna').name, getMap('taverna').izgara, getMap('sehir-meydani').izgara]).toEqual(['Han İçi', 2, 2]);
    try {
      setLang('tr'); expect(t().gm.mapInfo.taverna?.name).toBe('Han İçi');
      setLang('en'); expect(t().gm.mapInfo.taverna?.name).toBe('Inn Interior');
    } finally { setLang('tr'); }
  });
});
