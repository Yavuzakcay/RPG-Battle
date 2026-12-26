/**
 * Görev METIN-DUZELT PR B (kural sürümü 201): eşya gücünün kartında yazıp ilkelin veremediği parçaları, dış komutun sonunda
 * (`commands.ts` `execute`) olaylardan. Veri `data/esya-etki-ek.json` (anahtar `<eşya>/<güç>`):
 *
 * - "1 tur": ilkelde `sure: 1` savaş turunun sonunda bitiyordu; sırası sonda olanın etkisi (Blinded, Stunned, tepki yok, direnç, AC…)
 *   düşman oynamadan kayboluyordu. Kullananın bir sonraki turunun başına dek sürer (SRD "1 round"): herkes için tam bir tur,
 *   inisiyatif sırasından bağımsız. Kendi bitişini taşıyan etki (hedefin tur başı ya da sonu) onunla biter, yalnız savaş turunun
 *   sonunda düşmez. Kartı "o tur" diyenler `buTur`.
 * - "N tur her tur başında" süren hasar tam N kez işler (hedef aynı savaş turunda oynayacaksa eskiden N + 1).
 * - "N tur iyileşemez" (`iyilesmeYok`): ilkel N'e bakmayıp hep kullananın sonraki turunun sonunda bitiriyordu.
 * - `konsantrasyon`: "bu hasarın konsantrasyon kurtarması dezavantajlı": güç işareti hasardan sonra koyuyordu; o kurtarmanın ikinci d20'si
 *   burada atılır, düşük olan geçer.
 * - `ek`: etkiye eklenen alan (`revealed`, `dice.birikmez`); `bitir`, `sondur`, `yukselt`, `dus`: başka etkiyi bitirme, yanmayı
 *   söndürme, yükselme, düşme.
 * - İsabetle gelen "sonraki saldırın" etkisi onu veren vuruşta harcanmaz.
 * - İşaretli düşman 0 HP'ye inince gelen geçici can (`oldurunce` + `isaretli:`): işaret düşmanla birlikte silindiğinden önceki hâle bakılır.
 *
 * Süre ve alanlar olayda yazılı kalır: kayıt ve replay veriden bağımsız. 200 ve altı aynen. Saf.
 */
import data from '../../data/esya-etki-ek.json';
import { rollDie, rollTag, type Rng } from '../rules/dice';
import { altitudeCapFt, altitudeOf, executeVerticalMove } from './altitude';
import { fall } from './fall';
import { isAirborne } from './flight';
import { metinDuzelt2On } from './metinDuzelt2Surum';
import { metinDuzelt4On } from './metinDuzelt4Surum';
import { markId } from './paket/core';
import { applyEvents } from './reduce';
import type { ActiveEffect, BattleEvent, BattleState, Combatant, Command, DamageEffect } from './types';

const BU_TUR = new Set(Object.keys(data.buTur));
const EK = data.ek as unknown as Record<string, Partial<ActiveEffect>>;
/** METIN-DUZELT PR D (204+): yalnız 204'te eklenen satırlar. */
const EK204 = data.ek204 as unknown as Record<string, Partial<ActiveEffect>>;
const SONDUR204 = new Set(data.sondur204);
const BITIR = data.bitir as Record<string, string[]>;
const YUKSELT = data.yukselt as Record<string, number>;
const DUS = data.dus as Record<string, number>;
const SONDUR = new Set(data.sondur);
const KONS = new Set(data.konsantrasyon);
const BICIM = /^pk-bicim:([^:]+):/;

const sondurur = (state: BattleState, guc: string): boolean => SONDUR.has(guc) || (metinDuzelt4On(state) && SONDUR204.has(guc));

