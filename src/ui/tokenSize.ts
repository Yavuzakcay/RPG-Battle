/**
 * Jeton boyutu ve çizim sırası (görsel; mekanik olarak her yaratık tek altıgen).
 * Ölçekler `data/token-sizes.json`: canavarda boyut sınıfı, oyuncu karakterinde ırk → hex genişliği çarpanı (1 = Medium).
 */
import sizes from '../../data/token-sizes.json';
import figurler from '../../data/jeton-figur.json';
import { distance, type Offset } from '../rules/hex';
import type { Combatant } from '../battle/types';
import type { BossFigure } from './figureRect';
import { BINEK_KLASOR, binekFigur } from './binekFigur';
import { karadulFigur } from './karadulFigur';
import { FOOT_FRAC } from './lineageLook';

type Size = Combatant['size'];
const SIRA: Size[] = ['T', 'S', 'M', 'L', 'H', 'G'];
const SCALE = sizes.scale as Record<Size, number>;
const RACE = sizes.race as Record<string, number>;
/** BOYUT-GERCEK-2: kısa ırkların jetonu büyüyünce sınıf oranı yerine bu ölçekler (0, +1, +2 kademe). */
const KADEME = (sizes as unknown as { irkKademe?: Record<string, number[]> }).irkKademe ?? {};
/** DELTA-GORSEL: geniş figürlü görselin ölçek çarpanı (`data/token-sizes.json` `figurOlcek`; yalnız görünüm). */
const FIG_OLCEK = (sizes as unknown as { figurOlcek?: Record<string, number> }).figurOlcek ?? {};

/**
 * Jetonun görsel ölçeği: oyuncu karakterleri ırktan (tabloda olmayan ırk ve ırksız masum 1),
 * canavarlar boyut sınıfından; jetonda kendi ölçeği varsa o (MUHUR-OLCEK: Mühür Ruhu kademe ölçeği, `Avatar.scale`).
 * DELTA-GORSEL: görselin `figurOlcek` çarpanı varsa onunla çarpılır (geniş yılan gövdeli figür).
 * BOYUT-GERCEK: Large Form ya da Enlarge/Reduce sürerken (`boyutAsil`) ölçek boyut sınıflarının oranıyla değişir (oyuncu jetonu ve kendi
 * ölçeği olan görsel de). BOYUT-GERCEK-2: büyüyen Halfling, Gnome ve Dwarf `irkKademe` ölçeğiyle; uzayan kılıkta (`uzunOf`) ırk ölçeği.
 */
export function tokenScale(c: { side: Combatant['side']; size: Size; boyutAsil?: Size; civilian?: boolean; raceId?: string; avatar?: { scale?: number; src?: string | null } } & Partial<Pick<Combatant, 'boyFt' | 'effects' | 'shape' | 'yoldas'>>): number {
  // Görev BOYUT-ALT-SINIF: Wild Shape ve Polymorph biçiminin jetonu kendi boyunda (Large elemental, küçük fare), ırk ölçeğinde değil.
  // Görev KARADUL-BICIM: Karadul'un kendi biçimleri de (217 ve altındaki eski örümcek biçiminde `monster` parçası yok, ırk ölçeğinde kalır).
  if (c.shape?.monster && !c.shape.possession) return SCALE[c.size] ?? 1;
  // Görev BINEK-GORSEL: çağrılan binek hep o anki boyunda (parti tarafında da; ırkı olmadığından ırk ölçeği Medium sayardı).
  if (c.avatar?.src?.startsWith(BINEK_KLASOR)) return SCALE[c.size] ?? 1;
  const asil = c.boyutAsil ?? c.size, oran = asil === c.size || uzunOf(c) ? 1 : (SCALE[c.size] ?? 1) / (SCALE[asil] ?? 1);
  // Görev YOLDAS-DUDUK: yoldaş partide de canavar ölçeğinde (Large ayı, Gargantuan ejderha).
  if (c.side === 'party' && !c.yoldas) {
    const irk = (c.raceId ? RACE[c.raceId] : undefined) ?? 1, kademe = SIRA.indexOf(c.size) - SIRA.indexOf(asil);
    return (oran !== 1 && kademe > 0 && c.raceId ? KADEME[c.raceId]?.[kademe] : undefined) ?? irk * oran;
  }
  const k = c.avatar?.src ? FIG_OLCEK[c.avatar.src] ?? 1 : 1;
  return (c.avatar?.scale ?? SCALE[asil] ?? 1) * oran * k;
}

/**
 * BOYUT-GERCEK-2: uzayan kılığın (Korku Kılığı) jeton çarpanları: ırk ölçeğinin üstüne en ve boy, ayak çizgisi yerinde. Tavan alçaksa
 * (`boyFt` kılığın boyundan kısa) figür o kadar eğilir. Kılık yoksa ya da başka biçimdeyken null.
 */
