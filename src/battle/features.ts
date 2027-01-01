/**
 * Sınıf özellikleri ve süren büyü etkileri (SRD 5.2.1):
 * - Silah saldırısı ve isabetteki ek hasar: Sneak Attack (haydut), Hunter's Mark (korucu).
 * - Fighter: Action Surge ve Second Wind.
 * - Konsantrasyonla süren etkiler: Spiritual Weapon'ın sonraki turlardaki saldırısı, Hunter's
 *   Mark'ın taşınması, Spirit Guardians yayılımı (girişte, tur sonunda, büyücü yürüyünce).
 * - Fırsat saldırısı: erişimden çıkan yaratığa tepkiyle tek yakın dövüş saldırısı.
 *
 * Haritasız savaşta konum yok: "yanında" ve "yayılımın içinde" aynı yükseklik bandı sayılır
 * (bkz. DECISIONS.md).
 */
import { menzilliIz } from './yakinKarsilikSurum';
import { direncsiz209, konsDc209 } from './etki209';
import { ZAYIF, hedefDcEk, zayifNoktaOf } from './etki211';
import { kaplamaOf, kaplamaSonrasi } from './kaplama209';
import { silahTabani } from '../rules/silahKimlik';
import { imzaSilahOfKey } from './imzaSilah';
import { vurusParcalari } from './elmasKabuk';
import { dominantType } from './sakatlik';
import { adjacentFt, ftToHex, hexToFt, type HexScaleSrc } from '../rules/hexScale';
import { resourceLevel } from './classLevel';
import { karar104On } from './karar104Surum';
import { b98On } from './b98Surum';
import { sinif97On } from './sinif97Surum';
import { weapons as WEAPON_LIST } from '../data';
import { binekOn } from './binekSurum';
import { submerged } from './underwaterCore';
import { hasSwimSpeed } from './deepWater';
import { k73cOn } from './k73cSurum';
import { korumaliVurus } from './korumaVurus';
import { registerVerticalOpportunity } from './verticalHook';
import { anyAloft, bandGap, bandOf, cellsOn } from './cells';
import { absBand, k9On } from './vertical';
import { BEACON_K70_VERSION, beaconMax, healRoll } from './healMax';
import { afterOpportunityEvents } from './turnHooks';
import { sakinCuggul } from './cuggulCore';
import { mechanicsAt } from './spellVersion';
import { auraCoreOn, auraEnterEvents } from './auraCore';
import { isAirborne } from './flight';
import { swimsByTrait } from './flight';
import { BURC_VURUS, burcIsabet, burcVurusu, buyuIsareti, isaretSahibi, UYANIS_VURUS } from './burc';
import { knowsWhere } from './sight';
import { featuresOn, shiftGrant } from './shift';
import { gap } from './body';
import { adjacent3D, gap64, k73bOn, separated } from './adjacency';
import { matrisOn } from './matrisSurum';
import { sightConditions } from './sight';
import { attackDice, saveDice } from './effectDice';
import { saveMode } from './durations';
import { getEnvironment, type Spell, buyuAdiyla } from '../data';
import { resolveAttack, resolveSave } from '../rules/attack';
import { nefsEtkisi } from './nefsSurum';
import { attackSources, isAutoCritical, isIncapacitated } from '../rules/conditions';
import { adjustDamage, applyHealing, halfDamage } from '../rules/damage';
import { zihinHitBegin, zihinHitEnd } from './zihinCore';
import { parseDice, rollDice, rollTag, type RollMode, type Rng } from '../rules/dice';
import { globalRule } from './ruleControl';
import { attackEffectEvents, riderConditionEvents } from './grapple';
import { riderExtras, riderOf, riderReplace } from './riders';
import { attachBlock, attachEvents, attachSources } from './attach';
import { bicim227On } from './bicim227Surum';
import { distance, neighbors, type Offset } from '../rules/hex';
import { combineModes, environmentSources, invertMode, underwaterSources } from '../rules/modes';
import { atisOncesi218, attackMods136, hedefKritik, sonrakiAvantaj } from './paket/p136hook';
import { delmeGecerli, firsatsizGecis } from './esya201';
import { pierced } from './zones';
import { metinDuzelt2On } from './metinDuzelt2Surum';
import { fail, finish, isTargetable, upcastDiceCount, withinFiveFt, type CommandResult, type Failure, damageProfile } from './common';
import { attackHeights, heightOf } from './cover';
import { damageEffects } from './damage-effects';
import { tepkisiBitti } from './metinSonSurum';
import { grappleHands, knockOutFx } from './karar101';
import { turnKey } from './economy';
import { pickHitType, reactedTarget } from './bossEsya113';
import { celestialStrikeOf } from './celestial';
import { gazeBreakEvents, karadulHit, karadulOn, kissReady, snareReady } from './karadul';
import { imzaHit } from './imza';
import { buyuIsabetEvents, dealtOf, hitHookResults } from './hitHooks';
import { silahIzi } from './silahIzi220';
import { nonmagicalProfile } from './magicStrike';
import { acElGuncel, surenYutuldu } from './glarginCore';
import { acElMi, acElSecenek } from './imzaGlargin';
import { kandirmaBiter, suretEk } from './imzaSuret';
import { guardExtras, guardedType, magicalOption, spellImmuneTo, strikeGuard, withGuard } from './bossSavunma';
import { edictEvents, sealAutoHit, sealBonus } from './imzaK54c';
import { brutalAfterEvents, brutalExtra, brutalOptions, brutalReady, type BrutalBlow } from './brutal';
import { askChoice } from '../rules/choice';
import { yaylimReady } from './paket/p122';
import { canSee, isUnderwater } from './maprules';
import { distance as hexDistance } from '../rules/hex';
import { markSources, masteryEvents } from './mastery';
import { giantHit } from './giant';
import { hurlEvents } from './apex';
import { itemAttackPlus, itemHitsFor } from './itemEffects';
import { kozmikOn } from './kozmikSurum';

/** Kuyruk 19 (Corrosive Form): oozea vuran büyüsüz silahın birikimli cezası (−5'te silah yok olur, burada −5'te kalır). */
function corrodeEvent(a: Combatant, o: AttackOption): BattleEvent {
  const key = o.weaponId ?? o.label;
  const cur = a.effects?.find((e) => e.id === `corrode:${a.id}`)?.corroded ?? {};
  return { type: 'effect_added', targetId: a.id, effect: { id: `corrode:${a.id}`, name: 'Corrosive Form', sourceId: a.id, until: 1e9, corroded: { ...cur, [key]: (cur[key] ?? 0) + 1 } } };
}
const corrodedOf = (a: Combatant, o: AttackOption): number => Math.min(5, a.effects?.find((e) => e.id === `corrode:${a.id}`)?.corroded?.[o.weaponId ?? o.label] ?? 0);
import { divineStrikeHit } from './cleric';
import { canFrenzy, withRageDamage } from './rage';
import { bestDamageType, buffExtraDice, effectiveAc, wardSources, withBuffs } from './divine';
import { afterAttackMarks, hasTrait, saveDamage, colossusDice, cunningCost, cunningEvents, cunningOptions, cunningProblem, elusiveFilter, markDie, superiorPreyEvents, traitSources, usedThisTurn } from './classTraits';
import { monsterAttackEvents } from './monsters';
import { checkReach, monsterAttackReach, optionReach, spellReach } from './range';
import { ruleVersion } from './ruleVersion';
import { afterAttackReactions, askOpportunity, canReact, hitReactions, OPPORTUNITY, reactionUsed, targetedReactions } from './reactions';
import { cekApi, hedefEkZarlari, registerStrikes, zarDezavantaji } from './reactionHooks';
import { applyEvents } from './reduce';
import { karadulAna } from './karadulBicim';
import { damagePenalty } from './effects';
import { resourceLeft, type AttackOption, type BattleEvent, type BattleState, type Combatant, type CunningOption, type ExtraDamage } from './types';
import { hiddenTo } from './k74Surum';
import { attackCtx96 } from './genel96';
import { te99On } from './te99Surum';
import { bumerangProblem, bumerangThrowEvents } from './bumerang';
import { saldiriSuzuldu, SUZULDU } from './yzSuzgec';
import { cevre166, uzak166 } from './mesafe166';
import { govde169On } from './govde169';
import { inWater } from './underwaterCore';
import { fizikselTur, ikiFormEk, ikiFormOrt, kilitNedeni, pasifForm, saldiriOncesi214, zincirSecimi } from './ikiForm214';

const profileOf = (c: Combatant) => damageProfile(c);

/** F1: Savage Attacker bu saldırıda kullanılabilir mi (silah saldırısı, işaret var, bu tur kullanılmadı). */
// Görev TE99 (99+, SRD 5.2.1 s. 87 "when you hit a target with a weapon"; Unarmed Strike silah değil, s. 183): Unarmed Strike'ta yok.
const savageReady = (state: BattleState, actor: Combatant, option: AttackOption): boolean =>
  !option.spell && (!option.beast || karadulAna(actor)) && !(te99On(state) && option.weaponId === 'unarmed-strike') && hasTrait(actor, 'savage-attacker') && !usedThisTurn(state, actor, 'savage-attacker');

/** Zar ifadesinin ortalaması ("2d6+3" → 10). */
function avg(dice: string | undefined): number {
  if (/^-?\d+$/.test((dice ?? '').replace(/\s/g, ''))) return Number((dice ?? '').replace(/\s/g, '')); // sabit hasar (Görev F)
  const m = /^(\d+)d(\d+)([+-]\d+)?$/.exec((dice ?? '').replace(/\s/g, ''));
  return m ? Number(m[1]) * (Number(m[2]) + 1) / 2 + Number(m[3] ?? 0) : 0;
}

export const spellOf = (name: string | undefined): Spell | undefined => buyuAdiyla(name);

/** Yaratığın en iyi yakın dövüş saldırısı (fırsat saldırısı için) ve erişimi (ft). */
export function meleeOf(c: Combatant): { option?: AttackOption; attackIndex?: number; reachFt: number } | null {
  // Görev P6: ek paket erişim eki (fırsat saldırısı da).
  const plus = (c.effects ?? []).reduce((n, e) => n + (e.reachPlus ?? 0), 0);
  // Görev HEX-TAKIM (214): iki formlu silahta yalnız etkin form.
  const weapon = c.weaponOptions.filter((o) => !o.ranged && !o.spell && !pasifForm(c, o)).sort((a, b) => avg(b.damage) + ikiFormOrt(b) - avg(a.damage) - ikiFormOrt(a))[0];
  if (weapon) return { option: weapon, reachFt: (weapon.reachFt ?? 5) + plus };
  const best = c.attacks
    .map((a, i) => ({ a, i }))
    .filter(({ a }) => !a.save && !a.ranged && a.damageDice && !a.recharge)
    .sort((x, y) => avg(y.a.damageDice) - avg(x.a.damageDice))[0];
  return best ? { attackIndex: best.i, reachFt: (best.a.reachFt ?? 5) + plus } : null;
}

/** Ayakta ve aksiyon yapabilen. */
const able = (c: Combatant) => c.hp > 0 && isTargetable(c) && !isIncapacitated(c.conditions);

/**
 * Sneak Attack'ın yandaş koşulu: hedefin 5 ft yakınında saldıranın Incapacitated olmayan bir
 * müttefiki. Haritasız savaşta: hedefle aynı yükseklikte, yakın dövüş saldırısı olan müttefik.
 */
