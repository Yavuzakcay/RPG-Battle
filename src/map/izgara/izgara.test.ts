// Görev V2-HARITA A (Aşama 1): v2 ızgara modülü. Görsel okunmaz; yalnız JSON ve geometri.
import { describe, expect, it } from 'vitest';
import bolgeVerisi from '../../../harita/_ortak/harita-bolgeleri.json';
import ayar from '../../../data/v2-izgara.json';
import nesneler from '../../../data/nesneler.json';
import kaleKapi from '../../../data/kale-kapi.json';
import { RAW_MAPS } from '../maps';
import { TERRAIN } from '../terrain';
import {
  dortgenSorunu, duzlemBoyutu, duzlemdenHex, hexMerkezi, inceBoyut, izgaraHatalari, izgaraModeli, kaplamaOrani, kareDortgen, ters, uygula,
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
      if (!v.v1 || ['ada', 'volkan', 'sehir-meydani', 'taverna', 'kale-taht-salonu'].includes(v.id)) continue; // Bilerek büyük: Ada 35×20 (Titan finali), Lav Gölü 62×31 (LAV-GOLU-153: Gargantuan krater ağzına sığsın); ESKI-HARITA: Şehir Meydanı 35×18, Han İçi 27×12 (yeni görsel, v1'den bağımsız)
      const raw = RAW_MAPS.find((m) => m.id === v.v1)!;
      const size = (raw as { size?: { cols: number; rows: number } }).size ?? { cols: 15, rows: 7 };
      expect({ sutun: v.izgara.sutun, satir: v.izgara.satir }, v.id).toEqual(inceBoyut(size, ayar.inceCarpan as [number, number]));
    }
  });

  // Sayılar veriye bağlı: köşe/maske/engel düzeltilince bilerek güncellenir.
  it.each([
    ['kale-taht-salonu', { toplam: 840, icerde: 400, engel: 52, yariEngel: 14, rampa: 22, yuksek: 38, cikis: 6 }],
    ['taverna', { toplam: 324, icerde: 259, engel: 63, yariEngel: 29, rampa: 7, yuksek: 3, cikis: 2 }],
    ['sehir-meydani', { toplam: 630, icerde: 630, engel: 287, yariEngel: 94, rampa: 0, yuksek: 0, cikis: 20 }],
    ['kale-onu', { toplam: 630, icerde: 630, engel: 40, yariEngel: 100, rampa: 0, yuksek: 0, cikis: 6 }],
    ['kale-onu-gece', { toplam: 630, icerde: 630, engel: 42, yariEngel: 88, rampa: 0, yuksek: 0, cikis: 6 }],
    ['kale-ic-avlu', { toplam: 630, icerde: 628, engel: 246, yariEngel: 51, rampa: 6, yuksek: 0, cikis: 4 }],
    ['kale-esas-kare', { toplam: 952, icerde: 745, engel: 318, yariEngel: 38, rampa: 9, yuksek: 21, cikis: 8 }],
    ['kale-esas-altigen', { toplam: 1560, icerde: 987, engel: 315, yariEngel: 30, rampa: 9, yuksek: 6, cikis: 5 }],
    ['kasaba-han', { toplam: 630, icerde: 630, engel: 279, yariEngel: 52, rampa: 0, yuksek: 0, cikis: 3 }],
    ['kasaba-demirci-tapinak', { toplam: 630, icerde: 625, engel: 224, yariEngel: 40, rampa: 4, yuksek: 27, cikis: 11 }],
    ['beyaz-sehir-saray-avlusu', { toplam: 630, icerde: 628, engel: 61, yariEngel: 138, rampa: 26, yuksek: 11, cikis: 3 }],
    ['orman', { toplam: 300, icerde: 300, engel: 81, yariEngel: 35, cikis: 3 }],
    ['orman-yolu', { toplam: 1456, icerde: 1456, engel: 460, yariEngel: 175, cikis: 6 }],
    ['orman-heykel-golu', { toplam: 1456, icerde: 1456, engel: 599, yariEngel: 60, cikis: 7 }],
    ['orman-heykel-magarasi', { toplam: 630, icerde: 219, engel: 25, yariEngel: 20, cikis: 3 }],
    ['orman-kemik-acikligi', { toplam: 630, icerde: 630, engel: 243, yariEngel: 77, cikis: 3 }],
    ['orman-oduncu-kampi', { toplam: 1456, icerde: 1456, engel: 481, yariEngel: 142, cikis: 8 }],
    ['orman-ork-kampi', { toplam: 630, icerde: 630, engel: 299, yariEngel: 38, cikis: 5 }],
    ['orman-aciklik', { toplam: 861, icerde: 861, engel: 195, yariEngel: 19, cikis: 12 }],
    ['dag-arena', { toplam: 1560, icerde: 416, engel: 16, yariEngel: 0, rampa: 0, yuksek: 0, cikis: 4 }],
    ['dag-karakol', { toplam: 630, icerde: 630, engel: 253, yariEngel: 51, yuksek: 10, cikis: 3 }],
    ['dag-kayalik', { toplam: 630, icerde: 630, engel: 102, yariEngel: 92, yuksek: 88, cikis: 4 }],
    ['dag-kopru', { toplam: 630, icerde: 630, engel: 232, yariEngel: 34, cikis: 6 }],
    ['dag-nobetci', { toplam: 630, icerde: 483, engel: 114, yariEngel: 39, cikis: 7 }],
    ['buzul-acik', { toplam: 630, icerde: 630, engel: 83, yariEngel: 105, cikis: 8 }],
    ['buzul-kamp', { toplam: 630, icerde: 630, engel: 369, yariEngel: 22, cikis: 4 }],
    ['buzul-kayalik', { toplam: 630, icerde: 630, engel: 299, yariEngel: 26, cikis: 4 }],
    ['buzul-tapinak', { toplam: 630, icerde: 630, engel: 231, yariEngel: 18, cikis: 4 }],
    ['batak-adalar', { toplam: 630, icerde: 630, engel: 30, yariEngel: 114, cikis: 9 }],
    ['batak-cukur', { toplam: 630, icerde: 630, engel: 111, yariEngel: 43, cikis: 8 }],
    ['batak-kale', { toplam: 630, icerde: 630, engel: 116, yariEngel: 187, cikis: 4 }],
    ['batak-kamp', { toplam: 630, icerde: 630, engel: 29, yariEngel: 125, cikis: 4 }],
    ['col', { toplam: 300, icerde: 300, engel: 18, yariEngel: 41, cikis: 6 }],
    ['col-ejder-mezari', { toplam: 665, icerde: 665, engel: 179, yariEngel: 24, cikis: 11 }],
    ['col-gemi-enkazi', { toplam: 630, icerde: 630, engel: 97, yariEngel: 49, yuksek: 13, cikis: 11 }],
    ['col-kanyon-nehri', { toplam: 630, icerde: 630, engel: 282, yariEngel: 28, cikis: 10 }],
    ['col-sutun-harabesi', { toplam: 630, icerde: 630, engel: 29, yariEngel: 78, cikis: 9 }],
    ['col-vaha', { toplam: 630, icerde: 630, engel: 202, yariEngel: 57, cikis: 9 }],
    ['yeralti-nehri', { toplam: 630, icerde: 273, engel: 6, yariEngel: 9, cikis: 10 }],
    ['derinlikler-isinlanma-salonu', { toplam: 630, icerde: 419, engel: 80, yariEngel: 38, cikis: 11 }],
    ['derinlikler-kripta-buz', { toplam: 198, icerde: 198, engel: 19, yariEngel: 0, cikis: 8 }],
    ['derinlikler-kripta-donen-zemin', { toplam: 700, icerde: 229, engel: 0, yariEngel: 34, cikis: 8 }],
    ['derinlikler-kripta-galeri-a', { toplam: 1560, icerde: 604, engel: 0, yariEngel: 20, cikis: 11 }],
    ['derinlikler-kripta-galeri-b', { toplam: 1560, icerde: 579, engel: 0, yariEngel: 46, cikis: 23 }],
    ['derinlikler-kripta-kaya-yuvarlama', { toplam: 700, icerde: 346, engel: 22, yariEngel: 30, cikis: 8 }],
    ['derinlikler-kripta-sahte-duvarlar', { toplam: 1560, icerde: 484, engel: 3, yariEngel: 38, cikis: 18 }],
    ['derinlikler-lav-salonu', { toplam: 630, icerde: 419, engel: 79, yariEngel: 38, cikis: 6 }],
    ['derinlikler-magara-karakol', { toplam: 1456, icerde: 1029, engel: 240, yariEngel: 67, cikis: 21 }],
    ['derinlikler-mantar-magarasi', { toplam: 1456, icerde: 791, engel: 163, yariEngel: 24, cikis: 3 }],
    ['derinlikler-buyuk-magara', { toplam: 861, icerde: 493, engel: 15, yariEngel: 8, cikis: 8 }],
    ['malek-kizil', { toplam: 630, icerde: 630, engel: 328, yariEngel: 61, rampa: 0, yuksek: 0, cikis: 9 }],
    ['malek-kara', { toplam: 630, icerde: 512, engel: 127, yariEngel: 26, rampa: 7, yuksek: 18, cikis: 3 }],
    ['malek-yesim', { toplam: 630, icerde: 388, engel: 53, yariEngel: 2, rampa: 11, yuksek: 98, cikis: 3 }],
    ['malek-altin', { toplam: 630, icerde: 303, engel: 91, yariEngel: 29, rampa: 0, yuksek: 0, cikis: 9 }],
    ['malek-ak', { toplam: 630, icerde: 324, engel: 40, yariEngel: 51, rampa: 0, yuksek: 0, cikis: 13 }],
    ['malek-teklif', { toplam: 630, icerde: 630, engel: 205, yariEngel: 67, rampa: 0, yuksek: 0, cikis: 6 }],
    ['malek-mor', { toplam: 630, icerde: 267, engel: 22, yariEngel: 26, rampa: 0, yuksek: 0, cikis: 4 }],
    ['malek-azurit', { toplam: 630, icerde: 415, engel: 51, yariEngel: 14, rampa: 0, yuksek: 0, cikis: 13 }],
    ['isinlanma-salonu', { toplam: 630, icerde: 380, engel: 166, yariEngel: 11, cikis: 8 }],
    ['kanyon-koprusu', { toplam: 630, icerde: 331, engel: 109, yariEngel: 34, cikis: 14 }],
    ['lav-tapinagi', { toplam: 630, icerde: 452, engel: 113, yariEngel: 57, yuksek: 39, cikis: 8 }],
    ['volkan', { toplam: 1922, icerde: 1922, engel: 1182, yariEngel: 104, yuksek: 267, cikis: 0 }],
    ['volkan-hazine', { toplam: 700, icerde: 443, engel: 187, yariEngel: 28, rampa: 0, yuksek: 65, cikis: 13 }],
    ['volkanik-demirhane', { toplam: 1456, icerde: 982, engel: 305, yariEngel: 113, yuksek: 51, cikis: 7 }],
    ['ada', { toplam: 700, icerde: 700, engel: 130, yariEngel: 3, yuksek: 13, cikis: 0 }],
    ['gemi', { toplam: 300, icerde: 300, engel: 19, yariEngel: 83, yuksek: 38, cikis: 4 }],
  ])('%s maske içi/dışı sayıları', (id, beklenen) => {
    const o = izgaraYukle(id, OPTS).ozet();
    expect(o).toMatchObject(beklenen);
    expect(o.icerde + o.disarida).toBe(o.toplam);
  });
});

