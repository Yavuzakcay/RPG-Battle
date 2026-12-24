/**
 * Görev CLERIC: hedef seçiminden önce ve hasardan sonra çalışan koruma büyüleri (SRD 5.2.1).
 * - Sanctuary: korunan yaratığı saldırı ya da hasar veren büyüyle (176 ve altında ve Taçlı Dokunulmazlık'ta durum verenle de) hedef
 *   alan düşman önce WIS save yapar (DC büyücününki); başarısızsa saldırı ya da büyü boşa gider (eylem/saldırı harcanır, büyü yuvası harcanmaz). Alan
 *   etkileri etkilenmez. Korunan saldırınca, büyü yapınca ya da hasar verince biter (`breakOnAct`).
 * - Warding Bond: bağlı hedef her hasar aldığında büyücü aynı miktarda hasar alır (`bond_damage`; her komuttan sonra,
 *   her hasar yolunda); büyücü 0 HP'ye düşünce ya da aralarında 60 ft'ten fazla olunca biter.
 * Saf; `execute` çağırır.
 */
import { tekParca } from './elmasKabuk';
import { spells } from '../data';
import { adjustDamage } from '../rules/damage';
import { rollDice, rollTag, type Rng } from '../rules/dice';
import { damageEffects } from './damage-effects';
import { isTargetable } from './common';
import { hasarliBuyu, hedefliHasarBuyusu, korumaBuyuyuSorar, korumaKurtarma } from './korumaVurus';
import { sanctuaryMenzilOn } from './sanctuaryMenzilSurum';
import { heldFollow } from './spellVersion';
import { turnKey } from './economy';
import { ruleVersion } from './ruleVersion';
import type { BattleEvent, BattleState, Command, Combatant } from './types';
import { hexToFt } from '../rules/hexScale';
import { uzak166 } from './mesafe166';

const ATTACKS = new Set(['attack', 'offhand_attack', 'bonus_strike', 'monster_attack', 'multiattack', 'horde_breaker', 'haste_action']);

/**
 * 174+ (SANCTUARY-MENZIL): saldırı zarı atan ya da hedefli hasarlı büyü yapan öbür komutların hedefi; yalnız kurtarma attıran ve
 * alanlı canavar saldırısı sorulmaz (SRD). `undefined`: aşağıdaki eski liste.
 */
function targets174(state: BattleState, cmd: Command): string[] | undefined {
  if (!('actorId' in cmd)) return undefined;
  const me = state.combatants[cmd.actorId];
  const zarli = (i: number) => { const a = me?.attacks[i]; return !a || (!a.save && !a.area); };
  if (cmd.type === 'monster_attack') return zarli(cmd.attackIndex) ? undefined : [];
  if (cmd.type === 'multiattack') {
    // Planda hedef adım adım (`monsters.ts` başka korunanı adımında sorar); burada yalnız komutun hedefine giden saldırı ya da büyü.
    if (cmd.plan?.length) return cmd.plan.some((st) => (st.targetId ?? cmd.targetId) === cmd.targetId && (st.spell ? !st.targetHex && korumaBuyuyuSorar(state, state.combatants[cmd.targetId]?.effects?.find((e) => e.sanctuary), st.spell)
      : zarli(me?.attacks.findIndex((a) => a.name === st.attack) ?? -1))) ? undefined : [];
    return me?.attacks.some((a, i) => !a.recharge && zarli(i)) ? undefined : [];
  }
  // Sürdürülen ya da saklı büyünün yeni hedeflemesi (Spiritual Weapon, Vampiric Touch, Heat Metal, saklı büyü).
  if (cmd.type === 'spell_followup' && !cmd.targetHex && cmd.targetId !== cmd.actorId) {
    if (cmd.choice === 'bead' || cmd.choice?.startsWith('fissure:')) return undefined;
    const name = cmd.choice === 'sakli' ? state.combatants[cmd.sourceId ?? cmd.actorId]?.effects?.find((e) => e.storedSpell)?.storedSpell?.spellName
      : (me && heldFollow(state, me)?.spell) ?? me?.concentration?.spell;
    return hedefliHasarBuyusu(name) ? [cmd.targetId] : undefined;
  }
  // Balista (menzilli saldırı zarı).
  if (cmd.type === 'object_use' && cmd.action === 'fire' && cmd.to && state.map?.objects?.some((o) => o.id === cmd.objectId && o.kind === 'ballista')) {
    const at = cmd.to;
    return Object.values(state.combatants).filter((c) => c.pos && c.pos.col === at.col && c.pos.row === at.row && isTargetable(c)).map((c) => c.id);
  }
  return undefined;
}

/** Hedefe zararlı büyü mü (saldırı, kurtarma, kendiliğinden, düşmana süren etki; hasarlı olsun olmasın). */
const zararliBuyu = (name: string): boolean => {
  const m = spells.find((s) => s.name === name)?.mechanics;
  return !!m && (m.kind === 'attack' || m.kind === 'save' || m.kind === 'auto' || (m.kind === 'effect' && m.effect?.side === 'enemy'));
};

/** Komutun hedef aldığı yaratık(lar) (saldırı ya da tek/çok hedefli büyü; büyüyü soran koruma `sanctuaryCheck`'te süzülür); alan büyüleri hariç. */
function targetsOf(state: BattleState, cmd: Command): string[] {
  const yeni = sanctuaryMenzilOn(state) ? targets174(state, cmd) : undefined;
  if (yeni) return yeni;
  if (ATTACKS.has(cmd.type) && 'targetId' in cmd && typeof cmd.targetId === 'string') return [cmd.targetId];
  if (cmd.type !== 'cast_spell') return [];
  const spell = spells.find((s) => s.name === cmd.spellName);
  if (!spell || cmd.targetHex || spell.area) return [];
  return [...(cmd.targetId ? [cmd.targetId] : []), ...(cmd.targetIds ?? [])];
}

