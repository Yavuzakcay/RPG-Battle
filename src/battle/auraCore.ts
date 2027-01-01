/**
 * Kuyruk K53 S5: aura altyapısı (GM anahtarı `auraCore`, kural sürümü 24; parametreler `data/hareket.json` `aura`).
 * Aura, sahibinin süren etkisinde `aura` alanıdır (sahiple birlikte hareket eder; etki bitince biter):
 * yarıçap (altıgen), hedef süzgeci (düşman/dost/hepsi/kendisi hariç), tetik (tur başı, tur sonu, girince, pasif), etki
 * (hasar, durum, save bonusu, durum bağışıklığı, can yenileyemez, ölüm kurtulma dezavantajı), kurtulma ve DC.
 * - Aynı etki birden çok auradan gelirse en güçlüsü uygulanır (toplanmaz); aynı aura aynı yaratığa tur başına bir kez
 *   işler (`trait_turn` işareti `aura:<id>`).
 * - Cesaret ortak kuralı: kurtulmayı başaran yaratık o etkiye `cesaretTur` tur bağışık (`resistImmunity*`; imza
 *   alt sınıfları aynı sayacı kullanır).
 * - Pasif etkiler (save bonusu, bağışıklık, can yenileyemez, ölüm save dezavantajı) `syncAuras` içinde savaşçıya yazılır;
 *   save bonusu Aura of Protection ile aynı "en güçlüsü" kuralıyla birleşir.
 * Saf; `rng` enjekte.
 */
import { var209 } from './etki209';
import { yakindaOn } from './yakindaSurum';
import { yanilsamaMi } from './yaratik201';
import motion from '../../data/hareket.json';
import { globalRule } from './ruleControl';
import { fearSources, ruleVersion } from './ruleVersion';
import { MOTION_VERSION, forcedMove } from './motion';
import { kanca122On } from './kanca122Surum';
import { healRoll } from './healMax';
import { auraDist } from './adjacency';
import { damageEffect } from './maprules';
import { saveDice } from './effectDice';
import { saveMode } from './durations';
import { turnKey } from './economy';
import { isIncapacitated } from '../rules/conditions';
import { resolveSave } from '../rules/attack';
import { rollDie, rollTag, type Rng } from '../rules/dice';
import type { Ability } from '../rules/abilities';
import type { Offset } from '../rules/hex';
import type { BattleEvent, BattleState, Combatant } from './types';
import { cmpCode } from '../rules/order';

/**
 * GECE-KATALOG-KALAN (kural sürümü 110; yalnız `data/katalog-gucler.json` `s110`): `ownerTurnStart` sahibinin tur başında
 * yarıçaptaki uygun yaratıklardan **birine** (rastgele) işler (Mirage Vesvese).
 */
