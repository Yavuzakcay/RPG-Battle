/**
 * Görev BINEK-DENIZ-HAVA (kural sürümü 218; DECISIONS.md BINEK-DENIZ-HAVA): eğitimli binek listesi `data/binek.json` `egitimli218` ile
 * genişler, düdükle gelen eğitimli ya da binek bağlı yaratık binilince kontrollü olur, binicinin dikey komutları kontrollü bineğine gider,
 * bağ kaydındaki `binekEylemi` kontrollü bineğin bonus eylemidir, genel düdük `data/duduk.json` `ekYaratik`ları da çağırır. 217 ve altı
 * eskisi gibi. Yaprak modül.
 */
export const BINEK218_VERSION = 218;
export const binek218On = (state: { kuralSurumu?: number }): boolean => (state.kuralSurumu ?? 1) >= BINEK218_VERSION;
