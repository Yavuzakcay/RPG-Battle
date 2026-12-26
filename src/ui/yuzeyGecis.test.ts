/**
 * Görev YUZEY-GECIS-SERITLERI (yalnız görünüm): geçiş şeridi çift tablosu (`data/yuzey-gorunum.json` `gecis.seritler` +
 * `seritsiz`). Tablo yedi zemin türünün 21 çiftini tam bir kez kapsar; yönlü şerit ters sırada komşulukta yatay çevrilir,
 * simetrik şerit (su-yağ, su-gres) çevrilmez ve geniş sönüm maskesiyle çizilir; dosyası olmayan çift genel maskeye düşer;
 * doku listesindeki (`data/sprite-mevcut.json` `doku`) her şerit diskte var (yalnız dosya adları listelenir).
 * Görev YUZEY-GECIS-IKI-YUZ: iki yüzlü çift (`yuzler`) tek çift sayılır; şerit dosyası birden çok çiftte/yüzde paylaşılabilir;
 * her yüz kendi türünün şeridini alır, biri eksikse çift genel maskeye düşer (çizim testi `yuzeyGecisIkiYuz.test.tsx`).
 */
import { describe, expect, it } from 'vitest';
import gorunum from '../../data/yuzey-gorunum.json';
import mevcut from '../../data/sprite-mevcut.json';
import { SURFACE_BLEND, stripFiles, surfaceLayerOf, transitionStrip, type StripDef } from './sprites';

const GROUND = Object.keys((gorunum as { tur: Record<string, unknown> }).tur).filter((k) => surfaceLayerOf(k) === 'zemin');
const DISK = new Set(Object.keys(import.meta.glob('../../public/sprites/doku/*.webp')).map((p) => `doku/${p.split('/').pop()!.replace(/\.webp$/, '')}`));
const HAVE_DOKU = new Set((mevcut as { doku?: string[] }).doku ?? []);
const file = (d: unknown) => (typeof d === 'string' ? d : (d as { dosya: string }).dosya);
const facesOf = (d: StripDef) => (typeof d !== 'string' && 'yuzler' in d ? d.yuzler : null);
const symOf = (d: StripDef) => typeof d !== 'string' && 'simetrik' in d && !!d.simetrik;
const FACED = Object.entries(SURFACE_BLEND.seritler).filter(([, d]) => facesOf(d));
const PLAIN = Object.entries(SURFACE_BLEND.seritler).filter(([, d]) => !facesOf(d));
const pairKey = (k: string) => k.split('|').sort().join('|');

