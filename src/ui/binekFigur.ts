/**
 * Görev BINEK-GORSEL (yalnız görünüm): binek görselinin çizim ölçüsü, `data/binek-figur.json` ← `python -X utf8 scripts/binek-kesim.py`.
 * Yaprak modül: `tokenSize.ts` okur, savaş motorundan bir şey içe aktarmaz (döngüsel başlatma olmasın).
 */
import figur from '../../data/binek-figur.json';
import yerler from '../../data/binici-yeri.json';
import type { BossFigure } from './figureRect';

export const BINEK_KLASOR = 'binek/';
type Figur = { kutu: number[]; en: number; boy: number; sirt?: number[] };
const FIGUR = figur.figur as Record<string, Figur>;
/** Uçuş ışığı görselinin oranı ve kökü (görsel oranı). */
export const ISIK_GORSEL = figur.isik as { oran: number; kok: [number, number] };

export const figurOf = (src: string | null | undefined): Figur | undefined =>
  src?.startsWith(BINEK_KLASOR) ? FIGUR[src.slice(BINEK_KLASOR.length, -5).replace(/-(celestial|fey|fiend)$/, '')] : undefined;

/**
 * Binicinin merkezi, bineğin merkezinden (dikey; yukarı eksi): kalçası bineğin sırt çizgisinde. `R` bineğin, `r` binicinin çizilen
 * yarıçapı. Kendi görseli olmayan binekte null (eski sabit yığın kayması).
 */
export const biniciYeri = (f: BossFigure | null, src: string | null | undefined, R: number, r: number): number | null =>
  f && figurOf(src) ? R * (2 * f.ust - 1) - r * KALCA : null;
const KALCA = 0.34;
const OTURMA = yerler.yer as unknown as Record<string, [number, number]>;

/**
 * Görev BINEK-DENIZ-HAVA: binicinin merkezinin bineğin merkezinden kayması. Oturma yeri verideyse (`data/binici-yeri.json`) kalça o
 * noktada; `ayna` binek sola bakarken. Yoksa `biniciYeri` (binek görselleri), o da yoksa null (eski sabit yığın kayması).
 */
export function oturmaYeri(f: BossFigure | null, src: string | null | undefined, R: number, r: number, ayna = false): { x: number; y: number } | null {
  const o = src ? OTURMA[src] : undefined;
  if (!o) { const y = biniciYeri(f, src, R, r); return y === null ? null : { x: 0, y }; }
  const [x0, y0, x1, y1] = f?.sigdir?.kutu ?? [0, 0, 1, 1], en = f?.sigdir?.en ?? 1, boy = f?.sigdir?.boy ?? 1, ust = f?.sigdir ? f.ust : 0;
  const x = 2 * R * en * ((o[0] - x0) / (x1 - x0) - 0.5);
  return { x: ayna ? -x : x, y: R * (2 * (ust + boy * (o[1] - y0) / (y1 - y0)) - 1) - r * KALCA };
}

/** Çizim ölçüsü: gövde her binekte aynı alanda; boynuz, alev ve kanat kutunun dışına taşar. `ayak`: jeton kutusunda ayak çizgisi. */
export function binekFigur(src: string, ayak: number): BossFigure | null {
  const f = figurOf(src);
  if (!f) return null;
  const [x0, y0, x1, y1] = f.kutu as [number, number, number, number];
  return { ust: ayak - f.boy, alt: ayak, oran: f.en / f.boy, rozetBosluk: 0, sigdir: { kutu: [x0, y0, x1, y1], en: f.en, boy: f.boy } };
}
