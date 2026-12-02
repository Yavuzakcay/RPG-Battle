// MUHUR-YUVA-DOLU: mühür ikonu katmanları türe göre (yalnız dosya adları; görsel testlere girmez).
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import veri from '../../data/muhur-yuva.json';
import SigilIcon, { sigilLayers } from './SigilIcon';

describe('Koruyucu Ejderha Mührü ikonu', () => {
  it('10 yuva tepeden saat yönünde katalog-imza-03 taşlarıyla', () => {
    expect(veri.yuvalar.map((y) => y.tur)).toEqual(['fire', 'cold', 'lightning', 'thunder', 'acid', 'poison', 'radiant', 'necrotic', 'psychic', 'force']);
    expect(veri.yuvalar[0]!.tas).toBe('ember-core');
    expect(veri.yuvalar[9]!.tas).toBe('void-fracture');
    for (const y of veri.yuvalar) { expect(y.x).toBeGreaterThan(0); expect(y.x).toBeLessThan(1); expect(y.r).toBeGreaterThan(0.03); }
  });
  it('açılan taşların yuvaları sırayla, bilinmeyen kimlik yok sayılır', () => {
    expect(sigilLayers(['void-fracture', 'ember-core', 'yok'])).toEqual([veri.yuvalar[0]!.dosya, veri.yuvalar[9]!.dosya]);
    expect(sigilLayers([])).toEqual([]);
  });
  it('küçük boyda kucuk/ dosyaları; dolu kipte tek görsel', () => {
    const srcOf = (h: string) => [...h.matchAll(/src="([^"]+)"/g)].map((m) => m[1]);
    const src = srcOf(renderToStaticMarkup(<SigilIcon taslar={['frost-heart']} size={48} />));
    expect(src[0]).toMatch(/esya\/kucuk\/guardian-dragon-sigil\.webp$/);
    expect(src[1]).toMatch(/esya\/muhur\/kucuk\/guardian-dragon-sigil-frost-heart\.webp$/);
    const d = srcOf(renderToStaticMarkup(<SigilIcon dolu size={256} />));
    expect(d).toHaveLength(1);
    expect(d[0]).toMatch(/esya\/muhur\/guardian-dragon-sigil-dolu\.webp$/);
  });
});
