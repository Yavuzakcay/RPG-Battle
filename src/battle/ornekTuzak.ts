/**
 * Görev SRD-KALAN: SRD 5.2.1 örnek tuzakları (s. 199–201), Game Master haritaya koyar (`place_trap`; veri `data/ornek-tuzaklar.json`,
 * durum `map.traps`). Haritaların kendi tuzaklarının kuralları kullanılır: girince tetiklenir (`enterHexEvents`), Arama ve pasif Algı
 * bulur, bulunan/tetiklenen listeleri (`trapsFound`/`trapsSprung`) ve işaretler ortaktır. Çukur `pitFall` gibi: düşen sonraki turunu
 * yitirir (⚠ SRD tırmanma takımı ister, derinliğe bakılmaz). Yuvarlanan taş inisiyatif yerine her tur başında yürür (⚠). Saf.
 */
import veri from '../../data/ornek-tuzaklar.json';
import { areaHexes, stepToward } from '../rules/area';
import { rollDice, rollTag, type Rng } from '../rules/dice';
import { hexFeetOf, hexesWithin, withinFt } from '../rules/hexScale';
import { hexKey, line, sameHex, withinRange, type Offset } from '../rules/hex';
import { skillBonus } from '../rules/skills';
import { terrainOf } from '../map/terrain';
import { bodyAt, touchesHexes } from './body';
import { fail, finish, isTargetable, type CommandResult } from './common';
import { sightBlockedBetween } from './cover';
import { fall } from './fall';
import { isAirborne } from './flight';
import { damageEffect, saveEffect } from './maprules';
import { uzak166 } from './mesafe166';
import { applyEvents, immuneTo } from './reduce';
import type { BattleEvent, BattleState, Combatant, MapObject, OrnekTuzak } from './types';

export interface TuzakKademesi { dc?: number; hasar?: string; koniFt?: number; ft?: number }
export interface TuzakTanimi {
  srd: string; ad: string; icon: string; tr: string; en: string; bulma: { skill: 'perception' | 'investigation'; dc: number }; kademe: Array<TuzakKademesi | null>;
  hasarTuru?: string; ip?: true; yon?: true; cukur?: true; kilit?: true; sokmeDc?: number; alanFt?: number; moloz?: string; turBasi?: true; ok?: string; enCok?: number;
  tas?: { ft: number; hp: number; agirlikLb: number };
}
export const TUZAKLAR = veri.tuzaklar as unknown as Record<string, TuzakTanimi>;
export const TUZAK_KADEMELERI: readonly string[] = veri.kademeler;

const sizeOf = (s: BattleState) => ({ cols: s.map?.tiles[0]?.length ?? 0, rows: s.map?.tiles.length ?? 0 });
const zemin = (s: BattleState, h: Offset) => terrainOf(s.map?.tiles[h.row]?.[h.col] ?? '#');
const icinde = (s: BattleState, h: Offset) => h.col >= 0 && h.row >= 0 && h.col < sizeOf(s).cols && h.row < sizeOf(s).rows;
const kademeOf = (t: OrnekTuzak): TuzakKademesi => TUZAKLAR[t.kind]?.kademe[t.kademe] ?? {};
const ayakta = (s: BattleState) => Object.values(s.combatants).filter((c) => c.pos && c.hp > 0 && isTargetable(c));
/** 5 ft'lik yerin yarıçapı: 5 ft ızgarada tek altıgen, ince ızgarada çevresiyle. */
const dar = (s: BattleState): number => (hexFeetOf(s) >= 5 ? 0 : 1);
/** Tetik (plaka, ip, kapak) altıgenleri. */
export const tetikHexleri = (s: BattleState, t: OrnekTuzak): Offset[] =>
  withinRange(t.at, TUZAKLAR[t.kind]?.kilit ? 0 : dar(s), sizeOf(s)).filter((h) => sameHex(h, t.at) || zemin(s, h).movement !== 'blocked');
const bilinen = (s: BattleState): Set<string> => new Set([...(s.map?.trapsFound ?? []), ...(s.map?.trapsSprung ?? [])]);

