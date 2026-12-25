/**
 * KUCUK-ARTIK-1 (yalnız görünüm): zeminin ekranda yazan adı. Haritanın `zeminAdlari` alanı harfe o haritaya özgü ad verir (Şehir
 * Meydanı'nda `k` bahçe duvarıdır); kural, engel metni ve zemin harfi aynıdır. Alanı olmayan haritada ad kataloğunki.
 */
import { getLang } from '../i18n';
import { shownTerrainName } from '../battle/hiddenObjects';
import type { BattleState } from '../battle/types';
import { haritaOf } from '../map/maps';
import { TERRAIN } from '../map/terrain';
import type { Offset } from '../rules/hex';
import { motorText } from './motorText';

const ozel = (state: BattleState, ch: string): string | undefined => haritaOf(state.map)?.zeminAdlari?.[ch]?.[getLang() === 'en' ? 'en' : 'tr'];

/** Zemin harfinin bu savaşın haritasındaki adı. */
export const zeminHarfAdi = (state: BattleState, ch: string): string => ozel(state, ch) ?? motorText(TERRAIN[ch]?.name ?? ch);

/** Altıgenin adı; nesne, büyü duvarı ya da haritanın `zeminTuru` kaydı zeminin adını değiştirdiyse o kalır. */
export function zeminAdi(state: BattleState, at: Offset): string {
  const ad = shownTerrainName(state, at), ch = state.map?.tiles[at.row]?.[at.col] ?? '#';
  return ad === TERRAIN[ch]?.name ? zeminHarfAdi(state, ch) : motorText(ad);
}
