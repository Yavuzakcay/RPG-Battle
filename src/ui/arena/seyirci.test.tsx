/**
 * ARENA-SEYIRCI (yalnız görünüm): tribün seyircisi yerleşim planı ve katman. Görsel test yok; sprite dosyaları yalnız adlarıyla.
 */
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import veri from '../../../data/seyirci.json';
import esleme from '../../../data/sprite-esleme.json';
import { maps } from '../../map/maps';
import SeyirciLayer, { SEYIRCI_ATLASLARI, SEYIRCI_AYAR, seyirciAlani } from './SeyirciLayer';
import {
  ayakSorunu, isinCikis, kirpmaEslemesi, merkezOf, poligondaMi, seyirciAnimasyonu, seyirciDenetimi, seyirciPlani, tohumSayi,
  tohumlu, yonSec,
  type SeyirciAlani, type SeyirciAtlas, type SeyirciAyar,
} from './seyirciPlan';

const ARENA = veri.tribunler['dag-arena'] as unknown as SeyirciAlani;
const ayar = (o: Partial<SeyirciAyar> = {}): SeyirciAyar => ({ ...SEYIRCI_AYAR, ...o });
const plan = (o: Partial<SeyirciAyar> = {}, atlaslar = SEYIRCI_ATLASLARI) => seyirciPlani(ARENA, ayar(o), atlaslar, 'dag-arena');
const yalnizOn = Object.fromEntries(Object.entries(SEYIRCI_ATLASLARI).filter(([, a]) => a.yon === 'on')) as Record<string, SeyirciAtlas>;

describe('seyirci verisi', () => {
  it('atlaslar: 2 sayfa × ön/arka, 4×8; kare kimlikleri <sayfa>-<yon>-<satir>-<kare>; dosyalar var', () => {
    const atl = SEYIRCI_ATLASLARI;
    expect(Object.keys(atl).sort()).toEqual(['a-arka', 'a-on', 'b-arka', 'b-on']);
    for (const a of Object.values(atl)) {
      expect([a.kolon, a.satir]).toEqual([4, 8]);
      expect(a.turler).toHaveLength(a.satir);
    }
    // Ön ve arka sayfada aynı satır aynı karakter.
    expect(atl['a-on']!.turler).toEqual(atl['a-arka']!.turler);
    expect(atl['b-on']!.turler).toEqual(atl['b-arka']!.turler);
    const kareler = (esleme as unknown as { seyirci: { kareler: Record<string, [string, number, number]> } }).seyirci.kareler;
    expect(Object.keys(kareler)).toHaveLength(128);
    for (const [k, [id, r, c]] of Object.entries(kareler)) expect(k).toBe(`${id}-${r + 1}-${c + 1}`);
    const dosyalar = Object.keys(import.meta.glob('/public/sprites/arena-seyirci/*.webp')).map((f) => f.replace('/public/', ''));
    for (const a of Object.values(atl)) expect(dosyalar).toContain(a.dosya);
  });

  it('tribün poligonları geçerli: bakış, yoğunluk, görsel içinde; harita bağları çözülür', () => {
    const [W, H] = ARENA.boyut;
    expect(ARENA.kesin).toBe(false);
    for (const p of ARENA.poligonlar) {
      expect(['on', 'arka', 'sol', 'sag']).toContain(p.bakis);
      expect(p.yogunluk).toBeGreaterThan(0);
      expect(p.noktalar.length).toBeGreaterThanOrEqual(3);
      for (const [x, y] of p.noktalar) { expect(x).toBeGreaterThanOrEqual(0); expect(x).toBeLessThanOrEqual(W); expect(y).toBeGreaterThanOrEqual(0); expect(y).toBeLessThanOrEqual(H); }
    }
    expect(new Set(ARENA.poligonlar.map((p) => p.bakis))).toEqual(new Set(['on', 'arka', 'sol', 'sag']));
    for (const m of maps) for (const s of [m.seyirci, ...m.variants.map((v) => v.seyirci)]) if (s) expect(seyirciAlani(s), `${m.id}`).not.toBeNull();
  });
});