export interface Uzama { en: number; boy: number }
export function uzunOf(c: Partial<Pick<Combatant, 'boyFt' | 'effects' | 'shape'>>): Uzama | null {
  if (c.boyFt === undefined || c.shape) return null;
  const u = c.effects?.find((e) => e.uzun)?.uzun;
  return u ? { en: u.en, boy: u.boy * Math.min(1, c.boyFt / u.boyFt) } : null;
}
/** İki hâlin jetonu aynı boyda mı (`boy` geçişi oynamaz). */
export const ayniBoy = (a: Combatant, b: Combatant): boolean => {
  const x = uzunOf(a), y = uzunOf(b);
  return tokenScale(a) === tokenScale(b) && x?.en === y?.en && x?.boy === y?.boy;
};
/** Jetonun ayak çizgisi (dünya birimi): merkezi `cy`, çizilen yarıçapı `radius` (`TokenFigure` ile aynı). */
export const ayakY = (cy: number, radius: number): number => cy + radius * (2 * FOOT_FRAC - 1);
/** Uzayan jetonun tepesi. */
export const uzunTepe = (cy: number, radius: number, u: Uzama): number => ayakY(cy, radius) - 2 * radius * FOOT_FRAC * u.boy;
/** Tepesi `enUst`ün (haritanın ya da görünen payın üst kenarı) üstüne taşan figür oranı korunarak kısalır, en az asıl boyu. */
export function uzunSigdir(cy: number, radius: number, u: Uzama, enUst: number): Uzama {
  const yer = (ayakY(cy, radius) - enUst) / (2 * radius * FOOT_FRAC);
  const k = Math.min(1, Math.max(1 / u.boy, yer / u.boy));
  return k === 1 ? u : { en: Math.max(1, u.en * k), boy: u.boy * k };
}

/** V2-HARITA-MEKANIK: jetonun boyu fiziksel: ölçekler 5 ft altıgene göre, ince ızgarada (3 ft) altıgen başına 5/3 büyür. */
export const tokenScaleAt = (c: Parameters<typeof tokenScale>[0], state: { hexFeet?: number }): number => tokenScale(c) * (5 / (state.hexFeet ?? 5));

const BOSS_FIG = (sizes as unknown as { bossFigur?: { ust: number; alt: number; rozetBosluk: number; oran: Record<string, number> } }).bossFigur;
const JETON = figurler as unknown as { olcu: { enCokEn: number; enCokBoy: number; ayak: number; ayakOzel?: Record<string, number>; cubukAltta?: string[] }; jeton: Record<string, { oran: number; en?: number; kutu?: [number, number, number, number] }> };
/**
 * JETON-SIGDIRMA (yalnız görünüm; `data/jeton-figur.json`): kare olmayan jetonun figürü kırpılmadan ve orantılı. Alan kare jetonunkine
 * eşit (en × boy = 1 jeton kutusu²), üst sınırlarla; uzun kenar hiçbir zaman jeton kutusundan kısa değil, okunabilirlik alt sınırı
 * (`tokenReadability`) jeton kutusunda kalır. Jeton ölçeği, ayak izi ve tıklama alanı değişmez.
 */
function sigdirilmis(src: string): BossFigure | null {
  const binek = binekFigur(src, JETON.olcu.ayak) ?? karadulFigur(src);
  if (binek) return binek;
  const j = JETON.jeton[src];
  if (!j) return null;
  const { enCokEn, enCokBoy } = JETON.olcu, ayak = JETON.olcu.ayakOzel?.[src] ?? JETON.olcu.ayak;
  // TUTSAK-UYKU: `en` = başka jetonla eşit gövde uzunluğu (`olcu.esitUzunluk`; uyuyan ↔ uyanık), alan kuralının yerine.
  const en = j.en ?? Math.min(Math.sqrt(j.oran), enCokEn, enCokBoy * j.oran), boy = en / j.oran;
  return { ust: ayak - boy, alt: ayak, oran: j.oran, rozetBosluk: 0, sigdir: { kutu: j.kutu ?? [0, 0, 1, 1], en, boy },
    // KOZMIK-IKI: can çubuğu figürün ayağının altında, rozetler başının üstünde (`ayakta`, KARADUL-BICIM ile aynı yol).
    ...(JETON.olcu.cubukAltta?.includes(src) ? { ayakta: true as const } : {}) };
}
/** Görselin boss figür ölçüsü (iki listede de yoksa null: kare görsel, jeton eskisi gibi tam kutu). */
export function bossFigure(src: string | null | undefined): BossFigure | null {
  const oran = src && BOSS_FIG ? BOSS_FIG.oran[src] : undefined;
  if (src && !oran) return sigdirilmis(src);
  return BOSS_FIG && oran ? { ust: BOSS_FIG.ust, alt: BOSS_FIG.alt, oran, rozetBosluk: BOSS_FIG.rozetBosluk } : null;
}

/** Büyük jetonun komşu altıgenlere taşma menzili (altıgen): 1.5 ve 2 → 1, 3 → 2. */
export const overhang = (scale: number) => Math.max(0, Math.ceil(scale - 1));

export interface DrawToken { id: string; pos: Offset; y: number; scale: number; /** Çizim sırasındaki ölçek (uzayan kılıkta boyuyla; yoksa `scale`). */ sira?: number }

const sira = (t: DrawToken) => t.sira ?? t.scale;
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
      if (j > i && sira(b) > sira(s) && distance(b.pos, s.pos) <= overhang(sira(b))) k = Math.max(k, j + 0.5);
    });
    return k;
  });
  return base.map((t, i) => ({ t, k: key[i] as number, i })).sort((a, b) => a.k - b.k || a.i - b.i).map((x) => x.t);
}
