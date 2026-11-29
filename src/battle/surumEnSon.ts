/**
 * Görev SURUM-SABIT-TEST (yalnız testler kullanır; uygulama içe aktarmaz): "güncel kural sürümü" testlerinin sabit sayı
 * yerine okuduğu değer. `src/battle/*Surum.ts` ve `src/battle/paket/*urum.ts` dosyalarındaki `..._VERSION` sayı
 * sabitlerinin en büyüğü; yeni sürüm sabiti eklenip `data/kural-surumu.json` artırılmazsa (ya da tersi) test kırmızı olur.
 */
const MODULES = import.meta.glob<Record<string, unknown>>(['./*Surum.ts', './paket/*urum.ts'], { eager: true });

/** Bütün sürüm sabitleri: dosya → (ad → sayı). */
export function versionConstants(): Array<{ file: string; name: string; value: number }> {
  const out: Array<{ file: string; name: string; value: number }> = [];
  for (const [file, mod] of Object.entries(MODULES)) {
    for (const [name, value] of Object.entries(mod)) {
      if (/VERSION$/.test(name) && typeof value === 'number') out.push({ file, name, value });
    }
  }
  return out;
}

/** En son (en büyük) sürüm sabiti. */
export function latestVersionConstant(): number {
  return Math.max(...versionConstants().map((v) => v.value));
}
