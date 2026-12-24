/**
 * Kuyruk 19 (görev 3): 6.–9. seviye büyülerin motor kancaları (anahtar `spells69`, kural sürümü 16). Veri
 * `data/spells-69.json` (`scripts/k19-buyu-69.py`). Normal büyü yolu (slot, eylem, konsantrasyon, save'li hasar) çalıştıktan
 * sonra (`executeCast`) özel alanlar işlenir:
 * - `extraTargets` (Chain Lightning: birincil hedefin 30 ft'indeki 3 düşman daha save yapar),
 * - `dustAtZero` (Disintegrate: 0 HP'ye düşen toz olur), `notBelowOne` + `maxHpDrain` (Harm),
 * - `cures` (Heal: Blinded, Deafened, Poisoned biter), `riseZombie` (Finger of Death: ölen Humanoid zombi olur),
 * - `powerWord` (Stun: 150 HP ve altı Stunned, üstü bir tur hız 0; Kill: 100 HP ve altı ölür, üstü 12d12 Psychic;
 *   Heal: bütün HP + durumlar), `massHeal` (700 HP, en yaralıdan), `hpTiers` (Divine Word), `prismatic` (Prismatic Spray),
 *   `reverseGravity`, `timeStop` (art arda tur), `wish` (≤ 8. seviye büyüyü kopyalar),
 * - `spellGlobe` / `antimagic` (Globe of Invulnerability, Antimagic Field: içerideki yaratıklar dışarıdan gelen büyüden
 *   etkilenmez; Antimagic içinde büyü yapılamaz).
 */
import { korumaliVurus } from './korumaVurus';
import { nefesKipOn } from './nefesKipSurum';
import { cagirOn } from './cagirSurum';
import { sakatlikAdaylari, sakatlikBuyuHepsi } from './sakatlik';
import { sakatlikSurumOn } from './sakatlikSurum';
import { b94On } from './b94Surum';
import { buyucu93On } from './buyucu93Surum';
import { healBonus, healSelfAfter } from './cleric';
import { ruleVersion } from './ruleVersion';
import { type Offset } from '../rules/hex';
import { rollDice, rollDie, rollTag, type Rng } from '../rules/dice';
import { spells, getMonster, type Spell } from '../data';
import { globalRule } from './ruleControl';
import { damageEffect, saveEffect } from './maprules';
import { applyEvents } from './reduce';
import { fail, type CommandResult } from './common';
import { monsterAttackEvents } from './monsters';
import { pickArea } from './areaAttack';
import { timedCondition } from './durations';
import { combatantFromMonster } from './create';
import type { ActiveEffect, BattleEvent, BattleState, Combatant } from './types';
import { matrisOn } from './matrisSurum';
import { lateSummonEvents } from './monsterSetup';
import { hexToFt, type HexScaleSrc } from '../rules/hexScale';
import { uzak166 } from './mesafe166';

type M = Spell['mechanics'] & {
  extraTargets?: number; extraWithinFt?: number; dustAtZero?: boolean; notBelowOne?: boolean; maxHpDrain?: boolean; cures?: string[];
  riseZombie?: boolean; powerWord?: 'stun' | 'kill' | 'heal'; massHeal?: number; hpTiers?: Array<[number, string]>; prismatic?: boolean;
  reverseGravity?: boolean; fallFt?: number; timeStop?: string; wish?: boolean;
};
const on = (s: BattleState) => !!globalRule(s, 'spells69');
const hexOf = (c: Combatant) => c.pos as Offset;
const ft = (a: Combatant, b: Combatant, S: HexScaleSrc) => (a.pos && b.pos ? hexToFt(uzak166(S, a, b), S) : Infinity);

/** 6.+ seviye büyü yapılabilir mi (anahtar; Antimagic Field içinde büyü yok). */
export function spells69Problem(state: BattleState, actor: Combatant, spell: Spell): string | null {
  if (spell.level >= 6 && !on(state)) return '6.–9. seviye büyüler kapalı (Game Master: spells69).';
  if (on(state) && inAntimagic(state, actor)) return 'Antimagic Field içinde büyü yapılamaz.';
  return null;
}
function inAntimagic(state: BattleState, c: Combatant): boolean {
  return Object.values(state.combatants).some((h) => h.hp > 0 && h.effects?.some((e) => e.antimagic !== undefined && ft(h, c, state) <= (e.antimagic ?? 10)));
}
/** Hedef, büyücünün dışında kaldığı bir kürenin içinde mi (Globe: büyü seviyesi sınırı; Antimagic: her seviye). */
function shielded(state: BattleState, caster: Combatant, target: Combatant, level: number): boolean {
  for (const h of Object.values(state.combatants)) {
    if (h.hp <= 0) continue;
    for (const e of h.effects ?? []) {
      const r = e.antimagic ?? e.globeRadiusFt;
      const max = e.antimagic !== undefined ? 9 : e.spellGlobe;
      if (r === undefined || max === undefined || level > max) continue;
      if (ft(h, target, state) <= r && ft(h, caster, state) > r) return true;
    }
  }
  return false;
}

