import { tekParca } from './elmasKabuk';
import { karar104On } from './karar104Surum';
import { hexToFt } from '../rules/hexScale';
import { featureLevel } from './classLevel';
import { askChoice, askPicks } from '../rules/choice';
import { srd106On } from './srd106Surum';
import { globalRule } from './ruleControl';
import { b94On } from './b94Surum';
import { buyucu93On } from './buyucu93Surum';
import { possessorAt } from './possessionCore';
import { ruleVersion } from './ruleVersion';
import { healRoll } from './healMax';
import { canSee } from './maprules';
/**
 * Cleric özellikleri (Görev CLERIC; SRD 5.2.1, veriden: `data/class-features.json`, `data/subclasses.json`).
 * Kodda sınıf adı yok: özellikler etki türü (`FeatureEffect.kind`) ve işaretlerle (`traits`) çalışır.
 * - Divine Spark (`divineSpark`): Channel Divinity, eylem, 30 ft içinde bir yaratık: iyileştirme (zar + WIS) ya da
 *   CON save'li Necrotic/Radiant hasar (başarıda yarı). Zar sayısı seviyeyle (2: 1d8, 7: 2d8, 13: 3d8, 18: 4d8).
 * - Turn Undead (`turnUndead`): 30 ft içindeki her Undead WIS save; başarısızsa 1 dakika Frightened ve Incapacitated
 *   (hasar alınca biter). Sear Undead (`sear-undead` işareti): başarısız olanlara WIS değiştiricisi kadar d8 (en az 1)
 *   Radiant.
 * - Preserve Life (`preserveLife`): 30 ft içindeki Bloodied (yarı HP ve altı) yaratıklara 5 × seviye HP dağıtılır;
 *   kimse yarı HP'sinin üstüne çıkmaz. Dağıtım en yaralıdan başlar. Görev SRD-TAMAMLAMA-1 (106+; SRD 5.2.1 s. 38 "Choose
 *   Bloodied creatures … and divide those Hit Points among them"): aday her taraftan Bloodied yaratık (öneri dostlar),
 *   yaratık başına miktar sorulur (`preserveAmount`; öneri eski dağıtım: alabildiği kadar).
 * - Blessed Strikes: Divine Strike (`divine-strike`: turda bir silah isabetine +1d8, Improved ile 2d8; Necrotic ya da
 *   Radiant, hedefe daha çok işleyeni) ve Potent Spellcasting (`potent-spellcasting`: cantrip hasarına WIS).
 * - Life Domain: Disciple of Life (`disciple-of-life`), Blessed Healer (`blessed-healer`), Supreme Healing
 *   (`supreme-healing`) iyileştirme yolunda (`healBonus`, `healSelfAfter`). Saf.
 */
import { adjustDamage, applyHealing } from '../rules/damage';
import { resolveSave } from '../rules/attack';
import { rollDice, rollTag, type Rng } from '../rules/dice';
import { usedThisTurn } from './classTraits';
import { damageProfile, fail, finish, isTargetable, type CommandResult } from './common';
import { damageEffects } from './damage-effects';
import { tepkisiBitti } from './metinSonSurum';
import { saveDice } from './effectDice';
import { saveMode } from './durations';
import { turnKey } from './economy';
import { resourceLeft, type AttackOption, type BattleEvent, type BattleState, type Combatant, type ExtraDamage, type UsableFeature } from './types';
import { uzak166 } from './mesafe166';

export type ClericUse = { feature: string; targetId?: string; choice?: string };
const has = (c: Combatant, trait: string) => !!c.traits?.includes(trait);

/** Menzil (ft) içinde mi (haritasız savaşta her zaman). */
function within(state: BattleState, a: Combatant, b: Combatant, ft: number): boolean {
  if (!state.map) return true;
  return !!a.pos && !!b.pos && hexToFt(uzak166(state, a, b), state) <= ft;
}

/** Seviye eşiklerinden zar sayısı ({"2":1,"7":2,…}). */
function diceAt(level: number, table: Record<string, number>): number {
  let n = 0;
  for (const [l, v] of Object.entries(table)) if (level >= Number(l)) n = Math.max(n, v);
  return Math.max(1, n);
}

/** Hedefe daha çok işleyen hasar türü (direnç/bağışıklık). */
function bestType(target: Combatant, types: string[], amount = 10): string {
  return [...types].sort((a, b) => adjustDamage(amount, b, damageProfile(target)).amount - adjustDamage(amount, a, damageProfile(target)).amount)[0] ?? types[0] ?? 'radiant';
}

