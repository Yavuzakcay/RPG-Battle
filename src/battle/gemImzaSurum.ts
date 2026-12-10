/**
 * Görev GEM-IMZA-HAREKET (kural sürümü 130; DECISIONS.md GEM-IMZA-HAREKET): dört özgün taş ejderha hattının (Omega kazma,
 * Sigma görünmezlik, Delta yükselme, Gamma kuvvet kalkanı + iyileştirme engeli aurası) bonus eylemli imzası (`data/gem-imza.json`),
 * Omega nefesinin iyileşme engelinin kalkması. 129 ve altı kayıt/replay aynen. 128 kale gece kapısı işine ayrıldı (yerel).
 * Tek sabit; yaprak modül.
 */
import type { BattleState } from './types';

export const GEM_IMZA_VERSION = 130;
export const gemImzaOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= GEM_IMZA_VERSION;
