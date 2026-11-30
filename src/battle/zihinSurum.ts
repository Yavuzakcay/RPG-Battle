/**
 * Görev ZIHIN-ATLAMA-1 (kural sürümü 116; DECISIONS.md "ZIHIN-ATLAMA-1"): boss profilinin `zihinAtlama` alanı (zincirli zihin
 * atlama, boş beden, cübbe kaçınması). Motor `zihinAtlama.ts`, yaprak sorgular `zihinCore.ts`. 115 ve altı (eski kayıt, replay,
 * sim imzaları) aynen: komut reddedilir, profildeki alan okunmaz. Tek sabit; yaprak modül.
 */
import type { BattleState } from './types';

export const ZIHIN_VERSION = 116;
export const zihinOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= ZIHIN_VERSION;
/**
 * Görev MORA-CUBBE-VE-DENGE (kural sürümü 117; DECISIONS.md): açılış hamlesi (profilde `zihinAtlama.acilis`): savaş başında, ilk turdan
 * önce bonus eylemle zihin atlama (`zihinAtlama.ts` `mindOpeningEvents`). 116 ve altı aynen: alan okunmaz.
 */
export const ZIHIN_ACILIS_VERSION = 117;
export const zihinAcilisOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= ZIHIN_ACILIS_VERSION;
