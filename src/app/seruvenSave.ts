/**
 * Kuyruk 31: Serüven kaydı. Yolculuk kaydının (`rpg-battle-yolculuk`, sürüm 1) dosyasına isteğe bağlı `seruven` alanı
 * (Serüven olay günlüğü); yolculuk olayları aynen kalır, eski kayıtlar Serüven'siz açılır. Savaş kaydı (v20) değişmez.
 */
import { jsonOku, kopyaAyir, yaz, yerelDepo, type Depo } from './depo';
import { JOURNEY_KEY, JOURNEY_VERSION } from './journeySave';
import { replaySeruven, type SeruvenEvent, type SeruvenState } from '../journey/seruven';

interface FileShape { version: number; savedAt: string; events: unknown[]; seruven?: SeruvenEvent[] }

const read = (s: Depo | null): FileShape | null => jsonOku<FileShape>(JOURNEY_KEY, s);

export function saveSeruven(events: SeruvenEvent[], s: Depo | null = yerelDepo()): void {
  const cur = read(s);
  const file: FileShape = { version: cur?.version ?? JOURNEY_VERSION, savedAt: new Date().toISOString(), events: cur?.events ?? [], seruven: events };
  yaz(JOURNEY_KEY, JSON.stringify(file), s);
}

export function loadSeruven(s: Depo | null = yerelDepo()): { events: SeruvenEvent[]; state: SeruvenState | null } {
  const file = read(s);
  const events = Array.isArray(file?.seruven) ? file.seruven : [];
  try { return { events, state: replaySeruven(events) }; } catch { kopyaAyir(JOURNEY_KEY, s); return { events: [], state: null }; }
}

export function clearSeruven(s: Depo | null = yerelDepo()): void { saveSeruven([], s); }
