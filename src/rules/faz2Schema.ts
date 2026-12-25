/**
 * Görev KATALOG-F0: canavar kaydındaki `faz2` (yarı can fazı) bloğunun doğrulaması. Saf; bilinmeyen alan, yanlış tür ve
 * geçersiz zar reddedilir. Veri yükleyici (KATALOG-1 F Aşama 2) ve testler kullanır.
 */
import { parseDice } from './dice';

const LISTS = ['direncEkle', 'direncKaldir', 'zayiflikEkle', 'zayiflikKaldir', 'bagisiklikEkle', 'bagisiklikKaldir'] as const;
const DICE = ['geciciCan', 'saldiri', 'hasar'] as const;
const KNOWN = new Set<string>(['esik', 'ac', 'hasarTuru', 'nefesDoldur', 'nefesAlan', 'efsaneviEk', 'not', 'notEski', ...LISTS, ...DICE]);

const diceOk = (v: unknown): boolean => {
  if (typeof v === 'number') return Number.isFinite(v);
  if (typeof v !== 'string') return false;
  try { parseDice(v); return true; } catch { return false; }
};

/** Görev BOSS-ATOLYESI (A3): çok fazlı geçişin ek alanları. */
const FAZ_EXTRA = new Set<string>(['gorsel', 'hiz', 'buyusuzSilah', 'buyuSeviyeBagisik']);
/** En çok faz geçişi (toplam 4 faz: başlangıç + 3). */
export const FAZ_MAX = 3;

/** Hatalar (boş liste: geçerli). `where`: hata metnindeki konum (canavar kimliği). */
export function faz2Errors(block: unknown, where = 'faz2'): string[] {
  return blockErrors(block, where, false);
}

/** Görev BOSS-ATOLYESI (A1): `bagisik` ya da `direnc`. */
export function buyusuzSilahErrors(v: unknown, where = 'buyusuzSilah'): string[] {
  return v === 'bagisik' || v === 'direnc' ? [] : [`${where}: "bagisik" ya da "direnc" olmalı`];
}

/** Görev BOSS-ATOLYESI (A2): 0–9 tam sayı (0 = yalnız cantrip). */
export function buyuSeviyeErrors(v: unknown, where = 'buyuSeviyeBagisik'): string[] {
  return Number.isInteger(v) && (v as number) >= 0 && (v as number) <= 9 ? [] : [`${where}: 0–9 tam sayı olmalı`];
}

/**
 * Görev BOSS-ATOLYESI (A3): faz listesi (1–3 geçiş; eşikler azalan sırayla). `gorselOk`: görsel değeri geçerli mi (anahtar, yol
 * ya da data URL; çağıran verir, kural modülü veri dosyasını bilmez).
 */
export function fazlarErrors(list: unknown, where = 'fazlar', gorselOk?: (g: string) => boolean): string[] {
  if (!Array.isArray(list) || list.length < 1 || list.length > FAZ_MAX) return [`${where}: 1–${FAZ_MAX} geçişlik liste olmalı`];
  const out: string[] = [];
  let prev = 1;
  list.forEach((b, i) => {
    const w = `${where}[${i}]`;
    out.push(...blockErrors(b, w, true));
    const x = (b ?? {}) as Record<string, unknown>;
    const e = typeof x.esik === 'number' ? x.esik : 0.5;
    if (e >= prev) out.push(`${w}.esik: bir önceki fazın eşiğinden küçük olmalı`);
    prev = e;
    if (x.gorsel !== undefined && (typeof x.gorsel !== 'string' || !x.gorsel || (gorselOk && !gorselOk(x.gorsel)))) out.push(`${w}.gorsel: bilinmeyen görsel`);
    if (x.hiz !== undefined && !(Number.isInteger(x.hiz) && (x.hiz as number) % 5 === 0 && Math.abs(x.hiz as number) <= 120)) out.push(`${w}.hiz: −120..120, 5'in katı olmalı`);
    if (x.buyusuzSilah !== undefined && x.buyusuzSilah !== 'yok') out.push(...buyusuzSilahErrors(x.buyusuzSilah, `${w}.buyusuzSilah`).map((m) => m.replace('olmalı', 'ya da "yok" olmalı')));
    if (x.buyuSeviyeBagisik !== undefined && x.buyuSeviyeBagisik !== null) out.push(...buyuSeviyeErrors(x.buyuSeviyeBagisik, `${w}.buyuSeviyeBagisik`).map((m) => m.replace('olmalı', 'ya da null olmalı')));
  });
  return out;
}

function blockErrors(block: unknown, where: string, faz: boolean): string[] {
  if (!block || typeof block !== 'object' || Array.isArray(block)) return [`${where}: nesne olmalı`];
  const b = block as Record<string, unknown>;
  const out: string[] = [];
  for (const k of Object.keys(b)) if (!KNOWN.has(k) && !(faz && FAZ_EXTRA.has(k))) out.push(`${where}: bilinmeyen alan "${k}"`);
  if (b.esik !== undefined && !(typeof b.esik === 'number' && b.esik > 0 && b.esik < 1)) out.push(`${where}.esik: 0 ile 1 arasında olmalı`);
  for (const k of DICE) if (b[k] !== undefined && !diceOk(b[k])) out.push(`${where}.${k}: sayı ya da zar ifadesi olmalı`);
  if (b.ac !== undefined && !Number.isInteger(b.ac)) out.push(`${where}.ac: tam sayı olmalı`);
  if (b.efsaneviEk !== undefined && !(Number.isInteger(b.efsaneviEk) && (b.efsaneviEk as number) >= 0)) out.push(`${where}.efsaneviEk: 0 ya da pozitif tam sayı olmalı`);
  if (b.nefesAlan !== undefined && !(typeof b.nefesAlan === 'number' && b.nefesAlan >= 1 && b.nefesAlan <= 3)) out.push(`${where}.nefesAlan: 1 ile 3 arasında olmalı`);
  if (b.nefesDoldur !== undefined && typeof b.nefesDoldur !== 'boolean') out.push(`${where}.nefesDoldur: true/false olmalı`);
  if (b.hasarTuru !== undefined && typeof b.hasarTuru !== 'string') out.push(`${where}.hasarTuru: metin olmalı`);
  for (const k of LISTS) if (b[k] !== undefined && !(Array.isArray(b[k]) && (b[k] as unknown[]).every((x) => typeof x === 'string'))) out.push(`${where}.${k}: metin listesi olmalı`);
  if (b.not !== undefined) {
    const n = b.not as Record<string, unknown> | null;
    if (!n || typeof n !== 'object' || typeof n.tr !== 'string' || typeof n.en !== 'string') out.push(`${where}.not: { tr, en } olmalı`);
  }
  if (b.notEski !== undefined) {
    const n = b.notEski as Record<string, unknown> | null;
    if (!b.not || !n || typeof n !== 'object' || !Number.isInteger(n.surum) || typeof n.tr !== 'string' || typeof n.en !== 'string') out.push(`${where}.notEski: { surum, tr, en } olmalı (\`not\` ile birlikte)`);
  }
  return out;
}
