/**
 * "Dar kenar" (ev kuralı, kural sürümü 145+; Game Master anahtarı `darKenar`; veri `data/dar-kenar.json`, DECISIONS.md DAR-KENAR).
 * Zemininin bir kısmı uçurum olan altıgene KENDİ hareketiyle (yürüyüş, atlayışın inişi) giren yaratık Acrobatics (DEX) kontrolü
 * atar; başarısızsa kenardan düşer (tek düşme işlevi `fall.ts`: tepkiler, hasar, Prone). DC zemin payından; çok altıgenli gövdede
 * kapladığı altıgenlerin ortalama payı. Yürüyüş başına tek zar: yoldaki en yüksek DC'li yerde; bir turda aynı yer için yalnız ilk
 * giriş. Uçan, süzülen, tırmanan, yer altındaki ve batık muaf; itilme ve ışınlanmada zar yok. Veri yalnız v2 haritalarda
 * (`haritaOf(...).kenar`, ızgaradan derlenir). Saf.
 */
import veri from '../../data/dar-kenar.json';
import { hexKey, neighbors, type Offset } from '../rules/hex';
import type { Rng } from '../rules/dice';
import { skillBonus } from '../rules/skills';
import yz from '../../data/yapay-zeka.json';
import { haritaOf } from '../map/maps';
import { bodyAt } from './body';
import { turnKey } from './dragon';
import { fall } from './fall';
import { isAirborne } from './flight';
import { checkEffect } from './maprules';
import { occupantAt, terrainAt } from './movement';
import { applyEvents } from './reduce';
import { globalRule } from './ruleControl';
import type { BattleEvent, BattleState, Combatant } from './types';

export const DAR_KENAR = 'darKenar';
const YZ = yz.darKenar;
/** Savaşçının tur kaydı (`traitTurns`): "<tur>|<altıgen>;<altıgen>": bu turda kontrolü yapılmış yerler. */
const KAYIT = 'darKenar';

type S = Pick<BattleState, 'map' | 'kuralSurumu' | 'multiHex' | 'multiHexMax' | 'hexFeet'>;
export interface KenarYeri { pay: number; dc: number; ft: number }

/** Haritanın dar kenar verisi (kural açıksa); yoksa null. */
export function kenarVerisi(state: S): { ft: number; pay: Record<string, number> } | null {
  if (!state.map?.izgara) return null;
  const k = haritaOf(state.map)?.kenar;
  return k && globalRule(state, DAR_KENAR) ? k : null;
}
/** Zemin payının DC'si (Game Master parametreleri `dc75`, `dc50`, `dc25`, `dc0`). */
export function kenarDc(state: S, pay: number): number | null {
  if (pay >= veri.sayilmaz) return null;
  const r = globalRule(state, DAR_KENAR);
  const b = veri.bantlar.find((x) => pay >= x.enAz);
  if (!r || !b) return null;
  const v = r[`dc${b.enAz}`];
  return typeof v === 'number' ? v : b.dc;
}
/** Uçmayan, tırmanmayan, yüzeydeki yaratık kenarda dengede durmak zorunda mı. */
export const kenardaYurur = (c: Pick<Combatant, 'altitudeFt' | 'burrowed' | 'climbing'> & Combatant): boolean =>
  !isAirborne(c) && !c.burrowed && !c.climbing && (c.altitudeFt ?? 0) === 0 && !c.riding;

/** Gövdenin ortalama zemin payı (hiç kenara değmiyorsa null); harita, boyut ve altıgen başına bir kez. */
const PAYLAR = new WeakMap<object, Map<string, number | null>>();
function govdePayi(state: S, pay: Record<string, number>, c: Combatant, at: Offset): number | null {
  let m = PAYLAR.get(pay);
  if (!m) { m = new Map(); PAYLAR.set(pay, m); }
  const anahtar = `${c.size}|${state.multiHex ? state.multiHexMax ?? 1 : 0}|${state.hexFeet ?? 5}|${hexKey(at)}`;
  const eski = m.get(anahtar);
  if (eski !== undefined) return eski;
  const govde = bodyAt(state, c, at);
  let top = 0, degdi = false;
  for (const h of govde) { const p = pay[hexKey(h)]; if (p !== undefined) degdi = true; top += p ?? 100; }
  const v = degdi ? Math.round(top / govde.length) : null;
  m.set(anahtar, v);
  return v;
}

/** Yaratık `at`'e girerse dar kenarda mı (gövdenin ortalama zemin payı). */
export function kenarYeri(state: S, c: Combatant, at: Offset): KenarYeri | null {
  const k = kenarVerisi(state);
  if (!k || !kenardaYurur(c)) return null;
  const pay = govdePayi(state, k.pay, c, at);
  if (pay === null) return null;
  const dc = kenarDc(state, pay);
  return dc === null ? null : { pay, dc, ft: k.ft };
}

