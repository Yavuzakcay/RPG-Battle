/**
 * Eşyanın oyundaki durumu (tek ölçüt; Dungeondex rozeti "Savaşta çalışır / Kısmen çalışır / Savaş dışı" ve Görev AKIN ödül havuzu
 * aynı yerden okur). Saf.
 */
import type { Item } from '../data/types';

export type ItemTone = 'ok' | 'part' | 'off';

/** Eşyanın savaşta veriyle tanımlı bir etkisi var mı. */
export function itemHasMechanic(it: Item): boolean {
  return Object.keys(it.effects ?? {}).length > 0 || !!(it.use || it.spells?.length || it.bonus || it.onHit || it.attack || it.paket || it.duduk || (it.passive && Object.keys(it.passive).length));
}

/** `part`: katalog eşyasının savaşta işleyen güçlerinden en az biri tam değil; hikâye ve savaş dışı güçler düşürmez. */
export function itemTone(it: Item): ItemTone {
  const oz = it.katalog?.ozellikler;
  if (!oz) return it.offCombat ? 'off' : 'ok';
  const act = oz.filter((o) => o.durum !== 'hikaye' && o.durum !== 'savas-disi');
  return !act.length ? (oz.length ? 'off' : 'ok') : act.every((o) => o.durum === 'calisir') ? 'ok' : 'part';
}
