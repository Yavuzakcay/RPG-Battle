/**
 * Görev V2-KILIT A (kural sürümü 148; DECISIONS.md V2-KILIT-A): yolu kesen kapı (yalnız yapay zekâ kararı; yeni oyuncu
 * mekaniği, olay ya da kayıt alanı yok). Kapalı kapı (kapı, kale kapısı) yaratığın en yakın düşmana yürüme yolunu kesiyorsa
 * yapay zekâ önce bitişikse elle açar (kilitsiz kapı, serbest etkileşim), sonra kapıya bağlı kolu (`gateLever`) kendi
 * tarafındaysa çeker ya da ona yürür, kol yoksa ya da erişilemiyorsa kapıya saldırır ya da saldırabileceği yere yürür.
 * İki taraf (parti ve düşman). Parametreler `data/yapay-zeka.json` `k148`, karar `ai.ts` `blockingGateCommand`.
 * 147 ve altı kayıt/replay aynen (yalnız düşman, yalnız bitişik kapı: `enemyDoor`). Tek sabit.
 */
import type { BattleState } from './types';

export const KAPI_KOL_VERSION = 148;
export const kapiKolOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= KAPI_KOL_VERSION;