const isUndead = (c: Combatant) => (c.creatureType ?? '').toLowerCase() === 'undead';

/**
 * Turn Undead adayları. Kuyruk K64b (sürüm 48, `possession`): bedendeki Undead ele geçiren de; konumu bedenin altıgeni
 * (SRD Ghost: "can't be targeted ... except ones that specifically target Undead").
 */
function undeadInRange(state: BattleState, actor: Combatant, ft: number): Combatant[] {
  return Object.values(state.combatants).flatMap((c) => {
    if (c.side === actor.side || !isUndead(c)) return [];
    if (isTargetable(c)) return within(state, actor, c, ft) ? [c] : [];
    const at = globalRule(state, 'possession') ? possessorAt(state, c) : null;
    const proxy = at ? { ...c, pos: at } : null;
    return proxy && within(state, actor, proxy, ft) ? [proxy] : [];
  });
}

/** Kullanım sorunu (null: kullanılabilir). */
export function clericFeatureProblem(state: BattleState, actor: Combatant, f: UsableFeature, cmd: ClericUse): string | null {
  const e = f.effect;
  if (e.kind === 'divineSpark') {
    const t = cmd.targetId ? state.combatants[cmd.targetId] : undefined;
    if (!t) return 'Hedef seçmelisin.';
    if (!isTargetable(t)) return `${t.name} ayakta değil.`;
    if (!within(state, actor, t, e.rangeFt)) return `${t.name} ${e.rangeFt} ft'ten uzakta.`;
    // Görev B93 (sürüm 93+): SRD 5.2.1 s. 37 "another creature … that you can see".
    if (buyucu93On(state) && t.id === actor.id) return 'Divine Spark başka bir yaratığa.';
    if (buyucu93On(state) && state.map && !canSee(state, actor, t)) return `${t.name} görünmüyor.`;
    if (cmd.choice && cmd.choice !== 'heal' && !e.types.includes(cmd.choice)) return 'Geçersiz seçim.';
    if ((cmd.choice ?? (t.side === actor.side ? 'heal' : '')) === 'heal' && t.hp >= t.maxHp) return `${t.name} zaten tam sağlıklı.`;
    return null;
  }
  if (e.kind === 'turnUndead') {
    return undeadInRange(state, actor, e.rangeFt).length
      ? null : `${e.rangeFt} ft içinde Undead yok.`;
  }
  if (e.kind === 'abjure') {
    if (!globalRule(state, 'abjureFoes')) return 'Abjure Foes kapalı (Game Master kuralı).';
    return abjureTargets(state, actor, e.rangeFt, cmd.targetId).length > 0 ? null : `${e.rangeFt} ft içinde görülen düşman yok.`;
  }
  if (e.kind === 'preserveLife') {
    return preserveTargets(state, actor, e.rangeFt).length > 0 ? null : `${e.rangeFt} ft içinde yarı HP'nin altında (Bloodied) yaralı yok.`;
  }
  return null;
}

/**
 * Kuyruk 18 H3: Abjure Foes hedefleri: menzilde görülen ayakta düşmanlar; seçilen hedef önce, sonra en çok HP'li;
 * CHA değiştiricisi kadar (en az 1).
 */
function abjureTargets(state: BattleState, actor: Combatant, ft: number, first?: string): Combatant[] {
  const all = Object.values(state.combatants).filter((c) => c.side !== actor.side && !c.civilian && isTargetable(c) && within(state, actor, c, ft)
    && (!state.map || canSee(state, actor, c)))
    .sort((a, b) => Number(b.id === first) - Number(a.id === first) || b.hp - a.hp);
  return all.slice(0, Math.max(1, actor.modifiers.cha));
}

/** Preserve Life adayları. 105 ve altı: dost taraf; 106+ (SRD "Bloodied creatures"): her taraf, sivil dahil, kaybolan çağrı hariç. */
const preserveTargets = (state: BattleState, actor: Combatant, ft: number) => {
  const any = srd106On(state);
  return Object.values(state.combatants)
    .filter((c) => (any ? !c.summon?.gone : c.side === actor.side && !c.civilian) && c.life !== 'dead' && c.hp < Math.floor(c.maxHp / 2) && !c.summon?.intangible && within(state, actor, c, ft));
};

/** Seçilebilen miktarlar (büyükten küçüğe): 12'ye dek her değer, üstünde 5'in katları ve üst sınırın kendisi. */
export function preserveAmountOptions(cap: number): number[] {
  if (cap <= 0) return [];
  const out = cap <= 12 ? Array.from({ length: cap }, (_, i) => i + 1) : [...Array.from({ length: Math.floor((cap - 1) / 5) }, (_, i) => (i + 1) * 5), cap];
  return out.reverse();
}

