/**
 * Görev METIN-DUZELT PR G (kural sürümü 211): eşyanın kartında yazıp ilkelin veremediği saldırı ve tepki işleri. Veri yalnız
 * `surumMin: 211` ilkelinde; 210 ve altı savaşta hiçbiri yok. Saf; zar ve soru `rng` ile.
 * - `hucum` (Kızgın Hücum): düz hatta koşu; yoldaki ilk düşman kurtulamazsa öne katılıp sürüklenir, geçilen yer yanar.
 * - `sicrayisSaldirisi` (Çelik Dansı): sıçrama; yolun yanındaki düşmanlara toplam N silah saldırısı.
 * - `isinlan` `baskasi` (Konum Kaydır): seçilen yaratığı ışınlar (düşman kurtulma atar).
 * - `hasar` `temas` (Dikenli Temas): Dash yaptığı turda yanından geçilen, itilen ya da yakalanan düşman (düşman başına turda bir).
 * - `tepki` `sonra` (Ayna Yansıtması, Buhar Kaçışı, Element Emme): tepkinin ardından ışın, yüzey ya da sonraki isabete ek zar.
 * - `kritikYap` (Son Hüküm, İnfaz Mührü): tutan saldırıyı kritiğe çevirir. - `ilkDarbe` (Siperli Saplama): sonraki ilk silah darbesi azalır.
 */
import yz from '../../../data/yapay-zeka.json';
import type { ExtraDie } from '../../rules/attack';
import { rollTag, type Rng } from '../../rules/dice';
import { hexToFt, ftToHex } from '../../rules/hexScale';
import { distance, isInside, line, offsetToAxial, axialToOffset, sameHex, type Offset } from '../../rules/hex';
import { gap64 } from '../adjacency';
import { damageEffect } from '../maprules';
import { metinDuzelt7On } from '../metinDuzelt7Surum';
import { forcedMove, withArrival } from '../motion';
import { executeMove, occupantAt, speedHexes, terrainAt } from '../movement';
import { applyEvents } from '../reduce';
import { registerHedefEkZar } from '../reactionHooks';
import { canSeeTarget } from '../sight';
import { surfaceEvent } from '../surfaces';
import { teleportEvent, teleportProblem } from '../teleport';
import { registerAfterStep, registerCommandEnd } from '../turnHooks';
import { turnKey } from '../economy';
import type { ActiveEffect, AttackOption, BattleEvent, BattleState, Combatant } from '../types';
import { alive, canPay, costOf, featWeaponOk, formul, kosulOk, usedKey, within, type Ilkel, type PaketOzellik } from './core';

const foesOf = (state: BattleState, a: Combatant): Combatant[] => Object.values(state.combatants).filter((c) => alive(c) && c.side !== a.side && !c.civilian);
const BOY = ['T', 'S', 'M', 'L', 'H', 'G'];
interface Ref { feat: PaketOzellik; p: Ilkel; i: number }
const refs = (c: Combatant | undefined, only: (p: Ilkel) => boolean): Ref[] => (c?.paket?.ozellikler ?? []).flatMap((feat) => feat.ilkeller.flatMap((p, i) => (only(p) ? [{ feat, p, i }] : [])));
/** Kurtulma atan ortak yol (`index.ts` `saveEvent`): olay ve sonuç. */
export type Kurtulma = (state: BattleState, t: Combatant, dice: string | null, type: string, yari: boolean) => { ev: BattleEvent; success: boolean };

/** Gücün bıraktığı yüzey, kartındaki süreyle. */
function yuzeySureli(state: BattleState, kind: 'fire' | 'steam', hexes: Offset[], a: Combatant, sure: number): BattleEvent {
  const e = surfaceEvent(state, kind, hexes, a.id, a.side) as Extract<BattleEvent, { type: 'zone_created' }>;
  return { ...e, zone: { ...e.zone, until: state.round + sure - 1 } };
}

// ------------------------------------------------------------------ koşu (Kızgın Hücum)

