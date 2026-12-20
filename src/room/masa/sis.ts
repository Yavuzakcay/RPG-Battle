/**
 * Görev ODA-8d: savaş sisi (ODA-TASARIM.md §11.5). Saf: React/DOM/i18n yok; motoru yalnız okur.
 *
 * Yalnız görünüm katmanı: yapay zekâ, görüş hattı, hedefleme, Algı ve alan önizlemesi sisi bilmez; savaş durumuna,
 * olaylara, replay'e ve savaş kaydına girmez. Game Master harita başına (anahtar `<kimlik>:<varyant>:<ızgara>[:m]`) alan
 * açar/kapatır. Oyuncu cihazına yalnız **oynanan haritanın açık altıgenleri** gider (bit dizisi, base64); kapalı
 * kalan bölgenin hiçbir masa verisi (GM'in öbür haritalardaki sisleri dahil) gönderilmez.
 *
 * Bit sırası haritanın ızgara dizini: `satır × sütun + sütun` (`tiles[satır][sütun]`).
 */
import type { BattleState } from '../../battle/types';

/** Bir haritanın sis kaydı (Game Master cihazında; canlı kayda girer). */
export interface SisKaydi {
  haritaAnahtari: string;
  sutun: number;
  satir: number;
  /** Açık altıgenlerin bit dizisi (base64). */
  acik: string;
  /** Sis bu haritada açık mı (kapalıysa oyuncu her yeri görür). */
  etkin: boolean;
}

/** Oyuncu cihazına giden görünüm: yalnız açık altıgenler. */
export interface SisGorunumu {
  haritaAnahtari: string;
  sutun: number;
  satir: number;
  acik: string;
}

/** En büyük harita 62×31 (1922 altıgen); pay bırakılır. */
export const SIS_ALTIGEN_AZAMI = 4096;
/** Tek `sis_fark` iletisinde en çok altıgen. */
export const SIS_FARK_AZAMI = SIS_ALTIGEN_AZAMI;
/** Anahtar uzunluğu sınırı (kimlik + varyant + ızgara). */
export const SIS_ANAHTAR_AZAMI = 160;

/** Savaşın harita anahtarı; harita yoksa null. Aynalı oynanan harita ayrı anahtar (altıgenin altındaki zemin başka). */
export function haritaAnahtari(state: Pick<BattleState, 'map'> | null | undefined): string | null {
  const m = state?.map;
  if (!m?.id) return null;
  return `${m.id}:${m.variantId ?? ''}:${m.izgara ?? 1}${m.mirrored ? ':m' : ''}`;
}

/** Savaş haritasının ızgara boyutu. */
export function haritaBoyutu(state: Pick<BattleState, 'map'> | null | undefined): { sutun: number; satir: number } | null {
  const tiles = state?.map?.tiles;
  if (!tiles?.length) return null;
  return { sutun: tiles[0]?.length ?? 0, satir: tiles.length };
}

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function b64Yaz(b: Uint8Array): string {
  let s = '';
  for (let i = 0; i < b.length; i += 3) {
    const n = ((b[i] ?? 0) << 16) | ((b[i + 1] ?? 0) << 8) | (b[i + 2] ?? 0);
    s += B64[(n >> 18) & 63]! + B64[(n >> 12) & 63]! + (i + 1 < b.length ? B64[(n >> 6) & 63]! : '=') + (i + 2 < b.length ? B64[n & 63]! : '=');
  }
  return s;
}

function b64Oku(s: string, bayt: number): Uint8Array | null {
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(s) || s.length % 4 !== 0) return null;
  const out = new Uint8Array(bayt);
  let j = 0;
  for (let i = 0; i < s.length; i += 4) {
    const v = [0, 1, 2, 3].map((k) => (s[i + k] === '=' ? 0 : B64.indexOf(s[i + k]!)));
    const n = (v[0]! << 18) | (v[1]! << 12) | (v[2]! << 6) | v[3]!;
    for (const x of [(n >> 16) & 255, (n >> 8) & 255, n & 255]) { if (j < bayt) out[j] = x; j++; }
  }
  return Math.ceil(bayt / 3) * 4 === s.length ? out : null;
}

