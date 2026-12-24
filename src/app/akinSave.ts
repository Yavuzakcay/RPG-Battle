/**
 * Görev AKIN: koşu kaydı. Yolculuk kaydıyla aynı kalıp (olay günlüğü, `replayJourney`), kendi anahtarı ve sürümü: Serüven ve
 * Yolculuk kaydına dokunmaz. `ek` günlüğe girmeyen koşu bilgisi (hazır parti, koşu sonunda bir kez yapılanlar).
 */
import { replayJourney } from '../journey/engine';
import type { JourneyEvent, JourneyState } from '../journey/types';
import { restoreSession, saveBattle } from './battleSave';
import type { Session } from '../ui/session';
import { AKIN_KEY, AKIN_SAVAS_KEY, type AkinOzet } from './akinKayit';

export const AKIN_VERSION = 1;

export interface AkinEk {
  /** Hazır partiyle oynandı: eşya yazılacak karakter yok. */
  hazir?: true;
  /** Savaşı süren durak (savaş kaydı bu durağın). */
  savas?: number;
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

/** Kazanılan savaş sayısı. */
export const kazanilan = (j: JourneyState): number => (j.result === 'won' ? j.route.stops.length : j.stop + (j.stopDone && !j.result ? 1 : 0));

const ozetle = (j: JourneyState): AkinOzet => ({ durak: j.stop + 1, uzunluk: j.route.stops.length, zorluk: j.difficulty, bitti: !!j.result });

export function saveAkin(k: AkinKayit, s: Pick<Storage, 'setItem'> = localStorage): boolean {
  const f: Dosya = { version: AKIN_VERSION, savedAt: new Date().toISOString(), events: k.events, ek: k.ek, ozet: ozetle(k.state) };
  try { s.setItem(AKIN_KEY, JSON.stringify(f)); return true; } catch { return false; }
}

/** Kayıtlı koşu; yoksa null, okunamıyorsa `bozuk`. */
export function loadAkin(s: Pick<Storage, 'getItem'> = localStorage): AkinKayit | null | 'bozuk' {
  try {
    const raw = s.getItem(AKIN_KEY);
    if (!raw) return null;
    const f = JSON.parse(raw) as Dosya;
    const state = f.version === AKIN_VERSION ? replayJourney(f.events) : null;
    return state?.route.kosu ? { events: f.events, state, ek: f.ek ?? {} } : 'bozuk';
  } catch { return 'bozuk'; }
}

export function clearAkin(s: Pick<Storage, 'removeItem'> = localStorage): void {
  try { s.removeItem(AKIN_KEY); s.removeItem(AKIN_SAVAS_KEY); } catch { /* yok */ }
}

/** Durağın süren (ya da bitmiş, henüz işlenmemiş) savaşı. */
export function loadAkinSavas(s: Pick<Storage, 'getItem'> = localStorage): Session | null {
  try { const r = restoreSession(s.getItem(AKIN_SAVAS_KEY)); return r.ok ? r.session : null; } catch { return null; }
}
export function clearAkinSavas(s: Pick<Storage, 'removeItem'> = localStorage): void { try { s.removeItem(AKIN_SAVAS_KEY); } catch { /* yok */ } }
export const saveAkinSavas = (session: Session): boolean => saveBattle(session, undefined, AKIN_SAVAS_KEY);