export type AuraTrigger = 'turnStart' | 'turnEnd' | 'enter' | 'passive' | 'ownerTurnStart';
export type AuraEffect =
  | { kind: 'damage'; dice: string; type: string; half?: boolean }
  | { kind: 'condition'; condition: string }
  | { kind: 'saveBonus'; amount: number }
  | { kind: 'conditionImmune'; conditions: string[] }
  /** Görev P7: pasif direnç ve kurtulma dezavantajı. */
  | { kind: 'resist'; types: string[] }
  /** YAKINDA-SIFIR Tur 4: `conditions` varsa yalnız bu durumlara karşı kurtarmalar. */
  | { kind: 'saveDis'; conditions?: string[] }
  | { kind: 'noHeal' }
  | { kind: 'deathSaveDis' }
  /** Kuyruk K54: tur başı Motivasyon (Moral tam modu açıkken; en çoğu aşmaz). */
  | { kind: 'moral'; amount: number }
  /** Kuyruk K54: ölüm save avantajı ve tur başı geçici can (Dar Gün Aurası; `belowHalf`: yalnız yarı canın altındakilere). */
  | { kind: 'deathSaveAdv'; belowHalf?: boolean }
  | { kind: 'tempHp'; amount: number; belowHalf?: boolean }
  /** Kuyruk K54b: başarısız kurtulmada süren etki (`rounds` tur) ve isteğe bağlı hasar (Dunganga Çağrısı: Uykulu + 2d10). */
  | { kind: 'effect'; effect: { name: string; icon?: string } & Record<string, unknown>; rounds: number; dice?: string; type?: string }
  /**
   * Görev KATALOG-GUC-TAM (sürüm 109; yalnız `data/katalog-gucler.json` canavar auralarında): başarısız save'de aura sahibine doğru
   * çekme (`ft`; K53 zorla hareket) ve durum temizleme (`conditions`: Frightened, Invisible…; isteğe bağlı hasar zarı).
   */
  | { kind: 'pull'; ft: number }
  /** Pasif: aldığı iyileşme bu katsayıyla (Cerbones Faz 2; en düşüğü). */
  | { kind: 'healMult'; mult: number }
  | { kind: 'cleanse'; conditions: string[]; dice?: string; type?: string; /** Görev METIN-DUZELT PR B (201+ verisi): yanılsamaları da dağıtır. */ yanilsama?: boolean }
  /** KANCA-122 (122+): auradaki yaratık iyileşir (Cuggul Korucusu Ağla Bir; 121 ve altı işlemez). */
  | { kind: 'heal'; dice: string }
  /** GEM-TAM Faz 1 (132+): pasif AC eki (`syncAuras` → `auraAc`; `effectiveAc`). */
  | { kind: 'acBonus'; amount: number }
  /** GEM-TAM Faz 1 (132+): pasif ışınlanma engeli (`syncAuras` → `auraNoTeleport`; `teleportProblem`). */
  | { kind: 'noTeleport' }
  /** KUCUK-MOTOR 2 (199 verisi): pasif: auradakinin hızı 0 (`syncAuras` → `auraHizSifir`; `speedHexes`). */
  | { kind: 'speedZero' }
  /** EMMARE-KAMILE (233 verisi): pasif: auradakinin hızı yarıya iner (`syncAuras` → `auraHizYari`; `speedHexes`). */
  | { kind: 'speedHalf' }
  /** KOZMIK-BESLI (232 verisi): pasif: auradaki tepki kullanamaz (`syncAuras` → `auraTepkisiz`; `canReact`). */
  | { kind: 'noReactions' };
export interface AuraSpec {
  id: string;
  name: string;
  radius: number;
  /** `alliesOther` (GEM-TAM Faz 1, 132+): sahibi dışındaki dostlar. */
  filter: 'enemies' | 'allies' | 'all' | 'others' | 'alliesOther';
  trigger: AuraTrigger;
  effect: AuraEffect;
  save?: { ability: Ability; dc?: number };
  /** Kurtulmayı başaran bu auraya N tur bağışık (Cesaret); yoksa `aura.cesaretTur` (0 = yok). */
  cesaret?: number;
  /** Kuyruk K54b: yalnız bu durumdaki yaratıklar (Kâbus: Frightened). */
  requires?: string;
  /** Görev KATALOG-GUC-TAM (109): yalnız bu eşyalardan birini taşıyanlar (`carried` önek; Armor's Betrayal). */
  requiresItem?: string[];
  /** Görev YAKINDA-SIFIR (136 verisi): yalnız bu yaratık türleri (küçük harf). */
  requiresType?: string[];
  /** KUCUK-MOTOR 2 (199 verisi): yalnız aura sahibinden korkanlar. */
  korkan?: boolean;
  /**
   * GECE-KATALOG-KALAN (110): yalnız N turda bir işler (sahibine bağlı sayaç: ilk işlediği turdan sonra her N'inci tur; Kongark
   * Boşluk Çekimi "her 2 turda bir"). Sayaç sahibin `traitTurns` alanında `aura-every:<id>` = `r<tur>`.
   */
  everyRounds?: number;
  /**
   * KANCA-122 (122+): duyulan aura: Deafened ya da sessizlikteki (`silenced`, Silence alanı) yaratığa işlemez (121 ve altı alan yok sayılır).
   * Sayı: bu kural sürümünden itibaren (YAKINDA-SIFIR Tur 7: Koro-yı Nisyan `136`; eski kayıtlar aynen).
   */
  duyma?: boolean | number;
  /**
   * KANCA-122 (122+): DC kademesi: sahibi canının her 1/N'ini yitirdikçe DC 1 düşer (`⌊(maxHp − hp) × N / maxHp⌋`; durumdan hesaplanır,
   * kayda girmez). Ör. 4: can %75'in altına inince −1, %50 → −2, %25 → −3.
   */
  dcKademe?: number;
  /**
   * Görev YAKINDA-SIFIR Tur 7 (136+): DC tur kademesi (Nine Voices): N kademe, tur başına bir kademe yükselir; 1. turda
   * DC − ⌊N/2⌋, N. turdan sonra DC + ⌊N/2⌋ (9: −4 … +4). 135 ve altında yok sayılır.
   */
  dcTur?: number;
}

