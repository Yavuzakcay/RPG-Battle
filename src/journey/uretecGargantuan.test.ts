/** URETEC-GARGANTUAN: bölge üreteci en çok bir Gargantuan seçer; Serüven haritasında gövdesine yer olmayanı hiç seçmez. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { SCENARIOS } from '../sim/balance';
import { placeableIn, seruvenEnemyPlan } from './seruvenEnemies';
import { REGIONS, isGargantuan, regionEncounter } from './encounter';
import { seededRng } from '../rules/dice';
import { setVarsayilanIzgara } from '../map/maps';

const sc = (id: string) => { const s = SCENARIOS.find((x) => x.id === id); if (!s) throw new Error(id); return s; };
const gCount = (e: Record<string, number>) => Object.entries(e).filter(([id]) => isGargantuan(id)).reduce((n, [, k]) => n + k, 0);

describe('URETEC-GARGANTUAN', () => {
  beforeEach(() => setVarsayilanIzgara(2));
  afterEach(() => setVarsayilanIzgara(1));

  it('Buzul Tapınağı (35×18, açık alan yok): Roc ve Ancient White seçilmez; Açık Buzul seçebilir', () => {
    expect(placeableIn(sc('k29-buzul-tapinak'))('roc')).toBe(false);
    expect(placeableIn(sc('k29-buzul-tapinak'))('ancient-white-dragon')).toBe(false);
    expect(placeableIn(sc('k29-buzul-tapinak'))('polar-bear')).toBe(true);
    expect(placeableIn(sc('k29-buzul-acik'))('roc')).toBe(true);
    for (const level of [11, 15, 20]) for (let seed = 0; seed < 20; seed++) {
      const p = seruvenEnemyPlan(sc('k29-buzul-tapinak'), level, { ozel: false, partySize: 4, seed: `t${seed}` });
      expect(gCount(p.enemies), `${level}/${seed}`).toBe(0);
    }
  });

  it('v1 ızgarada (5 ft, çok altıgen kapalı) gövde tek altıgen: yer süzgeci Gargantuan engellenmez', () => {
    setVarsayilanIzgara(1);
    expect(placeableIn(sc('k29-buzul-tapinak'))('roc')).toBe(true);
  });

  it('üreteç bir karşılaşmada en çok bir Gargantuan seçer', () => {
    let gorulen = 0;
    for (const region of REGIONS) for (const level of [11, 15, 20]) for (let seed = 0; seed < 30; seed++) {
      const e = regionEncounter(region, [level, level, level, level, level, level], seededRng(seed * 31 + level)).enemies;
      expect(gCount(e), `${region.id}/${level}/${seed}`).toBeLessThanOrEqual(1);
      gorulen += gCount(e);
    }
    expect(gorulen).toBeGreaterThan(0);
  });
});
