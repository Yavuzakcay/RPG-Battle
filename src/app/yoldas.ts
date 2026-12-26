/**
 * Görev YOLDAS-SAVAS / YOLDAS-DUDUK: yoldaşın canavar verisi ve gösterimi (saf). Çağırma `battle/duduk.ts`, düdük listeleri ve eski kaydın
 * geçişi `app/duduk.ts`, savaş sonu `app/yoldasSonuc.ts`, dinlenme `rules/yoldasDinlenme.ts`. Serüven ve Yolculuk'a gitmez.
 */
import yoldasData from '../../data/yoldas.json';
import { gemTam3Monster } from '../battle/gemTam3Core';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { getMonster, type Monster } from '../data';
import { crNumber } from '../data/monsterEnv';
import type { Yoldas } from '../rules/yoldas';

export { yoldasTuru, type YoldasTuru } from '../battle/duduk';

/** Kayıttaki yoldaşın canavarı (veride yoksa undefined: kayıt durur, savaşa girmez). */
export function yoldasCanavari(y: Pick<Yoldas, 'canavar'>): Monster | undefined {
  try { return getMonster(y.canavar); } catch { return undefined; }
}
/** Gösterilen değerler: taş ejderhada savaşın denge katmanlı canı ve AC'si (Dungeondex ve seçiciyle aynı). */
export const yoldasKarti = (m: Monster): Monster => gemTam3Monster(m, CURRENT_RULES);
export const yoldasAdi = (y: Pick<Yoldas, 'canavar' | 'ad'>): string => y.ad ?? yoldasCanavari(y)?.name ?? y.canavar;

/** Güçlü yoldaş: CR'si sahibinin seviyesinin `uyariCrOrani` katını aşıyor (Game Master'a uyarı; Akın'da en iyi derece yazılmaz). */
export const yoldasGuclu = (m: Pick<Monster, 'cr'>, seviye: number): boolean => crNumber(m.cr) > seviye * yoldasData.uyariCrOrani;
