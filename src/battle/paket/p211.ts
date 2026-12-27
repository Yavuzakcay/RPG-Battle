/**
 * Görev METIN-DUZELT PR H (kural sürümü 211): ok ve yağların kartında yazıp ilkelin veremediği işler. Veri yalnız 211 katmanında
 * (`s211`, `surumMin: 211`); 210 ve altı savaşta hiçbiri yok. Saf; zar ve soru `rng` ile.
 * - `buyuKaldir` (Büyükıran Ok): vurulanın üstündeki bir büyü etkisini kontrol zarı atmadan kaldırır (Dispel Magic'in baktığı etkiler).
 * - `isinlan` `hedefYani` (Yer Değiştirme Oku): isabet eden okun sahibi hedefin yanındaki boş yere ışınlanır.
 * - `zarEtkisi` `atesPatlar` (Yanıcı Reçine Yağı): işaretli yaratık ateş hasarı alınca çevresi patlar, işaret biter.
 */
import { spells } from '../../data';
import type { Rng } from '../../rules/dice';
import { distance, offsetToAxial, type Offset } from '../../rules/hex';
import { askChoice } from '../../rules/choice';
import { cagriYerleri165 } from '../cagriYeri165';
import { moverBand } from '../cells';
import { withArrival } from '../motion';
import { terrainAt } from '../movement';
import { hexToFt } from '../../rules/hexScale';
import { uzak166 } from '../mesafe166';
import { checkReach } from '../range';
import { mechanicsAt } from '../spellVersion';
import { zoneHexes } from '../zones';
import { applyEvents } from '../reduce';
import { teleportEvent, teleportProblem } from '../teleport';
import type { ActiveEffect, BattleEvent, BattleState, Combatant } from '../types';
import { within } from './core';

// ------------------------------------------------------------------ büyü kaldırma (Büyükıran Ok)

interface Kalkan { id: string; ad: string; seviye: number; dusmandan: boolean; olay: BattleEvent }

/** Yaratığın üstündeki 1–`enCok` seviye büyüler (Dispel Magic ile aynı küme: süren etki, büyü güçlendirmesi, büyüyle çağrılmış olması). */
export function kalkabilen(state: BattleState, a: Combatant, t: Combatant, enCok: number): Kalkan[] {
  const uygun = (n: number | undefined): n is number => n !== undefined && n >= 1 && n <= enCok;
  // Hedefin kendi tarafının büyüsü (ona yarayan) önce; bizimkini kaldırmak oyuncunun kararı.
  const onun = (id: string | undefined) => (state.combatants[id ?? '']?.side ?? t.side) !== a.side;
  const out: Kalkan[] = [];
  for (const e of t.effects ?? []) {
    const lv = spells.find((x) => x.srd === e.id)?.level;
    if (uygun(lv)) out.push({ id: e.id, ad: e.name, seviye: lv, dusmandan: onun(e.sourceId), olay: { type: 'effect_ended', targetId: t.id, effectId: e.id, name: e.name, reason: 'dispelled' } });
  }
  for (const b of t.buffs ?? []) {
    const lv = spells.find((x) => x.name === b.source)?.level;
    if (uygun(lv) && b.until >= state.round) out.push({ id: `buff:${b.source}`, ad: b.source, seviye: lv, dusmandan: true, olay: { type: 'buff_removed', targetId: t.id, source: b.source } });
  }
  if (t.summon && !t.summon.gone && uygun(t.summon.level)) out.push({ id: 'cagri', ad: t.name, seviye: t.summon.level, dusmandan: true, olay: { type: 'summon_vanished', actorId: t.id, ownerId: t.summon.by, reason: 'dispelled' } });
  return out.sort((x, y) => Number(y.dusmandan) - Number(x.dusmandan) || y.seviye - x.seviye);
}

/** Bir büyü etkisi kalkar: birden çoksa ya da yalnız bizimki varsa oyuncu seçer (öneri düşmana yarayan en yüksek seviye). */
export function buyuKaldirEvents(state: BattleState, a: Combatant, t: Combatant, enCok: number, name: string, rng: Rng): BattleEvent[] {
  const l = kalkabilen(state, a, t, enCok);
  if (!l.length) return [];
  const ilk = l[0] as Kalkan;
  const id = l.length === 1 && ilk.dusmandan ? ilk.id
    : askChoice(rng, { actorId: a.id, label: name, sourceId: t.id, options: l.map((x) => ({ id: x.id, label: `${x.ad} (${x.seviye}. seviye)` })), suggested: ilk.dusmandan ? ilk.id : null });
  const s = l.find((x) => x.id === id);
  return s ? [{ type: 'spell_cast', actorId: a.id, targetId: t.id, label: name, slotLevel: null, note: `${s.ad} kalktı` }, s.olay] : [];
}