function allyNextTo(state: BattleState, actor: Combatant, target: Combatant): boolean {
  return Object.values(state.combatants).some((c) => {
    if (c.id === actor.id || c.id === target.id || c.side !== actor.side || !able(c)) return false;
    // Kuyruk K73b (sürüm 63+): 3B bitişiklik (hedefin 30 ft üstünde uçan dost sayılmaz; döşeme keser).
    if (state.map && c.pos && target.pos) return k73bOn(state) ? adjacent3D(state, c, target) : adjacentFt(gap(state, c, target), state);
    return !state.map && heightOf(state, c) === heightOf(state, target) && meleeOf(c) !== null;
  });
}

/** Bu saldırıda Sneak Attack uygulanır mı (isabet ederse). */
export function canSneak(state: BattleState, actor: Combatant, target: Combatant, weapon: AttackOption | undefined, mode: RollMode): boolean {
  return !!weapon && !weapon.spell && (!!weapon.finesse || (weapon.ranged && !thrownMelee97(state, weapon))) && actor.sneakAttackDice > 0
    && actor.sneakTurn !== turnKey(state)
    && (mode === 'advantage' || (mode !== 'disadvantage' && (allyNextTo(state, actor, target)
      // Kuyruk P11 (paket `zarYarisi`): yarışı kazanılan hedefe avantajsız Sneak Attack.
      || !!target.effects?.some((e) => e.sneakFor === actor.id))));
}

/**
 * İsabetteki ek hasarlar. Sneak Attack: turda bir kez, Finesse veya menzilli silahla, avantajla
 * ya da (dezavantaj yoksa) hedefin yanında müttefik varken; silahın hasar türünde. Hunter's
 * Mark: işaretli hedefe her saldırı isabetinde 1d6 force. Kritik vuruşta zarlar iki kat.
 */
export function hitExtras(
  state: BattleState, actor: Combatant, target: Combatant,
  hit: { mode: RollMode; critical: boolean; weapon?: AttackOption; cunning?: CunningOption[] }, rng: Rng,
): { extras: ExtraDamage[]; sneakTurn?: string; frenzyTurn?: string; traitTurns?: Record<string, string>; cunning?: CunningOption[] } {
  const extras: ExtraDamage[] = [];
  const add = (label: string, expr: string, type: string) => {
    const d = rollDice(expr, rollTag(rng, { kind: 'damage', by: actor.id }), hit.critical);
    const adj = adjustDamage(d.total, type, profileOf(target));
    extras.push({ label, rolls: d.rolls, raw: d.total, applied: adj.amount, type, note: adj.note });
  };
  let sneakTurn: string | undefined;
  const w = hit.weapon;
  // Cunning Strike (Görev F): seçeneklerin bedeli Sneak Attack zarından düşer; zar kalmazsa yalnızca etki.
  let cunning: CunningOption[] | undefined;
  if (w && canSneak(state, actor, target, w, hit.mode)) {
    const cost = hit.cunning?.length && !cunningProblem(actor, hit.cunning) ? cunningCost(hit.cunning) : 0;
    if (cost > 0) cunning = hit.cunning;
    if (actor.sneakAttackDice - cost > 0) add('Sneak Attack', `${actor.sneakAttackDice - cost}d6`, w.damageType ?? '');
    sneakTurn = turnKey(state);
  }
  // Colossus Slayer (Görev F): turda bir kez, HP'si tam olmayan hedefe 1d8.
  const traitTurns: Record<string, string> = {};
  const colossus = colossusDice(state, actor, target, w);
  if (w && colossus) { add('Colossus Slayer', colossus, w.damageType ?? ''); traitTurns['colossus-slayer'] = turnKey(state); }
  // Görev WARLOCK: Lifedrinker: turda bir pact silahı isabetinde 1d6 Necrotic.
  // Kuyruk 19 (anahtar `lifedrinkerFull`): SRD 5.2.1 Necrotic, Psychic ya da Radiant (seçim: hedefe en çok işleyen).
  if (w?.pact && hasTrait(actor, 'lifedrinker') && !usedThisTurn(state, actor, 'lifedrinker')) {
    const type = globalRule(state, 'lifedrinkerFull')
      ? (['necrotic', 'psychic', 'radiant'] as const).reduce((best, t) => (adjustDamage(10, t, profileOf(target)).amount > adjustDamage(10, best, profileOf(target)).amount ? t : best), 'necrotic' as string)
      : 'necrotic';
    add('Lifedrinker', '1d6', type); traitTurns.lifedrinker = turnKey(state);
  }
  // Frenzy (Berserker): Rage + Reckless, turunda STR saldırısıyla vurduğu ilk hedefe Rage hasarı kadar d6.
  let frenzyTurn: string | undefined;
  if (w && canFrenzy(state, actor, w)) {
    add('Frenzy', `${actor.rageDamage}d6`, w.damageType ?? '');
    frenzyTurn = turnKey(state);
  }
  // Süren güçlendirmeler (Divine Favor): silah isabetinde ek zar.
  // Kuyruk 19: `anyAttack` güçlendirme (Conjure Minor Elementals) büyü saldırısında da.
  for (const b of buffExtraDice(state, actor, w?.damageType ?? '', target)) if (b.anyAttack || (w && !w.spell)) add(b.label, b.expr, b.type);
  // Kuyruk 19: Radiant Strikes (Paladin 11): yakın dövüş silahı ya da Unarmed Strike isabetinde 1d8 Radiant.
  // Görev B98 (sürüm 98+, SRD 5.2.1 s. 55 "attack roll using a Melee weapon"): fırlatılan Melee silahla da.
  if (w && !w.spell && (!w.ranged || (b98On(state) && w.meleeWeapon)) && hasTrait(actor, 'radiant-strikes')) add('Radiant Strikes', '1d8', 'radiant');
  // Görev SORCERER: saldırının kendi ek zarı (True Strike).
  if (w?.hitExtra) add(w.hitExtra.label, w.hitExtra.expr, w.hitExtra.type);
  const c = actor.concentration;
  // Görev BOSS-ATOLYESI (A2, 124+): işaret büyüsünün (Hex, Hunter's Mark) ek zarı bağışık hedefe işlemez.
  if (c && c.targetId === target.id && spellOf(c.spell)?.mechanics.kind === 'mark' && !spellImmuneTo(state, target, actor.side, c.slotLevel) && !surenYutuldu(target, actor.id, c.spell)) {
    const m = spellOf(c.spell)?.mechanics;
    // Foe Slayer (Görev F): zar d10.
    add(c.spell, markDie(actor, m?.damage ?? '1d6'), m?.damageType ?? 'force');
  }
  // Kuyruk K20 (ev kuralı): Celestial Göksel Uyanış: kendi turunda bir kez isabete +PB.
  const cel = celestialStrikeOf(state, actor);
  if (cel && !usedThisTurn(state, isaretSahibi(state, actor), UYANIS_VURUS)) { add('Göksel Uyanış', String(cel.bonus), cel.type); traitTurns[UYANIS_VURUS] = turnKey(state); }
  // Görev CLERIC: Bestow Curse: lanetleyenin saldırı isabetlerine ek zar (silah ve büyü saldırısı).
  for (const e of target.effects ?? []) if (e.curseDamage && e.sourceId === actor.id) add(e.name, e.curseDamage.dice, e.curseDamage.type);
  // Görev ASTROLOG-BURC (231+): Akrep: turda bir, silah ya da büyü saldırısı isabetine 1d4 Poison.
  const burc = burcVurusu(actor, w?.weaponId === 'unarmed-strike');
  // Çok ışınlı büyüde işaret önceki ışından gelir (`state` ışınlar arasında ilerler, `actor` büyünün başındaki hâli).
  if (burc && !usedThisTurn(state, isaretSahibi(state, actor), BURC_VURUS)) { add(burc.ad, burc.zar, burc.tur); traitTurns[BURC_VURUS] = turnKey(state); }
  // Görev UC-ALT-SINIF (228+, Binbir Suret Kimliksiz): kandırılana ilk vuruş (silah ve büyü saldırısı).
  const suret = suretEk(state, actor, target);
  if (suret) add(suret.ad, suret.zar, suret.tur);
  return { extras, ...(sneakTurn ? { sneakTurn } : {}), ...(frenzyTurn ? { frenzyTurn } : {}),
    ...(Object.keys(traitTurns).length ? { traitTurns } : {}), ...(cunning ? { cunning } : {}) };
}

