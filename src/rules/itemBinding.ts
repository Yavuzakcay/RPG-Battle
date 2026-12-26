/**
 * Görev KARAR104 (A10, kural sürümü 104; TE99 K-D2, KARAR101 5e): silah olan büyülü eşyanın bağlı olduğu silah. SRD 5.2.1 s. 253
 * Weapon +1/+2/+3 "You have a bonus to attack and damage rolls made with this magic weapon": bonus ve isabet eki yalnız o silahla.
 * Uygun silahlar `data/esya-silah-bagi.json` (SRD eşya türü satırından); karakterde `silahBagi` (eşya adı → silah adı), yoksa ya da
 * geçersizse ana silah (sayfadaki ilk uygun silah). Uygun silah taşımayan karakterde eşya hiçbir silaha bağlı değil. Saf.
 * Görev KUSANMA (204+): büyülü silah kendi silahıdır (`kusanma.ts`); bu bağ Mühür Taşı, efsun ve eski kayıt içindir.
 */
import data from '../../data/esya-silah-bagi.json';
import { items, obtainable, weapons } from '../data';
import type { CharacterSheet } from './stats';
import { kusanili } from './kusanmaHook';
import { silahKimligi } from './silahKimlik';

type Rule = 'any' | 'melee' | string[];
const RULES = (data as { esyalar: Record<string, Rule> }).esyalar;

/** Eşya (adıyla) bir silaha bağlanan türden mi. */
export const bindableItem = (itemName: string): boolean => {
  const id = items.find((i) => i.name === itemName)?.id;
  return !!id && RULES[id] !== undefined;
};

/** Eşyaya bağlanabilen silah kimlikleri (`data/weapons.json`). */
export function eligibleWeaponIds(itemName: string): string[] {
  const id = items.find((i) => i.name === itemName)?.id;
  const rule = id ? RULES[id] : undefined;
  if (!rule) return [];
  // Görev KANCA-122 C: edinilemez silahlar (ateşli) bağ seçeneği değil.
  if (rule === 'any') return weapons.filter(obtainable).map((w) => w.id);
  if (rule === 'melee') return weapons.filter((w) => obtainable(w) && !w.ranged).map((w) => w.id);
  return [...rule];
}

/** Sayfadaki silahlardan eşyaya uygun olanlar (adlar, sayfa sırasıyla; tekrarsız). */
export function eligibleWeaponsOf(sheet: Pick<CharacterSheet, 'weapons'>, itemName: string): string[] {
  const ok = new Set(eligibleWeaponIds(itemName));
  const names = (kusanili(sheet).weapons ?? []).filter((x) => ok.has(weapons.find((w) => w.name === x.name)?.id ?? '')).map((x) => x.esya ?? x.name);
  return [...new Set(names)];
}

/** Eşyanın bağlı olduğu silahın adı: seçim geçerliyse o, yoksa ana silah (ilk uygun); uygun silah yoksa null. */
export function boundWeaponName(sheet: Pick<CharacterSheet, 'weapons' | 'silahBagi'>, itemName: string): string | null {
  // Görev KUSANMA: büyülü silah kendisine bağlı.
  const v = kusanili(sheet);
  if (v.weapons?.some((w) => w.esya === itemName)) return itemName;
  const ok = eligibleWeaponsOf(v, itemName);
  const pick = sheet.silahBagi?.[itemName];
  return pick && ok.includes(pick) ? pick : ok[0] ?? null;
}

/** Bağlı silahın kimliği (`AttackOption.weaponId`), yoksa null. */
export function boundWeaponId(sheet: Pick<CharacterSheet, 'weapons' | 'silahBagi'>, itemName: string): string | null {
  const n = boundWeaponName(sheet, itemName);
  const e = n ? kusanili(sheet).weapons?.find((w) => (w.esya ?? w.name) === n) : undefined;
  const id = e && weapons.find((w) => w.name === e.name)?.id;
  return id ? silahKimligi(id, e.esya && items.find((i) => i.name === e.esya)?.id) : null;
}

/** Eşyanın silahı: kimlik; `null` uygun silah yok; `undefined` silaha bağlanan türden değil. */
export const esyaSilahi = (sheet: Pick<CharacterSheet, 'weapons' | 'silahBagi'>, itemName: string): string | null | undefined =>
  (bindableItem(itemName) || kusanili(sheet).weapons?.some((w) => w.esya === itemName) ? boundWeaponId(sheet, itemName) : undefined);
