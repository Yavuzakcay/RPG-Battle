/**
 * Görev KUCUK-MOTOR 2 (kural sürümü 199; DECISIONS.md KUCUK-MOTOR 2): kartında yazdığı hâlde var olan ilkelle yapılamayan alt sınıf
 * etkilerinin ikinci motor paketi.
 * - Element seçimi (`elementSec`, `alanKurtulma.elementler`): o tur silahsız ve Monk silahı vuruşlarının ve nefesin hasar türü.
 * - `tepki` `yansit` + `tepkisiz`: vurana hasarın oranı, tepki harcanmadan (Merhamet Elçisi).
 * - `tepki` `yenidenAttir`: dosta isabet eden saldırının d20'si yeniden atılır (Taş Perde; saldırı zarının ekleri `hedefEkZarlari`).
 * - `tepki` `yuvaKalkani`: hasar alınca bir büyü yuvası harcanır, hasar yuva seviyesi × `yuvaBasina` azalır (Siper Ezgisi).
 * - `kontrolEt` sınırları: CR, boss, tek yaratık (Ölülere Hükmet).
 * Veri yalnız 199 katmanında (`s199`, `surumMin: 199`); 198 ve altı savaşta hiçbiri yok. Saf; zar `rng` ile.
 */
import { canReact } from '../reactions';
import { registerAfterAttack, registerHedefEkZar } from '../reactionHooks';
import { registerDamageReduceHook } from '../damageReduceHook';
import { registerCommandEnd } from '../turnHooks';
import { canavarKimligi } from '../shapeMonsterCore';
import { bossEfsanevi } from '../boss';
import { karadulAna } from '../karadulBicim';
import { hitEffect } from '../maprules';
import { damageProfile as profileOf } from '../common';
import { katalogMonsters, monsters } from '../../data';
import { crNumber } from '../../data/monsterEnv';
import { adjustDamage } from '../../rules/damage';
import { askChoice } from '../../rules/choice';
import { askReaction } from '../../rules/reactionChoice';
import type { ExtraDie } from '../../rules/attack';
import type { Rng } from '../../rules/dice';
import type { ActiveEffect, BattleEvent, BattleState, Combatant, DamageEffect } from '../types';
import { kucukMotor2On } from '../altSinifVeriSurum';
import { alive, canPay, costOf, flatNum, kosulOk, usedKey, val, within, type Ilkel, type PaketOzellik } from './core';
import yz from '../../../data/yapay-zeka.json';

interface Ref { feat: PaketOzellik; p: Ilkel; i: number }
const refs = (c: Combatant, ok: (p: Ilkel) => boolean): Ref[] =>
  (c.paket?.ozellikler ?? []).flatMap((feat) => feat.ilkeller.flatMap((p, i) => (ok(p) ? [{ feat, p, i }] : [])));
const nameOf = (r: Ref): string => (r.p.ad as string | undefined) ?? r.feat.ad;

// ------------------------------------------------------------------ element seçimi (Ejder Soluğu)

const ELEMENT_ID = (id: string): string => `pk-element:${id}`;
/** Bu tur seçilmiş element (yoksa undefined). */
export const seciliElement = (c: Combatant): string | undefined => c.effects?.find((e) => e.pkElement)?.pkElement;

/** Hasar türünün görünen adı (iki dilde İngilizce: Acid, Cold…). */
const elementAdi = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);
/** Element seçimi olayı: sahibine sorulur (öneri 30 ft içindeki düşmanlara en çok işleyen, eşitlikte ilki); bu turun sonunda biter. */
export function elementSecEvents(state: BattleState, a: Combatant, turler: string[], name: string, rng: Rng): BattleEvent[] {
  const foes = Object.values(state.combatants).filter((c) => alive(c) && c.side !== a.side && !c.civilian && within(state, a, c, 30));
  const puan = (t: string): number => foes.reduce((n, f) => n + adjustDamage(10, t, profileOf(f)).amount, 0);
  const onerilen = turler.reduce((best, t) => (puan(t) > puan(best) ? t : best), turler[0] as string);
  const tur = askChoice(rng, { actorId: a.id, label: name, options: turler.map((t) => ({ id: t, label: elementAdi(t) })), suggested: onerilen }) ?? onerilen;
  return [{ type: 'effect_added', targetId: a.id, effect: { id: ELEMENT_ID(a.id), name: `${name} (${elementAdi(tur)})`, sourceId: a.id, icon: '✦', pkElement: tur, endAfterSourceTurn: state.round - 1, until: state.round + 1 } as ActiveEffect }];
}

// ------------------------------------------------------------------ hükmetme sınırları (Ölülere Hükmet)

/** `kontrolEt` 199 sınırları: CR (kâğıt düşmanda seviye), efsanevi yaratık/boss. Sorun metni ya da null. */
export function kontrolSiniri(state: BattleState, a: Combatant, t: Combatant, p: Ilkel): string | null {
  if (!kucukMotor2On(state)) return null;
  if (p.bossHaric === true && (t.bossProfil || (t.resources.legendaryResistance !== undefined && !karadulAna(t)) || bossEfsanevi(state, t))) return 'Efsanevi yaratık ve boss yönetilemez.';
  if (p.crAltinda !== undefined) {
    const mid = canavarKimligi(t);
    const m = mid === undefined ? undefined : monsters.find((x) => x.id === mid) ?? katalogMonsters.find((x) => x.id === mid);
    const sinir = flatNum(p.crAltinda, a);
    if ((m ? crNumber(m.cr) : t.level) >= sinir) return `Hedefin CR değeri ${sinir} değerinden düşük olmalı.`;
  }
  return null;
}

