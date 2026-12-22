/**
 * Görev GUMUS-KILIT-160 (kural sürümü 160; DECISIONS.md GUMUS-KILIT-160): yalnız yapay zekâ kararı, hata düzeltmesi. Multiattack'ı
 * erişimde düşman olmadığı için yalnız yerine geçen kullanıma (alan saldırısı, ör. Gümüş ejderhanın Paralyzing Breath'i; ya da
 * ek kullanım) inmiş canavar, DENGE-SIFIR'ın büyüye inmiş plan kuralıyla aynı biçimde saldırılarını yapabileceği yere yürür.
 * Eskiden iki yaklaşma kuralı da bu durumu kapsamıyordu (DENGE-SIFIR yalnız büyüye inmiş plan, GOVDE-158 yalnız Multiattack olmayan
 * hamle): Gümüş Kadim uzaktan her tur partiyi felç edip kalan iki Rend'i boşa harcıyor, savaş tur sınırına takılıyordu.
 * Kural (SRD), veri ve GOVDE-158 kuralı değişmez; 159 ve altı aynen. Tek sabit.
 */
import type { BattleState } from './types';
import { ruleVersion } from './ruleVersion';

export const GUMUS_KILIT_VERSION = 160;
export const gumusKilitOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => !!s && ruleVersion(s) >= GUMUS_KILIT_VERSION;
