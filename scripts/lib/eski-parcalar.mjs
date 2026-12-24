/**
 * Görev SAGLAMLIK: yayından yayına taşınan eski derleme parçaları (`assets/`, adında özet olan dosyalar). Açık sayfa, kendi
 * yayınının parçalarını yeni yayından sonra da ister; Cloudflare Pages bilinmeyen dosyaya index.html döndürdüğü için eskiler
 * yeni yayında da durmalı. Kayıt sitenin kökünde `parcalar.json`: `{ zaman, guncel: [ad], eski: { ad: yayından düştüğü an } }`.
 * Ağ ve disk `eski-parcalar.mjs`'te; burası saf hesap.
 */
export const KAYIT_ADI = 'parcalar.json';
export const PARCA_DESENI = /^assets\/[\w.-]+-[\w-]{8}\.(js|css|png|jpg|webp|svg|woff2)$/;
const TIP = { js: /javascript/i, css: /text\/css/i, svg: /image\/svg/i, woff2: /font|octet-stream/i };

/** Yanıt gerçekten bu dosya mı (yok yanıtı HTML gelir)? */
export const tipUygun = (ad, tip) => (TIP[ad.split('.').pop()] ?? /^image\//i).test(tip ?? '');

export function kayitOku(metin) {
  try {
    const k = JSON.parse(metin);
    if (typeof k?.zaman !== 'number' || !Array.isArray(k.guncel) || typeof k.eski !== 'object' || !k.eski) return null;
    return { zaman: k.zaman, guncel: k.guncel.filter((a) => PARCA_DESENI.test(a)), eski: Object.fromEntries(Object.entries(k.eski).filter(([a, z]) => PARCA_DESENI.test(a) && typeof z === 'number')) };
  } catch { return null; }
}

/** Bir metnin (index.html, JS, CSS) andığı parçalar; `ad` göreli başvurular için. */
export function basvurular(metin) {
  const adlar = new Set();
  for (const [, ad] of metin.matchAll(/(?:assets\/|\.\/|url\()["']?([\w.-]+-[\w-]{8}\.(?:js|css|png|jpg|webp|svg|woff2))\b/g)) adlar.add(`assets/${ad}`);
  return [...adlar].filter((a) => PARCA_DESENI.test(a));
}

/**
 * Taşınacaklar, en yeni düşen önce: canlı yayının parçaları şu ana dek yayındaydı (`simdi`), öncekiler düştükleri andan sonra
 * `saat` saat kalır. `yer`: dosya sınırına kalan pay; sığmayan en eskiler bırakılır.
 */
export function tasinacaklar({ canli, yeni, simdi, saat, yer }) {
  const yeniler = new Set(yeni), hepsi = { ...canli.eski };
  for (const a of canli.guncel) hepsi[a] = simdi;
  const uygun = Object.entries(hepsi).filter(([a, z]) => !yeniler.has(a) && simdi - z <= saat * 3_600_000).sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1));
  return { al: uygun.slice(0, Math.max(0, yer)), sigmayan: Math.max(0, uygun.length - Math.max(0, yer)) };
}