/** `from`dan `to` yönüne `n` altıgenlik düz hat (başlangıç hariç, harita içi). */
function duzHat(state: BattleState, from: Offset, to: Offset, n: number): Offset[] {
  const d = distance(from, to);
  if (!d || !state.map) return [];
  const A = offsetToAxial(from), B = offsetToAxial(to), k = Math.ceil((n + 1) / d);
  const size = { cols: state.map.tiles[0]?.length ?? 0, rows: state.map.tiles.length };
  const out: Offset[] = [];
  for (const h of line(from, axialToOffset({ q: A.q + (B.q - A.q) * k, r: A.r + (B.r - A.r) * k })).slice(1, n + 1)) { if (!isInside(h, size)) break; out.push(h); }
  return out;
}

export function hucumEvents(state: BattleState, a: Combatant, p: Ilkel, name: string, to: Offset | undefined, kurtul: Kurtulma, rng: Rng): BattleEvent[] | string {
  if (!state.map || !a.pos) return 'Koşu yalnızca haritalı savaşta.';
  if (!to) return 'Koşunun yönünü seç.';
  const hat = duzHat(state, a.pos, to, ftToHex(Number(p.mesafeFt), state));
  if (!hat.length) return 'Koşunun yönünü seç.';
  if (speedHexes(a, state) <= 0) return 'Hızın 0: koşamazsın.';
  const out: BattleEvent[] = [];
  let cur = state;
  const push = (evs: BattleEvent[]) => { if (evs.length) { out.push(...evs); cur = applyEvents(cur, evs); } };
  const ben = () => cur.combatants[a.id] as Combatant;
  const gecilen: Offset[] = [];
  let suruklenen: string | null = null;
  for (const h of hat) {
    if (['blocked', 'deadly'].includes(terrainAt(cur, h).movement)) break;
    const o = occupantAt(cur, h, a.id);
    if (o && o.id !== suruklenen) {
      if (suruklenen || o.side === a.side || BOY.indexOf(o.size ?? 'M') > BOY.indexOf((p.boyutSiniri as string | undefined) ?? 'L')) break;
      const sv = kurtul(cur, o, null, '', false);
      push([sv.ev]);
      if (sv.success) break;
      suruklenen = o.id;
    }
    if (suruklenen) {
      const once = cur.combatants[suruklenen]?.pos as Offset;
      push(forcedMove(cur, suruklenen, 'push', hexToFt(1, cur), a.id, rng, { origin: ben().pos as Offset }));
      const t = cur.combatants[suruklenen];
      if (t?.pos && sameHex(t.pos, once) && occupantAt(cur, h, a.id)) break;
    }
    // Koşu yürüyüştür (fırsat saldırısı ve zemin işler), ama turun hareketinden düşmez.
    const me = ben();
    const kosan = { ...me, movementUsed: speedHexes(me, cur) - 4 };
    const r = executeMove({ ...cur, combatants: { ...cur.combatants, [me.id]: kosan } }, kosan, h, rng);
    if (!r.ok) break;
    const eski = me.pos as Offset;
    push(r.events.map((e) => (e.type === 'moved' && e.actorId === a.id ? { ...e, free: true } : e)));
    if (sameHex(ben().pos as Offset, eski)) break;
    if (!sameHex(eski, a.pos)) gecilen.push(eski);
    if (ben().hp <= 0 || !sameHex(ben().pos as Offset, h)) break;
  }
  const t = suruklenen ? cur.combatants[suruklenen] : undefined;
  if (t && t.hp > 0) {
    for (const h of (p.hasarlar as Array<{ zar: string; hasarTuru: string }>)) {
      const n = cur.combatants[t.id] as Combatant;
      if (n.hp > 0) push([damageEffect(n, 'p211', name, { dice: formul(h.zar, a), type: h.hasarTuru }, rollTag(rng, { kind: 'damage', by: a.id }))]);
    }
    const n = cur.combatants[t.id] as Combatant;
    if (p.yereSer === true && n.hp > 0 && !n.conditions.includes('Prone')) push([{ type: 'condition_changed', targetId: n.id, condition: 'Prone', present: true, reason: name, sourceId: a.id }]);
  }
  const y = p.yuzey as { yuzey: 'fire'; sure: number } | undefined;
  if (y && gecilen.length) push([yuzeySureli(cur, y.yuzey, gecilen, a, y.sure)]);
  return out.length ? out : 'Önün kapalı.';
}

