/**
 * Görev DONUSUM-ANIM: savaş jetonunun figürü. Biçim değişimi ya da diriltme oynuyorsa çizimi animasyona bırakır, yoksa düz figür.
 * Animasyon jetonun kendi yerinde ve katmanında çizilir: yürüyen jetonla gider, görünmeyen (sisteki, gizlenmiş) jetonda hiç çizilmez.
 */
import { AvatarCircle } from './Avatar';
import type { Combatant } from '../battle/types';
import { useDonusumKaydi, type FigurProps } from './donusumDepo';
import { ayakY, type Uzama } from './tokenSize';

export function JetonFigur({ c, boy, uzama, ...figur }: FigurProps & { c: Combatant; boy: (c: Combatant) => number; /** BOYUT-GERCEK-2: uzayan kılık: figür (kanadı ve tacıyla) ayak çizgisinden en ve boyca uzar. */ uzama?: Uzama | null }) {
  const kayit = useDonusumKaydi(c.id);
  const ciz = kayit ? <kayit.Ciz key={kayit.no} kayit={kayit} c={c} figur={figur} boy={boy} uzama={uzama ?? null} /> : <AvatarCircle {...figur} />;
  const y = ayakY(figur.cy, figur.r * (figur.scale ?? 1));
  return uzama ? <g className="uzun" transform={`translate(${figur.cx} ${y}) scale(${uzama.en.toFixed(4)} ${uzama.boy.toFixed(4)}) translate(${-figur.cx} ${-y})`}>{ciz}</g> : ciz;
}