/** Büyü sonrası olayları düzenler ve ekler (normal yol çalıştıktan sonra). */
export function after69(before: BattleState, state: BattleState, actor: Combatant, spell: Spell, events: BattleEvent[], target: { id?: string; hex?: Offset; choice?: string; ids?: string[] }, rng: Rng): BattleEvent[] | null {
  if (!on(before)) return null;
  const m = spell.mechanics as M;
  const slot = events.find((e) => e.type === 'spell_cast' || e.type === 'save_resolved') ? spell.level : spell.level;
  let out = [...events];
  // Globe / Antimagic: dışarıdan gelen büyünün içerideki hedeflere etkisi düşer.
  const blocked = new Set(Object.values(before.combatants).filter((t) => t.id !== actor.id && shielded(before, actor, t, slot)).map((t) => t.id));
  if (blocked.size) out = out.filter((e) => !('targetId' in e && typeof e.targetId === 'string' && blocked.has(e.targetId) && e.type !== 'spell_cast'));
  if (!spell.mechanics || spell.level < 6) return blocked.size ? out : null;
  let cur = applyEvents(before, out);
  const add = (evs: BattleEvent[]) => { out.push(...evs); cur = applyEvents(cur, evs); };
  // Harm: 1 HP'nin altına düşürmez; HP maksimumu alınan hasar kadar azalır.
  if (m.notBelowOne) out = out.map((e) => (e.type === 'save_resolved' && e.targetHpAfter === 0 && (before.combatants[e.targetId]?.hp ?? 0) > 0
    ? { ...e, targetHpAfter: 1, appliedDamage: Math.max(0, (before.combatants[e.targetId]?.hp ?? 1) - 1), effects: [] } : e));
  if (m.notBelowOne || m.maxHpDrain) cur = applyEvents(before, out);
  if (m.maxHpDrain) for (const e of [...out]) if (e.type === 'save_resolved' && e.appliedDamage > 0) add([{ type: 'max_hp_drained', targetId: e.targetId, amount: e.appliedDamage, label: spell.name }]);
  // Chain Lightning: birincil hedefin 30 ft'indeki en çok 3 düşman (aynı DC) save yapar.
  if (m.extraTargets && target.id) {
    const first = cur.combatants[target.id];
    // Mekanik matris B12 (sürüm 83+): SRD 5.2.1 "One additional bolt leaps from the first target to another target for each
    // spell slot level above 6." Yapımın slot seviyesi `slot_spent` olayından. 82 ve altı: hep 3.
    const castLevel = events.find((e): e is Extract<BattleEvent, { type: 'slot_spent' }> => e.type === 'slot_spent' && e.actorId === actor.id)?.level ?? spell.level;
    const bolts = m.extraTargets + (matrisOn(before) ? Math.max(0, castLevel - spell.level) : 0);
    const others = first ? Object.values(cur.combatants).filter((c) => c.id !== first.id && c.id !== actor.id && c.side !== actor.side && c.hp > 0 && ft(first, c, cur) <= (m.extraWithinFt ?? 30))
      .slice(0, bolts) : [];
    const fake: Combatant = { ...actor, attacks: [{ name: spell.name, bonus: 0, damageDice: m.damage, damageType: m.damageType, save: { ability: m.save as 'dex', dc: actor.spellSaveDc ?? 15, halfOnSave: true }, repeat: 0, ranged: true, range: [600, 600], text: spell.name } as unknown as Combatant['attacks'][number]], rechargeUsed: [] };
    // 174+: her sıçrama yeni bir hedef seçimi (Sanctuary türü koruma; yeni hedef seçilmemiş başka bir düşman).
    const done = new Set([target.id, ...others.map((c) => c.id)]);
    for (const o of others) {
      const evs = korumaliVurus(cur, actor.id, o.id, rng, (id, z) => { const r = monsterAttackEvents(cur, fake, cur.combatants[id] as Combatant, 0, z); return r.ok ? r.events : []; },
        { buyu: spell.name, adaylar: Object.values(cur.combatants).filter((c) => !done.has(c.id) && c.side !== actor.side && c.hp > 0 && !!first && ft(first, c, cur) <= (m.extraWithinFt ?? 30)).map((c) => c.id) });
      for (const e of evs) if ('targetId' in e && typeof e.targetId === 'string') done.add(e.targetId);
      if (evs.length) add(evs);
    }
  }
  // Disintegrate: 0 HP'ye düşen toz olur (ölü).
  if (m.dustAtZero) for (const e of [...out]) if (e.type === 'save_resolved' && e.targetHpAfter === 0) {
    const t = cur.combatants[e.targetId];
    // NEFES-IKI-KIP (171+): toz olanın bedeni kalmaz (`bedensiz`); 0 HP'de zaten ölü canavar da işaretlenir.
    const iz = nefesKipOn(cur) ? { bedensiz: true as const } : null;
    if (t && t.life !== 'dead') add([{ ...damageEffect(t, 'spells69', `${spell.name}: toz oldu`, { dice: String(t.maxHp * 2), type: 'force' }, rng), ...iz } as BattleEvent]);
    else if (t && iz) add([{ type: 'map_effect', rule: 'spells69', targetId: t.id, text: `${spell.name}: toz oldu`, ...iz }]);
  }
  // Finger of Death: ölen Humanoid büyücünün kontrolünde zombi olarak kalkar.
  if (m.riseZombie) for (const e of [...out]) if (e.type === 'save_resolved' && e.targetHpAfter === 0) {
    const t = cur.combatants[e.targetId];
    if (!t || !t.pos) continue;
    // Görev MALEK-CAGIRMA (182+): karakter kâğıdında yaratık türü yazılmaz (Humanoid); ölen karakter de kalkar. SRD "killed by this
    // spell": 0 HP'de ölüm kurtarması atan (ölmemiş) karakter kalkmaz. 181 ve altı: yalnız türü yazılı canavar.
    if (cagirOn(cur) ? (t.creatureType ?? 'humanoid') !== 'humanoid' || t.hp > 0 || !!t.summon || (!t.monsterId && t.life !== 'dead' && t.side === 'party') : t.creatureType !== 'humanoid') continue;
    const z = combatantFromMonster(getMonster('zombie'), { id: `${t.id}-zombie`, name: `Zombi (${t.name})`, kuralSurumu: cur.kuralSurumu ?? 1 });
    // Görev D2 (88+): zombi savaş başındaki gibi canavar özellikleri ve yetenekleriyle (Zombie: Exhaustion/Poisoned bağışıklığı).
    add(lateSummonEvents(cur, { type: 'summoned', ownerId: actor.id, spell: spell.name, combatant: { ...z, side: actor.side, pos: t.pos, initiative: actor.initiative, summon: { by: actor.id, spellId: spell.id, spell: spell.name, level: spell.level, turn: 'after-owner' } }, index: cur.order.indexOf(actor.id) + 1 }));
  }
  // Heal ve Power Word Heal: durumlar biter.
  if (m.cures && m.kind === 'heal') for (const e of [...out]) if (e.type === 'healed') {
    const t = cur.combatants[e.targetId];
    for (const c of m.cures) if (t?.conditions.includes(c)) add([{ type: 'map_effect', rule: 'spells69', targetId: t.id, text: `${spell.name}: ${c} bitti`, removeCondition: c }]);
  }
  const t = target.id ? cur.combatants[target.id] : undefined;
  if (m.powerWord && t) {
    add(powerWordEvents(cur, actor, t, m.powerWord, spell, rng));
    // Words of Creation (Bard 20): ilk hedefin 10 ft'indeki ikinci bir yaratık da hedef (aynı taraftan; en yakın).
    if (actor.traits?.includes('words-of-creation')) {
      // Görev B94 (sürüm 94+, SRD 5.2.1 s. 33 "a second creature within 10 feet of the first target"): ikinci hedefi büyücü seçer
      // (`targetIds`'in ilk hedeften başka elemanı; herhangi bir taraf); seçilmediyse eskisi gibi aynı taraftan en yakın.
      const picked = b94On(before) ? (target.ids ?? []).find((id) => id !== t.id) : undefined;
      const pc = picked ? cur.combatants[picked] : undefined;
      const second = pc ? (pc.id !== actor.id && pc.life !== 'dead' && ft(t, pc, cur) <= 10 ? pc : undefined)
        : Object.values(cur.combatants).filter((c) => c.id !== t.id && c.id !== actor.id && c.side === t.side && c.life !== 'dead' && ft(t, c, cur) <= 10)
        .sort((a, b) => ft(t, a, cur) - ft(t, b, cur))[0];
      if (second) add(powerWordEvents(cur, actor, second, m.powerWord, spell, rng));
    }
  }
  // Görev B93 (sürüm 93+): Disciple of Life (slotla yapılan iyileştirmede iyileşen her yaratığa 2 + slot seviyesi) ve
  // Blessed Healer (başkası gerçekten iyileştiyse büyücüye) Mass Heal ve Power Word Heal yolunda da.
  const slotLv = buyucu93On(before) ? events.find((e): e is Extract<BattleEvent, { type: 'slot_spent' }> => e.type === 'slot_spent' && e.actorId === actor.id)?.level ?? null : null;
  if (m.massHeal) add(massHealEvents(cur, actor, m.massHeal, m.cures ?? [], spell, healBonus(actor, slotLv)));
  // Görev SAKATLIK-S3-A (111+): Heal / Mass Heal iyileştirdiği yaratığın bu büyüye uyan sakatlıklarını kaldırır (eşleme ve
  // `hepsi`/tek kuralı `data/sakatlik.json`; SRD: Blinded, Deafened, Poisoned birlikte biter).
  if ((m.massHeal || (m.cures && m.kind === 'heal')) && sakatlikSurumOn(cur)) {
    const healedIds = [...new Set(out.filter((e): e is Extract<BattleEvent, { type: 'healed' }> => e.type === 'healed' && e.label === spell.name).map((e) => e.targetId))];
    for (const id of healedIds) {
      const ids = sakatlikAdaylari(cur.combatants[id]?.sakatliklar, spell.id);
      for (const inj of sakatlikBuyuHepsi(spell.id) ? ids : ids.slice(0, 1)) add([{ type: 'injury_healed', targetId: id, id: inj, label: spell.name }]);
    }
  }
  if (slotLv && (m.massHeal || m.powerWord === 'heal')) {
    const others = out.some((e) => e.type === 'healed' && e.targetId !== actor.id && e.amount > 0 && e.label === spell.name);
    const self = cur.combatants[actor.id];
    if (self) add(healSelfAfter(self, slotLv, others, spell.name));
  }
  if (m.hpTiers) add(divineWordEvents(cur, actor, spell, rng));
  if (m.prismatic) add(prismaticEvents(cur, actor, spell, target.hex ?? (t ? hexOf(t) : null), rng));
  if (m.reverseGravity) add(reverseGravityEvents(cur, actor, spell, target.hex ?? (t ? hexOf(t) : null), rng));
  if (m.timeStop) add([{ type: 'time_stop', actorId: actor.id, turns: rollDice(m.timeStop, rollTag(rng, { by: actor.id })).total }]);
  return out;
}

