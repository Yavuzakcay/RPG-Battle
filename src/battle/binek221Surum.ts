/**
 * Görev BINEK-DENIZ-HAVA (kural sürümü 221; DECISIONS.md BINEK-DENIZ-HAVA): eğitimli binek listesi `data/binek.json` `egitimli221` ile
 * genişler, düdükle gelen eğitimli ya da binek bağlı yaratık binilince kontrollü olur, binicinin dikey komutları kontrollü bineğine gider,
 * bağ kaydındaki `binekEylemi` kontrollü bineğin bonus eylemidir, genel düdük `data/duduk.json` `ekYaratik`ları da çağırır. 220 ve altı
 * eskisi gibi. Yaprak modül.
 */
export const BINEK221_VERSION = 221;
export const binek221On = (state: { kuralSurumu?: number }): boolean => (state.kuralSurumu ?? 1) >= BINEK221_VERSION;
