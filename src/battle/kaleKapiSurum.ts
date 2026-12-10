/**
 * Görev KALE-GECE-KAPISI (kural sürümü 128; DECISIONS.md KALE-GECE-KAPISI): kale gece kapısı (4 kademe: köprü + 2 zincir,
 * kepenk, çift kanatlı kapı, açık), Athletics ile köprü tutma, kepenk kaldırma, kilit açma ve gürültü → alarm / ok / kızgın yağ.
 * Harita kuralı `kapiGecidi` (`data/kural-kontrol.json`, `surum: 128`), sayılar `data/kale-kapi.json`. 127 ve altı kayıt/replay
 * kapı kuralını görmez. Tek sabit; yaprak modül.
 */
import type { BattleState } from './types';

export const KALE_KAPI_VERSION = 128;
export const kaleKapiOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= KALE_KAPI_VERSION;