// ------------------------------------------------------------------ sıçrayış (Çelik Dansı)

export type Vurus = { can: (s: BattleState, a: string, t: string, o?: AttackOption) => boolean; strike: (s: BattleState, a: string, t: string, rng: Rng, o?: AttackOption) => BattleEvent[] };

export function sicrayisEvents(state: BattleState, a: Combatant, feat: PaketOzellik, p: Ilkel, name: string, to: Offset | undefined, api: Vurus, isabette: (s: BattleState, t: Combatant) => BattleEvent[], rng: Rng): BattleEvent[] | string {
  if (!state.map || !a.pos) return 'Sıçrama yalnızca haritalı savaşta.';
  if (!to) return 'Varış altıgenini seç.';
  const why = teleportProblem(state, a, to, { rangeFt: Number(p.mesafeFt), sight: true });
  if (why) return why;
  const opt = a.weaponOptions.find((o) => !o.ranged && !o.spell && (feat.silah ? o.weaponId === feat.silah : true));
  const yol = line(a.pos, to);
  const yaninda = (f: Combatant): Offset | undefined => yol.find((h) => hexToFt(gap64(state, { ...a, pos: h }, f), state) <= Number(p.menzilFt ?? 5));
  const hedefler = foesOf(state, a).flatMap((f) => { const h = yaninda(f); return h ? [{ id: f.id, h, sira: yol.indexOf(h) }] : []; }).sort((x, y) => x.sira - y.sira);
  const enCok = Number(p.enCok ?? 4), basi = Number(p.hedefBasi ?? 2);
  // Önce herkese birer, hak kalırsa ikinci tur.
  const sirayla = Array.from({ length: basi }, () => hedefler).flat().slice(0, enCok);
  const out: BattleEvent[] = [];
  let cur = state;
  const push = (evs: BattleEvent[]) => { if (evs.length) { out.push(...evs); cur = applyEvents(cur, evs); } };
  push(withArrival(cur, [], [teleportEvent(a, to, name)], rng));
  for (const x of sirayla) {
    const me = cur.combatants[a.id] as Combatant, f = cur.combatants[x.id];
    if (me.hp <= 0) break;
    if (!f || f.hp <= 0) continue;
    // Kesim, yolun o düşmana en yakın yerinden geçerken.
    const oradan = { ...cur, combatants: { ...cur.combatants, [me.id]: { ...me, pos: x.h } } };
    if (!api.can(oradan, me.id, f.id, opt)) continue;
    const evs = api.strike(oradan, me.id, f.id, rng, opt);
    push(evs);
    if (evs.some((e) => e.type === 'attack_resolved' && e.actorId === me.id && e.targetId === f.id && e.hit)) push(isabette(cur, cur.combatants[f.id] as Combatant));
  }
  return out;
}

// ------------------------------------------------------------------ başkasını ışınlama (Konum Kaydır)

export function baskasiProblem(state: BattleState, a: Combatant, t: Combatant | undefined, p: Ilkel, to: Offset | undefined): string | null {
  if (!state.map || !a.pos) return 'Işınlanma yalnızca haritalı savaşta.';
  if (!t?.pos || !alive(t)) return 'Bir yaratık seç.';
  if (!within(state, a, t, Number(p.menzilFt)) || (t.id !== a.id && !canSeeTarget(state, a, t))) return `Yaratık ${Number(p.menzilFt)} ft içinde ve görünür olmalı.`;
  if (!to) return 'Varış altıgenini seç.';
  return teleportProblem(state, t, to, { rangeFt: Number(p.mesafeFt), sight: false }) ?? goremez(state, a, to);
}