export const AURA = motion.aura;
export const auraCoreOn = (s: BattleState): boolean => ruleVersion(s) >= MOTION_VERSION && !!globalRule(s, 'auraCore');
/** Duyulan aura bu savaşta işliyor mu (`duyma` sayıysa o kural sürümünden itibaren). */
const duymaOn = (s: BattleState, spec: AuraSpec): boolean => !!spec.duyma && kanca122On(s) && (typeof spec.duyma !== 'number' || ruleVersion(s) >= spec.duyma);

/** Cesaret (direnç bağışıklığı) sayacının kimliği: `<önek>:cesaret:<özellik>:<sahip>`. */
export const resistImmunityId = (prefix: string, key: string, ownerId: string) => `${prefix}:cesaret:${key}:${ownerId}`;
export const hasResistImmunity = (c: Combatant, prefix: string, key: string, ownerId: string) => !!c.effects?.some((e) => e.id === resistImmunityId(prefix, key, ownerId));
/** Kurtulmayı başaran hedefe N tur bağışıklık etkisi. */
export function resistImmunityEvent(state: BattleState, target: Combatant, prefix: string, key: string, owner: Combatant, rounds: number): BattleEvent {
  return { type: 'effect_added', targetId: target.id, effect: { id: resistImmunityId(prefix, key, owner.id), name: 'Cesaret', sourceId: owner.id, until: state.round + rounds, icon: '🛡' } };
}

/** Savaştaki etkin auralar (sahibi ayakta, Incapacitated değil). */
function activeAuras(state: BattleState): Array<{ owner: Combatant; spec: AuraSpec }> {
  const out: Array<{ owner: Combatant; spec: AuraSpec }> = [];
  for (const c of Object.values(state.combatants)) {
    if (c.hp <= 0 || !c.pos || isIncapacitated(c.conditions)) continue;
    for (const e of c.effects ?? []) for (const a of [...(e.aura ? [e.aura] : []), ...(e.auras ?? [])]) out.push({ owner: c, spec: a });
  }
  return out;
}
const passes = (spec: AuraSpec, owner: Combatant, v: Combatant) =>
  spec.filter === 'enemies' ? v.side !== owner.side : spec.filter === 'allies' ? v.side === owner.side : spec.filter === 'others' ? v.id !== owner.id
    : spec.filter === 'alliesOther' ? v.side === owner.side && v.id !== owner.id : true;

/** KUCUK-MOTOR 2 (199 verisi `korkan`): yalnız aura sahibinden korkan (Frightened'ı o vermiş). */
const korkuOk = (state: BattleState, spec: AuraSpec, owner: Combatant, v: Combatant) => !spec.korkan || fearSources(state, v).some((x) => x.id === owner.id);
const typeOk = (spec: AuraSpec, v: Combatant) => !spec.requiresType || spec.requiresType.includes((v.creatureType ?? '').toLowerCase());

