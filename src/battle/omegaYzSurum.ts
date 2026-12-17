/**
 * Görev OMEGA-YZ-150 (kural sürümü 150; DECISIONS.md OMEGA-YZ-150): yalnız yapay zekâ kararı (oyuncu mekaniği, olay ya da
 * kayıt alanı yok). Kazan yaratık (Omega hattı ve K73e kazıcıları):
 * - yüzeye çıkış engelliyse (gövdenin üstündeki hücre dolu) yer altında çıkabileceği en yakın yere yürür, sonra çıkar;
 * - kendi turunu art arda `data/yapay-zeka.json` `k150.yerAltiTur` (2) kez yer altında bitirdiyse (parti o turlarda ona hiç
 *   vuramadı) o tur yüzeye çıkar ve yeniden kazmaz.
 * Sayaç `Combatant.yerAltiTur` reducer'da `turn_ended`'den türetilir (yalnız 150+ savaşta; olay yok). 149 ve altı aynen. Tek sabit.
 */
import type { BattleState } from './types';

export const OMEGA_YZ_VERSION = 150;
export const omegaYzOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= OMEGA_YZ_VERSION;
