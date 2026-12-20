/**
 * Görev CEKIRDEK-3: çekirdekte cihazın diline bağlı olmayan sıralama.
 *
 * `String.prototype.localeCompare` cihazın diline göre sıralar (Türkçede büyük `I`, `ı`; başka dillerde `aa`, `y`, `z` farklı yerde) ve
 * noktalama işaretini rakamdan önce koyar. Motor, kural modülleri, harita ve içerik yükleyicisi eşitlik bozmada bunun yerine
 * UTF-16 kod birimi sırasını kullanır: her cihazda, her dilde aynı sonuç. Arayüzdeki ad sıralamaları (`src/ui`, `src/screens`)
 * kullanıcının dilinde alfabetik kalır. Kilit testi `src/data/cekirdekBelirlenim.test.ts`.
 */
export const cmpCode = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);
