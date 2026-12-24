/**
 * Kural sürümü 180 (Görev CUGGUL-KAYIT; DECISIONS.md): Cuggul davranışı. Saldırmaz; 30 ft içindeki düşmandan uzaklaşır; hasar alınca ya
 * da sıkışınca ağındaki kabiledaşlarıyla birlikte savunmaya geçer (`cuggul.ts`, `ai.ts` `cuggulAdimi`). Veri `ozel.yeni.savunur`; bu
 * veriyi taşımayan savaşçıda hiçbir şey değişmez. 179 ve altı kayıt/replay aynen. Tek sabit.
 */
import type { BattleState } from './types';
import { ruleVersion } from './ruleVersion';

export const CUGGUL_VERSION = 180;
export const cuggulOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => !!s && ruleVersion(s) >= CUGGUL_VERSION;
