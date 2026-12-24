// Görev V2-HARITA-MEKANIK Aşama 1B: v1 → v2 koordinat dönüştürücüsü. Görsel okunmaz.
import { describe, expect, it } from 'vitest';
import efekt from '../../../data/efekt-baglama.json';
import hapishane from '../../../data/hapishane.json';
import seferler from '../../../data/seferler.json';
import seruven from '../../../data/seruven.json';
import senaryolar from '../../../data/sim-senaryolar.json';
import yerlesim from '../../../data/yerlesim.json';
import { distance } from '../../rules/hex';
import { RAW_MAPS } from '../maps';
import { donusturucu, duzlemBoyutu, hariciKoordinatlar, izgaraModeli, koordinatlariTopla, type IzgaraVeri, type KoordinatKaydi } from './index';
import { IZGARALAR, izgaraYukle } from './veri';

const duz = (sutun: number, satir: number, ek: Partial<IzgaraVeri> = {}): IzgaraVeri => {
  const { g, y } = duzlemBoyutu(sutun, satir);
  const w = g * 20, h = y * 20;
  return {
    id: 'deneme', ad: 'Deneme', bolge: 'deniz', v1: 'ada', durum: 'taslak',
    gorseller: [{ varyant: 'gunduz', dosya: 'deniz/deneme.jpg', boyut: [Math.round(w), Math.round(h)] }],
    izgara: { sutun, satir, kose: [[0, 0], [w, 0], [w, h], [0, h]], duzlem: 'zemin' }, ...ek,
  };
};
const kayit = (tur: KoordinatKaydi['tanim']['tur'], deger: unknown, ek: Partial<KoordinatKaydi['tanim']> = {}): KoordinatKaydi => ({ yol: 'x', deger, tanim: { yol: 'x', tur, ...ek } });
const harici = {
  yerlesim, seruven, seferler, hapishane, efekt,
  senaryoHarita: new Map((senaryolar as unknown as { scenarios: { id: string; map?: { mapId: string } }[] }).scenarios.flatMap((s) => (s.map ? [[s.id, s.map.mapId] as const] : []))),
};

describe('koordinat kataloğu', () => {
  it('hiçbir v1 haritasında katalog dışı koordinat yok', () => {
    for (const m of RAW_MAPS) expect(koordinatlariTopla(m).bilinmeyen, m.id).toEqual([]);
  });

  it('bilinmeyen alan, "sütun,satır" anahtarı ve hedef harita', () => {
    const r = koordinatlariTopla({ variants: [{ rules: [{ id: 'yeni', yer: [3, 4] }, { id: 'floorLink', to: 'ada', arrive: [[1, 2]] }], dikey: { engel: { '3,4': 20 } } }] });
    expect(r.bilinmeyen).toEqual(['variants[0].rules[0].yer', 'variants[0].dikey.engel.3,4']);
    expect(r.kayitlar).toMatchObject([{ yol: 'variants[0].rules[1].arrive', hedef: 'ada' }]);
  });

  it('dış dosyalardaki bütün koordinatlar bir haritaya bağlanır (yerleşim, Serüven, sefer, hapishane, su)', () => {
    const say = (v: unknown): number => {
      if (Array.isArray(v)) return v.length === 2 && v.every((n) => typeof n === 'number') ? 1 : v.reduce((t: number, x) => t + say(x), 0);
      return v && typeof v === 'object' ? Object.entries(v).reduce((t, [k, x]) => t + (k === 'boyut' || k === 'levels' ? 0 : say(x)), 0) : 0;
    };
    const tum = RAW_MAPS.flatMap((m) => hariciKoordinatlar(m.id, harici));
    const of = (d: string): number => tum.filter((x) => x.dosya === d).reduce((t, x) => t + say(x.kayit.deger), 0);
    expect(of('data/yerlesim.json')).toBe(say(yerlesim));
    expect(of('data/seferler.json')).toBe(say(seferler));
    expect(of('data/seruven.json')).toBe(say(seruven));
    expect(of('data/hapishane.json')).toBe(2);
    expect(of('data/efekt-baglama.json')).toBe(say((efekt as unknown as { su: { ekle: unknown; haric: unknown } }).su.ekle) + say((efekt as unknown as { su: { haric: unknown } }).su.haric));
  });
});

