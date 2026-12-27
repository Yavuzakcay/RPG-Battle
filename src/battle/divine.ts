/**
 * Kutsal güçler (Görev P-Paladin; SRD 5.2.1, veriden: `data/class-features.json`, `data/spells.json`):
 * - `use_feature`: savaşta kullanılan sınıf özelliği. İyileştirme havuzu (Lay On Hands: bonus eylem, dokunuş,
 *   havuzdan istenen kadar HP; `cureCost` puanla Poisoned kalkar) ya da süren güçlendirme (Sacred Weapon: Attack
 *   eylemiyle, Channel Divinity harcar; yakın dövüş silah saldırılarına CHA, Radiant hasar).
 * - Smite büyüleri (Divine Smite, Searing Smite, Shining Smite): bu tur yakın dövüş silahıyla vurulan hedefe isabetin
 *   ek hasarı; vuruş kritikse zarlar iki kat. Divine Smite Fiend/Undead'e +1d8.
 * - Koruma (konsantrasyon hedefinde `ward`): Shield of Faith +2 AC, Shining Smite (hedefe saldırılar avantajlı),
 *   Protection from Evil and Good (belli türlerin saldırıları dezavantajlı).
 * - Süren güçlendirmeler (`buffs`): Divine Favor (+1d4 radiant), Magic Weapon (+1), Sacred Weapon.
 */
import { catlakta } from './etki218';
import { silahTabani } from '../rules/silahKimlik';
import { vurusaEkle } from './elmasKabuk';
import { sinif97On } from './sinif97Surum';
import { adjacentFt, hexToFt } from '../rules/hexScale';
import { b94On } from './b94Surum';
import { b98On } from './b98Surum';
import { soyFeatureProblem } from './soyEtki';
import { adjacent3D, k73bOn } from './adjacency';
import { moraDengeOn } from './moraDengeSurum';
import { gap as bodyGap } from './body';
import { circleAttackDis } from './possessionCore';
import { healRoll } from './healMax';
import { distance as hexDistance } from '../rules/hex';
import { globalRule } from './ruleControl';
import { leashEvents, leashProblem } from './leash';
import { innateSorceryEvents } from './sorcerer';
import { inspireEvents, inspireProblem } from './bard';
import { executeLandsAid, landsAidProblem } from './druid';
import { spells, buyuAdiyla } from '../data';
import { abilityModifier } from '../rules/abilities';
import { adjustDamage, applyHealing } from '../rules/damage';
import { rollDice, rollTag, type Rng } from '../rules/dice';
import { distance, type Offset } from '../rules/hex';
import { canSee } from './maprules';
import { ruleVersion } from './ruleVersion';
import { zoneSpecOf, zonesAt } from './zones';
import type { ModeSource } from '../rules/modes';
import { fail, finish, isTargetable, type CommandResult } from './common';
import { heightOf } from './cover';
import { effectSpeedZero } from './flight';
import { isIncapacitated, speedZero } from '../rules/conditions';
import { damageEffects } from './damage-effects';
import { timedCondition } from './durations';
import { teleportEvent, teleportHexes, teleportProblem } from './teleport';
import { withArrival } from './motion';
import { clericFeatureProblem, executeClericFeature } from './cleric';
import { apexProblem, executeApex, isApex } from './apex';
import { celestialProblem, executeCelestial } from './celestial';
import { executeKaradul, karadulProblem } from './karadul';
import { executeImza, imzaProblem } from './imza';
import { executePaket, paketProblem } from './paket';
import { needHealMoral } from './imza54';
import { senseSees } from './sight';
import { resourceLeft, type AttackOption, type BattleEvent, type BattleState, type Buff, type Combatant, type UsableFeature } from './types';
import { te99On } from './te99Surum';
import { sakatlikLohMaliyet, sakatlikSifaOk } from './sakatlik';

type UseFeature = { feature: string; targetId?: string; amount?: number; cure?: boolean; injury?: string; to?: Offset; choice?: string; crossSide?: true };

const spellOf = (name: string | undefined) => buyuAdiyla(name);

/** Savaşçının bu özelliği (kimliği `sınıf:özellik`). */
export const usableFeature = (actor: Combatant, key: string): UsableFeature | undefined =>
  (actor.features ?? []).find((f) => f.key === key);

/** Dokunuş: kendisi ya da bitişik (haritasız savaşta aynı yükseklik). */
function touching(state: BattleState, a: Combatant, b: Combatant): boolean {
  if (a.id === b.id) return true;
  // Kuyruk K73b (sürüm 63+): 3B bitişiklik.
  if (state.map) return !!a.pos && !!b.pos && (k73bOn(state) ? adjacent3D(state, a, b) : adjacentFt(distance(a.pos, b.pos), state));
  return heightOf(state, a) === heightOf(state, b);
}