/** Kurulu (işi bitmemiş) tuzakların altıgenleri; `yalnizBilinen`: bulunmuş ya da tetiklenmiş olanlar. */
export function tuzakHexleri(s: Pick<BattleState, 'map' | 'hexFeet'>, yalnizBilinen = false): Offset[] {
  if (!s.map?.traps?.length) return [];
  const st = s as BattleState, b = bilinen(st);
  return s.map.traps.filter((t) => !t.bitti && (!yalnizBilinen || b.has(hexKey(t.at)))).flatMap((t) => tetikHexleri(st, t));
}

/** Game Master: örnek tuzak koy ya da kaldır (`kind` yok). Zar yok. */
export function executePlaceTrap(state: BattleState, cmd: { kind?: string; at: Offset; kademe?: number; to?: Offset }, isGm: boolean): CommandResult {
  if (!isGm) return fail('Tuzağı yalnızca Game Master yerleştirir.');
  if (!state.map) return fail('Tuzak yalnızca haritalı savaşta.');
  if (!icinde(state, cmd.at) || (cmd.to && !icinde(state, cmd.to))) return fail('Harita dışı.');
  const eski = (state.map.traps ?? []).find((t) => sameHex(t.at, cmd.at)) ?? (!cmd.kind ? (state.map.traps ?? []).find((t) => tetikHexleri(state, t).some((h) => sameHex(h, cmd.at))) : undefined);
  const kaldir: BattleEvent[] = eski ? [{ type: 'trap_set', id: eski.id, trap: null }] : [];
  if (!cmd.kind) return eski ? finish(state, kaldir) : fail('Bu altıgende yerleştirilmiş tuzak yok.');
  const def = TUZAKLAR[cmd.kind], kademe = cmd.kademe ?? 0;
  if (!def) return fail(`Bilinmeyen tuzak: ${cmd.kind}`);
  if (!def.kademe[kademe]) return fail('Bu tuzağın bu seviye kademesi yok.');
  if (def.kilit) {
    if (!state.map.objects?.some((o) => sameHex(o.at, cmd.at) && o.state === 'locked')) return fail('Bu tuzak kilitli bir kapıya konur.');
  } else {
    const t = zemin(state, cmd.at);
    if (t.movement === 'blocked' || t.movement === 'deadly' || t.outOfBounds) return fail(`${t.name} üstüne tuzak konmaz.`);
  }
  if (def.yon && (!cmd.to || sameHex(cmd.to, cmd.at))) return fail('Bu tuzağın kaynağı için ikinci bir altıgen seç.');
  let n = 1;
  while (state.map.traps?.some((t) => t.id === `${cmd.kind}:${n}`)) n++;
  return finish(state, [...kaldir, { type: 'trap_set', id: `${cmd.kind}:${n}`, trap: { id: `${cmd.kind}:${n}`, kind: cmd.kind, kademe, at: cmd.at, ...(def.yon ? { to: cmd.to } : {}) } }]);
}

/** Alandakilere tek hasar zarı, ayrı kurtarma. `yari`: başarıda yarı hasar. */
function alanHasari(state: BattleState, kim: Combatant[], t: OrnekTuzak, what: string, dice: string, rng: Rng, ek: { yari?: true; durum?: string } = {}): BattleEvent[] {
  const def = TUZAKLAR[t.kind] as TuzakTanimi;
  if (!kim.length) return [];
  const rolled = rollDice(dice, rollTag(rng, { kind: 'damage' }));
  return kim.map((c) => saveEffect(c, 'ornekTuzak', what, 'dex', kademeOf(t).dc ?? 10, rng,
    { hit: { dice, type: def.hasarTuru ?? 'bludgeoning', rolled, ...(ek.yari ? { halfOnSave: true } : {}) }, ...(ek.durum ? { onFailCondition: ek.durum } : {}) }));
}

