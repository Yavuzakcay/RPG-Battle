/**
 * Görev GEM-KADIM-DENGE (kural sürümü 131; DECISIONS.md GEM-KADIM-DENGE): taş ejderha imzalarının denge katmanı
 * (`data/gem-imza.json` kayıtlarında `s131`): Gamma aura yarıçapı ve Recharge 6, Sigma konum gizleme (açığa çıkmamış görünmez
 * hedef seçilemez; saldırı/nefes yerini sonraki turuna dek açar), Delta yüksekte yarı hasar ve dalış saldırısı, Omega Kadim
 * derin kazı (art arda en çok bir tur yer altında). 130 kayıt/replay 130 değerleriyle aynen. Tek sabit; yaprak modül.
 */
import type { BattleState } from './types';

export const GEM_DENGE_VERSION = 131;
export const gemDengeOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= GEM_DENGE_VERSION;
