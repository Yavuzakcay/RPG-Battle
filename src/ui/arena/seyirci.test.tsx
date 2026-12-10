/**
 * ARENA-SEYIRCI (yalnız görünüm): tribün seyircisi yerleşim planı ve katman. Görsel test yok; sprite dosyaları yalnız adlarıyla.
 * ARENA-SEYIRCI-SIRA: yerleşim sıra tabanlı (seyirci yalnız sıra çizgisinde).
 */
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import veri from '../../../data/seyirci.json';
import esleme from '../../../data/sprite-esleme.json';
import { maps } from '../../map/maps';
import SeyirciLayer, { SEYIRCI_ATLASLARI, SEYIRCI_AYAR, seyirciAlani } from './SeyirciLayer';
import {
  cizgiUzakligi, egri, kirpmaEslemesi, merkezOf, poligondaMi, seyirciAnimasyonu, seyirciDenetimi, seyirciPlani, siraBoyu,
  tohumSayi, tohumlu, yayBoylari, yayNoktasi, yonSec,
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

  it('tribün poligonları geçerli: bakış, görsel içinde; harita bağları çözülür', () => {
    const [W, H] = ARENA.boyut;
    expect(ARENA.kesin).toBe(false);
    for (const p of ARENA.poligonlar) {
      expect(['on', 'arka', 'sol', 'sag']).toContain(p.bakis);
      expect(p.noktalar.length).toBeGreaterThanOrEqual(3);
      for (const [x, y] of p.noktalar) { expect(x).toBeGreaterThanOrEqual(0); expect(x).toBeLessThanOrEqual(W); expect(y).toBeGreaterThanOrEqual(0); expect(y).toBeLessThanOrEqual(H); }
    }
    expect(new Set(ARENA.poligonlar.map((p) => p.bakis))).toEqual(new Set(['on', 'arka', 'sol', 'sag']));
    for (const m of maps) for (const s of [m.seyirci, ...m.variants.map((v) => v.seyirci)]) if (s) expect(seyirciAlani(s), `${m.id}`).not.toBeNull();
  });

  it('ARENA-SEYIRCI-SIRA: sıralar geçerli: tribün başına 3–5, derinlik 0–1 ve kenar payları içinde, noktalar görselde ve tribünde', () => {
    const [W, H] = ARENA.boyut;
    const siralar = ARENA.siralar ?? [];
    const ids = new Set(ARENA.poligonlar.map((p) => p.id));
    expect(new Set(siralar.map((s) => s.id)).size).toBe(siralar.length);
    for (const p of ARENA.poligonlar) {
      const bu = siralar.filter((s) => s.tribun === p.id);
      expect(bu.length, p.id).toBeGreaterThanOrEqual(3);
      expect(bu.length, p.id).toBeLessThanOrEqual(5);
    }
    for (const s of siralar) {
      expect(ids.has(s.tribun), s.id).toBe(true);
      // İç kenardan en az %8, dış kenardan en az %14 içeride.
      expect(s.derinlik, s.id).toBeGreaterThanOrEqual(0.08);
      expect(s.derinlik, s.id).toBeLessThanOrEqual(0.86);
      expect(s.noktalar.length).toBeGreaterThanOrEqual(2);
      const poly = ARENA.poligonlar.find((p) => p.id === s.tribun)!.noktalar;
      for (const [x, y] of s.noktalar) {
        expect(x).toBeGreaterThanOrEqual(0); expect(x).toBeLessThanOrEqual(W); expect(y).toBeGreaterThanOrEqual(0); expect(y).toBeLessThanOrEqual(H);
        // Uç noktalar poligonun yan kenarının üstünde (yuvarlama payı).
        expect(poligondaMi([x, y], poly) || cizgiUzakligi([x, y], [...poly, poly[0]!]) <= 1.5, `${s.id} ${x},${y}`).toBe(true);
      }
    }
  });
});