describe('seyirci yerleşimi', () => {
  it('her seyirci kendi poligonunda, hariç alanların dışında; boy derinlikle artar', () => {
    const ps = plan();
    expect(ps.length).toBeGreaterThan(100);
    const byId = new Map(ARENA.poligonlar.map((p) => [p.id, p]));
    for (const s of ps) {
      expect(poligondaMi([s.x, s.y], byId.get(s.poligon)!.noktalar)).toBe(true);
      for (const h of ARENA.haric ?? []) expect(poligondaMi([s.x, s.y], h.noktalar)).toBe(false);
      expect(s.boy).toBeGreaterThanOrEqual(SEYIRCI_AYAR.boyPx[0]);
      expect(s.boy).toBeLessThanOrEqual(SEYIRCI_AYAR.boyPx[1]);
    }
    const uzak = ps.reduce((a, b) => (b.y < a.y ? b : a)), yakin = ps.reduce((a, b) => (b.y > a.y ? b : a));
    expect(yakin.boy).toBeGreaterThan(uzak.boy);
    // Uzaktan yakına çizim sırası.
    for (let i = 1; i < ps.length; i++) expect(ps[i]!.y).toBeGreaterThanOrEqual(ps[i - 1]!.y);
    // Irk ve cinsiyet karışık.
    expect(new Set(ps.map((s) => s.satir)).size).toBe(8);
    expect(new Set(ps.map((s) => s.atlas.split('-')[0])).size).toBe(2);
  });

  it('tohumlu: aynı harita aynı seyirci, başka tohum başka yerleşim', () => {
    expect(plan()).toEqual(plan());
    expect(plan({ tohum: 'baska' })).not.toEqual(plan());
    const r1 = tohumlu(tohumSayi('x')), r2 = tohumlu(tohumSayi('x'));
    expect([r1(), r1(), r1()]).toEqual([r2(), r2(), r2()]);
  });

  it('animasyon sınırı ve üst sınır: en çok N animasyonlu, gecikmeler döngü içinde ve farklı', () => {
    const ps = plan();
    expect(ps.length).toBeLessThanOrEqual(SEYIRCI_AYAR.enCokSeyirci);
    expect(ps.filter((s) => s.animasyonlu)).toHaveLength(Math.min(SEYIRCI_AYAR.enCokAnimasyonlu, ps.length));
    expect(plan({ enCokAnimasyonlu: 5 }).filter((s) => s.animasyonlu)).toHaveLength(5);
    expect(plan({ enCokAnimasyonlu: 0 }).some((s) => s.animasyonlu)).toBe(false);
    expect(plan({ enCokSeyirci: 50 })).toHaveLength(50);
    const dongu = SEYIRCI_AYAR.kareMs * 4;
    for (const s of ps) { expect(s.gecikmeMs).toBeGreaterThanOrEqual(0); expect(s.gecikmeMs).toBeLessThan(dongu); }
    expect(new Set(ps.filter((s) => s.animasyonlu).map((s) => s.gecikmeMs)).size).toBeGreaterThan(10);
  });

  it('ARENA-SEYIRCI-DUZELT: ön/arka kare arena merkezine göre (alt tribün hep arka, üst hep ön); yan ayna ve kayma; arka sayfa yoksa ön', () => {
    const ps = plan();
    const [, my] = merkezOf(ARENA);
    const esik = SEYIRCI_AYAR.yonEsikPx;
    for (const s of ps) {
      if (s.y > my + esik) expect(s.yon, `${s.poligon} ${s.y}`).toBe('arka');
      else if (s.y < my - esik) expect(s.yon, `${s.poligon} ${s.y}`).toBe('on');
      else expect(s.yon).toBe(SEYIRCI_AYAR.yanYon);
    }
    // Poligon başına dağılım: merkezin altındaki (yakın) tribünde ön kare yok, üstündekinde arka kare yok.
    const { dagilim } = seyirciDenetimi(ARENA, SEYIRCI_AYAR, ps);
    for (const p of ARENA.poligonlar) {
      const alt = p.noktalar.reduce((t, n) => t + n[1], 0) / p.noktalar.length > my;
      expect(dagilim[p.id]![alt ? 'on' : 'arka'], p.id).toBe(0);
      expect(dagilim[p.id]![alt ? 'arka' : 'on'], p.id).toBeGreaterThan(0);
    }
    const of = (b: string) => ps.filter((s) => s.bakis === b);
    expect(of('on').every((s) => !s.ayna && s.kaydirPx === 0)).toBe(true);
    expect(of('arka').every((s) => !s.ayna)).toBe(true);
    for (const b of ['sol', 'sag'] as const) {
      const yan = of(b);
      expect(yan.length).toBeGreaterThan(0);
      const ba = SEYIRCI_AYAR.bakislar[b];
      expect(yan.every((s) => s.ayna === !!ba.ayna)).toBe(true);
      expect(yan.every((s) => Math.sign(s.kaydirPx) === Math.sign(ba.kaydir ?? 0))).toBe(true);
    }
    expect(of('sol')[0]!.kaydirPx).toBeLessThan(0);
    expect(of('sag')[0]!.kaydirPx).toBeGreaterThan(0);
    // Arka sayfa gelmeden önce arka tribün ön kareyi kullanır.
    expect(plan({}, yalnizOn).every((s) => s.yon === 'on')).toBe(true);
    const iki = new Set(['on', 'arka'] as const);
    expect(yonSec(1000, 800, ayar(), iki)).toBe('arka');
    expect(yonSec(500, 800, ayar(), iki)).toBe('on');
    expect(yonSec(850, 800, ayar({ yanYon: 'arka' }), iki)).toBe('arka');
    expect(yonSec(850, 800, ayar({ yanYon: 'on' }), iki)).toBe('on');
    expect(yonSec(1000, 800, ayar(), new Set(['on']))).toBe('on');
  });

  it('ARENA-SEYIRCI-DUZELT: ayak (çıpa alt orta) poligonda, dış kenar payında değil; merkezin üstünde baş dış kenarı aşmaz', () => {
    const ps = plan();
    const d = seyirciDenetimi(ARENA, SEYIRCI_AYAR, ps);
    expect([d.disarida, d.disKenar, d.bas]).toEqual([0, 0, 0]);
    const byId = new Map(ARENA.poligonlar.map((p) => [p.id, p]));
    for (const s of ps) expect(poligondaMi([s.x + s.kaydirPx, s.y], byId.get(s.poligon)!.noktalar)).toBe(true);
    // İç pay sıfırken daha çok seyirci; pay büyüdükçe azalır (dış kenar payı gerçekten eler).
    expect(plan({ icCekme: 0 }).length).toBeGreaterThan(ps.length);
    expect(plan({ icCekme: 0.3 }).length).toBeLessThan(ps.length);
  });

  it('sentetik: ışın çıkışı ve ayak sorunu (kare halka, merkez ortada)', () => {
    // 0..100 kare; merkez (50, 200) altta → "dış" yukarı.
    const kare: Array<[number, number]> = [[0, 0], [100, 0], [100, 100], [0, 100]];
    expect(isinCikis([50, 50], [0, -1], kare)).toBeCloseTo(50);
    expect(isinCikis([50, 50], [1, 0], kare)).toBeCloseTo(50);
    expect(isinCikis([50, 50], [0, 1], kare)).toBeCloseTo(50);
    const m: [number, number] = [50, 200];
    expect(ayakSorunu([50, 150], 10, kare, m, 0.14)).toBe('disarida');
    // Dış kenara 5 px (kalınlık 100 × 0,14 = 14'ten az).
    expect(ayakSorunu([50, 5], 1, kare, m, 0.14)).toBe('disKenar');
    // Merkez altta: baş yukarı = dışa; 40 px boy 30'da duran seyircinin başı kenarı aşar.
    expect(ayakSorunu([50, 30], 40, kare, m, 0.14)).toBe('bas');
    expect(ayakSorunu([50, 60], 40, kare, m, 0.14)).toBeNull();
    // Merkez üstte: baş içe doğru; başın poligon dışına taşması sorun değil, dış kenar alt.
    const mu: [number, number] = [50, -200];
    expect(ayakSorunu([50, 20], 40, kare, mu, 0.14)).toBeNull();
    expect(ayakSorunu([50, 95], 10, kare, mu, 0.14)).toBe('disKenar');
  });

  it('ortadan kırpma eşlemesi: geniş kaynak yanlardan, uzun kaynak üst/alttan kırpılır', () => {
    const es = kirpmaEslemesi([2000, 1000], 1);
    expect(es(500, 0)).toEqual([0, 0]);
    expect(es(1500, 1000)).toEqual([1, 1]);
    const dik = kirpmaEslemesi([1000, 1000], 2);
    expect(dik(0, 250)).toEqual([0, 0]);
    expect(dik(1000, 750)).toEqual([1, 1]);
  });
});

