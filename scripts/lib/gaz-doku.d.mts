// Görev YUZEY-GAZ-DOKU: scripts/lib/gaz-doku.mjs tip bildirimi (test ve betik).
type Px = Uint8Array;
export interface GasOpts { esik: number[]; alfaTavan?: number; kontrast?: number; aydinlat?: number; karart?: number; doygunluk?: number }
export interface Cut { kay?: number[]; dondur?: number; ayna?: boolean }
export function lumPercentiles(rgb: Px, q: number[]): [number, number];
export function gasAlpha(rgb: Px, w: number, h: number, o: GasOpts, range: [number, number]): Buffer;
export function rollPx(px: Buffer, w: number, h: number, ch: number, dx: number, dy: number): Buffer;
export function rotatePx(px: Buffer, s: number, ch: number, turns: number): Buffer;
export function flopPx(px: Buffer, w: number, h: number, ch: number): Buffer;
export function applyCut(px: Buffer, s: number, ch: number, cut: Cut): Buffer;
export function seamRatioRgba(px: Px, w: number, h: number): { x: number; y: number };
export function seamRatioRgb(px: Px, w: number, h: number): { x: number; y: number };
export function healSeams(px: Buffer, s: number, axes: Array<'x' | 'y'>, band: number): Buffer;
export function alphaStats(px: Px): { alfa: number; renk: number[] };