/** Bu yaratığı (isteğe bağlı başka konumda) kapsayan auralar. */
export function aurasOn(state: BattleState, v: Combatant, at: Offset | null = v.pos): Array<{ owner: Combatant; spec: AuraSpec }> {
  if (!at || !auraCoreOn(state)) return [];
  const probe = at === v.pos ? v : { ...v, pos: at };
  const deaf = kanca122On(state) && (v.conditions.includes('Deafened') || !!v.silenced);
  return activeAuras(state).filter(({ owner, spec }) => passes(spec, owner, v) && (!spec.requires || v.conditions.includes(spec.requires)) && typeOk(spec, v) && korkuOk(state, spec, owner, v) && !(deaf && duymaOn(state, spec))
    && (!spec.requiresItem || !!v.carried?.some((x) => spec.requiresItem!.some((p) => x === p || x.startsWith(p)))) && auraDist(state, owner, probe) <= spec.radius);
}

/** Etki gücü (en güçlüsü seçimi için): hasarda ortalama zar, bonusta miktar, diğerlerinde 1. */
function power(e: AuraEffect): number {
  if (e.kind === 'damage') { const m = /^(\d+)d(\d+)(?:\s*\+\s*(\d+))?$/.exec(e.dice.replace(/\s/g, '')); return m ? Number(m[1]) * (Number(m[2]) + 1) / 2 + Number(m[3] ?? 0) : 0; }
  if (e.kind === 'saveBonus' || e.kind === 'acBonus') return e.amount;
  if (e.kind === 'effect' && e.dice) return power({ kind: 'damage', dice: e.dice, type: e.type ?? '' });
  return 1;
}
const effKey = (e: AuraEffect) => (e.kind === 'damage' ? `damage:${e.type}` : e.kind === 'condition' ? `condition:${e.condition}` : e.kind === 'effect' ? `effect:${e.effect.name}` : e.kind);

/** Her etki türünden en güçlüsü (toplanmaz). */
export function strongest(list: Array<{ owner: Combatant; spec: AuraSpec }>): Array<{ owner: Combatant; spec: AuraSpec }> {
  const best = new Map<string, { owner: Combatant; spec: AuraSpec }>();
  for (const x of list) {
    const k = `${x.spec.trigger}|${effKey(x.spec.effect)}`;
    const cur = best.get(k);
    if (!cur || power(x.spec.effect) > power(cur.spec.effect)) best.set(k, x);
  }
  return [...best.values()];
}

/** Pasif aura alanları (syncAuras): save bonusu, durum bağışıklığı, can yenileyemez, ölüm save dezavantajı. */
export function passiveAuraOf(state: BattleState, v: Combatant): { saveBonus: number; immune: string[]; noHeal: boolean; deathDis: boolean; deathAdv: boolean; resist: string[]; saveDis: boolean; saveDisVs: string[]; healMult: number; ac: number; noTeleport: boolean; hizSifir: boolean; hizYari: boolean; tepkisiz: boolean } {
  const list = strongest(aurasOn(state, v).filter((x) => x.spec.trigger === 'passive'));
  const out = { saveBonus: 0, immune: [] as string[], noHeal: false, deathDis: false, deathAdv: false, resist: [] as string[], saveDis: false, saveDisVs: [] as string[], healMult: 1, ac: 0, noTeleport: false, hizSifir: false, hizYari: false, tepkisiz: false };
  for (const { spec } of list) {
    const e = spec.effect;
    if (e.kind === 'saveBonus') out.saveBonus = Math.max(out.saveBonus, e.amount);
    else if (e.kind === 'conditionImmune') out.immune = [...new Set([...out.immune, ...e.conditions])];
    else if (e.kind === 'noHeal') out.noHeal = !var209(v, 'canTavani');
    else if (e.kind === 'healMult') out.healMult = Math.min(out.healMult, e.mult);
    else if (e.kind === 'resist') out.resist = [...new Set([...out.resist, ...e.types])];
    else if (e.kind === 'saveDis' && e.conditions?.length) out.saveDisVs = [...new Set([...out.saveDisVs, ...e.conditions])];
    else if (e.kind === 'saveDis') out.saveDis = true;
    else if (e.kind === 'acBonus') out.ac = Math.max(out.ac, e.amount);
    else if (e.kind === 'noTeleport') out.noTeleport = true;
    else if (e.kind === 'speedZero') out.hizSifir = true;
    else if (e.kind === 'speedHalf') out.hizYari = true;
    else if (e.kind === 'noReactions') out.tepkisiz = true;
    else if (e.kind === 'deathSaveDis') out.deathDis = true;
    else if (e.kind === 'deathSaveAdv' && (!e.belowHalf || v.hp < v.maxHp / 2)) out.deathAdv = true;
  }
  return out;
}

