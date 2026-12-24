/**
 * Kural sürümü 180 (DECISIONS.md HARIS-ESYA). Tek sabit, yaprak modül:
 * - Use Magic Device (SRD 5.2.1, Thief 13; oyuncular dahil): dört uyum hakkı (`src/rules/stats.ts` `maxAttuned`; 179 ve altında
 *   kurulan savaşçıda 3: `CharacterSheet.uyumEski`) ve yük koruma zarının bütün yük harcayan eşya güçlerinde atılması
 *   (`yukKoruma.ts`; eskiden yalnız yüklü eşyadan büyüde).
 * - Yapay zekâ (yalnız boss tabanlı kâğıt): eşyayla ışınlanma ve gölge adımı (`ai/esyaAi.ts`).
 * 179 ve altı kayıt/replay aynen.
 */
import type { BattleState } from './types';

export const ESYA180_VERSION = 180;
export const esya180On = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= ESYA180_VERSION;