describe('bütün ızgaralar', () => {
  it('çıkıştan ulaşılamayan altıgen yalnız bilinen yerlerde (iç avlunun hendeği ve dış suru)', () => {
    const izin: Record<string, number> = { 'kale-ic-avlu': 57, 'kale-onu-gece': 1, 'kale-taht-salonu': 1,
      'derinlikler-kripta-donen-zemin': 153, // bölmeler yalnız portallarla bağlı
      volkan: 740 }; // çıkışsız: yürünür her altıgen sayılır (LAV-GOLU-153; ana ada + 17 küçük ada, aralarında lav)
    for (const v of IZGARALAR) expect(izgaraModeli(v).kopukHexler().length, v.id).toBeLessThanOrEqual(izin[v.id] ?? 0);
  });

  it('hiçbir harita ortadan bölünmüş değil: her çıkıştan bütün çıkışlara yürünür', () => {
    const bolunmus: string[] = [];
    // Bilerek bölünmüş: Dönen Zemin (bölmeler portallarla bağlı).
    for (const v of IZGARALAR) if (v.id !== 'derinlikler-kripta-donen-zemin') for (const c of v.cikis ?? []) {
      const kopuk = new Set(izgaraModeli({ ...v, cikis: [c] }).kopukHexler().map((o) => `${o.col},${o.row}`));
      const yetismeyen = izgaraModeli(v).hepsi().filter((b) => b.cikis && b.cikis !== c.ad && !b.engel && kopuk.has(`${b.hex.col},${b.hex.row}`));
      if (yetismeyen.length) bolunmus.push(`${v.id} ${c.ad} → ${[...new Set(yetismeyen.map((b) => b.cikis))].join(', ')}`);
    }
    expect(bolunmus).toEqual([]);
  });

  it('zemin satırları ızgara boyutunda ve tanımlı harflerle; her nesnenin altıgeni var', () => {
    for (const v of IZGARALAR) {
      const m = izgaraModeli(v), z = m.zeminSatirlari();
      expect(z.length, v.id).toBe(v.izgara.satir);
      for (const s of z) { expect(s.length, v.id).toBe(v.izgara.sutun); for (const h of s) expect(h in TERRAIN, `${v.id} ${h}`).toBe(true); }
      for (const n of v.nesneler ?? []) expect(m.nesneHexleri(n.id).length, `${v.id} ${n.id}`).toBeGreaterThan(0);
    }
  });

  it('gece kale kapısı kademeleri 1–4 sıralı, kapı düzeneğinin nesneleri haritada', () => {
    for (const id of ['kale-esas-altigen', 'kale-esas-kare']) {
      const v = IZGARALAR.find((x) => x.id === id)!;
      const k = v.gorseller.filter((g) => g.varyant.startsWith('gece-kademe')).map((g) => g.kademe);
      expect(k, id).toEqual(id === 'kale-esas-altigen' ? [1, 2, 3, 4] : [2, 3, 4]);
      expect(new Set((v.nesneler ?? []).map((n) => n.tur)).has('gate_portcullis'), id).toBe(true);
    }
  });
});

