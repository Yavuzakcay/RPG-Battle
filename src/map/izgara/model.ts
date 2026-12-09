/**
 * Görev V2-HARITA A (Aşama 1): v2 ızgara modeli. Izgara verisinden (`harita/<bolge>/izgara/<kimlik>.json`) altıgen ↔
 * ekran dönüşümü, ters vuruş testi (ekran noktası → altıgen) ve altıgen sınıflandırması (maske içi/dışı, engel, yarı
 * engel, rampa, yükseklik, çıkış). Saf; savaş motoru bu modülü kullanmaz (Aşama 2+).
 *
 * Kurallar:
 * - Bütün poligonlar ve köşeler kaynak görselin pikselindedir (gündüz/gece aynı kamerayla, aynı boyutta).
 * - Zemin altıgeni dört köşe homografisiyle ekrana gider.
 * - Yükseltilmiş altıgen (yükseklik bölgesi): ekran konumu = zemin izdüşümü + seviye × `seviyeKayma` (izometrik/eğik
 *   kamerada düz bir yüzeyin yukarı kayması). Bölge poligonu yüzeyin görseldeki üst yüzüne çizilir; altıgen, kendi
 *   seviyesindeki konumu o poligonun içindeyse o seviyededir (yüksekten alçağa denenir).
 * - Rampa: ızgaranın bir dikdörtgen parçası (`alan`); `kose` verilirse bu parça zemin homografisi yerine kendi dört
 *   köşesine eşlenir (duvar boyunca yükselen merdivenin altıgenleri perspektifle uzar). Seviye `alt` → `ust` arası
 *   `eksen` boyunca doğrusal.
 * - Maske: zemin izdüşümü maskenin içindeyse altıgen oyun alanındadır (maske yoksa hepsi). Rampa altıgeni her zaman
 *   içeridedir. Engel/yarı engel/çıkış altıgenin ekrandaki merkeziyle (seviye ve rampa dahil) denenir.
 * - Sınıflandırma şimdilik yalnız altıgen merkezine bakar (%20 zemin / %10 sütun eşiği Aşama 1B ve sonrası).
 */
import type { Offset } from '../../rules/hex';
import {
  dikdortgenDortgen, duzlemBoyutu, duzlemdenHex, hexKoseleri, hexMerkezi, poligonIcinde, ters, uygula,
  type Dortgen, type Homografi, type Nokta, type Poligon,
} from './geometri';

export interface IzgaraTanimi {
  sutun: number;
  satir: number;
  /** Izgara dikdörtgeninin görseldeki dört köşesi: sol üst, sağ üst, sağ alt, sol alt (piksel). */
  kose: Dortgen;
  /** Izgaranın durduğu düzlem: `zemin` (yer) ya da `tavan` (ör. su yüzeyine alttan bakış). Bilgi; geometri aynı. */
  duzlem: 'zemin' | 'tavan';
  /** Kameranın yere göre yükselişi (derece, gözle; bilgi). */
  aci?: number;
  /** Bir seviye yükseltinin ekrandaki kayması (piksel; genelde [0, −N]). Yükseklik bölgesi varsa gerekir. */
  seviyeKayma?: Nokta;
}
export interface AdliPoligon { ad: string; poligon: Poligon }
export interface CikisBolgesi extends AdliPoligon { /** Hedef harita kimliği ya da null (hub/dışarı). */ hedef?: string | null }
export interface Rampa {
  ad: string;
  /** 1 tabanlı, iki uç dahil: [sütun1, satır1, sütun2, satır2]. */
  alan: readonly [number, number, number, number];
  /** Bu parçanın görseldeki dört köşesi (verilmezse zemin homografisi). */
  kose?: Dortgen;
  alt: number;
  ust: number;
  /** Seviyenin değiştiği eksen; `ters` değilse küçük sütun/satırda `alt`. */
  eksen: 'satir' | 'sutun';
  ters?: boolean;
}
export interface YukseklikBolgesi { ad: string; seviye: number; poligon: Poligon }
export interface IzgaraGorseli { varyant: string; /** `assets-ham/harita-v2/` altına göreli. */ dosya: string; boyut: readonly [number, number] }

export interface IzgaraVeri {
  id: string;
  ad: string;
  en?: string;
  bolge: string;
  /** v1 karşılığı (`harita/<bolge>/<ad>.json` kimliği) ya da null (yeni harita). */
  v1: string | null;
  durum: 'taslak' | 'onayli';
  gorseller: readonly IzgaraGorseli[];
  izgara: IzgaraTanimi;
  maske?: readonly Poligon[];
  engeller?: readonly AdliPoligon[];
  yariEngel?: readonly AdliPoligon[];
  rampa?: readonly Rampa[];
  yukseklik?: readonly YukseklikBolgesi[];
  cikis?: readonly CikisBolgesi[];
  not?: string;
}

