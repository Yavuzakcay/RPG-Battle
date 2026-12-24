/**
 * Görev YOLDAS-SAVAS: yoldaşın canavar verisiyle birleştiği yer (saf): seçilebilir yoldaşlar, savaşa giriş, savaş sonu, dinlenme ve güçlü
 * yoldaş uyarısı. Kayıt biçimi `rules/yoldas.ts`, savaş güçleri `battle/yoldas178.ts`. Yoldaş yalnız Game Master savaşına ve odaya gider;
 * Serüven ve Yolculuk partinin kendi kopyasını oynar.
 */
import yoldasData from '../../data/yoldas.json';
import { combatantFromMonster, type BattleEvent, type BattleState, type Combatant } from '../battle';
import { allyOnlyMonster } from '../battle/katalog109Data';
import { olumNedeni } from '../battle/olumNedeni';
import { creatureTypeAt } from '../battle/srdD1';
import { kalanHaklar } from '../battle/yoldas178Core';
import { getMonster, isFusionMonster, katalogMonsters, monsters, type Monster } from '../data';
import { crNumber } from '../data/monsterEnv';
import type { SavedCharacter } from '../rules/builder';
import { gemYoldasOf, sereneExhaustion } from '../rules/gemYoldas';
import { savasYoldasi, yoldasDurumYaz, yoldaslarDinlen, yoldaslarOf, type Yoldas, type YoldasDurumu } from '../rules/yoldas';

export type YoldasTuru = 'hayvan' | 'fuzyon' | 'tas' | 'dost';
export const YOLDAS_TURLERI: readonly YoldasTuru[] = ['hayvan', 'fuzyon', 'tas', 'dost'];

/** Canavar yoldaş olabilir mi ve hangi türde: taş ejderha, yalnız dost yaratık, füzyon hayvanı ya da hayvan (Beast). */
export function yoldasTuru(m: Monster): YoldasTuru | null {
  if (gemYoldasOf(m.id)) return 'tas';
  if (allyOnlyMonster(m.id)) return 'dost';
  if (isFusionMonster(m)) return 'fuzyon';
  return (creatureTypeAt(m.id) ?? m.creatureType) === 'beast' ? 'hayvan' : null;
}
/** Seçilebilir bütün yoldaşlar (canavar verisi yüklüyken): tür sırasıyla, içinde CR ve ad. */
export function yoldasAdaylari(): Array<{ m: Monster; tur: YoldasTuru }> {
  return [...monsters, ...katalogMonsters].flatMap((m) => { const tur = yoldasTuru(m); return tur ? [{ m, tur }] : []; })
    .sort((a, b) => YOLDAS_TURLERI.indexOf(a.tur) - YOLDAS_TURLERI.indexOf(b.tur) || crNumber(a.m.cr) - crNumber(b.m.cr) || a.m.name.localeCompare(b.m.name));
}
/** Kayıttaki yoldaşın canavarı (veride yoksa undefined: kayıt durur, savaşa girmez). */
export function yoldasCanavari(y: Pick<Yoldas, 'canavar'>): Monster | undefined {
  try { return getMonster(y.canavar); } catch { return undefined; }
}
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
/** Güçlü yoldaş: CR'si sahibinin seviyesinin `uyariCrOrani` katını aşıyor (yalnız Game Master'a uyarı). */
export const yoldasGuclu = (m: Pick<Monster, 'cr'>, seviye: number): boolean => crNumber(m.cr) > seviye * yoldasData.uyariCrOrani;

/** Biten savaşta yoldaşın kaydı: kalan can, Exhaustion, azalan haklar; öldüyse zaman, harita ve neden. */
export function yoldasSonucu(ch: SavedCharacter, state: BattleState, ek?: { olaylar?: readonly BattleEvent[]; zaman?: string }): SavedCharacter {
  const c = Object.values(state.combatants).find((x) => x.yoldas && (x.allegiance?.ownerId ?? x.ownerId) === ch.id);
  const y = c && yoldaslarOf(ch).find((k) => k.no === c.yoldas!.no);
  if (!c || !y) return ch;
  const harita = state.map?.id;
  const tam = yoldasCanavari(y)?.hp ?? c.maxHp;
  const kaynak = kalanHaklar(c);
  const d: YoldasDurumu = c.life === 'dead'
    ? { hp: 0, olu: true, olum: { zaman: ek?.zaman ?? new Date().toISOString(), neden: 'savas', ...(harita ? { harita } : {}), ...olumNedeni(state, ek?.olaylar, c.id) } }
    : { ...(c.hp < tam ? { hp: Math.max(0, c.hp) } : {}), ...((c.exhaustion ?? 0) > 0 ? { bitkinlik: c.exhaustion } : {}), ...(kaynak ? { kaynak } : {}) };
  return yoldasDurumYaz(ch, y.no, d);
}

/**
 * Karakterin dinlenmesinden sonra yoldaşları da dinlenir; götürdüğü yoldaş Delta ejderhaysa (Serene Presence) sahibinin ve yoldaşların
 * Exhaustion'ı ayrıca azalır. `parti`: aynı anda dinlenen parti (Game Master kurulumu); yoksa yalnız kendi yoldaşı.
 */
export function yoldasDinlenmesi(ch: SavedCharacter, tur: 'kisa' | 'uzun', parti: readonly SavedCharacter[] = [ch]): SavedCharacter {
  const ek = Math.max(0, ...parti.map((p) => { const g = gidenYoldas(p), h = g && gemYoldasOf(g.m.id); return h?.hat === 'delta' ? sereneExhaustion(h.evre, tur) : 0; }));
  const once = ch.status?.exhaustion ?? 0;
  const status = ek > 0 && once > 0 && !ch.status?.dead ? (({ exhaustion: _e, ...s }) => ({ ...s, ...(once > ek ? { exhaustion: once - ek } : {}) }))(ch.status!) : ch.status;
  return yoldaslarDinlen(status === ch.status ? ch : { ...ch, status }, tur, ek);
}
