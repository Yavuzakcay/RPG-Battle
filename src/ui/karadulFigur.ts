/**
 * Görev KARADUL-BICIM (yalnız görünüm): Karadul biçimlerinin jeton çizim ölçüsü, `data/karadul-figur.json` ← `python -X utf8 scripts/karadul-figur.py`.
 * Yaprak modül (`binekFigur.ts` gibi): figür altıgenin ortasında, can çubuğu ayağının altında, rozetler başının üstünde.
 */
import veri from '../../data/karadul-figur.json';
import type { BossFigure } from './figureRect';

const FIGUR = veri.figur as unknown as Record<string, { kutu: [number, number, number, number]; en: number; boy: number }>;

export function karadulFigur(src: string): BossFigure | null {
  const f = src.startsWith('karadul/') ? FIGUR[src.slice(8, -5)] : undefined;
  if (!f) return null;
  return { ust: 0.5 - f.boy / 2, alt: 0.5 + f.boy / 2, oran: f.en / f.boy, rozetBosluk: 0, sigdir: { kutu: f.kutu, en: f.en, boy: f.boy }, ayakta: true };
}