const baytSayisi = (sutun: number, satir: number): number => Math.ceil((sutun * satir) / 8);

/** Bit dizisini çözer (boyut uymazsa null). */
export function bitleriOku(k: Pick<SisKaydi, 'acik' | 'sutun' | 'satir'>): Uint8Array | null {
  return b64Oku(k.acik, baytSayisi(k.sutun, k.satir));
}

export const bitleriYaz = b64Yaz;

/** Hepsi kapalı (ya da hepsi açık) yeni kayıt. */
export function yeniSis(haritaAnahtari: string, sutun: number, satir: number, etkin = true, hepsiAcik = false): SisKaydi {
  const b = new Uint8Array(baytSayisi(sutun, satir));
  if (hepsiAcik) for (let i = 0; i < sutun * satir; i++) b[i >> 3]! |= 1 << (i & 7);
  return { haritaAnahtari, sutun, satir, acik: b64Yaz(b), etkin };
}

export const altigenDizini = (k: Pick<SisKaydi, 'sutun'>, h: { col: number; row: number }): number => h.row * k.sutun + h.col;
export const dizindenAltigen = (k: Pick<SisKaydi, 'sutun'>, i: number): { col: number; row: number } => ({ col: i % k.sutun, row: Math.floor(i / k.sutun) });

const gecerliDizin = (k: Pick<SisKaydi, 'sutun' | 'satir'>, i: number): boolean => Number.isInteger(i) && i >= 0 && i < k.sutun * k.satir;

/**
 * Altıgenleri açar/kapatır. Dönüş: yeni kayıt ve **gerçekten** değişen dizinler (değişen yoksa aynı kayıt döner).
 * Aynı dizin iki listede ise kapatma kazanır.
 */
export function sisDegistir(k: SisKaydi, ac: readonly number[], kapa: readonly number[]): { kayit: SisKaydi; ac: number[]; kapa: number[] } {
  const b = bitleriOku(k);
  if (!b) return { kayit: k, ac: [], kapa: [] };
  const acilan: number[] = [], kapanan: number[] = [];
  const kapaSet = new Set(kapa.filter((i) => gecerliDizin(k, i)));
  for (const i of new Set(ac)) {
    if (!gecerliDizin(k, i) || kapaSet.has(i)) continue;
    if (!(b[i >> 3]! & (1 << (i & 7)))) { b[i >> 3]! |= 1 << (i & 7); acilan.push(i); }
  }
  for (const i of kapaSet) if (b[i >> 3]! & (1 << (i & 7))) { b[i >> 3]! &= ~(1 << (i & 7)); kapanan.push(i); }
  if (!acilan.length && !kapanan.length) return { kayit: k, ac: [], kapa: [] };
  return { kayit: { ...k, acik: b64Yaz(b) }, ac: acilan.sort((x, y) => x - y), kapa: kapanan.sort((x, y) => x - y) };
}

/** Açık altıgenlerin dizinleri. */
export function acikDizinler(k: Pick<SisKaydi, 'acik' | 'sutun' | 'satir'>): number[] {
  const b = bitleriOku(k);
  if (!b) return [];
  const out: number[] = [];
  for (let i = 0; i < k.sutun * k.satir; i++) if (b[i >> 3]! & (1 << (i & 7))) out.push(i);
  return out;
}

/** Kapalı (sisli) altıgenlerin `"sütun,satır"` kümesi (çizim ve jeton süzgeci). */
export function sisliAltigenler(k: Pick<SisKaydi, 'acik' | 'sutun' | 'satir'>): Set<string> {
  const b = bitleriOku(k);
  const out = new Set<string>();
  for (let i = 0; i < k.sutun * k.satir; i++) if (!b || !(b[i >> 3]! & (1 << (i & 7)))) out.add(`${i % k.sutun},${Math.floor(i / k.sutun)}`);
  return out;
}

