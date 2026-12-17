/**
 * Görev BECERI-KALAN (kural sürümü 146; DECISIONS.md BECERI-KALAN): BECERI-SRD'nin (144) iki kalanı.
 * 1) Yapay zekânın tırmanma olasılığı (`climbing.ts` `climbOdds`) dostun kontrole yardımından (Help, `helpCheck`) gelen avantajı
 *    da sayar (yapay zekâ kontrollü dost ya da Game Master'ın yardım ettiği düşman).
 * 2) Wild Shape / Polymorph biçiminde yetkinsiz beceri listesi (`Combatant.nonProfSkills`, alt soy beceri eki) biçimle birlikte
 *    kurulur: Wild Shape'te kalır, biçimin stat bloğundaki beceri yetkin sayılır; Polymorph'ta boşalır (stat bloğu yerini alır);
 *    biçimden çıkınca eski liste geri gelir (`shape_changed.stats.nonProfSkills`).
 * 143 boş, hiçbir savaşta kullanılmadı; 145 V2-HARITA-MEKANIK (v2'nin tamamı, Dar kenar dahil). 145 ve altı kayıt/replay aynen. Tek sabit.
 */
import type { BattleState } from './types';

export const BECERI_KALAN_VERSION = 146;
export const beceriKalanOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= BECERI_KALAN_VERSION;
