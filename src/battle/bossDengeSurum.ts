/**
 * Görev MONSTER-BOSS-DENGE (kural sürümü 120; DECISIONS.md MONSTER-BOSS-DENGE): Mühür Ruhu Sv.2/Sv.3, taş (mücevher) ejderhaları ve
 * Ocean-Nightmare SRD 5.2.1 boss çizgisinde (`scripts/lib/boss-egri.mjs`). 119 ve altı (eski kayıt, replay, sim imzaları) bu
 * yaratıkların eski kaydını, saldırı eklerini ve efsanevi eylemlerini `data/boss-denge-eski.json`'dan okur (`bossDenge.ts`).
 * Tek sabit; yaprak modül.
 */
export const BOSS_DENGE_VERSION = 120;
export const bossDengeOn = (v: number | undefined): boolean => (v ?? 1) >= BOSS_DENGE_VERSION;
