// Görev V2-HARITA A (Aşama 1): v2 ızgara modülü. Görsel okunmaz; yalnız JSON ve geometri.
import { describe, expect, it } from 'vitest';
import bolgeVerisi from '../../../harita/_ortak/harita-bolgeleri.json';
import ayar from '../../../data/v2-izgara.json';
import nesneler from '../../../data/nesneler.json';
import kaleKapi from '../../../data/kale-kapi.json';
import { RAW_MAPS } from '../maps';
import { TERRAIN } from '../terrain';
import {
  dortgenSorunu, duzlemBoyutu, derinlikFt, duzlemdenHex, gorunumModeli, hexMerkezi, inceBoyut, izgaraHatalari, izgaraModeli, kaplamaOrani, kareDortgen, ters, uygula, yuzeyde,
  type Dortgen, type IzgaraVeri, type YukseklikBolgesi,
} from './index';
import { IZGARA_DOSYALARI, IZGARALAR, izgaraYukle } from './veri';

const HARITALAR = new Set(RAW_MAPS.map((m) => m.id));
const BOLGELER = new Set((bolgeVerisi as { bolgeler: { id: string }[] }).bolgeler.map((b) => b.id));
const OPTS = { haritalar: HARITALAR, bolgeler: BOLGELER, harfler: new Set(Object.keys(TERRAIN)), nesneTurleri: new Set([...Object.keys(nesneler.kinds), ...Object.keys(kaleKapi.nesneler)]) };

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

describe('engel kaplaması', () => {
  it('poligonun dışbükey altıgende kalan payı', () => {
    const kare: [number, number][] = [[0, 0], [10, 0], [10, 10], [0, 10]];
    expect(kaplamaOrani(kare, kare)).toBeCloseTo(1, 9);
    expect(kaplamaOrani(kare, [[5, -5], [20, -5], [20, 20], [5, 20]])).toBeCloseTo(0.5, 9);
    expect(kaplamaOrani([...kare].reverse(), [[0, 0], [5, 0], [5, 5], [0, 5]])).toBeCloseTo(0.25, 9);
    expect(kaplamaOrani(kare, [[20, 20], [30, 20], [30, 30]])).toBe(0);
  });

  it('hiçbir merkezi tutmayan ince sütun en çok kapladığı altıgeni tutar; alan dışındaki `tutmayan`', () => {
    const bos = izgaraModeli(temel());
    const h = { col: 7, row: 4 };
    const [x, y] = bos.hexEkran(h);
    const r = 30; // merkezin sağında, merkezi içermeyen küçük kare
    const sutun = { ad: 'sutun', poligon: [[x + 2, y - r], [x + 2 + r, y - r], [x + 2 + r, y + r], [x + 2, y + r]] as [number, number][] };
    const dis = { ad: 'dis', poligon: [[0, 0], [20, 0], [20, 20], [0, 20]] as [number, number][] };
    const m = izgaraModeli(temel({ engeller: [sutun, dis] }));
    expect(m.hepsi().filter((b) => b.engel).map((b) => b.hex)).toEqual([h]);
    expect(m.tutmayan).toEqual(['dis']);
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
    ['kale-taht-salonu', { toplam: 300, icerde: 291, engel: 41, yariEngel: 6, rampa: 16, yuksek: 17, cikis: 4 }],
    ['kasaba-han-ici', { toplam: 324, icerde: 261, engel: 67, yariEngel: 29, rampa: 6, yuksek: 3, cikis: 2 }],
    ['deniz-acik', { toplam: 735, icerde: 735, engel: 132, yariEngel: 18, rampa: 0, yuksek: 0, cikis: 0 }],
  ])('%s maske içi/dışı sayıları', (id, beklenen) => {
    const o = izgaraYukle(id, OPTS).ozet();
    expect(o).toMatchObject(beklenen);
    expect(o.icerde + o.disarida).toBe(o.toplam);
  });
});