export interface HexBilgi {
  hex: Offset;
  /** Oyun alanında mı (maske içi). */
  icerde: boolean;
  /** Seviye (rampada kesirli olabilir). */
  seviye: number;
  engel?: string;
  yariEngel?: string;
  rampa?: string;
  yukseklik?: string;
  cikis?: string;
  /** Ekrandaki merkez (piksel). */
  ekran: Nokta;
}

export interface IzgaraOzeti {
  toplam: number;
  icerde: number;
  disarida: number;
  engel: number;
  yariEngel: number;
  rampa: number;
  yuksek: number;
  cikis: number;
  /** İçeride, engelsiz (yarı engel dahil) altıgen. */
  yurunur: number;
}

interface RampaModeli { r: Rampa; H?: Homografi; Hi?: Homografi; kutu?: [number, number, number, number] }

export interface IzgaraModeli {
  veri: IzgaraVeri;
  /** Altıgenin ekran merkezi (piksel). */
  hexEkran(o: Offset): Nokta;
  /** Altıgenin ekrandaki 6 köşesi. */
  hexKoseEkran(o: Offset): Nokta[];
  /** Ekran noktasının altıgeni (önde çizilen kazanır: rampa, yüksekten alçağa seviye, zemin); oyun alanı dışıysa null. */
  ekrandanHex(p: Nokta): Offset | null;
  bilgi(o: Offset): HexBilgi | undefined;
  hepsi(): readonly HexBilgi[];
  ozet(): IzgaraOzeti;
}

const anahtar = (o: Offset): string => `${o.col},${o.row}`;

function rampaIcinde(r: Rampa, o: Offset): boolean {
  const [c1, r1, c2, r2] = r.alan;
  return o.col + 1 >= c1 && o.col + 1 <= c2 && o.row + 1 >= r1 && o.row + 1 <= r2;
}

function rampaSeviyesi(r: Rampa, o: Offset): number {
  const [c1, r1, c2, r2] = r.alan;
  const n = r.eksen === 'satir' ? r2 - r1 : c2 - c1;
  if (n === 0) return r.ust;
  let t = r.eksen === 'satir' ? (o.row + 1 - r1) / n : (o.col + 1 - c1) / n;
  if (r.ters) t = 1 - t;
  return r.alt + (r.ust - r.alt) * t;
}

/** Rampa parçasının ızgara düzlemindeki çevreleyen dikdörtgeni (hücre köşelerinden). */
function rampaKutusu(r: Rampa): [number, number, number, number] {
  const [c1, r1, c2, r2] = r.alan;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let c = c1 - 1; c <= c2 - 1; c++) for (let w = r1 - 1; w <= r2 - 1; w++) {
    for (const [x, y] of hexKoseleri({ col: c, row: w })) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  }
  return [x0, y0, x1, y1];
}

