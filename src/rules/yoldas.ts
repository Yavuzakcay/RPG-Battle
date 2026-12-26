/**
 * Görev YOLDAS-SAVAS: 214 öncesi yoldaş kaydı (saf). Yoldaş artık düdükle çağrılır (`duduk.ts`); bu liste yalnız eski karakter kaydından
 * okunur ve düdüğe çevrilir (`app/duduk.ts` `yoldasGecisi`). Yeni kayda yazılmaz.
 */
import type { SavedCharacter } from './builder';
import type { OlumKaydi } from './characterRest';

export interface Yoldas {
  /** Karakter içinde değişmeyen numara. */
  no: string;
  /** Canavar kimliği (`getMonster`). */
  canavar: string;
  /** Oyuncunun verdiği ad (yoksa canavarın adı). */
  ad?: string;
  /** Kalan can (yoksa tam). */
  hp?: number;
  bitkinlik?: number;
  /** Savaşta azalan günlük hakların kalanı (yoksa dolu). */
  kaynak?: Record<string, number>;
  olu?: true;
  olum?: OlumKaydi;
}
const YOLDAS_AD_MAX = 40;
type Sahip = Pick<SavedCharacter, 'yoldaslar' | 'yoldasSecili'>;

export const yoldaslarOf = (c: Sahip): readonly Yoldas[] => c.yoldaslar ?? [];
/** Eski Akın koşusunun Diriltme ödülü (kayıtlı olayları yeniden oynatmak için). */
export function dirilenYoldas(y: Yoldas): Yoldas { if (!y.olu) return y; const { olu: _o, olum: _k, ...r } = y; return { ...r, hp: 1 }; }
const nesne = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const sayi = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0;
/** Kayıttan ya da dosyadan okunan liste: bozuk ve yinelenen satır atlanır. */
export function yoldasNormal(v: unknown): Yoldas[] {
  if (!Array.isArray(v)) return [];
  const out: Yoldas[] = [];
  for (const x of v) {
    if (!nesne(x) || typeof x.no !== 'string' || !/^y\d+$/.test(x.no) || typeof x.canavar !== 'string' || !x.canavar || out.some((y) => y.no === x.no)) continue;
    const kaynak = nesne(x.kaynak) ? Object.fromEntries(Object.entries(x.kaynak).filter((e): e is [string, number] => sayi(e[1]))) : {};
    const ad = typeof x.ad === 'string' ? x.ad.trim().slice(0, YOLDAS_AD_MAX) : '';
    out.push({ no: x.no, canavar: x.canavar, ...(ad ? { ad } : {}), ...(sayi(x.hp) ? { hp: Math.floor(x.hp) } : {}), ...(sayi(x.bitkinlik) && x.bitkinlik > 0 ? { bitkinlik: Math.min(5, Math.floor(x.bitkinlik)) } : {}),
      ...(Object.keys(kaynak).length ? { kaynak } : {}), ...(x.olu === true ? { olu: true as const } : {}),
      ...(x.olu === true && nesne(x.olum) && typeof x.olum.zaman === 'string' && typeof x.olum.neden === 'string' ? { olum: x.olum as unknown as OlumKaydi } : {}) });
  }
  return out;
}
/** Karakter kaydındaki yoldaş alanlarını doğrular. */
export function yoldasGoc<T extends Sahip>(c: T): T {
  if (c.yoldaslar === undefined && c.yoldasSecili === undefined) return c;
  const { yoldaslar, yoldasSecili: secili, ...r } = c, l = yoldasNormal(yoldaslar);
  return { ...r, ...(l.length ? { yoldaslar: l } : {}), ...(secili && l.some((y) => y.no === secili) ? { yoldasSecili: secili } : {}) } as T;
}