/** Silah saldırısı (Attack eylemi veya fırsat saldırısı). */
export function weaponAttackEvents(
  state: BattleState, actor: Combatant, target: Combatant, base: AttackOption, rng: Rng, opportunity = false, redirected = false,
  opts: { cunning?: CunningOption[]; traitTurns?: Record<string, string>; brutal?: BrutalBlow; brutal2?: BrutalBlow; /** KANCA-122: Saldırı eyleminin saldırısı (`attack` komutu). */ action?: boolean } = {},
): { ok: true; events: BattleEvent[] } | Failure {
  // Rage: STR saldırısının hasarına Rage hasarı eklenir (isabette). Güçlendirmeler (Sacred Weapon, Magic Weapon):
  // saldırı/hasar bonusu; Radiant seçeneğinde hedefe göre en iyi hasar türü.
  // KARAR101 (101+): yakalama tutarken Two-Handed yok, Versatile tek elle (fırsat saldırısı ve Hazırla da bu yoldan).
  // Görev BUMERANG PR 1 (147+): uçuştaki bumerang atılamaz (saldırı, Hazırla, Haste, fırsat saldırısı bu yoldan).
  const boom = bumerangProblem(state, actor, base);
  if (boom) return fail(boom);
  if (base.ikiForm && actor.kilitliSilah && actor.kilitliSilah.silah === base.weaponId) return fail(kilitNedeni(actor.kilitliSilah));
  // Görev UC-ALT-SINIF (228+, Glargin): biçimin doğal silahı Aç El ile (DEX, büyük zar).
  if (base.beast && actor.imza) base = acElSecenek(state, actor, base);
  // GLARGIN-MIDE (229+): silahsız vuruşun zarı o an elindekine göre (bonus vuruş ve fırsat saldırısı da bu yoldan).
  else if (actor.imza) base = acElGuncel(state, actor, base);
  const hands = grappleHands(state, actor, base);
  if ('problem' in hands) return fail(hands.problem);
  base = hands.ok;
  const buffed0 = withBuffs(state, actor, withRageDamage(actor, base));
  // Görev HEX-TAKIM (214): +3 + STR hedefin en az dirençli olduğu fiziksel türe.
  const buffed = buffed0.ikiForm ? { ...buffed0, damageType: fizikselTur(buffed0, profileOf(target)) } : buffed0;
  const pactTypes = !!buffed.altDamageTypes?.length && !!globalRule(state, 'pactBladeTypes');
  const option0 = buffed.radiantOption || buffed.altDamageType || pactTypes ? { ...buffed, damageType: bestDamageType(buffed, target, pactTypes) } : buffed;
  // KUCUK-MOTOR 2 (199 verisi): bu tur seçilen element (Ejder Soluğu): silahsız ve Monk silahı vuruşunun hasar türü.
  const element = !option0.spell && (option0.martialArts || option0.weaponId === 'unarmed-strike') ? actor.effects?.find((e) => e.pkElement)?.pkElement : undefined;
  const option = element ? { ...option0, damageType: element } : option0;
  if (target.id === actor.id) return fail('Kendine saldıramazsın.');
  if (!isTargetable(target)) return fail('Hedef zaten düşmüş.');
  const reach = checkReach(state, actor, target, optionReach(option));
  if (!reach.ok) return reach;
  // Görev BICIM-KALAN (227+): biçimin yapışan saldırısı (Dev Sivrisinek) canavarınkiyle aynı: yapışıkken kısıt, hedefe avantaj, isabette yapışma.
  const yapisan = option.beast && bicim227On(state) ? option.beast.attack : undefined;
  const yapisikWhy = yapisan ? attachBlock(state, actor, target, yapisan) : null;
  if (yapisikWhy) return fail(yapisikWhy);
  // Görev HEX-TAKIM (214): saldırıdan önce serbest form geçişi; başka hedefe vurunca sarmal bırakılır.
  const gecis = saldiriOncesi214(state, actor, target, base);
  if (gecis.length) {
    const s2 = applyEvents(state, gecis);
    const r = weaponAttackEvents(s2, s2.combatants[actor.id] as Combatant, s2.combatants[target.id] as Combatant, base, rng, opportunity, redirected, opts);
    return r.ok ? { ok: true, events: [...gecis, ...r.events] } : r;
  }
  // Görev KATALOG-GUC (218 verisi): yay ve arbalet atışında özel ok seçimi (hak ve takma saldırıdan önce).
  const atis = redirected ? [] : atisOncesi218(state, actor, target, base, rng);
  if (atis.length) {
    const s2 = applyEvents(state, atis);
    const r = weaponAttackEvents(s2, s2.combatants[actor.id] as Combatant, s2.combatants[target.id] as Combatant, base, rng, opportunity, redirected, opts);
    return r.ok ? { ok: true, events: [...atis, ...r.events] } : r;
  }
  // Hedef alınınca tepki (Redirect Attack): saldırı yer değiştiren dosta gider (Görev R1).
  if (!redirected) {
    const tr = targetedReactions(state, actor, target, rng);
    const other = tr.targetId !== target.id ? applyEvents(state, tr.events) : null;
    const next = other?.combatants[tr.targetId];
    if (other && next) {
      const r = weaponAttackEvents(other, other.combatants[actor.id] as Combatant, next, base, rng, opportunity, true, opts);
      return r.ok ? { ok: true, events: [...tr.events, ...r.events] } : r;
    }
    // Kuyruk P10 (sürüm 39): yer değiştirmeyen hedef alınma tepkisinin olayları (ek paket `avantajSifirla`) saldırıdan önce uygulanır.
    if (!other && tr.events.length && ruleVersion(state) >= 39) {
      const s2 = applyEvents(state, tr.events);
      const r = weaponAttackEvents(s2, s2.combatants[actor.id] as Combatant, s2.combatants[target.id] as Combatant, base, rng, opportunity, true, opts);
      return r.ok ? { ok: true, events: [...tr.events, ...r.events] } : r;
    }
  }
  const env = getEnvironment(state.environmentId);
  const allyAlive = Object.values(state.combatants).some((c) => c.id !== actor.id && c.side === actor.side && c.hp > 0);
  // Su altında (derin suda) SRD'nin su altı kuralları ortamdan bağımsız işler.
  const beyond = !!option.range && !!actor.pos && !!target.pos && hexToFt(hexDistance(actor.pos, target.pos), state) > option.range[0];
  // Kuyruk 19 (SRD Underwater Combat, `srdK19`): yüzme hızı olanın yakın dövüşü dezavantajsız.
  // Kuyruk K73c (sürüm 64+, tam SRD): yüzme hızı (SRD listesi dahil) istisnası; hedef batıksa saldıran su dışında olsa da.
  const v64 = k73cOn(state);
  const swimmer = !option.ranged && (v64 ? hasSwimSpeed(actor, state) : !!globalRule(state, 'srdK19') && swimsByTrait(actor, state));
  const water0 = (isUnderwater(state, actor) || (v64 && submerged(state, target))) && !swimmer ? underwaterSources(option.ranged, option.damageType, beyond) : { sources: [], autoMiss: false };
  // KANCA-122 B3 (Dalgıç Derin Nefes): su altı dezavantajı yok; menzil ötesi ıska (autoMiss) kalır.
  const water = water0.sources.length && actor.effects?.some((e) => e.suAltiSaldiri) && !option.spell ? { ...water0, sources: [] } : water0;
  const sources = [
    ...environmentSources(env, option.tag, { weapon: true, ranged: option.ranged }),
    ...attackSources({
      ...sightConditions(actor, target, state, !option.ranged), ...attackCtx96(state, actor, target),
      ...attackHeights(state, actor, target),
      ranged: option.ranged, spell: option.spell, packTactics: actor.packTactics && allyAlive, targetAsleep: target.asleep === true,
    }),
    ...reach.sources,
    ...water.sources,
    ...(yapisan ? attachSources(state, actor, target) : []),
  ];
  // Silah ustalığı işaretleri: Sap (dezavantaj), Vex (avantaj); kullanılınca kalkar.
  const marks = markSources(actor, target, option);
  sources.push(...marks.sources);
  // Hedefin korumaları (Shining Smite: avantaj; Protection from Evil and Good: belli türlere dezavantaj).
  sources.push(...wardSources(state, actor, target, { melee: !option.ranged, str: option.spell ? false : option.ability ? option.ability === 'str' : !option.ranged, ...(option.spell || option.pact ? { notStrDex: true } : {}) }));
  // Kuyruk 19 (SRD Heavy): STR (yakın) ya da DEX (menzilli) 13'ten azsa Heavy silahla dezavantaj.
  if (option.heavyDis && globalRule(state, 'srdK19')) sources.push({ effect: 'disadvantage', reason: 'Heavy' });
  // Görev F: Steady Aim, Precise Hunter, Escape the Horde; Elusive avantajı düşürür.
  const traitSrc = traitSources(state, actor, target, { opportunity, attack: option.label });
  // KANCA-122 D (122+): silaha bağlı eşyanın pasif avantajı yalnız o silahla (`attackAdvWeapon`; Bükrek Dişi Kurtuluş Dişi).
  const boundAdv = option.weaponId ? actor.effects?.find((e) => !!e.attackAdvWeapon && e.attackAdvWeapon === option.weaponId) : undefined;
  if (boundAdv) traitSrc.push({ effect: 'advantage', reason: boundAdv.name });
  // Görev YAKINDA-SIFIR (136+): eşya güçlerinin hedefe/koşula bağlı saldırı kipi ve isabet eki (`saldiriEtkisi`, `paket/p136.ts`).
  // Görev UC-ALT-SINIF (228+, Glargin): Açlık Krizi'nde Aç El vuruşu avantajlı.
  const kriz = actor.effects?.find((e) => e.aclik);
  if (kriz && acElMi(state, actor, option)) traitSrc.push({ effect: 'advantage', reason: kriz.name });
  const m136 = attackMods136(state, actor, target, option, opportunity);
  traitSrc.push(...m136.sources);
  const steadyUsed = traitSrc.some((s) => s.reason === 'Steady Aim');
  const filtered = elusiveFilter(target, [...sources, ...traitSrc]);
  sources.length = 0;
  sources.push(...filtered);
  // Görev KUCUK-MOTOR 1 (198+): tepkiyle dezavantaj, zar atılmadan önce (paket `hedefAlindi` + `dezavantaj`).
  const dez = zarDezavantaji(state, actor, target, sources, { melee: !option.ranged, ranged: option.ranged, label: option.label }, rng);
  if (dez) { sources.push(dez.source); state = applyEvents(state, dez.events); target = state.combatants[target.id] as Combatant; }
  // Kuyruk 18 H3: Brutal Strike: Reckless sürerken bir STR saldırısında avantajdan vazgeçilir (dezavantajlı olmamalı).
  const brutal = opts.brutal && !opportunity && brutalReady(state, actor, option) && !sources.some((x) => x.effect === 'disadvantage') ? opts.brutal : undefined;
  if (brutal) { const keep = sources.filter((x) => x.effect !== 'advantage'); sources.length = 0; sources.push(...keep); }
  // Görev KANCA-122 (122+, paket `ekSaldiri.avantajTakasi`, Yeniçeri Yaylım): Saldırı eyleminin avantajlı (dezavantajsız) saldırısında
  // avantajdan vazgeçilir (oyuncuya sorulur), aynı eylemde bir ek saldırı (`yaylimSpent`). Turda bir.
  const yayKey = opts.action && !opportunity && !brutal && sources.some((x) => x.effect === 'advantage') && !sources.some((x) => x.effect === 'disadvantage') ? yaylimReady(state, actor) : null;
  const yaylim = yayKey && askChoice(rng, { actorId: actor.id, label: 'Yaylım: avantajdan vazgeç, ek saldırı', sourceId: target.id, options: [{ id: 'yaylim', label: 'Ek saldırı' }], suggested: 'yaylim' }) === 'yaylim' ? yayKey : null;
  if (yaylim) { const keep = sources.filter((x) => x.effect !== 'advantage'); sources.length = 0; sources.push(...keep); }
  // Kuyruk K48 (ev kuralı): Karadul Tatlı Tuzak: dönüşülen turun ilk ısırığı büyülü hedefe avantajlı.
  if (snareReady(state, actor, target, option)) sources.push({ effect: 'advantage', reason: 'Tatlı Tuzak' });
  const mode = combineModes(sources);
  // K13: Wild Shape biçiminin saldırısında canavarın ek etkileri (data/attack-riders.json): hasar değişimi, ek hasar, durumlar.
  const beast = option.beast ? riderOf(option.beast.monster, option.beast.attack) : undefined;
  const swap = riderReplace(beast, mode, actor, target, state);
  const dmgType = swap?.type ?? option.damageType;
  // Kuyruk 19 (Arrow-Catching Shield): menzilli saldırıya ek AC; Adamantine Armor: kritik yok (`srdK19`).
  const k19i = !!globalRule(state, 'srdK19');
  // Görev YAKINDA-SIFIR (136+): eşya gücü siperi yok sayar (`saldiriEtkisi` siperYok).
  const cover136 = m136.coverIgnore && reach.cover <= m136.coverIgnore ? 0 : reach.cover;
  // Görev YZ-HIZ: yapay zekâ yalnız geçerliliği ve kipi soruyorsa zar atılmaz (`yzSuzgec.ts`; süzgeç yokken etkisiz).
  if (saldiriSuzuldu({ targetId: target.id, mode, cover: cover136, autoMiss: !!reach.autoMiss, damageType: dmgType ?? '' }, !redirected && !opportunity)) return fail(SUZULDU);
  const targetAc = effectiveAc(state, target, actor) + cover136 + (option.ranged && k19i ? Math.max(0, ...(target.effects ?? []).map((e) => e.acRanged ?? 0)) : 0);
  const sealed = sealAutoHit(state, actor, target, turnKey(state));
  const vurus212 = { spell: !!option.spell, ...(option.weaponId ? { weaponId: option.weaponId } : {}) };
  const rolled = resolveAttack(
    {
      attackBonus: Math.min(option.isabetTavan ?? Infinity, option.attackBonus + itemAttackPlus(actor, option, k19i) - corrodedOf(actor, option) + m136.bonus + burcIsabet(actor, !!option.ranged)), targetAc, mode, ...(k19i && target.effects?.some((e) => e.noCrit) ? { noCrit: true } : {}), damage: swap?.dice ?? option.damage, autoCritical: isAutoCritical(target.conditions, withinFiveFt(state, actor, target, !option.ranged)) || kissReady(state, actor, target, option),
      // Kuyruk K54c: Yazgı Mührü: mühürlüye turun ilk saldırısı kendiliğinden isabet (kritik değil).
      extra: sealed ? [{ label: 'Yazgı Mührü', die: 'hit', sign: 1, reroll: 'success' }, ...attackDice(actor), ...hedefEkZarlari(state, actor, target, vurus212)] : [...attackDice(actor), ...hedefEkZarlari(state, actor, target, vurus212)],
      // Kuyruk MB1 (68+, B23): binekte tek elle tutulan Lance (diğer el dolu) iki elli sayılmaz: Great Weapon Fighting yok.
      ...(option.minDie && !(option.unlessMounted && option.handBusy && binekOn(state)) ? { minDie: option.minDie } : {}),
      // Improved/Superior Critical (Görev F): silah ve silahsız saldırılarda.
      // Görev P6: ek paket kritik eşiği (`zarEtkisi.kritikAralik`; süren etki `pkCritOn`).
      ...((c) => (c < 20 ? { critOn: c } : {}))(Math.min(option.critOn ?? 20, actor.critOn && !option.spell ? actor.critOn : 20, ...(actor.effects ?? []).map((e) => e.pkCritOn ?? 20), option.spell ? 20 : hedefKritik(state, actor, target))),
      // F1: Savage Attacker: turda bir kez silah isabetinde (büyü saldırısı ve canavar biçimi değil).
      ...(savageReady(state, actor, option) ? { savage: true } : {}),
    },
    rollTag(rng, { by: actor.id }),
  );
  // Su altında menzil ötesi ve rüzgâr duvarından geçen menzilli silah saldırısı (CILA) otomatik ıskalar.
  const result = water.autoMiss || reach.autoMiss ? { ...rolled, hit: false, critical: false, damage: null } : rolled;
  // Görev ZIHIN-ATLAMA-1: boş bedene isabet hasarı geçer (isabet kapsamı; hasar ve isabet tepkileri bu aralıkta).
  const zihinPrev = zihinHitBegin(target.id);
  // Görev B1: saldıranın hasar cezası (Reduce, Ray of Enfeeblement) ham hasardan düşer.
  const penalty = result.hit && result.damage ? damagePenalty(actor, result.damage.total, !option.spell, rng) : null;
  const rawDamage = penalty?.total ?? result.damage?.total ?? 0;
  // Kuyruk 19 (Irresistible Offense): Overcome Defenses: B/P/S hasarı direnci yok sayar.
  const overcome = !!actor.k19Traits && !!actor.traits?.includes('overcome-defenses') && ['bludgeoning', 'piercing', 'slashing'].includes(dmgType ?? '');
  const tprofO = overcome ? { ...profileOf(target), resistances: profileOf(target).resistances.filter((x) => x !== dmgType) } : profileOf(target);
  // Görev METIN-DUZELT PR B (201+): saldıranın direnç delmesi (Kabuk Yaran, Vorpal Sword) silah saldırısında da; eskiden yalnız büyü, alan ve canavar yolunda okunuyordu.
  const tprofD = metinDuzelt2On(state) ? pierced(tprofO, actor, (id) => delmeGecerli(actor, id, option)) : tprofO;
  // METIN-DUZELT PR H (211 eşya verisi, Zayıf Nokta Aurası): taşıyanın yanındaki düşmana delici silah isabeti direnci yok sayar, hedef başına turda bir ek zar.
  const zayif = result.hit && !option.spell && option.weaponId && option.weaponId !== 'unarmed-strike'
    ? zayifNoktaOf(state, actor, target, dmgType, (a, b) => (a.pos && b.pos ? hexToFt(gap64(state, a, b), state) : Infinity)) : null;
  const tprof0 = zayif ? direncsiz209(tprofD, zayif.tur) : tprofD;
  // Kuyruk 19 (SRD Underwater Combat): tamamen su altındaki yaratık Fire hasarına dirençli.
  const tprof1 = k19i && isUnderwater(state, target) && !tprof0.resistances.includes('fire') ? { ...tprof0, resistances: [...tprof0.resistances, 'fire'] } : tprof0;
  // Görev P7: büyüsüz saldırıya direnç (büyülü vuruş aşar).
  // Görev BOSS-ATOLYESI (A1, 124+): büyüsüz silah savunması (B/P/S bağışıklığı ya da direnci; aynı türdeki ek zarlar da).
  const guard = strikeGuard(state, target, magicalOption(state, actor, option));
  const tprof = withGuard(nonmagicalProfile(actor, target, dmgType, tprof1, !!option.spell), guard);
  const adjusted = result.hit ? adjustDamage(rawDamage, dmgType, tprof) : { amount: 0, note: null };
  let bonus: ReturnType<typeof hitExtras> = result.hit
    ? hitExtras(state, actor, target, { mode, critical: result.critical, weapon: option, ...(opts.cunning ? { cunning: opts.cunning } : {}) }, rng)
    : { extras: [] as ExtraDamage[] };
  if (result.hit && beast) bonus = { ...bonus, extras: [...bonus.extras, ...riderExtras(beast, { mode, critical: result.critical, actor, target, state }, rollTag(rng, { kind: 'damage', by: actor.id }))] };
  // Görev K3: Goliath Giant Ancestry (Fire's Burn, Frost's Chill, Hill's Tumble): isabette, turda bir kez.
  const giant = result.hit && rawDamage > 0 ? giantHit(state, actor, target, option, result.critical, rng) : null;
  if (giant) bonus = { ...bonus, extras: [...bonus.extras, ...(giant.extra ? [giant.extra] : [])], traitTurns: { ...bonus.traitTurns, ...giant.traitTurns } };
  // Görev CLERIC: Divine Strike (Blessed Strikes): turda bir silah isabetine +1d8 (2d8) Necrotic/Radiant.
  const divine = result.hit && rawDamage > 0 ? divineStrikeHit(state, actor, target, option, result.critical, rng) : null;
  if (divine) bonus = { ...bonus, extras: [...bonus.extras, divine.extra], traitTurns: { ...bonus.traitTurns, ...divine.traitTurns } };
  // Kuyruk K48 (ev kuralı): Karadul Zehri, Tatlı Tuzak, Son Öpücük (örümcek ısırığı isabetinde).
  const widow = result.hit ? karadulHit(state, actor, target, option, { critical: result.critical, weaponRaw: rawDamage }, rng) : null;
  if (widow) bonus = { ...bonus, extras: [...bonus.extras, ...widow.extras], traitTurns: { ...bonus.traitTurns, ...widow.traitTurns } };
  // Kuyruk K50 (ev kuralı): Hüküm, İnfaz, Yıpranmışlığın Gücü (imza alt sınıf saldırı kancası).
  const sig = result.hit && !option.spell && actor.imza ? imzaHit(state, actor, target, bonus.extras, rawDamage, rng, result.critical, option) : null;
  if (sig) bonus = { ...bonus, extras: [...bonus.extras, ...sig.extras] };
  // Görev P0: kayıtlı isabet kancaları (ek paket ilkelleri: ek hasar; zorla hareket, durum, işaret saldırıdan sonra).
  const hooked = result.hit && (actor.paket || actor.effects?.some((e) => e.inspireUses?.length)) ? hitHookResults(state, actor, target, { spell: !!option.spell, melee: !option.ranged && !option.spell, ranged: !!option.ranged && !option.spell,
    critical: result.critical, advantage: mode === 'advantage', weaponType: dmgType ?? '', rolls: result.damage?.rolls ?? [], dice: swap?.dice ?? option.damage, label: option.label,
    ...(option.weaponId ? { weaponId: option.weaponId } : {}), ...(result.d20.kept === 20 ? { natural20: true } : {}),
    ...(!option.spell && option.ranged && (option.meleeWeapon || option.returns || silahTabani(option.weaponId ?? '') === 'sling' || !!WEAPON_LIST.find((w) => w.id === silahTabani(option.weaponId ?? ''))?.thrown) ? { thrown: true } : {}) }, rng) : null;
  if (hooked) bonus = { ...bonus, extras: [...bonus.extras, ...hooked.extras] };
  // Kuyruk K54c: Yazgı Mührü: mühürlüye isabet eden dost mühürleyenin yeterliliği kadar ek hasar.
  const sealPlus = result.hit ? sealBonus(state, actor, target) : 0;
  if (sealPlus > 0) bonus = { ...bonus, extras: [...bonus.extras, { label: 'Yazgı Mührü', rolls: [], raw: sealPlus, applied: adjustDamage(sealPlus, dmgType, tprof).amount, type: dmgType ?? '', note: null }] };
  // Kuyruk 19 (Irresistible Offense): Overwhelming Strike: doğal 20'de artırılan skor kadar ek hasar (saldırının türünde).
  if (result.hit && result.d20.kept === 20 && actor.k19Traits && actor.traits?.includes('overcome-defenses') && actor.boonScore) {
    const adj = adjustDamage(actor.boonScore, dmgType, tprof);
    bonus = { ...bonus, extras: [...bonus.extras, { label: 'Overwhelming Strike', rolls: [], raw: actor.boonScore, applied: adj.amount, type: dmgType ?? '', note: adj.note }] };
  }
  // Kuyruk 19 (SRD Basic Poison, sihirli silah eşyaları): sürülmüş zehir (ilk hasarla biter) ve eşyanın isabet eki.
  const zayifZar = zayif && target.traitTurns?.[ZAYIF] !== turnKey(state) ? zayif : null;
  if (zayifZar) {
    const zr = rollDice(zayifZar.zar, rollTag(rng, { kind: 'damage', by: actor.id }), result.critical);
    const za = adjustDamage(zr.total, zayifZar.tur, tprof);
    bonus = { ...bonus, extras: [...bonus.extras, { label: zayifZar.ad, rolls: zr.rolls, raw: zr.total, applied: za.amount, type: zayifZar.tur, note: za.note }] };
  }
  // Görev METIN-DUZELT PR G (212): kritiğe çevrilen vuruşun ek zarı (Son Hüküm): iki kat atılmaz, direnç işlemez.
  const cevrilen = result.hit ? result.extra?.find((x) => x.kritikEk) : undefined;
  if (cevrilen?.kritikEk) {
    const kr = rollDice(cevrilen.kritikEk.zar, rollTag(rng, { kind: 'damage', by: actor.id }));
    const ka = adjustDamage(kr.total, cevrilen.kritikEk.tur, direncsiz209(tprof, cevrilen.kritikEk.tur));
    bonus = { ...bonus, extras: [...bonus.extras, { label: cevrilen.label, rolls: kr.rolls, raw: kr.total, applied: ka.amount, type: cevrilen.kritikEk.tur, note: ka.note }] };
  }
  const coat = result.hit && !option.spell ? kaplamaOf(actor, option) : undefined;
  if (coat?.coated && !coat.coated.zehir) {
    const cd = rollDice(coat.coated.dice, rollTag(rng, { kind: 'damage', by: actor.id }), result.critical);
    const ca = adjustDamage(cd.total, coat.coated.type, tprof);
    bonus = { ...bonus, extras: [...bonus.extras, { label: coat.name, rolls: cd.rolls, raw: cd.total, applied: ca.amount, type: coat.coated.type, note: ca.note }] };
  }
  const plus = result.hit ? itemAttackPlus(actor, option, k19i) : 0;
  if (plus > 0) {
    const pa = adjustDamage(plus, dmgType, tprof);
    bonus = { ...bonus, extras: [...bonus.extras, { label: 'Eşya bonusu', rolls: [], raw: plus, applied: pa.amount, type: dmgType ?? '', note: pa.note }] };
  }
  // Görev HEX-TAKIM (214): öteki fiziksel zarlar ve adaptif tür.
  if (result.hit && option.ikiForm) bonus = { ...bonus, extras: [...bonus.extras, ...ikiFormEk(state, actor, target, option, dmgType, tprof, result.critical, rng)] };
  // Görev BOSS-ESYA-KANCA (113): turda bir eklerin bu turki kullanımı (`traitTurns`).
  const onceTurns: Record<string, string> = {};
  for (const oh0 of result.hit && !option.spell && k19i ? itemHitsFor(actor, option, target, result.d20.kept === 20) : []) {
    // KATALOG-GUC (218 verisi): derin suda sönen alev.
    if (oh0.derinSudaYok && inWater(state, actor)) continue;
    if (oh0.turdaBir && actor.traitTurns?.[oh0.turdaBir] === turnKey(state)) continue;
    // Hükümdar Vuruşu: türü kaynaşmış taşlardan seç (öneri hedefe en çok hasar veren: zaaf, sonra dirençsiz).
    const oh = oh0.secim?.length ? { ...oh0, type: pickHitType(oh0.secim, tprof, actor, target, oh0.label, rng) } : oh0;
    if (oh.turdaBir) onceTurns[oh.turdaBir] = turnKey(state);
    const od = rollDice(oh.dice, rollTag(rng, { kind: 'damage', by: actor.id }), result.critical);
    // METIN-DUZELT PR F (209+): 10 taşlı Hükümdar Vuruşu seçilen türün direncini yok sayar.
    const oa = adjustDamage(od.total, oh.type, oh.direncYokSay ? direncsiz209(tprof, oh.type) : tprof);
    bonus = { ...bonus, extras: [...bonus.extras, { label: oh.label, rolls: od.rolls, raw: od.total, applied: oa.amount, type: oh.type, note: oa.note }] };
  }
  if (brutal && result.hit) bonus = { ...bonus, extras: [...bonus.extras, brutalExtra(target, dmgType ?? '', result.critical, rng, profileOf(target), actor)] };
  // Görev METIN-DUZELT PR B (201+): delinen direnç aynı türdeki ek hasarda da işlemez (auranın kendi zarı, Sneak Attack).
  if (tprof0 !== tprofO && result.hit) bonus = { ...bonus, extras: bonus.extras.map((x) => (x.note === 'resistant' && !tprof.resistances.includes(x.type) ? ((a) => ({ ...x, applied: a.amount, note: a.note }))(adjustDamage(x.raw, x.type, tprof)) : x)) };
  // Görev BOSS-ATOLYESI (A1, 124+): B/P/S türündeki ek zarlar (Sneak Attack, Colossus Slayer, Brutal Strike…) da savunmaya.
  if (guard && result.hit) bonus = { ...bonus, extras: guardExtras(bonus.extras, guard, profileOf(target)) };
  // Hedefin isabet tepkisi (Görev R1): Shield/Parry ıskalatabilir; Uncanny Dodge, Deflect Attacks hasarı azaltır.
  const melee = !option.ranged;
  const hr = result.hit ? hitReactions(state, {
    attacker: actor, target, label: option.label, total: result.total, ac: targetAc, critical: result.critical, melee, ranged: option.ranged,
    damage: adjusted.amount + bonus.extras.reduce((n, x) => n + x.applied, 0), damageType: dmgType ?? '',
  }, rng) : null;
  zihinHitEnd(zihinPrev);
  const hit = hr ? hr.hit : result.hit;
  if (!hit) bonus = { extras: [] };
  const total = hit ? hr?.damage ?? 0 : 0;
  // KARAR101 (101+, SRD 5.2.1 s. 17 Knocking Out): yakın dövüşle 0 HP'ye düşüren saldıran bayıltmayı seçebilir.
  // Görev BOSS-ESYA-KANCA (113+): isabet tepkisi harcandıysa hasar tepkisi onu görür (aynı saldırıda iki tepki yok).
  const hurtT = reactedTarget(state, target, hr?.events);
  const fx0 = knockOutFx(state, actor, target, !option.ranged, damageEffects(hurtT, total, dmgType ?? '', result.critical, rng, target.sakatlikOn ? dominantType([{ amount: adjusted.amount, type: dmgType }, ...bonus.extras.map((x) => ({ amount: x.applied, type: x.type }))]) : undefined, vurusParcalari(rawDamage, adjusted.amount, dmgType, bonus.extras)), rng, !!option.weaponId && !!imzaSilahOfKey(option.weaponId)?.bayiltir);
  // METIN-DUZELT PR F (209 eşya verisi, Odak Yıkan): bu silahın hasarının konsantrasyon kurtarmasında DC artar.
  const fx = m136.konsDc ? { ...fx0, effects: konsDc209(fx0.effects, m136.konsDc) } : fx0;
  const attackEvent: BattleEvent = {
    type: 'attack_resolved', actorId: actor.id, targetId: target.id, label: option.label, mode,
    reasons: sources.map((s) => s.reason), d20: result.d20.rolls, natural: result.d20.kept, total: result.total,
    targetAc: hr?.ac ?? targetAc, hit, critical: hit && result.critical, fumble: result.fumble,
    damageRolls: hit ? result.damage?.rolls ?? [] : [], rawDamage: hit ? rawDamage : 0, appliedDamage: total,
    damageType: dmgType ?? '', damageNote: hit ? adjusted.note : null, targetHpAfter: fx.hpAfter, effects: fx.effects,
    // Görev BOSS-ATOLYESI (A1): savunma bu isabette işledi (günlük ve önizleme nedeni).
    ...(guard && hit && (guardedType(dmgType) || bonus.extras.some((x) => guardedType(x.type))) ? { guard } : {}),
    ...(cover136 ? { cover: cover136 } : {}), ...(reach.autoMiss ? { autoMiss: reach.autoMiss } : {}),
    ...(hit && penalty?.note ? { penalty: penalty.note } : {}),
    ...(bonus.extras.length > 0 ? { extra: bonus.extras } : {}),
    ...('sneakTurn' in bonus && bonus.sneakTurn ? { sneakTurn: bonus.sneakTurn } : {}),
    ...('frenzyTurn' in bonus && bonus.frenzyTurn ? { frenzyTurn: bonus.frenzyTurn } : {}),
    ...(bonus.traitTurns || opts.traitTurns || (hit && result.savage) || brutal || sealed || yaylim || (hit && Object.keys(onceTurns).length) ? { traitTurns: { ...opts.traitTurns, ...bonus.traitTurns, ...(hit ? onceTurns : {}), ...(sealed ? { 'imza:muhur': turnKey(state) } : {}), ...(hit && result.savage ? { 'savage-attacker': turnKey(state) } : {}), ...(brutal ? { 'brutal-strike': turnKey(state) } : {}), ...(yaylim ? { [yaylim]: turnKey(state) } : {}) } } : {}),
    ...(brutal ? { brutal } : {}),
    ...(hit && result.savage ? { savage: result.savage } : {}),
    ...(steadyUsed ? { steadyAim: true } : {}),
    ...(bonus.cunning ? { cunning: { options: bonus.cunning, dice: cunningCost(bonus.cunning) } } : {}),
    ...(opportunity ? { opportunity: true } : {}),
    ...(!option.ranged && !option.spell ? { melee: true } : {}), ...menzilliIz(target, option.ranged),
    // Görev B98 (sürüm 98+): fırlatılan Melee silah isabeti de smite'ı açar (reducer `meleeHit`).
    ...(b98On(state) && option.ranged && option.meleeWeapon && !option.spell ? { meleeWeapon: true } : {}),
    ...(option.martialArts ? { martialArts: true } : {}),
    ...(sinif97On(state) && !option.ranged && !option.spell ? monkHitFlags(option) : {}),
    ...(option.pact ? { pact: true } : {}),
    // Kuyruk 19 (SRD Ammunition): bir cephane harcanır.
    ...(option.ammo && actor.ammo && globalRule(state, 'srdK19') ? { ammo: option.ammo } : {}),
    ...(hr?.reacted ? { reacted: hr.reacted } : {}),
    ...(hr?.deflected ? { deflected: hr.deflected } : {}),
    ...(result.extra ? { bonusDice: result.extra } : {}),
  };
  const before = [...marks.used, ...(hr?.events ?? []), ...(giant && hit ? giant.before : []), attackEvent, ...(dez && !hit ? dez.kacinca : []), ...bumerangThrowEvents(state, actor, base),
  ];
  if (zayifZar && hit) before.push({ type: 'trait_turn', actorId: target.id, trait: ZAYIF, key: turnKey(state) });
  if (coat && hit) before.push(...kaplamaSonrasi(applyEvents(state, before), actor, target.id, option, coat, rng));
  if (giant && hit) before.push(...giant.after(applyEvents(state, before)));
  // Kuyruk K48: Karadul vuruş sonrası (zehir, Stunned, Son Öpücük kullanımı) ve büyüleyenin tarafı saldırınca bakışın bitmesi.
  if (widow && hit) before.push(...widow.after);
  if (sig && hit) before.push(...sig.after);
  before.push(...kandirmaBiter(actor, target));
  if (hooked && hit) { const dealt = dealtOf(attackEvent as Extract<BattleEvent, { type: 'attack_resolved' }>); for (const f of hooked.after) before.push(...f(applyEvents(state, before), dealt)); }
  if (karadulOn(state)) { const s0 = applyEvents(state, before); const t0 = s0.combatants[target.id]; if (t0) before.push(...gazeBreakEvents(s0, actor, t0)); }
  // K13: biçim saldırısının süreli etkisi ve rider durumları (Prone, yakalama, zehir…), canavar saldırısındaki gibi isabette.
  if (hit && option.beast) {
    const s0 = applyEvents(state, before);
    const t0 = s0.combatants[target.id] as Combatant;
    const { monster, attack } = option.beast;
    const eff = attackEffectEvents(s0, actor, t0, monster, attack, rng);
    const s1 = applyEvents(s0, eff);
    before.push(...eff, ...riderConditionEvents(s1, actor, s1.combatants[target.id] as Combatant, beast, attack, rng, monster));
    if (yapisan) { const s2 = applyEvents(state, before); before.push(...attachEvents(s2, actor, s2.combatants[target.id] as Combatant, attack, mode === 'advantage')); }
  }
  // Görev F: Cunning Strike etkileri, Studied Attacks / Multiattack Defense işaretleri, Superior Hunter's Prey.
  {
    const s1 = applyEvents(state, before);
    const t1 = s1.combatants[target.id] as Combatant;
    const a1 = s1.combatants[actor.id] as Combatant;
    const extra: BattleEvent[] = [
      ...(bonus.cunning && hit ? cunningEvents(s1, a1, t1, bonus.cunning, rng) : []),
      ...afterAttackMarks(s1, a1, t1, hit),
      ...(brutal && hit ? brutalAfterEvents(s1, a1, t1, brutal, rng) : []),
      // Kuyruk 19: Improved Brutal Strike 17: ikinci (farklı) etki.
      ...(brutal && hit && opts.brutal2 && opts.brutal2 !== brutal && brutalOptions(a1).max >= 2 ? brutalAfterEvents(applyEvents(s1, brutalAfterEvents(s1, a1, t1, brutal, rng)), a1, t1, opts.brutal2, rng) : []),
      // Kuyruk 19 (featuresK19): Remarkable Athlete: kritik vuruştan hemen sonra yarı hızla fırsat saldırısı almadan kayma.
      ...(hit && result.critical && hasTrait(a1, 'remarkable-athlete') && featuresOn(s1) ? [shiftGrant(s1, a1)] : []),
      // Kuyruk 19 (11–20): Hurl Through Hell (Fiend 14): isabette CHA save.
      ...(hit ? hurlEvents(s1, a1, t1, rng) : []),
      // Kuyruk 19 (srdK19 Corrosive Form): büyüsüz silah oozea hasar verince birikimli −1.
      ...(hit && !option.spell && t1.traits?.includes('corrosive-form') && (kozmikOn(state) ? !magicalOption(state, a1, option) : itemAttackPlus(a1, option, k19i) === 0) ? [corrodeEvent(a1, option)] : []),
    ];
    // Kuyruk 19: Lifedrinker: HP zarı harcayıp zar + CON kadar iyileşme (eksik HP en az ortalama zar kadarsa).
    if (hit && bonus.extras.some((x) => x.label === 'Lifedrinker') && globalRule(state, 'lifedrinkerFull') && (a1.hitDice?.left ?? 0) > 0) {
      const hd = a1.hitDice as NonNullable<Combatant['hitDice']>;
      if (a1.maxHp - a1.hp >= Math.floor(hd.die / 2) + 1 + a1.modifiers.con) {
        // Kuyruk K70 (sürüm 54): Beacon of Hope altında en yüksek değer (tek kural `healMax.ts`).
        const roll = beaconMax(state, a1, `1d${hd.die}`, BEACON_K70_VERSION) ?? rollDice(`1d${hd.die}`, rollTag(rng, { kind: 'heal', by: actor.id })).total;
        const amount = Math.max(0, roll + a1.modifiers.con);
        extra.push({ type: 'hit_die_spent', actorId: actor.id, left: hd.left - 1, ...(hd.pool ? { die: hd.die } : {}) },
          { type: 'healed', actorId: actor.id, targetId: actor.id, label: 'Lifedrinker (HP zarı)', amount, targetHpAfter: Math.min(a1.maxHp, a1.hp + amount) });
      }
    }
    const markHit = hit ? bonus.extras.find((x) => x.label === actor.concentration?.spell) : undefined;
    if (markHit) extra.push(...superiorPreyEvents(applyEvents(s1, extra), a1, t1, { raw: markHit.raw, rolls: markHit.rolls, type: markHit.type }, rng));
    before.push(...extra);
  }
  // Ustalık etkisi (Cleave, Graze, Push, Sap, Slow, Topple, Vex): saldırı uygulanmış durumda.
  // Görev HEX-TAKIM (214): zincirin isabeti Topple ya da çekme (`registerCekme`, `paket/p214.ts`).
  const vurulmus = applyEvents(state, before);
  const zincir = option.ikiForm ? zincirSecimi(vurulmus, actor, target.id, option, hit, rng) : null;
  const after = zincir && !zincir.ustalik ? (zincir.cekFt ? cekApi()?.(vurulmus, target.id, zincir.cekFt, actor.id, rng) ?? [] : []) : masteryEvents(vurulmus, actor, target.id, option,
    { hit, appliedDamage: total, opportunity }, rng,
    // 174+: Cleave'in ikinci hedefi de yeni bir saldırı zarı (Sanctuary türü koruma).
    (s, a, t, o, adaylar) => korumaliVurus(s, a.id, t.id, rng, (id, z) => { const r = weaponAttackEvents(s, a, s.combatants[id] as Combatant, o, z, opportunity); return r.ok ? r.events : []; }, { adaylar }));
  // Görev HASAR-YUZEY (220 verisi): "bu silahla" yazan eşya güçlerinin izi (isabette vuruşun kendisi, ıskada Graze).
  if (!option.spell || option.weaponId) after.push(...silahIzi(state, actor, target.id, option.weaponId, hit, () => (hit ? vurulmus : applyEvents(vurulmus, after))));
  // Geri yöneltme, karşılık saldırısı ve hasar alanın tepkisi (Hellish Rebuke, Retaliation).
  const reacted = afterAttackReactions(applyEvents(state, [...before, ...after]), actor.id, target.id, hr,
    { melee, damageType: dmgType ?? '', dealt: total }, rng);
  return { ok: true, events: [...(dez?.events ?? []), ...before, ...after, ...reacted] };
}

