/**
 * Jeton boyutu ve çizim sırası (görsel; mekanik olarak her yaratık tek altıgen).
 * Ölçekler `data/token-sizes.json`: canavarda boyut sınıfı, oyuncu karakterinde ırk → hex genişliği çarpanı (1 = Medium).
 */
import sizes from '../../data/token-sizes.json';
import { distance, type Offset } from '../rules/hex';
import type { Combatant } from '../battle/types';

type Size = Combatant['size'];
const SCALE = sizes.scale as Record<Size, number>;
const RACE = sizes.race as Record<string, number>;
/** DELTA-GORSEL: geniş figürlü görselin ölçek çarpanı (`data/token-sizes.json` `figurOlcek`; yalnız görünüm). */
const FIG_OLCEK = (sizes as unknown as { figurOlcek?: Record<string, number> }).figurOlcek ?? {};

/**
 * Jetonun görsel ölçeği: oyuncu karakterleri ırktan (tabloda olmayan ırk ve ırksız masum 1),
 * canavarlar boyut sınıfından; jetonda kendi ölçeği varsa o (MUHUR-OLCEK: Mühür Ruhu kademe ölçeği, `Avatar.scale`).
 * DELTA-GORSEL: görselin `figurOlcek` çarpanı varsa onunla çarpılır (geniş yılan gövdeli figür).
 */
export function tokenScale(c: { side: Combatant['side']; size: Size; civilian?: boolean; raceId?: string; avatar?: { scale?: number; src?: string | null } }): number {
  if (c.side === 'party') return (c.raceId ? RACE[c.raceId] : undefined) ?? 1;
  const k = c.avatar?.src ? FIG_OLCEK[c.avatar.src] ?? 1 : 1;
  return (c.avatar?.scale ?? SCALE[c.size] ?? 1) * k;
}

/** V2-HARITA-MEKANIK: jetonun boyu fiziksel: ölçekler 5 ft altıgene göre, ince ızgarada (3 ft) altıgen başına 5/3 büyür. */
export const tokenScaleAt = (c: Parameters<typeof tokenScale>[0], state: { hexFeet?: number }): number => tokenScale(c) * (5 / (state.hexFeet ?? 5));

/** Görev MORA-DENGE-VE-AD (3. iş): kırpılmış boss görselinin jeton kutusundaki figür ölçüsü (`data/token-sizes.json` `bossFigur`). */
export interface BossFigure { ust: number; alt: number; oran: number; rozetBosluk: number }
const BOSS_FIG = (sizes as unknown as { bossFigur?: { ust: number; alt: number; rozetBosluk: number; oran: Record<string, number> } }).bossFigur;
/** Görselin boss figür ölçüsü (listede yoksa null: jeton eskisi gibi tam kutu). */
export function bossFigure(src: string | null | undefined): BossFigure | null {
  const oran = src && BOSS_FIG ? BOSS_FIG.oran[src] : undefined;
  return BOSS_FIG && oran ? { ust: BOSS_FIG.ust, alt: BOSS_FIG.alt, oran, rozetBosluk: BOSS_FIG.rozetBosluk } : null;
}

/** Büyük jetonun komşu altıgenlere taşma menzili (altıgen): 1.5 ve 2 → 1, 3 → 2. */
export const overhang = (scale: number) => Math.max(0, Math.ceil(scale - 1));

export interface DrawToken { id: string; pos: Offset; y: number; scale: number }

/**
 * Çizim sırası: ekranda daha aşağıdaki (merkezi daha büyük y) jeton üstte. Ancak daha büyük bir
 * jeton küçüğün üstüne taşıyorsa (taşma menzilinde ve ondan sonra çiziliyorsa) küçük olan o büyük
 * jetondan sonra çizilir; böylece küçük jeton hiçbir zaman büyüğün altında kaybolmaz.
 */
export function drawOrder<T extends DrawToken>(tokens: readonly T[]): T[] {
  const base = [...tokens].sort((a, b) => a.y - b.y || a.pos.col - b.pos.col);
  const key = base.map((s, i) => {
    let k = i;
    base.forEach((b, j) => {
      if (j > i && b.scale > s.scale && distance(b.pos, s.pos) <= overhang(b.scale)) k = Math.max(k, j + 0.5);
    });
    return k;
  });
  return base.map((t, i) => ({ t, k: key[i] as number, i })).sort((a, b) => a.k - b.k || a.i - b.i).map((x) => x.t);
}
