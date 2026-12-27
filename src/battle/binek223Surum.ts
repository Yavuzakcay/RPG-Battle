/**
 * Görev BINEK-DENIZ-HAVA (kural sürümü 223; DECISIONS.md BINEK-DENIZ-HAVA): eğitimli binek listesi `data/binek.json` `egitimli223` ile
 * genişler, düdükle gelen eğitimli ya da binek bağlı yaratık binilince kontrollü olur, binicinin dikey komutları kontrollü bineğine gider,
 * bağ kaydındaki `binekEylemi` kontrollü bineğin bonus eylemidir, genel düdük `data/duduk.json` `ekYaratik`ları da çağırır. 222 ve altı
 * eskisi gibi. Yaprak modül.
 */
export const BINEK223_VERSION = 223;
export const binek223On = (state: { kuralSurumu?: number }): boolean => (state.kuralSurumu ?? 1) >= BINEK223_VERSION;