/** Özellik şu an kullanılabilir mi (hedef ve miktar dahil): sorun yoksa null. */
export function featureProblem(state: BattleState, actor: Combatant, cmd: UseFeature): string | null {
  const f = usableFeature(actor, cmd.feature);
  if (!f) return 'Bu özellik yok.';
  // Kuyruk AS1b: alt soy özelliğinin zırh kısıtı (Kanat Süzülüşü: orta/ağır zırhla uçulmaz).
  const armorBlock = f.noArmor ? soyFeatureProblem(actor, f) : null;
  if (armorBlock) return armorBlock;
  // Kuyruk 19 (11–20): alt sınıf özellikleri (kaynak denetimi kendi içinde: Rage/Sorcery Point yedeği).
  if (isApex(f)) return apexProblem(state, actor, f, cmd);
  if (f.effect.kind === 'celestialHeal' || f.effect.kind === 'celestialAwakening') return celestialProblem(state, actor, f, cmd.targetId);
  if (f.effect.kind === 'karadulGaze' || f.effect.kind === 'karadulSpider') return karadulProblem(state, actor, f, cmd.targetId);
  if (f.effect.kind === 'imza') return imzaProblem(state, actor, f, cmd.targetId, cmd.to);
  if (f.effect.kind === 'paket') return paketProblem(state, actor, f, cmd.targetId, cmd.to);
  const left = f.resource ? resourceLeft(actor, f.resource) : Infinity;
  // Görev SORCERER: Innate Sorcery kullanım bitince Sorcery Incarnate ile puanla da açılır (`innateSorceryEvents` denetler).
  if (left <= 0 && f.effect.kind !== 'innate' && f.effect.kind !== 'inspire') return `${f.name}: kullanım kalmadı.`;
  if (f.when === 'attackAction' && actor.economy.action && actor.economy.attacksLeft <= 0) {
    return `${f.name} Attack eylemiyle kullanılır (eylem başka bir şeye harcandı).`;
  }
  const e = f.effect;
  // Görev CLERIC: Divine Spark, Turn Undead, Preserve Life.
  if (e.kind === 'divineSpark' || e.kind === 'turnUndead' || e.kind === 'preserveLife' || e.kind === 'abjure') return clericFeatureProblem(state, actor, f, cmd);
  if (e.kind === 'inspire') return inspireProblem(state, actor, f, cmd.targetId, !!cmd.crossSide);
  if (e.kind === 'divineSense') return globalRule(state, 'featuresK19') ? null : 'Divine Sense bu kural sürümünde etkisiz.';
  if (e.kind === 'landsAid') return landsAidProblem(state, actor, f, cmd.to);
  if (e.kind === 'leash') return leashProblem(state, actor, f, cmd.targetId);
  if (e.kind === 'wildShape') return 'Wild Shape kendi komutuyla (biçim seçimi).';
  if (e.kind === 'innate') {
    const r = innateSorceryEvents(state, actor, f.key, f.name, f.resource, e.rounds);
    return typeof r === 'string' ? r : null;
  }
  // Görev K3: Cloud's Jaunt: hedef altıgen komutta (menüde yalnızca haritalı savaş denetlenir).
  if (e.kind === 'teleport') {
    if (!state.map || !actor.pos) return 'Işınlanma yalnızca haritalı savaşta.';
    if (cmd.to) return teleportProblem(state, actor, cmd.to, e);
    return teleportHexes(state, actor, e).length === 0 ? 'Işınlanılacak boş altıgen yok.' : null;
  }
  if (e.kind === 'healPool') {
    const target = cmd.targetId ? state.combatants[cmd.targetId] : actor;
    if (!target) return 'Hedef bulunamadı.';
    // Görev B98 (sürüm 98+, SRD 5.2.1 s. 53 "touch a creature (which could be yourself)"): herhangi bir yaratık; tür istisnası yok.
    if (target.side !== actor.side && !b98On(state)) return 'Yalnızca kendine ya da bir dostuna.';
    if (target.life === 'dead') return `${target.name} öldü.`;
    if (e.touch && !touching(state, actor, target)) return 'Dokunmak için bitişik olmalısın.';
    const amount = cmd.amount ?? 0;
    // Görev SAKATLIK-S3-A: kalıcı sakatlık kaldırma (havuz maliyeti kademeden; HP vermez; G8: Restoring Touch şartı yok).
    const inj = cmd.injury ? target.sakatliklar?.find((r) => r.id === cmd.injury) : undefined;
    if (cmd.injury && !inj) return `${target.name} üzerinde bu sakatlık yok.`;
    if (inj && !sakatlikSifaOk(inj, 'loh')) return 'Bu sakatlık yalnız tapınakta iyileşir.';
    const cost = amount + (cmd.cure ? e.cureCost : 0) + (inj ? sakatlikLohMaliyet(inj.kademe) : 0);
    if (amount < 0 || !Number.isInteger(amount)) return 'Geçersiz miktar.';
    if (cost <= 0) return 'İyileştirilecek miktar seçmelisin.';
    if (cost > left) return `Havuzda ${left} puan var.`;
    if (inj) return null;
    if (cmd.cure && !curesOf(actor, e.cures).some((c) => target.conditions.includes(c))) return `${target.name} üzerinde kaldırılacak durum yok (${curesOf(actor, e.cures).join(', ')}).`;
    if (!cmd.cure && target.hp >= target.maxHp) return `${target.name} zaten tam sağlıklı.`;
  }
  return null;
}

