/** Uygulama sınırları (tek yerde). */

/** Partide ve kadroda (Aktif) en fazla karakter sayısı. */
export const MAX_PARTY = 6;
/** Görev KADRO-YEDEK: kayıtlı karakter sayısı (Aktif + Yedek + Ölü). */
export const MAX_ROSTER = 30;

/** Özel canavarın saldırı alanında en fazla karakter. */
export const CUSTOM_ATTACK_MAX = 300;

/** Özel canavarın adında en fazla karakter (Görev U): yeni girişte ve listeye eklerken; eski kayıtlardaki uzun adlar kırpılmaz. */
export const CUSTOM_NAME_MAX = 50;
/** Görev BOSS-ATOLYESI (B): özel canavarın can üst sınırı (eskiden 999). */
export const CUSTOM_HP_MAX = 2500;
/** Görev BOSS-ATOLYESI (B2): tek görselin en büyük boyutu (data URL karakteri; eskiden 200.000, ≤ 512 px küçültülmüş görsel için). */
export const CUSTOM_IMAGE_MAX = 400_000;

/**
 * Karakter seviye sınırı (tek sabit): 20, SRD'nin tamamı. Kullanıcı kararı 2026-11-19: Kuyruk 38'in 5. seviye sınırı ve
 * "Üst seviye (6–20)" anahtarı kalktı; oluşturucu ve Serüven seviye atlaması her zaman 1–20.
 */
export const LEVEL_CAP = 20;

/**
 * Görev MC1: bir karakterde en çok sınıf sayısı (tek sabit; kullanıcı kararı K4, 2026-11-24). SRD 5.2.1'de sınıf sayısı
 * sınırı yok: ev kuralı, Dice & Hex ve Serüven'de aynı (harita/belgeler/MULTICLASS-PLAN.md).
 */
export const MAX_CLASSES = 3;
