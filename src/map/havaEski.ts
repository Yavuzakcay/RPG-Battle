/**
 * Görev HAVA-H3: haritadan taşınan eski hava tanımları (`data/hava-eski.json`, `scripts/hava-eski.mjs`). Kural sürümü < 125
 * savaşta varyantın kural ve efekt listesine eski yerlerine (`sira`) geri konur: 124 ve altı kayıt/replay birebir aynı.
 * Saf.
 */
import data from '../../data/hava-eski.json';
import type { MapRuleData } from './maps';

interface Entry<T> { sira: number; kural?: T; efekt?: T }
const D = data as unknown as { kurallar: Record<string, Array<Entry<MapRuleData>>>; efektler: Record<string, Array<Entry<unknown>>> };

function restore<T>(list: readonly T[], entries: Array<Entry<T>> | undefined, pick: (e: Entry<T>) => T | undefined): T[] {
  if (!entries?.length) return list as T[];
  const out = [...list];
  for (const e of [...entries].sort((a, b) => a.sira - b.sira)) {
    const v = pick(e);
    if (v !== undefined) out.splice(Math.min(e.sira, out.length), 0, v);
  }
  return out;
}

/** Varyantın kuralları + taşınmış eski hava kuralları (eski sırasıyla). */
export const withOldWeatherRules = (mapId: string, variantId: string, rules: readonly MapRuleData[]): MapRuleData[] =>
  restore(rules, D.kurallar[`${mapId}/${variantId}`], (e) => e.kural);

/** Varyantın tuval efektleri + taşınmış eski hava efektleri. */
export const withOldWeatherEffects = <T>(mapId: string, variantId: string, effects: readonly T[]): T[] =>
  restore(effects, D.efektler[`${mapId}/${variantId}`] as Array<Entry<T>> | undefined, (e) => e.efekt);

/** Taşınan kuralı olan varyantlar (test ve rapor). */
export const oldWeatherRuleKeys = (): string[] => Object.keys(D.kurallar);