/** Tetiklenen tuzağın olayları (`c` tetikleyen; `state`'te yeri tetik altıgeni). */
function tetikle(state: BattleState, c: Combatant, t: OrnekTuzak, rng: Rng): { events: BattleEvent[]; stop: boolean } {
  const def = TUZAKLAR[t.kind] as TuzakTanimi, k = kademeOf(t);
  const tur = `${state.round}:${state.turnIndex}`;
  const kez = (t.kez ?? 0) + 1;
  const tekrar = !!def.turBasi || !!def.cukur || (!!def.enCok && kez < def.enCok);
  const out: BattleEvent[] = [{ type: 'map_note', text: `Tuzak tetiklendi (${t.at.col + 1},${t.at.row + 1}): ${def.ad}`, ...(state.map?.trapsSprung?.includes(hexKey(t.at)) ? {} : { trapSprung: t.at }) }];
  const isle = (x: Partial<OrnekTuzak>) => out.push({ type: 'trap_set', id: t.id, trap: { ...t, kez, tur, ...(tekrar ? {} : { bitti: true as const }), ...x } });
  if (def.cukur) {
    isle({});
    out.push(...fall(state, c.id, k.ft ?? 10, 'kenar', rng));
    const dip = applyEvents(state, out).combatants[c.id] as Combatant;
    if (k.hasar && dip.hp > 0) out.push(damageEffect(dip, 'ornekTuzak', 'çukurun dibindeki kazıklar', { dice: k.hasar, type: def.hasarTuru ?? 'piercing' }, rng));
    out.push({ type: 'map_effect', rule: 'pitFall', targetId: c.id, text: 'çukura düştü', stopMovement: true },
      { type: 'effect_added', targetId: c.id, effect: { id: `pit:${c.id}:${state.round}`, name: 'Çukura düştü', sourceId: c.id, command: 'halt' } });
    return { events: out, stop: true };
  }
  if (t.kind === 'falling-net') {
    isle({});
    if (c.size === 'H' || c.size === 'G') return { events: out, stop: false };
    const ev = saveEffect(c, 'ornekTuzak', 'üstüne ağ düştü', 'dex', k.dc ?? 10, rng, { stopOnFail: true });
    out.push(ev);
    const tutuldu = ev.type === 'map_effect' && !ev.roll?.success;
    if (tutuldu) out.push({ type: 'effect_added', targetId: c.id, effect: { id: `net:${t.id}`, name: 'Net', sourceId: 'harita', grants: ['Restrained'], escapeCheck: { dc: k.dc ?? 10 } } });
    return { events: out, stop: tutuldu };
  }
  if (def.tas) {
    // Taş kaynağından çıkar (haritada görünen, vurulabilen nesne; AC 17, HP 100); ilk yürüyüşü bir sonraki tur başında.
    isle({ bitti: undefined, tas: 0 });
    const tas: MapObject = { id: `tas:${t.id}`, kind: 'rock', at: t.to as Offset, hp: def.tas.hp, agirlikLb: def.tas.agirlikLb };
    out.push({ type: 'object_placed', object: tas });
    return { events: out, stop: true };
  }
  isle({});
  if (t.kind === 'collapsing-roof') {
    const alan = withinRange(t.at, hexesWithin(def.alanFt ?? 10, state), sizeOf(state)).filter((h) => zemin(state, h).movement !== 'blocked');
    out.push(...alanHasari(state, ayakta(state).filter((x) => touchesHexes(state, x, alan)), t, 'çöken tavan', k.hasar ?? '2d10', rng, { yari: true }));
    for (const at of alan) {
      const z = zemin(state, at);
      if (def.moloz && z.movement === 'normal' && !z.rule && !z.outOfBounds) out.push({ type: 'tile_changed', at, to: def.moloz });
    }
  } else if (t.kind === 'fire-casting-statue') {
    const from = t.to as Offset;
    const alan = areaHexes({ shape: 'cone', sizeFt: k.koniFt ?? 15, origin: 'self' }, from, t.at, sizeOf(state), state).filter((h) => !sightBlockedBetween(state, from, h));
    out.push(...alanHasari(state, ayakta(state).filter((x) => touchesHexes(state, x, alan)), t, 'heykelin alevi', k.hasar ?? '2d10', rng, { yari: true }));
  } else if (t.kind === 'poisoned-darts') {
    const yol = line(t.to as Offset, t.at);
    for (const x of ayakta(state).filter((y) => touchesHexes(state, y, yol))) {
      const n = rollDice(def.ok ?? '1d3', rollTag(rng, { kind: 'damage' })).total;
      const [adet, zar] = (k.hasar ?? '1d6').split('d').map(Number) as [number, number];
      out.push(...alanHasari(state, [x], t, 'zehirli oklar', `${n * adet}d${zar}`, rng));
    }
  }
  return { events: out, stop: true };
}