describe('Dağ ızgaraları', () => {
  const al = (id: string) => IZGARALAR.find((x) => x.id === id)!;

  it('Uçurum Köprüsü: tek geçit köprü; uçurumun dibi -3, köprü 0', () => {
    const v = al('dag-kopru'), m = izgaraModeli(v);
    for (const b of m.hepsi()) expect(b.seviye, `${b.hex.col},${b.hex.row}`).toBe(b.harf === 'u' ? -3 : 0);
    for (const o of m.nesneHexleri('kopru')) expect(m.bilgi(o)!.harf).toBe('p');
    const yikik = izgaraModeli({ ...v, zemin: v.zemin!.map((z) => (z.ad === 'kopru' ? { ...z, harf: 'u' } : z)), cikis: v.cikis!.filter((c) => c.ad === 'bati') });
    expect(yikik.kopukHexler().length).toBeGreaterThan(100);
  });

  it('Geçit Karakolu: kapı kapanınca surun üstünden doğuya yürünmez', () => {
    const v = al('dag-karakol'), m = izgaraModeli(v);
    const kapi = v.nesneler!.find((n) => n.id === 'kapi')!;
    const kapali = izgaraModeli({ ...v, engeller: [...v.engeller!, { ad: 'kapali-kapi', poligon: kapi.poligon }, { ad: 'guney-patika', poligon: v.yariEngel!.find((y) => y.ad === 'kule-dibi-kayalik')!.poligon }] });
    const kopuk = new Set(kapali.kopukHexler().map((o) => `${o.col},${o.row}`));
    for (const b of m.hepsi()) if (b.yukseklik === 'sur-ustu' && !b.engel) expect(kopuk.has(`${b.hex.col},${b.hex.row}`), `${b.hex.col},${b.hex.row}`).toBe(true);
  });
});