function powerWordEvents(state: BattleState, actor: Combatant, t: Combatant, kind: 'stun' | 'kill' | 'heal', spell: Spell, rng: Rng): BattleEvent[] {
  if (kind === 'heal') {
    const amount = t.maxHp - t.hp;
    const ev: BattleEvent[] = amount > 0 ? [{ type: 'healed', actorId: actor.id, targetId: t.id, label: spell.name, amount, targetHpAfter: t.maxHp }] : [];
    for (const c of ['Charmed', 'Frightened', 'Paralyzed', 'Poisoned', 'Stunned']) if (t.conditions.includes(c)) ev.push({ type: 'map_effect', rule: 'spells69', targetId: t.id, text: `${spell.name}: ${c} bitti`, removeCondition: c });
    if (t.conditions.includes('Prone')) ev.push({ type: 'map_effect', rule: 'spells69', targetId: t.id, text: `${spell.name}: ayağa kalkar`, removeCondition: 'Prone' });
    return ev;
  }
  if (kind === 'kill') {
    // Kuyruk B1 (sürüm 31): Death Ward hasarsız ani ölümü bir kez boşa çıkarır ve biter.
    const ward = t.hp <= 100 && ruleVersion(state) >= 31 ? (t.effects ?? []).find((e) => e.deathWard) : undefined;
    if (ward) return [{ type: 'map_note', text: `${t.name}: Death Ward ${spell.name} etkisini boşa çıkardı, büyü bitti.` }, { type: 'effect_ended', targetId: t.id, effectId: ward.id, name: ward.name ?? 'Death Ward', reason: 'used' }];
    if (t.hp <= 100) return [damageEffect(t, 'spells69', `${spell.name}: ölür`, { dice: String(t.hp + t.maxHp), type: 'psychic' }, rng)];
    return [damageEffect(t, 'spells69', spell.name, { dice: '12d12', type: 'psychic' }, rng)];
  }
  // Stun: 150 HP ve altı Stunned (her tur sonu CON save); üstü sonraki turunun başına dek hız 0.
  if (t.hp <= 150) return [timedCondition(state, t.id, { condition: 'Stunned', saveEnds: { ability: 'con', dc: actor.spellSaveDc ?? 15 }, maxRounds: 600 } as never, actor.id, spell.name)];
  return [{ type: 'effect_added', targetId: t.id, effect: { id: `pws:${actor.id}:${t.id}`, name: spell.name, sourceId: actor.id, speedZero: true, until: state.round + 1 } as ActiveEffect }];
}

