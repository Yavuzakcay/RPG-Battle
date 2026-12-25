/**
 * KUCUK-ARTIK-2: motor metinlerinin İngilizce tablosu (`data/neden-metinleri-en.json`). Tabloyu yalnız İngilizce metin parçası
 * (`i18n/strings.en.ts`) içe aktarır ve buraya yazar; Türkçe oyunda yüklenmez. Okuyan: `ui/reasons.ts`. Yaprak modül.
 */
export interface MotorEn { motor: Array<{ kalip: string; en: string }>; sablon: Record<string, string>; veri: Record<string, string> }

let tablo: MotorEn | null = null;
export const setMotorEn = (t: MotorEn): void => { tablo = t; };
export const motorEn = (): MotorEn | null => tablo;

/** Yadigâr ad ve metinlerinin İngilizcesi (`data/alt-sinif-yadigar-en.json`, anahtar ikon yolu); okuyan `ui/yadigar.ts`. */
export type YadigarEn = Record<string, { ad: string; metin?: string }>;
let yadigar: YadigarEn = {};
export const setYadigarEn = (t: YadigarEn): void => { yadigar = t; };
export const yadigarEn = (): YadigarEn => yadigar;

/** Kendi adı olan yaratıkların (Mahşer kadrosunun hayvanları) Türkçe adı → İngilizcesi; savaş parçası kaydeder, okuyan `gorunenAd`. */
let yaratik: Record<string, string> = {};
export const setYaratikEn = (t: Record<string, string>): void => { yaratik = t; };
export const yaratikEn = (ad: string): string | undefined => yaratik[ad];

/**
 * Veri dosyalarında zaten iki dilde duran adlar (`{ tr, en }`: canavar yeteneği, yüzey, nesne, imza…): savaş parçası
 * (`ui/veriAdlari.ts`) kaydeder, tablo ilk sorulduğunda kurulur; burada kopyası tutulmaz.
 */
let veriKur: (() => Record<string, string>) | null = null;
let veri: Record<string, string> | null = null;
export const setVeriEn = (kur: () => Record<string, string>): void => { veriKur = kur; veri = null; };
export const veriEn = (): Record<string, string> | null => (veri ??= veriKur?.() ?? null);
