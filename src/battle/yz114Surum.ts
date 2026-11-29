/**
 * Görev YZ-DUZELT (kural sürümü 114): yapay zekâ kararı, iki taraf (`data/yapay-zeka.json` `yz114`):
 * bonus eylemin konsantrasyon büyüsü (Hex, Hunter's Mark, Spiritual Weapon) o turun daha yüksek puanlı konsantrasyon eylemini
 * eleyecekse seçilmez; yukarı slot etkili büyü adaylarına yuva seviyesi seçimi ve kalan yuvaya göre maliyet; iki YZ kipi
 * ("tekil": kendi tarafında çağrılar hariç tek savaşçı, "grup": diğerleri) puanlamaya ve kapanma kuralına bindirilir; Kör Nokta
 * Cübbesi'nin konsantrasyon kurtulmasına +3 (eşya `paket.s114`). 113 ve altı (eski kayıt, replay, sim imzaları) aynen. Tek sabit;
 * yaprak modül. Kararlar DECISIONS.md "YZ-DUZELT".
 */
import type { BattleState } from './types';

export const YZ114_VERSION = 114;
export const yz114On = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= YZ114_VERSION;