describe('Buzul ızgaraları', () => {
  const al = (id: string) => IZGARALAR.find((x) => x.id === id)!;

  it('yarık ve uçurum geçilmez, dipleri eksi seviyede; gerisi düz', () => {
    for (const [id, dip] of [['buzul-acik', -2], ['buzul-kamp', -3], ['buzul-kayalik', -3], ['buzul-tapinak', -3]] as const) {
      for (const b of izgaraModeli(al(id)).hepsi()) {
        expect(b.seviye, `${id} ${b.hex.col},${b.hex.row}`).toBe(b.harf === 'u' ? dip : 0);
        if (b.harf === 'u') expect(b.engel).toBeTruthy();
      }
    }
  });

  it('Buz Tapınağı: donmuş şelale buz duvarının içinde, önünden ulaşılır', () => {
    const v = al('buzul-tapinak'), m = izgaraModeli(v), hexler = m.nesneHexleri('selale');
    expect(hexler.length).toBeGreaterThan(0);
    for (const o of hexler) expect(m.bilgi(o)!.engel, `${o.col},${o.row}`).toBeTruthy();
    const acik = izgaraModeli({ ...v, zemin: [{ ad: 'gecit', harf: '.', poligon: v.nesneler!.find((n) => n.id === 'selale')!.poligon }, ...v.zemin!], engeller: v.engeller!.filter((e) => e.ad !== 'buz-kayaligi') });
    expect(acik.kopukHexler()).toEqual([]);
  });
});

