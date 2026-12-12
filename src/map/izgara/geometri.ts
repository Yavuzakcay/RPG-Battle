/**
 * Görev V2-HARITA A (Aşama 1): v2 ızgara geometrisi. Saf: React, DOM, dosya yok.
 *
 * İki düzlem var:
 * - **Izgara düzlemi**: düz üstlü (flat-top), odd-q altıgenler; altıgen çevre yarıçapı 1. Altıgen (c, r) merkezi
 *   (1 + 1,5c, √3/2 + √3r + (c tek ise √3/2)). Bütün ızgarayı çevreleyen dikdörtgen [0, G] × [0, Y]:
 *   G = 1,5·sütun + 0,5, Y = √3·(satır + 0,5) (tek sütun yoksa yarım satır boş kalır; sütun ≥ 2'de dolu).
 * - **Ekran (görsel) düzlemi**: kaynak görselin pikselleri (x sağa, y aşağı).
 *
 * Bağ: dört köşe homografisi. Izgara dikdörtgeninin köşeleri sırasıyla sol üst, sağ üst, sağ alt, sol alt (TL, TR,
 * BR, BL) görseldeki dört noktaya gider; aradaki her nokta perspektifle (3×3 matris) eşlenir.
 */
import { axialToOffset, type Axial, type Offset } from '../../rules/hex';

export type Nokta = readonly [number, number];
/** Dört köşe: sol üst, sağ üst, sağ alt, sol alt. */
export type Dortgen = readonly [Nokta, Nokta, Nokta, Nokta];
export type Poligon = readonly Nokta[];
/** 3×3 matris, satır satır (h[8] normalde 1). */
export type Homografi = readonly [number, number, number, number, number, number, number, number, number];

const SQ3 = Math.sqrt(3);

/** Izgara düzleminin çevreleyen dikdörtgeni. */
export function duzlemBoyutu(sutun: number, satir: number): { g: number; y: number } {
  return { g: 1.5 * sutun + 0.5, y: SQ3 * (satir + 0.5) };
}

/** Altıgenin ızgara düzlemindeki merkezi. */
export function hexMerkezi(o: Offset): Nokta {
  return [1 + 1.5 * o.col, SQ3 / 2 + SQ3 * o.row + (o.col & 1 ? SQ3 / 2 : 0)];
}

/** Altıgenin 6 köşesi (ızgara düzlemi; 0° sağdan saat yönünde, y aşağı). */
export function hexKoseleri(o: Offset): Nokta[] {
  const [cx, cy] = hexMerkezi(o);
  return Array.from({ length: 6 }, (_, i): Nokta => [cx + Math.cos((Math.PI / 3) * i), cy + Math.sin((Math.PI / 3) * i)]);
}

/** Düzlemdeki noktanın içinde kaldığı altıgen (ızgara sınırı denetlenmez). */
export function duzlemdenHex(p: Nokta): Offset {
  const x = p[0] - 1;
  const y = p[1] - SQ3 / 2;
  const q = (2 / 3) * x;
  const r = (-1 / 3) * x + (SQ3 / 3) * y;
  return axialToOffset(kupYuvarla(q, r));
}

function kupYuvarla(q: number, r: number): Axial {
  const s = -q - r;
  let rq = Math.round(q);
  let rr = Math.round(r);
  const rs = Math.round(s);
  const dq = Math.abs(rq - q);
  const dr = Math.abs(rr - r);
  const ds = Math.abs(rs - s);
  if (dq > dr && dq > ds) rq = -rr - rs;
  else if (dr > ds) rr = -rq - rs;
  return { q: rq + 0, r: rr + 0 };
}

/**
 * Birim kareyi (0,0)→p0, (1,0)→p1, (1,1)→p2, (0,1)→p3 dörtgenine götüren homografi (Heckbert'in kare → dörtgen
 * çözümü). Dörtgen bozuksa (üç nokta doğrusal) hata.
 */
export function kareDortgen(d: Dortgen): Homografi {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = d;
  const sx = x0 - x1 + x2 - x3;
  const sy = y0 - y1 + y2 - y3;
  if (Math.abs(sx) < 1e-12 && Math.abs(sy) < 1e-12) {
    // Paralelkenar: afin.
    return [x1 - x0, x3 - x0, x0, y1 - y0, y3 - y0, y0, 0, 0, 1];
  }
  const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2;
  const den = dx1 * dy2 - dx2 * dy1;
  if (Math.abs(den) < 1e-12) throw new Error('Dörtgen bozuk (doğrusal köşeler)');
  const g = (sx * dy2 - dx2 * sy) / den;
  const h = (dx1 * sy - sx * dy1) / den;
  return [x1 - x0 + g * x1, x3 - x0 + h * x3, x0, y1 - y0 + g * y1, y3 - y0 + h * y3, y0, g, h, 1];
}

export function uygula(H: Homografi, p: Nokta): Nokta {
  const w = H[6] * p[0] + H[7] * p[1] + H[8];
  return [(H[0] * p[0] + H[1] * p[1] + H[2]) / w, (H[3] * p[0] + H[4] * p[1] + H[5]) / w];
}

