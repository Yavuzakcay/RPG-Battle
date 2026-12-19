/**
 * Görev ALAN-CIKIS-158 (kural sürümü 158; DECISIONS.md ALAN-CIKIS-158): çok altıgenli yaratığın kendinden çıkan alanı
 * (canavar nefesi, Dragonborn nefesi, `origin: 'self'` büyüler) SRD 5.2.1'e göre yaratığın kapladığı yerden çıkar:
 * - koni, çizgi, küp/küre gövdenin nişan yönündeki kenar altıgeninden çıkar (eskiden çapadan, yani gövdenin ortasından:
 *   görüş/siper ortadan ölçülüyor, boyun bir kısmı gövdenin içinde kalıyordu); gövdenin altıgenleri alana girmez;
 * - yayılım (emanation) gövdenin her altıgeninden ölçülür (eskiden çapanın çevresi, büyük gövdede çoğu gövdenin içinde);
 * - alanın sahibi kendi alanında değildir (eskiden gövdesi alana değiyordu: kendi nefesine kurtarma atıyordu).
 * Yapay zekâ (aynı sürüm): canavar alan saldırısının nişanında, alanın hasar türüne bağışık ve ek etkisi (süreli etki,
 * rider, imza nefesi eki, ikinci hasar türü) olmayan dost "vurulan dost" sayılmaz (Bronz ejderhalar yıldırıma bağışık:
 * eskiden yanındaki bronz dostu yüzünden Lightning Breath hiç kullanılmıyordu).
 * Tek altıgenli yaratıkta (çok altıgen kapalı, 5 ft haritada Medium ve altı) 158 = 157. 157 ve altı aynen. Tek sabit.
 */
import type { BattleState } from './types';
import { ruleVersion } from './ruleVersion';

export const ALAN_CIKIS_VERSION = 158;
export const alanCikisOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => !!s && ruleVersion(s) >= ALAN_CIKIS_VERSION;
