// Görev V2-HARITA A (Aşama 1): v2 ızgara modülü. Görsel okunmaz; yalnız JSON ve geometri.
import { describe, expect, it } from 'vitest';
import bolgeVerisi from '../../../harita/_ortak/harita-bolgeleri.json';
import ayar from '../../../data/v2-izgara.json';
import { RAW_MAPS } from '../maps';
import {
  dortgenSorunu, duzlemBoyutu, duzlemdenHex, hexMerkezi, inceBoyut, izgaraHatalari, izgaraModeli, kareDortgen, ters, uygula,
  type Dortgen, type IzgaraVeri, type YukseklikBolgesi,
} from './index';
import { IZGARA_DOSYALARI, IZGARALAR, izgaraYukle } from './veri';

const HARITALAR = new Set(RAW_MAPS.map((m) => m.id));
const BOLGELER = new Set((bolgeVerisi as { bolgeler: { id: string }[] }).bolgeler.map((b) => b.id));
const OPTS = { haritalar: HARITALAR, bolgeler: BOLGELER };

const temel = (ek: Partial<IzgaraVeri> = {}): IzgaraVeri => ({
  id: 'deneme', ad: 'Deneme', bolge: 'deniz', v1: null, durum: 'taslak',
  gorseller: [{ varyant: 'gunduz', dosya: 'deniz/deneme.jpg', boyut: [2000, 1200] }],
  izgara: { sutun: 20, satir: 10, kose: [[100, 100], [1900, 150], [1800, 1100], [150, 1050]], duzlem: 'zemin' },
  ...ek,
});

describe('geometri', () => {
  it('kare → dörtgen köşeleri birebir eşler, ters gidiş-dönüş', () => {
    const d: Dortgen = [[12, 30], [900, 5], [1000, 700], [40, 620]];
    const H = kareDortgen(d);
    const kare = [[0, 0], [1, 0], [1, 1], [0, 1]] as const;
    kare.forEach((k, i) => {
      const [x, y] = uygula(H, k);
      expect(x).toBeCloseTo(d[i]![0], 6);
      expect(y).toBeCloseTo(d[i]![1], 6);
    });
    const Hi = ters(H);
    for (const p of [[0.2, 0.7], [0.5, 0.5], [0.93, 0.11]] as const) {
      const [u, v] = uygula(Hi, uygula(H, p));
      expect(u).toBeCloseTo(p[0], 9);
      expect(v).toBeCloseTo(p[1], 9);
    }
  });

  it('düzlem merkezinden altıgen geri bulunur (flat-top odd-q)', () => {
    for (let c = 0; c < 9; c++) for (let r = 0; r < 6; r++) expect(duzlemdenHex(hexMerkezi({ col: c, row: r }))).toEqual({ col: c, row: r });
    expect(duzlemBoyutu(15, 7).g).toBeCloseTo(23, 9);
  });

  it('4 köşe sırası: sol üst, sağ üst, sağ alt, sol alt (saat yönü)', () => {
    const iyi: Dortgen = [[0, 0], [10, 0], [10, 10], [0, 10]];
    expect(dortgenSorunu(iyi)).toBeNull();
    expect(dortgenSorunu([[0, 0], [0, 10], [10, 10], [10, 0]])).not.toBeNull(); // saat yönünün tersi
    expect(dortgenSorunu([[10, 0], [0, 0], [0, 10], [10, 10]])).not.toBeNull(); // sol/sağ yer değiştirmiş
    expect(dortgenSorunu([[0, 10], [10, 10], [10, 0], [0, 0]])).not.toBeNull(); // üst/alt yer değiştirmiş
    expect(dortgenSorunu([[0, 0], [10, 0], [3, 3], [0, 10]])).not.toBeNull(); // içbükey
  });
});

describe('ince ızgara boyutu', () => {
  it('v1 × 5/3 (yuvarlanır)', () => {
    const k = ayar.inceCarpan as [number, number];
    expect(inceBoyut({ cols: 15, rows: 7 }, k)).toEqual({ sutun: 25, satir: 12 });
    expect(inceBoyut({ cols: 21, rows: 11 }, k)).toEqual({ sutun: 35, satir: 18 });
    expect(inceBoyut({ cols: 31, rows: 17 }, k)).toEqual({ sutun: 52, satir: 28 });
  });
});

describe('homografi gidiş-dönüş (hex → ekran → hex)', () => {
  it('yamuk ızgarada her altıgen', () => {
    const m = izgaraModeli(temel());
    for (const b of m.hepsi()) expect(m.ekrandanHex(m.hexEkran(b.hex))).toEqual(b.hex);
  });

  it('pilotlarda: geri bulunan altıgen kendisi ya da önde çizilen (rampa / daha yüksek seviye)', () => {
    for (const v of IZGARALAR) {
      const m = izgaraModeli(v);
      let ayni = 0;
      for (const b of m.hepsi()) {
        if (!b.icerde) continue;
        const g = m.ekrandanHex(b.ekran);
        expect(g, `${v.id} ${b.hex.col},${b.hex.row}`).not.toBeNull();
        if (g!.col === b.hex.col && g!.row === b.hex.row) { ayni++; continue; }
        const o = m.bilgi(g!)!;
        expect(Boolean(o.rampa) || o.seviye > b.seviye, `${v.id} ${b.hex.col},${b.hex.row} → ${g!.col},${g!.row}`).toBe(true);
      }
      expect(ayni / m.ozet().icerde, v.id).toBeGreaterThan(0.9);
    }
  });

  it('görsel dışı nokta altıgen değil', () => {
    const m = izgaraModeli(temel());
    expect(m.ekrandanHex([-500, -500])).toBeNull();
  });
});

