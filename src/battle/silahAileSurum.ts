/**
 * Görev SILAH-AILELERI PR 3a (kural sürümü 154; harita/belgeler/BUMERANG-PLAN.md §4, DECISIONS.md SILAH-AILELERI-3A): yuvalı silah
 * aileleri. Aile eşyasının gücü eşya katmanı `paket.s154`'te (153 ve altında yüklenmez, eşya taban silah + büyülü bonus gibi);
 * aile silah yuvasındaki element taşının ek hasarı bağlı silahın isabet ekiyle (`create.ts` `withSockets`; Sv.3 turda bir; büyü
 * silahında silahın hasarı da taşın türüne döner). Yeni olay yok (kayıt sürümü aynı). Tek sabit.
 */
import type { BattleState } from './types';

export const SILAH_AILE_VERSION = 154;
export const silahAileOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= SILAH_AILE_VERSION;