const turAnahtari = (s: BattleState) => `${s.round}:${s.turnIndex}`;

/** `at` altıgenine giren (`prev`: geldiği yer; yoksa yürümeden vardı) yaratığın bastığı kurulu tuzaklar. */
export function tuzakGiris(state: BattleState, c: Combatant, prev: Offset | null, at: Offset, rng: Rng): { events: BattleEvent[]; stop: boolean } {
  if (!state.map?.traps?.length || isAirborne(c)) return { events: [], stop: false };
  const once = prev ? bodyAt(state, c, prev) : [];
  const simdi = bodyAt(state, c, at);
  const events: BattleEvent[] = [];
  let stop = false;
  for (const t0 of state.map.traps) {
    const s = applyEvents({ ...state, combatants: { ...state.combatants, [c.id]: { ...c, pos: at } } }, events);
    const t = s.map?.traps?.find((x) => x.id === t0.id), def = TUZAKLAR[t0.kind], me = s.combatants[c.id];
    if (!t || !def || !me || me.hp <= 0 || stop || t.bitti || def.kilit || t.tas !== undefined) continue;
    const yer = tetikHexleri(s, t), degen = (l: Offset[]) => l.some((h) => yer.some((y) => sameHex(y, h)));
    // Zaten üstünde duran yeniden basmış sayılmaz (heykelin plakası tur başında ayrıca bakılır).
    if (!degen(simdi) || degen(once)) continue;
    if (!def.cukur && t.tur === turAnahtari(s)) continue;
    // Bilinen tetik ipinin üstünden parti zarsız geçer (SRD "easily cut or avoided").
    if (def.ip && me.side === 'party' && bilinen(s).has(hexKey(t.at))) continue;
    const r = tetikle(s, me, t, rng);
    events.push(...r.events);
    stop = r.stop;
  }
  return { events, stop };
}

/** Tur başı: heykelin plakasında başlayan (SRD "or starts its turn there"). */
export function tuzakTurBasi(state: BattleState, c: Combatant, rng: Rng): BattleEvent[] {
  if (!state.map?.traps?.length || !c.pos || isAirborne(c)) return [];
  const t = state.map.traps.find((x) => TUZAKLAR[x.kind]?.turBasi && !x.bitti && x.tur !== turAnahtari(state) && touchesHexes(state, c, tetikHexleri(state, x)));
  return t ? tetikle(state, c, t, rng).events : [];
}

/** Yeni tur: salınmış taş `ft` düz yuvarlanır; duvarda, harita kenarında ya da yok edilince durur. */
export function tuzakTurBasiTas(state: BattleState, rng: Rng): BattleEvent[] {
  const out: BattleEvent[] = [];
  for (const t of state.map?.traps ?? []) {
    const def = TUZAKLAR[t.kind];
    if (t.tas === undefined || t.bitti || !def?.tas || !t.to) continue;
    const id = `tas:${t.id}`;
    if (!state.map?.objects?.some((o) => o.id === id)) { out.push({ type: 'trap_set', id: t.id, trap: { ...t, bitti: true } }); continue; }
    let adim = t.tas, durdu = false;
    const yol: Offset[] = [];
    for (let i = 0; i < Math.max(1, hexesWithin(def.tas.ft, state)); i++) {
      const h = stepToward(t.to, t.at, adim + 1);
      if (!icinde(state, h) || zemin(state, h).movement === 'blocked' || state.map.objects.some((o) => o.id !== id && sameHex(o.at, h) && o.kind !== 'rock' && o.state !== 'open')) { durdu = true; break; }
      adim++;
      yol.push(h);
    }
    const izi = yol.flatMap((h) => withinRange(h, dar(state), sizeOf(state)));
    out.push(...alanHasari(applyEvents(state, out), ayakta(state).filter((c) => !isAirborne(c) && touchesHexes(state, c, izi)), t, 'yuvarlanan taş', kademeOf(t).hasar ?? '10d10', rng, { durum: 'Prone' }));
    const son = yol[yol.length - 1];
    if (son) out.push({ type: 'object_changed', objectId: id, at: son, label: durdu ? 'Yuvarlanan taş durdu' : 'Taş yuvarlanıyor' });
    out.push({ type: 'trap_set', id: t.id, trap: { ...t, tas: adim, ...(durdu ? { bitti: true as const } : {}) } });
  }
  return out;
}