export function baskasiniIsinla(state: BattleState, a: Combatant, t: Combatant | undefined, p: Ilkel, name: string, to: Offset | undefined, kurtul: Kurtulma, rng: Rng): BattleEvent[] | string {
  const why = baskasiProblem(state, a, t, p, to);
  if (why || !t || !to) return why ?? 'Bir yaratık seç.';
  const out: BattleEvent[] = [];
  if (t.side !== a.side) {
    const sv = kurtul(state, t, null, '', false);
    out.push(sv.ev);
    if (sv.success || t.effects?.some((e) => e.e209?.isinlanmaz)) return out;
  }
  const cur = applyEvents(state, out);
  return [...out, ...withArrival(cur, [], [teleportEvent(cur.combatants[t.id] as Combatant, to, name)], rng)];
}
/** Varışı güç sahibi görmeli (ışınlanan değil). */
const goremez = (state: BattleState, a: Combatant, to: Offset): string | null =>
  (teleportProblem(state, a, to, { rangeFt: Infinity, sight: true }) ? 'Varış altıgenini görmüyorsun.' : null);

// ------------------------------------------------------------------ Dash'le geçilen düşman (Dikenli Temas)

/** Dikenler değer: düşman başına turda bir. */
function temas(state: BattleState, m: Combatant, r: Ref, f: Combatant, rng: Rng): BattleEvent[] {
  const trait = `p211:${usedKey(r.feat.key, r.i)}:${f.id}`;
  if (!alive(f) || m.traitTurns?.[trait] === turnKey(state)) return [];
  return [damageEffect(f, 'p211', r.feat.ad, { dice: formul(r.p.zar, m), type: r.p.hasarTuru as string }, rollTag(rng, { kind: 'damage', by: m.id })), { type: 'trait_turn', actorId: m.id, trait, key: turnKey(state) }];
}

registerAfterStep((state, moverId, from, rng) => {
  if (!metinDuzelt7On(state)) return [];
  const m = state.combatants[moverId];
  if (!m?.pos || !alive(m) || m.economy.dashes <= 0 || state.order[state.turnIndex] !== m.id) return [];
  const out: BattleEvent[] = [];
  for (const r of refs(m, (p) => p.tur === 'hasar' && p.tetik === 'temas')) for (const f of foesOf(state, m)) {
    if (hexToFt(Math.min(gap64(state, m, f), gap64(state, { ...m, pos: from }, f)), state) <= 5) out.push(...temas(state, m, r, f, rng));
  }
  return out;
});

// ------------------------------------------------------------------ isabeti kritiğe çevirme (Son Hüküm, İnfaz Mührü)

registerHedefEkZar((state, a, t, s): ExtraDie[] => {
  if (!metinDuzelt7On(state) || !s) return [];
  return refs(a, (p) => p.tur === 'kritikYap').flatMap((r) => {
    const k = costOf(a, r.p);
    if (!k || !canPay(a, r.p) || !featWeaponOk(state, r.feat, s.weaponId) || (s.spell && r.p.saldiri !== 'hepsi') || !kosulOk(state, a, r.p, t)) return [];
    const ek = r.p.ekZar ? { zar: r.p.ekZar as string, tur: r.p.ekTur as string } : undefined;
    return [{ label: r.feat.ad, die: 'kritik', sign: 1 as const, reroll: 'kritik' as const, holderId: a.id, resource: k.id, ...(ek ? { kritikEk: ek } : {}), ...(r.p.kirar === true && s.weaponId ? { kirilan: s.weaponId, ...(t.hp < yz.yz211.kirarEnAzCan ? { onerme: true as const } : {}) } : {}) }];
  });
});

// ------------------------------------------------------------------ tepkinin ardı ve ilk darbe

export type Sonra = { isin?: { zar: string; hasarTuru: string; save: Record<string, unknown> }; yuzey?: { yuzey: 'steam'; yaricapFt: number; sure: number }; isabetEk?: string };

