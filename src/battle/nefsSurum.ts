/**
 * Görev EMMARE-KAMILE (kural sürümü 233; DECISIONS.md EMMARE-KAMILE): iki CR 40 varlık: sekiz güç, her 200 canda bir eşik, Teklif.
 * 232 ve altı savaş aynen. Yaprak modül: durum süren etkide (`ActiveEffect.nefs`), sorgular yalnız ona bakar.
 */
import type { ActiveEffect, Combatant } from './types';

export const NEFS_VERSION = 233;
export const nefsOn = (state: { kuralSurumu?: number }): boolean => (state.kuralSurumu ?? 1) >= NEFS_VERSION;

/** Varlığın durumu: geçilen eşik (0–7, geri dönmez), Teklif'i kabul sayısı, çıplak ruh mu, bu turda reddedenler, birinci biçimin jetonu. */
export interface NefsDurum { gecen: number; kabul: number; ruh?: true; ret?: string[]; jeton?: string }

export const nefsEtkiId = (id: string): string => `nefs:${id}`;
export const nefsEtkisi = (c: Pick<Combatant, 'effects'> | undefined): ActiveEffect | undefined => c?.effects?.find((e) => e.nefs);
/** Çıplak ruh: saldırmaz, hedef alınmaz, hasar ve iyileşme almaz. */
export const nefsRuh = (c: Pick<Combatant, 'effects'> | undefined): boolean => !!nefsEtkisi(c)?.nefs?.ruh;
/** Varlığın tuttuğu kahraman (Rafet, Kâmile'nin Teklif'i). */
export const nefsTarafId = (id: string): string => `nefs:taraf:${id}`;
export const nefsHasidId = (id: string): string => `nefs:hasid:${id}`;
export const nefsFettanId = (id: string): string => `nefs:fettan:${id}`;

/**
 * Reducer: varlığın canı hiçbir yoldan 1'in altına inmez; çıplak ruhun canı değişmez. Ham olaydan sonra, ölüm işaretinden önce.
 * Çözülme önce etkiyi bitirir, sonra canı sıfırlar.
 */
export function nefsCanTut(prev: Combatant | undefined, c: Combatant): Combatant {
  const d = nefsEtkisi(c)?.nefs;
  if (!d) return c;
  const hp = d.ruh ? prev?.hp ?? c.hp : Math.max(1, c.hp);
  return c.hp === hp && c.life === 'alive' ? c : { ...c, hp, life: 'alive', deathSaves: { successes: 0, failures: 0 }, conditions: c.conditions.filter((x) => x !== 'Unconscious') };
}

/** Jeton: çıplak ruh birinci biçimiyle, ikinci biçimdeki varlık kendi görseliyle çizilir. */
export function nefsJetonu(c: Combatant, d: NefsDurum): Partial<Combatant> {
  const src = d.ruh ? d.jeton : (c.faz ?? 1) >= 2 ? c.fazlar?.[0]?.gorsel : undefined;
  return src && c.avatar && c.avatar.src !== src ? { avatar: { ...c.avatar, src, fallbacks: undefined, asleepSrc: undefined } } : {};
}
