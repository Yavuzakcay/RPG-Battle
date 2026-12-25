/**
 * AKIN-BIYOM PR-2: Malek Koşusu. Altı renkli Malek kendi haritalarında art arda (dinlenme ve ödül yok), sonra herkesi ayağa
 * kaldıran bir uzun dinlenme, Vaat Edilen Bahçe'de teklif ve Çekirdek Taht'ta Kara Malek. Sıra ve kademe `data/boss-kademe.json`
 * `malek-dinlenmesiz` zincirinden (MALEK-KADEME-AYAR; kâğıtlar değişmez, ayar savaş kurulurken uygulanır): tablo değişince süren
 * koşunun sonraki savaşı da yeni değerle gelir.
 */
import { zincirler } from '../../data/boss-kademe.json';
import type { Combatant } from '../battle';
import { partiSeviyesi } from '../journey/akin';
import type { JourneyRoute, JourneyStop } from '../journey/types';
import { kademeSavasci, kademeSheet, type KademeZinciri } from './kademe';
import { KAGIT_PREFIX, kagitSheet, sheetFoeCombatant } from './sheetFoe';

/** Kurulum kartının ve koşunun kimliği (biyom kimliklerinin yanında). */
export const MALEK = 'malek';
export const MALEK_TEKLIF_HARITA = 'malek-teklif';
const Z = zincirler['malek-dinlenmesiz'] as KademeZinciri;
export const MALEK_SIRA: readonly string[] = Z.sira;

const adi = (hal: string): string => kagitSheet(`${KAGIT_PREFIX}${hal}`)?.name ?? hal;

export function malekRotasi(levels: readonly number[]): JourneyRoute {
  const son = MALEK_SIRA.length - 1;
  const savas = (hal: string, i: number): JourneyStop => ({
    id: hal, kind: 'battle', name: { tr: adi(hal), en: adi(hal) }, travelHours: 0, harita: { mapId: hal, variantId: 'gunduz' }, enemies: { [`${KAGIT_PREFIX}${hal}`]: 1 },
    ...(i === son ? { boss: hal, yenilince: MALEK_TEKLIF_HARITA } : {}),
  });
  const teklif: JourneyStop = { id: MALEK_TEKLIF_HARITA, kind: 'event', name: { tr: adi(MALEK_SIRA[son] as string), en: adi(MALEK_SIRA[son] as string) }, travelHours: 0, harita: { mapId: MALEK_TEKLIF_HARITA, variantId: 'gunduz' }, dinlenme: true, teklif: true };
  const stops = MALEK_SIRA.map(savas);
  stops.splice(son, 0, teklif);
  return { id: 'akin:malek', name: { tr: 'Malek Koşusu', en: 'Malek Run' }, level: partiSeviyesi(levels), stops, kosu: { kisa: 0, uzun: 0, ozel: 'malek', odulsuz: true } };
}

/** Durağın Malek'i, zincirdeki sırasının kademesiyle. */
export function malekDusmanlari(enemies: Readonly<Record<string, number>>): Combatant[] {
  return Object.keys(enemies).flatMap((anahtar) => {
    const hal = anahtar.slice(KAGIT_PREFIX.length);
    const sheet = kagitSheet(anahtar);
    const k = Z.kademeler[MALEK_SIRA.indexOf(hal)];
    return sheet && k ? [kademeSavasci(sheetFoeCombatant(kademeSheet(sheet, k), { id: `${hal}-1`, name: sheet.name }), k)] : [];
  });
}
