/**
 * Görev BOSS-ATOLYESI (kural sürümü 124; DECISIONS.md BOSS-ATOLYESI, ATOLYE-BIRLESTIR, BOSS-ATOLYESI-124): mekanik donmasına bilinçli istisna (kullanıcı kararı
 * 2026-12-04). Üç genel veri alanı (canavar kaydı, `bossProfili`, Game Master'ın kayıtlı canavarı):
 * - A1 `buyusuzSilah`: büyüsüz silah/doğal saldırının B/P/S hasarına bağışıklık ya da direnç (`bossSavunma.ts`).
 * - A2 `buyuSeviyeBagisik`: N. seviye ve altında yapılan, karşı taraftan gelen büyülere bağışıklık (`bossSavunma.ts`).
 * - A3 `fazlar`: sıralı faz geçişleri (en çok 3; görsel, hız, savunma açma/kapama; `faz2.ts`).
 * Görev ATOLYE-BIRLESTIR: BIRLESTIR-122'de KANCA-122 ile ortak 122'deydi, kendi sürümüne ayrıldı; BOSS-ATOLYESI-124: 123
 * ANLATI-BIRLESTIR'in olduğundan 124. 123 ve altı (eski kayıt, replay, sim imzaları) aynen: alanlar savaş başında taşınmaz, kancalar çalışmaz. Tek sabit; yaprak modül.
 */
import type { BattleState } from './types';

export const BOSS_ATOLYE_VERSION = 124;
export const bossAtolyeOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= BOSS_ATOLYE_VERSION;
