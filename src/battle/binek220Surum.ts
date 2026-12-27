/**
 * Görev BINEK-DENIZ-HAVA (kural sürümü 220; DECISIONS.md BINEK-DENIZ-HAVA): eğitimli binek listesi `data/binek.json` `egitimli220` ile
 * genişler, düdükle gelen eğitimli ya da binek bağlı yaratık binilince kontrollü olur, binicinin dikey komutları kontrollü bineğine gider,
 * bağ kaydındaki `binekEylemi` kontrollü bineğin bonus eylemidir, genel düdük `data/duduk.json` `ekYaratik`ları da çağırır. 219 ve altı
 * eskisi gibi. Yaprak modül.
 */
export const BINEK220_VERSION = 220;
export const binek220On = (state: { kuralSurumu?: number }): boolean => (state.kuralSurumu ?? 1) >= BINEK220_VERSION;