/** Görev SRD-TAMAMLAMA-1 (106+): bu yaratığa verilecek miktar (öneri ve "seçme" varsayılanı üst sınır: eski dağıtım). */
function preserveAmount(rng: Rng, actor: Combatant, label: string, t: Combatant, cap: number, pool: number): number {
  const opts = preserveAmountOptions(cap);
  if (opts.length <= 1) return cap;
  const id = askChoice(rng, { actorId: actor.id, label: `${label}: ${t.name} (havuz ${pool})`, options: opts.map((n) => ({ id: String(n), label: `${n} HP` })), suggested: String(cap) });
  const n = Number(id);
  return id !== null && Number.isInteger(n) && n >= 1 && n <= cap ? n : cap;
}

/** Cleric özelliğini uygular (kaynak harcanmış sayılarak). */
export function executeClericFeature(state: BattleState, actor: Combatant, f: UsableFeature, cmd: ClericUse, rng: Rng | undefined): CommandResult {
  const why = clericFeatureProblem(state, actor, f, cmd);
  if (why) return fail(why);
  if (!rng) return fail('Zar gerekli.');
  const e = f.effect;
  const events: BattleEvent[] = [];
  if (f.resource) events.push({ type: 'feature_used', actorId: actor.id, feature: f.resource, remaining: resourceLeft(actor, f.resource) - 1 });
  const wis = actor.modifiers.wis;
  const dc = actor.spellSaveDc ?? 8 + actor.proficiency + wis;

  if (e.kind === 'divineSpark') {
    const t = state.combatants[cmd.targetId as string] as Combatant;
    const count = diceAt(featureLevel(actor, f.key), e.dice);
    const choice = cmd.choice ?? (t.side === actor.side ? 'heal' : bestType(t, e.types));
    if (choice === 'heal') {
      const amount = (t.effects?.some((x) => x.maxHeal) && ruleVersion(state) >= 43 ? healRoll(state, t, `${count}d8`, rng, actor.id) : healDice(actor, `${count}d8`, rng)) + wis;
      const hpAfter = applyHealing(t.hp, t.maxHp, Math.max(0, amount));
      events.push({ type: 'healed', actorId: actor.id, targetId: t.id, label: f.name, amount: hpAfter - t.hp, targetHpAfter: hpAfter });
      return finish(state, events);
    }
    events.push(saveDamageEvent(state, t, actor, f.name, e.save, dc, `${count}d8+${wis}`, choice, true, rng));
    return finish(state, events);
  }

  if (e.kind === 'turnUndead') {
    const targets = undeadInRange(state, actor, e.rangeFt);
    const sear = has(actor, 'sear-undead') ? `${Math.max(1, wis)}d8` : null;
    const searRoll = sear ? rollDice(sear, rollTag(rng, { kind: 'damage', by: actor.id })) : null;
    for (const t of targets) {
      const save = resolveSave({ extra: saveDice(t, e.save), modifier: t.saves[e.save], dc, mode: saveMode('normal', t, e.save) }, rollTag(rng, { by: t.id }));
      const raw = !save.success && searRoll ? searRoll.total : 0;
      const adj = raw > 0 ? adjustDamage(raw, 'radiant', damageProfile(t)) : { amount: 0, note: null };
      const fx = damageEffects(tepkisiBitti(state, t, save.extra), adj.amount, 'radiant', false, rng, undefined, tekParca(raw, adj.amount, 'radiant'));
      events.push({
        type: 'save_resolved', actorId: actor.id, targetId: t.id, label: f.name, ability: e.save, dc, mode: 'normal', reasons: [],
        d20: save.d20?.rolls ?? [], natural: save.d20?.kept ?? null, total: save.total, success: save.success,
        damageRolls: raw > 0 ? searRoll?.rolls ?? [] : [], rawDamage: raw, appliedDamage: adj.amount, damageType: raw > 0 ? 'radiant' : '',
        damageNote: adj.note, targetHpAfter: fx.hpAfter, effects: fx.effects, conditionsAdded: [],
        ...(save.extra ? { bonusDice: save.extra } : {}),
      });
      if (!save.success && fx.hpAfter > 0) {
        events.push({ type: 'effect_added', targetId: t.id, effect: {
          id: `${f.key}`, name: f.name, sourceId: actor.id, until: state.round + e.rounds - 1, grants: e.conditions, breakOnDamage: true, icon: '✝',
          // Görev B93 (sürüm 93+): SRD 5.2.1 s. 37 "it tries to move as far from you as it can on its turns" (tur başında
          // Dash'siz kaçış; Incapacitated eylem yapamaz) ve "ends early … if you have the Incapacitated condition, or if you die".
          ...(buyucu93On(state) ? { command: 'flee' as const, commandPersist: true, endsIfSourceDown: true } : {}),
        } });
      }
    }
    return finish(state, events);
  }

  if (e.kind === 'abjure') {
    const cha = actor.spellSaveDc ?? 8 + actor.proficiency + actor.modifiers.cha;
    for (const t of abjureTargets(state, actor, e.rangeFt, cmd.targetId)) {
      const save = resolveSave({ extra: saveDice(t, e.save), modifier: t.saves[e.save], dc: cha, mode: saveMode('normal', t, e.save) }, rollTag(rng, { by: t.id }));
      events.push({
        type: 'save_resolved', actorId: actor.id, targetId: t.id, label: f.name, ability: e.save, dc: cha, mode: 'normal', reasons: [],
        d20: save.d20?.rolls ?? [], natural: save.d20?.kept ?? null, total: save.total, success: save.success,
        damageRolls: [], rawDamage: 0, appliedDamage: 0, damageType: '', damageNote: null, targetHpAfter: t.hp, effects: [], conditionsAdded: [],
        ...(save.extra ? { bonusDice: save.extra } : {}),
      });
      if (!save.success) {
        events.push({ type: 'effect_added', targetId: t.id, effect: {
          id: `${f.key}-${actor.id}`, name: f.name, sourceId: actor.id, until: state.round + e.rounds - 1, grants: e.conditions, breakOnDamage: true, icon: '🛡',
          // Görev B94 (sürüm 94+, SRD 5.2.1 s. 55 "can do only one of the following on its turns: move, take an action, or take a Bonus Action").
          ...(b94On(state) ? { oneEconomy: true } : {}),
        } });
      }
    }
    return finish(state, events);
  }

  if (e.kind === 'preserveLife') {
    let pool = e.perLevel * featureLevel(actor, f.key);
    const list0 = preserveTargets(state, actor, e.rangeFt).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp);
    const v106 = srd106On(state);
    // 106+: öneri yalnız dostlar (eski aday listesi); düşman ve sivil yalnız oyuncu seçerse.
    const suggested = (v106 ? list0.filter((c) => c.side === actor.side && !c.civilian) : list0).map((c) => c.id);
    // Görev KARAR104 (A5, 104+; SRD "divided among any creatures"): iyileştirme sırası sorulur; öneri en yaralıdan (eski davranış).
    const order = karar104On(state) ? askPicks(rng, { actorId: actor.id, label: `${f.name}: iyileştirilecek`, options: list0.map((c) => ({ id: c.id, label: c.name })), suggested, max: list0.length }) : null;
    const list = order ? order.map((id) => list0.find((c) => c.id === id) as Combatant) : list0;
    for (const t of list) {
      if (pool <= 0) break;
      const cap = Math.min(pool, Math.floor(t.maxHp / 2) - Math.max(0, t.hp));
      if (cap <= 0) continue;
      const give = v106 ? preserveAmount(rng, actor, f.name, t, cap, pool) : cap;
      pool -= give;
      const hpAfter = applyHealing(t.hp, t.maxHp, give);
      events.push({ type: 'healed', actorId: actor.id, targetId: t.id, label: f.name, amount: hpAfter - t.hp, targetHpAfter: hpAfter });
    }
    return finish(state, events);
  }
  return fail('Bu özellik yok.');
}