/** Oyuncuya giden görünüm (yalnız açık altıgenler; sis kapalıysa null). */
export function sisGorunumu(k: SisKaydi | null | undefined): SisGorunumu | null {
  if (!k || !k.etkin) return null;
  return { haritaAnahtari: k.haritaAnahtari, sutun: k.sutun, satir: k.satir, acik: k.acik };
}

/** Oyuncu tarafında farkı uygular (anahtar uymazsa ya da görünüm yoksa değişmez). */
export function farkiUygula(g: SisGorunumu | null, haritaAnahtariF: string, ac: readonly number[], kapa: readonly number[]): SisGorunumu | null {
  if (!g || g.haritaAnahtari !== haritaAnahtariF) return g;
  const { kayit } = sisDegistir({ ...g, etkin: true }, ac, kapa);
  return { haritaAnahtari: kayit.haritaAnahtari, sutun: kayit.sutun, satir: kayit.satir, acik: kayit.acik };
}

/** Fırça: merkezden `yaricap` altıgen içindeki ızgara dizinleri (odd-q, düz tepeli). */
export function fircaDizinleri(k: Pick<SisKaydi, 'sutun' | 'satir'>, merkez: { col: number; row: number }, yaricap: number): number[] {
  const kup = (h: { col: number; row: number }) => { const x = h.col; const z = h.row - (h.col - (h.col & 1)) / 2; return { x, z, y: -x - z }; };
  const m = kup(merkez);
  const out: number[] = [];
  for (let col = Math.max(0, merkez.col - yaricap); col <= Math.min(k.sutun - 1, merkez.col + yaricap); col++) {
    for (let row = Math.max(0, merkez.row - yaricap - 1); row <= Math.min(k.satir - 1, merkez.row + yaricap + 1); row++) {
      const c = kup({ col, row });
      if (Math.max(Math.abs(c.x - m.x), Math.abs(c.y - m.y), Math.abs(c.z - m.z)) <= yaricap) out.push(row * k.sutun + col);
    }
  }
  return out;
}

/** Dikdörtgen: iki köşe altıgeni arasındaki (sütun/satır aralığı) dizinler. */
export function dikdortgenDizinleri(k: Pick<SisKaydi, 'sutun' | 'satir'>, a: { col: number; row: number }, b: { col: number; row: number }): number[] {
  const out: number[] = [];
  const c0 = Math.max(0, Math.min(a.col, b.col)), c1 = Math.min(k.sutun - 1, Math.max(a.col, b.col));
  const r0 = Math.max(0, Math.min(a.row, b.row)), r1 = Math.min(k.satir - 1, Math.max(a.row, b.row));
  for (let row = r0; row <= r1; row++) for (let col = c0; col <= c1; col++) out.push(row * k.sutun + col);
  return out;
}

const tamSayi = (v: unknown, enAz: number, enCok: number): boolean => typeof v === 'number' && Number.isInteger(v) && v >= enAz && v <= enCok;

/** Görünüm doğrulaması (protokol ve canlı kayıt). */
export function sisGorunumuMu(v: unknown): v is SisGorunumu {
  if (!v || typeof v !== 'object') return false;
  const g = v as Record<string, unknown>;
  if (typeof g.haritaAnahtari !== 'string' || !g.haritaAnahtari || g.haritaAnahtari.length > SIS_ANAHTAR_AZAMI) return false;
  if (!tamSayi(g.sutun, 1, SIS_ALTIGEN_AZAMI) || !tamSayi(g.satir, 1, SIS_ALTIGEN_AZAMI)) return false;
  if ((g.sutun as number) * (g.satir as number) > SIS_ALTIGEN_AZAMI) return false;
  return typeof g.acik === 'string' && !!bitleriOku(g as unknown as SisGorunumu);
}

export const sisKaydiMi = (v: unknown): v is SisKaydi => sisGorunumuMu(v) && typeof (v as SisKaydi).etkin === 'boolean';

/** Dizin listesi doğrulaması (`sis_fark`). */
export const dizinListesiMi = (v: unknown): v is number[] =>
  Array.isArray(v) && v.length <= SIS_FARK_AZAMI && v.every((i) => tamSayi(i, 0, SIS_ALTIGEN_AZAMI - 1));
