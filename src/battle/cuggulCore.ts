/** Görev CUGGUL-KAYIT (181+; yaprak modül): Cuggul'un sakin olup olmadığı. Kanca `cuggul.ts`'te, karar `ai.ts`'te. */
import { cuggulOn } from './cuggulSurum';
import { yeniOzel, type YeniOzel } from './yeniImzaCore';
import type { BattleState, Combatant } from './types';

/** Savunmaya geçen Cuggul'un süresiz işareti (süren etki kimliği). */
export const SAVUNMA = 'cuggul:savunma';

/**
 * Sakin Cuggul'un davranış verisi; savunmaya geçtiyse, taraf değiştirdiyse (yönetilen Cuggul yönetenin istediğini yapar) ya da
 * Cuggul değilse undefined. Sakinken saldırmaz, fırsat saldırısı ve efsanevi eylem yapmaz. Kök kabilesi (`bolgeFt`) hiç uyanmaz: hep bu
 * veriyle davranır, bölgesindeki düşmana saldırır ve efsanevi eylem yapar; çıkanı bırakır (fırsat saldırısı yok).
 */
export function sakinCuggul(s: BattleState, c: Combatant | undefined): YeniOzel['savunur'] {
  if (!c || !cuggulOn(s) || c.allegiance || c.effects?.some((e) => e.id === SAVUNMA)) return undefined;
  return yeniOzel(s, c)?.savunur;
}