// ---------------------------------------------------------------- fırsat saldırısı

const withPos = (state: BattleState, id: string, pos: Offset | null): BattleState => {
  const c = state.combatants[id] as Combatant;
  return { ...state, combatants: { ...state.combatants, [id]: { ...c, pos } } };
};

/** Bu yaratık, savaşçının `from` → `to` hareketinde erişimden çıkıyor mu (haritalı savaş). */
function leavesReach(state: BattleState, o: Combatant, mover: Combatant, reachFt: number, from: Offset, to: Offset, fromAlt?: number, toAlt?: number): boolean {
  if (!o.pos) return false;
  const r = Math.max(1, Math.floor(ftToHex(reachFt, state)));
  // Kuyruk K71c (sürüm 58+, K9): 3B erişim: max(gövde aralığı, hücre bandı aralığı); dikey hareket (aynı altıgen) de çıkar.
  // Kuyruk K71d (sürüm 59+, K9): katmanlı haritada her zaman 3B, bantlar mutlak yükseklikten (zemin + irtifa).
  const k9 = k9On(state);
  if (cellsOn(state) && (k9 || fromAlt !== undefined || toAlt !== undefined || anyAloft(state))) {
    const ob = absBand(state, o);
    // Kuyruk K73b (sürüm 63+): kat döşemesi ve Forcecage kutusu erişimi keser (`adjacency.ts` `separated`).
    const cut = k73bOn(state);
    const d = (pos: Offset, alt: number) => (cut && separated(state, o, { ...mover, pos, altitudeFt: alt }) ? Infinity
      : Math.max(gap(state, o, { ...mover, pos }), bandGap(ob, k9 ? absBand(state, mover, pos, alt) : bandOf(mover, alt))));
    const a0 = fromAlt ?? mover.altitudeFt ?? 0;
    return d(from, a0) <= r && d(to, toAlt ?? a0) > r;
  }
  // Görev A6: gövdeler arası (tek altıgenlide distance(o.pos, from/to) ile aynı).
  return gap(state, o, { ...mover, pos: from }) <= r && gap(state, o, { ...mover, pos: to }) > r;
}