describe('YUZEY-GECIS-SERITLERI: çift tablosu', () => {
  it('yedi zemin türü (METIN-DUZELT PR H: asit); seritler + seritsiz 21 çifti tam bir kez kapsar, şerit adı gecis-<sol>-<sag>', () => {
    expect([...GROUND].sort()).toEqual(['ag', 'alev', 'asit', 'buz', 'gres', 'su', 'yag']);
    const all = [...Object.keys(SURFACE_BLEND.seritler), ...SURFACE_BLEND.seritsiz];
    const keys = all.map(pairKey);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys.length).toBe((GROUND.length * (GROUND.length - 1)) / 2);
    for (const k of all) for (const t of k.split('|')) expect(GROUND).toContain(t);
    // Tek yüzlü şeridin adı çiftin yönüyle; iki yüzlü çiftte yüz anahtarları tam çiftin iki türü, dosyalar `doku/gecis-<a>-<b>`
    // (paylaşılabilir: aynı dosya başka çiftte/yüzde de olabilir).
    for (const [k, d] of PLAIN) expect(file(d)).toBe(`doku/gecis-${k.replace('|', '-')}`);
    for (const [k, d] of FACED) {
      expect(Object.keys(facesOf(d)!).sort()).toEqual(k.split('|').sort());
      for (const f of stripFiles(d)) expect(f).toMatch(/^doku\/gecis-[a-z]+-[a-z]+$/);
    }
    // Yönlü çiftler kullanıcı tablosundaki yönle; iki yüzlü yalnız su-yağ ve su-gres (simetrik kalmadı); şeritsizler bilerek.
    expect(Object.keys(SURFACE_BLEND.seritler).sort()).toEqual(['buz|ag', 'buz|alev', 'buz|gres', 'buz|yag', 'su|alev', 'su|buz', 'su|gres', 'su|yag', 'yag|gres']);
    expect(FACED.map(([k]) => k).sort()).toEqual(['su|gres', 'su|yag']);
    expect(Object.fromEntries(FACED.map(([k, d]) => [k, facesOf(d)]))).toEqual({
      'su|yag': { su: 'doku/gecis-su-yag', yag: 'doku/gecis-yag-su' },
      'su|gres': { su: 'doku/gecis-su-gres', gres: 'doku/gecis-su-yag' },
    });
    expect(Object.entries(SURFACE_BLEND.seritler).filter(([, d]) => symOf(d)).map(([k]) => k)).toEqual([]);
    expect([...SURFACE_BLEND.seritsiz].sort()).toEqual(['alev|ag', 'alev|gres', 'alev|yag', 'asit|ag', 'asit|alev', 'asit|buz', 'asit|gres', 'asit|su', 'asit|yag', 'gres|ag', 'su|ag', 'yag|ag']);
  });

  it('doku listesindeki her şerit diskte var; tablodaki şeridin dosyası listedeyse çizilir, yoksa genel maske (null)', () => {
    for (const n of HAVE_DOKU) expect(DISK.has(n)).toBe(true);
    expect(HAVE_DOKU.has('doku/gecis-su-buz')).toBe(true);
    for (const [k, d] of Object.entries(SURFACE_BLEND.seritler)) {
      const [a, b] = k.split('|') as [string, string];
      const s = transitionStrip(a, b);
      if (stripFiles(d).every((f) => HAVE_DOKU.has(f))) expect(s?.name).toBe(facesOf(d)?.[a] ?? file(d));
      else expect(s).toBeNull();
      expect(transitionStrip(a, b, new Set(), new Set())).toBeNull();
    }
    for (const k of SURFACE_BLEND.seritsiz) {
      const [a, b] = k.split('|') as [string, string];
      expect(transitionStrip(a, b, new Set(), DISK)).toBeNull();
      expect(transitionStrip(b, a, new Set(), DISK)).toBeNull();
    }
  });

  it('yönlü şerit: sahibi sol türse çevrilmez, sağ türse yatay çevrilir; simetrik şerit hiç çevrilmez; hepsi dikey aynalı', () => {
    const all = new Set(Object.values(SURFACE_BLEND.seritler).flatMap(stripFiles));
    for (const [k, d] of PLAIN) {
      const [a, b] = k.split('|') as [string, string];
      const sym = symOf(d);
      expect(transitionStrip(a, b, new Set(), all)).toEqual({ name: file(d), first: a, flip: false, mirror: 'y', symmetric: sym });
      expect(transitionStrip(b, a, new Set(), all)).toEqual({ name: file(d), first: a, flip: !sym, mirror: 'y', symmetric: sym });
    }
  });

  it('iki yüzlü çift: her altıgen kendi türünün yüzünü alır, çevrilmez; bir yüzün dosyası yoksa genel maske (null)', () => {
    const all = new Set(Object.values(SURFACE_BLEND.seritler).flatMap(stripFiles));
    for (const [k, d] of FACED) {
      const f = facesOf(d)!;
      const [a, b] = k.split('|') as [string, string];
      expect(transitionStrip(a, b, new Set(), all)).toEqual({ name: f[a], first: a, flip: false, mirror: 'y', symmetric: false, faces: { own: f[a], nb: f[b] } });
      expect(transitionStrip(b, a, new Set(), all)).toEqual({ name: f[b], first: b, flip: false, mirror: 'y', symmetric: false, faces: { own: f[b], nb: f[a] } });
      for (const miss of new Set(Object.values(f))) {
        const part = new Set([...all].filter((n) => n !== miss));
        expect(transitionStrip(a, b, new Set(), part)).toBeNull();
        expect(transitionStrip(b, a, new Set(), part)).toBeNull();
      }
    }
    // Paylaşım: gecis-su-yag hem su|yağ'ın su yüzü hem su|gres'in gres yüzü.
    expect(transitionStrip('su', 'yag', new Set(), all)?.faces?.own).toBe('doku/gecis-su-yag');
    expect(transitionStrip('gres', 'su', new Set(), all)?.faces?.own).toBe('doku/gecis-su-yag');
    expect(transitionStrip('su', 'gres', new Set(), all)?.faces).toEqual({ own: 'doku/gecis-su-gres', nb: 'doku/gecis-su-yag' });
  });

  it('iki yüzlü çiftlerin yüz dosyaları: diskteyse doku listesinde (yoksa çizilmez); eksikler listede de yok', () => {
    for (const [, d] of FACED) for (const f of stripFiles(d)) expect(HAVE_DOKU.has(f)).toBe(DISK.has(f));
  });
});
