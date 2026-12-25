/** Görev BINEK-GORSEL: havadaki Find Steed bineğinin sırtında silik kanat ışığı (binekle binicinin arasında). Hareketi azaltta sabit. */
import type { CSSProperties } from 'react';
import { assetSrc } from './Avatar';
import type { Combatant } from '../battle/types';
import { figureRect } from './figureRect';
import { bossFigure } from './tokenSize';
import { ISIK_GORSEL } from './binekFigur';
import { ISIK, binekIsigi } from './binekGorsel';

export function BinekIsigi({ c, cx, cy, r, flip, sabit }: { c: Combatant; cx: number; cy: number; /** Jetonun çizilen yarıçapı. */ r: number; flip: boolean; sabit: boolean }) {
  const isik = binekIsigi(c), f = isik ? bossFigure(c.avatar.src) : null, k = f ? figureRect(f, cx, cy, 2 * r) : null;
  if (!isik || !k) return null;
  const h = 2 * r * ISIK.boy, w = h * ISIK_GORSEL.oran, [kx, ky] = ISIK_GORSEL.kok;
  return (
    <image href={assetSrc(isik.src)} x={k.x + isik.sirt[0] * k.width - kx * w} y={k.y + isik.sirt[1] * k.height - ky * h} width={w} height={h}
      className={`binek-isik${sabit ? '' : ' parlar'}`} data-binek-isik={c.id} aria-hidden="true" transform={flip ? `translate(${2 * cx} 0) scale(-1 1)` : undefined}
      style={{ opacity: ISIK.opaklik, '--isik-az': ISIK.opaklik - ISIK.parilti, '--isik-cok': ISIK.opaklik + ISIK.parilti, '--isik-sure': `${ISIK.sureMs}ms` } as CSSProperties} />
  );
}
