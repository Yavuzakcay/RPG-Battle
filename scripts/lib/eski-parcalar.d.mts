export interface ParcaKaydi { zaman: number; guncel: string[]; eski: Record<string, number> }
export const KAYIT_ADI: string;
export const PARCA_DESENI: RegExp;
export function tipUygun(ad: string, tip: string | null | undefined): boolean;
export function kayitOku(metin: string): ParcaKaydi | null;
export function basvurular(metin: string): string[];
export function tasinacaklar(g: { canli: Pick<ParcaKaydi, 'guncel' | 'eski'>; yeni: readonly string[]; simdi: number; saat: number; yer: number }): { al: [string, number][]; sigmayan: number };