describe('seyirci yerleşimi', () => {
  it('ARENA-SEYIRCI-SIRA: her seyirci kendi sırasının çizgisinde (çizgi dışında 0), hariç alanların dışında; yakın sıra büyük', () => {
    const ps = plan();
    expect(ps.length).toBeGreaterThanOrEqual(250);
    expect(ps.length).toBeLessThanOrEqual(300);
    const sira = new Map((ARENA.siralar ?? []).map((s) => [s.id, s]));
    for (const s of ps) {
      const sr = sira.get(s.sira)!;
      expect(sr.tribun).toBe(s.poligon);
      const ayak: [number, number] = [s.x + s.kaydirPx, s.y];
      expect(cizgiUzakligi(ayak, egri(sr.noktalar, SEYIRCI_AYAR.egriAdim)), s.sira).toBeLessThan(0.75);
      for (const h of ARENA.haric ?? []) expect(poligondaMi(ayak, h.noktalar)).toBe(false);
      // Sıradaki herkes aynı boyda (sıranın perspektifi).
      expect(s.boy).toBeCloseTo(siraBoyu(sr, SEYIRCI_AYAR, ARENA.boyut[1]));
      expect(s.boy).toBeGreaterThanOrEqual(SEYIRCI_AYAR.boyPx[0]);
      expect(s.boy).toBeLessThanOrEqual(SEYIRCI_AYAR.boyPx[1]);
    }
    const d = seyirciDenetimi(ARENA, SEYIRCI_AYAR, ps);
    expect(d.cizgiDisi).toBe(0);
    for (const p of ARENA.poligonlar) { expect(d.bolgeler[p.id]!.sira).toBeGreaterThanOrEqual(3); expect(d.bolgeler[p.id]!.seyirci).toBeGreaterThan(0); }
    // Sıra kaydırılınca (ayak çizgiden çıkınca) denetim yakalar.
    expect(seyirciDenetimi(ARENA, SEYIRCI_AYAR, ps.map((s, i) => (i === 0 ? { ...s, y: s.y - 6 } : s))).cizgiDisi).toBe(1);
    const uzak = ps.reduce((a, b) => (b.y < a.y ? b : a)), yakin = ps.reduce((a, b) => (b.y > a.y ? b : a));
    expect(yakin.boy).toBeGreaterThan(uzak.boy);
    // Uzaktan yakına çizim sırası.
    for (let i = 1; i < ps.length; i++) expect(ps[i]!.y).toBeGreaterThanOrEqual(ps[i - 1]!.y);
    // Irk ve cinsiyet karışık.
    expect(new Set(ps.map((s) => s.satir)).size).toBe(8);
    expect(new Set(ps.map((s) => s.atlas.split('-')[0])).size).toBe(2);
  });

  it('ARENA-SEYIRCI-SIRA: sıra boyunca eşit aralık (± kayma), aralık büyüyünce seyirci azalır', () => {
    const ps = plan({ kaymaPx: 0, enCokSeyirci: 9999 });
    const sr = (ARENA.siralar ?? [])[0]!;
    const e = egri(sr.noktalar, SEYIRCI_AYAR.egriAdim);
    const uz = yayBoylari(e);
    // Ayakların yay konumu: bitişik farklar eşit (aralikPx × boy / en büyük boy).
    const konum = (x: number, y: number) => {
      let en = 0, d = Infinity;
      for (let k = 0; k <= 4000; k++) { const t = (uz.at(-1)! * k) / 4000, [px, py] = yayNoktasi(e, uz, t), m = Math.hypot(px - x, py - y); if (m < d) { d = m; en = t; } }
      return en;
    };
    const bu = ps.filter((s) => s.sira === sr.id).map((s) => konum(s.x + s.kaydirPx, s.y)).sort((a, b) => a - b);
    const aralik = SEYIRCI_AYAR.aralikPx * (siraBoyu(sr, SEYIRCI_AYAR, ARENA.boyut[1]) / SEYIRCI_AYAR.boyPx[1]);
    expect(bu.length).toBeGreaterThan(3);
    for (let i = 1; i < bu.length; i++) expect(bu[i]! - bu[i - 1]!).toBeCloseTo(aralik, 0);
    expect(plan({ aralikPx: SEYIRCI_AYAR.aralikPx * 1.5 }).length).toBeLessThan(plan().length);
  });

  it('sentetik: Catmull-Rom kontrol noktalarından geçer, yay uzunluğu ve uzaklık', () => {
    const ps: Array<[number, number]> = [[0, 0], [100, 0], [200, 0]];
    const e = egri(ps, 8);
    for (const p of ps) expect(cizgiUzakligi(p, e)).toBeCloseTo(0);
    expect(e.every(([, y]) => Math.abs(y) < 1e-9)).toBe(true);
    const uz = yayBoylari(e);
    expect(uz.at(-1)).toBeCloseTo(200);
    expect(yayNoktasi(e, uz, 50)).toEqual([50, 0]);
    expect(cizgiUzakligi([50, 7], e)).toBeCloseTo(7);
    // Kavisli: eğri orta kontrol noktasından geçer, yay kirişten uzun.
    const k = egri([[0, 0], [100, 50], [200, 0]], 8);
    expect(cizgiUzakligi([100, 50], k)).toBeCloseTo(0);
    expect(yayBoylari(k).at(-1)!).toBeGreaterThan(200);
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
    const { bolgeler: dagilim } = seyirciDenetimi(ARENA, SEYIRCI_AYAR, ps);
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