/** Tetikli auraların olayları (tur başı/sonu ya da giriş): save, hasar/durum, Cesaret; aura başına turda bir kez. */
export function auraTriggerEvents(state: BattleState, victimId: string, trigger: 'turnStart' | 'turnEnd' | 'enter', rng: Rng, at?: Offset | null): BattleEvent[] {
  const v = state.combatants[victimId];
  if (!v || v.hp <= 0 || !auraCoreOn(state)) return [];
  const out: BattleEvent[] = [];
  for (const { owner, spec } of strongest(aurasOn(state, v, at ?? v.pos).filter((x) => x.spec.trigger === trigger))) out.push(...fireAura(state, owner, spec, v, rng));
  return out;
}

/** Sayaçlı auranın (`everyRounds`) bu turda işleyip işlemeyeceği; işleyecekse sayacın olayı (ilk kez bu turda). */
function everyGate(state: BattleState, owner: Combatant, spec: AuraSpec): BattleEvent[] | null {
  if (!spec.everyRounds || spec.everyRounds <= 1) return [];
  const mark = `aura-every:${spec.id}`;
  const raw = owner.traitTurns?.[mark];
  const last = raw ? Number(raw.slice(1)) : undefined;
  if (last === state.round) return [];
  if (last !== undefined && state.round - last < spec.everyRounds) return null;
  return [{ type: 'trait_turn', actorId: owner.id, trait: mark, key: `r${state.round}` }];
}

/** Auranın kurtulma DC'si; KANCA-122 (122+) `dcKademe`: sahibinin yitirdiği can kademesi kadar düşer (en az 1). */
export function auraDc(state: BattleState, owner: Combatant, spec: AuraSpec): number {
  const base0 = spec.save?.dc ?? owner.spellSaveDc ?? 8 + (owner.proficiency ?? 2);
  const t = spec.dcTur;
  const base = t && t > 1 && yakindaOn(state) ? base0 - Math.floor(t / 2) + Math.min(Math.max(1, state.round ?? 1), t) - 1 : base0;
  const n = spec.dcKademe;
  if (!n || n <= 0 || !kanca122On(state) || owner.maxHp <= 0) return base;
  return Math.max(1, base - Math.floor(Math.max(0, owner.maxHp - Math.max(0, owner.hp)) * n / owner.maxHp));
}