/**
 * Fırsat saldırıları (SRD 5.2.1 Opportunity Attacks): gördüğü bir yaratık erişiminden kendi
 * hareketiyle çıkarken, tepkisi duran ve aksiyon yapabilen her düşman, hareketten hemen önce
 * en iyi yakın dövüş saldırısıyla bir kez saldırır. Ayrılma (Disengage) yapan tetiklemez.
 * Haritalı savaşta `from` → `to` adımı; haritasızda yükseklik değiştirme (aynı banttaki düşmanlar).
 * Karar tepki sistemiyle (Görev R1; oyuncuya sorulabilir, yapay zekâ her zaman kullanır). `state` içinde hareket
 * eden henüz `from`dadır.
 */
export function opportunityAttacks(
  state: BattleState, moverId: string, step: { from: Offset; to: Offset; /** Kuyruk K71c (sürüm 58+): adımın irtifaları. */ fromAlt?: number; toAlt?: number } | null, rng: Rng,
): BattleEvent[] {
  const mover0 = state.combatants[moverId];
  if (!mover0 || mover0.economy.disengaged || mover0.hp <= 0) return [];
  // Görev BOYUT-ALT-SINIF (193+): kendi boyunda yürüyen büyük yaratığa saldırı büyük gövdesiyle ölçülür (küçülerek kaçılmaz).
  if (mover0.dar !== undefined) state = { ...state, combatants: { ...state.combatants, [moverId]: { ...mover0, size: mover0.dar } } };
  // Kuyruk 19 (canavar Flyby): uçarken erişimden çıkması fırsat saldırısı doğurmaz.
  if (mover0.traits?.includes('flyby') && isAirborne(mover0)) return [];
  // Kuyruk 19 (Deer, Rat Agile): erişimden çıkması fırsat saldırısı doğurmaz.
  if (mover0.traits?.includes('agile')) return [];
  // Kuyruk K54 (Çevik İhtiyar vb.): süren etkide `noProvoke` (sürüm 25+).
  if (mover0.effects?.some((e) => e.noProvoke) && ruleVersion(state) >= 25) return [];
  // Görev METIN-DUZELT PR B (201+): eşyanın sürekli gücü (Son Kaçış).
  if (firsatsizGecis(state, mover0)) return [];
  const events: BattleEvent[] = [];
  let current = state;
  for (const id of state.order) {
    const mover = current.combatants[moverId] as Combatant;
    if (mover.hp <= 0) break;
    const o = current.combatants[id];
    // Addled (Open Hand Technique; Görev P-Monk): sonraki turunun başına dek fırsat saldırısı yapamaz.
    if (!o || o.side === mover.side || o.civilian || !able(o) || o.economy.reaction || o.conditions.includes('Addled') || o.effects?.some((e) => e.noOpportunity)) continue;
    // Görev KARAR104 (A2): yapışan, yapıştığı hedefle birlikte hareket eder (fırsat saldırısı yok).
    if (mover.effects?.some((e) => e.attachedBy === o.id) && karar104On(current)) continue;
    // CUGGUL-KAYIT (181+): sakin Cuggul fırsat saldırısı yapmaz.
    if (sakinCuggul(current, o)) continue;
    const melee = meleeOf(o);
    if (!melee) continue;
    if (step) {
      if (!leavesReach(current, o, mover, melee.reachFt, step.from, step.to, step.fromAlt, step.toAlt)) continue;
      // Kuyruk K74 (sürüm 75+): Truesight menzilindeki gizlenmiş yürüyen görülür.
      if (hiddenTo(current, o, mover) || !canSee(current, o, mover)) continue;
    } else if (state.map || heightOf(current, o) !== heightOf(current, mover) || hiddenTo(current, o, mover)) {
      continue;
    }
    // Erişim (zarsız) denetlenir, sonra karar (Görev R1): oyuncuya sorulabilir; tepki saldırıdan önce harcanır
    // (tek yer: `reactionUsed`).
    const atk = melee.option ? undefined : o.attacks[melee.attackIndex ?? 0];
    const reachable = checkReach(current, o, mover, melee.option ? optionReach(melee.option) : monsterAttackReach(atk as NonNullable<typeof atk>));
    // Görev B95-B (97+): Sneak Attack verebilen silahlı fırsat saldırısında Cunning Strike seçenekleri.
    const oaCunning = sinif97On(current) && melee.option && o.sneakAttackDice > 0 ? cunningOptions(o).options.filter((x) => !cunningProblem(o, [x])) : [];
    // Görev BICIM-KALAN (227+): yapışık biçimin yapamayacağı saldırı için tepki sorulmaz.
    const yapisik = !!melee.option?.beast && bicim227On(current) && attachBlock(current, o, mover, melee.option.beast.attack) !== null;
    const asked = reachable.ok && !yapisik && canReact(o) ? askOpportunity(o, moverId, rng, oaCunning) : false;
    if (!asked) continue;
    const spent = reactionUsed(o, { id: OPPORTUNITY, name: 'Opportunity Attack' }, 'leave', moverId);
    const ready = applyEvents(current, [spent]);
    const attacker = ready.combatants[o.id] as Combatant;
    let ret = false;
    const vur = (_id: string, z: Rng): BattleEvent[] => {
      const r = melee.option ? weaponAttackEvents(ready, attacker, mover, melee.option, z, true, false, asked.cunning ? { cunning: asked.cunning } : {})
        : monsterAttackEvents(ready, attacker, mover, melee.attackIndex ?? 0, z, true);
      ret = !r.ok;
      if (!r.ok) return [];
      return melee.option ? r.events : r.events.map((e) => (e.type === 'attack_resolved' ? { ...e, opportunity: true } : e));
    };
    // 174+: Sanctuary türü koruma fırsat saldırısında da (yürüyen tetikleyen olduğu için yeni hedef yok; tepki harcanır).
    const r = { events: melee.option || !atk?.save ? korumaliVurus(ready, attacker.id, mover.id, rng, vur) : vur(mover.id, rng) };
    if (ret) continue;
    events.push(spent, ...r.events);
    current = applyEvents(ready, r.events);
    // Kuyruk P9: fırsat saldırısı sonrası kancaları (ek paket `firsatSaldirisi`).
    const follow = afterOpportunityEvents(current, o.id, moverId, r.events, rng);
    events.push(...follow);
    current = applyEvents(current, follow);
  }
  return events;
}

