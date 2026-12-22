/**
 * Görev YAKLASMA-163 (kural sürümü 163; DECISIONS.md YAKLASMA-163): yalnız yapay zekâ kararı, tek hata düzeltmesi:
 * çok altıgenli düşmana yaklaşma alanı (`ai/climbAi.ts` `foeField`) çapa altıgeninin komşularından değil gövdenin
 * komşularından başlar. Eskiden Huge/Gargantuan düşmanın çapa komşuları gövdenin içinde kaldığı için alan boş çıkıyor,
 * düşman "erişilemez" görünüyor, iki taraf da yerinde bekleyip savaş tur sınırına takılıyordu (Gammanite, Fighter tohum 51).
 * Tek altıgenli düşmanda gövde = çapa, 163 = 162. 162 ve altı kayıt/replay aynen. Tek sabit.
 */
import type { BattleState } from './types';
import { ruleVersion } from './ruleVersion';

export const YAKLASMA163_VERSION = 163;
export const yaklasma163On = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => !!s && ruleVersion(s) >= YAKLASMA163_VERSION;
