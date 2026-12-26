/**
 * Görev METIN-DUZELT PR E (kural sürümü 206; DECISIONS.md METIN-DUZELT PR E). Tek sabit, yaprak modül: Shove'un itmesi, yakalayanın
 * sürüklemesi ve Telekinesis itilme korumasına bakar (`itmeKoruma.ts`). 205 ve altı (eski kayıt, replay) aynen.
 */
import type { BattleState } from './types';

export const ITME_KORUMA_VERSION = 206;
export const itmeKorumaOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= ITME_KORUMA_VERSION;