/** Bir auranın bir yaratığa işlemesi: turda bir işareti, save, etki (tetikten bağımsız gövde). */
function fireAura(state: BattleState, owner: Combatant, spec: AuraSpec, v: Combatant, rng: Rng): BattleEvent[] {
  const key = turnKey(state);
  const out: BattleEvent[] = [];
  {
    const mark = `aura:${spec.id}:${owner.id}`;
    if (v.traitTurns?.[mark] === key || hasResistImmunity(v, 'aura', spec.id, owner.id)) return [];
    const gate = everyGate(state, owner, spec);
    if (!gate) return [];
    out.push(...gate);
    out.push({ type: 'trait_turn', actorId: v.id, trait: mark, key });
    let failed = true;
    if (spec.save) {
      const dc = auraDc(state, owner, spec);
      const r = resolveSave({ extra: saveDice(v, spec.save.ability), modifier: v.saves[spec.save.ability], dc, mode: saveMode('normal', v, spec.save.ability) }, rollTag(rng, { by: v.id }));
      out.push({ type: 'map_note', text: `${v.name}: ${spec.name} ${spec.save.ability.toUpperCase()} save ${r.total}/${dc} — ${r.success ? 'başardı' : 'başaramadı'}` });
      failed = !r.success;
      const ces = spec.cesaret ?? AURA.cesaretTur;
      if (r.success && ces > 0 && (spec.effect.kind === 'condition' || spec.effect.kind === 'effect')) out.push(resistImmunityEvent(state, v, 'aura', spec.id, owner, ces));
    }
    const e = spec.effect;
    if (e.kind === 'damage' && (failed || e.half)) {
      const ev = damageEffect(v, 'auraCore', spec.name, { dice: e.dice, type: e.type }, rng);
      if (!failed && ev.type === 'map_effect' && ev.damage) {
        const half = Math.floor(ev.damage.applied / 2);
        ev.hpAfter = Math.max(0, v.hp - half);
        ev.damage = { ...ev.damage, applied: half };
      }
      out.push(ev);
    }
    if (e.kind === 'effect' && failed) {
      if (e.dice) out.push(damageEffect(v, 'auraCore', spec.name, { dice: e.dice, type: e.type ?? '' }, rng));
      const id = `aura:${spec.id}:${owner.id}`;
      // Görev KATALOG-GUC-TAM (109): '$owner' değeri aura sahibinin kimliğine çözülür (attackDisVs, attackedAdvBy).
      const fx = Object.fromEntries(Object.entries(e.effect).map(([k, x]) => [k, x === '$owner' ? owner.id : x]));
      out.push({ type: 'effect_added', targetId: v.id, effect: { ...fx, id, name: e.effect.name, sourceId: owner.id, until: state.round + e.rounds } as import('./types').ActiveEffect });
    }
    if (e.kind === 'pull' && failed && owner.pos && v.pos && auraDist(state, owner, v) > 1) out.push(...forcedMove(state, v.id, 'pull', e.ft, owner.id, rng, { origin: owner.pos }));
    if (e.kind === 'cleanse') {
      const gone = e.conditions.filter((x) => v.conditions.includes(x));
      for (const x of gone) out.push({ type: 'map_effect', rule: 'auraCore', targetId: v.id, text: `${spec.name}: ${x} silindi`, removeCondition: x });
      for (const fx of v.effects ?? []) if (fx.grants?.some((g) => e.conditions.includes(g))) out.push({ type: 'effect_ended', targetId: v.id, effectId: fx.id, name: fx.name, reason: 'dispelled' });
      if (e.yanilsama) for (const fx of v.effects ?? []) if (yanilsamaMi(state, v, fx) && !fx.grants?.some((g) => e.conditions.includes(g))) out.push({ type: 'effect_ended', targetId: v.id, effectId: fx.id, name: fx.name, reason: 'dispelled' });
      if (e.dice && (gone.length || v.effects?.some((fx) => fx.grants?.some((g) => e.conditions.includes(g))))) out.push(damageEffect(v, 'auraCore', spec.name, { dice: e.dice, type: e.type ?? 'force' }, rng));
    }
    if (e.kind === 'condition' && failed && !v.conditions.includes(e.condition)) out.push({ type: 'map_effect', rule: 'auraCore', targetId: v.id, text: spec.name, addCondition: e.condition });
    // Kuyruk K54: tur başı Motivasyon (yalnız Moral tam modunda: savaşçıda moralMax) ve geçici can (yarı canın altındakilere).
    if (e.kind === 'moral' && v.moralMax !== undefined) {
      const now = v.moral ?? v.moralMax;
      const to = Math.min(v.moralMax, now + e.amount);
      if (to !== now) out.push({ type: 'moral_changed', targetId: v.id, delta: to - now, moral: to, reason: 'toparlama', byId: owner.id });
    }
    if (e.kind === 'tempHp' && (!e.belowHalf || v.hp < v.maxHp / 2) && e.amount > (v.tempHp ?? 0)) out.push({ type: 'temp_hp', targetId: v.id, amount: e.amount, label: spec.name });
    // KANCA-122 (122+): iyileştiren aura (eksik canı olan, ölmemiş yaratık).
    if (e.kind === 'heal' && kanca122On(state) && v.life !== 'dead' && v.hp < v.maxHp && !v.effects?.some((x) => x.noRegen)) {
      const now = Math.max(0, v.hp);
      const amount = Math.max(0, Math.min(healRoll(state, v, e.dice, rng, owner.id), v.maxHp - now));
      if (amount > 0) out.push({ type: 'healed', actorId: owner.id, targetId: v.id, label: spec.name, amount, targetHpAfter: now + amount });
    }
  }
  return out;
}