/** Ters matris (ek matris / determinant). */
export function ters(H: Homografi): Homografi {
  const [a, b, c, d, e, f, g, h, i] = H;
  const A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g;
  const det = a * A + b * B + c * C;
  if (Math.abs(det) < 1e-15) throw new Error('Homografi tersinmez');
  const k = 1 / det;
  return [A * k, -(b * i - c * h) * k, (b * f - c * e) * k, B * k, (a * i - c * g) * k, -(a * f - c * d) * k, C * k, -(a * h - b * g) * k, (a * e - b * d) * k];
}

/** Iki homografinin bileşkesi: önce `B`, sonra `A`. */
export function bilesik(A: Homografi, B: Homografi): Homografi {
  const a = (i: number): number => A[i] as number;
  const b = (i: number): number => B[i] as number;
  const m = (r: number, c: number): number => a(r * 3) * b(c) + a(r * 3 + 1) * b(3 + c) + a(r * 3 + 2) * b(6 + c);
  return [m(0, 0), m(0, 1), m(0, 2), m(1, 0), m(1, 1), m(1, 2), m(2, 0), m(2, 1), m(2, 2)];
}

/** Düzlemdeki [x0, x1] × [y0, y1] dikdörtgenini dörtgene götüren homografi. */
export function dikdortgenDortgen(x0: number, y0: number, x1: number, y1: number, d: Dortgen): Homografi {
  const olcek: Homografi = [1 / (x1 - x0), 0, -x0 / (x1 - x0), 0, 1 / (y1 - y0), -y0 / (y1 - y0), 0, 0, 1];
  return bilesik(kareDortgen(d), olcek);
}

/** Çift-tek kuralıyla nokta poligonun içinde mi (sınır belirsiz). */
export function poligonIcinde(p: Nokta, pol: Poligon): boolean {
  let ic = false;
  for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) {
    const [xi, yi] = pol[i] as Nokta;
    const [xj, yj] = pol[j] as Nokta;
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) ic = !ic;
  }
  return ic;
}

/**
 * `pol` poligonunun dışbükey `disbukey` içinde kalan parçasının alanı, `disbukey` alanına oranı (0–1). Sutherland–Hodgman:
 * kesen taraf dışbükey olmalı (altıgenin ekrandaki hâli her homografide dışbükeydir); `pol` içbükey olabilir.
 */
export function kaplamaOrani(disbukey: Poligon, pol: Poligon): number {
  const tam = isaretliAlan(disbukey);
  if (Math.abs(tam) < 1e-9) return 0;
  const yon = Math.sign(tam);
  let kalan: Nokta[] = [...pol];
  for (let i = 0; i < disbukey.length && kalan.length; i++) {
    const a = disbukey[i] as Nokta, b = disbukey[(i + 1) % disbukey.length] as Nokta;
    const yan = (p: Nokta): number => yon * ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]));
    const cikti: Nokta[] = [];
    for (let j = 0; j < kalan.length; j++) {
      const p = kalan[j] as Nokta, q = kalan[(j + 1) % kalan.length] as Nokta;
      const sp = yan(p), sq = yan(q);
      if (sp >= 0) cikti.push(p);
      if (sp >= 0 !== sq >= 0) { const t = sp / (sp - sq); cikti.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
    }
    kalan = cikti;
  }
  return kalan.length < 3 ? 0 : Math.abs(isaretliAlan(kalan) / tam);
}

/** İşaretli alan (y aşağı ekranda pozitif = saat yönü). */
export function isaretliAlan(pol: Poligon): number {
  let s = 0;
  for (let i = 0; i < pol.length; i++) {
    const [x1, y1] = pol[i] as Nokta;
    const [x2, y2] = pol[(i + 1) % pol.length] as Nokta;
    s += x1 * y2 - x2 * y1;
  }
  return s / 2;
}

/** Dört köşe sırası doğru mu: dışbükey, saat yönünde (ekranda), sol üst gerçekten solda/üstte. Sorun metni ya da null. */
export function dortgenSorunu(d: Dortgen): string | null {
  for (const p of d) if (!Array.isArray(p) || p.length !== 2 || !p.every(Number.isFinite)) return 'köşe [x, y] sayı çifti olmalı';
  let yon = 0;
  for (let i = 0; i < 4; i++) {
    const a = d[i] as Nokta, b = d[(i + 1) % 4] as Nokta, c = d[(i + 2) % 4] as Nokta;
    const cr = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
    if (Math.abs(cr) < 1e-9) return 'üç köşe doğrusal';
    const s = Math.sign(cr);
    if (yon === 0) yon = s;
    else if (s !== yon) return 'dörtgen dışbükey değil (köşeler kesişiyor ya da içe dönük)';
  }
  if (yon < 0) return 'köşe sırası saat yönünün tersi (sıra: sol üst, sağ üst, sağ alt, sol alt)';
  const [tl, tr, br, bl] = d;
  if (!(tl[0] < tr[0] && bl[0] < br[0] && tl[1] < bl[1] && tr[1] < br[1])) return 'köşe sırası yanlış (sıra: sol üst, sağ üst, sağ alt, sol alt)';
  return null;
}
