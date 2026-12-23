/**
 * Kural sürümü 175 (Görev TARAF-KILIDI; DECISIONS.md): bir tarafın ayakta ve özgür üyesi kalmamışsa, karşı tarafın yönettiği her üyesi
 * kendi turunun sonunda o yönetim etkisinin kurtarmasını yeniden atar (`tarafKilidi.ts`). 174 ve altında savaş iki tarafın da boş geçtiği
 * turlarla kilitleniyordu (Dominate, Charm Person) ya da hemen bitiyordu (zihin atlama). 174 ve altı kayıt/replay aynen. Tek sabit.
 */
import type { BattleState } from './types';
import { ruleVersion } from './ruleVersion';

export const TARAF_KILIDI_VERSION = 175;
export const tarafKilidiOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => !!s && ruleVersion(s) >= TARAF_KILIDI_VERSION;
/** Yeniden kurtarmanın `save_resolved` etiketi: bu önek + etkinin adı (günlükte nedeniyle yazılır, `src/ui/log.ts` `saveLabel`). */
export const TARAF_KILIDI_LABEL = 'Taraf kilidi: ';
