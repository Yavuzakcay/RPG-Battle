/**
 * Görev ALPHAZAR-DALIS (kural sürümü 126; DECISIONS.md ALPHAZAR-DALIS): veride işaretli canavarın (`data/dalis.json`) bonus
 * eylemli dalışı, dalıştan önce tepkiyle yakalama denemesi ve yapay zekânın "yüzeye çık, saldır, dal" döngüsü. 125 ve altı
 * kayıt/replay eski davranışta (dalış yalnız `vertical_move`, YZ K73e). Tek sabit; yaprak modül.
 */
import type { BattleState } from './types';

export const DALIS_VERSION = 126;
export const dalisOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= DALIS_VERSION;