describe('su yüzeyi çizgisine bağlı görünüm (Açık Deniz)', () => {
  const m = izgaraYukle('deniz-acik', OPTS);
  const G = m.veri.izgara.gorunum!, S = m.veri.izgara.yuzeySatir!, N = m.veri.izgara.satir, C = m.veri.izgara.sutun;
  const cizgiY = (x: number): number => { const i = G.cizgi.findIndex((p) => p[0] >= x) || 1, [a, b] = [G.cizgi[i - 1]!, G.cizgi[i]!]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); };
  const boy = (ks: readonly (readonly [number, number])[]): number => Math.max(...ks.map((p) => p[1])) - Math.min(...ks.map((p) => p[1]));

  it('3 yüzey sırası + 35×18 su altı; derinlik satırdan (3 ft)', () => {
    expect([S, N - S, C]).toEqual([3, 18, 35]);
    expect([0, 2, 3, 4, N - 1].map((r) => derinlikFt(m.veri, r))).toEqual([0, 0, 3, 6, 54]);
    expect([2, 3].map((r) => yuzeyde(m.veri, r))).toEqual([true, false]);
    expect(m.hepsi().some((b) => yuzeyde(m.veri, b.hex.row) && (b.engel || b.yariEngel))).toBe(false);
  });

  it.each(ayar.ustOlcek.secenekler)('çizgide %s: dokunma ↔ altıgen, boşluksuz kenarlar, eğri ve taban, doğrusal satır boyu', (ustOlcek) => {
    const g = gorunumModeli(m, { ...G, ustOlcek });
    const kose = new Set<string>();
    for (const b of m.hepsi()) {
      const [x, y] = g.hexEkran(b.hex), ks = g.hexKoseEkran(b.hex);
      expect(g.ekrandanHex([x, y])).toEqual(b.hex);
      // Köşelerin hemen içi de aynı altıgen: çizilen kenar ile dokunma sınırı aynı.
      for (const [kx, ky] of ks) expect(g.ekrandanHex([kx + (x - kx) * 0.06, ky + (y - ky) * 0.06]), `${b.hex.col},${b.hex.row}`).toEqual(b.hex);
      for (const [kx, ky] of ks) kose.add(`${kx.toFixed(3)},${ky.toFixed(3)}`);
    }
    // Düz ızgarayla aynı sayıda ayrı köşe: komşular köşe paylaşır, yarık yok.
    expect(kose.size).toBe(new Set(m.hepsi().flatMap((b) => m.hexKoseEkran(b.hex).map(([a, c]) => `${a.toFixed(3)},${c.toFixed(3)}`))).size);
    // İlk su altı satırının ekseni (çift ve tek sütun merkezlerinin ortası) çizginin üstünde: sapma satır boyunun üçte birinden az.
    for (let c = 0; c < C; c++) { const o = { col: c, row: S }, [x, y] = g.hexEkran(o); expect(Math.abs(y - cizgiY(x))).toBeLessThan(boy(g.hexKoseEkran(o)) / 3); }
    // Taban düz ve görselin altında; satır boyu doğrusal, oran ustOlcek → 1.
    for (let c = 1; c < C; c += 2) expect(Math.max(...g.hexKoseEkran({ col: c, row: N - 1 }).map((p) => p[1]))).toBeCloseTo(m.veri.izgara.kose[2][1], 6);
    expect(g.satirOlcegi(S)).toBeCloseTo(ustOlcek, 9);
    expect(g.satirOlcegi(N - 1)).toBeCloseTo(1, 9);
    const b = Array.from({ length: N - S }, (_, i) => boy(g.hexKoseEkran({ col: 16, row: S + i })));
    for (let i = 2; i < b.length; i++) expect(b[i]! - b[i - 1]!).toBeCloseTo(b[2]! - b[1]!, 0);
    expect(b[0]! / b[b.length - 1]!).toBeCloseTo(ustOlcek, 1);
    expect(Math.min(...Array.from({ length: N }, (_, r) => g.jetonOlcegi(r)))).toBe(0.85);
    expect(g.jetonOlcegi(N - 1)).toBe(1);
  });

  it('mantık ızgarası görünümden bağımsız: aynı engeller', () => {
    const { gorunum: _g, ...izgara } = m.veri.izgara;
    expect(izgaraModeli({ ...m.veri, izgara }).hepsi()).toEqual(m.hepsi());
  });

  it('yüzey dalgası yalnız yüzey sıralarında, küçük, ortak kenarlarda aynı; hareketi azaltta yok', () => {
    const g = gorunumModeli(m);
    const uzak = (a: readonly (readonly [number, number])[], b: readonly (readonly [number, number])[]): number => Math.max(...a.map((p) => Math.min(...b.map((q) => Math.hypot(p[0] - q[0], p[1] - q[1])))));
    let oynayan = 0;
    for (let c = 0; c < C; c++) for (let r = 0; r < N; r++) {
      const o = { col: c, row: r }, ks = g.hexKoseEkran(o);
      expect(g.hexCevre(o, 1.3, true)).toEqual(ks);
      expect(g.jetonDalgasi(o, 1.3, true)).toEqual({ egimDerece: 0, olcekX: 1, olcekY: 1 });
      if (r >= S) { expect(g.hexCevre(o, 1.3)).toEqual(ks); continue; }
      const cevre = g.hexCevre(o, 1.3), kopya = ks.map((_, i) => cevre[i * ayar.dalga.kenarParca]!);
      const sapma = Math.max(...kopya.map((p, i) => Math.abs(p[1] - ks[i]![1])));
      expect(sapma).toBeLessThanOrEqual(boy(ks) * 0.12);
      if (sapma > 0.5) oynayan++;
      const d = g.jetonDalgasi(o, 1.3);
      expect(Math.abs(d.egimDerece)).toBeLessThanOrEqual(3);
      expect(Math.abs(d.olcekX - 1)).toBeLessThanOrEqual(0.03);
    }
    expect(oynayan).toBeGreaterThan(20);
    // Alt komşunun üst kenarı, üsttekinin alt kenarıyla aynı noktalardan geçer.
    const alt = g.hexCevre({ col: 10, row: 1 }, 2).slice(4 * ayar.dalga.kenarParca, 5 * ayar.dalga.kenarParca + 1), ust = g.hexCevre({ col: 10, row: 0 }, 2);
    expect(uzak(alt, ust)).toBeLessThan(1e-6);
  });

  it('ızgara dışına dokunma boş; hatalı görünüm reddedilir', () => {
    expect(gorunumModeli(m).ekrandanHex([1240, 300])).toBeNull();
    const h = (ek: object): string => izgaraHatalari({ ...m.veri, izgara: { ...m.veri.izgara, ...ek } } as IzgaraVeri, OPTS).join('\n');
    expect(h({ gorunum: { ...G, ustOlcek: 0.05, jetonUst: 0.5 } })).toMatch(/ustOlcek[\s\S]*jetonUst/);
    expect(h({ gorunum: { ...G, cizgi: [[0, 400], [900, 500]] } })).toContain('cizgi');
    expect(h({ yuzeySatir: 30 })).toContain('yuzeySatir');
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