/** Görev B94: Sacred Weapon'ın silahı: seçilen (elde, yakın dövüş) ya da ilk yakın dövüş silahı; yoksa undefined. */
export function sacredWeaponOf(actor: Combatant, choice?: string): string | undefined {
  const ws = actor.weaponOptions.filter((o) => !o.ranged && !o.spell && o.weaponId && o.weaponId !== 'unarmed-strike' && o.tag !== 'unarmed');
  return (choice && ws.some((o) => o.weaponId === choice) ? choice : ws[0]?.weaponId) ?? undefined;
}

/** Bir özelliğin süren güçlendirmesi (Sacred Weapon): yetenek bonusu en az `min`. */
function featureBuff(actor: Combatant, f: UsableFeature, round: number): Buff | null {
  const e = f.effect;
  if (e.kind !== 'buff') return null;
  const mod = actor.modifiers[e.attackBonusAbility] ?? abilityModifier(10);
  return { source: f.name, by: actor.id, until: round + e.rounds - 1, attackBonus: Math.max(e.min, mod), meleeOnly: true, ...(e.radiant ? { radiant: true } : {}) };
}

/** `use_feature` komutu. Eylem ekonomisi `economy.ts`'te (özelliğin türüne göre). */
export function executeUseFeature(state: BattleState, actor: Combatant, cmd: UseFeature, rng?: Rng): CommandResult {
  const why = featureProblem(state, actor, cmd);
  if (why) return fail(why);
  const f = usableFeature(actor, cmd.feature) as UsableFeature;
  const e = f.effect;
  if (isApex(f)) return executeApex(state, actor, f, cmd, rng);
  if (e.kind === 'celestialHeal' || e.kind === 'celestialAwakening') return executeCelestial(state, actor, f, cmd.targetId, rng);
  if (e.kind === 'karadulGaze' || e.kind === 'karadulSpider') return executeKaradul(state, actor, f, cmd.targetId, rng);
  if (e.kind === 'imza') return executeImza(state, actor, f, cmd.targetId, rng, cmd.to);
  if (e.kind === 'paket') return executePaket(state, actor, f, cmd.targetId, rng, cmd.to, cmd.amount);
  if (e.kind === 'divineSpark' || e.kind === 'turnUndead' || e.kind === 'preserveLife' || e.kind === 'abjure') return executeClericFeature(state, actor, f, cmd, rng);
  if (e.kind === 'innate') return finish(state, innateSorceryEvents(state, actor, f.key, f.name, f.resource, e.rounds) as BattleEvent[]);
  if (e.kind === 'inspire') return finish(state, inspireEvents(state, actor, f, cmd.targetId as string));
  if (e.kind === 'divineSense') {
    return finish(state, [
      ...(f.resource ? [{ type: 'feature_used' as const, actorId: actor.id, feature: f.resource, remaining: resourceLeft(actor, f.resource) - 1 }] : []),
      // Görev B94 (sürüm 94+, SRD 5.2.1 s. 55 "for the next 10 minutes or until you have the Incapacitated condition"): süre
      // diğer etkiler gibi `rounds − 1` (eskiden bir tur fazla) ve Incapacitated olunca biter (`endsIfSourceDown`).
      { type: 'effect_added', targetId: actor.id, effect: { id: 'divine-sense', name: f.name, sourceId: actor.id, until: state.round + e.rounds - (b94On(state) ? 1 : 0),
        senseTypes: { types: e.types, ft: e.rangeFt }, icon: '✨', ...(b94On(state) ? { endsIfSourceDown: true } : {}) } },
    ]);
  }
  if (e.kind === 'landsAid') return rng ? executeLandsAid(state, actor, f, cmd.to, rng) : fail('Zar gerekli.');
  if (e.kind === 'leash') return rng ? finish(state, leashEvents(state, actor, f, cmd.targetId as string, rng)) : fail('Zar gerekli.');
  const events: BattleEvent[] = [];
  if (e.kind === 'healPool') {
    const target = (cmd.targetId ? state.combatants[cmd.targetId] : actor) as Combatant;
    const amount = cmd.amount ?? 0;
    const inj = cmd.injury ? target.sakatliklar?.find((r) => r.id === cmd.injury) : undefined;
    const injCost = inj ? sakatlikLohMaliyet(inj.kademe) : 0;
    const cost = amount + (cmd.cure ? e.cureCost : 0) + injCost;
    events.push({ type: 'feature_used', actorId: actor.id, feature: f.resource as string, remaining: resourceLeft(actor, f.resource as string) - cost });
    // Görev SAKATLIK-S3-A: sakatlık kaldırma (doğrulama `featureProblem`'da).
    if (inj) events.push({ type: 'injury_healed', targetId: target.id, id: inj.id, label: f.name });
    if (cmd.cure) {
      // Kuyruk 19: Restoring Touch (Paladin 14): ek durumlar; her biri 5 puan (havuz yettikçe sırayla).
      const cures = curesOf(actor, e.cures).filter((x) => target.conditions.includes(x));
      const budget = resourceLeft(actor, f.resource as string) - amount - injCost;
      const take = cures.slice(0, Math.max(1, Math.floor(budget / e.cureCost)));
      events[0] = { type: 'feature_used', actorId: actor.id, feature: f.resource as string, remaining: resourceLeft(actor, f.resource as string) - amount - injCost - e.cureCost * take.length };
      for (const c of take) events.push({ type: 'condition_changed', targetId: target.id, condition: c, present: false, reason: f.name });
    }
    if (amount > 0) {
      const hpAfter = applyHealing(target.hp, target.maxHp, amount);
      events.push({ type: 'healed', actorId: actor.id, targetId: target.id, label: f.name, amount: hpAfter - target.hp, targetHpAfter: hpAfter });
      // Kuyruk K54: Muhtaç Sezgisi: Çökmüş dost Elle Şifa'yla 1 Motivasyon kazanır.
      events.push(...needHealMoral(state, actor, target));
    }
    return finish(state, events);
  }
  if (e.kind === 'teleport') {
    if (!cmd.to) return fail('Işınlanılacak altıgeni seç.');
    if (f.resource) events.push({ type: 'feature_used', actorId: actor.id, feature: f.resource, remaining: resourceLeft(actor, f.resource) - 1 });
    events.push(...withArrival(state, events, [teleportEvent(actor, cmd.to, f.name)], rng));
    return finish(state, events);
  }
  // Görev F: kendine geçici HP (Tireless) ya da sonraki turunun sonuna dek durum (Nature's Veil: Invisible).
  if (e.kind === 'selfHeal') {
    if (!rng) return fail('Zar gerekli.');
    if (!globalRule(state, 'wholenessOfBody')) return fail('Wholeness of Body kapalı (Game Master kuralı).');
    if (actor.hp >= actor.maxHp) return fail('Zaten tam sağlıklı.');
    if (f.resource) events.push({ type: 'feature_used', actorId: actor.id, feature: f.resource, remaining: resourceLeft(actor, f.resource) - 1 });
    const die = e.dice === 'martial' ? actor.metabolism?.die ?? '1d6' : e.dice;
    const amount = Math.max(1, healRoll(state, actor, die, rng, actor.id) + Math.max(e.min, actor.modifiers[e.ability]));
    const hpAfter = Math.min(actor.maxHp, actor.hp + amount);
    events.push({ type: 'healed', actorId: actor.id, targetId: actor.id, label: f.name, amount: hpAfter - actor.hp, targetHpAfter: hpAfter });
    return finish(state, events);
  }
  if (e.kind === 'tempHp' || e.kind === 'condition') {
    if (f.resource) events.push({ type: 'feature_used', actorId: actor.id, feature: f.resource, remaining: resourceLeft(actor, f.resource) - 1 });
    if (e.kind === 'tempHp') {
      if (!rng) return fail('Zar gerekli.');
      const amount = Math.max(1, rollDice(e.dice, rollTag(rng, { by: actor.id, kind: 'heal' })).total + Math.max(e.min, actor.modifiers[e.ability]));
      events.push({ type: 'temp_hp', targetId: actor.id, amount, label: f.name });
    } else {
      events.push(timedCondition(state, actor.id, { condition: e.condition, owner: 'target', end: 'turnEnd' }, actor.id, f.name));
    }
    return finish(state, events);
  }
  const buff0 = featureBuff(actor, f, state.round) as Buff;
  // Görev B94 (sürüm 94+, SRD 5.2.1 s. 56 "imbue one Melee weapon that you are holding … ends if you aren't carrying the
  // weapon"): güçlendirme tek silaha (komutun `choice`'u ya da ilk yakın dövüş silahı); silah bırakılınca biter.
  const one = b94On(state) && buff0.meleeOnly ? sacredWeaponOf(actor, cmd.choice) : undefined;
  const lit = buff0.radiant && globalRule(state, 'featuresK19');
  const buff: Buff = one ? { ...buff0, enchantBy: one, endsOnDrop: lit ? { lightId: 'sacred-weapon-light' } : {} } : buff0;
  if (f.resource) events.push({ type: 'feature_used', actorId: actor.id, feature: f.resource, remaining: resourceLeft(actor, f.resource) - 1 });
  events.push({ type: 'buff_added', targetId: actor.id, buff });
  // Kuyruk 19 (featuresK19): Sacred Weapon'ın silahı 20 ft parlak + 20 ft loş ışık yayar (karanlık haritada `litHexes`; 8 altıgen).
  // Görev B94 (94+, K67a loş ışık modeli): 4 altıgen parlak + 4 altıgen loş.
  if (lit) {
    events.push({ type: 'effect_added', targetId: actor.id, effect: { id: 'sacred-weapon-light', name: `${f.name} (ışık)`, sourceId: actor.id, until: buff.until,
      ...(b94On(state) ? { light: 4, lightDim: 4 } : { light: 8 }) } });
  }
  return finish(state, events);
}

