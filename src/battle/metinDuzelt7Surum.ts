/**
 * Görev METIN-DUZELT PR G (kullanıcı onayı 2026-12-26): kalkanla saldırı, koşarken vurma, tepkide ikinci etki, isabeti kritiğe
 * çevirme ve başkasını ışınlama (on bir eşya, on iki güç; ilkelde `surumMin: 212`). 211 ve altı (eski kayıt, replay) aynen.
 */
import type { BattleState } from './types';

export const METIN_DUZELT7_VERSION = 212;
export const metinDuzelt7On = (state: Pick<BattleState, 'kuralSurumu'>): boolean => (state.kuralSurumu ?? 1) >= METIN_DUZELT7_VERSION;
