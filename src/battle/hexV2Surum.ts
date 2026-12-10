/**
 * Görev V2-HARITA B (Aşama 1B, PR-B3; kural sürümü 133 (132 GEM-TAM-1'in; B3 birleştirmede 133'e taşındı); DECISIONS.md V2-HARITA B3): ince ızgara altyapısı. 133+ savaşta haritanın
 * altıgen genişliği (`hexFeet`, ör. 3 ft) savaş durumuna yazılır (`BattleState.hexFeet`, yalnız 5'ten farklıysa) ve bütün ft ↔ altıgen
 * çevirileri onu okur (`src/rules/hexScale.ts`); ayak izi `data/ayak-izi.json`, 3 ft haritada çok altıgen varsayılan açık.
 * 132 ve altı (eski kayıt, replay, sim `--kural-surumu`) haritanın `hexFeet`'ine bakmaz: 5 ft. 5 ft haritada 133 = 132.
 * Tek sabit; yaprak modül.
 */
import type { BattleState } from './types';

export const HEX_V2_VERSION = 133;
export const hexV2On = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= HEX_V2_VERSION;
