/**
 * Görev Y0: yolculuk kaydı. Savaş kaydından ayrı anahtar (`rpg-battle-yolculuk`), kendi sürümü ve yüklenebilir sürüm
 * listesi (`battleSave.ts` kalıbı). Yalnızca olay günlüğü saklanır; durum `replayJourney` ile kurulur. Bulut kaydı Y8.
 */
import { replayJourney } from '../journey/engine';
import type { JourneyEvent, JourneyState } from '../journey/types';
import { jsonOku, kopyaAyir, yaz, yerelDepo, type Depo } from './depo';
import { kimlikleriYenile } from './eskiKimlik';

export const JOURNEY_KEY = 'rpg-battle-yolculuk';
/** Kuyruk 38: 2 — Serüven durumunda hapis/tasma/suç (K36) ve Üst seviye anahtarı; 1 aynen yüklenir (alanlar isteğe bağlı). */
export const JOURNEY_VERSION = 2;
export const LOADABLE_JOURNEY_VERSIONS = [1, 2];

interface JourneyFile { version: number; savedAt: string; events: JourneyEvent[] }

export function saveJourney(events: JourneyEvent[], s: Depo | null = yerelDepo()): void {
  // Kuyruk 31: dosyadaki Serüven günlüğü (`seruven`) korunur.
  const seruven = jsonOku<{ seruven?: unknown }>(JOURNEY_KEY, s)?.seruven;
  const file: JourneyFile & { seruven?: unknown } = { version: JOURNEY_VERSION, savedAt: new Date().toISOString(), events, ...(seruven ? { seruven } : {}) };
  yaz(JOURNEY_KEY, JSON.stringify(file), s);
}

export function loadJourney(s: Depo | null = yerelDepo()): { ok: true; events: JourneyEvent[]; state: JourneyState | null } | { ok: false; error: string } {
  try {
    const raw = s?.getItem(JOURNEY_KEY);
    if (!raw) return { ok: true, events: [], state: null };
    const file = JSON.parse(kimlikleriYenile(raw)) as JourneyFile;
    if (!LOADABLE_JOURNEY_VERSIONS.includes(file.version)) return { ok: false, error: `Yolculuk kaydı sürümü desteklenmiyor (${file.version}).` };
    return { ok: true, events: file.events, state: replayJourney(file.events) };
  } catch {
    // Görev SAGLAMLIK: yeni yolculuk üstüne yazmadan önce ham hâli ayrılır.
    kopyaAyir(JOURNEY_KEY, s);
    return { ok: false, error: 'Yolculuk kaydı okunamadı.' };
  }
}

export function clearJourney(s: Pick<Storage, 'removeItem'> = localStorage): void {
  try { s.removeItem(JOURNEY_KEY); } catch { /* yok */ }
}
