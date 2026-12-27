/**
 * Görev GOVDE-158 (kural sürümü 158; DECISIONS.md GOVDE-158): çok altıgenli gövde düzeltmeleri. (1) Kendinden çıkan alanı
 * (canavar nefesi, Dragonborn nefesi, `origin: 'self'` büyüler) SRD 5.2.1'e göre yaratığın kapladığı yerden çıkar:
 * - koni, çizgi, küp/küre gövdenin nişan yönündeki kenar altıgeninden çıkar (eskiden çapadan, yani gövdenin ortasından:
 *   görüş/siper ortadan ölçülüyor, boyun bir kısmı gövdenin içinde kalıyordu); gövdenin altıgenleri alana girmez;
 * - yayılım (emanation) gövdenin her altıgeninden ölçülür (eskiden çapanın çevresi, büyük gövdede çoğu gövdenin içinde);
 * - alanın sahibi kendi alanında değildir (eskiden gövdesi alana değiyordu: kendi nefesine kurtarma atıyordu).
 * Yapay zekâ (aynı sürüm): canavar alan saldırısının nişanında, alanın hasar türüne bağışık ve ek etkisi (süreli etki,
 * rider, imza nefesi eki, ikinci hasar türü) olmayan dost "vurulan dost" sayılmaz (Bronz ejderhalar yıldırıma bağışık:
 * eskiden yanındaki bronz dostu yüzünden Lightning Breath hiç kullanılmıyordu).
 * (2) Gövde sığma denetimi (`movement.ts` `bodyFitProblem`: yapay zekânın aday yerleri, ışınlanma/atlama/çağırma varışı) derin suyu
 * yüzme hızı olan yaratığa açar (kurulum yerleştirmesi ve yürüyüş zaten açıyordu, KQ6-8): göldeki yüzücü Gargantuan'ın (Alphatain)
 * bütün aday yerleri eleniyor, hiç yer değiştirmiyordu.
 * (3) Yapay zekâ, çok altıgenli gövde (aynı sürüm): uçan canavarın seyir yaklaşması (`ai.ts` `cruiseMove`) ve düşük hava yerleri
 * (`airLowSpots`) gövdenin sığmadığı çapaları aday saymaz (eskiden en yakın altı çapa da reddedilince Gargantuan Deltatain boş tur
 * geçiriyordu); Multiattack'ı olan canavar temas yokken yalnız tek (uzun erişimli/menzilli) saldırı yapabiliyorsa DENGE-SIFIR
 * kuralıyla Multiattack'ı yapabileceği yere yürür (Alpha 20 ft Tail erişiminde durup her tur tek Tail atıyordu).
 * Tek altıgenli yaratıkta (çok altıgen kapalı, 5 ft haritada Medium ve altı) 158 = 157. 157 ve altı aynen. Tek sabit.
 */
import type { BattleState } from './types';
import { ruleVersion } from './ruleVersion';

export const GOVDE158_VERSION = 158;
export const govde158On = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => !!s && ruleVersion(s) >= GOVDE158_VERSION;