/** Izgara modelini kurar (veri doğrulanmış varsayılır; bkz. `izgaraHatalari`). */
export function izgaraModeli(veri: IzgaraVeri): IzgaraModeli {
  const { sutun, satir, kose } = veri.izgara;
  const { g, y } = duzlemBoyutu(sutun, satir);
  const H = dikdortgenDortgen(0, 0, g, y, kose);
  const Hi = ters(H);
  const kayma: Nokta = veri.izgara.seviyeKayma ?? [0, 0];
  const rampalar: RampaModeli[] = (veri.rampa ?? []).map((r) => {
    if (!r.kose) return { r };
    const kutu = rampaKutusu(r);
    const RH = dikdortgenDortgen(kutu[0], kutu[1], kutu[2], kutu[3], r.kose);
    return { r, H: RH, Hi: ters(RH), kutu };
  });
  const yukseklikler = [...(veri.yukseklik ?? [])].sort((a, b) => b.seviye - a.seviye);
  const seviyeler = [...new Set(yukseklikler.map((b) => b.seviye))];

  const rampaOf = (o: Offset): RampaModeli | undefined => rampalar.find((m) => rampaIcinde(m.r, o));
  const kaydir = (p: Nokta, s: number): Nokta => [p[0] + kayma[0] * s, p[1] + kayma[1] * s];

  // 1) Seviye ve rampa (ekran konumu bunlara bağlı).
  const seviyeOf = new Map<string, { seviye: number; rampa?: RampaModeli; bolge?: string }>();
  for (let c = 0; c < sutun; c++) for (let w = 0; w < satir; w++) {
    const o = { col: c, row: w };
    const rm = rampaOf(o);
    if (rm) { seviyeOf.set(anahtar(o), { seviye: rampaSeviyesi(rm.r, o), rampa: rm }); continue; }
    const zemin = uygula(H, hexMerkezi(o));
    const b = yukseklikler.find((yb) => poligonIcinde(kaydir(zemin, yb.seviye), yb.poligon));
    seviyeOf.set(anahtar(o), b ? { seviye: b.seviye, bolge: b.ad } : { seviye: 0 });
  }

  const noktaEkran = (o: Offset, p: Nokta): Nokta => {
    const s = seviyeOf.get(anahtar(o));
    if (s?.rampa?.H) return uygula(s.rampa.H, p);
    return kaydir(uygula(H, p), s?.seviye ?? 0);
  };
  const hexEkran = (o: Offset): Nokta => noktaEkran(o, hexMerkezi(o));
  const hexKoseEkran = (o: Offset): Nokta[] => hexKoseleri(o).map((p) => noktaEkran(o, p));

  // 2) Sınıflandırma.
  const bul = (liste: readonly AdliPoligon[] | undefined, p: Nokta): string | undefined => liste?.find((a) => poligonIcinde(p, a.poligon))?.ad;
  const bilgiler: HexBilgi[] = [];
  const bilgiMap = new Map<string, HexBilgi>();
  for (let w = 0; w < satir; w++) for (let c = 0; c < sutun; c++) {
    const o = { col: c, row: w };
    const s = seviyeOf.get(anahtar(o)) as { seviye: number; rampa?: RampaModeli; bolge?: string };
    const ekran = hexEkran(o);
    const zemin = uygula(H, hexMerkezi(o));
    const icerde = s.rampa ? true : !veri.maske?.length || veri.maske.some((m) => poligonIcinde(zemin, m));
    const b: HexBilgi = { hex: o, icerde, seviye: s.seviye, ekran };
    if (s.rampa) b.rampa = s.rampa.r.ad;
    if (s.bolge) b.yukseklik = s.bolge;
    if (icerde) {
      const e = bul(veri.engeller, ekran); if (e) b.engel = e;
      const ye = e ? undefined : bul(veri.yariEngel, ekran); if (ye) b.yariEngel = ye;
      const ck = bul(veri.cikis, ekran); if (ck) b.cikis = ck;
    }
    bilgiler.push(b);
    bilgiMap.set(anahtar(o), b);
  }

  const icindeMi = (o: Offset): boolean => o.col >= 0 && o.row >= 0 && o.col < sutun && o.row < satir;
  const ekrandanHex = (p: Nokta): Offset | null => {
    for (const m of rampalar) {
      if (!m.Hi || !m.r.kose || !poligonIcinde(p, m.r.kose)) continue;
      const o = duzlemdenHex(uygula(m.Hi, p));
      if (icindeMi(o) && rampaIcinde(m.r, o)) return o;
    }
    for (const sv of seviyeler) {
      const o = duzlemdenHex(uygula(Hi, kaydir(p, -sv)));
      const s = icindeMi(o) ? seviyeOf.get(anahtar(o)) : undefined;
      if (s && !s.rampa && s.seviye === sv) return o;
    }
    const o = duzlemdenHex(uygula(Hi, p));
    if (!icindeMi(o)) return null;
    const s = seviyeOf.get(anahtar(o));
    if (s?.rampa?.H) return null; // zemindeki yeri duvar/merdiven altı: altıgen başka yerde çizilir
    return bilgiMap.get(anahtar(o))?.icerde ? o : null;
  };

  const ozet = (): IzgaraOzeti => {
    const ic = bilgiler.filter((b) => b.icerde);
    return {
      toplam: bilgiler.length,
      icerde: ic.length,
      disarida: bilgiler.length - ic.length,
      engel: ic.filter((b) => b.engel).length,
      yariEngel: ic.filter((b) => b.yariEngel).length,
      rampa: ic.filter((b) => b.rampa).length,
      yuksek: ic.filter((b) => !b.rampa && b.seviye > 0).length,
      cikis: ic.filter((b) => b.cikis).length,
      yurunur: ic.filter((b) => !b.engel).length,
    };
  };

  return { veri, hexEkran, hexKoseEkran, ekrandanHex, bilgi: (o) => bilgiMap.get(anahtar(o)), hepsi: () => bilgiler, ozet };
}

/** Görev V2-HARITA A kuralı: ince ızgara boyutu = v1 boyutu × pay / payda (yuvarlak). 15×7 → 25×12, 21×11 → 35×18, 31×17 → 52×28. */
export function inceBoyut(v1: { cols: number; rows: number }, carpan: readonly [number, number]): { sutun: number; satir: number } {
  return { sutun: Math.round((v1.cols * carpan[0]) / carpan[1]), satir: Math.round((v1.rows * carpan[0]) / carpan[1]) };
}

