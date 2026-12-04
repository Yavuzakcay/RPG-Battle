/**
 * Görev KANCA-122 (kural sürümü 122; DECISIONS.md KANCA-122): eşya ve aura kancalarında ortak düzeltmeler ve küçük yeni alanlar.
 * - A1a: isabet sonrası ilkeller (`durumUygula`, `zarEtkisi`, `isaret`…, `zarDegistir`) `kritik` koşulunu okur (121 ve altı: hep yanlış).
 * - A1b: silaha bağlı eşyanın isabet ilkelleri (`paket`, `paket.s110` ekHasar dahil) yalnız o silahla (121 ve altı: bütün silah saldırıları).
 * - A1c: eşyanın `onHit.forceType`: bağlı silahın bütün hasarı o türde (en iyi tür karşılaştırması yok).
 * - A2: aura `duyma` ve `dcKademe`, canavar `ozel.relentless`, ilkeller `iyilesmeYok`, `canCal`, alanKurtulma `dezavantajTur`,
 *   koşullar `kendiDurum:`, `yutuldu`, `hedefTutan`, hedefsiz `dostBitisik`, zarEtkisi `tepkiYok`, isaret `sure: "tur"`.
 * - B1–B3: Cuggul Korucusu (eski Çiftçi), Yeniçeri (eski Ronin; paket), Dalgıç imza eylemleri ve pasifleri.
 * 121 ve altı (eski kayıt, replay, sim imzaları) aynen. Tek sabit; yaprak modül.
 */
import type { BattleState } from './types';

export const KANCA122_VERSION = 122;
export const kanca122On = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= KANCA122_VERSION;