// ---------------------------------------------------------------- Spirit Guardians

/** Yayılımı olan büyünün yarıçapı (altıgen); yoksa null. */
function auraRadius(c: Combatant, s: HexScaleSrc): number | null {
  const spell = spellOf(c.concentration?.spell);
  if (spell?.mechanics.lingering !== 'aura') return null;
  return Math.floor(ftToHex(spell.area?.sizeFt ?? 15, s));
}

/** Bu yaratığı etkileyen yayılımların büyücüleri (büyücünün düşmanları etkilenir). */
export function hostileAuras(state: BattleState, victim: Combatant): Combatant[] {
  return Object.values(state.combatants).filter((c) => c.side !== victim.side && c.hp > 0 && auraRadius(c, state) !== null);
}

/** Yaratık (verilen yerde) büyücünün yayılımının içinde mi. Haritasız: aynı yükseklik. */
export function inAura(state: BattleState, caster: Combatant, victimAt: Offset | null, victim: Combatant, casterAt = caster.pos): boolean {
  const r = auraRadius(caster, state);
  if (r === null) return false;
  if (!state.map) return heightOf(state, caster) === heightOf(state, victim);
  // MESAFE-GOVDE-2 (166+ ince ızgara): yayılım gövdeden gövdeye.
  return !!victimAt && !!casterAt && uzak166(state, { ...victim, pos: victimAt }, { ...caster, pos: casterAt }) <= r;
}

