/**
 * Görev ODA-1 (O1): katılımda sürüm el sıkışması (Karar 3). Host aynı protokolü, aynı kural sürümünü ve aynı savaş motorunu ister;
 * biri farklıysa `red{neden:'surum'}`. Görev SAGLAMLIK: derleme kimliği yerine motorun ve kural verisinin derlemede hesaplanan
 * özeti (`__MOTOR_OZETI__`, scripts/lib/motor-ozeti.mjs) karşılaştırılır: yalnız arayüzü değişen yayın odayı ayırmaz. Ret, iki
 * sayfadan hangisinin eski olduğunu da söyler. Savaş sürerken durum özeti (`ozet`) denetimi ve tam anlık yolu aynen durur.
 */
import { defaultRuleVersion } from '../battle/create';
import { MOTOR_OZETI, YAPI, YAPI_ZAMANI } from '../app/yapi';
import { ODA_PROTOKOL, type SurumBilgisi } from './protocol';

export const yerelSurum = (): SurumBilgisi => ({ protokol: ODA_PROTOKOL, uygulama: YAPI, kuralSurumu: defaultRuleVersion(), motor: MOTOR_OZETI, zaman: YAPI_ZAMANI });

export type SurumAlani = 'protokol' | 'uygulama' | 'kuralSurumu' | 'motor';
/** İlk farklı alan; eşitse null. Motor özeti göndermeyen (daha eski) sayfayla derleme kimliği karşılaştırılır. */
export function surumUyusmazligi(host: SurumBilgisi, istemci: SurumBilgisi): SurumAlani | null {
  const motor = host.motor && istemci.motor ? 'motor' : 'uygulama';
  for (const k of ['protokol', motor, 'kuralSurumu'] as const) if (host[k] !== istemci[k]) return k;
  return null;
}

/** Hangi sayfa eski: `host` (Game Master'ınki) ya da `istemci` (oyuncununki); anlaşılamıyorsa `belirsiz`. */
export type EskiSayfa = 'host' | 'istemci' | 'belirsiz';
export function eskiSayfa(host: SurumBilgisi, istemci: SurumBilgisi): EskiSayfa {
  // Motor özeti göndermeyen sayfa bu denetimden önceki yayındandır.
  if (!host.motor !== !istemci.motor) return host.motor ? 'istemci' : 'host';
  for (const k of ['zaman', 'protokol', 'kuralSurumu'] as const) {
    const h = host[k] ?? 0, i = istemci[k] ?? 0;
    if (h && i && h !== i) return h < i ? 'host' : 'istemci';
  }
  return 'belirsiz';
}
