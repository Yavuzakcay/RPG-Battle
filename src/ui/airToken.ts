/**
 * GARGANTUAN-UCUS (yalnız görünüm; kural sürümü ve kayıt aynı): havadaki jetonun çizim ölçüleri. Saf hesap; değerler
 * `data/token-sizes.json` `havada`. Yükselme jeton boyuyla ve irtifayla ölçeklenir (eski 25 px'lik üst sınır yok), gölge asıl
 * yerde gövde izine göre, havadakinin altında kalan yaratık üstte küçük halkalı jetonla gösterilir.
 */
import sizes from '../../data/token-sizes.json';

type Havada = {
  taban: number; ftBolen: number; ustFt: number; ustSonrasiBolen: number; enAzR: number; suzulme: number; kayX: number;
  golge: { en: number; basiklik: number; opaklik: number; opaklikFt: number; enAzOpaklik: number; bulanik: number };
  ortme: { isaretR: number; kutuEn: number; kutuBoy: number };
  rozet: { yazi: number };
};
export const HAVADA = (sizes as unknown as { havada: Havada }).havada;

/**
 * Havadaki jetonun yukarı kayması (dünya birimi). `radius` jetonun çizilen yarıçapı (TOKEN_R × ölçek), `tokenR` Medium jeton
 * yarıçapı (küçük jeton en az `enAzR` katı kadar yükselir). İrtifa 0 ve süzülüyorsa kısa bir kalkış; yerdeyse 0.
 */
export function airLiftOf(altFt: number, hovering: boolean, radius: number, tokenR: number, /** Jetonun tepesinin harita üst kenarına kadar yükselebileceği en çok kayma (yoksa sınırsız). */ room = Infinity): number {
  const base = Math.max(radius, tokenR * HAVADA.enAzR);
  const lift = altFt > 0
    ? base * (HAVADA.taban + Math.min(altFt, HAVADA.ustFt) / HAVADA.ftBolen + Math.max(0, altFt - HAVADA.ustFt) / HAVADA.ustSonrasiBolen)
    : hovering ? base * HAVADA.suzulme : 0;
  // Harita üst kenarında jeton ve irtifa rozeti haritanın dışına taşmaz (yine de en az kısa bir kalkış kalır).
  return Math.max(Math.min(lift, room), Math.min(lift, base * HAVADA.suzulme));
}

/** Gölge kutusu: gövde izi altıgen merkezlerinden (asıl yer), `hexW` altıgen genişliği. Merkez gövdenin ortası, boy basık. */
export function airShadowBox(centers: ReadonlyArray<{ x: number; y: number }>, hexW: number): { cx: number; cy: number; w: number; h: number } {
  const xs = centers.map((p) => p.x), ys = centers.map((p) => p.y);
  const cx = xs.reduce((a, b) => a + b, 0) / xs.length, cy = ys.reduce((a, b) => a + b, 0) / ys.length;
  const w = (Math.max(...xs) - Math.min(...xs) + hexW) * HAVADA.golge.en;
  return { cx, cy, w, h: w * HAVADA.golge.basiklik };
}

/** Gölgenin opaklığı irtifayla azalır (yükseldikçe daha soluk). */
export function airShadowOpacity(altFt: number): number {
  const g = HAVADA.golge;
  return Math.max(g.enAzOpaklik, g.opaklik - Math.max(0, altFt) * g.opaklikFt);
}

/** Yerdeki jeton (merkez `q`) havadaki jetonun çizilen resminin (merkez `p`, yarıçap `radius`) altında mı kalıyor. */
export function coveredBy(p: { x: number; y: number }, radius: number, q: { x: number; y: number }): boolean {
  return Math.abs(q.x - p.x) < radius * HAVADA.ortme.kutuEn && Math.abs(q.y - p.y) < radius * HAVADA.ortme.kutuBoy;
}