describe('seyirci katmanı', () => {
  const html = (animate: boolean) => renderToStaticMarkup(<SeyirciLayer seyirci="dag-arena" oran={2616 / 1668} animate={animate} base="/" />);
  const say = (h: string, re: RegExp) => (h.match(re) ?? []).length;

  it('Efekt animasyonu kapalı ya da hareketi azaltta hepsi sabit kare; açıkken en çok N döngü', () => {
    const kapali = html(false);
    expect(say(kapali, /class="seyirci"/g)).toBe(plan().length);
    expect(say(kapali, /seyirci oynar/g)).toBe(0);
    const acik = html(true);
    expect(say(acik, /seyirci oynar/g)).toBe(Math.min(SEYIRCI_AYAR.enCokAnimasyonlu, plan().length));
    expect(acik).toContain('aria-hidden="true"');
    expect(seyirciAnimasyonu({ spriteAnim: false, reduceMotion: false })).toBe(false);
    expect(seyirciAnimasyonu({ spriteAnim: true, reduceMotion: true })).toBe(false);
    expect(seyirciAnimasyonu({ spriteAnim: true, reduceMotion: false, tabHidden: true })).toBe(false);
    expect(seyirciAnimasyonu({ spriteAnim: true, reduceMotion: false })).toBe(true);
  });

  it('bilinmeyen anahtar çizilmez', () => {
    expect(renderToStaticMarkup(<SeyirciLayer seyirci="yok" oran={1} animate base="/" />)).toBe('');
  });
});