/**
 * GECE-KATALOG-KALAN (110): sahibinin tur başı auraları (`ownerTurnStart`): yarıçaptaki uygun yaratıklardan biri rastgele seçilir
 * (sıra kimliğe göre, zar `rollDie`), etki ona işler. Sahibi Incapacitated ya da düşmüşse işlemez.
 */
export function auraOwnerTurnEvents(state: BattleState, ownerId: string, rng: Rng): BattleEvent[] {
  const owner = state.combatants[ownerId];
  if (!owner || owner.hp <= 0 || !owner.pos || isIncapacitated(owner.conditions) || !auraCoreOn(state)) return [];
  const key = turnKey(state);
  const out: BattleEvent[] = [];
  for (const e of owner.effects ?? []) for (const spec of [...(e.aura ? [e.aura] : []), ...(e.auras ?? [])]) {
    if (spec.trigger !== 'ownerTurnStart') continue;
    const pool = Object.values(state.combatants).filter((v) => v.hp > 0 && !!v.pos && !v.summon?.gone && !v.offFloor && passes(spec, owner, v)
      && (!spec.requires || v.conditions.includes(spec.requires)) && typeOk(spec, v) && auraDist(state, owner, v) <= spec.radius
      && !(duymaOn(state, spec) && (v.conditions.includes('Deafened') || !!v.silenced))
      && v.traitTurns?.[`aura:${spec.id}:${owner.id}`] !== key && !hasResistImmunity(v, 'aura', spec.id, owner.id)
      && !(spec.effect.kind === 'condition' && v.conditions.includes(spec.effect.condition)))
      .sort((a, b) => cmpCode(a.id, b.id));
    if (!pool.length) continue;
    const pick = (pool.length === 1 ? pool[0] : pool[rollDie(pool.length, rollTag(rng, { by: owner.id, kind: 'percent' })) - 1]) as Combatant;
    out.push({ type: 'map_note', text: `${owner.name}: ${spec.name} → ${pick.name}` }, ...fireAura(state, owner, spec, pick, rng));
  }
  return out;
}

/** Yürüyüş/itme/ışınlanma adımı: girilen (önceden dışında olunan) auraların giriş tetikleri. */
export function auraEnterEvents(state: BattleState, moverId: string, from: Offset | null, to: Offset | null, rng: Rng): BattleEvent[] {
  const v = state.combatants[moverId];
  if (!v || !to || !auraCoreOn(state)) return [];
  const before = new Set(aurasOn(state, v, from).map((x) => `${x.spec.id}:${x.owner.id}`));
  const fresh = aurasOn(state, v, to).some((x) => x.spec.trigger === 'enter' && !before.has(`${x.spec.id}:${x.owner.id}`));
  return fresh ? auraTriggerEvents(state, moverId, 'enter', rng, to) : [];
}