/** Etkiyi veren eşya gücü (`<eşya>/<güç>`); eşyadan değilse null. */
function esyaGucu(state: BattleState, e: ActiveEffect): string | null {
  if (e.id.startsWith('p113suret:')) return 'suret';
  const m = /^pk:esya:([^#]+)#/.exec(e.id);
  if (m) return m[1] as string;
  // Biçimin kimliği alt sınıf paketleriyle ortak yazılır: verenin eşya güçlerinde aranır.
  const b = BICIM.exec(e.id)?.[1];
  const f = b && state.combatants[e.sourceId]?.paket?.ozellikler.find((x) => x.key.startsWith('esya:') && x.ilkeller.some((p) => p.tur === 'bicim' && p.id === b));
  return f ? f.key.slice('esya:'.length) : null;
}

/** Etkiyi koyan ilkelin tur sayısı (`pk:esya:<güç>#<sıra>`); sayı değilse undefined. */
function ilkelSuresi(state: BattleState, e: ActiveEffect): number | undefined {
  const m = /^pk:(esya:[^#]+)#(\d+)/.exec(e.id);
  const sure = m && state.combatants[e.sourceId]?.paket?.ozellikler.find((x) => x.key === m[1])?.ilkeller[Number(m[2])]?.sure;
  return typeof sure === 'number' ? sure : undefined;
}

/** Eşya gücünün etkisi, 201 süresi ve ek alanlarıyla; değişmeyecekse null. `oynayacak`: taşıyanın bu savaş turunda sırası daha gelecek. */
function etki201(state: BattleState, e: ActiveEffect, round: number, oynayacak: boolean): ActiveEffect | null {
  const ucBu = e.until === round;
  if (!ucBu && !e.id.startsWith('pk:esya:')) return null;
  const guc = esyaGucu(state, e);
  if (!guc) return null;
  const n = (e.until ?? 0) - round;
  const iyilesmez = e.noHeal && e.endAfterSourceTurn !== undefined ? ilkelSuresi(state, e) : undefined;
  if (iyilesmez !== undefined) {
    const { endAfterSourceTurn: _s, ...rest } = e;
    return iyilesmez === 1 ? { ...rest, untilSourceTurn: true, until: round + 1 } : { ...rest, until: round + iyilesmez - 1 };
  }
  if (e.ongoing && oynayacak && n > 0 && n < 10) return { ...e, until: round + n - 1 };
  const ek = EK[guc] ?? (metinDuzelt4On(state) ? EK204[guc] : undefined);
  const uza = ucBu && !BU_TUR.has(guc);
  if (!ek && !uza) return null;
  const kendi = e.untilOwnTurnStart || e.untilOwnTurnEnd || e.untilSourceTurn || e.endAfterSourceTurn !== undefined;
  const { dice, ...alan } = ek ?? {};
  return { ...e, ...alan, ...(dice && e.dice ? { dice: { ...e.dice, ...dice } } : {}), ...(uza ? { ...(kendi ? {} : { untilSourceTurn: true }), until: round + 1 } : {}) };
}

type KonsFx = Extract<DamageEffect, { kind: 'concentration' }>;
/** Olaydaki başarılı konsantrasyon kurtarması ikinci d20 ile (düşük olan); sonuç aynıysa null. */
function konsDezavantaj(state: BattleState, ev: BattleEvent, rng: Rng): BattleEvent | null {
  const fx = 'effects' in ev && 'targetId' in ev ? ev.effects as DamageEffect[] : [];
  const k = fx.find((x): x is KonsFx => x.kind === 'concentration' && x.success);
  const t = k && state.combatants[(ev as { targetId: string }).targetId];
  // Avantajlı kurtarmada ikisi birbirini götürür: atılan zar kalır.
  if (!k || !t || t.effects?.some((x) => x.concAdv)) return null;
  const natural = Math.min(k.natural, rollDie(20, rollTag(rng, { kind: 'save', by: t.id })));
  const total = k.total - k.natural + natural;
  return natural === k.natural ? null : { ...ev, effects: fx.map((x) => (x === k ? { ...k, natural, total, success: total >= k.dc } : x)) } as BattleEvent;
}

/** Kullanılan düğmenin eşya gücü (`pk:esya:<eşya>/<güç>:<tetik>`). */
const dugmeGucu = (cmd: Command): string | null => (cmd.type === 'use_feature' ? /^pk:esya:([^:]+):/.exec(cmd.feature)?.[1] ?? null : null);

/** Komuttan önce işaretli olup 0 HP'ye inen düşman: işaretleyenin `oldurunce` geçici canı (işaret düşmanla silindiği için gelmiyordu). */
function isaretliDustu(before: BattleState, after: BattleState, events: readonly BattleEvent[]): BattleEvent[] {
  const out: BattleEvent[] = [];
  for (const t of Object.values(before.combatants)) {
    if (t.hp <= 0 || !t.effects?.length || (after.combatants[t.id]?.hp ?? 0) > 0) continue;
    for (const sahip of Object.values(after.combatants)) {
      if (sahip.hp <= 0 || sahip.side === t.side) continue;
      for (const f of sahip.paket?.ozellikler ?? []) for (const p of f.key.startsWith('esya:') ? f.ilkeller : []) {
        const isaret = (p.kosul as string[] | undefined)?.find((k) => k.startsWith('isaretli:'))?.slice('isaretli:'.length);
        if (p.tur !== 'gecicCan' || p.tetik !== 'oldurunce' || !isaret || typeof p.miktar !== 'number') continue;
        if (!t.effects.some((e) => e.id === markId(sahip.id, isaret)) || events.some((e) => e.type === 'temp_hp' && e.targetId === sahip.id && e.label === f.ad)) continue;
        out.push({ type: 'temp_hp', targetId: sahip.id, amount: p.miktar, label: f.ad });
      }
    }
  }
  return out;
}

/** Düğmeyle kullanılan gücün kalan parçaları (`data/esya-etki-ek.json`); `cur` komutun bütün olaylarından sonraki durum. */
function gucEki(cur0: BattleState, guc: string, cmd: Extract<Command, { type: 'use_feature' }>, events: readonly BattleEvent[], rng: Rng): BattleEvent[] {
  const out: BattleEvent[] = [];
  let cur = cur0;
  const push = (evs: BattleEvent[]) => { if (evs.length) { out.push(...evs); cur = applyEvents(cur, evs); } };
  const bitti = (c: Combatant, e: ActiveEffect): BattleEvent => ({ type: 'effect_ended', targetId: c.id, effectId: e.id, name: e.name, reason: 'expired' });
  for (const eski of BITIR[guc] ?? []) {
    // METIN-DUZELT PR D (204 verisi): hedefsiz düğme (Güneş Kırığı ışığı) sahibinin etkisini bitirir.
    const t = cur.combatants[cmd.targetId ?? cmd.actorId];
    if (t) push((t.effects ?? []).filter((e) => e.sourceId === cmd.actorId && e.id.startsWith(`pk:esya:${eski}#`)).map((e) => bitti(t, e)));
  }
  if (sondurur(cur0, guc)) for (const e of events) {
    const t = e.type === 'healed' && e.actorId === cmd.actorId ? cur.combatants[e.targetId] : undefined;
    if (t) push((t.effects ?? []).filter((x) => x.ongoing?.extinguish).map((x) => bitti(t, x)));
  }
  const yuk = YUKSELT[guc];
  const me = cur.combatants[cmd.actorId];
  // Uçma payıyla (hareket harcamadan) yükselir; tavan ya da dolu hücre izin vermezse yerde kalır.
  if (yuk && me && cur.map && altitudeOf(me) >= 0 && altitudeOf(me) < yuk && altitudeCapFt(cur, me) >= yuk) {
    const r = executeVerticalMove(cur, { ...me, movementUsed: 0 }, { toFt: yuk }, rng);
    if (r.ok) push(r.events.flatMap((e) => (e.type === 'altitude_changed' ? [(({ cost: _c, ...x }) => x)(e)] : [])));
  }
  const dus = DUS[guc];
  if (dus) for (const e of events) {
    const t = e.type === 'save_resolved' && !e.success && e.actorId === cmd.actorId ? cur.combatants[e.targetId] : undefined;
    if (t && t.hp > 0 && !isAirborne(t) && altitudeOf(t) === 0) push(fall(cur, t.id, dus, 'itme', rng));
  }
  return out;
}

/** Komutun olayları, eşya güçlerinin 201 parçalarıyla; değişen yoksa null (olaylar ve durum aynı kalır). */
export function esyaOlaylari(state: BattleState, cmd: Command, events: readonly BattleEvent[], rng: Rng): BattleEvent[] | null {
  if (!metinDuzelt2On(state)) return null;
  let out: BattleEvent[] | null = null;
  let round = state.round;
  let sira = state.turnIndex;
  // Hedefin son hasar olayı (konsantrasyon kurtarması onda yazılı).
  const vurus = new Map<string, number>();
  // Bu komutta gelen, zarsız "sonraki saldırı" etkileri: geldikten sonra saldırılmadıysa harcanmaz.
  const sonraki = new Map<string, string>();
  events.forEach((e, i) => {
    if (e.type === 'turn_ended') { round = e.round; sira = state.order.indexOf(e.nextActorId); }
    if ('effects' in e && 'targetId' in e && (e.effects as DamageEffect[]).some((x) => x.kind === 'concentration')) vurus.set(e.targetId as string, out?.length ?? i);
    if (e.type === 'attack_resolved' && !e.opportunity) for (const [k, sahip] of sonraki) if (sahip === e.actorId) sonraki.delete(k);
    if (e.type === 'effect_added') {
      if (e.effect.p136Next && !e.effect.p136Next.dice && e.effect.id.startsWith('pk:')) sonraki.set(`${e.targetId}|${e.effect.id}`, e.targetId);
      const kons = e.effect.concDis && KONS.has(esyaGucu(state, e.effect) ?? '');
      if (kons) {
        out ??= events.slice(0, i);
        const at = vurus.get(e.targetId);
        const ev = at === undefined ? null : konsDezavantaj(state, out[at] as BattleEvent, rng);
        if (ev) out[at as number] = ev;
        return;
      }
      const yeni = etki201(state, e.effect, round, state.order.indexOf(e.targetId) > sira);
      if (yeni) out ??= events.slice(0, i);
      out?.push(yeni ? { ...e, effect: yeni } : e);
      return;
    }
    if (e.type === 'effect_ended' && e.reason === 'used' && sonraki.has(`${e.targetId}|${e.effectId}`)) { out ??= events.slice(0, i); return; }
    out?.push(e);
  });
  const guc = dugmeGucu(cmd);
  const ekli = !!guc && (!!BITIR[guc] || sondurur(state, guc) || !!YUKSELT[guc] || !!DUS[guc]);
  const isaretli = events.some((e) => 'targetHpAfter' in e || e.type === 'map_effect' || e.type === 'hp_adjusted') && Object.values(state.combatants).some((c) => c.effects?.some((x) => x.id.startsWith('pk-isaret')));
  if (!ekli && !isaretli) return out;
  const list = out ?? [...events];
  const cur = applyEvents(state, list);
  const son = [...(isaretli ? isaretliDustu(state, cur, list) : []), ...(ekli && cmd.type === 'use_feature' ? gucEki(cur, guc as string, cmd, list, rng) : [])];
  return son.length ? [...list, ...son] : out;
}