// ------------------------------------------------------------------ süren etkiler

/** Geçerli güçlendirmeler (süresi dolmamış). */
export const activeBuffs = (state: BattleState, c: Combatant): Buff[] => (c.buffs ?? []).filter((b) => b.until >= state.round);

/** Silah saldırısına güçlendirmeler: saldırı/hasar bonusu ve Radiant seçeneği (saldırı seçeneği güncellenir). */
export function withBuffs(state: BattleState, actor: Combatant, option0: AttackOption): AttackOption {
  if (option0.spell) return option0;
  const option = withWeaponOverride(actor, option0);
  // Kuyruk S1 (Magic Weapon `enchantBy`): yalnızca büyülenen silah.
  const buffs = activeBuffs(state, actor).filter((b) => (!b.meleeOnly || !option.ranged) && (!b.enchantBy || option.weaponId === b.enchantBy));
  if (buffs.length === 0) return option;
  const attack = buffs.reduce((n, b) => n + (b.attackBonus ?? 0), 0);
  const damage = buffs.reduce((n, b) => n + (b.damageBonus ?? 0), 0);
  let dmg = option.damage;
  if (damage !== 0) {
    const plain = option.damage.replace(/\s/g, '');
    if (/^-?\d+$/.test(plain)) dmg = String(Number(plain) + damage);
    const m = /^(\d+d\d+)([+-]\d+)?$/.exec(plain);
    if (m) { const bonus = Number(m[2] ?? 0) + damage; dmg = `${m[1]}${bonus === 0 ? '' : bonus > 0 ? `+${bonus}` : bonus}`; }
  }
  const radiant = buffs.some((b) => b.radiant);
  return { ...option, attackBonus: Math.min(option.isabetTavan ?? Infinity, option.attackBonus + attack), damage: dmg, ...(radiant ? { radiantOption: true } : {}) };
}

