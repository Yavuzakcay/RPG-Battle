/** Görev KADRO-YEDEK: "ne zaman ve nasıl öldü" satırı (karakter listesi, karakter kâğıdı, Game Master kadro paneli). */
import type { OlumKaydi } from '../rules/characterRest';
import { getLang, t } from '../i18n';
import { yeniEjderAdi } from '../app/ejderAdlari';
import { motorText } from './motorText';

export function olumMetni(o: OlumKaydi | undefined): string {
  const K = t().player.kadro;
  if (!o) return K.olumYok;
  const d = new Date(o.zaman);
  const gun = Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString(getLang() === 'en' ? 'en-GB' : 'tr-TR', { day: 'numeric', month: 'short', year: 'numeric' });
  const harita = o.harita ? t().gm.mapInfo[o.harita]?.name ?? '' : '';
  const nasil = o.neden === 'moral' ? K.olumMoral : o.kim || o.neyle ? K.olduren(motorText(yeniEjderAdi(o.kim ?? '')), motorText(o.neyle ?? '')) : '';
  return `${K.oldu}: ${[gun, harita, o.tur ? K.tur(o.tur) : '', o.neden === 'yolculuk' ? K.yolculukta : '', nasil].filter(Boolean).join(' · ')}`;
}