/** Save'li hasar olayı (başarıda yarı). */
function saveDamageEvent(state: BattleState, t: Combatant, actor: Combatant, label: string, ability: 'con' | 'wis', dc: number, expr: string, type: string, half: boolean, rng: Rng): BattleEvent {
  const save = resolveSave({ extra: saveDice(t, ability), modifier: t.saves[ability], dc, mode: saveMode('normal', t, ability) }, rollTag(rng, { by: t.id }));
  const d = rollDice(expr, rollTag(rng, { kind: 'damage', by: actor.id }));
  const raw = Math.max(0, save.success ? (half ? Math.floor(d.total / 2) : 0) : d.total);
  const adj = raw > 0 ? adjustDamage(raw, type, damageProfile(t)) : { amount: 0, note: null };
  const fx = damageEffects(tepkisiBitti(state, t, save.extra), adj.amount, type, false, rng, undefined, tekParca(raw, adj.amount, type));
  return {
    type: 'save_resolved', actorId: actor.id, targetId: t.id, label, ability, dc, mode: 'normal', reasons: [],
    d20: save.d20?.rolls ?? [], natural: save.d20?.kept ?? null, total: save.total, success: save.success,
    damageRolls: d.rolls, rawDamage: raw, appliedDamage: adj.amount, damageType: type, damageNote: adj.note,
    targetHpAfter: fx.hpAfter, effects: fx.effects, conditionsAdded: [], ...(save.extra ? { bonusDice: save.extra } : {}),
  };
}

