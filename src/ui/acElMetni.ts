/** Görev GLARGIN-MIDE (yalnız arayüz): Aç El zarının nedeni ("ellerin boş: 1d10"). */
import { t } from '../i18n';

export const acElMetni = (d: { zar: string; bos: boolean }): string => (d.bos ? t().battle.menuOzet.acElBos(d.zar) : t().battle.menuOzet.acElDolu(d.zar));

export const acElEtiketi = (ad: string, d: { zar: string; bos: boolean } | null): string => (d ? `${ad} (${acElMetni(d)})` : ad);
