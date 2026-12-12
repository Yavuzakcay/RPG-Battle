/**
 * Görev ALFA-YZ (kural sürümü 139; DECISIONS.md ALFA-YZ): Alfa hattı taş ejderhalarının (Yavru, Genç, Yetişkin, Kadim) su
 * kararı. Genel K73e kuralı "menzilli tehdit sürerken yüzücü batık kalır" amfibi (nefes sınırı olmayan) Alfa'yı hiç yüzeye
 * çıkarmıyordu: Alphatiny ilk turda dalıp savaşın kalanını boş geçiriyordu (harita/belgeler/GEM-IMZA-DOGRULA.md). 139+:
 * batık Alfa bu tur saldıramıyorsa yüzeye çıkar (batıkken saldırabiliyorsa saldırır); yüzeyde menzilli tehditten kaçınma
 * dalışı yalnız eylemini kullandıktan sonra (vur ve dal). Yalnız yapay zekâ kararı (`ai.ts` `waterCommand65`). 138 ve altı
 * kayıt/replay aynen. Tek sabit; yaprak modül.
 */
import type { BattleState } from './types';

export const ALFA_YZ_VERSION = 139;
export const alfaYzOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= ALFA_YZ_VERSION;
