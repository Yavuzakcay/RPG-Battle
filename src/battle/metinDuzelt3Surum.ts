/**
 * Görev METIN-DUZELT PR C (kural sürümü 203; DECISIONS.md METIN-DUZELT PR C). Tek sabit, yaprak modül: Judgment Breath ve Ten Seals
 * Breath'in sütun kipi, Magic Resistance'ın Legendary Resistance'tan önce sayılması, Sarsan Yankı'nın sayımı. 202 ve altı (eski
 * kayıt, replay) aynen. Uyum koşulu (`src/rules/takmaKosulu.ts`) ve kart metinleri sürümsüz.
 */
import type { BattleState } from './types';

export const METIN_DUZELT3_VERSION = 203;
export const metinDuzelt3On = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= METIN_DUZELT3_VERSION;