/** Görev KATALOG-GUC (218 verisi, Su ve Arındırma): menzildeki bir yaratığın ya da altıgenin düşük seviyeli büyü etkisi zarsız kalkar. */
export function buyuKaldirDugmesi(state: BattleState, a: Combatant, p: Record<string, unknown>, t: Combatant | undefined, to: Offset | undefined, enCok: number, name: string, rng: Rng): BattleEvent[] | string {
  const menzil = typeof p.menzilFt === 'number' ? p.menzilFt : 30;
  if (p.alan !== true) {
    if (!t) return 'Bir yaratık seç.';
    if (t.id !== a.id) { const r = checkReach(state, a, t, { kind: 'effect', rangeFt: menzil, harmless: true }); if (!r.ok) return r.error; }
    if (!kalkabilen(state, a, t, enCok).length) return `${t.name}: üzerinde kaldırılacak 1–${enCok}. seviye büyü yok.`;
    return buyuKaldirEvents(state, a, t, enCok, name, rng);
  }
  if (!to) return 'Bir altıgen seç.';
  if (!a.pos || hexToFt(uzak166(state, a, to), state) > menzil) return `${menzil} ft içinde olmalı.`;
  const burada = (h: Offset) => h.col === to.col && h.row === to.row;
  const seviye = (id: string | undefined) => spells.find((x) => x.srd === id);
  const l: Array<{ id: string; ad: string; seviye: number; dusmandan: boolean; olay: BattleEvent }> = [];
  for (const z of state.map?.zones ?? []) {
    const sp = seviye(z.spellId);
    if (!sp || z.cage || z.slotLevel < 1 || z.slotLevel > enCok || mechanicsAt(state, sp).dispelImmune || !zoneHexes(state, z).some(burada)) continue;
    l.push({ id: z.id, ad: z.name, seviye: z.slotLevel, dusmandan: state.combatants[z.casterId]?.side !== a.side, olay: { type: 'zone_ended', zoneId: z.id, name: z.name, reason: 'dispelled' } });
  }
  for (const o of state.map?.objects ?? []) {
    const lv = seviye(o.lightSpell)?.level ?? 0;
    if (!o.carriedBy && burada(o.at) && lv >= 1 && lv <= enCok) l.push({ id: o.id, ad: seviye(o.lightSpell)?.name ?? '', seviye: lv, dusmandan: true, olay: { type: 'object_changed', objectId: o.id, label: `${name}: ışık kalktı`, light: null } });
  }
  l.sort((x, y) => Number(y.dusmandan) - Number(x.dusmandan) || y.seviye - x.seviye);
  const ilk = l[0];
  if (!ilk) return `Bu altıgende kaldırılacak 1–${enCok}. seviye büyü yok.`;
  const id = l.length === 1 ? ilk.id : askChoice(rng, { actorId: a.id, label: name, options: l.map((x) => ({ id: x.id, label: `${x.ad} (${x.seviye}. seviye)` })), suggested: ilk.id });
  const s = l.find((x) => x.id === id) ?? ilk;
  return [{ type: 'spell_cast', actorId: a.id, targetId: null, label: name, slotLevel: null, note: `${s.ad} kalktı` }, s.olay];
}

// ------------------------------------------------------------------ hedefin yanına ışınlanma (Yer Değiştirme Oku)

/** Altı yön, kuzeyden saat yönünde. */
const YONLER = ['Kuzey', 'Kuzeydoğu', 'Güneydoğu', 'Güney', 'Güneybatı', 'Kuzeybatı'] as const;
/** Altıgen merkezinin düzlemdeki yeri (kenar uzunluğu 1). */
const nokta = (h: Offset): { x: number; y: number } => { const a = offsetToAxial(h); return { x: 1.5 * a.q, y: Math.sqrt(3) * (a.r + a.q / 2) }; };
/** `b`, `a`nın hangi yanında (0 kuzey, saat yönünde). */
function yan(a: Offset, b: Offset): number {
  const p = nokta(a), q = nokta(b);
  return ((Math.round(Math.atan2(q.x - p.x, p.y - q.y) / (Math.PI / 3)) % 6) + 6) % 6;
}

/** Vurulanın bitişiğinde, altı yandan her birinde okun sahibine en yakın boş yer. */
export function hedefYaniYerler(state: BattleState, a: Combatant, t: Combatant): Array<{ yan: number; at: Offset }> {
  if (!state.map || !a.pos || !t.pos) return [];
  const hedef = { size: t.size ?? 'M', pos: t.pos };
  return YONLER.flatMap((_, i) => {
    const at = cagriYerleri165(state, hedef, a.size ?? 'M', 1, 1, (h) => !['blocked', 'deadly'].includes(terrainAt(state, h).movement), a.pos as Offset,
      { haric: a.id, bant: moverBand(state, a), kabul: (h) => yan(t.pos as Offset, h) === i && teleportProblem(state, a, h, { rangeFt: Infinity, sight: false }) === null })[0];
    return at ? [{ yan: i, at }] : [];
  });
}