function massHealEvents(state: BattleState, actor: Combatant, pool: number, cures: string[], spell: Spell, bonus = 0): BattleEvent[] {
  let left = pool;
  const out: BattleEvent[] = [];
  const allies = Object.values(state.combatants).filter((c) => c.side === actor.side && !c.civilian && c.life !== 'dead' && c.pos && ft(actor, c, state) <= 60
    && !['undead', 'construct'].includes(c.creatureType ?? '')).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp);
  for (const c of allies) {
    const amount = Math.min(left, c.maxHp - c.hp);
    // Görev B93: Disciple of Life havuzun dışında, iyileşen yaratığa (en çok tam cana).
    const extra = amount > 0 ? Math.min(bonus, c.maxHp - c.hp - amount) : 0;
    if (amount > 0) { out.push({ type: 'healed', actorId: actor.id, targetId: c.id, label: spell.name, amount: amount + extra, targetHpAfter: c.hp + amount + extra }); left -= amount; }
    for (const k of cures) if (c.conditions.includes(k)) out.push({ type: 'map_effect', rule: 'spells69', targetId: c.id, text: `${spell.name}: ${k} bitti`, removeCondition: k });
    if (left <= 0) break;
  }
  return out;
}

/** Divine Word: 30 ft'te seçilen düşmanlar CHA save; başarısızsa HP'ye göre ölüm ya da durumlar. */
function divineWordEvents(state: BattleState, actor: Combatant, spell: Spell, rng: Rng): BattleEvent[] {
  const out: BattleEvent[] = [];
  for (const t of Object.values(state.combatants)) {
    if (t.side === actor.side || t.civilian || t.hp <= 0 || ft(actor, t, state) > 30) continue;
    const ev = saveEffect(t, 'spells69', spell.name, 'cha', actor.spellSaveDc ?? 15, rng);
    out.push(ev);
    if (!(ev.type === 'map_effect' && ev.roll && !ev.roll.success)) continue;
    if (t.hp <= 20) { out.push(damageEffect(t, 'spells69', `${spell.name}: ölür`, { dice: String(t.hp + t.maxHp), type: 'radiant' }, rng)); continue; }
    const grants = t.hp <= 30 ? ['Blinded', 'Deafened', 'Stunned'] : t.hp <= 40 ? ['Blinded', 'Deafened'] : t.hp <= 50 ? ['Deafened'] : [];
    const rounds = t.hp <= 30 ? 600 : t.hp <= 40 ? 100 : 10;
    if (grants.length) out.push({ type: 'effect_added', targetId: t.id, effect: { id: `dw:${actor.id}:${t.id}`, name: spell.name, sourceId: actor.id, grants, until: state.round + rounds } as ActiveEffect });
  }
  return out;
}