const gecilen = (state: BattleState, c: Combatant): Set<string> => {
  const [tur, liste] = (c.traitTurns?.[KAYIT] ?? '').split('|');
  return new Set(tur === turnKey(state) && liste ? liste.split(';') : []);
};
export interface KenarAdimi extends KenarYeri { i: number; at: Offset }
/** Yolda zar istenen yer: bu turda henüz girilmemiş en yüksek DC'li dar kenar (eşitlikte ilki); yoksa null. */
export function kenarAdimi(state: BattleState, c: Combatant, yol: readonly Offset[]): KenarAdimi | null {
  if (!kenarVerisi(state)) return null;
  const eski = gecilen(state, c);
  let iyi: KenarAdimi | null = null;
  yol.forEach((at, i) => {
    if (eski.has('*') || eski.has(hexKey(at))) return;
    const y = kenarYeri(state, c, at);
    if (y && (!iyi || y.dc > iyi.dc)) iyi = { ...y, i, at };
  });
  return iyi;
}

/** Düşülecek altıgen: gövdeye değen en yakın boş uçurum (`u`) altıgeni (satır, sütun sırası). */
function dusulecek(state: BattleState, c: Combatant, at: Offset): Offset | null {
  const size = { cols: state.map!.tiles[0]!.length, rows: state.map!.tiles.length };
  let halka: Offset[] = bodyAt(state, c, at);
  const gor = new Set(halka.map(hexKey));
  for (let d = 0; d < 3; d++) {
    const yeni: Offset[] = [];
    for (const h of halka) for (const n of neighbors(h, size)) if (!gor.has(hexKey(n))) { gor.add(hexKey(n)); yeni.push(n); }
    const bos = yeni.filter((h) => terrainAt(state, h).char === 'u' && !occupantAt(state, h, c.id)).sort((a, b) => a.row - b.row || a.col - b.col);
    if (bos.length) return bos[0] as Offset;
    halka = yeni;
  }
  return null;
}

/**
 * Kenara giriş: kontrol, başarıda yolun bütün kenar yerleri bu tur için geçilmiş sayılır; başarısızlıkta uçuruma düşer ve hareketi
 * biter. `current`: yaratık `adim.at`'teyken. Dönen `dustu` yürüyüşü keser.
 */
export function kenarOlaylari(current: BattleState, id: string, adim: KenarAdimi, yol: readonly Offset[], rng: Rng, dikkatli = false): { events: BattleEvent[]; dustu: boolean } {
  const c = current.combatants[id] as Combatant;
  const ev = checkEffect(c, DAR_KENAR, `dar kenar (zemin %${adim.pay})`, 'acrobatics', adim.dc, rng, current, undefined, dikkatli);
  if (ev.roll?.success) {
    const yerler = new Set([...gecilen(current, c), ...yol.filter((h) => kenarYeri(current, c, h)).map(hexKey)]);
    return { events: [ev, { type: 'trait_turn', actorId: id, trait: KAYIT, key: `${turnKey(current)}|${[...yerler].join(';')}` }], dustu: false };
  }
  const pit = dusulecek(current, c, adim.at);
  const dusen: BattleEvent = { ...ev, ...(pit ? { moveTo: pit } : {}), stopMovement: true };
  const events: BattleEvent[] = [dusen];
  events.push(...fall(applyEvents(current, events), id, adim.ft, 'kenar', rng, pit ? { at: pit } : {}));
  return { events, dustu: true };
}

/** Yaklaşık düşme olasılığı (d20 + beceri; `avantajli`: dikkatli hareket). Önizleme ve yapay zekâ. */
export function kenarDusmeP(c: Combatant, dc: number, avantajli = false): number {
  const p = Math.min(1, Math.max(0, (dc - skillBonus(c, 'acrobatics') - 1) / 20));
  return avantajli ? p * p : p;
}
/**
 * Kuru çalıştırma (yapay zekâ, hareket menzili): yaratık bütün kenarları bu tur geçmiş sayılır, sabit zar yürüyüşü kesmez; yol ve
 * maliyet aynı. Durum başına bir kez.
 */
const GECMIS = new WeakMap<BattleState, Map<string, BattleState>>();
export function kenarsiz(state: BattleState, id: string): BattleState {
  const k = kenarVerisi(state), c = state.combatants[id];
  if (!k || !c) return state;
  let m = GECMIS.get(state);
  if (!m) { m = new Map(); GECMIS.set(state, m); }
  let s = m.get(id);
  if (!s) {
    s = { ...state, combatants: { ...state.combatants, [id]: { ...c, traitTurns: { ...c.traitTurns, [KAYIT]: `${turnKey(state)}|*` } } } };
    m.set(id, s);
  }
  return s;
}

/** Yapay zekâ: kenarın risk puanı (düşme olasılığı × ağırlık; canı az olana katı). */
export const kenarPuani = (c: Combatant, dc: number): number => Math.round(kenarDusmeP(c, dc) * YZ.agirlik * (c.hp <= YZ.azCan ? YZ.azCanCarpan : 1));
export const kenarRiski = (state: S, c: Combatant, at: Offset): number => { const y = kenarYeri(state, c, at); return y ? kenarPuani(c, y.dc) : 0; };

/** Dikkatli hareket: maliyet çarpanı (kural açıksa ve Game Master izin veriyorsa), yoksa null. */
export function dikkatliCarpan(state: S): number | null {
  const r = kenarVerisi(state) ? globalRule(state, DAR_KENAR) : undefined;
  return r && r.dikkatli !== 0 ? veri.dikkatli.maliyet : null;
}
