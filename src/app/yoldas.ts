/**
 * Görev YOLDAS-SAVAS: yoldaşın canavar verisiyle birleştiği yer (saf): seçilebilir yoldaşlar, savaşa giriş ve güçlü yoldaş uyarısı.
 * Kayıt biçimi `rules/yoldas.ts`, dinlenme `rules/yoldasDinlenme.ts`, savaş sonu `app/yoldasSonuc.ts`, savaş güçleri `battle/yoldas179.ts`. Yoldaş Game Master savaşına, odaya ve (dinlenmiş
 * kopyayla) Akın'a gider; Serüven ve Yolculuk partinin kendi kopyasını oynar.
 */
import yoldasData from '../../data/yoldas.json';
import { combatantFromMonster, type Combatant } from '../battle';
import { gemTam3Monster } from '../battle/gemTam3Core';
import { allyOnlyMonster, k109Abilities } from '../battle/katalog109Data';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { creatureTypeAt } from '../battle/srdD1';
import { getMonster, gizliIkizler, isFusionMonster, katalogMonsters, monsters, type Monster } from '../data';
import { crNumber } from '../data/monsterEnv';
import type { SavedCharacter } from '../rules/builder';
import { gemYoldasOf } from '../rules/gemYoldas';
import { savasYoldasi, type Yoldas } from '../rules/yoldas';

export type YoldasTuru = 'hayvan' | 'fuzyon' | 'tas' | 'dost';
export const YOLDAS_TURLERI: readonly YoldasTuru[] = ['hayvan', 'fuzyon', 'tas', 'dost'];

/** Canavar yoldaş olabilir mi ve hangi türde: taş ejderha, yalnız dost yaratık, füzyon hayvanı ya da hayvan (Beast). */
export function yoldasTuru(m: Monster): YoldasTuru | null {
  if (gemYoldasOf(m.id)) return 'tas';
  if (allyOnlyMonster(m.id)) return 'dost';
  if (isFusionMonster(m)) return 'fuzyon';
  return (creatureTypeAt(m.id) ?? m.creatureType) === 'beast' ? 'hayvan' : null;
}
/** Seçilebilir bütün yoldaşlar (canavar verisi yüklüyken): tür sırasıyla, içinde CR ve ad. Yalnız çizimi farklı ikiz listede yok; onu daha önce almış karakterde çalışır. */
export function yoldasAdaylari(): Array<{ m: Monster; tur: YoldasTuru }> {
  return [...monsters, ...katalogMonsters].flatMap((m) => { const tur = gizliIkizler.has(m.id) ? null : yoldasTuru(m); return tur ? [{ m, tur }] : []; })
    .sort((a, b) => YOLDAS_TURLERI.indexOf(a.tur) - YOLDAS_TURLERI.indexOf(b.tur) || crNumber(a.m.cr) - crNumber(b.m.cr) || a.m.name.localeCompare(b.m.name));
}
/** Kayıttaki yoldaşın canavarı (veride yoksa undefined: kayıt durur, savaşa girmez). */
export function yoldasCanavari(y: Pick<Yoldas, 'canavar'>): Monster | undefined {
  try { return getMonster(y.canavar); } catch { return undefined; }
}
/** Gösterilen değerler: taş ejderhada savaşın denge katmanlı canı ve AC'si (Dungeondex ve seçiciyle aynı). */
export const yoldasKarti = (m: Monster): Monster => gemTam3Monster(m, CURRENT_RULES);
export const yoldasAdi = (y: Pick<Yoldas, 'canavar' | 'ad'>): string => y.ad ?? yoldasCanavari(y)?.name ?? y.canavar;

type Sahip = Pick<SavedCharacter, 'id' | 'sheet' | 'yoldaslar' | 'yoldasSecili'>;
/** Karakterin savaşa giden yoldaşı ve canavarı. */
export function gidenYoldas(ch: Sahip): { y: Yoldas; m: Monster } | undefined {
  const y = savasYoldasi(ch), m = y && yoldasCanavari(y);
  return y && m ? { y, m } : undefined;
}
/** Yoldaş savaşçısı: parti tarafında, sahibinin oyuncusu yönetir; kayıtlı can, Exhaustion ve haklarla başlar. */
export function yoldasSavascisi(ch: Sahip, id: string): Combatant | undefined {
  const g = gidenYoldas(ch);
  if (!g) return undefined;
  const c = combatantFromMonster(g.m, { id, ...(g.y.ad ? { name: g.y.ad } : {}) });
  return { ...c, side: 'party', ownerId: ch.id, hp: Math.max(1, Math.min(c.maxHp, g.y.hp ?? c.maxHp)), ...(g.y.bitkinlik ? { exhaustion: g.y.bitkinlik } : {}),
    yoldas: { no: g.y.no, ...(g.y.kaynak ? { kaynak: g.y.kaynak } : {}) } };
}
/** Dar haritada ne olur: Gargantuan yoldaş sığmayabilir; Size Shift'i olan (`resize`) küçülerek girer; öbürleri null. */
export const darHarita = (m: Pick<Monster, 'id' | 'size'>): 'sigmaz' | 'kuculur' | null =>
  (m.size !== 'G' ? null : k109Abilities({ kuralSurumu: CURRENT_RULES }, m.id, [] as Array<{ id: string; kind?: string }>).some((a) => a.kind === 'resize') ? 'kuculur' : 'sigmaz');
/** Güçlü yoldaş: CR'si sahibinin seviyesinin `uyariCrOrani` katını aşıyor (yalnız Game Master'a uyarı). */
export const yoldasGuclu = (m: Pick<Monster, 'cr'>, seviye: number): boolean => crNumber(m.cr) > seviye * yoldasData.uyariCrOrani;
