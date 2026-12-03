/**
 * Görev MORA-GUC-BAGLA B2–B3 (kural sürümü 119; DECISIONS.md): genel yapay zekâ yuva seçimi ve gereksiz Legendary Resistance.
 * - B2 (yalnız YZ kararı, iki taraf; `ai/evaluate.ts`, parametreler `data/yapay-zeka.json` `yz119`): kontrol ve zayıflatma değeri
 *   beklenen süreyle (tur; tekrar kurtulmanın tutmama olasılığı ve iskonto, tavanlı) çarpılır, hasarla aynı ölçekte (bir turluk
 *   tehdit × tur); harcanan yuva büyünün seviyesinin üstündeyse ve o yuva seviyesinin kendi büyüsü benzer değerdeyse yukarı yuva seçilmez.
 * - B3 (`effectDice.ts`): başarısız kurtulmanın hiçbir sonucu yoksa (bütün hasara bağışık, durum ve etki yok) Legendary Resistance önerilmez.
 * 118 ve altı (eski kayıt, replay, sim imzaları) aynen. Tek sabit; yaprak modül.
 */
import type { BattleState } from './types';

export const YZ119_VERSION = 119;
export const yz119On = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= YZ119_VERSION;
