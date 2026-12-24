/**
 * Görev TESLIM (kural sürümü 182; ev kuralı, kullanıcı kararı; DECISIONS.md TESLIM). Tek sabit, yaprak modül: Game Master bir
 * düşmanı teslim olmuş sayar. Teslim olan haritadan çıkar (`offFloor: 'teslim'`), sırası atlanır, tarafını ayakta tutmaz.
 * Komut yalnız bu sürümden beri; 181 ve altı kayıt/replay aynen.
 */
import type { BattleState, Combatant } from './types';

export const TESLIM_VERSION = 182;
export const teslimOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= TESLIM_VERSION;
export const TESLIM_FLOOR = 'teslim';
export const teslimOldu = (c: Pick<Combatant, 'offFloor'> | undefined): boolean => c?.offFloor === TESLIM_FLOOR;
export type TeslimKarari = 'bagisla' | 'esir' | 'oldur';
export const TESLIM_KARARLARI: readonly TeslimKarari[] = ['bagisla', 'esir', 'oldur'];
