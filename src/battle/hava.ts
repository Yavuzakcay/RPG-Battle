/**
 * Görev HAVA-H3 (kural sürümü 125): Game Master'ın seçtiği havanın (`map.weather`) mekaniği, tek kapı. Her hava bir Game Master
 * anahtarına bağlı (`data/hava.json` `mekanik.havalar[].anahtar`, `data/kural-kontrol.json` global, sürüm 125); kapalıyken hava
 * yalnız görseldir. Sis, Kar, Tipi ve Kum fırtınası mevcut harita kurallarını (fog, snowfall, sandstorm, wind) savaşa ekler
 * (`activeRules`), Yağmur/Fırtına/Zehir/Spor kendi sorgularıyla (`havaTur.ts` tur başı olayları). 124 ve altında hiçbiri
 * yok; haritanın kendi eski hava kuralları `src/map/havaEski.ts`'ten. Saf; `maprules.ts`'i içe aktarmaz (döngü yok).
 */
import data from '../../data/hava.json';
import { globalRule } from './ruleControl';
import { havaOn } from './havaSurum';
import type { MapRuleData } from '../map/maps';
import type { BattleState } from './types';

export interface HavaMekanik {
  anahtar: string;
  kurallar?: MapRuleData[];
  yagmur?: boolean;
  sonme?: 'yari' | 'hepsi';
  firtina?: boolean;
  simsek?: boolean;
  zehir?: boolean;
  spor?: boolean;
}
interface MekanikData {
  havalar: Record<string, HavaMekanik>;
  zehir: { dc: number; hasar: string; tur: string };
  spor: { dc: number; durum: string };
  simsek: { zar: string; esik: number; dc: number; durum: string };
}
export const HAVA_MEKANIK = (data as unknown as { mekanik: MekanikData }).mekanik;

type S = Pick<BattleState, 'map' | 'kuralSurumu'>;

/** Bu savaşta mekaniği açık hava (125+, hava seçili, Game Master anahtarı açık); yoksa null. */
export function havaMekanik(state: S): HavaMekanik | null {
  if (!havaOn(state) || !state.map?.weather) return null;
  const m = HAVA_MEKANIK.havalar[state.map.weather];
  if (!m || !globalRule(state, m.anahtar)) return null;
  return m;
}

/** Havanın savaşa eklediği harita kuralları, varyantın kurallarıyla birleşik (aynı kimlikte varyantınki; rüzgârda şiddet yükseği). */
export function withWeatherRules(state: S, rules: MapRuleData[]): MapRuleData[] {
  const add = havaMekanik(state)?.kurallar;
  if (!add?.length) return rules;
  const out = [...rules];
  for (const r of add) {
    const i = out.findIndex((x) => x.id === r.id);
    if (i < 0) out.push({ ...r });
    else if (r.id === 'wind') {
      const cur = out[i] as MapRuleData;
      const st = Math.max(Number(cur.strength ?? 0), Number(r.strength ?? 0));
      out[i] = { ...cur, strength: st };
    }
  }
  return out;
}

/** Yağmur (Yağmur ve Fırtına): pasif Algı −5, tur başında alev yüzeyleri söner. */
export const havaYagmur = (state: S): boolean => !!havaMekanik(state)?.yagmur;
/** Fırtına: stormRules davranışı (menzilli saldırı dezavantajı, uçuş ×2). */
export const havaFirtina = (state: S): boolean => !!havaMekanik(state)?.firtina;
