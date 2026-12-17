/**
 * Görev ALTSINIF-GOVDE-IKON: üretilen gövde ikon verisi (data/govde-ikon.json) ile dosyalar ve alt sınıf kimlikleri tutarlı.
 * Görsel açılmaz; public/esya/govde yalnız dosya adıyla denetlenir.
 */
import { describe, expect, it } from 'vitest';
import uretilen from '../../data/govde-ikon.json';
import esleme from '../../data/silah-govde-ikon-esleme.json';
import imza from '../../data/imza.json';
import karadul from '../../data/karadul.json';
import { GOVDE_EVRELERI, govdeGenel, govdeIkonlari, govdeKucuk } from './govdeIkon';

const ad = (f: string) => f.slice(f.lastIndexOf('/') + 1);
const BUYUK = new Set(Object.keys(import.meta.glob('/public/esya/govde/*.webp')).map(ad));
const KUCUK = new Set(Object.keys(import.meta.glob('/public/esya/govde/kucuk/*.webp')).map(ad));
const PAKET = import.meta.glob<{ subclasses?: Array<{ id: string }> }>('/icerik/ek-*.json', { eager: true, import: 'default' });

/** Sınıf → bilinen alt sınıf kimlikleri: dış paketler (dosya adı sınıfı verir), imza alt sınıfları, Karadul. */
function bilinen(): Map<string, Set<string>> {
  const m = new Map<string, Set<string>>();
  const ekle = (c: string, id: string) => { if (!m.has(c)) m.set(c, new Set()); m.get(c)!.add(id); };
  for (const [yol, p] of Object.entries(PAKET)) for (const s of p.subclasses ?? []) ekle(ad(yol).replace(/^ek-|\.json$/g, ''), s.id);
  for (const s of (imza as { altSiniflar: Array<{ id: string; class: string }> }).altSiniflar) ekle(s.class, s.id);
  ekle('druid', (karadul as { subclass: { id: string } }).subclass.id);
  return m;
}

type Ikonlar = Record<string, Record<string, { l6: string | null; l7: string | null }>>;
const IKONLAR = (uretilen as { ikonlar: Ikonlar }).ikonlar;
const EKLER = (uretilen as { ekler?: Ikonlar }).ekler ?? {};
const GENEL = (uretilen as { genel?: Record<string, Record<string, string | null>> }).genel ?? {};
const SINIFLAR = ['barbarian', 'bard', 'cleric', 'druid', 'fighter', 'monk', 'paladin', 'ranger', 'rogue', 'sorcerer', 'warlock', 'wizard'];

describe('Alt sınıf gövde ikonları (L6/L7)', () => {
  it('her kaydın iki kademesi var, dosya adı kurala uyar, 256 ve 96 px dosyası mevcut', () => {
    for (const grup of [IKONLAR, EKLER]) for (const [c, m] of Object.entries(grup)) for (const [s, k] of Object.entries(m)) {
      for (const kd of ['l6', 'l7'] as const) {
        const yol = k[kd];
        expect(yol, `${c}/${s} ${kd}`).toBe(`esya/govde/govde-${c}-${s}-${kd}.webp`);
        expect(BUYUK.has(ad(yol!)), yol!).toBe(true);
        expect(KUCUK.has(ad(yol!)), yol!).toBe(true);
        expect(govdeKucuk(yol!)).toBe(`esya/govde/kucuk/govde-${c}-${s}-${kd}.webp`);
      }
    }
    expect(BUYUK.size).toBe(KUCUK.size);
  });
  it('12 sınıfın genel L1–L7 ikonu var, dosya adı kurala uyar, 256 ve 96 px dosyası mevcut', () => {
    expect(Object.keys(GENEL).sort()).toEqual(SINIFLAR);
    for (const c of SINIFLAR) for (const e of GOVDE_EVRELERI) {
      const yol = GENEL[c]?.[e];
      expect(yol, `${c} ${e}`).toBe(`esya/govde/govde-${c}-${e}.webp`);
      expect(BUYUK.has(ad(yol!)), yol!).toBe(true);
      expect(KUCUK.has(ad(yol!)), yol!).toBe(true);
      expect(govdeGenel(c)?.[e]).toBe(yol);
    }
    expect(govdeGenel('yok')).toBeNull();
  });
  it('eşlenen kimlikler gerçek alt sınıf; genel ikonda kalanlarla çakışmaz; Kanarya alt sınıf değil', () => {
    const b = bilinen();
    const paketVar = Object.keys(PAKET).length > 0;
    for (const [c, m] of Object.entries(IKONLAR)) for (const s of Object.keys(m)) {
      if (paketVar || s.startsWith('imza_') || s === 'karadul-cemberi') expect(b.get(c)?.has(s), `${c}/${s}`).toBe(true);
    }
    for (const g of (esleme as { govde: { genelIkon: Array<{ sinif: string; alt: string }> } }).govde.genelIkon) {
      expect(IKONLAR[g.sinif]?.[g.alt], `${g.sinif}/${g.alt}`).toBeUndefined();
    }
    expect(IKONLAR.rogue?.kanarya).toBeUndefined();
    expect(govdeIkonlari('rogue', 'kanarya')).toBeNull();
  });
  it('genel ikonda kalan alt sınıflar sınıfın genel L6/L7 yedeğini alır; bilinen her alt sınıfın L6/L7 ikonu var', () => {
    const genelIkon = (esleme as { govde: { genelIkon: Array<{ sinif: string; alt: string }> } }).govde.genelIkon;
    expect(genelIkon.length).toBe(27);
    for (const g of genelIkon) {
      expect(govdeIkonlari(g.sinif, g.alt), `${g.sinif}/${g.alt}`).toEqual({ l6: `esya/govde/govde-${g.sinif}-l6.webp`, l7: `esya/govde/govde-${g.sinif}-l7.webp` });
    }
    expect(govdeIkonlari('wizard', 'hattat-ogretisi')).toEqual({ l6: 'esya/govde/govde-wizard-l6.webp', l7: 'esya/govde/govde-wizard-l7.webp' });
    if (Object.keys(PAKET).length === 0) return; // paketsiz ortamda bütün liste bilinmez
    for (const [c, ids] of bilinen()) for (const s of ids) expect(govdeIkonlari(c, s), `${c}/${s}`).not.toBeNull();
  });
  it('okuyucu: kaydı olan alt sınıf iki yol, olmayan ve alt sınıfsız null', () => {
    expect(govdeIkonlari('wizard', 'imza_harita')).toEqual({ l6: 'esya/govde/govde-wizard-imza_harita-l6.webp', l7: 'esya/govde/govde-wizard-imza_harita-l7.webp' });
    expect(govdeIkonlari('wizard', undefined)).toBeNull();
    // ödünç: Uzay Bükme'nin iki kademesi aynı çizim (dosyalar ayrı, adları kuralda)
    expect(govdeIkonlari('wizard', 'uzay-bukme-ogretisi')).not.toBeNull();
  });
});
