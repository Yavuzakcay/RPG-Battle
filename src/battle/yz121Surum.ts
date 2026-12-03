/**
 * Görev DENGE-DUZELT 1 (kural sürümü 121; DECISIONS.md DENGE-DUZELT): Reckless Attack yapay zekâ kararı, iki taraf (parti ve kâğıt
 * düşman; kimliğe özel koşul yok). Yalnız yakın dövüş STR silah saldırısında ve o saldırı zaten avantajlı değilse açılır (eskiden
 * fırlatma/menzilli STR saldırısında ve hedef Prone, Reckless'sız avantaj varken de açılıyordu). 120 ve altı (eski kayıt, replay, sim
 * imzaları) aynen. Tek sabit; yaprak modül.
 */
import type { BattleState } from './types';

export const YZ121_VERSION = 121;
export const yz121On = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= YZ121_VERSION;
