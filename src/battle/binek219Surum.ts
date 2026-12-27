/**
 * Görev BINEK-DENIZ-HAVA (kural sürümü 219; DECISIONS.md BINEK-DENIZ-HAVA): eğitimli binek listesi `data/binek.json` `egitimli219` ile
 * genişler, düdükle gelen eğitimli ya da binek bağlı yaratık binilince kontrollü olur, binicinin dikey komutları kontrollü bineğine gider,
 * bağ kaydındaki `binekEylemi` kontrollü bineğin bonus eylemidir, genel düdük `data/duduk.json` `ekYaratik`ları da çağırır. 218 ve altı
 * eskisi gibi. Yaprak modül.
 */
export const BINEK219_VERSION = 219;
export const binek219On = (state: { kuralSurumu?: number }): boolean => (state.kuralSurumu ?? 1) >= BINEK219_VERSION;