/**
 * Görev B1: Shillelagh: Club ya da Quarterstaff yakın dövüş saldırısında saldırı zarı büyü saldırısıyla, hasar zarı
 * etkinin zarı + büyü yeteneği değiştiricisiyle; hasar Force olabilir.
 */
function withWeaponOverride(actor: Combatant, option: AttackOption): AttackOption {
  const e = (actor.effects ?? []).find((x) => x.weaponOverride && !option.ranged && option.weaponId && x.weaponOverride.weapons.includes(silahTabani(option.weaponId)));
  const w = e?.weaponOverride;
  if (!w) return option;
  const dmg = `${w.die}${w.mod === 0 ? '' : w.mod > 0 ? `+${w.mod}` : w.mod}`;
  return { ...option, attackBonus: w.attack, damage: dmg, weaponDamage: w.die, abilityMod: w.mod, ...(w.force ? { altDamageType: 'force' } : {}), ...(w.type ? { damageType: w.type } : {}) };
}

/** Radiant (Sacred Weapon) ya da Force (Shillelagh) seçeneği: hedef silahın türüne dirençli ya da bağışıksa ve seçeneğe değilse o tür. */
export function bestDamageType(option: AttackOption, target: Combatant, extraTypes = false): string | undefined {
  const alt = option.altDamageType ?? (option.radiantOption ? 'radiant' : undefined);
  // Kuyruk 19: Pact of the Blade: Necrotic, Psychic ya da Radiant (`altDamageTypes`; anahtar `pactBladeTypes`).
  const alts = [...(alt ? [alt] : []), ...(extraTypes ? option.altDamageTypes ?? [] : [])];
  if (!alts.length || !option.damageType) return option.damageType;
  const profile = { resistances: target.resistances, immunities: target.immunities, vulnerabilities: target.vulnerabilities };
  return alts.reduce((best, t) => (adjustDamage(10, t, profile).amount > adjustDamage(10, best, profile).amount ? t : best), option.damageType);
}

