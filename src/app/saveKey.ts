/** Kayıtlı savaşın depolama anahtarı ve var mı denetimi: savaş motorunu yüklemeden (giriş ekranı, ana parça). */
export const SAVE_KEY = 'rpg-battle-save';

/**
 * Kayıt sürümü ve yüklenebilen sürümler (açıklamaları `battleSave.ts`'te). KAYIT-41: giriş ekranı kaydı motoru yüklemeden
 * denetleyebilsin diye burada (ana parça); `battleSave.ts` yeniden dışa aktarır. Yüklenebilen liste 3'ten güncel sürüme
 * kesintisiz olmalı (`src/app/kayitSurumleri.test.ts` denetler).
 */
export const SAVE_VERSION = 44;
export const LOADABLE_VERSIONS: readonly number[] = Array.from({ length: SAVE_VERSION - 2 }, (_, i) => i + 3);

type Store = Pick<Storage, 'getItem'>;
const store = (): Store | null => {
  try { return typeof localStorage === 'undefined' ? null : localStorage; } catch { return null; }
};

export function hasSavedBattle(s: Store | null = store()): boolean {
  try { return !!s?.getItem(SAVE_KEY); } catch { return false; }
}

/** Görev M1: kayıtlı savaşın kısa özeti (giriş ekranı kartı): harita, varyant, tur, kayıt zamanı. Motor yüklenmez. */
export interface SaveSummary { mapId?: string; variantId?: string; round: number; savedAt?: string }

export function savedBattleSummary(s: Store | null = store()): SaveSummary | null {
  try {
    const raw = s?.getItem(SAVE_KEY);
    if (!raw) return null;
    const file = JSON.parse(raw) as { savedAt?: string; events?: Array<{ type?: string; round?: number; state?: { round?: number; map?: { id?: string; variantId?: string } } }> };
    const events = file.events ?? [];
    const first = events[0]?.state;
    let round = first?.round ?? 1;
    for (const e of events) if (e.type === 'turn_ended' && typeof e.round === 'number') round = Math.max(round, e.round);
    return { ...(first?.map?.id ? { mapId: first.map.id } : {}), ...(first?.map?.variantId ? { variantId: first.map.variantId } : {}), round, ...(file.savedAt ? { savedAt: file.savedAt } : {}) };
  } catch {
    return null;
  }
}

/**
 * KAYIT-41: kayıtlı savaşın açılıp açılamayacağının ucuz ön denetimi (motor yüklenmez, olaylar oynatılmaz).
 * `yeni`: kayıt bu uygulamadan yeni bir sürümle yazılmış (eski uygulama ya da önbellekteki eski sayfa); `eski`: artık
 * yüklenmeyen sürüm; `bozuk`: JSON değil ya da olay günlüğü boş. Oynatma hatası yalnız yüklerken anlaşılır (`loadBattle`).
 */
export type SaveCheck = { durum: 'yok' } | { durum: 'tamam' } | { durum: 'yeni' | 'eski'; surum: number } | { durum: 'bozuk' };

export function savedBattleCheck(s: Store | null = store()): SaveCheck {
  let raw: string | null | undefined;
  try { raw = s?.getItem(SAVE_KEY); } catch { return { durum: 'yok' }; }
  if (!raw) return { durum: 'yok' };
  let file: { version?: unknown; events?: unknown };
  try { file = JSON.parse(raw) as typeof file; } catch { return { durum: 'bozuk' }; }
  if (!file || typeof file !== 'object') return { durum: 'bozuk' };
  const v = file.version;
  if (typeof v !== 'number' || !Number.isInteger(v)) return { durum: 'bozuk' };
  if (v > SAVE_VERSION) return { durum: 'yeni', surum: v };
  if (!LOADABLE_VERSIONS.includes(v)) return { durum: 'eski', surum: v };
  if (!Array.isArray(file.events) || file.events.length === 0) return { durum: 'bozuk' };
  return { durum: 'tamam' };
}

/** KAYIT-41: kayıtlı savaşı siler (giriş ekranındaki "Kaydı sil"). */
export function clearSavedBattle(s: Pick<Storage, 'removeItem'> | null = typeof localStorage === 'undefined' ? null : localStorage): boolean {
  try { s?.removeItem(SAVE_KEY); return !!s; } catch { return false; }
}

/**
 * Görev KADRO-YEDEK: kayıtlı savaş sürüyor mu (açılabilen ve bitmemiş kayıt). Kadro durumu savaş sürerken değişmez. Kayıt bir kez
 * okunur: olay günlüğü büyük olabilir, çağıran sonucu saklar.
 */
export function savedBattleActive(s: Store | null = store()): boolean {
  if (savedBattleCheck(s).durum !== 'tamam') return false;
  try { return !(JSON.parse(s?.getItem(SAVE_KEY) ?? '') as { events: Array<{ type?: string }> }).events.some((e) => e.type === 'battle_finished'); } catch { return false; }
}