/** İyileştirme zarı: Supreme Healing'de zar atılmaz, en yüksek değer. */
export function healDice(actor: Combatant, expr: string, rng: Rng): number {
  if (has(actor, 'supreme-healing')) {
    const m = /^(\d+)d(\d+)([+-]\d+)?$/.exec(expr.replace(/\s/g, ''));
    if (m) return Number(m[1]) * Number(m[2]) + Number(m[3] ?? 0);
  }
  return rollDice(expr, rollTag(rng, { kind: 'heal', by: actor.id })).total;
}

/** Disciple of Life: slotla yapılan iyileştirme büyüsüne 2 + slot seviyesi. */
export const healBonus = (actor: Combatant, slotLevel: number | null): number =>
  (has(actor, 'disciple-of-life') && slotLevel ? 2 + slotLevel : 0)
  // YAKINDA-SIFIR Tur 4 (136 verisi; paket `zarEtkisi.iyilestirmeEki`, Kök Tutuşu Yüzüğü): her iyileştirme büyüsüne sabit ek.
  + Math.max(0, ...(actor.effects ?? []).map((e) => e.healPlus136 ?? 0));

/** Blessed Healer: slotla başkasını iyileştirince büyücü 2 + slot seviyesi HP kazanır (olay ya da boş). */
export function healSelfAfter(actor: Combatant, slotLevel: number | null, healedOthers: boolean, label: string): BattleEvent[] {
  if (!has(actor, 'blessed-healer') || !slotLevel || !healedOthers || actor.hp <= 0 || actor.hp >= actor.maxHp) return [];
  const hpAfter = applyHealing(actor.hp, actor.maxHp, 2 + slotLevel);
  return [{ type: 'healed', actorId: actor.id, targetId: actor.id, label: `${label} (Blessed Healer)`, amount: hpAfter - actor.hp, targetHpAfter: hpAfter }];
}

/** Potent Spellcasting: cantrip hasarına WIS değiştiricisi (cantrip ölçeği olan hasar büyüleri). */
export const cantripBonus = (actor: Combatant): number => (has(actor, 'potent-spellcasting') ? Math.max(0, actor.modifiers.wis) : 0);

/** Divine Strike: turda bir silah isabetinde ek zar (Improved Blessed Strikes ile 2d8); yoksa null. */
export function divineStrikeHit(state: BattleState, actor: Combatant, target: Combatant, option: AttackOption, critical: boolean, rng: Rng):
  { extra: ExtraDamage; traitTurns: Record<string, string> } | null {
  // Görev DRUID: Primal Strike (Elemental Fury): aynı kalıp, Cold/Fire/Lightning/Thunder; silah ya da Beast biçimi saldırısı.
  const kind = has(actor, 'divine-strike') ? 'divine-strike' : has(actor, 'primal-strike') ? 'primal-strike' : null;
  if (!kind || option.spell || usedThisTurn(state, actor, kind)) return null;
  // Görev B93 (sürüm 93+): SRD 5.2.1 "Once on each of your turns" (Divine Strike s. 38, Primal Strike s. 45): başkasının
  // turundaki saldırıda (fırsat saldırısı, tepki) ek zar yok.
  if (buyucu93On(state) && state.order[state.turnIndex] !== actor.id) return null;
  const divine = kind === 'divine-strike';
  const type = bestType(target, divine ? ['necrotic', 'radiant'] : ['cold', 'fire', 'lightning', 'thunder']);
  const twice = has(actor, divine ? 'improved-blessed-strikes' : 'improved-primal-strike');
  const d = rollDice(twice ? '2d8' : '1d8', rollTag(rng, { kind: 'damage', by: actor.id }), critical);
  const adj = adjustDamage(d.total, type, damageProfile(target));
  return { extra: { label: divine ? 'Divine Strike' : 'Primal Strike', rolls: d.rolls, raw: d.total, applied: adj.amount, type, note: adj.note }, traitTurns: { [kind]: turnKey(state) } };
}
