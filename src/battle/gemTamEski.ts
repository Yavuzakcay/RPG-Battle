/**
 * Görev GEM-TAM Faz 1 (kural sürümü 132): 131 ve altındaki savaşta 20 taş ejderhanın eski katalog kaydı (`data/gem-tam-eski.json`,
 * `loadMonsters` yükler). Kayıt `combatantFromMonster`'da, saldırı ekleri `riderOf`'ta, efsanevi eylemler `legendaryOf`'ta buradan
 * (MONSTER-BOSS-DENGE `bossDenge.ts` kalıbı). Yaprak modül.
 */
import { gemTamEski, type Monster } from '../data';
import { GEM_TAM1_VERSION } from './gemTamSurum';

const eski = (v: number | undefined): boolean => v !== undefined && v < GEM_TAM1_VERSION;
export function gemTamMonster(m: Monster, v: number): Monster {
  if (!eski(v)) return m;
  return (gemTamEski.canavarlar[m.id] as Monster | undefined) ?? m;
}
/** Eski saldırı eki (131 ve altı; yoksa undefined: çağıran yeni tabloyu okur). Eski kayıt varsa eki olmayan saldırı için `null`. */
export function gemTamRider<T>(monsterId: string | undefined, attackName: string, v: number | undefined): T | null | undefined {
  if (!monsterId || !eski(v)) return undefined;
  const m = gemTamEski.canavarlar[monsterId] as Monster | undefined;
  if (!m) return undefined;
  return (m.riders?.[attackName] as T | undefined) ?? null;
}
/** Eski efsanevi kayıt (131 ve altı; yoksa undefined). */
export function gemTamLegendary<T>(monsterId: string, v: number): T | undefined {
  if (!eski(v)) return undefined;
  return gemTamEski.efsanevi[monsterId] as T | undefined;
}