describe('dönüşüm', () => {
  it('aynı boyutta kimlik dönüşümü (nokta, alan, kutu, aralık; 1 ve 0 tabanı, dizge)', () => {
    const d = donusturucu(izgaraModeli(duz(21, 11)), { cols: 21, rows: 11 });
    const liste = [[1, 1], [21, 11], [8, 4], [9, 4]];
    expect(d.tasi(kayit('alan', liste)).v2).toEqual(liste);
    expect(d.tasi(kayit('nokta', [4, 2])).v2).toEqual([4, 2]);
    expect(d.tasi(kayit('nokta', [[4, 2, 'kizil'], [6, 3]])).v2).toEqual([[4, 2, 'kizil'], [6, 3]]);
    expect(d.tasi(kayit('alan', ['26,5', '0,0'].slice(1), { taban: 0 })).v2).toEqual(['0,0']);
    expect(d.tasi(kayit('kutu', [2, 4, 5, 6], { taban: 0 })).v2).toEqual([2, 4, 5, 6]);
    expect(d.tasi(kayit('sutunAralik', [3, 7])).v2).toEqual([3, 7]);
    const t = ['abc', 'def'];
    expect(donusturucu(izgaraModeli(duz(3, 3)), { cols: 3, rows: 3 }).ornekle(['abc', 'def', 'ghi']).slice(0, 2).map((r) => r.join(''))).toEqual(t);
  });

  it('ince ızgarada alan genişler, bölünme eksiksiz ve örtüşmesiz; her v1 altıgeni temsil edilir', () => {
    const m = izgaraModeli(duz(35, 18));
    const d = donusturucu(m, { cols: 21, rows: 11 });
    const hepsi = Array.from({ length: 21 * 11 }, (_, i) => [1 + (i % 21), 1 + Math.floor(i / 21)]);
    const t = d.tasi(kayit('alan', hepsi));
    expect(t.v2Hex).toBe(35 * 18);
    expect(new Set((t.v2 as number[][]).map(String)).size).toBe(35 * 18);
    for (const h of hepsi) expect(d.tasi(kayit('alan', [h])).v2Hex, String(h)).toBeGreaterThanOrEqual(1);
    // Sıra korunur: ilk altıgen ilk v1 altıgeninin temsilcisi.
    expect((t.v2 as number[][])[0]).toEqual((d.tasi(kayit('nokta', [1, 1])).v2 as number[]));
  });

  it('yürünür altıgen isteyen nokta engelden en yakınına kayar; iki nokta aynı altıgene düşmez', () => {
    const bos = izgaraModeli(duz(35, 18));
    const [x, y] = bos.hexEkran({ col: 16, row: 8 });
    const m = izgaraModeli(duz(35, 18, { engeller: [{ ad: 'kaya', poligon: [[x - 5, y - 5], [x + 5, y - 5], [x + 5, y + 5], [x - 5, y + 5]] }] }));
    const d = donusturucu(m, { cols: 21, rows: 11 });
    const v1 = d.kaynak({ col: 16, row: 8 });
    const t = d.tasi(kayit('nokta', [[v1.col + 1, v1.row + 1], [v1.col + 1, v1.row + 1]], { yurunur: true }));
    const v2 = t.v2 as number[][];
    expect(v2).toHaveLength(2);
    expect(String(v2[0])).not.toBe(String(v2[1]));
    for (const [c, r] of v2) expect(m.bilgi({ col: c! - 1, row: r! - 1 })!.engel).toBeUndefined();
    expect(t.kayan.length).toBeGreaterThan(0);
  });

  it('kapı görseldeki çıkışın altıgenlerine; v1Hiza parçalı doğrusal', () => {
    const m = izgaraModeli(duz(35, 18, { cikis: [{ ad: 'kapi', hedef: null, poligon: [[0, 0], [120, 0], [120, 60], [0, 60]] }] }));
    const t = donusturucu(m, { cols: 21, rows: 11 }).tasi(kayit('kapi', [[2, 2]]));
    expect((t.v2 as unknown[]).length).toBe(m.ozet().cikis);
    const h = donusturucu(izgaraModeli(duz(35, 18, { v1Hiza: { sutun: [[1, 1], [11, 25], [21, 35]], satir: [[1, 1], [11, 18]] } })), { cols: 21, rows: 11 });
    expect(h.merkez({ col: 10, row: 0 }).col).toBe(24);
    expect(h.merkez({ col: 20, row: 10 })).toEqual({ col: 34, row: 17 });
  });
});