/** Yayılımın içinden geçmek: hız yarıya iner (altıgen maliyeti iki katı). */
export function auraSlows(state: BattleState, mover: Combatant): (h: Offset) => boolean {
  const casters = state.map ? hostileAuras(state, mover).filter((c) => c.pos) : [];
  return (h) => casters.some((c) => inAura(state, c, h, mover));
}

/**
 * Yayılım save'i: WIS, başarısızsa 3d8 radiant (slot seviyesi 3'ün üstündeki her seviye +1d8),
 * başarılıysa yarısı. Yaratık turda yalnızca bir kez save yapar.
 */
export function auraSave(state: BattleState, caster: Combatant, victim: Combatant, rng: Rng): BattleEvent | null {
  const conc = caster.concentration;
  const spell = spellOf(conc?.spell);
  const turn = turnKey(state);
  if (!conc || !spell || !isTargetable(victim) || victim.hp <= 0 || conc.auraHits?.[victim.id] === turn) return null;
  const m = spell.mechanics;
  const ability = m.save ?? 'wis';
  const env = getEnvironment(state.environmentId);
  const reasons = environmentSources(env, `${caster.casterTag} ${spell.name} ${spell.text}`.toLowerCase());
  const mode = invertMode(combineModes(reasons));
  const dc = (caster.spellSaveDc ?? 0) + hedefDcEk(caster, victim);
  const save = resolveSave({ extra: saveDice(victim, ability), modifier: victim.saves[ability], dc, mode: saveMode(mode, victim, ability) }, rollTag(rng, { by: victim.id }));
  const base = /^(\d+)d(\d+)$/.exec(m.damage ?? '3d8');
  const count = Number(base?.[1] ?? 3) + upcastDiceCount(m, conc.slotLevel - spell.level);
  const dmg = rollDice(`${count}d${base?.[2] ?? 8}`, rollTag(rng, { kind: 'damage', by: caster.id }));
  const amount = saveDamage(victim, ability, save.success, dmg.total, !!m.halfOnSave);
  const adj = amount > 0 ? adjustDamage(amount, m.damageType, profileOf(victim)) : { amount: 0, note: null };
  const fx = damageEffects(tepkisiBitti(state, victim, save.extra), adj.amount, m.damageType ?? '', false, rng);
  return {
    type: 'save_resolved', actorId: caster.id, targetId: victim.id, label: spell.name, ability, dc,
    mode, reasons: reasons.map((r) => r.reason), d20: save.d20?.rolls ?? [], natural: save.d20?.kept ?? null,
    total: save.total, success: save.success, damageRolls: dmg.rolls, rawDamage: dmg.total, appliedDamage: adj.amount,
    damageType: m.damageType ?? '', damageNote: adj.note, targetHpAfter: fx.hpAfter, conditionsAdded: [], effects: fx.effects,
    aura: { casterId: caster.id, turn }, ...(save.extra ? { bonusDice: save.extra } : {}),
  };
}

/** Olayları sırayla üretip uygular (her biri önceki durumu görür). */
function chain(state: BattleState, make: Array<(s: BattleState) => BattleEvent | null>): { state: BattleState; events: BattleEvent[] } {
  let current = state;
  const events: BattleEvent[] = [];
  for (const f of make) {
    const e = f(current);
    if (!e) continue;
    events.push(e);
    current = applyEvents(current, [e]);
  }
  return { state: current, events };
}

/**
 * Yürüyüşün bir adımında yayılım: yürüyen bir yayılıma girerse save; yürüyen büyücüyse
 * yayılımı yeni giren düşmanlar save yapar. `state` içinde yürüyen artık `to`dadır.
 */
export function auraStepEvents(state: BattleState, moverId: string, from: Offset | null, to: Offset | null, rng: Rng,
  heightFrom?: number): BattleEvent[] {
  const mover = state.combatants[moverId];
  if (!mover) return [];
  const makers: Array<(s: BattleState) => BattleEvent | null> = [];
  const beforeIn = (caster: Combatant) => (state.map
    ? inAura(state, caster, from, mover)
    : heightFrom === heightOf(state, caster));
  for (const caster of hostileAuras(state, mover)) {
    if (inAura(state, caster, to, mover) && !beforeIn(caster)) {
      makers.push((s) => auraSave(s, s.combatants[caster.id] as Combatant, s.combatants[moverId] as Combatant, rng));
    }
  }
  if (auraRadius(mover, state) !== null) {
    for (const v of Object.values(state.combatants)) {
      if (v.side === mover.side || !isTargetable(v) || v.hp <= 0) continue;
      const nowIn = inAura(state, mover, v.pos, v, to);
      const wasIn = state.map ? inAura(state, mover, v.pos, v, from) : heightFrom === heightOf(state, v);
      if (nowIn && !wasIn) makers.push((s) => auraSave(s, s.combatants[moverId] as Combatant, s.combatants[v.id] as Combatant, rng));
    }
  }
  const legacy = chain(state, makers).events;
  // Kuyruk K53 S5: veriden auraların giriş tetikleri (yürüme, itme, ışınlanma varışı aynı yoldan).
  const core = auraCoreOn(state) ? auraEnterEvents(legacy.length ? applyEvents(state, legacy) : state, moverId, from, to, rng) : [];
  return core.length ? [...legacy, ...core] : legacy;
}

/** Turunu yayılımın içinde bitiren yaratık save yapar. */
export function auraTurnEndEvents(state: BattleState, actor: Combatant, rng: Rng): BattleEvent[] {
  const makers = hostileAuras(state, actor)
    .filter((caster) => inAura(state, caster, actor.pos, actor))
    .map((caster) => (s: BattleState) => auraSave(s, s.combatants[caster.id] as Combatant, s.combatants[actor.id] as Combatant, rng));
  return chain(state, makers).events;
}

// ---------------------------------------------------------------- Fighter

/** Action Surge: eylemini kullandıktan sonra bir eylem daha (turda bir kez). */
export function executeActionSurge(state: BattleState, actor: Combatant): CommandResult {
  const left = resourceLeft(actor, 'actionSurge');
  if (left <= 0) return fail('Action Surge kalmadı.');
  if (actor.economy.surged) return fail('Action Surge bu tur kullanıldı.');
  if (!actor.economy.action || actor.economy.attacksLeft > 0) return fail('Önce eylemini kullanmalısın.');
  const events: BattleEvent[] = [{ type: 'feature_used', actorId: actor.id, feature: 'actionSurge', remaining: left - 1 }];
  // Kuyruk K54c: İmparator Ferman: bir dosta da tek seferlik ek eylem.
  events.push(...edictEvents(applyEvents(state, events), actor));
  return { ok: true, state: applyEvents(state, events), events };
}

/** Second Wind: bonus eylem, 1d10 + savaşçı seviyesi HP. */
export function executeSecondWind(state: BattleState, actor: Combatant, rng: Rng): CommandResult {
  const left = resourceLeft(actor, 'secondWind');
  if (left <= 0) return fail('Second Wind kalmadı.');
  const roll = { total: healRoll(state, actor, `1d10+${resourceLevel(actor, 'secondWind')}`, rng, actor.id) };
  const hpAfter = applyHealing(actor.hp, actor.maxHp, roll.total);
  const events: BattleEvent[] = [
    { type: 'feature_used', actorId: actor.id, feature: 'secondWind', remaining: left - 1 },
    { type: 'healed', actorId: actor.id, targetId: actor.id, label: 'Second Wind', amount: hpAfter - actor.hp, targetHpAfter: hpAfter },
    // Tactical Shift (Görev F): SRD'de hemen yarı hızla fırsat saldırısı almadan hareket; yaklaşık: tur sonuna dek Disengage.
    ...(hasTrait(actor, 'tactical-shift') ? [shiftGrant(state, actor)] : []),
  ];
  return { ok: true, state: applyEvents(state, events), events };
}

// ---------------------------------------------------------------- konsantrasyonu sürdürme

/** Spiritual Weapon gücünün hedefin yanında duracağı altıgen: eski yerine en yakın komşu. */
export function weaponHexNear(state: BattleState, target: Combatant, from: Offset | null | undefined): Offset | undefined {
  if (!state.map || !target.pos) return undefined;
  const size = { cols: state.map.tiles[0]?.length ?? 0, rows: state.map.tiles.length };
  // MESAFE-GOVDE-3 (169+ ince ızgara): hedefin gövdesinin yanındaki altıgenler.
  const around = govde169On(state) ? cevre166(state, target, target.pos, 1, size).filter((h) => uzak166(state, target, h) === 1) : neighbors(target.pos, size);
  if (!from) return around[0];
  return [...around].sort((a, b) => distance(a, from) - distance(b, from))[0];
}

/**
 * Bonus eylemle konsantrasyon büyüsünü sürdürür (yapıldığı turdan sonraki turlarda):
 * Spiritual Weapon: güç 20 ft (4 altıgen) uçup yanındaki yaratığa yakın dövüş büyü saldırısı
 * yapar (1d8 + büyü modifier'ı force, slot seviyesi 2'nin üstündeki her seviye +1d8).
 * Hunter's Mark: işaretli hedef 0 HP'ye düştüyse işaret menzildeki yeni hedefe taşınır.
 */
