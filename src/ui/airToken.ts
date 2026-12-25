/**
 * GARGANTUAN-UCUS (yalnız görünüm; kural sürümü ve kayıt aynı): havadaki jetonun çizim ölçüleri. Saf hesap; değerler
 * `data/token-sizes.json` `havada`. Yükselme jeton boyuyla ve irtifayla ölçeklenir (eski 25 px'lik üst sınır yok), gölge asıl
 * yerde gövde izine göre, havadakinin altında kalan yaratık üstte küçük halkalı jetonla gösterilir.
 */
import sizes from '../../data/token-sizes.json';
import type { BossFigure } from './figureRect';

type Havada = {
  taban: number; ftBolen: number; ustFt: number; ustSonrasiBolen: number; enAzR: number; suzulme: number; kayX: number;
  golge: { en: number; basiklik: number; opaklik: number; opaklikFt: number; enAzOpaklik: number; bulanik: number };
  ortme: { isaretR: number; kutuEn: number; kutuBoy: number };
  rozet: { yazi: number };
  alcak: {
    enCokFt: number; bosluk: number; kareEn: number; golge: { en: number; basiklik: number; koyu: number };
    salinim: { sureMs: number; boy: number; golgeBoy: number; golgeSolma: number };
  };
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

/** Alçakta süzülen jetonun çizimi (dünya birimi; jeton merkezine göre). */
export interface AlcakYer {
  /** Figürün yukarı kayması. */
  kalkis: number;
  /** Gölgenin (ve sıra/hedef halkasının) jeton merkezinden aşağı uzaklığı: yerde dururken ayak çizgisi. */
  zemin: number;
  rx: number; ry: number;
  /** Salınım boyu. */
  sal: number;
}
const KARE = (sizes as unknown as { bossFigur: { ust: number; alt: number } }).bossFigur;
/**
 * SUZULME-GORUNUM: alçakta süzülen jeton. `fig` görselin figür kutusu (kare jetonda null), `radius` çizilen yarıçap, `room` figürün
 * tepesiyle haritanın üst kenarı arasındaki yer: yetmezse figür o kadar kalkar, kalan boşluk gölgenin aşağı inmesiyle korunur.
 */
export function alcakYer(fig: BossFigure | null, radius: number, altFt: number, room = Infinity): AlcakYer {
  const A = HAVADA.alcak, w = 2 * radius;
  const ust = fig?.ust ?? KARE.ust, alt = fig?.alt ?? KARE.alt;
  // Boss figürü kutuya en-boy oranıyla, ayak çizgisine yaslı sığar (`TokenFigure`); sığdırılmış figürün eni kendi kaydında.
  const en = fig?.sigdir?.en ?? (fig ? Math.min(1, (alt - ust) * fig.oran) : A.kareEn);
  const boy = w * (fig && !fig.sigdir ? en / fig.oran : alt - ust);
  const rx = (w * en * A.golge.en) / 2, ry = rx * A.golge.basiklik;
  const fazla = Math.max(0, Math.min(altFt, HAVADA.ustFt) - A.enCokFt) / HAVADA.ftBolen + Math.max(0, altFt - HAVADA.ustFt) / HAVADA.ustSonrasiBolen;
  const tam = boy * A.bosluk + ry + radius * fazla;
  // En az 1: `kalkis > 0` "havada çiziliyor" demek.
  const kalkis = Math.max(1, Math.min(tam, room + w * ust));
  return { kalkis, zemin: w * (alt - 0.5) + (tam - kalkis), rx, ry, sal: boy * A.salinim.boy };
}
/** Salınımın başlangıç anı (ms, 0…süre): yaratık kimliğinden, her jetonda farklı ve her çizimde aynı. */
export function salinimFazi(id: string): number {
  let h = 7;
  for (const k of id) h = (h * 31 + (k.codePointAt(0) ?? 0)) >>> 0;
  return Math.round(((Math.imul(h, 2654435761) >>> 0) / 2 ** 32) * HAVADA.alcak.salinim.sureMs);
}
/**
 * Figür ile gölgesi ayrı katmanlarda aynı adımda sallanır: tarayıcı animasyonu sayfa saatine bağlanır (jetonun çizim sırası
 * değişince öğe taşınır ve animasyonu baştan başlar; gölgeninki başlamaz).
 */
export function salinimHizala(e: { target: EventTarget | null; currentTarget: Element }): void {
  if (e.target !== e.currentTarget) return;
  for (const a of e.currentTarget.getAnimations?.() ?? []) a.startTime = 0;
}

type Box = { x: number; y: number; w: number; h: number };
/**
 * GARGANTUAN-UCUS: irtifa rozetinin yeri (dünya birimi; `x` rozetin ortası, `y` alt kenarı). Önce jetonun tepesinde (`top`);
 * görünen pencerenin (`view`: kamera penceresi ya da bütün harita) üst kenarına taşıyorsa jetonun sağında, sığmazsa solunda,
 * o da olmazsa altında. Son olarak pencereye kırpılır: rozet her zaman tam görünür. `half` jeton resminin yarı eni, `bottom`
 * resmin alt kenarı, `pw`/`ph` rozetin ölçekli eni ve boyu.
 */
export function altPillPos(p: { x: number; top: number; bottom: number; half: number }, pw: number, ph: number, view: Box, pad = 4): { x: number; y: number } {
  const L = view.x + pad, R = view.x + view.w - pad, T = view.y + pad, B = view.y + view.h - pad;
  const gap = 6;
  let x = p.x, y = p.top - pad;
  if (y - ph < T) {
    const sideY = Math.max(T, p.top) + ph;
    const right = p.x + p.half + gap + pw / 2, left = p.x - p.half - gap - pw / 2;
    if (right + pw / 2 <= R) { x = right; y = sideY; }
    else if (left - pw / 2 >= L) { x = left; y = sideY; }
    else { y = p.bottom + gap + ph; }
  }
  x = Math.min(Math.max(x, L + pw / 2), R - pw / 2);
  y = Math.min(Math.max(y, T + ph), B);
  return { x, y };
}
