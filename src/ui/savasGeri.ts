/**
 * Görev DOKUNMA (yalnız arayüz): savaş ekranında geri tuşunun sırası. Ekran açık olanları bildirir, buradan kapatılacak tek şey
 * döner; hiçbiri açık değilse bitmiş savaşta çıkış, süren savaşta "Çıkılsın mı?" sorusu. Kendi kaydı olanlar (`useGeri`: çıkış sorusu,
 * giriş sahnesi, başlık videosu, zar istemi, bilgi kutusu, mesaj/zar/not pencereleri) bu listeden önce kapanır.
 */
export const SAVAS_GERI_SIRASI = [
  /** Onay kutuları: teslim, uyuyan ejderhayı uyandırma. */ 'onay',
  /** Yaratık çekmecesi, nesne kartı. */ 'cekmece',
  /** ≡ menüsü. */ 'secenekler',
  /** Savaş günlüğü. */ 'gunluk',
  /** Altıgen bilgi kutusu. */ 'bilgi',
  /** Sis ya da çizim aracı. */ 'masaAraci',
  /** Seçilmiş hedef, nişanlanmış altıgen (balonu kapanır, kip kalır). */ 'hedef',
  /** Seçim kipi (saldırı, büyü, yürü…). */ 'kip',
  /** Eylem menüsünün alt sayfası (Hareket, Eşya). */ 'altMenu',
  /** Kurulumda seçili yaratık. */ 'secim',
  /** Telefon dikeyde açık alt çekmece. */ 'altCekmece',
  /** Savaş sonu keşfi: sonuç tablosuna dönüş. */ 'kesif',
] as const;
export type SavasGeriAdimi = (typeof SAVAS_GERI_SIRASI)[number];

export function savasGeriAdimi(acik: Partial<Record<SavasGeriAdimi, boolean>>, bitti: boolean): SavasGeriAdimi | 'cik' | 'sor' {
  return SAVAS_GERI_SIRASI.find((x) => acik[x]) ?? (bitti ? 'cik' : 'sor');
}
