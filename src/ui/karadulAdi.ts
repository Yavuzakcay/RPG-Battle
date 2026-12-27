/** Görev KARADUL-ADLARI (yalnız arayüz): dönüşüm düğmesinde verilecek biçimin adı ve unvanı. */
import type { BattleState, Combatant } from '../battle';
import type { UsableFeature } from '../battle/types';
import { dugmeBicimi } from '../battle/karadul';
import { karadulBicimOn, type KaradulBicimi } from '../battle/karadulBicim';
import { getLang, t } from '../i18n';

/** "Veshra, Bin Diken" (unvan arayüz dilinde). */
export const karadulTamAd = (b: KaradulBicimi): string => (getLang() === 'en' ? `${b.en}, ${b.unvan.en}` : `${b.tr}, ${b.unvan.tr}`);

/** Karadul düğmesinin yazısı: "Örümcek Biçimi: Veshra, Bin Diken" ya da 14. seviyede yalnız ad ve unvan. Başka düğmede (ve 220 ve altında) null. */
export function karadulDugmeAdi(state: BattleState, actor: Combatant, f: UsableFeature): string | null {
  if (f.effect.kind !== 'karadulSpider' || !karadulBicimOn(state)) return null;
  const b = dugmeBicimi(actor, !!f.effect.ana);
  if (!b) return null;
  return f.effect.ana ? karadulTamAd(b) : `${t().battle.label.featureName[f.key] ?? f.name}: ${karadulTamAd(b)}`;
}
