/**
 * Görev KADIN-JETON (yalnız görünüm): kadın karakterin savaş jetonu boyca ve ence `data/token-sizes.json` `kadin` katında çizilir. Ayak
 * çizgisi yerinde kalır; kanat, hale ve gölge figürle birlikte küçülür. Boyut büyümesi ve kılık çarpanı bunun üstüne biner. Can çubuğu,
 * rozetler, dokunma alanı, telefondaki en küçük jeton sınırı ve kurallar aynı. Cinsiyet jetonun dosya adından okunur (savaş durumunda
 * ayrı alan yok, eski kayıtta da işler): canavar, boss, sivil, hayvan biçimi ve cinsiyetsiz eski kayıt (erkek jetonu) değişmez.
 */
import sizes from '../../data/token-sizes.json';
import type { Combatant } from '../battle/types';
import { FOOT_FRAC } from './lineageLook';

const KADIN: number = (sizes as { kadin: number }).kadin;
const DOSYA = /^characters\/[a-z]+-(kadin|female)-/;

/**
 * Jetonun kadın çarpanı (değişmeyende 1). `olcek` jetonun çizilen ölçeği, `enAz` okunabilirlik alt sınırı (`Readability.minScale`): çarpan
 * jetonu bu sınırın altına indirmez.
 */
export function kadinOrani(c: Pick<Combatant, 'avatar' | 'shape' | 'civilian'>, olcek = 1, enAz = 0): number {
  return c.shape || c.civilian || !DOSYA.test(c.avatar.src ?? '') ? 1 : Math.min(1, Math.max(KADIN, enAz / olcek));
}
/** Figürü ayak çizgisi çevresinde küçülten SVG dönüşümü (`cy` jeton merkezi, `radius` çizilen yarıçap; `TokenFigure`'ın ayak çizgisi). */
export function ayaktan(cx: number, cy: number, radius: number, k: number): string {
  const y = cy + radius * (2 * FOOT_FRAC - 1);
  return `translate(${cx} ${y}) scale(${k}) translate(${-cx} ${-y})`;
}
