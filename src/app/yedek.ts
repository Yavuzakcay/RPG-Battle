/**
 * Görev SAGLAMLIK PR-2: bütün kayıtların tek dosyalık yedeği, yedekten dönüş ve okunamayan kayıtlar (tembel: Ayarlar ve kayıt
 * uyarısı). Yedek deponun olduğu gibi kopyasıdır (`rpg-battle-…` anahtarları + yazılamayan son değerler + canavar görselleri);
 * eski kayıtlar dönünce oyunun kendi göçlerinden geçer. Sunucu yok: dosya yalnız kullanıcının cihazına iner.
 */
import { downloadBlob } from '../ui/indir';
import { BOZUK, kilitli, nesneMi, tasi, yaz, yazilamayan, yerelDepo, type BozukBaslik } from './depo';

export const YEDEK_TUR = 'dice-and-hex-yedek';
export const YEDEK_SURUM = 1;
export interface Yedek { tur: typeof YEDEK_TUR; surum: number; zaman: string; kayitlar: Record<string, string>; gorseller?: Record<string, string> }

const ON = 'rpg-battle-';
/** Hangi okunamayanların bildirildiği (`ui/kayitUyarisi.ts`). */
export const GORULDU_KEY = 'rpg-battle-okunamayan-goruldu';
const CIHAZ_KEY = 'rpg-battle-cihaz', CANAVAR_KEY = 'rpg-battle-canavarlarim';
/** Yedeğe girmeyen, yedekten de yazılmayanlar: geçici kayıtlar, hata günlüğü, sunucu adresi (yedek dosyası odayı başka sunucuya yönlendiremesin). */
const HARIC = new Set([GORULDU_KEY, 'rpg-battle-oda-sunucu', 'rpg-battle-donus-savas', 'rpg-battle-hatalar', 'rpg-battle-dugum']);
const bizim = (k: string) => k.startsWith(ON) && !HARIC.has(k);

type TamDepo = Pick<Storage, 'getItem' | 'setItem' | 'removeItem' | 'key' | 'length'>;
const oku = (d: TamDepo | null): Record<string, string> => {
  const out: Record<string, string> = {};
  for (let i = 0; i < (d?.length ?? 0); i++) { const k = d?.key(i); const v = k && bizim(k) ? d?.getItem(k) : null; if (k && typeof v === 'string') out[k] = v; }
  return out;
};

/** Depodaki her şey; yazılamayan kaydın bellekteki yeni hâli (üstüne yazılamayan bozuk eskisi okunamayanlar arasında kalır). */
export function yedekTopla(d: TamDepo | null = yerelDepo(), simdi = new Date()): Yedek {
  const kayitlar = oku(d);
  for (const k of kilitli) if (kayitlar[k]) kayitlar[`${BOZUK}${k.slice(ON.length)}-yedek`] = `${JSON.stringify({ anahtar: k, ad: '', zaman: simdi.toISOString() } satisfies BozukBaslik)}\n${kayitlar[k]}`;
  for (const [k, v] of yazilamayan) if (bizim(k)) kayitlar[k] = v;
  return { tur: YEDEK_TUR, surum: YEDEK_SURUM, zaman: simdi.toISOString(), kayitlar };
}

export type YedekHatasi = 'json' | 'tur' | 'surum' | 'bos';
export function yedekOku(metin: string): { ok: true; yedek: Yedek } | { ok: false; hata: YedekHatasi } {
  let v: unknown;
  try { v = JSON.parse(metin); } catch { return { ok: false, hata: 'json' }; }
  if (!nesneMi(v) || v.tur !== YEDEK_TUR || !nesneMi(v.kayitlar)) return { ok: false, hata: 'tur' };
  if (typeof v.surum !== 'number' || v.surum > YEDEK_SURUM) return { ok: false, hata: 'surum' };
  const metinler = (o: unknown, uygun: (k: string) => boolean) => Object.fromEntries(Object.entries(nesneMi(o) ? o : {}).filter((e): e is [string, string] => uygun(e[0]) && typeof e[1] === 'string'));
  const kayitlar = metinler(v.kayitlar, bizim), gorseller = metinler(v.gorseller, () => true);
  if (!Object.keys(kayitlar).length) return { ok: false, hata: 'bos' };
  return { ok: true, yedek: { tur: YEDEK_TUR, surum: v.surum, zaman: typeof v.zaman === 'string' ? v.zaman : '', kayitlar, ...(Object.keys(gorseller).length ? { gorseller } : {}) } };
}

export interface YedekOzeti { karakter: number; oda: number; kampanya: number; canavar: number; savas: boolean; akin: boolean }
export function yedekOzeti(kayitlar: Record<string, string>): YedekOzeti {
  const say = (k: string, alan?: string) => {
    try { const v = JSON.parse(kayitlar[ON + k] ?? 'null') as Record<string, unknown> | null; const l = alan ? v?.[alan] : v; return Array.isArray(l) ? l.length : 0; } catch { return 0; }
  };
  return { karakter: say('characters'), oda: say('oda', 'odalar'), kampanya: say('kampanya', 'kampanyalar'), canavar: say('canavarlarim', 'kayitlar'), savas: !!kayitlar[`${ON}save`], akin: !!kayitlar[`${ON}akin`] };
}