describe('Bataklık, Çöl, Derinlikler, Volkan ve Deniz ızgaraları', () => {
  const al = (id: string) => IZGARALAR.find((x) => x.id === id)!;

  it('lav ve uçurum geçilmez, derin su geçilir sayılır (yüzme kuralı motorda)', () => {
    for (const v of IZGARALAR) for (const b of izgaraModeli(v).hepsi()) {
      if (b.icerde && (b.harf === '~' || b.harf === 'u')) expect(b.engel, `${v.id} ${b.hex.col},${b.hex.row}`).toBeTruthy();
    }
    expect(izgaraModeli(al('ada')).hepsi().filter((b) => b.harf === 'w' && !b.engel).length).toBeGreaterThan(100);
  });

  it('Kanyon Köprüsü: tek geçit köprü', () => {
    const v = al('kanyon-koprusu');
    const yikik = izgaraModeli({ ...v, zemin: v.zemin!.map((z) => (z.ad === 'kopru' ? { ...z, harf: 'u' } : z)), cikis: v.cikis!.filter((c) => c.ad === 'bati') });
    expect(yikik.kopukHexler().length).toBeGreaterThan(30);
  });

  it('Lav Tapınağı, Hazine Odası ve Demirhane: yüksek yüzeye yalnız basamaktan çıkılır', () => {
    for (const [id, ad] of [['lav-tapinagi', /^merdiven-t/], ['volkan-hazine', /^(merdiven|moloz-inis)$/], ['volkanik-demirhane', /^merdiven$/]] as const) {
      const v = al(id);
      const kapali = izgaraModeli({ ...v, zemin: v.zemin!.map((z) => (ad.test(z.ad) ? { ...z, harf: 'u' } : z)), cikis: v.cikis!.filter((c) => c.ad !== 'kapi').slice(-1) });
      const kopuk = new Set(kapali.kopukHexler().map((o) => `${o.col},${o.row}`));
      const yuksek = kapali.hepsi().filter((b) => b.icerde && !b.engel && b.seviye > 0);
      expect(yuksek.length, id).toBeGreaterThan(5);
      expect(yuksek.filter((b) => !kopuk.has(`${b.hex.col},${b.hex.row}`)).map((b) => `${b.hex.col},${b.hex.row}`), id).toEqual([]);
    }
  });

  it('Lav Gölü (LAV-GOLU-153): ana ada ve küçük adalar lavla ayrık, krater ağzı Alev', () => {
    const m = izgaraModeli(al('volkan'));
    const yurunur = m.hepsi().filter((b) => b.icerde && !b.engel);
    expect(yurunur.length).toBeGreaterThan(700);
    expect(yurunur.length).toBeLessThan(800);
    expect(yurunur.filter((b) => b.harf === 'f' && b.seviye === 2).length).toBeGreaterThanOrEqual(20);
    expect(m.kopukHexler().length).toBeGreaterThan(0);
  });

  it('Harabe gecesinde portal açık ve kapalı iki hâl', () => {
    expect(al('col-sutun-harabesi').gorseller.map((g) => g.varyant)).toEqual(expect.arrayContaining(['gece', 'gece-kapali']));
  });
});

