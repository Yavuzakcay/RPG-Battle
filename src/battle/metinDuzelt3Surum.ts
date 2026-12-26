/**
 * Görev METIN-DUZELT PR C (kural sürümü 203; DECISIONS.md METIN-DUZELT PR C). Tek sabit, yaprak modül: Judgment Breath ve Ten Seals
 * Breath'in sütun kipi, Magic Resistance'ın Legendary Resistance'tan önce sayılması, Sarsan Yankı'nın sayımı. 202 ve altı (eski
 * kayıt, replay) aynen. Uyum koşulu (`src/rules/takmaKosulu.ts`) ve kart metinleri sürümsüz.
 */
import type { BattleState, Combatant } from './types';

export const METIN_DUZELT3_VERSION = 203;
export const metinDuzelt3On = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= METIN_DUZELT3_VERSION;

/**
 * Hem Legendary Resistance'ı hem belli kurtarmalarda avantajı (`saveAdvAgainst`: Magic Resistance, Fey Ancestry…) olan savaşçı (203+
 * `lrSonra` işareti: savaş başında `create.ts`, sonra `syncAuras`): önce avantajlı zar, tutmazsa hak harcanır (`effectDice.ts`).
 */
export const lrSonraOf = (c: Combatant): boolean => c.resources.legendaryResistance !== undefined
  && (!!c.traits?.includes('greater-magic-resistance') || !!c.effects?.some((e) => e.saveAdvAgainst?.length));