describe('pilot ızgaralar', () => {
  it('dosya yolu harita/<bolge>/izgara/<kimlik>.json ve veri geçerli', () => {
    expect(IZGARALAR.length).toBeGreaterThanOrEqual(3);
    for (const [yol, v] of Object.entries(IZGARA_DOSYALARI)) {
      expect(yol).toBe(`harita/${v.bolge}/izgara/${v.id}.json`);
      expect(izgaraHatalari(v, OPTS)).toEqual([]);
    }
  });

  it('v1 karşılığı olanın boyutu ince ızgara kuralına uyar', () => {
    for (const v of IZGARALAR) {
      if (!v.v1) continue;
      const raw = RAW_MAPS.find((m) => m.id === v.v1)!;
      const size = (raw as { size?: { cols: number; rows: number } }).size ?? { cols: 15, rows: 7 };
      expect({ sutun: v.izgara.sutun, satir: v.izgara.satir }, v.id).toEqual(inceBoyut(size, ayar.inceCarpan as [number, number]));
    }
  });

  // Sayılar veriye bağlı: köşe/maske/engel düzeltilince bilerek güncellenir.
  it.each([
    ['kale-taht-salonu', { toplam: 300, icerde: 294, engel: 40, yariEngel: 6, rampa: 16, yuksek: 19, cikis: 4 }],
    ['kasaba-han-ici', { toplam: 324, icerde: 262, engel: 67, yariEngel: 29, rampa: 6, yuksek: 3, cikis: 2 }],
    ['deniz-acik', { toplam: 120, icerde: 120, engel: 0, yariEngel: 0, rampa: 0, yuksek: 0, cikis: 0 }],
  ])('%s maske içi/dışı sayıları', (id, beklenen) => {
    const o = izgaraYukle(id, OPTS).ozet();
    expect(o).toMatchObject(beklenen);
    expect(o.icerde + o.disarida).toBe(o.toplam);
  });
});

describe('yükleyici doğrulaması', () => {
  const hata = (v: IzgaraVeri): string => izgaraHatalari(v, OPTS).join('\n');

  it('geçerli taban', () => expect(hata(temel())).toBe(''));
  it('bilinmeyen v1 ve bölge', () => {
    expect(hata(temel({ v1: 'yok-boyle-harita' }))).toMatch(/v1 haritası/);
    expect(hata(temel({ bolge: 'yok-bolge' }))).toMatch(/bölge/);
  });
  it('köşe sırası ve görselin dışı', () => {
    expect(hata(temel({ izgara: { ...temel().izgara, kose: [[1900, 150], [100, 100], [150, 1050], [1800, 1100]] } }))).toMatch(/izgara\.kose/);
    expect(hata(temel({ izgara: { ...temel().izgara, kose: [[-5000, 100], [1900, 150], [1800, 1100], [150, 1050]] } }))).toMatch(/dışında/);
  });
  it('yükseklik bölgesi seviyeKayma ister, seviye aralığı', () => {
    const yb: YukseklikBolgesi[] = [{ ad: 'kursu', seviye: 1, poligon: [[0, 0], [10, 0], [10, 10]] }];
    expect(hata(temel({ yukseklik: yb }))).toMatch(/seviyeKayma/);
    expect(hata(temel({ izgara: { ...temel().izgara, seviyeKayma: [0, -30] }, yukseklik: [{ ...yb[0]!, seviye: 0 }] }))).toMatch(/seviye 1\.\./);
  });
  it('rampa alanı ızgara dışı ve çakışma', () => {
    const r = { ad: 'a', alan: [1, 1, 2, 2] as [number, number, number, number], alt: 0, ust: 1, eksen: 'satir' as const };
    expect(hata(temel({ rampa: [{ ...r, alan: [19, 9, 21, 10] }] }))).toMatch(/ızgara dışında/);
    expect(hata(temel({ rampa: [r, { ...r, ad: 'b', alan: [2, 2, 3, 3] }] }))).toMatch(/çakışıyor/);
  });
  it('yinelenen varyant ve farklı görsel boyutu', () => {
    const g = temel().gorseller[0]!;
    expect(hata(temel({ gorseller: [g, g] }))).toMatch(/yinelenmiş/);
    expect(hata(temel({ gorseller: [g, { ...g, varyant: 'gece', boyut: [1000, 600] }] }))).toMatch(/boyut ilk görselden farklı/);
  });
  it('yinelenen engel adı ve boş poligon', () => {
    const p = [[0, 0], [10, 0], [10, 10]] as [number, number][];
    expect(hata(temel({ engeller: [{ ad: 'x', poligon: p }, { ad: 'x', poligon: p }] }))).toMatch(/yinelenmiş/);
    expect(hata(temel({ engeller: [{ ad: 'x', poligon: [[0, 0], [1, 1]] }] }))).toMatch(/en az 3/);
  });
  it('olmayan kimlik yüklenmez', () => expect(() => izgaraYukle('yok', OPTS)).toThrow(/yok/));
});
