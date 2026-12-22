/**
 * Kural sürümü 170 (DECISIONS.md YZ-BAGISIKLIK; 167 ve 168 başka işlere ayrıldı): yalnız yapay zekâ kararı, iki taraf.
 * - Hedefin bağışık olduğu, 0 hasar verecek ve başka etkisi olmayan saldırı aday sayılmaz (`ai/bagisik170.ts` `bosSaldiri`).
 * - Aynı turda bıraktığı altıgene geri dönmez (`geriDonus`; iz `Combatant.turIzi`, reducer yazar, olay yok, kayıt sürümü aynı).
 * 169 ve altı kayıt/replay aynen. Tek sabit.
 */
import type { BattleState } from './types';
import { ruleVersion } from './ruleVersion';

export const YZ_BAGISIK_VERSION = 170;
export const yzBagisikOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => !!s && ruleVersion(s) >= YZ_BAGISIK_VERSION;