/** Prismatic Spray: 60 ft koni; her hedef için d8 renk (1–5 hasar, 6 Restrained → Petrified, 7 Blinded → sürgün, 8 iki ışın). */
function prismaticEvents(state: BattleState, actor: Combatant, spell: Spell, aim: Offset | null, rng: Rng): BattleEvent[] {
  const pick = pickArea(state, actor, { shape: 'cone', sizeFt: 60, origin: 'self', targets: 'all' } as never, 0, aim);
  if ('ok' in pick) return [];
  const out: BattleEvent[] = [];
  const dc = actor.spellSaveDc ?? 15;
  const colors: Array<[string, string]> = [['fire', 'Kırmızı'], ['acid', 'Turuncu'], ['lightning', 'Sarı'], ['poison', 'Yeşil'], ['cold', 'Mavi']];
  for (const { c } of pick.reached) {
    if (c.id === actor.id || c.hp <= 0) continue;
    const rays = ((): number[] => { const d = rollDie(8, rollTag(rng, { by: actor.id })); return d === 8 ? [rollDie(7, rollTag(rng, { by: actor.id })), rollDie(7, rollTag(rng, { by: actor.id }))] : [d]; })();
    for (const d of rays) {
      if (d <= 5) {
        const [type, name] = colors[d - 1] as [string, string];
        out.push(saveEffect(c, 'spells69', `${spell.name} (${name})`, 'dex', dc, rng, { hit: { dice: '12d6', type, halfOnSave: true } }));
      } else {
        const ev = saveEffect(c, 'spells69', `${spell.name} (${d === 6 ? 'Çivit' : 'Mor'})`, 'dex', dc, rng);
        out.push(ev);
        if (ev.type === 'map_effect' && ev.roll && !ev.roll.success) {
          out.push(d === 6
            ? timedCondition(state, c.id, { condition: 'Restrained', saveEnds: { ability: 'con', dc }, maxRounds: 3, escalate: { condition: 'Petrified', rounds: 14400 } } as never, actor.id, spell.name)
            : { type: 'effect_added', targetId: c.id, effect: { id: `ps7:${actor.id}:${c.id}`, name: `${spell.name} (Mor)`, sourceId: actor.id, grants: ['Blinded'], repeatSave: { ability: 'wis', dc }, until: state.round + 10 } as ActiveEffect });
        }
      }
    }
  }
  return out;
}

