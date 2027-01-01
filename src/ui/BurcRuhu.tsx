/**
 * Görev ASTROLOG-BURC (yalnız görünüm): seçili burcun ruhu jetonun solunda küçük ve yarı saydam süzülür. Savaşçı değildir:
 * tıklanmaz, yer kaplamaz. Can çubuğu (altta) ve rozetler (sağ üstte) açık kalır. Gücü işlemiyorken (0 HP, Incapacitated) çizilmez.
 */
import { burcGucu } from '../battle/burc';
import { burcIkon } from '../rules/burc';
import type { Combatant } from '../battle/types';

export function BurcRuhu(props: { c: Combatant; x: number; y: number; r: number; sabit: boolean }) {
  const b = burcGucu(props.c);
  if (!b) return null;
  const d = props.r * 1.15;
  return <image href={burcIkon(b.id, true)} x={props.x - props.r * 1.5} y={props.y - props.r * 0.5} width={d} height={d}
    className={`burc-ruhu${props.sabit ? ' sabit' : ''}`} data-burc={b.id} aria-hidden="true" />;
}
