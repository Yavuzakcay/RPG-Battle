/**
 * Görev HEROIC-INSPIRATION-TAM (kural sürümü 112; entegrasyon 2026-11-28'de 111'den taşındı, 111 = SAKATLIK-S1; SRD 5.2.1 s. 7 "Heroic Inspiration", s. 182 Sözlük): Heroic Inspiration
 * genel kural. 112+ savaşta hakkı olan her oyuncu karakteri (savaşçıda `hi112` işareti, savaş başında) onu kullanır: başarısız
 * d20 bir kez yeniden atılır (eskiden yalnız Human Resourceful ve Champion Heroic Warrior işaretiyle). Game Master savaşta hak
 * verir (`grant_inspiration` → `inspiration_granted`; en çok 1, varsa hakkı olmayan dosta aktarılır ya da kaybolur).
 * 111 ve altı (eski kayıt, replay) aynen. Tek sabit; yaprak modül. Kararlar DECISIONS.md "HEROIC-INSPIRATION-TAM".
 */
import type { BattleState } from './types';

export const HEROIC112_VERSION = 112;
export const heroic112On = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= HEROIC112_VERSION;
