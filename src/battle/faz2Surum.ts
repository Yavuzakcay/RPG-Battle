/**
 * Görev KATALOG-F0 (kural sürümü 107): yarı can fazı (Faz 2). Mekanik donmasına bilinçli istisna (kullanıcı, 2026-11-26;
 * DECISIONS.md). Canavar kaydında `faz2` bloğu olan yaratık can eşiğin altına inince komut sonunda bir kez `phase_changed`.
 * Tek sabit; yaprak modül. 106 ve altı (eski kayıt, replay) aynen: blok kopyalanmaz, kanca çalışmaz.
 */
import type { Faz2Block } from '../data';
import type { BattleState } from './types';

export const FAZ2_VERSION = 107;
export const faz2On = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= FAZ2_VERSION;

/**
 * METIN-DUZELT PR B (200): savaşçıya kopyalanan faz bloğu. Faz metni savaş günlüğüne ve süren etkinin adına da girer; metni
 * düzeltilen fazda eski savaş eski metnini görür (`notEski`: bu sürümün altındaki savaşın metni; savaşçıya yazılmaz).
 */
export function faz2Kopya<T extends Faz2Block>(f: T, rules: number): T {
  const { notEski, ...b } = f;
  return (notEski && rules < notEski.surum ? { ...b, not: { tr: notEski.tr, en: notEski.en } } : b) as T;
}
