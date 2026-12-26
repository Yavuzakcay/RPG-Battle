/**
 * HEX-TAKIM C: büyülü silahın kart değerleri, savaştaki hâliyle: zar (Versatile'da iki elle), hasar türü (`silahOzelligi`, `forceType`),
 * bonus (`silahEk` dahil), erişim, menzil (Thrown, `silahFirlat`, `menzil`), geri dönme (`bumerang`, `silahFirlat`) ve saldırı
 * yeteneği. Kural değil okuma: savaş `create.ts` ve `paket/core.ts` ile kurar; eşitliği `src/battle/kartSavas.test.ts` denetler. Saf.
 */
import { weapons, type Item, type Weapon } from '../data';
import kartVerisi from '../../data/esya-tur-adi.json';
import surum from '../../data/kural-surumu.json';

type Ilkel = Record<string, unknown>;
type Katman = { ozellikler?: Array<{ ilkeller?: Ilkel[] }>; ilkeller?: Ilkel[] };
export interface SilahKarti {
  silah: Weapon;
  zar: string;
  /** İki elle zar; tek elle zardan farklıysa. */ ikiEl: string | null;
  /** Hasar türleri; zar her tür için ayrı (iki formlu silahta üç tür, ötekilerde bir). */ turler: string[];
  bonus: number;
  /** Yakın dövüş erişimleri (iki formlu silahta iki); yakın saldırısı yoksa boş. */ erisimFt: number[];
  menzil: [number, number] | null;
  doner: boolean;
  /** Saldırı yeteneği tabandan farklıysa (`strInt`, `strDex`, `buyu` ya da yetenek kısaltması). */ yetenek: string | null;
}

/** Eşyanın güncel kural sürümündeki ilkelleri. */
export function esyaIlkelleri(it: Item): Ilkel[] {
  return Object.values((it.paket ?? {}) as Record<string, unknown>).filter((k): k is Katman => !!k && typeof k === 'object' && !Array.isArray(k))
    .flatMap((k) => [...(k.ilkeller ?? []), ...(k.ozellikler ?? []).flatMap((o) => o.ilkeller ?? [])])
    .filter((p) => (typeof p.surumMin !== 'number' || p.surumMin <= surum.surum) && (typeof p.surumMax !== 'number' || p.surumMax >= surum.surum));
}

/** Kartın sözü oyundan ayrı olan silahlar (KATALOG-TAM'a dek): kart oyuna uydurulmaz. */
export const KART_SOZU = kartVerisi.soz as unknown as Record<string, Partial<Pick<SilahKarti, 'zar' | 'erisimFt' | 'menzil' | 'doner'>>>;

export function silahKarti(it: Item, taban: string): SilahKarti | null {
  const k = savastaki(it, taban);
  return k && { ...k, ...KART_SOZU[it.id] };
}
/** Silahın savaştaki değerleri. */
export function savastaki(it: Item, taban: string): SilahKarti | null {
  const w = weapons.find((x) => x.name === taban);
  if (!w) return null;
  const f = it.ikiForm;
  if (f) return { silah: w, zar: f.zar, ikiEl: null, turler: f.fiziksel, bonus: f.bonus, erisimFt: [f.kilic.erisimFt, f.zincir.erisimFt], menzil: null, doner: false, yetenek: null };
  const hepsi = esyaIlkelleri(it), fark = hepsi.filter((p) => p.tur === 'silahOzelligi');
  const son = <T,>(a: string): T | undefined => fark.map((p) => p[a]).filter((x) => x !== undefined).pop() as T | undefined;
  const firlat = hepsi.find((p) => p.tur === 'silahFirlat' && (p.silah === undefined || p.silah === w.id));
  const zar1 = son<string>('zar'), zar2 = son<string>('zarIkiEl') ?? zar1 ?? w.versatileDamage;
  const zar = son<boolean>('ikiEl') && zar2 ? zar2 : zar1 ?? w.damage;
  const yetenek = son<string>('yetenek') ?? null;
  const tabanMenzil = w.range && (w.ranged || w.thrown) ? (son<[number, number]>('menzil') ?? w.range) : null;
  return {
    silah: w, zar, ikiEl: zar2 && zar2 !== zar && w.versatileDamage ? zar2 : null,
    turler: [it.onHit?.forceType ?? son<string>('hasarTuru') ?? w.damageType],
    bonus: (it.bonus?.weapon ?? 0) + (it.silahEk?.bonus ?? 0),
    erisimFt: w.ranged ? [] : [son<number>('erisimFt') ?? (w.reach ? 10 : 5)],
    menzil: tabanMenzil ? [tabanMenzil[0], tabanMenzil[1]] : firlat ? [Number(firlat.normalFt ?? 20), Number(firlat.uzunFt ?? 60)] : null,
    doner: hepsi.some((p) => p.tur === 'bumerang') || (!tabanMenzil && !!firlat),
    yetenek: yetenek === 'strDex' && w.finesse ? null : yetenek === (w.ranged ? 'dex' : 'str') ? null : yetenek,
  };
}
