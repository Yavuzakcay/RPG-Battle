/**
 * Görev KARADUL-BICIM: Karadul Çemberi'nin biçim verisi (`data/karadul.json` `bicimler`) ve "Veshrathul Vidua mı" sorusu. Yaprak modül
 * (karadul.ts, boss.ts, economy.ts, reduce.ts ve arayüz içe aktarır). Saf.
 */
import data from '../../data/karadul.json';
import type { LegendaryAction, LegendarySpec } from './boss';
import type { Combatant } from './types';

export { KARADUL_BICIM_VERSION, karadulBicimOn } from './karadulBicimSurum';

export interface KaradulBicimi {
  id: string; tr: string; en: string; seviye: number; boyut: Combatant['size']; can: number | Record<string, number>; ac: number; hiz: number;
  isirik: string; jeton: string;
  /** Görev KARADUL-ADLARI: adın (`tr` = `en`) yanındaki unvan; yalnız kartta, Dungeondex'te ve dönüşüm düğmesinde. */
  unvan: { tr: string; en: string };
  /** Yeteneğini ödünç aldığı canavar (`data/canavar-yetenekleri.json`). */
  yetenek?: string;
  ana?: { bacak: { zar: string; erisimFt: number }; adet: Record<string, number>; direnc: number; efsanevi: LegendarySpec };
}
export const KARADUL_BICIMLERI = data.bicimler as unknown as readonly KaradulBicimi[];
export const ISIRIK = 'Bite', BACAK = 'Leg Strike';
/** Veshrathul Vidua'nın kaydı. */
export const KARADUL_ANA = KARADUL_BICIMLERI.find((b) => b.ana) as KaradulBicimi & { ana: NonNullable<KaradulBicimi['ana']> };

/** Seviyeye göre veri satırı (`{"3": x, "10": y}` → seviyenin en büyük eşiği). */
export function byLevel<T>(table: Record<string, T>, level: number): T | undefined {
  return Object.entries(table).filter(([l]) => level >= Number(l)).sort((a, b) => Number(b[0]) - Number(a[0]))[0]?.[1];
}
/** Bu Karadul seviyesinde Örümcek Biçimi'nin verdiği biçim. */
export const orumcekBicimi = (level: number): KaradulBicimi | undefined =>
  KARADUL_BICIMLERI.filter((b) => !b.ana && level >= b.seviye).sort((a, b) => b.seviye - a.seviye)[0];
export const bicimCani = (b: KaradulBicimi, level: number): number => (typeof b.can === 'number' ? b.can : byLevel(b.can, level) ?? 0);

type Bicimli = Pick<Combatant, 'shape'>;
/** Veshrathul Vidua biçiminde mi (efsanevi gücü var ama boss sayılmaz). */
export const karadulAna = (c: Bicimli | undefined): boolean => !!c?.shape?.spider && c.shape.form === KARADUL_ANA.id;
/** Biçimin yeteneğini ödünç aldığı canavarın kimliği (Veshrath: Phase Spider). */
export const karadulYetenegi = (c: Bicimli): string | undefined =>
  (c.shape?.spider ? KARADUL_BICIMLERI.find((b) => b.id === c.shape?.form)?.yetenek : undefined);

/** İnsan biçimindeki değiştiriciler (biçimdeyken `shape.prev`). */
export const humanMods = (c: Pick<Combatant, 'shape' | 'modifiers'>): Combatant['modifiers'] => c.shape?.prev.modifiers ?? c.modifiers;
/** Alt sınıf DC'si: 8 + yeterlilik + insan biçimindeki CHA (biçim değişince düşmez). */
export const karadulDc = (c: Pick<Combatant, 'shape' | 'modifiers' | 'proficiency'>): number => 8 + c.proficiency + humanMods(c).cha;

/** Veshrathul Vidua'nın efsanevi eylemleri (kurtarma DC'si alt sınıfınki). */
export const karadulEfsanevi = (c: Combatant): LegendarySpec => ({ ...KARADUL_ANA.ana.efsanevi,
  actions: KARADUL_ANA.ana.efsanevi.actions.map((a): LegendaryAction => (a.kind === 'save' ? { ...a, dc: karadulDc(c) } : a)) });

/** Efsanevi yaratık sayılır mı (Son Öpücük'ün ölümü, imza güçleri): efsanevi eylemi harcanmış ya da Legendary Resistance'ı olan. Veshrathul Vidua sayılmaz. */
export const efsaneviYaratik = (c: Pick<Combatant, 'shape' | 'legendaryLeft' | 'resources'>): boolean =>
  !karadulAna(c) && (c.legendaryLeft !== undefined || (c.resources.legendaryResistance ?? 0) > 0);