/** Reverse Gravity: alandaki yaratıklar DEX save; başarısızsa 100 ft yukarı düşer (10d6) ve büyü sürdükçe asılı kalır (hız 0). */
function reverseGravityEvents(state: BattleState, actor: Combatant, spell: Spell, aim: Offset | null, rng: Rng): BattleEvent[] {
  if (!aim) return [];
  const out: BattleEvent[] = [];
  for (const c of Object.values(state.combatants)) {
    if (c.hp <= 0 || !c.pos || hexToFt(uzak166(state, c, aim), state) > 50) continue;
    const ev = saveEffect(c, 'spells69', spell.name, 'dex', actor.spellSaveDc ?? 15, rng);
    out.push(ev);
    if (ev.type === 'map_effect' && ev.roll && !ev.roll.success) {
      out.push(damageEffect(c, 'spells69', `${spell.name}: tavana düştü`, { dice: '10d6', type: 'bludgeoning' }, rng),
        { type: 'effect_added', targetId: c.id, effect: { id: `rg:${actor.id}:${c.id}`, name: spell.name, sourceId: actor.id, speedZero: true, airborne: true, concentrationOf: actor.id, until: state.round + 10 } as ActiveEffect });
    }
  }
  return out;
}

/** Wish: 8. seviye ya da altı bir büyüyü (seçim `choice`) bileşensiz kopyalar; 9. seviye slot harcanır. */
export function wishSpell(choice: string | undefined): Spell | null {
  const s = choice ? spells.find((x) => x.name === choice) : undefined;
  return s && s.level <= 8 && s.name !== 'Wish' ? s : null;
}
/**
 * Kuyruk G6: Wish seçicisi: bu savaşta karşı taraftan görülen (`spell_cast` olayı) 8. seviye ve altı, 1 eylemlik büyüler.
 * Motor SRD'ye uygun olarak her ≤ 8. seviye büyüyü kabul eder (`wishSpell`); liste yalnızca arayüzün önerisidir.
 */
export function wishCandidates(state: BattleState, events: BattleEvent[], actorId: string): string[] {
  const me = state.combatants[actorId];
  const seen = new Set<string>();
  for (const e of events) {
    if (e.type !== 'spell_cast') continue;
    const by = state.combatants[e.actorId];
    if (!me || !by || by.side === me.side) continue;
    const s = spells.find((x) => x.name === e.label);
    if (s && s.level >= 1 && wishSpell(s.name) && s.castingTime === 'action') seen.add(s.name);
  }
  return [...seen].sort();
}
export const wishProblem = (choice: string | undefined): string | null => (wishSpell(choice) ? null : 'Wish: kopyalanacak 8. seviye ya da altı bir büyü seçmelisin.');
export { fail };
