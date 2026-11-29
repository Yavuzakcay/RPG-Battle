/**
 * Görev BOSS-ESYA-KANCA (kural sürümü 113): Mora ve Tarvok imza eşyalarının kancaları (katalog eşyasında `paket.s113`:
 * Filakteri Sarkacı Korku Yükleri, Kör Nokta Cübbesi Gölge Kayması ve Zihin Perdesi, Zincirli Dikilitaş Arena Yaran Savuruşu,
 * Kaya Koşumu Taşın Kalbi ve Kaya Yankısı; yorumlayıcı `src/battle/paket/p113.ts`), Hex'in Paladin Zırhı Hükümdar Vuruşunun
 * turda bir sınırı ve tür seçimi, boss profilinin YZ alanları (`yz.rol`, `yz.kaynak`, `yz.esyaOnceligi`). 112 ve altı (eski
 * kayıt, replay) aynen. Tek sabit; yaprak modül. Kararlar DECISIONS.md "BOSS-ESYA-KANCA".
 */
import type { BattleState } from './types';

export const BOSS_ESYA113_VERSION = 113;
export const bossEsya113On = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= BOSS_ESYA113_VERSION;
