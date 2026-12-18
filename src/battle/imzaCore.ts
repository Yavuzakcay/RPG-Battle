/**
 * Kuyruk K50: imza alt sınıf çekirdeği (ağır bağımlılık yok; reducer sonu `syncAuras` buradan okur): kural açık mı
 * ve Taht Varlığı aurası (İmparator; içindeki dostlara WIS kurtulma bonusu). Saf.
 */
import { levelIn } from './classLevel';
import data from '../../data/imza.json';
import { gap64 } from './adjacency';
import { as2On } from './as2Surum';
import { houseRule, type HouseRuleId } from './houseRules';
import { isIncapacitated } from '../rules/conditions';
import type { Ability } from '../rules/abilities';
import type { BattleState, Combatant } from './types';
import { hexToFt } from '../rules/hexScale';

interface Pasif { sinif: string; ozellik: string; seviye: number; etki: Record<string, unknown>; k54?: boolean; surumMin?: number }
interface AltSinif { id: string; evKurali: string | null }
const SUBS = data.altSiniflar as unknown as AltSinif[];
const PASIF = data.pasifler as unknown as Pasif[];
/** Eski kayıt kimliği (dış paketin "Barış Alanı") → imza kimliği. */
export const imzaId = (id: string | undefined): string | undefined => (id ? (data.eskiKimlik as Record<string, string>)[id] ?? id : undefined);
export const isImza = (id: string | undefined): boolean => !!id && SUBS.some((s) => s.id === imzaId(id));

/**
 * Alt sınıf bu savaşta çalışır mı (sürüm 23+ ve ev kuralı; Birlik Manastırı'nda kural yok). Görev AS2: 78+ savaşta ev
 * kuralı kapısı yok (alt sınıf hep açık); 23–77 eski kayıt/replay eskisi gibi.
 */
export function imzaOn(state: Pick<BattleState, 'houseRules' | 'map' | 'kuralSurumu'>, sinif: string | undefined): boolean {
  const sub = SUBS.find((s) => s.id === imzaId(sinif));
  if (!sub || (state.kuralSurumu ?? 1) < data.surum) return false;
  return as2On(state) || sub.evKurali === null || houseRule(state, sub.evKurali as HouseRuleId);
}

/** Seviyeye göre tablo değeri (`{"3": x, "11": y}`). */
export function byLevel<T>(table: Record<string, T> | undefined, level: number): T | undefined {
  return Object.entries(table ?? {}).filter(([l]) => level >= Number(l)).sort((a, b) => Number(b[0]) - Number(a[0]))[0]?.[1];
}
/** Görev MC4: imza alt sınıfının sınıfının seviyesi (çoklu sınıfta `classLevels`; tek sınıfta karakter seviyesi). */
export const imzaLevel = (c: Pick<Combatant, 'level' | 'classLevels' | 'imza'>): number => levelIn(c, c.imza);

/**
 * PAKET-DUZELT-156 (156+): çoklu sınıfta birden çok imza alt sınıfı. Savaş başında (`imza.ts` `withImza`) `classLevels`'ta
 * 3+ seviyeli bütün imza alt sınıfları `imzalar`'a yazılır (iki ve üstüyse); 155 ve altında alan yok, yalnız `imza` (ilki).
 */
export const imzalarOf = (c: Pick<Combatant, 'imza' | 'imzalar'>): string[] => c.imzalar ?? (c.imza ? [c.imza] : []);
export const hasImza = (c: Pick<Combatant, 'imza' | 'imzalar'> | undefined, id: string): boolean => !!c && (c.imza === id || !!c.imzalar?.includes(id));
/** Bu imza alt sınıfının sınıf seviyesi. */
export const imzaLevelOf = (c: Pick<Combatant, 'level' | 'classLevels'>, id: string): number => levelIn(c, id);
/** Savaşçı bu imza alt sınıfının gözüyle (`imza` o alt sınıf: seviye, ev kuralı, eylem belirteçleri); tek imzada aynen. */
export const imzaView = (c: Combatant, id: string | undefined): Combatant => (!id || c.imza === id || !c.imzalar?.includes(id) ? c : { ...c, imza: id });
export const imzaPasifler = (c: Combatant): Pasif[] => (c.imzalar
  ? PASIF.filter((p) => c.imzalar!.includes(p.sinif) && levelIn(c, p.sinif) >= p.seviye)
  : PASIF.filter((p) => p.sinif === c.imza && imzaLevel(c) >= p.seviye));
/** Pasifin sahibi imza alt sınıfının sınıf seviyesi (tek imzada `imzaLevel`). */
export function pasifSeviye(c: Combatant, ozellik: string): number {
  if (!c.imzalar) return imzaLevel(c);
  const p = PASIF.find((x) => x.ozellik === ozellik && c.imzalar!.includes(x.sinif));
  return p ? levelIn(c, p.sinif) : imzaLevel(c);
}
/** 156+ savaş başı: savaşçının bütün imza alt sınıfları (iki ve üstüyse; yoksa `undefined`). */
export function imzalarFrom(c: Pick<Combatant, 'imza' | 'classLevels'>): string[] | undefined {
  if (!c.imza || !c.classLevels) return undefined;
  const all = [c.imza, ...Object.entries(c.classLevels).filter(([k, l]) => k !== c.imza && isImza(k) && l >= 3).map(([k]) => imzaId(k) as string)];
  const uniq = [...new Set(all)];
  return uniq.length > 1 ? uniq : undefined;
}

/** Taht Varlığı: auranın içindeki dostlara WIS kurtulma bonusu (sahibinin seviyesine göre). */
export function imzaAuraBonus(state: BattleState, c: Combatant, ability: Ability | undefined): number {
  if (!ability) return 0;
  let best = 0;
  for (const o of Object.values(state.combatants)) {
    if (o.side !== c.side || !o.imza || o.hp <= 0 || isIncapacitated(o.conditions) || !imzaOn(state, o.imza)) continue;
    for (const p of imzaPasifler(o)) {
      const a = p.etki.aura as { yaricapFt: Record<string, number>; save: Record<string, number>; yetenekler: string[] } | undefined;
      if (!a || !a.yetenekler.includes(ability)) continue;
      const lv = levelIn(o, p.sinif);
      const ft = byLevel(a.yaricapFt, lv) ?? 0;
      if (state.map && o.pos && c.pos && hexToFt(gap64(state, o, c), state) > ft) continue;
      best = Math.max(best, byLevel(a.save, lv) ?? 0);
    }
  }
  return best;
}