/** Güçlendirmelerin isabetteki ek zarları (Divine Favor), silah saldırısında. */
export function buffExtraDice(state: BattleState, actor: Combatant, weaponType = '', target?: Combatant): Array<{ label: string; expr: string; type: string; anyAttack?: boolean }> {
  const profile = target ? { resistances: target.resistances, immunities: target.immunities, vulnerabilities: target.vulnerabilities } : null;
  return [
    ...activeBuffs(state, actor).filter((b) => b.extraDamage)
      // Kuyruk 19: yalnızca yayılımdaki hedefe (Conjure Minor Elementals 15 ft).
      .filter((b) => !b.withinFt || (target?.pos && actor.pos && hexToFt(hexDistance(actor.pos, target.pos), state) <= b.withinFt))
      .map((b) => ({ label: b.source, expr: b.extraDamage as string,
        // Kuyruk 19: seçilebilen tür (Acid/Cold/Fire/Lightning): hedefe en çok işleyen.
        type: b.extraTypes?.length && profile ? b.extraTypes.reduce((best, t) => (adjustDamage(10, t, profile).amount > adjustDamage(10, best, profile).amount ? t : best), b.extraTypes[0] as string) : b.damageType ?? '',
        ...(b.anyAttack ? { anyAttack: true } : {}) })),
    // Görev B1: süren etkinin silah isabeti ek zarı (Enlarge +1d4; silahın türünde).
    ...(actor.effects ?? []).filter((e) => e.hitDie).map((e) => ({ label: e.name, expr: e.hitDie as string, type: e.hitType ?? weaponType })),
  ];
}

/** Hedefi koruyan konsantrasyon etkileri (Shield of Faith, Shining Smite, Protection from Evil and Good). */
export function wardsOn(state: BattleState, target: Combatant): Array<{ spell: string; ward: NonNullable<ReturnType<typeof spellOf>>['mechanics']['ward'] }> {
  const out: Array<{ spell: string; ward: NonNullable<ReturnType<typeof spellOf>>['mechanics']['ward'] }> = [];
  for (const c of Object.values(state.combatants)) {
    const conc = c.concentration;
    if (!conc || conc.targetId !== target.id) continue;
    const ward = spellOf(conc.spell)?.mechanics.ward;
    if (ward) out.push({ spell: conc.spell, ward });
  }
  return out;
}

/** Kuyruk 19: Lay On Hands'in kaldırabildiği durumlar (Restoring Touch ile Blinded, Charmed, Deafened, Frightened, Paralyzed, Stunned). */
const curesOf = (actor: Combatant, base: string[]): string[] =>
  actor.traits?.includes('restoring-touch') ? [...new Set([...base, 'Blinded', 'Charmed', 'Deafened', 'Frightened', 'Paralyzed', 'Stunned'])] : base;

/** Hedefin AC'si (koruma etkileri dahil). */
export function effectiveAc(state: BattleState, target: Combatant, attacker?: Combatant): number {
  // Shield (Görev R1): sonraki turunun başına dek işaret.
  const shield = Math.max(0, ...(target.marks ?? []).filter((m) => m.kind === 'shield').map((m) => m.ac ?? 0));
  // Görev S1: süren etkilerden AC tabanı (Barkskin, Mage Armor) ve eklenti (Haste, Slow).
  // Görev B95-B (97+, SRD 5.2.1 s. 30 Sundering Blow "another creature"): tek kullanımlık eklenti, kaynağının kendi saldırısına işlemez.
  const own97 = !!attacker && sinif97On(state);
  const fx = (target.effects ?? []).filter((e) => !(own97 && e.consumeOnAttacked && e.sourceId === attacker!.id));
  // Görev TE99 (99+, SRD 5.2.1 s. 145, s. 177): Mage Armor tabanı (`acBase`) zırhsız taban hesabıyla karşılaştırılır,
  // kalkan/eşya/feat (`acExtra`) üstüne eklenir; Barkskin gibi `acMin` toplam AC'nin tabanı. 98 ve altı: hepsi `acMin`.
  const t99 = te99On(state);
  const extra = t99 && !target.shape ? target.acExtra ?? 0 : 0;
  const withBase = t99 ? Math.max(target.ac - extra, ...fx.map((e) => e.acBase ?? 0)) + extra : target.ac;
  const base = Math.max(withBase, ...fx.map((e) => (t99 && e.acBase !== undefined ? 0 : e.acMin ?? 0)));
  // Görev GEM-TAM Faz 1 (132+, `syncAuras`): pasif auradan AC eki (Alfa Attribute 20).
  return base + shield + fx.reduce((n, e) => n + (e.ac ?? 0), 0) + wardsOn(state, target).reduce((n, w) => n + (w.ward?.ac ?? 0), 0) + (target.auraAc ?? 0);
}

