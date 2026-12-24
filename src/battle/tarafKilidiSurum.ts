/**
 * Kural sürümü 175 (Görev TARAF-KILIDI; DECISIONS.md): bir tarafın ayakta ve özgür üyesi kalmamışsa, karşı tarafın yönettiği her üyesi
 * kendi turunun sonunda o yönetim etkisinin kurtarmasını yeniden atar (`tarafKilidi.ts`). 174 ve altında savaş iki tarafın da boş geçtiği
 * turlarla kilitleniyordu (Dominate, Charm Person) ya da hemen bitiyordu (zihin atlama). 174 ve altı kayıt/replay aynen. 177+ (OZGUR-UYE):
 * ek kurtarma yok, savaş biter (`s177Surum.ts`): kural yalnız 175–176'da.
 */
import type { BattleState } from './types';
import { ruleVersion } from './ruleVersion';
import { ozgurUyeOn } from './s177Surum';

export const TARAF_KILIDI_VERSION = 175;
export const tarafKilidiOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => !!s && ruleVersion(s) >= TARAF_KILIDI_VERSION && !ozgurUyeOn(s);
/** Yeniden kurtarmanın `save_resolved` etiketi: bu önek + etkinin adı (günlükte nedeniyle yazılır, `src/ui/log.ts` `saveLabel`). */
export const TARAF_KILIDI_LABEL = 'Taraf kilidi: ';