/** Komut sonu: `tepki.sonra` (tepki kullanıldıysa) ve `ilkDarbe` (Attack eylemindeki saldırıdan sonra). */
export const p211Son = (araclar: {
  isin: (s: BattleState, me: Combatant, foe: Combatant, ad: string, x: NonNullable<Sonra['isin']>, rng: Rng) => BattleEvent[];
  cevre: (s: BattleState, me: Combatant, ft: number) => Offset[];
  isabetEk: (s: BattleState, me: Combatant, r: Ref, zar: string, tur: string) => BattleEvent[];
}): void => registerCommandEnd((_before, next, events, _cmd, rng) => {
  if (!metinDuzelt7On(next)) return [];
  const out: BattleEvent[] = [];
  let cur = next;
  const push = (evs: BattleEvent[]) => { if (evs.length) { out.push(...evs); cur = applyEvents(cur, evs); } };
  for (const id of Object.keys(next.combatants)) for (const r of refs(next.combatants[id], (p) => p.tur === 'tepki' && !!p.sonra)) {
    const kul = usedKey(r.feat.key, r.i);
    for (const e of events) {
      const fx = (e.type === 'attack_resolved' || e.type === 'save_resolved' || e.type === 'map_effect') && e.targetId === id ? (e.effects ?? []).find((x) => x.kind === 'stone_endurance' && x.reactionId === `p113:${kul}`) : undefined;
      const oldu = !!fx || (e.type === 'reaction_used' && e.actorId === id && e.reaction === kul);
      if (!oldu) continue;
      const me = cur.combatants[id] as Combatant;
      if (!alive(me)) break;
      const s = r.p.sonra as Sonra;
      const foe = cur.combatants[(e.type === 'reaction_used' ? e.sourceId : (e as { actorId?: string }).actorId) ?? ''];
      if (s.isin && foe && alive(foe) && foe.side !== me.side) push(araclar.isin(cur, me, foe, r.feat.ad, s.isin, rng));
      if (s.yuzey && me.pos) push([yuzeySureli(cur, s.yuzey.yuzey, araclar.cevre(cur, me, s.yuzey.yaricapFt), me, s.yuzey.sure)]);
      const tur = fx && 'damageType' in fx ? fx.damageType as string | undefined : undefined;
      if (s.isabetEk && tur) push(araclar.isabetEk(cur, me, r, s.isabetEk, tur));
      break;
    }
  }
  // Dikenli Temas: tutan Shove (savunan kurtulamadı) ve Grapple.
  for (const e of events) {
    const kim = e.type === 'shove_resolved' && !e.success ? { a: e.actorId, t: e.targetId } : e.type === 'grappled' ? { a: e.by, t: e.targetId } : null;
    if (!kim) continue;
    for (const r of refs(cur.combatants[kim.a], (p) => p.tur === 'hasar' && p.tetik === 'temas')) {
      const m = cur.combatants[kim.a] as Combatant, f = cur.combatants[kim.t];
      if (f && f.side !== m.side) push(temas(cur, m, r, f, rng));
    }
  }
  for (const id of Object.keys(next.combatants)) for (const r of refs(next.combatants[id], (p) => p.tur === 'ilkDarbe')) {
    const me = cur.combatants[id] as Combatant;
    const adlar = me.weaponOptions.filter((o) => featWeaponOk(cur, { silah: `shield#${r.p.kalkan as string}` }, o.weaponId)).map((o) => o.label);
    if (!alive(me) || !events.some((e) => e.type === 'attack_resolved' && e.actorId === id && !e.opportunity && adlar.includes(e.label))) continue;
    push([{ type: 'effect_added', targetId: id, effect: { id: `p211:${usedKey(r.feat.key, r.i)}`, name: r.feat.ad, sourceId: id, icon: '🛡', until: cur.round + 1, untilSourceTurn: true,
      k109: { flatReduce: Object.fromEntries((r.p.turler as string[]).map((x) => [x, Number(r.p.miktar)])) }, e211: { ilkDarbe: true } } as unknown as ActiveEffect }]);
  }
  return out;
});