/** Bilinmeyen kurulu tuzaklar: `toplam` (kontrol toplamı ya da pasif değer, beceriye göre) DC'ye yeterse bulunur. */
export function tuzakBul(state: BattleState, c: Combatant, menzilFt: number, toplam: (skill: 'perception' | 'investigation', at: Offset) => number, metin: (at: Offset, dc: number, deger: number) => string): BattleEvent[] {
  const b = bilinen(state);
  return (state.map?.traps ?? []).flatMap((t): BattleEvent[] => {
    const def = TUZAKLAR[t.kind];
    if (!def || t.bitti || b.has(hexKey(t.at)) || !withinFt(uzak166(state, c, t.at), menzilFt, state)) return [];
    const deger = toplam(def.bulma.skill, t.at);
    return deger >= def.bulma.dc ? [{ type: 'map_note', text: metin(t.at, def.bulma.dc, deger), trapFound: t.at }] : [];
  });
}

/** Algı toplamını tuzağın becerisine çevirir (Study: aynı zar, Investigation bonusuyla ⚠). */
export const beceriToplami = (c: Combatant, total: number) => (skill: 'perception' | 'investigation'): number => (skill === 'perception' ? total : total - skillBonus(c, 'perception') + skillBonus(c, 'investigation'));

/** Kilit anahtarsız kurcalandı: iğne. Bulunmuş iğnede kontrol DC 15'e yeterse sökülür; bulunmamışta kilit açılınca batar. */
export function igneEvents(state: BattleState, actor: Combatant, obj: MapObject, total: number, acildi: boolean, rng: Rng): BattleEvent[] {
  const t = state.map?.traps?.find((x) => !x.bitti && TUZAKLAR[x.kind]?.kilit && sameHex(x.at, obj.at));
  const def = t && TUZAKLAR[t.kind];
  if (!t || !def) return [];
  const bulundu = bilinen(state).has(hexKey(t.at)), k = kademeOf(t);
  const biter: BattleEvent = { type: 'trap_set', id: t.id, trap: { ...t, bitti: true } };
  if (bulundu && total >= (def.sokmeDc ?? 15)) return [{ type: 'map_note', text: `${actor.name} kilitteki iğneyi söktü.` }, biter];
  if (!bulundu && !acildi) return [];
  const ev = saveEffect(actor, 'ornekTuzak', 'kilitteki zehirli iğne', 'con', k.dc ?? 11, rng, { hit: { dice: k.hasar ?? '1d10', type: 'poison', halfOnSave: true } });
  const zehir = ev.type === 'map_effect' && !ev.roll?.success && !immuneTo(actor, 'Poisoned', state);
  return [{ type: 'map_note', text: `Tuzak tetiklendi (${t.at.col + 1},${t.at.row + 1}): ${def.ad}`, trapSprung: t.at }, biter, ev,
    ...(zehir ? [{ type: 'effect_added' as const, targetId: actor.id, effect: { id: 'zehir:poisoned-needle', name: def.ad, sourceId: 'harita', icon: '☠', grants: ['Poisoned'], until: state.round + 599 } }] : [])];
}
