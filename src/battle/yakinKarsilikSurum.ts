/**
 * Görev YAKIN-KARSILIK (kural sürümü 222; DECISIONS.md YAKIN-KARSILIK): vurulunca ya da ıskalanınca verilen karşılıklar kartındaki
 * gibi (veri ilkelde `s222`): "5 ft içinden" yazan alt sınıf gücü uzun erişimle uzaktan vurana gelmez (`besFt`), "yakın dövüş" yazan
 * eşya gücü bitişikten atılan oka, büyü ışınına ve Magic Missile'a gelmez (`yakinDovus`), gücün kendi atışına bağlı isabet etkisi
 * başka saldırıda çalışmaz (`saldiriAdi`; Ayaz Hilali). 221 ve altında bu alanlar yok: aynen. Yaprak modül.
 */
import type { Combatant } from './types';

export const YAKIN_KARSILIK_VERSION = 222;

/** Saldırı olayının `menzilli` alanı: yalnız hedefin `yakinDovus` yazan gücü varsa yazılır (olay başka savaşta aynı kalır). */
export const menzilliIz = (target: Combatant, ranged: boolean): { menzilli?: true } =>
  (ranged && target.paket?.ozellikler.some((f) => f.ilkeller.some((p) => p.yakinDovus === true)) ? { menzilli: true } : {});
