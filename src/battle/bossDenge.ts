/**
 * Görev MONSTER-BOSS-DENGE: 120 altındaki savaşta değişen katalog bosslarının eski hâli (`data/boss-denge-eski.json`, `loadMonsters`
 * yükler: `bossDengeEski`). Kayıt `combatantFromMonster`'da, saldırı ekleri `riderOf`'ta, efsanevi eylemler `legendaryOf`'ta buradan.
 * Kadim evre (`*wyrm`) 120'de eklendi: eski savaşta da yeni kayıt (eskisi yok).
 */
import { bossDengeEski, type Monster } from '../data';
import { bossDengeOn } from './bossDengeSurum';

export function bossDengeMonster(m: Monster, v: number): Monster {
  if (bossDengeOn(v)) return m;
  return (bossDengeEski.canavarlar[m.id] as Monster | undefined) ?? m;
}
/** Eski saldırı eki (yoksa undefined: çağıran yeni tabloyu okur). */
export function bossDengeRider<T>(monsterId: string | undefined, attackName: string, v: number | undefined): T | undefined {
  if (!monsterId || v === undefined || bossDengeOn(v)) return undefined;
  const m = bossDengeEski.canavarlar[monsterId] as Monster | undefined;
  return m?.riders?.[attackName] as T | undefined;
}
/** Eski efsanevi kayıt (yoksa undefined). */
export function bossDengeLegendary<T>(monsterId: string, v: number): T | undefined {
  if (bossDengeOn(v)) return undefined;
  return bossDengeEski.efsanevi[monsterId] as T | undefined;
}
