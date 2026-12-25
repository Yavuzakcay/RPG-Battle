/**
 * Görev ALT-SINIF-VERI-1 (kural sürümü 195; DECISIONS.md ALT-SINIF-VERI-1): kartında yazdığı hâlde savaşta olmayan alt sınıf
 * etkileri (`harita/belgeler/ALT-SINIF-METIN-DENETIM.md`), yalnız var olan ilkellerle. Kod değişikliği yok, veri değişir: ilkelin
 * sürüm katmanı `s195` (195+ savaşta ilkelin üstüne yazılır ya da `kapali` ile düşürür) ve `surumMin: 195` (yeni ilkel); 194 ve
 * altı aynen (`paket/paket155.ts`). 195: Barbarian, Bard, Cleric, Druid, Fighter. 196 (katman `s196`): Monk, Paladin, Ranger, Rogue.
 * 197 (katman `s197`): Sorcerer, Warlock, Wizard.
 * 198 (Görev KUCUK-MOTOR 1; katman `s198`): var olan ilkelle yapılamayan satırların motor parçaları (`paket/p198.ts`; gerçek dezavantaj, büyü
 * saldırısı isabeti, tek mühür, düşmanın zarını yeniden attırma, savaşta bir kez, ikinci düğme).
 * 199 (Görev KUCUK-MOTOR 2; katman `s199`, motor `paket/p199.ts`): Flurry'ye bağlı güç, element seçimi, "senden korkan" hız 0 aurası, tepkisiz
 * yansıtma, tür süzgeçli kovma, ölüye hükmetme sınırları, turun ilk büyüsü, isabet zarını yeniden attırma, lanetli saldırgan, yuva kalkanı.
 * 200 (Görev KUCUK-MOTOR 3; katman `s200`, motor `paket/p200.ts`): lanetli hedefe kritik eşiği ve lanetli ceset, ertelenen vuruş, aura hasarı
 * tetiği, biçimden biçime hak harcamadan geçiş; yapay zekânın dolduğu bonus eylem ve silah seçimi (`ai/kucukMotor200.ts`).
 * Yaprak modül.
 */
export const ALT_SINIF_VERI_VERSION = 195;
export const ALT_SINIF_VERI2_VERSION = 196;
export const ALT_SINIF_VERI3_VERSION = 197;
export const KUCUK_MOTOR_VERSION = 198;
export const KUCUK_MOTOR2_VERSION = 199;
export const KUCUK_MOTOR3_VERSION = 200;
export const kucukMotorOn = (s: { kuralSurumu?: number }): boolean => (s.kuralSurumu ?? 1) >= KUCUK_MOTOR_VERSION;
export const kucukMotor2On = (s: { kuralSurumu?: number }): boolean => (s.kuralSurumu ?? 1) >= KUCUK_MOTOR2_VERSION;
export const kucukMotor3On = (s: { kuralSurumu?: number }): boolean => (s.kuralSurumu ?? 1) >= KUCUK_MOTOR3_VERSION;