/**
 * Sanctuary: korunan hedef varsa saldıranın save'i; başarısızsa `blocked` (komut çalışmaz, yalnızca bu olay).
 * `ret` (174+, SANCTUARY-MENZIL): komutun kendi ret nedeni; yalnız korunan hedefte sorulur, zardan ve "bu tur başka hedef" reddinden önce.
 */
export function sanctuaryCheck(state: BattleState, cmd: Command, rng: Rng, ret?: () => string | null): { events: BattleEvent[]; blocked: boolean; refused?: string } | null {
  if (!('actorId' in cmd)) return null;
  const attacker = state.combatants[cmd.actorId];
  if (!attacker) return null;
  // Kuyruk A6 (sürüm 35): save'i kaçıran saldırı ya da büyü boşa gitmez, saldıran yeni bir hedef seçer (SRD "either
  // choose a new target or lose the attack or spell"); aynı korunana bu tur yeniden yönelemez.
  const v35 = ruleVersion(state) >= 35;
  for (const id of targetsOf(state, cmd)) {
    const t = state.combatants[id];
    const ward = t?.effects?.find((e) => e.sanctuary);
    if (!t || !ward?.sanctuary || t.side === attacker.side) continue;
    // SRD Sanctuary (177+, `yalnizHasarli`): hasarsız hedefli büyü (Hold Person) sorulmaz. Bayraksız koruma: zararlı her hedefli büyü.
    if (cmd.type === 'cast_spell' && !(ward.sanctuary.yalnizHasarli ? hasarliBuyu(state, cmd.spellName) : zararliBuyu(cmd.spellName))) continue;
    const gecersiz = ret?.();
    if (gecersiz) return { events: [], blocked: true, refused: gecersiz };
    if (v35 && attacker.sanctuaryLost?.turn === turnKey(state) && attacker.sanctuaryLost.ids.includes(t.id)) {
      return { events: [], blocked: true, refused: `${t.name} Sanctuary ile korunuyor: bu tur başka bir hedef seç.` };
    }
    const ev = korumaKurtarma(attacker, t, ward, rng, v35 ? turnKey(state) : undefined);
    return { events: [ev], blocked: !ev.success };
  }
  return null;
}

const pool = (c: Combatant) => Math.max(0, c.hp) + (c.tempHp ?? 0);

/** Warding Bond: komutun sonunda bağlı hedeflerin aldığı hasar büyücüye; bağı bitiren durumlar. */
export function bondEvents(before: BattleState, after: BattleState, rng: Rng): BattleEvent[] {
  const events: BattleEvent[] = [];
  for (const t of Object.values(after.combatants)) {
    for (const e of t.effects ?? []) {
      if (!e.bondTo) continue;
      const caster = after.combatants[e.bondTo];
      const was = before.combatants[t.id];
      const lost = was && was.effects?.some((x) => x.id === e.id) ? pool(was) - pool(t) : 0;
      if (caster && lost > 0 && caster.hp > 0) {
        const fx = damageEffects(caster, lost, '', false, rng);
        events.push({ type: 'bond_damage', targetId: caster.id, fromId: t.id, label: e.name, amount: lost, targetHpAfter: fx.hpAfter, effects: fx.effects });
      }
      const far = !!after.map && !!caster?.pos && !!t.pos && hexToFt(uzak166(after, caster, t), after) > 60;
      const casterDown = !caster || (events.find((x) => x.type === 'bond_damage' && x.targetId === caster.id && x.targetHpAfter <= 0) !== undefined) || caster.hp <= 0;
      if (far || casterDown) events.push({ type: 'effect_ended', targetId: t.id, effectId: e.id, name: e.name, reason: 'expired' });
    }
  }
  return events;
}

/**
 * Kuyruk A6 (sürüm 35; Bestow Curse hasar seçeneği `curseDamage.spells`): lanetleyenin save'li büyüsü lanetliye hasar
 * verince ek zar (saldırı isabetleri `hitExtras` yolundan). Komut sonunda, hedef başına bir kez.
 */
export function curseSpellEvents(state: BattleState, events: BattleEvent[], rng: Rng): BattleEvent[] {
  const out: BattleEvent[] = [];
  const done = new Set<string>();
  for (const ev of events) {
    if (ev.type !== 'save_resolved' || ev.appliedDamage <= 0 || done.has(ev.targetId)) continue;
    const t = state.combatants[ev.targetId];
    const curse = t?.effects?.find((e) => e.curseDamage?.spells && e.sourceId === ev.actorId);
    if (!t || !curse?.curseDamage || t.hp <= 0) continue;
    done.add(t.id);
    const d = rollDice(curse.curseDamage.dice, rollTag(rng, { kind: 'damage', by: ev.actorId }));
    const adj = adjustDamage(d.total, curse.curseDamage.type, t);
    const fx = damageEffects(t, adj.amount, curse.curseDamage.type, false, rng, undefined, tekParca(d.total, adj.amount, curse.curseDamage.type));
    out.push({ type: 'extra_damage', actorId: ev.actorId, targetId: t.id, label: curse.name, rolls: d.rolls, raw: d.total, applied: adj.amount,
      damageType: curse.curseDamage.type, damageNote: adj.note, targetHpAfter: fx.hpAfter, effects: fx.effects });
  }
  return out;
}
