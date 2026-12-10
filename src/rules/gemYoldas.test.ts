import { describe, expect, it } from 'vitest';
import { earthenPath, forceBulwarkTempHp, gemYoldasOf, radiantMendingDice, sereneExhaustion, tidePassage } from './gemYoldas';

describe('GEM-TAM Faz 2: yoldaş güçleri (saf)', () => {
  it('hat ve evre, güç adı', () => {
    expect(gemYoldasOf('sigmyr')).toEqual({ hat: 'sigma', evre: 1, ad: 'Radiant Mending' });
    expect(gemYoldasOf('gammawyrm')).toEqual({ hat: 'gamma', evre: 3, ad: 'Force Bulwark' });
    expect(gemYoldasOf('goblin')).toBeUndefined();
  });
  it('evre değerleri', () => {
    expect([0, 1, 2, 3].map(radiantMendingDice)).toEqual(['2d8', '4d8', '6d8', '8d8']);
    expect([0, 1, 2, 3].map(forceBulwarkTempHp)).toEqual([5, 10, 20, 40]);
    expect(tidePassage()).toEqual({ suSoluma: true, yuzme: true, derinSuSiniriYok: true, suSinaviAvantaj: true });
    expect(earthenPath()).toEqual({ zorluAraziYokFt: 30, gizliGecitAvantaj: true });
  });
  it('Serene Presence: Yavru yalnız uzun dinlenmede', () => {
    expect([sereneExhaustion(0, 'kisa'), sereneExhaustion(0, 'uzun'), sereneExhaustion(2, 'kisa')]).toEqual([0, 1, 1]);
  });
});
