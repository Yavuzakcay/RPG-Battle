/**
 * Görev KANCA-122 B2: Yeniçeri yaması (`docs/ek-yama/kanca122.yama.json`) şemaya uyar: alt sınıf girdisinin özellikleri kimlikli,
 * seviyeli, iki dilli; ilkelleri doğrulayıcıdan hatasız geçer; çalışır özellikler ilkelli. Eski özellik kimlikleri korunur.
 */
import { describe, expect, it } from 'vitest';
import yama from '../../docs/ek-yama/kanca122.yama.json';
import { ilkelErrors } from './ilkelSema';

describe('KANCA-122 Yeniçeri yaması', () => {
  const a = yama.altSiniflar[0] as (typeof yama.altSiniflar)[number];
  it('samuray → Yeniçeri; eski ad Ronin; eski özellik kimlikleri korunur', () => {
    expect(a.altSinif).toBe('samuray');
    expect(a.ad).toEqual({ tr: 'Yeniçeri', en: 'Janissary' });
    expect(a.eskiAd.tr).toBe('Ronin');
    const ids = a.ozellikler.map((f) => f.id);
    for (const id of ['savasci-ruhu', 'saray-adabi', 'yorulmaz-ruh-hizli-hamle', 'son-nefes']) expect(ids).toContain(id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('özellikler: seviye, iki dil, çalışır olanlar ilkelli; ilkeller hatasız', () => {
    const own = new Set(a.ozellikler.flatMap((f) => (f.ilkeller as Array<Record<string, unknown>>).filter((p) => p.tur === 'kaynak').map((p) => p.id as string)));
    for (const f of a.ozellikler) {
      expect(f.level).toBeGreaterThanOrEqual(3);
      expect(f.name.tr && f.name.en && f.description.tr && f.description.en).toBeTruthy();
      expect(f.status).toBe('calisir');
      expect(ilkelErrors(f.ilkeller, f.id, { kaynaklar: own, sinifKaynaklari: new Set(), yaratiklar: new Set() }), f.id).toEqual([]);
    }
  });
});