/** KATALOG-GUC (218 verisi): Dodge'un şartı: hızı 0 olan, Blinded ya da Incapacitated yaratık savuşturamaz. */
const savunamaz = (t: Combatant): boolean => t.conditions.includes('Blinded') || isIncapacitated(t.conditions) || speedZero(t.conditions) || effectSpeedZero(t);
/** Hedefe yapılan saldırıya koruma etkilerinden gelen avantaj/dezavantaj. */
export function wardSources(state: BattleState, attacker: Combatant, target: Combatant, opts: { melee?: boolean; str?: boolean; /** Görev TE99: saldırı STR/DEX'li değil (Pact of the Blade CHA, büyü saldırısı). */ notStrDex?: boolean } = {}): ModeSource[] {
  const out: ModeSource[] = [];
  // Görev B1: süren etkiler. Hedefe saldırı dezavantajlı (Blur); saldıranın saldırısı dezavantajlı (Heat Metal,
  // Ray of Enfeeblement: başarısız save'de yalnızca STR tabanlı = yakın dövüş, başarılı save'de bir sonraki saldırı).
  // Kuyruk A4: Blur'u Blindsight/Truesight menzilindeki saldıran yok sayar.
  for (const e of target.effects ?? []) if (e.attackedDis && !(e.e218?.savusma && savunamaz(target)) && !(e.sensesPierce && senseSees(state, attacker, target))) out.push({ effect: 'disadvantage', reason: e.name });
  // Mekanik matris B13 (sürüm 83+, `syncAuras`): Holy Aura yayılımındaki dosta "other creatures have Disadvantage on attack rolls against them".
  if (target.allyAura?.attackedDis) out.push({ effect: 'disadvantage', reason: target.allyAura.name });
  // Görev MORA-CUBBE-VE-DENGE 3b (118+): uzaktan gelen saldırıya dezavantaj (Kör Nokta Cübbesi "Algıdan Silinme").
  if (moraDengeOn(state)) {
    for (const e of target.effects ?? []) {
      if (!e.attackedDisFromFt || (e.e218?.catlakKapatir && catlakta(target))) continue;
      const ft = attacker.conditions.includes('Frightened') && e.attackedDisFromFtFrightened ? e.attackedDisFromFtFrightened : e.attackedDisFromFt;
      if (attacker.pos && target.pos && hexToFt(bodyGap(state, attacker, target), state) >= ft) out.push({ effect: 'disadvantage', reason: e.name });
    }
  }
  // Görev B4: işaretli hedefe saldırı avantajlı (Faerie Fire).
  // Kuyruk A7 (Faerie Fire, `attackedAdvSee`): yalnızca hedefi gören saldırana (Blinded değil, karanlıkta görüyor).
  const sees = () => !attacker.conditions.includes('Blinded') && canSee(state, attacker, target);
  for (const e of target.effects ?? []) if ((e.attackedAdv && (!e.attackedAdvSee || sees())) || (e.attackedAdvBy && e.attackedAdvBy === attacker.id)) out.push({ effect: 'advantage', reason: e.name });
  // Kuyruk 19: Grappler feat'i (Attack Advantage): yakaladığı yaratığa saldırı avantajlı.
  if (attacker.traits?.includes('grappler') && target.grapple?.by === attacker.id && globalRule(state, 'featuresK19')) out.push({ effect: 'advantage', reason: 'Grappler' });
  // Kuyruk A6 (sürüm 35, `str`): yalnızca STR tabanlı saldırı (Ray of Enfeeblement: Finesse'te DEX seçilmişse ve büyüde değil).
  // Görev TE99 (99+, SRD 5.2.1 s. 92 "any D20 Test that involves Strength or Dexterity"): eğitimsiz zırh yalnız STR/DEX'li saldırıda.
  const t99s = te99On(state) && !!opts.notStrDex;
  // Görev SAKATLIK-S1 (`ranged`): yalnız menzilli saldırı (bulanık görüş; bu alan yalnız 111+ sakatlık etkisinde).
  for (const e of attacker.effects ?? []) if (e.attackDis && !(t99s && e.attackDis.strDex) && (e.attackDis.ranged ? opts.melee === false : e.attackDis.str ? (opts.str ?? opts.melee) : (!e.attackDis.melee || opts.melee))) out.push({ effect: 'disadvantage', reason: e.name });
  // Kuyruk A7 (sürüm 36): güneş ışığına duyarlı yaratık güneş ışığı alanında (Daylight) saldırıda dezavantajlı.
  if (attacker.traits?.includes('sunlight-sensitive') && ruleVersion(state) >= 36 && zonesAt(state, attacker.pos).some((z) => (z.spec ?? zoneSpecOf(z))?.sunlight)) out.push({ effect: 'disadvantage', reason: 'Sunlight Sensitivity' });
  // Kuyruk K64b: Magic Circle: seçilen türün silindirdeki hedefe (ters yönde dışarıdakine) saldırısı dezavantajlı.
  { const z = circleAttackDis(state, attacker, target); if (z) out.push({ effect: 'disadvantage', reason: z.name }); }
  // Görev CLERIC: Bestow Curse: lanetleyene saldırılar dezavantajlı.
  for (const e of attacker.effects ?? []) if (e.attackDisVs === target.id) out.push({ effect: 'disadvantage', reason: e.name });
  // Görev P7: meydan okuma: meydan okuyan dışındakine saldırı dezavantajlı.
  for (const e of attacker.effects ?? []) if (e.tauntBy && e.tauntBy !== target.id && state.combatants[e.tauntBy]?.hp) out.push({ effect: 'disadvantage', reason: e.name });
  // Kuyruk K54c: Hükümdar Sözü (sana ve 5 ft içindeki dostlarına), Yıldız Falı / Ölümsüz Taht (ilk saldırı zarı).
  for (const e of attacker.effects ?? []) {
    const n = e.attackDisNear;
    if (n) {
      const lord = state.combatants[n.id];
      if (target.id === n.id || (lord && lord.side === target.side && lord.pos && target.pos && hexToFt(hexDistance(lord.pos, target.pos), state) <= n.ft)) out.push({ effect: 'disadvantage', reason: e.name });
    }
    if (e.firstRoll?.on.includes('attack')) out.push({ effect: e.firstRoll.mode, reason: e.name });
  }
  for (const { spell, ward } of wardsOn(state, target)) {
    if (ward?.advantageAgainst) out.push({ effect: 'advantage', reason: spell });
    if (attacker.creatureType && ward?.disadvantageFromTypes?.includes(attacker.creatureType)) out.push({ effect: 'disadvantage', reason: spell });
  }
  return out;
}