/**
 * Bu cihazdaki kayıtları kaldırıp yedektekileri yazar; sığmazsa eski hâle döner (false). Okunamayan kayıtlar silinmez; yedekte cihaz
 * kimliği yoksa bu cihazınki kalır. Başarılı olunca sayfa yenilenmeli (açık ekranlar eski kayıtları tutar).
 */
export function yedegiYukle(y: Yedek, d: TamDepo): boolean {
  const once = oku(d);
  const sil = (hepsi: boolean) => { for (const k of Object.keys(oku(d))) if (hepsi || !(k.startsWith(BOZUK) || (k === CIHAZ_KEY && !y.kayitlar[k]))) d.removeItem(k); };
  try {
    sil(false);
    for (const [k, v] of Object.entries(y.kayitlar)) if (bizim(k)) d.setItem(k, v);
  } catch {
    sil(true);
    for (const [k, v] of Object.entries(once)) try { d.setItem(k, v); } catch { yazilamayan.set(k, v); }
    return false;
  }
  yazilamayan.clear();
  kilitli.clear();
  return true;
}

// ---- canavar görselleri (IndexedDB) ----
const gorselDeposu = () => import('./bossAtolyeStore').then((m) => m.gorselDeposu());
/** Yedeğe canavar görsellerini ekler (kayıttaki `idb:` başvuruları). */
export async function gorselleriEkle(y: Yedek): Promise<Yedek> {
  const keys = [...new Set([...(y.kayitlar[CANAVAR_KEY] ?? '').matchAll(/"idb:([^"\\]+)"/g)].map((m) => m[1] as string))];
  if (!keys.length) return y;
  try { const gorseller = await (await gorselDeposu())?.al(keys); return gorseller && Object.keys(gorseller).length ? { ...y, gorseller } : y; } catch { return y; }
}
/** Yedekteki görselleri yazar; yazılamadıysa false. */
export async function gorselleriYukle(y: Yedek): Promise<boolean> {
  if (!y.gorseller) return true;
  try { const g = await gorselDeposu(); if (!g) return false; await g.yaz(y.gorseller); return true; } catch { return false; }
}

/** Yedeği dosyaya indirir; dosya adını döner. */
export async function yedekIndir(): Promise<string> {
  const y = await gorselleriEkle(yedekTopla());
  const ad = `dice-and-hex-yedek-${y.zaman.slice(0, 16).replace(/[T:]/g, '-')}.json`;
  downloadBlob(new Blob([JSON.stringify(y)], { type: 'application/json' }), ad);
  return ad;
}

/** Yazılamayan kayıtları yeniden dener; hepsi yazıldıysa true. */
export function yenidenYaz(d: TamDepo | null = yerelDepo()): boolean {
  for (const k of [...kilitli]) { const ham = d?.getItem(k); kilitli.delete(k); if (ham) tasi(k, ham, d); }
  return [...yazilamayan].map(([k, v]) => yaz(k, v, d)).every(Boolean);
}

// ---- okunamayan kayıtlar ----
export interface Okunamayan extends BozukBaslik { k: string; ham: string }
export function okunamayanlar(d: TamDepo | null = yerelDepo()): Okunamayan[] {
  return Object.entries(oku(d)).flatMap(([k, v]) => {
    if (!k.startsWith(BOZUK)) return [];
    const i = v.indexOf('\n');
    try { return [{ ...(JSON.parse(v.slice(0, i)) as BozukBaslik), k, ham: v.slice(i + 1) }]; } catch { return []; }
  }).sort((a, b) => b.zaman.localeCompare(a.zaman));
}

const ALAN: Record<string, string> = { 'rpg-battle-oda': 'odalar', 'rpg-battle-kampanya': 'kampanyalar', [CANAVAR_KEY]: 'kayitlar' };
const OKUYUCU: Record<string, () => Promise<unknown>> = {
  'rpg-battle-characters': () => import('./storage').then((m) => m.loadCharacters()),
  'rpg-battle-oda': () => import('../oda/store').then((m) => m.loadRooms()),
  'rpg-battle-kampanya': () => import('../oda/kampanyaStore').then((m) => m.kampanyalariOku()),
  [CANAVAR_KEY]: () => import('./bossAtolyeStore').then((m) => m.canavarlarimKimlikleri()),
};
/**
 * Okunamayan kaydı yerine koyup yeniden okutur. Yine okunamıyorsa okuyucu onu geri ayırır (false). Bütün kayıt (liste, keşif) yalnız
 * yerinde yenisi yoksa; öğe, aynı kimlikli öğe yoksa döner.
 */
export async function yenidenOku(o: Okunamayan, d: TamDepo | null = yerelDepo()): Promise<boolean> {
  try {
    if (!d) return false;
    const var0 = d.getItem(o.anahtar), alan = ALAN[o.anahtar];
    let yeni = o.ham;
    if (!o.ad) { if (var0) return false; JSON.parse(o.ham); } else {
      const dosya = var0 ? JSON.parse(var0) as unknown : alan ? {} : [];
      const l = ((alan ? (dosya as Record<string, unknown>)[alan] : dosya) ?? []) as Array<{ id?: unknown }>;
      const x = JSON.parse(o.ham) as { id?: unknown } | null;
      if (l.some((y) => y.id === x?.id)) return false;
      yeni = JSON.stringify(alan ? { ...(dosya as object), [alan]: [...l, x] } : [...l, x]);
    }
    d.setItem(o.anahtar, yeni);
    d.removeItem(o.k);
    await OKUYUCU[o.anahtar]?.();
    return !d.getItem(o.k);
  } catch { return false; }
}
