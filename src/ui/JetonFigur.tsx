/**
 * Görev DONUSUM-ANIM: savaş jetonunun figürü. Biçim değişimi ya da diriltme oynuyorsa çizimi animasyona bırakır, yoksa düz figür.
 * Animasyon jetonun kendi yerinde ve katmanında çizilir: yürüyen jetonla gider, görünmeyen (sisteki, gizlenmiş) jetonda hiç çizilmez.
 */
import { AvatarCircle } from './Avatar';
import type { Combatant } from '../battle/types';
import { useDonusumKaydi, type FigurProps } from './donusumDepo';

export function JetonFigur({ c, boy, ...figur }: FigurProps & { c: Combatant; boy: (c: Combatant) => number }) {
  const kayit = useDonusumKaydi(c.id);
  return kayit ? <kayit.Ciz key={kayit.no} kayit={kayit} c={c} figur={figur} boy={boy} /> : <AvatarCircle {...figur} />;
}
