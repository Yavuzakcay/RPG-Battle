/**
 * Görev UNUTULANLAR-1 PR 2 (yalnız görünüm): jetonun yüzünde hafif ışık (Hızır paladini). Hangi görsel, yüzün yeri ve ışığın ölçüsü
 * `data/efekt-baglama.json` `jetonNuru`da; görsel adının sonuna bakılır (biçim değiştirince görselle birlikte kalkar). Hareketi azaltta sabit.
 */
import type { CSSProperties } from 'react';
import veri from '../../../data/efekt-baglama.json';
import { FX, stillFrame } from './fxPlan';

export interface Nur { sprite: string; yuz: [number, number]; boy: number; opaklik: number; parilti: number; sureMs: number }
const SATIRLAR = Object.entries(veri.jetonNuru as unknown as Record<string, Nur | string>).filter((x): x is [string, Nur] => typeof x[1] === 'object');
export const nurOf = (src: string | undefined): Nur | null => SATIRLAR.find(([son]) => src?.endsWith(son))?.[1] ?? null;

export function JetonNuru({ src, cx, cy, w, flip, sabit }: { src: string; cx: number; cy: number; /** Jetonun çizilen eni. */ w: number; flip: boolean; sabit: boolean }) {
  const n = nurOf(src), s = n && FX[n.sprite];
  if (!n || !s) return null;
  const d = w * n.boy, x = cx + (n.yuz[0] - 0.5) * w * (flip ? -1 : 1), y = cy + (n.yuz[1] - 0.5) * w;
  return (
    <svg className={`jeton-nuru${sabit ? '' : ' parlar'}`} data-nur={n.sprite} aria-hidden="true" x={x - d / 2} y={y - d / 2} width={d} height={d}
      viewBox={`${s.w * stillFrame(s)} 0 ${s.w} ${s.h}`} overflow="hidden"
      style={{ opacity: n.opaklik, '--nur-az': n.opaklik - n.parilti, '--nur-cok': n.opaklik + n.parilti, '--nur-sure': `${n.sureMs}ms` } as CSSProperties}>
      <image href={`${import.meta.env.BASE_URL}${s.file}`} width={s.w * s.frames} height={s.h} />
    </svg>
  );
}
