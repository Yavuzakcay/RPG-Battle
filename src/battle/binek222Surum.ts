/**
 * Görev BINEK-DENIZ-HAVA (kural sürümü 222; DECISIONS.md BINEK-DENIZ-HAVA): eğitimli binek listesi `data/binek.json` `egitimli222` ile
 * genişler, düdükle gelen eğitimli ya da binek bağlı yaratık binilince kontrollü olur, binicinin dikey komutları kontrollü bineğine gider,
 * bağ kaydındaki `binekEylemi` kontrollü bineğin bonus eylemidir, genel düdük `data/duduk.json` `ekYaratik`ları da çağırır. 221 ve altı
 * eskisi gibi. Yaprak modül.
 */
export const BINEK222_VERSION = 222;
export const binek222On = (state: { kuralSurumu?: number }): boolean => (state.kuralSurumu ?? 1) >= BINEK222_VERSION;
