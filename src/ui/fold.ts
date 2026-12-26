/** Türkçe aksan ve büyük/küçük harf duyarsız arama anahtarı (yaprak modül: Dungeondex ve karakter şablonları ortak). */
export const fold = (s: string): string => s.toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
