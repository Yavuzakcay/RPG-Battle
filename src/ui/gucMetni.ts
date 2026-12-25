/**
 * Görev METIN-DUZELT PR C: katalog eşyasının gücü kartta (Dungeondex prospektüsü, Akın ödülü): verideki metin ve varsa oyundaki farkı
 * düz dille söyleyen oyuncu notu. Geliştirici notu (`not`) hiçbir yerde gösterilmez. Yaprak, saf.
 */
import type { KatalogOzellik } from '../data/types';

export const gucMetni = (o: KatalogOzellik): string => (o.oyuncuNotu ? `${o.metin} (${o.oyuncuNotu})` : o.metin);