describe('Orman ızgaraları', () => {
  it('uçurum geçilmez, üstündeki köprü geçilir; köprüler kapanınca iki yaka ayrılır', () => {
    const v = IZGARALAR.find((x) => x.id === 'orman-oduncu-kampi')!;
    const m = izgaraModeli(v);
    for (const b of m.hepsi()) if (b.harf === 'u') expect(b.engel, `${b.hex.col},${b.hex.row}`).toBeTruthy();
    for (const k of ['kopru1', 'kopru2']) for (const o of m.nesneHexleri(k)) { const b = m.bilgi(o)!; expect([b.harf, b.engel], k).toEqual(['p', undefined]); }
    const yikik = v.zemin!.map((z) => (/^kopru-[12]$/.test(z.ad) ? { ...z, harf: 'u' } : z));
    const tekYaka = izgaraModeli({ ...v, zemin: yikik, cikis: v.cikis!.filter((c) => c.ad === 'guney-kiyi') });
    expect(tekYaka.kopukHexler().length).toBeGreaterThan(50);
  });

  it('gece görseli ızgarayı paylaşır: farklı boyut yalnız hiza ile', () => {
    for (const v of IZGARALAR.filter((x) => x.bolge !== 'yerlesim' && x.id !== 'deniz-acik')) {
      const g = v.gorseller[0]!;
      for (const x of v.gorseller.slice(1)) {
        if (!x.hiza) { expect(x.boyut, v.id).toEqual(g.boyut); continue; }
        // Hizalanan görselin kenarı ilk görselin kenarından en çok 1 ince altıgen (≈ %3) açıkta kalır.
        for (const i of [0, 1] as const) expect(Math.abs((x.boyut[i] - x.hiza.kayma[i]) / x.hiza.olcek[i] - g.boyut[i]) / g.boyut[i], `${v.id} ${i}`).toBeLessThan(0.03);
      }
    }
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
    expect(hata(temel({ izgara: { ...temel().izgara, seviyeKayma: [0, -30] }, yukseklik: [{ ...yb[0]!, seviye: 0 }] }))).toMatch(/0 dışında/);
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
  it('hiza: boyut farkına izin verir, ilk görselde ve sınır dışında reddedilir', () => {
    const g = temel().gorseller[0]!, gece = { ...g, varyant: 'gece', boyut: [g.boyut[0], g.boyut[1] + 31] as [number, number] };
    const h = { olcek: [1.007, 1.004] as [number, number], kayma: [1, -2] as [number, number] };
    expect(hata(temel({ gorseller: [g, { ...gece, hiza: h }] }))).toBe('');
    expect(hata(temel({ gorseller: [{ ...g, hiza: h }] }))).toMatch(/ilk görselde hiza/);
    expect(hata(temel({ gorseller: [g, { ...gece, hiza: { ...h, olcek: [1.5, 1] } }] }))).toMatch(/hiza\.olcek/);
  });
  it('yerler: poligon ya da noktalar, ikisi birden değil', () => {
    expect(hata(temel({ yerler: [{ yol: 'rules.#night.lights', noktalar: [[5, 5]] }] }))).toBe('');
    expect(hata(temel({ yerler: [{ yol: 'rules.#night.lights' }] }))).toMatch(/yalnız biri/);
  });
  it('yinelenen engel adı ve boş poligon', () => {
    const p = [[0, 0], [10, 0], [10, 10]] as [number, number][];
    expect(hata(temel({ engeller: [{ ad: 'x', poligon: p }, { ad: 'x', poligon: p }] }))).toMatch(/yinelenmiş/);
    expect(hata(temel({ engeller: [{ ad: 'x', poligon: [[0, 0], [1, 1]] }] }))).toMatch(/en az 3/);
  });
  it('olmayan kimlik yüklenmez', () => expect(() => izgaraYukle('yok', OPTS)).toThrow(/yok/));
});
