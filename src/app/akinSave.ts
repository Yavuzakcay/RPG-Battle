/**
 * Görev AKIN: koşu kaydı. Yolculuk kaydıyla aynı kalıp (olay günlüğü, `replayJourney`), kendi anahtarı ve sürümü: Serüven ve
 * Yolculuk kaydına dokunmaz. `ek` günlüğe girmeyen koşu bilgisi (hazır parti, koşu sonunda bir kez yapılanlar).
 */
import { replayJourney } from '../journey/engine';
import { savasNo, savasSayisi } from '../journey/kosu';
import type { JourneyEvent, JourneyState } from '../journey/types';
import { restoreSession, saveBattle } from './battleSave';
import type { Session } from '../ui/session';
import { AKIN_KEY, AKIN_SAVAS_KEY, type AkinOzet } from './akinKayit';
import { tasi, yaz, yerelDepo, type Depo } from './depo';
import { kimlikleriYenile } from './eskiKimlik';

export const AKIN_VERSION = 1;

export interface AkinEk {
  /** Hazır partiyle oynandı: eşya yazılacak karakter yok. */
  hazir?: true;
  /** Savaşı süren durak (savaş kaydı bu durağın). */
  savas?: number;
  /** Sahibine göre güçlü yoldaş çağrıldı: en iyi derece yazılmaz. */
  guclu?: true;
  /** Bu koşuda en iyi derece geçildi. */
  rekor?: true;
  /** Boss yenilince açılan zar teması. */
  zar?: string;
  /** Koşu sonunda verilen eşya. */
  verildi?: { karakter: string; esya: string };
  /** Uzun koşuyu bitirince seçilen ek eşya. */
  ekVerildi?: { karakter: string; esya: string };
}
export interface AkinKayit { events: JourneyEvent[]; state: JourneyState; ek: AkinEk }
interface Dosya { version: number; savedAt: string; events: JourneyEvent[]; ek?: AkinEk; ozet: AkinOzet }

const ozetle = (j: JourneyState): AkinOzet => ({ durak: savasNo(j), uzunluk: savasSayisi(j), zorluk: j.route.kosu?.ozel ?? j.route.kosu?.zorluk ?? j.difficulty, bitti: !!j.result });

export function saveAkin(k: AkinKayit, s: Depo | null = yerelDepo()): boolean {
  const f: Dosya = { version: AKIN_VERSION, savedAt: new Date().toISOString(), events: k.events, ek: k.ek, ozet: ozetle(k.state) };
  return yaz(AKIN_KEY, JSON.stringify(f), s);
}

/** Kayıtlı koşu; yoksa null, okunamıyorsa `bozuk`. */
export function loadAkin(s: Pick<Storage, 'getItem'> = localStorage): AkinKayit | null | 'bozuk' {
  try {
    const raw = s.getItem(AKIN_KEY);
    if (!raw) return null;
    const f = JSON.parse(kimlikleriYenile(raw)) as Dosya;
    const state = f.version === AKIN_VERSION ? replayJourney(f.events) : null;
    return state?.route.kosu ? { events: f.events, state, ek: f.ek ?? {} } : 'bozuk';
  } catch { return 'bozuk'; }
}

export function clearAkin(s: Pick<Storage, 'removeItem'> = localStorage): void {
  try { s.removeItem(AKIN_KEY); s.removeItem(AKIN_SAVAS_KEY); } catch { /* yok */ }
}

/** Okunamayan koşu ve savaşı silinmez, ayrılır (Görev SAGLAMLIK); yerine yeni koşu başlayabilir. */
export function ayirAkin(s: Depo | null = yerelDepo()): void {
  for (const k of [AKIN_KEY, AKIN_SAVAS_KEY]) try { const ham = s?.getItem(k); if (ham) tasi(k, ham, s); } catch { /* depo kapalı */ }
}

/** Durağın süren (ya da bitmiş, henüz işlenmemiş) savaşı; okunamıyorsa ayrılır, durak yeni savaşla başlar. */
export function loadAkinSavas(s: Depo | null = yerelDepo()): Session | null {
  let ham: string | null = null;
  try { ham = s?.getItem(AKIN_SAVAS_KEY) ?? null; } catch { /* depo kapalı */ }
  if (!ham) return null;
  try { const r = restoreSession(ham); if (r.ok) return r.session; } catch { /* aşağıda ayrılır */ }
  tasi(AKIN_SAVAS_KEY, ham, s);
  return null;
}
export function clearAkinSavas(s: Pick<Storage, 'removeItem'> = localStorage): void { try { s.removeItem(AKIN_SAVAS_KEY); } catch { /* yok */ } }
export const saveAkinSavas = (session: Session): boolean => saveBattle(session, undefined, AKIN_SAVAS_KEY);