export function executeFollowup(state: BattleState, actor: Combatant, targetId: string, rng: Rng): CommandResult {
  const durum0 = state;
  const conc = actor.concentration;
  // Kuyruk A6: sürüme göre mekanik (`a4`/`a6`; Conjure Fey ruhu sürüm 35+ güç gibi).
  const spell0 = spellOf(conc?.spell);
  const spell = spell0 ? { ...spell0, mechanics: mechanicsAt(state, spell0) } : undefined;
  if (!conc || !spell) return fail('Sürdürülecek bir konsantrasyon büyüsü yok.');
  let target = state.combatants[targetId];
  if (!target) return fail('Hedef bulunamadı.');
  if (target.id === actor.id) return fail('Kendini hedefleyemezsin.');
  if (!isTargetable(target) || target.hp <= 0) return fail('Hedef ayakta değil.');
  if (target.hidden && target.side !== actor.side && !knowsWhere(state, actor, target)) return fail(`${target.name} gizlenmiş: hedef alınamaz, önce Ara ile bulunmalı.`);

  if (spell.mechanics.kind === 'mark') {
    const marked = conc.targetId ? state.combatants[conc.targetId] : undefined;
    if (marked && marked.hp > 0) return fail(`İşaret yalnızca işaretli hedef (${marked.name}) 0 HP'ye düşünce taşınır.`);
    const r = checkReach(state, actor, target, spellReach(spell, actor));
    if (!r.ok) return r;
    const events: BattleEvent[] = [{ type: 'concentration_moved', actorId: actor.id, targetId: target.id }];
    return { ok: true, state: applyEvents(state, events), events };
  }

  if (spell.mechanics.lingering !== 'weapon') return fail(`${spell.name} bonus eylemle sürdürülmez.`);
  if (conc.turn === turnKey(state)) return fail(`${spell.name} sonraki turlarda sürdürülür.`);
  // Kuyruk A6: gücün/ruhun yer değiştirme menzili veride (`lingerMoveFt`; Spiritual Weapon 20 ft, Conjure Fey 30 ft).
  const reachHex = ftToHex(spell.mechanics.lingerMoveFt ?? 20, state) + 1;
  if (state.map && conc.pos && target.pos && uzak166(state, conc.pos, target) > reachHex) {
    return fail(`Hedef güce uzak: güç ${spell.mechanics.lingerMoveFt ?? 20} ft gidip yanındakine saldırır (${uzak166(state, conc.pos, target)} altıgen).`);
  }
  const m = spell.mechanics;
  const env = getEnvironment(state.environmentId);
  // Mekanik matris K03 (kullanıcı kararı, sürüm 83): Prone'un "saldıran 5 ft içinde" ölçüsü gücün yeni yerinden (SRD
  // "move the force up to 20 feet and repeat the attack against a creature within 5 feet of it").
  const sc = sightConditions(actor, target, state, true);
  const forceAt = matrisOn(state) && sc.proneWithin5 !== undefined ? weaponHexNear(state, target, conc.pos) : undefined;
  const sources = [
    ...environmentSources(env, `${actor.casterTag} ${spell.name} ${spell.text}`.toLowerCase()),
    ...attackSources({
      ...sc, ...(forceAt ? { proneWithin5: withinFiveFt(state, { ...actor, pos: forceAt, altitudeFt: target.altitudeFt } as Combatant, target, true) } : {}), ...attackCtx96(state, actor, target),
      attackerHeight: heightOf(state, target), targetHeight: heightOf(state, target), ranged: false, spell: true,
      targetAsleep: target.asleep === true,
    }),
    ...sonrakiAvantaj(actor),
  ];
  // Görev KUCUK-MOTOR 1 (198+): tepkiyle dezavantaj (güç yakın dövüş büyü saldırısı yapar).
  const dez = zarDezavantaji(state, actor, target, sources, { melee: true, ranged: false, label: spell.name }, rng);
  if (dez) { sources.push(dez.source); state = applyEvents(state, dez.events); target = state.combatants[target.id] as Combatant; }
  const mode = combineModes(sources);
  const d0 = parseDice(m.damage ?? '1d8');
  const count = d0.count + upcastDiceCount(m, conc.slotLevel - spell.level);
  const expr = `${count}d${d0.sides}${actor.spellMod >= 0 ? '+' : ''}${actor.spellMod}`;
  const res = resolveAttack(
    { attackBonus: actor.spellAttack ?? 0, targetAc: target.ac, mode, ...(nefsEtkisi(target)?.noCrit ? { noCrit: true } : {}), damage: expr, autoCritical: isAutoCritical(target.conditions, true), extra: [...attackDice(actor, true), ...hedefEkZarlari(state, actor, target)] },
    rollTag(rng, { by: actor.id }),
  );
  const raw = res.damage?.total ?? 0;
  const zihinPrev = zihinHitBegin(target.id);
  const adj = res.hit ? adjustDamage(raw, m.damageType, profileOf(target)) : { amount: 0, note: null };
  let bonus = res.hit ? hitExtras(state, actor, target, { mode, critical: res.critical }, rng) : { extras: [] as ExtraDamage[] };
  // Hedefin isabet tepkisi (Shield, Parry, Uncanny Dodge; Görev R1): güç yakın dövüş büyü saldırısı yapar.
  const hr = res.hit ? hitReactions(state, {
    attacker: actor, target, label: spell.name, total: res.total, ac: target.ac, critical: res.critical, melee: true, ranged: false,
    damage: adj.amount + bonus.extras.reduce((n, x) => n + x.applied, 0), damageType: m.damageType ?? '',
  }, rng) : null;
  zihinHitEnd(zihinPrev);
  const hit = hr ? hr.hit : res.hit;
  if (!hit) bonus = { extras: [] };
  const total = hit ? hr?.damage ?? 0 : 0;
  const fx = damageEffects(reactedTarget(state, target, hr?.events), total, m.damageType ?? '', res.critical, rng, undefined, vurusParcalari(raw, adj.amount, m.damageType, bonus.extras));
  const pos = weaponHexNear(state, target, conc.pos);
  const events: BattleEvent[] = [
    ...(pos ? [{ type: 'concentration_moved', actorId: actor.id, pos } as BattleEvent] : []),
    ...(hr?.events ?? []),
    {
      type: 'attack_resolved', actorId: actor.id, targetId: target.id, label: spell.name, mode,
      reasons: sources.map((s) => s.reason), d20: res.d20.rolls, natural: res.d20.kept, total: res.total,
      targetAc: hr?.ac ?? target.ac, hit, critical: hit && res.critical, fumble: res.fumble, damageRolls: hit ? res.damage?.rolls ?? [] : [],
      rawDamage: hit ? raw : 0, appliedDamage: total, damageType: m.damageType ?? '', damageNote: hit ? adj.note : null,
      targetHpAfter: fx.hpAfter, effects: fx.effects, ...(bonus.extras.length > 0 ? { extra: bonus.extras } : {}), ...buyuIsareti(state, bonus.traitTurns),
      ...(hr?.reacted ? { reacted: hr.reacted } : {}), ...(res.extra ? { bonusDice: res.extra } : {}),
    },
  ];
  // Kuyruk A6 (Conjure Fey): isabette süren durum (Frightened, büyücünün sonraki turunun başına dek).
  const ah = m.afterHit;
  if (hit && ah?.grants?.length && fx.hpAfter > 0) events.push({ type: 'effect_added', targetId: target.id, effect: { id: spell.srd, name: spell.name, sourceId: actor.id,
    grants: ah.grants, untilSourceTurn: true, until: state.round + 1 } });
  // Hasar alanın tepkisi: güç büyücünün değil, uzaktaki büyücü 60 ft içindeyse Hellish Rebuke ona gider.
  if (dez && !hit) events.push(...dez.kacinca);
  if (hit) events.push(...buyuIsabetEvents(applyEvents(state, events), actor.id, target.id, { melee: true, ranged: false }, rng));
  events.push(...afterAttackReactions(applyEvents(state, events), actor.id, target.id, hr, { melee: true, damageType: m.damageType ?? '', dealt: total }, rng));
  return finish(durum0, [...(dez?.events ?? []), ...events]);
}

export { withPos };

// ---------------------------------------------------------------- tepki saldırıları (Görev R1)

/** Saldıranın en iyi yakın dövüş saldırısının (ya da adı verilen canavar saldırısının) erişimi. */
function strikeReach(a: Combatant, attack?: string): { option?: AttackOption; index?: number; reach: ReturnType<typeof optionReach> } | null {
  if (attack) {
    const index = a.attacks.findIndex((x) => x.name === attack);
    const atk = a.attacks[index];
    return atk ? { index, reach: monsterAttackReach(atk) } : null;
  }
  const m = meleeOf(a);
  if (!m) return null;
  const atk = m.option ? undefined : a.attacks[m.attackIndex ?? 0];
  return m.option ? { option: m.option, reach: optionReach(m.option) } : atk ? { index: m.attackIndex ?? 0, reach: monsterAttackReach(atk) } : null;
}

// Retaliation ve Riposte'un saldırısı (reactions.ts saldırı modüllerini içe aktarmaz).
registerStrikes({
  can: (s, attackerId, targetId, option) => {
    const a = s.combatants[attackerId];
    const t = s.combatants[targetId];
    const how = a ? (option ? { reach: optionReach(option) } : strikeReach(a)) : null;
    return !!a && !!t && !!how && able(a) && isTargetable(t) && checkReach(s, a, t, how.reach).ok;
  },
  strike: (s, attackerId, targetId0, rng0, attack, koruma) => {
    const vur = (targetId: string, rng: Rng): BattleEvent[] => {
    const a = s.combatants[attackerId];
    const t = s.combatants[targetId];
    // KANCA-122: paketin kendi saldırı seçeneği (Tek Atım).
    if (a && t && attack && typeof attack === 'object') { const r = weaponAttackEvents(s, a, t, attack, rng); return r.ok ? r.events : []; }
    const how = a ? strikeReach(a, attack as string | undefined) : null;
    if (!a || !t || !how) return [];
    const r = how.option ? weaponAttackEvents(s, a, t, how.option, rng) : monsterAttackEvents(s, a, t, how.index ?? 0, rng);
    return r.ok ? r.events : [];
    };
    // 174+: Sanctuary türü koruma her kayıtlı saldırıda sorulur (yalnız kurtarma attıran canavar saldırısı hariç).
    const a0 = s.combatants[attackerId];
    const how0 = a0 && typeof attack !== 'object' ? strikeReach(a0, attack) : null;
    if (how0?.index !== undefined && a0?.attacks[how0.index]?.save) return vur(targetId0, rng0);
    return korumaliVurus(s, attackerId, targetId0, rng0, vur, koruma);
  },
});

// Kuyruk K71c: dikey harekette (uçarak yükselip alçalma) fırsat saldırısı (döngüsüz kayıt).
registerVerticalOpportunity(opportunityAttacks);

/**
 * Görev B95-B (97+, SRD 5.2.1 s. 50–51): Stunning Strike "a Monk weapon or an Unarmed Strike" (zırh şartı yok), Quivering Palm
 * (bizim alt sınıf metni) yalnız Unarmed Strike. Monk silahı: basit yakın dövüş ya da Light özellikli martial yakın dövüş silahı.
 */
function monkHitFlags(option: AttackOption): { unarmed?: true; monkWeapon?: true } {
  if (option.weaponId === 'unarmed-strike') return { unarmed: true };
  const w = WEAPON_LIST.find((x) => x.id === silahTabani(option.weaponId ?? ''));
  return w && !w.ranged && (w.category === 'simple' || (w.category === 'martial' && w.light)) ? { monkWeapon: true } : {};
}

/**
 * Görev B95-B (97+, SRD 5.2.1 s. 61–62 Sneak Attack "the attack uses a Finesse or a Ranged weapon"): fırlatılan yakın dövüş silahı
 * (Javelin, Handaxe) menzilli saldırı olsa da Ranged silah değildir; Finesse değilse Sneak Attack almaz.
 */
function thrownMelee97(state: BattleState, weapon: AttackOption): boolean {
  if (!sinif97On(state) || !weapon.weaponId) return false;
  const w = WEAPON_LIST.find((x) => x.id === silahTabani(weapon.weaponId as string));
  return !!w && !w.ranged;
}
