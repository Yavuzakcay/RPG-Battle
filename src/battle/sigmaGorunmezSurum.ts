/**
 * Görev SIGMA-GORUNMEZ (kural sürümü 159; DECISIONS.md SIGMA-GORUNMEZ; kullanıcı kararı 2026-12-20, "SRD'de olup eksik kalanı
 * tamamla" istisnası): Sigma hattının (Sigmadust/shard/lith/tain) Kristal Görünmezlik'i SRD 5.2.1'in Invisible ve Hide kurallarına göre.
 * - Invisible (s. 181): ona saldırı dezavantajlı, onun saldırısı avantajlı (onu gören hariç); görmeyi isteyen etkiler işlemez.
 *   Invisible yeri gizlemez ("targeting a creature you can hear but not see", s. 14): 131–158'in özgün "yeri bilinmiyor, hedef
 *   seçilemez" kuralı (`gemImzaCore.ts` `gemSigmaGizli`, saldırınca sonraki kendi turuna dek "Yeri açık" işareti) 159+'da yok.
 * - Yer yalnız Hide ile gizlenir (s. 180): gizlenmiş Sigma'ya karşı taraf yer tahminiyle saldırabilir, dezavantajlı (s. 14
 *   "Unseen Attackers and Targets"; motorun genel kuralı gizlenmişi "önce Ara ile bul" diye hedefsiz bırakır, burada yalnız Sigma).
 *   Saldırı/sözlü büyü gizlenmeyi bitirir, pasif Algı ve Ara bulur (motorun genel Hide yolu, `stealth.ts`; değişmedi).
 * Başka canavara dokunmaz; 158 ve altı aynen. Tek sabit.
 */
import type { BattleState } from './types';
import { ruleVersion } from './ruleVersion';

export const SIGMA_GORUNMEZ_VERSION = 159;
export const sigmaGorunmezOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => !!s && ruleVersion(s) >= SIGMA_GORUNMEZ_VERSION;