// ------------------------------------------------------------------ smite

/** Smite büyüsü bu hedefe yapılabilir mi: sorun yoksa null. */
export function smiteProblem(actor: Combatant, targetId: string | undefined): string | null {
  const hit = actor.economy.meleeHit;
  if (!hit) return 'Önce bu tur yakın dövüş silahıyla vurmalısın.';
  if (targetId && hit.targetId !== targetId) return 'Smite yalnızca bu tur yakın dövüş silahıyla vurduğun hedefe.';
  return null;
}

/** Smite hasarı: büyünün zarı + yukarı slot + tür ek zarı; kritik vuruşta zar sayısı iki kat. */
export function smiteEvents(
  state: BattleState, actor: Combatant, target: Combatant, spellName: string, slotLevel: number, rng: Rng,
): BattleEvent[] {
  const spell = spellOf(spellName);
  const m = spell?.mechanics;
  if (!spell || !m?.damage) return [];
  const crit = actor.economy.meleeHit?.critical === true;
  const dice: string[] = [m.damage];
  const up = slotLevel - spell.level;
  if (up > 0 && m.upcast?.dice && m.upcast.applied) for (let i = 0; i < up; i++) dice.push(m.upcast.dice);
  if (m.vsTypes && target.creatureType && m.vsTypes.types.includes(target.creatureType)) dice.push(m.vsTypes.dice);
  const rolls: number[] = [];
  let total = 0;
  for (const d of dice) {
    const r = rollDice(d, rollTag(rng, { kind: 'damage', by: actor.id }), crit);
    rolls.push(...r.rolls);
    total += r.total;
  }
  const adj = adjustDamage(total, m.damageType, { resistances: target.resistances, immunities: target.immunities, vulnerabilities: target.vulnerabilities });
  // Görev MAHSER-YOL-A PR2b: Smite, vurduğu isabetle tek hasar örneği (Elmas Kabuk): toplam eşiği geçerse kesilen silah hasarı da işler.
  const kb = vurusaEkle(actor, target, total, adj.amount, m.damageType, true);
  const fx = damageEffects(target, adj.amount + kb.geri, m.damageType ?? '', crit, rng, undefined, kb.vurus);
  return [{
    type: 'attack_resolved', actorId: actor.id, targetId: target.id, label: `${spell.name}${crit ? ' (kritik)' : ''}`,
    mode: 'normal', reasons: [], d20: [], natural: 0, total: 0, targetAc: target.ac, hit: true, critical: false, fumble: false,
    damageRolls: rolls, rawDamage: total, appliedDamage: adj.amount + kb.geri, damageType: m.damageType ?? '', damageNote: adj.note,
    targetHpAfter: fx.hpAfter, effects: fx.effects,
    ...(kb.geri > 0 ? { extra: [{ label: 'Elmas Kabuk', rolls: [], raw: kb.ham, applied: kb.geri, type: actor.weaponOptions.find((o) => !o.ranged)?.damageType ?? '', note: null }] } : {}),
  }];
}

/** Hedef alınabilir mi (smite ve koruma büyüleri için). */
export const canTarget = (c: Combatant | undefined): c is Combatant => !!c && isTargetable(c);
