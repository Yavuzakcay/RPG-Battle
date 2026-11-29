// Görev SAKATLIK-S4: şehir görünümü düğümlerinin ad düzeltmesi ve birleştirme (npm run sehir-gorunum; saf, test edilir).
// Ham düğüm dosyası (assets-ham/yerlesim/kirpilmis/dugumler*.json, depo dışı) "Şifa evi" adını taşır; oyunda bu bina
// "Tapınak" (kullanıcı kararı, SAKATLIK §13). Ham dosya değişmeden çıktı doğru kalsın diye ad burada çevrilir; kimlik
// (`<yerlesim>/sifa-evi`) ve komşular korunur.

export const sade = (s) => String(s).replace(/ı/g, 'i').replace(/İ/g, 'i').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
export const slug = (s) => sade(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Ham ad → oyundaki ad (sade ada tam eşleşme). */
export const AD_DUZELTME = [{ kalip: /^sifa ?evi$/, tr: 'Tapınak', en: 'Temple' }];

/** Ham adın düzeltmesi (yoksa null). */
export function duzeltAd(ad) {
  const s = sade(ad);
  const d = AD_DUZELTME.find((x) => x.kalip.test(s));
  return d ? { tr: d.tr, en: d.en } : null;
}

/**
 * Yerleşimin ham düğüm listesini (`{ ad, x, y }`) eski düğümlerle birleştirir: aynı adlı (ham ya da düzeltilmiş) eski düğüm
 * kimliğini, adlarını ve komşularını korur; düzeltilen adda TR/EN her zaman düzeltmeden.
 */
export function dugumleriBirlestir(id, list, eskiDugumler) {
  const eski = new Map();
  for (const n of eskiDugumler) eski.set(sade(n.tr), n);
  const kul = new Set();
  return list.map((n) => {
    const fix = duzeltAd(n.ad);
    const prev = eski.get(sade(n.ad)) ?? (fix ? eski.get(sade(fix.tr)) : undefined);
    let nid = prev?.id ?? `${id}/${slug(n.ad)}`;
    for (let i = 2; kul.has(nid); i++) nid = `${id}/${slug(n.ad)}-${i}`;
    kul.add(nid);
    const ev = /^ev( |$)/.test(sade(n.ad));
    return { id: nid, tr: fix?.tr ?? prev?.tr ?? n.ad, en: fix?.en ?? prev?.en ?? n.ad, x: n.x, y: n.y, ...(ev ? { ev: true } : {}), komsular: prev?.komsular ?? [] };
  });
}