// ------------------------------------------------------------------ vurana yansıtma, tepki harcamadan (Merhamet Elçisi)

registerAfterAttack((state, attackerId, targetId, info, rng) => {
  const attacker = state.combatants[attackerId];
  const me = state.combatants[targetId];
  if (!me?.paket || !attacker || attacker.hp <= 0 || !info.hit || info.dealt <= 0 || attacker.side === me.side || me.life === 'dead' || !kucukMotor2On(state)) return [];
  return refs(me, (p) => p.tur === 'tepki' && p.etki === 'yansit' && p.tepkisiz === true).flatMap((r) => {
    const s = val<string>(r.p, 'saldiri');
    if ((s === 'yakin' && !info.melee) || (s === 'menzilli' && info.melee) || !kosulOk(state, me, r.p, attacker)) return [];
    const n = Math.max(1, Math.floor(info.dealt * Number(val(r.p, 'oran') ?? 1)));
    return [hitEffect(attacker, 'paket', nameOf(r), { damage: String(n), damageType: typeof r.p.hasarTuru === 'string' ? r.p.hasarTuru : info.damageType || 'force' }, rng)];
  });
});

// ------------------------------------------------------------------ dosta isabet eden zarı yeniden attırma (Taş Perde)

registerHedefEkZar((state, attacker, target) => {
  if (!kucukMotor2On(state) || attacker.side === target.side) return [];
  const out: ExtraDie[] = [];
  for (const g of Object.values(state.combatants)) {
    if (!g.paket || g.id === target.id || g.side !== target.side || !canReact(g)) continue;
    const r = refs(g, (p) => p.tur === 'tepki' && p.olay === 'dostaIsabet' && p.etki === 'yenidenAttir')
      .find((x) => canPay(g, x.p) && kosulOk(state, g, x.p, attacker) && within(state, g, target, flatNum(val(x.p, 'menzilFt'), g)));
    if (!r) continue;
    const k = costOf(g, r.p);
    out.push({ label: nameOf(r), die: 'd20', sign: 1, reroll: 'rerollSpoil', ask: true, holderId: g.id, reaction: true, ...(k ? { resource: k.id } : {}) });
  }
  return out;
});

// ------------------------------------------------------------------ yuva yakıp hasar silme (Siper Ezgisi)

const YUVA = 'p199yuva:';
registerDamageReduceHook((target, applied, rng) => {
  if (applied <= 0 || !target.paket || !canReact(target)) return null;
  for (const r of refs(target, (p) => p.tur === 'tepki' && p.olay === 'hasarAlinca' && p.etki === 'yuvaKalkani')) {
    // Her büyü yuvası seviyesi bir seçenek (ayrı Pact havuzu dahil); yuva yoksa sorulmaz.
    const seviyeler = [...new Set([...target.spellSlots.flatMap((n, i) => (n > 0 ? [i + 1] : [])), ...((target.pactSlots?.left ?? 0) > 0 ? [target.pactSlots!.level] : [])])].sort((x, y) => x - y);
    if (!seviyeler.length) continue;
    const basina = flatNum(val(r.p, 'yuvaBasina'), target);
    const id = `${YUVA}${usedKey(r.feat.key, r.i)}`;
    // Öneri (yapay zekâ): yeten en küçük yuva, yetmiyorsa en büyüğü; küçük ve öldürmeyen hasara harcamaz.
    const degmez = applied < yz.yz199.yuvaKalkaniEnAz && applied < target.hp + (target.tempHp ?? 0);
    const sec = seviyeler.find((n) => n * basina >= applied) ?? (seviyeler[seviyeler.length - 1] as number);
    const ans = askReaction(rng, { reactorId: target.id, trigger: 'damaged', info: { damage: applied, label: nameOf(r) },
      options: [{ id, name: nameOf(r), choices: seviyeler.map((n) => ({ id: String(n), label: String(n) })) }], suggested: degmez ? null : { option: id, choice: String(sec) } });
    const n = Number(ans?.choice ?? 0);
    if (ans?.option !== id || !seviyeler.includes(n)) continue;
    return { kind: 'stone_endurance', reactionId: `${id}@${n}`, name: nameOf(r), roll: n * basina, amount: Math.min(applied, n * basina) };
  }
  return null;
});

/** Harcanan yuva komutun sonunda düşülür (tepki turda bir: aynı komutta ikinci kez harcanamaz). */
registerCommandEnd((_before, next, events) => {
  const out: BattleEvent[] = [];
  for (const e of events) for (const fx of (e as { effects?: DamageEffect[] }).effects ?? []) {
    if (fx?.kind !== 'stone_endurance' || !fx.reactionId.startsWith(YUVA)) continue;
    const me = next.combatants[(e as { targetId: string }).targetId];
    const n = Number(fx.reactionId.split('@')[1]);
    if (!me || !n) continue;
    const kalan = me.spellSlots[n - 1] ?? 0;
    if (kalan > 0) out.push({ type: 'slot_spent', actorId: me.id, level: n, remaining: kalan - 1 });
    else if (me.pactSlots && me.pactSlots.level === n && me.pactSlots.left > 0) out.push({ type: 'slot_spent', actorId: me.id, level: n, remaining: me.pactSlots.left - 1, pact: true });
  }
  return out;
});