describe('görseldeki yerler ve girişler', () => {
  it('yerler listesindeki alan görseldeki poligona, noktalar sırayla tek altıgene', () => {
    const bos = izgaraModeli(duz(35, 18));
    const a = bos.hexEkran({ col: 20, row: 10 }), b = bos.hexEkran({ col: 3, row: 2 });
    const kare = (p: readonly [number, number], r: number): [number, number][] => [[p[0] - r, p[1] - r], [p[0] + r, p[1] - r], [p[0] + r, p[1] + r], [p[0] - r, p[1] + r]];
    const d = donusturucu(izgaraModeli(duz(35, 18, { yerler: [{ yol: 'rules.#tentFire.tents.c', poligon: kare(a, 5) }, { yol: 'rules.#night.lights', noktalar: [a, b] }] })), { cols: 21, rows: 11 });
    expect(d.tasi({ ...kayit('alan', [[1, 1], [2, 1]]), kalip: 'rules.#tentFire.tents.c' }).v2).toEqual([[21, 11]]);
    expect(d.tasi({ ...kayit('nokta', [[1, 1]]), kalip: 'rules.#night.lights' }).v2).toEqual([[21, 11], [4, 3]]);
  });

  it('çıkışından 6 altıgenden uzağa düşen giriş çıkışın önüne alınır; yakındaki yerinde kalır', () => {
    const { g } = duzlemBoyutu(35, 18);
    const m = izgaraModeli(duz(35, 18, { cikis: [{ ad: 'kapi', hedef: 'ada', poligon: [[g * 20 - 60, 100], [g * 20, 100], [g * 20, 200], [g * 20 - 60, 200]] }] }));
    const d = donusturucu(m, { cols: 21, rows: 11 });
    const giris = (x: unknown) => d.tasi({ ...kayit('alan', x, { yurunur: true }), kapiHedefi: 'ada' });
    const uzak = giris([[1, 10], [2, 10]]), yakin = giris([[20, 2], [20, 3]]);
    expect(uzak.notlar.join()).toMatch(/çıkışın önüne alındı/);
    expect(yakin.notlar.join()).not.toMatch(/çıkışın önüne/);
    const kapi = m.hepsi().filter((b) => b.cikis);
    for (const [c, r] of uzak.v2 as [number, number][]) {
      expect(Math.min(...kapi.map((b) => distance(b.hex, { col: c - 1, row: r - 1 })))).toBeLessThanOrEqual(3);
      expect(m.bilgi({ col: c - 1, row: r - 1 })!.cikis).toBeUndefined();
    }
  });

  it('kuru yerden gelen yürünür alan derin suya taşınmaz', () => {
    const { g, y } = duzlemBoyutu(35, 18);
    const m = izgaraModeli(duz(35, 18, { zemin: [{ ad: 'gol', harf: 'w', poligon: [[0, 0], [g * 10, 0], [g * 10, y * 20], [0, y * 20]] }] }));
    const isi = kayit('alan', [[11, 5]], { yurunur: true });
    const kuru = Array.from({ length: 11 }, () => '.'.repeat(21));
    for (const [c, r] of donusturucu(m, { cols: 21, rows: 11, tiles: kuru }).tasi(isi).v2 as [number, number][]) expect(m.bilgi({ col: c - 1, row: r - 1 })!.harf).toBe('.');
    expect((donusturucu(m, { cols: 21, rows: 11, tiles: kuru.map(() => 'w'.repeat(21)) }).tasi(isi).v2 as unknown[]).length).toBeGreaterThan(0);
  });

  it('tek kaydın yolu (`objects[0].at`) ve dış dosya kalıbı (`uclar.b`) görselden yer alır', () => {
    const bos = izgaraModeli(duz(35, 18));
    const d = donusturucu(izgaraModeli(duz(35, 18, { yerler: [{ yol: 'objects[1].at', noktalar: [bos.hexEkran({ col: 7, row: 4 })] }, { yol: 'uclar.b', noktalar: [bos.hexEkran({ col: 9, row: 9 })] }] })), { cols: 21, rows: 11 });
    expect(d.tasi({ ...kayit('nokta', [20, 10]), yol: 'objects[1].at', kalip: 'objects[].at' }).v2).toEqual([8, 5]);
    expect(d.tasi({ ...kayit('nokta', [20, 10]), yol: 'objects[2].at', kalip: 'objects[].at' }).v2).not.toEqual([8, 5]);
    expect(d.tasi({ ...kayit('alan', [[20, 10]]), kalip: 'uclar.b' }).v2).toEqual([[10, 10]]);
  });

  it('çok bağlı haritada her kat geçişi kendi hedefinin görseldeki çıkışına oturur', () => {
    const raw = RAW_MAPS.find((m) => m.id === 'derinlikler-magara-karakol')! as unknown as { tiles: string[] };
    const m = izgaraYukle('derinlikler-magara-karakol');
    const d = donusturucu(m, { cols: 31, rows: 17, tiles: raw.tiles });
    const bag = koordinatlariTopla(raw).kayitlar.filter((k) => k.kalip === 'rules.#floorLink.at');
    const cikislar = bag.map((k) => [...new Set((d.tasi(k).v2 as [number, number][]).map(([c, r]) => m.bilgi({ col: c - 1, row: r - 1 })!.cikis))]);
    expect(cikislar).toEqual([['raylar'], ['mora']]);
  });

  it('Batık Çukur: gaz alanı çukurun kenarındaki yürünür altıgenleri de kapsar', () => {
    const raw = RAW_MAPS.find((m) => m.id === 'batak-cukur')! as unknown as { tiles: string[] };
    const m = izgaraYukle('batak-cukur');
    const d = donusturucu(m, { cols: 21, rows: 11, tiles: raw.tiles });
    const gaz = koordinatlariTopla(raw).kayitlar.filter((k) => k.kalip === 'rules.#pitGas.hexes');
    expect(gaz.length).toBe(2);
    for (const k of gaz) {
      const b = (d.tasi(k).v2 as [number, number][]).map(([c, r]) => m.bilgi({ col: c - 1, row: r - 1 })!);
      expect(b.some((x) => x.harf === 'u')).toBe(true);
      expect(b.filter((x) => !x.engel).length).toBeGreaterThan(20);
    }
  });

  it('ızgarası olan bütün haritalar: yersiz koordinat yok; nöbetçi ile alarm grubu aynı altıgende', () => {
    for (const v of IZGARALAR.filter((x) => x.v1)) {
      const raw = RAW_MAPS.find((r) => r.id === v.v1)! as unknown as { tiles: string[] };
      const d = donusturucu(izgaraModeli(v), { cols: raw.tiles[0]!.length, rows: raw.tiles.length, tiles: raw.tiles });
      for (const k of koordinatlariTopla(raw).kayitlar) expect(d.tasi(k).notlar.filter((n) => /uygun yer yok|altıgen tutmuyor|alanı dışında/.test(n)), `${v.id} ${k.yol}`).toEqual([]);
      if (v.id !== 'orman-ork-kampi') continue;
      const t = koordinatlariTopla(raw).kayitlar.map((k) => d.tasi(k));
      const dusman = t.find((x) => x.yol === 'startZones.enemies.hexes')!.v2 as number[][];
      expect(t.find((x) => /groups\[0\]\.hexes/.test(x.yol))!.v2).toEqual([dusman[0]]);
    }
  });
});

describe('pilot (Taht Salonu)', () => {
  it('bütün koordinatlar taşınır, yersiz yok, sonuç yürünür; iki çalıştırma aynı', () => {
    const raw = RAW_MAPS.find((m) => m.id === 'kale-taht-salonu')!;
    const m = izgaraYukle('kale-taht-salonu');
    const isler = [...koordinatlariTopla(raw).kayitlar, ...hariciKoordinatlar(raw.id, harici).map((x) => x.kayit)];
    const calistir = () => { const d = donusturucu(m, { cols: 15, rows: 7 }); return isler.map((k) => d.tasi(k)); };
    const a = calistir();
    expect(a).toEqual(calistir());
    expect(a.flatMap((t) => t.notlar).filter((n) => n.includes('yer yok'))).toEqual([]);
    for (const t of a) if (t.tur === 'alan' || t.tur === 'kapi') for (const [c, r] of t.v2 as [number, number][]) {
      const b = m.bilgi({ col: c - 1, row: r - 1 })!;
      expect(b.icerde && !b.engel && !b.yariEngel, `${t.yol} ${c},${r}`).toBe(true);
    }
    expect(a.find((t) => t.tur === 'kapi')!.v2Hex).toBe(m.ozet().cikis);
  });
});