/** Okun sahibi hedefin yanına ışınlanır: yeri oyuncu seçer (öneri en yakını), istemezse yerinde kalır. */
export function hedefYaninaIsinla(state: BattleState, a: Combatant, t: Combatant | undefined, menzilFt: number, name: string, rng: Rng): BattleEvent[] {
  if (!t || !a.pos || !within(state, a, t, menzilFt)) return [];
  const yerler = hedefYaniYerler(state, a, t);
  if (!yerler.length) return [];
  const enYakin = [...yerler].sort((x, y) => distance(a.pos as Offset, x.at) - distance(a.pos as Offset, y.at) || x.yan - y.yan)[0] as { yan: number };
  const sec = askChoice(rng, { actorId: a.id, label: name, sourceId: t.id, options: yerler.map((y) => ({ id: String(y.yan), label: YONLER[y.yan] as string })), suggested: String(enYakin.yan) });
  const y = yerler.find((x) => String(x.yan) === sec);
  return y ? withArrival(state, [], [teleportEvent(a, y.at, name)], rng) : [];
}

// ------------------------------------------------------------------ ateşle patlayan işaret (Yanıcı Reçine Yağı)

const isaretler = (c: Combatant | undefined): ActiveEffect[] => (c?.effects ?? []).filter((e) => e.e211?.atesPatlar);

/** Olaydaki ateş hasarı kime değdi. */
function atesDegen(e: BattleEvent): string | null {
  const x = e as unknown as { type: string; targetId?: string; appliedDamage?: number; damageType?: string; extra?: Array<{ applied: number; type: string }>; damage?: { applied?: number; type?: string } | number };
  if (!x.targetId) return null;
  const ekler = x.extra ?? [];
  const ana = (x.appliedDamage ?? 0) - ekler.reduce((n, y) => n + y.applied, 0);
  if ((x.damageType === 'fire' && ana > 0) || ekler.some((y) => y.type === 'fire' && y.applied > 0)) return x.targetId;
  return typeof x.damage === 'object' && x.damage.type === 'fire' && (x.damage.applied ?? 0) > 0 ? x.targetId : null;
}

/** İşaretin kurtarmalı hasarı (çağıran yorumlayıcının `saveEvent`'i). */
export type PatlamaVur = (state: BattleState, sahip: Combatant, t: Combatant, e: ActiveEffect) => BattleEvent;

/**
 * Komutun olaylarında, işaretlendikten sonra ateş hasarı alan her işaretli patlar: `yaricapFt` içindeki herkes (kendisi dahil) kurtarma
 * atar. Patlama başka bir işaretliyi tutuşturursa o da patlar.
 */
export function atesPatlamalari(before: BattleState, next: BattleState, events: readonly BattleEvent[], vur: PatlamaVur): BattleEvent[] {
  const tasiyan = new Map<string, ActiveEffect>();
  for (const c of Object.values(before.combatants)) { const e = isaretler(c)[0]; if (e) tasiyan.set(c.id, e); }
  const sira: Array<{ id: string; e: ActiveEffect }> = [];
  const izle = (ev: BattleEvent) => {
    if (ev.type === 'effect_added' && ev.effect.e211?.atesPatlar) { tasiyan.set(ev.targetId, ev.effect); return; }
    if (ev.type === 'effect_ended' && tasiyan.get(ev.targetId)?.id === ev.effectId) { tasiyan.delete(ev.targetId); return; }
    const id = atesDegen(ev);
    const e = id ? tasiyan.get(id) : undefined;
    if (id && e) { tasiyan.delete(id); sira.push({ id, e }); }
  };
  if (!tasiyan.size && !events.some((e) => e.type === 'effect_added' && e.effect.e211?.atesPatlar)) return [];
  events.forEach(izle);
  const out: BattleEvent[] = [];
  let cur = next;
  const ekle = (evs: BattleEvent[]) => { out.push(...evs); cur = applyEvents(cur, evs); };
  for (let p = sira.shift(); p; p = sira.shift()) {
    const merkez = cur.combatants[p.id];
    const sahip = cur.combatants[p.e.sourceId];
    if (cur.combatants[p.id]?.effects?.some((x) => x.id === p?.e.id)) ekle([{ type: 'effect_ended', targetId: p.id, effectId: p.e.id, name: p.e.name, reason: 'used' }]);
    if (!merkez || !sahip) continue;
    const ft = p.e.e211?.atesPatlar?.yaricapFt ?? 5;
    const degenler = Object.values(cur.combatants).filter((c) => c.hp > 0 && c.life !== 'dead' && !c.offFloor && (c.id === merkez.id || (!!cur.map && within(cur, merkez, c, ft))));
    for (const c of degenler) {
      const t = cur.combatants[c.id];
      if (!t || t.hp <= 0) continue;
      const ev = vur(cur, sahip, t, p.e);
      ekle([ev]);
      izle(ev);
    }
  }
  return out;
}
