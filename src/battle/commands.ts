/**
 * İstekleri (komutları) doğrular ve çözümler: kim neyi yapabilir, zarlar, kurallar.
 * Sonuç olarak olaylar üretir. Bu kod "yetkili" tarafta (GM'in cihazı veya sunucu) çalışır.
 */
import { executePlaceTrap, tuzakTurBasiTas } from './ornekTuzak';
import { bagliSilah } from './yeniImzaCore';
import { diveProblem, executeDive } from './dalis';
import { hexToFt } from '../rules/hexScale';
import { buyuAdiYaz, buyuKapsamiAc, buyuKapsamiKapat, buyuYeriYaz } from './buyuKapsam';
import { ilkBuyuDezavantaji, okulDezleri } from './paket/core';
import { spellBaseLevel, spellImmuneFilter } from './bossSavunma';
import { yutmaSuzgeci } from './yutma';
import { buyuYasak } from './glarginCore';
import { resourceLevel } from './classLevel';
import { executeJumpDown } from './drop';
import { annotateSaveWhy } from './saveWhy';
import { executeAirMove } from './airMove';
import { beadAfterEvents, beadTurnEndEvents, executeBeadTouch } from './bead';
import { distance } from '../rules/hex';
import { exhaustionGain } from './deathWard';
import { commandEndHookEvents, turnEndHookEvents, turnStartHookEvents } from './turnHooks';
import { auraOwnerTurnEvents, auraTriggerEvents } from './auraCore';
import { executeDismount, executeMount, riderCleanup } from './mounted';
import { lavCleanup } from './lav';
import { controlledCommandProblem, controlledMountOf, controlledNow, ridMountIds } from './binekMb2';
import { binekMb2On } from './binekMb2Surum';
import { binek223On } from './binek223Surum';
import { binekMb3On, binekOn } from './binekSurum';
import { climbs, fliesOrHovers } from './flight';
import { olumDez218 } from './etki218';
import { stairsAt } from './stand';
import { inWater } from './underwaterCore';
import { brutalOptions } from './brutal';
import { executeShiftMove, featuresOn } from './shift';
import { executeInitiativeSwap } from './alert';
import { executeSteedAction } from './steed';
import { capstoneStartEvents, executeSuperiorDefense } from './capstones';
import { executeFamiliarOrder, executeFamiliarStrike, executeGaze, familiarOrdered, protectorsGiftEvents } from './chainPact';
import { executeCommandSummons } from './summons';
import { executeSphereCarry, executeSphereRoll } from './sphere';
import { executeTelekinesis, telekinesisOn, telekinesisTurnEndEvents } from './telekinesis';
import { executeWildsUse, wildsAfterEvents, wildsRoundEvents } from './wilds';
import { selfRestorationEvents } from './classTraits';
import { executeHighlandsUse, highlandsAfterEvents, highlandsRoundEvents } from './highlands';
import { desertRoundEvents } from './desert';
import { lairEvents, legendaryEvents, legendaryRefreshEvents } from './boss';
import { registerLegendaryCaster } from './castHook';
import { swallowBlockedAttack } from './swallow92';
import { ws92On } from './ws92Surum';
import { karar101On } from './karar101Surum';
import { dropProneEvents, grappleHands, releaseGrappleEvents, shieldToggleProblem } from './karar101';
import { anyTurnEndEvents, reactionTurnEndEvents, executeMonsterAbility, monsterAfterEvents, monsterTurnEvents, abilitiesOf } from './monsterAbilities';
import { concealed } from './hiddenObjects';
import { waterDecayEvents } from './waterDecay';
import { weatherRoundEvents } from './havaTur';
import { collapseFallEvents, executeClimb } from './climb';
import { executeFissureClimb, executeFissurePlace, fissureClimbApplies, fissureOpenEvents } from './fissure';
import { quakeTurnEndEvents } from './quake';
import { dragEvents, executeEscapeGrapple, executeStandUp, grappleCleanup, needsStand, standUpEvents } from './grapple';
import { DODGE, dotEvents, executeDodge, executeHelp, timedCondition, timerEvents } from './durations';
import { MOVE_ONLY_COMMANDS, speedZero, type Height } from '../rules/conditions';
import { checkBase, ruleVersion, srdConditions } from './ruleVersion';
import { rollD20, rollDie, rollTag, type Rng } from '../rules/dice';
import { civilianLook } from './civilianLooks';
import { playerThrowObject, throwObject } from './objectMotion';
import { canControl, checkActor, currentActorId, fail, finish, isTargetable, nextActor, retreatedLoser, winnerOf, type CommandResult } from './common';
import {
  auraStepEvents, auraTurnEndEvents, executeActionSurge, executeFollowup, executeSecondWind, opportunityAttacks,
  weaponAttackEvents,
} from './features';
import { executeMonsterAttack, executeMultiattack } from './monsters';
import { executeJump, executeMove, executePlace, executeStartBattle } from './movement';
import { executeHide, executeSearch, noticeEvents, revealEvent, attackRevealEvents, supremeSneakEndEvents } from './stealth';
import { executeDistract } from './distract';
import { executeUseItem } from './items';
import { executeCallCompanion, executeCompanionPermission, executeRecallCompanion } from './duduk';
import { executeSkillCheck } from './checks';
import { economyCost, isReactionSpell, turnKey, oneEconomyText, oneEconomyUsed } from './economy';
import { MAX_EXHAUSTION, exhaustionD20Penalty } from '../rules/exhaustion';
import { cunningProblem, hasTrait, hordeProblem } from './classTraits';
import { executeMapTrigger, roundStartMapEvents, turnEndMapEvents, turnStartMapEvents } from './maprules';
import { executeAttackGate, executeEscape, executeGate, executePull } from './mapcommands';
import { dispelEvilSpellOf, executeCast, executeDispelEvil, executeFireStored, executeRepeat, executeStride, executeZoneShift, strideSpellOf } from './spells';
import { spells } from '../data';
import { executeGrapple, executeShove, punchAndGrabReady } from './forced';
import { dragonRoundEvents, dragonWakeAfter, executeRouse, executeWakeDragon } from './dragon';
import { executeRage, executeReckless, rageTurnEndEvents } from './rage';
import { executeUseFeature } from './divine';
import { executeBonusStrike, executeFocusAction, executeStunningStrike, metabolismEvents } from './martial';
import { executeOffhandAttack } from './offhand';
import { reactionRechargeEvents, turnStartReactions } from './reactions';
import { effectTurnEndEvents, effectTurnStartEvents } from './effects';
import { tarafKilidiEvents } from './tarafKilidi';
import { soyTurnStartEvents } from './soyEtki';
import { celestialTurnEndEvents, celestialTurnStartEvents } from './celestial';
import { glideTurnEndEvents, glideTurnStartEvents } from './flightPrim';
import { ruzgarRoundEvents, ruzgarTurSonu } from './ruzgar225';
import { stormStageEvents } from './stormStage';
import { detachSelfEvents } from './attach';
import { casterEndZoneEvents, casterTurnZoneEvents, movableZoneOf, repelPushEvents, zoneDriftEnterEvents, zoneDriftEvents, zoneTurnEvents } from './zones';
import { bondEvents, curseSpellEvents, sanctuaryCheck } from './wards';
import { sanctuaryMenzilOn } from './sanctuaryMenzilSurum';
import { askChoice } from '../rules/choice';
// Kuyruk S1: büyücüye bağlı alanlar (komut sonu kancası).
import './anchorZones';
import { danceCleanupEvents } from './danceLights';
import { executeVerticalMove } from './altitude';
import './hiddenZones';
// Kuyruk K73c: su altı nefes ve sudan çıkış (komut sonu kancası, sürüm 64+).
import './underwater';
// Görev KARAR104-KALAN: likantrop dönüşümü (komut sonu kancası, sürüm 104+).
import './lycanthrope';
// Görev KATALOG-F0: yarı can fazı (komut sonu kancası, sürüm 107+).
import './faz2';
import './katalog109';
import './katalog109Alan';
import { executeDropItem, executePickUp, unconsciousDropEvents } from './heldItems';
import { allyStoredOwner } from './paket/p11cast';
import { yaylimSpent } from './paket/p122';
import { executeDropBlade } from './s2spells';
import { spendSlot } from './slots';
import { heldFollow, mechanicsAt } from './spellVersion';
import { executeFontOfMagic } from './sorcerer';
import { blessingEvents, executeEldritchSmite } from './warlock';
import { superiorInspirationEvents } from './bard';
import { evergreenEvents, executeWildResurgence, executeWildShape, shapeCleanup } from './druid';
import { executePossessionLeave, executeSetupWard, hallowSyncEvents, possessionCleanup, possessionCommandProblem, setupWardOf, wardTeleportEvents } from './possession';
import { executeMindJump, executeMindReturn, mindOpeningEvents, zihinCleanup, zihinCommandProblem, zihinGate } from './zihinAtlama';
import { yeniImzaStartEvents } from './yeniImza';
import './kozmik5';
import { nefsDonusleri, nefsSavasi } from './nefs';
import './cuggul';
import { cagirmaTurBasi } from './cagirma';
import { suzulmeTurBasi, suzulmeTurSonu } from './suzulme';
import { cagirOn } from './cagirSurum';
import { yakindaOn } from './yakindaSurum';
import { zihinHitReset } from './zihinCore';
import { yukKorumaEvents } from './yukKoruma';
import { esyaOlaylari } from './esyaOlay201';
import { esyaOlaylari209 } from './esyaOlay209';
import { kendiMerkezinde } from './esya201';
import { poolCreateEvents, poolSyncEvents } from './hpPool';
import { executeSetupSummon, executeSummonMove, summonCleanup } from './summons';
import { carryCleanupEvents, executeSetObjectWeight } from './nesneAgirlik';
import { executeBreathWeapon } from './areaAttack';
import { SURFACES, surfaceEvent, surfaceReactionEvents } from './surfaces';
import { globalRule } from './ruleControl';
import { executeChangeFloor } from './floors';
import { surfaceMixEvents, windDriftEvents } from './surfaceMix';

/** Kuyruk 18 H3: Tactical Master'ın seçebildiği ustalıklar. */
const TACTICAL: readonly string[] = ['push', 'sap', 'slow'];
import { executeAttackObject, executeObjectUse, executePlaceObject, objectAreaEvents } from './objects';
import { caveDiscoveryEvents, executeForestUse, forestAfterEvents, forestRoundEvents } from './forest';
import { greaseAfterEvents } from './ignite';
import { fireSpreadRoundEvents, hexResolverOn, resolveCommandEffects } from './hexResolver';
import { applyEvents, olayBellegiAc, olayBellegiKapat, speedHexes } from './reduce';
import { mcCastView } from './mc3';
import { yuruyenGorunum } from './boyut';
import { goalEvents } from './goals';
import { executeRally, moraleAfterEvents, moraleStartEvents } from './morale';
import { yoldasStartEvents, yoldasZaferEvents } from './yoldas179';
import { alarmEvents, executeAlarmGroup, formGroupsEvent, patrolEvents, patrolOf } from './alarm';
import { resourceLeft, type BattleEvent, type BattleState, type Combatant, type Command, type CommandContext } from './types';
import type { RolledExtra } from '../rules/attack';
import { executeReady } from './ready';
import { registerReadyCast, registerReadyChain } from './moduleHooks';
import { finishCheck, omuzTepkisi } from './effectDice';
import { checkMode, skillBonus } from '../rules/skills';
import { beceriSrdOn } from './beceriSrdSurum';
import { helpBase, helpFor, helpUsed } from './helpCheck';
import { genel96On } from './genel96Surum';
import { te99On } from './te99Surum';
import { heroic112On } from './heroic112Surum';
import { executeSurrender, executeSurrenderFate } from './teslim';
import { teslimOldu } from './teslimSurum';
import { tepki184On } from './tepki184Surum';
import { executeBridgeCatch, executeGateGmOpen, executeGateLift, executeGatePick, gateRoundEvents } from './kaleKapi';
import { bumerangProblem, bumerangThrowEvents } from './bumerang';
import type { AttackOption } from './types';
import { uzak166 } from './mesafe166';

/** Görev BUMERANG PR 1 (147+): nesne/kapı saldırısında atılan bumerang uçuşa geçer (savaş bitişinden önce kaydedilir). */
function withBumerangThrow(state: BattleState, actor: Combatant, option: AttackOption, r: CommandResult): CommandResult {
  if (!r.ok) return r;
  const ev = bumerangThrowEvents(state, actor, option);
  if (!ev.length) return r;
  const at = r.events.findIndex((e) => e.type === 'battle_finished');
  const events = at < 0 ? [...r.events, ...ev] : [...r.events.slice(0, at), ...ev, ...r.events.slice(at)];
  return { ok: true, events, state: applyEvents(r.state, ev) };
}

export type { CommandResult } from './common';
export { canControl, currentActorId } from './common';

/** Görev B1: saldırı ve büyü komutları (Gaseous Form'da yasak). */
// Kuyruk 19: efsanevi büyüler (boss.ts) büyü yolunu kullanır.
registerLegendaryCaster((s, a, cmd, rng) => {
  const r = executeCast(s, a, cmd, rng);
  // Görev UC-ALT-SINIF (228+, Glargin): canavarın eylemsiz büyüsü de yutulur.
  const yutulan = r.ok ? yutmaSuzgeci(s, cmd, r.events) : null;
  return yutulan ? finish(s, yutulan) : r;
});

const NO_ATTACK_COMMANDS: string[] = ['attack', 'offhand_attack', 'bonus_strike', 'monster_attack', 'multiattack', 'cast_spell', 'spell_followup', 'breath_weapon'];

/** Sırası gelen yaratığın tur başı olayları: Recharge zarları ve yenilenme. */
function startOfTurnEvents(c: Combatant, rng: Rng): BattleEvent[] {
  const events: BattleEvent[] = [];
  if (c.life === 'dying') {
    // Ölüm save'i: 20 ayağa kaldırır (1 HP), 1 iki başarısızlık, 10+ başarı, altı başarısızlık.
    // Survivor (Champion; Görev F): avantajlı, 18–20 doğal 20 sayılır.
    // Beacon of Hope (Görev B1): ölüm save'i avantajlı.
    const survivor = hasTrait(c, 'survivor');
    // Kuyruk K53 S5: aura ölüm save dezavantajı; avantajla birlikte normal.
    // Mekanik matris B13 (sürüm 83+): Holy Aura "Advantage on all saving throws" ölüm save'ini de kapsar.
    const dsAdv = survivor || !!c.effects?.some((e) => e.deathSaveAdv) || !!c.auraDeathAdv || !!c.allyAura?.saveAdvAll;
    // KATALOG-GUC (218 verisi): Kumar Bedeli ölüm kurtarmasını da dezavantajlı kılar.
    const dsDis = !!c.auraDeathDis || olumDez218(c);
    const dsMode = dsAdv && dsDis ? 'normal' : dsAdv ? 'advantage' : dsDis ? 'disadvantage' : 'normal';
    const rolledSave = rollD20(dsMode, rollTag(rng, { kind: 'deathSave', by: c.id })).kept;
    let natural = survivor && rolledSave >= 18 ? 20 : rolledSave;
    // Bitkinlik (Görev S1): ölüm save'i de d20 Testi, −2 × seviye (doğal 20 ve 1 değişmez).
    let bonus = -exhaustionD20Penalty(c.exhaustion);
    // Görev B95-B (97+, SRD 5.2.1 s. 48 Indomitable "If you fail a saving throw"; ölüm save'i de save, s. 18): başarısız ölüm
    // save'i Fighter seviyesi eklenerek yeniden atılır (kaynak `indomitable`; olayda `bonusDice` harcar).
    let bonusDice: RolledExtra[] | undefined;
    if (natural !== 20 && (natural === 1 || natural + bonus < 10) && c.sinif97 && c.traits?.includes('indomitable') && resourceLeft(c, 'indomitable') > 0) {
      const again = rollD20(dsMode, rollTag(rng, { kind: 'deathSave', by: c.id })).kept;
      const nat2 = survivor && again >= 18 ? 20 : again;
      bonusDice = [{ label: 'Indomitable', die: 'd20', value: nat2 + resourceLevel(c, 'indomitable') - natural, resource: 'indomitable', holderId: c.id }];
      natural = nat2;
      bonus += resourceLevel(c, 'indomitable');
    }
    let successes = c.deathSaves.successes;
    let failures = c.deathSaves.failures;
    let outcome: 'success' | 'failure' | 'stable' | 'dead' | 'revived';
    if (natural === 20) {
      outcome = 'revived';
    } else {
      if (natural === 1) failures += 2;
      else if (natural + bonus >= 10) successes += 1;
      else failures += 1;
      outcome = failures >= 3 ? 'dead' : successes >= 3 ? 'stable' : natural !== 1 && natural + bonus >= 10 ? 'success' : 'failure';
    }
    events.push({
      type: 'death_save', actorId: c.id, natural,
      successes: Math.min(3, successes), failures: Math.min(3, failures), outcome, ...(bonusDice ? { bonusDice } : {}),
    });
  }
  // Heroic Rally (Survivor; Görev F): Bloodied (HP yarı ya da altı) ve ayaktaysa tur başında 5 + CON HP.
  if (hasTrait(c, 'survivor') && c.hp > 0 && c.hp <= Math.floor(c.maxHp / 2)) {
    const amount = Math.min(c.maxHp - c.hp, Math.max(0, 5 + c.modifiers.con));
    if (amount > 0) events.push({ type: 'healed', actorId: c.id, targetId: c.id, label: 'Survivor', amount, targetHpAfter: c.hp + amount });
  }
  // Recharge'lı tepkiler (Deflect Missile; Görev R1).
  events.push(...reactionRechargeEvents(c, rng));
  for (const index of c.rechargeUsed) {
    const need = c.attacks[index]?.recharge ?? 6;
    const d6 = rollDie(6, rollTag(rng, { kind: 'recharge', by: c.id }));
    events.push({ type: 'recharge_rolled', actorId: c.id, attackIndex: index, d6, recharged: d6 >= need });
  }
  if (c.regeneration > 0 && (c.hp > 0 || c.regenPending)) {
    // GEM-TAM Faz 2 (134): Omega kilidi (`noRegen`) yenilenmeyi engeller.
    if (c.regenBlocked || c.effects?.some((e) => e.noRegen)) {
      events.push({ type: 'regeneration', actorId: c.id, amount: 0, blocked: true, died: c.hp <= 0, hpAfter: c.hp });
    } else {
      // Canı doluysa yenilenecek bir şey yok: olay (ve günlük satırı) üretilmez.
      const amount = Math.min(c.regeneration, c.maxHp - c.hp);
      if (amount > 0) events.push({ type: 'regeneration', actorId: c.id, amount, blocked: false, died: false, hpAfter: c.hp + amount });
    }
  }
  return events;
}

let execDepth = 0;
/** Komutu çözer; komutu veren gizlenmişse ve komut onu ortaya çıkarıyorsa bunu da ekler. */
export function execute(state: BattleState, cmd: Command, ctx: CommandContext, rng: Rng): CommandResult {
  // Görev ZIHIN-ATLAMA-1: isabet kapsamı (`zihinCore.ts`) dış komutun başında sıfırlanır (istisnayla açık kalmışsa).
  if (execDepth === 0) { zihinHitReset(); olayBellegiAc(); }
  execDepth++;
  try {
    const r0 = executeOuter(state, kendiMerkezinde(state, cmd), ctx, rng);
    // Görev METIN-DUZELT PR B (201+): eşya güçlerinin kartında yazan kalan parçalar ("1 tur" süresi, ek etki; `esyaOlay201.ts`).
    const esya = r0.ok && execDepth === 1 ? esyaOlaylari(state, cmd, r0.events, rng) : null;
    const r1: CommandResult = esya ? { ok: true, events: esya, state: applyEvents(state, esya) } : r0;
    // Görev METIN-DUZELT PR F (209+): en yüksek can düşüşü, üç isabette itme, ilk büyüde biten bonus, işlemeyen etki.
    const esya2 = r1.ok && execDepth === 1 ? esyaOlaylari209(state, cmd, r1.events, rng) : null;
    const r: CommandResult = esya2 ? { ok: true, events: esya2, state: applyEvents(state, esya2) } : r1;
    // Görev HARIS-ESYA (180+): Use Magic Device: yük harcayan her eşya gücünde 1d6 = 6 ise yük harcanmaz.
    const korunan = r.ok && execDepth === 1 ? yukKorumaEvents(state, r.events, rng) : null;
    return korunan ? { ok: true, events: korunan, state: applyEvents(state, korunan) } : r;
  } finally { execDepth--; if (execDepth === 0) olayBellegiKapat(); }
}

function executeOuter(state: BattleState, cmd: Command, ctx: CommandContext, rng: Rng): CommandResult {
  // Görev MC3 (kural sürümü 105): çoklu sınıflı büyücünün büyüsü kendi sınıfının DC/saldırısıyla ve (`pact`) ayrı Pact
  // havuzundan: komut gölge durumda çalışır, olaylar gerçek duruma uygulanır (`mc3.ts`). Tek sınıfta doğrudan.
  const mc = mcCastView(state, cmd);
  // Görev BOYUT-ALT-SINIF (193+): kalıcı büyümüş yaratık (bineğiyle) kendi boyunda yürür; olaylar gerçek duruma uygulanır, vardığı yerde
  // sığıyorsa yine büyüktür.
  const dar = mc ? null : yuruyenGorunum(state, cmd);
  if (dar) {
    const r = executeBase(dar, cmd, ctx, rng);
    return r.ok ? { ok: true, events: r.events, state: applyEvents(state, r.events) } : r;
  }
  if (!mc) {
    const r = executeBase(state, cmd, ctx, rng);
    // Görev TESLIM (182+): sırası gelen düşman teslim olduysa turu hemen biter. MALEK-CAGIRMA (185+): sıra onun çağrısındaysa (sahibiyle
    // kayboldu) onunki de.
    if (cmd.type !== 'surrender' || !r.ok || r.state.status !== 'active') return r;
    const sira = r.state.combatants[currentActorId(r.state)];
    if (!teslimOldu(sira) && !(cagirOn(r.state) && sira?.summon?.gone)) return r;
    const son = executeBase(r.state, { type: 'end_turn', actorId: currentActorId(r.state) }, ctx, rng);
    return son.ok ? { ok: true, state: son.state, events: [...r.events, ...son.events] } : son;
  }
  if ('error' in mc) return fail(mc.error);
  const r = executeBase(mc.state, cmd, ctx, rng);
  if (!r.ok) return r;
  const events = mc.mapEvents(r.events);
  return { ok: true, events, state: mc.geri?.(r.state) ?? applyEvents(state, events) };
}

/** Görev BAGISIK-TEPKI: büyü komutunun kapsamı (yapan ve seviye) açıkken çalışır (`buyuKapsam.ts`). */
function executeBase(state: BattleState, cmd: Command, ctx: CommandContext, rng: Rng): CommandResult {
  if (cmd.type !== 'cast_spell' && cmd.type !== 'spell_followup') return executeInner(state, cmd, ctx, rng);
  const dezler = cmd.type === 'cast_spell' ? okulDezleri(state, cmd.actorId, cmd.spellName) : [];
  const once = buyuKapsamiAc(cmd.actorId, cmd.type === 'cast_spell' ? cmd.slotLevel ?? spellBaseLevel(cmd.spellName) : state.combatants[cmd.actorId]?.concentration?.slotLevel ?? null,
    cmd.type === 'cast_spell' && ilkBuyuDezavantaji(state, cmd.actorId), dezler.map((x) => x.id));
  buyuAdiYaz(cmd.type === 'cast_spell' ? cmd.spellName : state.combatants[cmd.actorId]?.concentration?.spell, cmd.type === 'cast_spell' ? cmd.choice : undefined);
  buyuYeriYaz(state.combatants[cmd.actorId]?.pos ?? undefined, hexToFt(1, state));
  try {
    const r = executeInner(state, cmd, ctx, rng);
    if (!r.ok || !dezler.length) return r;
    const son = dezler.filter((x) => r.state.combatants[x.id]?.effects?.some((e) => e.id === x.effectId))
      .map((x): BattleEvent => ({ type: 'effect_ended', targetId: x.id, effectId: x.effectId, name: x.name, reason: 'used' }));
    return son.length ? { ...r, state: applyEvents(r.state, son), events: [...r.events, ...son] } : r;
  } finally { buyuKapsamiKapat(once); }
}

/** Komutun ateş, soğuk ve yıldırımının zemine ve alandaki nesnelere yaptığı (tutuşan yağ, patlayan fıçı); hazırlanan büyünün ölçümü de kullanır (`ready.ts`). */
function zeminVeNesne(state: BattleState, evs: BattleEvent[], rng: Rng): { state: BattleState; events: BattleEvent[] } {
  let next = state;
  let events = evs;
  if (hexResolverOn(next)) {
    // Kuyruk K55 (sürüm 26): bütün yüzey tepkimeleri tek çözücüden (data/yuzey-etkilesimleri.json).
    const hex = resolveCommandEffects(next, events, rng).events;
    if (hex.length) { next = applyEvents(next, hex); events = [...events, ...hex]; }
  } else {
    // Görev Y1: yüzey tepkimeleri (tutuşma, buhar, donma, erime, patlama, suda yıldırım, söndürme).
    const surf = surfaceReactionEvents(next, events, rng);
    if (surf.length) { next = applyEvents(next, surf); events = [...events, ...surf]; }
    // Kuyruk 24c: ateşin değdiği gres tutuşur (Game Master mekaniği `greaseFlammable`, kural sürümü 5).
    const grease = greaseAfterEvents(next, events, rng);
    if (grease.length) { next = applyEvents(next, grease); events = [...events, ...grease]; }
    // Kuyruk 18b: yüzey × yüzey etkileşimleri (kural sürümü 15; data/yuzey-etkilesim.json).
    const mix = surfaceMixEvents(next, events, rng);
    if (mix.length) { next = applyEvents(next, mix); events = [...events, ...mix]; }
  }
  // Görev S2: alanlı hasar alandaki nesnelere (fıçı, sandık, kapı…).
  const objs = objectAreaEvents(next, events, rng);
  if (objs.length) { next = applyEvents(next, objs); events = [...events, ...objs]; }
  return { state: next, events };
}

function executeInner(state: BattleState, cmd: Command, ctx: CommandContext, rng: Rng): CommandResult {
  // Kuyruk S1: haritadan ayrılma, büyünün yapımıyla aynı yol (eylem, slot, hedef denetimi).
  // Hazırla (Ready): tutulan büyünün salınması yalnız motorun iç komutu (tepkiyle; `ready.ts`).
  if (cmd.type === 'cast_spell' && cmd.fromReady) return fail('Hazırlanan büyü yalnız tetikle salınır.');
  // Görev METIN-DUZELT PR B (201+): geri sekme yalnız kabuğun kendi yolundan (`katalog109.ts`).
  if (cmd.type === 'cast_spell' && cmd.sekti) return fail('Kendini hedefleyemezsin.');
  // Görev UC-ALT-SINIF (228+, Aç El): Glargin seviyeli büyü yapamaz.
  if (cmd.type === 'cast_spell' && buyuYasak(state, state.combatants[cmd.actorId], spellBaseLevel(cmd.spellName))) return fail('Aç El: seviyeli büyü yapamazsın.');
  if (cmd.type === 'retreat') return execute(state, { type: 'cast_spell', actorId: cmd.actorId, spellName: cmd.spellName, targetIds: cmd.targetIds, ...(cmd.slotLevel ? { slotLevel: cmd.slotLevel } : {}) }, ctx, rng);
  // Eylem ekonomisi: komut çalışmadan önce harcanabilir mi bakılır, başarılıysa harcanır
  // (olay, komutun olaylarının ardına eklenir; ikisi farklı alanları değiştirir).
  let spent: BattleEvent | null = null;
  const actor = 'actorId' in cmd && state.status === 'active' ? state.combatants[cmd.actorId] : undefined;
  if (actor && cmd.type !== 'skill_check' && cmd.type !== 'place') {
    const cost = economyCost(state, actor, cmd);
    if (!cost.ok) return cost;
    spent = cost.event;
  }
  // Görev CLERIC: Sanctuary: korunanı hedef alan saldıran önce WIS save; başarısızsa saldırı/büyü boşa gider.
  // Görev SANCTUARY-MENZIL (174+): önce komutun kendisi geçerli mi (kuru çalıştırma, sabit zar): menzil dışı saldırı korumaya ulaşmaz.
  const ret = sanctuaryMenzilOn(state) ? () => { const r = executeCommand(state, cmd, ctx, () => 0.5); return r.ok ? null : r.error; } : undefined;
  // Ekonomi harcamayan saldırı da (Horde Breaker) 174'ten beri sorulur; eskiden maliyeti olmayan komut korumayı atlıyordu.
  const sanct = spent || (actor && sanctuaryMenzilOn(state)) ? sanctuaryCheck(state, cmd, rng, ret) : null;
  if (sanct?.refused) return fail(sanct.refused);
  // Kuyruk S1 (sürüm 40, `retargetOnly`): save'i kaçıran hemen yeni bir hedef seçer (seçim istemi) ya da saldırı/büyü
  // boşa gider (eylem ve slot harcanır).
  const retargeted = sanct?.blocked && ruleVersion(state) >= 40 ? sanctuaryRetarget(state, cmd, ctx, rng, sanct.events) : null;
  if (retargeted && !retargeted.ok) return retargeted;
  // Kuyruk A6 (sürüm 35): başarısız Sanctuary save'inde eylem/saldırı harcanmaz (yeni hedef seçilir).
  if (!retargeted && sanct?.blocked && sanct.events.some((e) => e.type === 'sanctuary_save' && e.retarget)) spent = null;
  const result0 = retargeted ?? (sanct?.blocked ? finish(state, sanct.events) : executeCommand(state, cmd, ctx, rng));
  if (!result0.ok) return result0;
  // Görev BOSS-ATOLYESI (A2, 124+): büyü seviyesi bağışıklığı: karşı taraftaki bağışık yaratığa dokunan olaylar düşer.
  const immuneEvents = spellImmuneFilter(state, cmd, result0.events);
  // Görev UC-ALT-SINIF (228+, Glargin): başkasının büyüsünü yutma (aynı olay listesinde, dostun büyüsü dahil).
  const yutulan = yutmaSuzgeci(state, cmd, immuneEvents ?? result0.events);
  const result = yutulan ? finish(state, yutulan) : immuneEvents ? finish(state, immuneEvents) : result0;
  if (!result.ok) return result;
  let { state: next, events } = result;
  if (sanct && !sanct.blocked) { next = applyEvents(state, [...sanct.events, ...events]); events = [...sanct.events, ...events]; }
  if (spent) {
    // Görev KANCA-122 (122+): avantaj takası (paket Yaylım) yapıldıysa aynı eylemde bir ek saldırı.
    if (cmd.type === 'attack') spent = yaylimSpent(state, spent, events);
    next = applyEvents(next, [spent]);
    events = [...events, spent];
  }
  // Kuyruk A6 (sürüm 35): Bestow Curse hasar seçeneği save'li büyü hasarında da.
  const cursed = curseSpellEvents(next, events, rng);
  if (cursed.length) { next = applyEvents(next, cursed); events = [...events, ...cursed]; }
  // Uyuyan ejderha: komut onu uyandırdı mı (hasar, yanına girme, gürültü).
  const woke = dragonWakeAfter(state, next, events, cmd);
  if (woke) {
    next = applyEvents(next, [woke]);
    events = [...events, woke];
  }
  // Kuyruk K62-ACIK (sürüm 67+): Magic Circle'a ışınlanarak giren (tersinde çıkan) seçilen tür önce CHA save atar.
  const warded = wardTeleportEvents(next, events, rng);
  if (warded.length) { next = applyEvents(next, warded); events = [...events, ...warded]; }
  // Kuyruk K62 (sürüm 46): Delayed Blast Fireball boncuğu: büyü bitti / süre doldu → patlar (yüzey ve nesne işlemleri öncesi).
  const bead = beadAfterEvents(next, rng);
  if (bead.length) { next = applyEvents(next, bead); events = [...events, ...bead]; }
  ({ state: next, events } = zeminVeNesne(next, events, rng));
  // Kuyruk 24: Orman mekanikleri: devrilen ağaç, çöken köprü, tutuşan çadır, dağılan kemik yığını.
  const forest = forestAfterEvents(state, next, events, rng);
  if (forest.length) { next = applyEvents(next, forest); events = [...events, ...forest]; }
  // Kuyruk 29 K28b: yıkılan kazan, eriyen buz mühür.
  const wildsAfter = wildsAfterEvents(state, next, events);
  if (wildsAfter.length) { next = applyEvents(next, wildsAfter); events = [...events, ...wildsAfter]; }
  // Görev K26: donmuş şelale, heykelin gizli nişi.
  const highAfter = highlandsAfterEvents(state, next, events);
  if (highAfter.length) { next = applyEvents(next, highAfter); events = [...events, ...highAfter]; }
  // Kuyruk 24d: mağara keşfi hane tabanlı (uçan, ışınlanan dahil).
  const found = caveDiscoveryEvents(next);
  if (found.length) { next = applyEvents(next, found); events = [...events, ...found]; }
  // Kuyruk 26: uçuruma dönen zemindeki yaratık düşer (yükseklik katmanı, düşme hasarı anahtarı).
  const sunk = collapseFallEvents(next, events, rng);
  if (sunk.length) { next = applyEvents(next, sunk); events = [...events, ...sunk]; }
  // Yakalama: yakalayan yürüdüyse yakaladığını sürükler; sonra biten yakalamalar (yakalayan düştü, uzaklaştı).
  const dragged = dragEvents(state, next, events, rng);
  if (dragged.length) { next = applyEvents(next, dragged); events = [...events, ...dragged]; }
  // Kuyruk 19: Antilife Shell: büyücü auranın içine bir yaratık sokarsa büyü biter.
  const shell = repelPushEvents(state, next);
  if (shell.length) { next = applyEvents(next, shell); events = [...events, ...shell]; }
  const loose = grappleCleanup(next);
  if (loose.length) { next = applyEvents(next, loose); events = [...events, ...loose]; }
  // Çağrılmış yaratıklar (Görev R3): 0 HP, konsantrasyon, sahibin ölümü ya da süre bitince kaybolur.
  // Kuyruk 19 (Mounted Combat): bineği düşen binici.
  const fell = globalRule(next, 'srdK19') ? riderCleanup(next, rng, state, events) : [];
  if (fell.length) { next = applyEvents(next, fell); events = [...events, ...fell]; }
  // Kuyruk 19: ölüm patlaması, yutulanlar, Hydra başları, Misty Escape.
  const mon = monsterAfterEvents(next, rng, events);
  if (mon.length) { next = applyEvents(next, mon); events = [...events, ...mon]; }
  // Kuyruk 19 (Time Stop): büyücü başka bir yaratığı etkilerse (saldırı, save, hasar, etki) ek turlar biter.
  const ts = next.timeStop;
  if (ts && 'actorId' in cmd && cmd.actorId === ts.actorId && events.some((e) => (e.type === 'attack_resolved' || e.type === 'save_resolved' || e.type === 'effect_added' || (e.type === 'map_effect' && !!e.damage))
    && 'targetId' in e && e.targetId !== ts.actorId && !(e.type === 'effect_added' && e.effect.id.startsWith('mab:')))) {
    const end: BattleEvent[] = [{ type: 'time_stop_ended', actorId: ts.actorId }];
    next = applyEvents(next, end); events = [...events, ...end];
  }
  const vanished = summonCleanup(next);
  if (vanished.length) { next = applyEvents(next, vanished); events = [...events, ...vanished]; }
  // Kuyruk KQ3 NA1 (sürüm 80): taşıyan düştü/Incapacitated/Prone ya da ağırlık kapasiteyi aştı: nesne düşer / yük kalanlara geçer.
  const dropped = carryCleanupEvents(next);
  if (dropped.length) { next = applyEvents(next, dropped); events = [...events, ...dropped]; }
  // Kuyruk K67b (sürüm 51): büyücünün menzilinden çıkan Dancing Lights ışığı söner.
  const dimmed = danceCleanupEvents(next);
  if (dimmed.length) { next = applyEvents(next, dimmed); events = [...events, ...dimmed]; }
  // Görev CLERIC: Warding Bond: bağlı hedefin aldığı hasar büyücüye (her hasar yolunda, komutun sonunda).
  const bonded = bondEvents(state, next, rng);
  if (bonded.length) { next = applyEvents(next, bonded); events = [...events, ...bonded]; }
  // Kuyruk K64a (sürüm 48): biten ele geçirmeler (beden 0 HP, ele geçiren yok); biçim de burada döner.
  const unpossessed = possessionCleanup(next);
  if (unpossessed.length) { next = applyEvents(next, unpossessed); events = [...events, ...unpossessed]; }
  // Görev ZIHIN-ATLAMA-1 (116): biten zihin bağları (konak 0 HP/ayrıldı, zihin atlayanın bedeni düştü): zihin bedenine döner.
  const minds = zihinCleanup(next);
  if (minds.length) { next = applyEvents(next, minds); events = [...events, ...minds]; }
  // Kuyruk K64b: Hallow alanında ele geçirme ve bu türlerden gelen Charmed/Frightened bastırılır (alandan çıkınca sürer).
  const hallowed = hallowSyncEvents(next);
  if (hallowed.length) { next = applyEvents(next, hallowed); events = [...events, ...hallowed]; }
  // Görev DRUID: Wild Shape 0 HP'de ya da Incapacitated olunca biter.
  const unshaped = shapeCleanup(next);
  if (unshaped.length) { next = applyEvents(next, unshaped); events = [...events, ...unshaped]; }
  // Görev WARLOCK: Dark One's Blessing (düşman 0 HP'ye düşünce geçici HP).
  const blessed = blessingEvents(state, next, 'actorId' in cmd ? cmd.actorId : undefined);
  if (blessed.length) { next = applyEvents(next, blessed); events = [...events, ...blessed]; }
  // Kuyruk K48: Moral tam modu (dost düştü, korku; 0'da çökme, ≥ 1'de çökmenin bitmesi).
  const morale = moraleAfterEvents(state, next, events);
  if (morale.length) { next = applyEvents(next, morale); events = [...events, ...morale]; }
  // Görev KARAR104-KALAN A7 (104+): bu komutta Unconscious olan elindekini düşürür.
  const knocked = unconsciousDropEvents(state, next);
  if (knocked.length) { next = applyEvents(next, knocked); events = [...events, ...knocked]; }
  const reveal = revealEvent(state, next, cmd, events);
  if (reveal) { next = applyEvents(next, [reveal]); events = [...events, reveal]; }
  // GENEL96 C12 (sürüm 96+): saldırı zarı atan başka gizlenmişler (bonus vuruş, tepki, Ready, takip saldırısı).
  const attackRevealed = attackRevealEvents(state, next, events, reveal ? (reveal as { actorId: string }).actorId : undefined);
  if (attackRevealed.length) { next = applyEvents(next, attackRevealed); events = [...events, ...attackRevealed]; }
  // Kuyruk K54b: kayıtlı komut sonu kancaları (imza: Ortak Şifa, Peşini Bırakmayan).
  const hookedEnd = commandEndHookEvents(state, next, events, cmd, rng, applyEvents);
  if (hookedEnd.length) { next = applyEvents(next, hookedEnd); events = [...events, ...hookedEnd]; }
  // Görev BIYOM-BINEK (224+): lava gelen ya da lavda korumasını yitiren (binek, biçim, uçuş) tek denetimden geçer; ölüm savaşı bitirebilir.
  const lavEvs = lavCleanup(next, state, rng);
  if (lavEvs.length) {
    next = applyEvents(next, lavEvs); events = [...events, ...lavEvs];
    const kazanan = next.goals || next.status !== 'active' ? null : winnerOf(next);
    if (kazanan) { const bitti: BattleEvent = { type: 'battle_finished', winner: kazanan, ...(retreatedLoser(next, kazanan) ? { retreat: true } : {}) }; next = applyEvents(next, [bitti]); events = [...events, bitti]; }
  }
  // Görev EMMARE-KAMILE (233+): çözülme, Rafet ve Teklif'in bedeli savaşı komutun sonunda bitirebilir.
  if (!next.goals && next.status === 'active' && nefsSavasi(state)) {
    const kazanan = winnerOf(next);
    if (kazanan) { const bitti: BattleEvent = { type: 'battle_finished', winner: kazanan }; next = applyEvents(next, [bitti]); events = [...events, bitti]; }
  }
  // Savaş bitince varlığın tarafına geçen kahramanlar partiye döner.
  const donen = state.status === 'active' && next.status !== 'active' ? nefsDonusleri(next) : [];
  if (donen.length) { next = applyEvents(next, donen); events = [...events, ...donen]; }
  // Görev A1: ortak can havuzu üyeleri komutun sonunda havuzun HP'sine eşitlenir.
  const pooled = poolSyncEvents(next);
  if (pooled.length) { next = applyEvents(next, pooled); events = [...events, ...pooled]; }
  // Görev S4: uyuyan/habersiz grupların alarmı (hasar, gürültü, Algı; tur başında komşuya haber).
  if (next.groups?.length) {
    // Kuyruk 16 K16D: devriye rota noktasına vardıysa sıradaki nokta (yalnızca rotalı grup).
    const patrol = patrolEvents(state, next, cmd);
    if (patrol.length) { next = applyEvents(next, patrol); events = [...events, ...patrol]; }
    const alarm = alarmEvents(state, next, events, cmd, rng);
    if (alarm.length) { next = applyEvents(next, alarm); events = [...events, ...alarm]; }
  }
  // Görev S3: hedefler kilitlenir; hedef sonucu (ya da komut sonu kancalarındaki ölümler) savaşı bitirebilir.
  if (next.goals && state.status === 'active') {
    const goal = goalEvents(next);
    if (goal.length) { next = applyEvents(next, goal); events = [...events, ...goal]; }
    const winner = next.status === 'active' ? winnerOf(next) : null;
    if (winner) {
      // Kuyruk S1: kaybeden tarafın ayakta kalanları haritadan ayrıldıysa (Plane Shift) geri çekilme.
      const done: BattleEvent = { type: 'battle_finished', winner, ...(retreatedLoser(next, winner) ? { retreat: true } : {}) }; next = applyEvents(next, [done]); events = [...events, done];
    }
  }
  // Kuyruk K48: hedefle biten savaşta da Moral zafer ödülü (komut sonu kancası bitişten önce çalıştıysa).
  if (state.status === 'active' && next.status === 'finished' && !events.some((e) => e.type === 'moral_changed' && e.reason === 'zafer')) {
    const won = moraleAfterEvents(state, next, events);
    if (won.length) { next = applyEvents(next, won); events = [...events, ...won]; }
  }
  // Görev YOLDAS-SAVAS (179+): Sigma yoldaşın zafer iyileştirmesi (savaş biterken bir kez).
  if (state.status === 'active' && next.status === 'finished') {
    const onarim = yoldasZaferEvents(next, rng);
    if (onarim.length) { next = applyEvents(next, onarim); events = [...events, ...onarim]; }
  }
  // G01 (yalnız görünüm): save olaylarına kipin kaynakları (`modeWhy`; reducer yok sayar, replay ve kayıt sürümü aynı).
  events = annotateSaveWhy(state, next, events);
  return { ok: true, state: next, events };
}

/**
 * Kuyruk S1 (sürüm 40, Sanctuary `retargetOnly`): save'i kaçıran saldıran ya da büyücü hemen yeni bir hedef seçer
 * (aynı komut başka hedefle çalışabiliyorsa; korunan hedefler hariç) ya da saldırı/büyü boşa gider: eylem harcanır,
 * büyüde slot da (SRD "either choose a new target or lose the attack or spell"). Seçim istemi; öneri en yakın aday.
 */
function sanctuaryRetarget(state: BattleState, cmd: Command, ctx: CommandContext, rng: Rng, saveEvents: BattleEvent[]): CommandResult {
  const attacker = 'actorId' in cmd ? state.combatants[cmd.actorId] : undefined;
  const warded = saveEvents.find((e) => e.type === 'sanctuary_save');
  if (!attacker || !warded || warded.type !== 'sanctuary_save') return finish(state, saveEvents);
  const swap = (id: string): Command | null => {
    // 174+: Multiattack planında aynı korunana yazılmış adımlar da yeni hedefe geçer.
    if (cmd.type === 'multiattack' && cmd.plan && sanctuaryMenzilOn(state) && cmd.targetId === warded.targetId) return { ...cmd, targetId: id,
      plan: cmd.plan.map((st) => (st.targetId === warded.targetId ? { ...st, targetId: id } : st)) };
    if ('targetId' in cmd && typeof cmd.targetId === 'string' && cmd.targetId === warded.targetId) return { ...cmd, targetId: id } as Command;
    if (cmd.type === 'object_use') { const to = state.combatants[id]?.pos; return to ? { ...cmd, to } : null; }
    if (cmd.type === 'cast_spell' && cmd.targetIds?.includes(warded.targetId)) return { ...cmd, targetIds: cmd.targetIds.map((x) => (x === warded.targetId ? id : x)) };
    return null;
  };
  const probe = applyEvents(state, saveEvents);
  const quiet: Rng = () => 0.5;
  const cands = Object.values(state.combatants)
    .filter((c) => c.id !== attacker.id && c.id !== warded.targetId && !c.effects?.some((e) => e.sanctuary) && isTargetable(c) && c.hp > 0)
    .filter((c) => { const nc = swap(c.id); return !!nc && executeCommand(probe, nc, ctx, quiet).ok; })
    .sort((a, b) => (a.pos && b.pos && attacker.pos ? distance(a.pos, attacker.pos) - distance(b.pos, attacker.pos) : 0));
  const foe = cands.find((c) => (c.allegiance?.side ?? c.side) !== (attacker.allegiance?.side ?? attacker.side));
  const pick = askChoice(rng, { actorId: attacker.id, sourceId: warded.targetId, label: `${warded.label}: yeni hedef`,
    options: cands.map((c) => ({ id: c.id, label: c.name })), suggested: foe?.id ?? null });
  const nc = pick ? swap(pick) : null;
  if (nc) {
    const r = executeCommand(probe, nc, ctx, rng);
    if (r.ok) return { ok: true, state: r.state, events: [...saveEvents, ...r.events] };
  }
  // Boşa gitti: büyüde slot harcanır.
  const lost: BattleEvent[] = [];
  if (cmd.type === 'cast_spell') {
    const sp = spells.find((x) => x.name === cmd.spellName);
    const slot = sp ? spendSlot(attacker, sp.level, cmd.slotLevel, sp.name, cmd.free) : null;
    if (slot?.ok) lost.push(...slot.events);
    lost.push({ type: 'spell_cast', actorId: attacker.id, targetId: null, label: cmd.spellName, slotLevel: slot?.ok ? slot.slotLevel : null, note: `${warded.label}: büyü boşa gitti` });
  } else lost.push({ type: 'map_note', text: `${attacker.name}: ${warded.label} — saldırı boşa gitti.` });
  if (sanctuaryMenzilOn(state)) {
    // Horde Breaker'ın turda bir hakkı ve saklı büyü de harcanır.
    if (cmd.type === 'horde_breaker') lost.push({ type: 'trait_turn', actorId: attacker.id, trait: 'horde-breaker', key: turnKey(state) });
    const owner = cmd.type === 'spell_followup' && cmd.choice === 'sakli' ? state.combatants[cmd.sourceId ?? cmd.actorId] : undefined;
    const fx = owner?.effects?.find((e) => e.storedSpell);
    if (owner && fx) lost.push({ type: 'effect_ended', targetId: owner.id, effectId: fx.id, name: fx.name, reason: 'used' });
  }
  return finish(state, [...saveEvents, ...lost]);
}

function executeCommand(state: BattleState, cmd: Command, ctx: CommandContext, rng: Rng): CommandResult {
  if (cmd.type === 'explore_move') return executeExploreMove(state, cmd, ctx, rng);
  // Görev TESLIM: teslim olanların akıbeti savaş bitince seçilir.
  if (cmd.type === 'surrender_fate') return executeSurrenderFate(state, cmd, ctx);
  if (state.status === 'finished') return fail('Savaş bitti.');
  if (cmd.type === 'place') return executePlace(state, cmd.actorId, cmd.at, ctx);
  if (cmd.type === 'choose_civilian_art') {
    // GM kurulumda masumun görünümünü seçer; aynı görünüm birden çok masumda olabilir.
    if (!ctx.isGm) return fail('Masum görselini yalnızca GM seçer.');
    if (state.status !== 'setup') return fail('Masum görseli yalnızca kurulumda seçilir.');
    const c = state.combatants[cmd.actorId];
    if (!c?.civilian) return fail('Yalnızca masumların görseli seçilir.');
    if (!civilianLook(cmd.gorselId)) return fail(`Bilinmeyen masum görseli: ${cmd.gorselId}.`);
    return finish(state, [{ type: 'civilian_art', actorId: c.id, gorselId: cmd.gorselId }]);
  }
  if (cmd.type === 'start_battle') {
    const begun = executeStartBattle(state, ctx);
    if (!begun.ok) return begun;
    // Uncanny Metabolism (Görev P-Monk): inisiyatif atılınca, Focus eksikse ya da yaralıysa.
    // Görev BARD: Superior Inspiration (inisiyatifte Bardic Inspiration en az 2).
    const meta = Object.values(begun.state.combatants).flatMap((c) => ((m) => [...m, ...superiorInspirationEvents(c), ...evergreenEvents(c),
      // Kuyruk 19: Persistent Rage, Perfect Focus (savaş başı).
      ...capstoneStartEvents(c, m.length > 0)])(metabolismEvents(c, rng, begun.state)));
    // Görev S4: grup alanındaki düşmanlar grubun üyesi olur (uyuyan/habersiz).
    const formed = formGroupsEvent(begun.state);
    if (formed) meta.push(formed);
    // Kuyruk 19: Gift of the Protectors: kitaptaki adlar.
    meta.push(...protectorsGiftEvents(begun.state));
    // Kuyruk K48: Moral 0 ile giren Bunalmış (ilk tur).
    meta.push(...moraleStartEvents(begun.state));
    // Görev MORA-CUBBE-VE-DENGE (117+): zihin atlayanın açılış hamlesi (ilk turdan önce; bonus eylem).
    meta.push(...mindOpeningEvents(begun.state, rng));
    // Görev YOLDAS-SAVAS (179+): taş ejderha yoldaşın savaş başı gücü (geçici can, su geçişi).
    meta.push(...yoldasStartEvents(begun.state));
    // Görev YAKINDA-SIFIR Tur 7 (136+): yeni yaratıkların savaş başı imzaları (yerleştirmeden sonra: kılık, kopya, eski dost, kıvrım,
    // saklı baş, kilitli kapılar; `imza_kurulum` + mevcut olaylar).
    if (yakindaOn(begun.state)) meta.push(...yeniImzaStartEvents(meta.length ? applyEvents(begun.state, meta) : begun.state));
    let started = meta.length > 0 ? { ok: true as const, state: applyEvents(begun.state, meta), events: [...begun.events, ...meta] } : begun;
    // Görev MALEK-CAGIRMA (185+): savaşın ilk oyuncusunun tur başı zinciri çalışmaz; boss ilk sıradaysa 1. tur dalgası ve uçuşu burada.
    if (cagirOn(started.state)) {
      const id = currentActorId(started.state);
      const ilk = [...cagirmaTurBasi(started.state, id, rng), ...suzulmeTurBasi(started.state, id)];
      if (ilk.length) started = { ok: true as const, state: applyEvents(started.state, ilk), events: [...started.events, ...ilk] };
    }
    // Sıra bir masumla (ya da uyuyan/habersiz grup üyesiyle, Görev S4) başlıyorsa turu hemen atlanır.
    const first = started.state.combatants[currentActorId(started.state)];
    if (!first?.civilian && !(formed && (first?.asleep || (first?.unaware && !patrolOf(started.state, first))))) return started;
    const skip = executeCommand(started.state, { type: 'end_turn', actorId: first.id }, ctx, rng);
    return skip.ok ? { ok: true, state: skip.state, events: [...started.events, ...skip.events] } : started;
  }
  // Ritüel çağırma (Find Familiar; Görev R3): savaştan önce, kurulumda.
  // Kuyruk K64b (sürüm 48): koruma alanı (Magic Circle, Hallow) da kurulumda.
  if (cmd.type === 'cast_spell' && state.status === 'setup' && setupWardOf(state, cmd.spellName)) return executeSetupWard(state, cmd, ctx);
  if (cmd.type === 'cast_spell' && state.status === 'setup') return executeSetupSummon(state, cmd, ctx, rng);
  // Görev MB6b (B22): Game Master kurulumunda "binmiş başla": mevcut `mount`/`dismount` komutu ve olayı (yeni kural yok; motorun
  // denetimi `mountProblem` aynen; harcanan hareket ilk turun başında tazelenir).
  if ((cmd.type === 'mount' || cmd.type === 'dismount') && state.status === 'setup') {
    if (!ctx.isGm) return fail('Binmiş başlatmayı kurulumda yalnızca Game Master seçer.');
    const a = state.combatants[cmd.actorId];
    if (!a) return fail('Savaşçı bulunamadı.');
    return cmd.type === 'mount' ? executeMount(state, a, cmd.mountId) : executeDismount(state, a, cmd.to, cmd.toFt);
  }
  // Görev OD1C: Game Master kurulumda da nesne yerleştirir (hedef nesnesi savaş öncesi haritaya konur; yeni olay yok).
  if (cmd.type === 'place_trap') return executePlaceTrap(state, cmd, ctx.isGm);
  if (cmd.type === 'place_object' && state.status === 'setup') return executePlaceObject(state, cmd, ctx.isGm);
  if (cmd.type === 'set_object_weight' && state.status === 'setup') return executeSetObjectWeight(state, cmd, ctx.isGm);
  // Görev WS92 (92+): kurulumda "biçimde başla": Wild Shape kullanımı harcanır, geçici HP (SRD biçim saatlerce sürer; savaştan
  // önce girilmiş sayılır). Kurulumda biçimden çıkılmaz (kullanım iadesi yok); savaşta bonus eylemle çıkılır.
  if (cmd.type === 'wild_shape' && state.status === 'setup' && ws92On(state)) {
    const a = state.combatants[cmd.actorId];
    if (!a) return fail('Savaşçı bulunamadı.');
    if (!canControl(a, ctx)) return fail('Bu savaşçıyı yönetme yetkin yok.');
    if (!cmd.form) return fail('Kurulumda biçimden çıkılmaz; savaşta bonus eylemle.');
    return executeWildShape(state, a, cmd.form);
  }
  if (state.status === 'setup') return fail('Savaş henüz başlamadı: önce herkes yerleşmeli ve GM başlatmalı.');

  if (cmd.type === 'set_condition') {
    if (!ctx.isGm) return fail('Yalnızca GM durum ekleyip kaldırabilir.');
    const target = state.combatants[cmd.targetId];
    if (!target) return fail('Savaşçı bulunamadı.');
    const events: BattleEvent[] = [
      { type: 'condition_changed', targetId: target.id, condition: cmd.condition, present: cmd.present, reason: 'GM' },
    ];
    return { ok: true, state: applyEvents(state, events), events };
  }

  if (cmd.type === 'adjust_hp') {
    if (!ctx.isGm) return fail('Yalnızca GM HP ayarlayabilir.');
    const target = state.combatants[cmd.targetId];
    if (!target) return fail('Savaşçı bulunamadı.');
    if (!Number.isFinite(cmd.hp)) return fail('Geçersiz HP.');
    const hp = Math.max(0, Math.min(target.maxHp, Math.round(cmd.hp)));
    // Parti üyesi 0'a inerse ölmekte sayılır; düşman 0'da düşmüş olur.
    const life: Combatant['life'] = hp > 0 ? 'alive' : target.side === 'party' && !target.civilian && !target.summon ? 'dying' : target.life;
    const events: BattleEvent[] = [{ type: 'hp_adjusted', targetId: target.id, hpAfter: hp, life }];
    return finish(state, events);
  }

  if (cmd.type === 'set_ai_role') {
    if (!ctx.isGm) return fail('Yalnızca Game Master yapay zekâ rolü atayabilir.');
    const target = state.combatants[cmd.targetId];
    if (!target) return fail('Savaşçı bulunamadı.');
    if (cmd.role !== null && !['hasarci', 'kontrolcu', 'destek', 'tank'].includes(cmd.role)) return fail('Bilinmeyen rol.');
    return finish(state, [{ type: 'ai_role_set', targetId: target.id, role: cmd.role }]);
  }

  if (cmd.type === 'surrender') return executeSurrender(state, cmd, ctx);
  if (cmd.type === 'companion_permission') return executeCompanionPermission(state, cmd, ctx);

  if (cmd.type === 'grant_inspiration') {
    // Görev HEROIC-INSPIRATION-TAM (112+; SRD 5.2.1 s. 7 "Gaining Heroic Inspiration", "Only One at a Time").
    if (!ctx.isGm) return fail('Yalnızca Game Master Heroic Inspiration verir.');
    if (!heroic112On(state)) return fail('Heroic Inspiration vermek bu savaşta yok (savaş eski kurallarla başladı).');
    const target = state.combatants[cmd.targetId];
    const pc = (c: Combatant | undefined): c is Combatant => !!c && !!c.hi112 && c.life !== 'dead' && !c.summon?.gone;
    if (!pc(target)) return fail('Heroic Inspiration yalnız oyuncu karakterine verilir.');
    const has = (c: Combatant) => resourceLeft(c, 'heroicInspiration') > 0;
    if (!has(target)) return finish(state, [{ type: 'inspiration_granted', targetId: target.id, toId: target.id }]);
    if (cmd.passToId === undefined) return finish(state, [{ type: 'inspiration_granted', targetId: target.id, lost: true }]);
    const to = state.combatants[cmd.passToId];
    if (!pc(to) || to.id === target.id || to.side !== target.side || has(to)) return fail('Hak yalnız partide Heroic Inspiration\'ı olmayan bir karaktere aktarılır.');
    return finish(state, [{ type: 'inspiration_granted', targetId: target.id, toId: to.id }]);
  }

  if (cmd.type === 'set_exhaustion') {
    // Görev S1: bitkinlik (Exhaustion) kaynağı şimdilik Game Master (oyundaki büyü/özellikler ileride aynı olayla).
    if (!ctx.isGm) return fail('Yalnızca Game Master bitkinliği ayarlayabilir.');
    const target = state.combatants[cmd.targetId];
    if (!target) return fail('Savaşçı bulunamadı.');
    if (!Number.isInteger(cmd.level) || cmd.level < 0 || cmd.level > MAX_EXHAUSTION) return fail(`Bitkinlik 0–${MAX_EXHAUSTION} olmalı.`);
    if ((target.exhaustion ?? 0) === cmd.level) return fail('Bitkinlik zaten bu seviyede.');
    // Kuyruk B1 (sürüm 31): 6. seviye (ölüm) Death Ward yolundan (koruma varsa artış yerine büyü biter).
    if (cmd.level >= MAX_EXHAUSTION && ruleVersion(state) >= 31) return finish(state, exhaustionGain(state, target, cmd.level, 'Game Master'));
    return finish(state, [{ type: 'exhaustion_changed', targetId: target.id, level: cmd.level, reason: 'Game Master' }]);
  }

  if (cmd.type === 'place_surface') {
    // Görev Y1: yüzey kaynağı olmayan türler (yağ birikintisi, su, zehir bulutu) için; tepkime yok, yalnızca yerleşim.
    if (!ctx.isGm) return fail('Yüzeyi yalnızca Game Master yerleştirir.');
    if (!state.map) return fail('Yüzey yalnızca haritalı savaşta.');
    const size = { cols: state.map.tiles[0]?.length ?? 0, rows: state.map.tiles.length };
    const hexes = cmd.hexes.filter((h) => h.col >= 0 && h.row >= 0 && h.col < size.cols && h.row < size.rows);
    if (!hexes.length) return fail('Altıgen seçilmedi.');
    const keySet = new Set(hexes.map((h) => `${h.col},${h.row}`));
    const events: BattleEvent[] = [];
    for (const z of state.map.zones ?? []) {
      if (!z.surface || !z.hexes.some((h) => keySet.has(`${h.col},${h.row}`))) continue;
      const left = z.hexes.filter((h) => !keySet.has(`${h.col},${h.row}`));
      events.push(left.length ? { type: 'zone_moved', zoneId: z.id, hexes: left } : { type: 'zone_ended', zoneId: z.id, name: z.name, reason: 'replaced' });
    }
    if (cmd.kind) {
      if (!SURFACES[cmd.kind]) return fail(`Bilinmeyen yüzey: ${cmd.kind}`);
      events.push(surfaceEvent(applyEvents(state, events), cmd.kind, hexes, 'gm', 'enemies'));
    }
    if (!events.length) return fail('Kaldırılacak yüzey yok.');
    return finish(state, events);
  }
  // Görev S2: Game Master nesne yerleştirir/kaldırır.
  if (cmd.type === 'place_object') return executePlaceObject(state, cmd, ctx.isGm);
  if (cmd.type === 'set_object_weight') return executeSetObjectWeight(state, cmd, ctx.isGm);
  if (cmd.type === 'reveal_object') {
    if (!ctx.isGm) return fail('Yalnızca Game Master gizli nesneyi açığa çıkarır.');
    const ob = state.map?.objects?.find((o) => o.id === cmd.objectId);
    if (!ob || !concealed(state, ob)) return fail('Gizli nesne yok.');
    return finish(state, [{ type: 'object_changed', objectId: ob.id, found: true, label: 'Game Master gizli nesneyi açığa çıkardı.' },
      ...(ob.flag && !(state.flags ?? []).includes(ob.flag) ? [{ type: 'map_note' as const, text: 'Gizli bir şey ortaya çıktı.', flag: ob.flag }] : [])]);
  }
  if (cmd.type === 'create_hp_pool') {
    if (!ctx.isGm) return fail('Can havuzunu yalnızca Game Master kurar.');
    const r = poolCreateEvents(state, cmd);
    return r.ok ? finish(state, r.events) : fail(r.error);
  }

  if (cmd.type === 'skill_check') return executeSkillCheck(state, cmd.actorId, cmd.skill, cmd.dc, ctx.isGm, rng);
  if (cmd.type === 'map_trigger') return executeMapTrigger(state, cmd.rule, cmd.at, ctx.isGm, rng);
  if (cmd.type === 'gate') return executeGate(state, cmd.at, cmd.open, ctx.isGm);
  // Görev KALE-GECE-KAPISI (128): Game Master kapıyı açar; köprüyü tutmaya hazırlanmak eylemsiz, sıra dışında da.
  if (cmd.type === 'gate_gm_open') return executeGateGmOpen(state, cmd.to, ctx.isGm, rng);
  if (cmd.type === 'bridge_catch') {
    if (state.status !== 'active') return fail('Savaş bitti.');
    const who = state.combatants[cmd.actorId];
    if (!who) return fail('Savaşçı bulunamadı.');
    if (!ctx.isGm && !canControl(who, ctx)) return fail('Bu savaşçıyı yönetme yetkin yok.');
    return executeBridgeCatch(state, cmd.actorId, cmd.on);
  }
  if (cmd.type === 'wake_dragon') return executeWakeDragon(state, ctx);
  if (cmd.type === 'alarm_group') return executeAlarmGroup(state, cmd.groupId, ctx, rng);

  // Kuyruk K64a: Game Master ele geçirmeyi her an bitirir (eylemsiz).
  if (cmd.type === 'possession_leave' && cmd.gm) return executePossessionLeave(state, cmd.actorId, true, ctx);
  // Tepki büyüleri (Shield, Counterspell, Hellish Rebuke) başkasının turunda da yapılır.
  // Kuyruk MB2 (74+): binicinin yürüyüş/atlama komutu kontrollü bineğine gider (binici bineğin hareketiyle taşınır; arayüzün
  // mevcut "yürü" dokunuşu bineği yürütür).
  if ((cmd.type === 'move' || cmd.type === 'jump') && binekMb2On(state) && state.status === 'active') {
    const steed = controlledMountOf(state, state.combatants[cmd.actorId]);
    if (steed && state.order[state.turnIndex] === cmd.actorId) return executeCommand(state, { ...cmd, actorId: steed.id }, ctx, rng);
  }
  // Görev BINEK-DENIZ-HAVA (223+): binicinin havalanma, inme, dalma, tırmanma ve aşağı atlama komutu da kontrollü bineğine gider.
  if ((cmd.type === 'vertical_move' || cmd.type === 'climb' || cmd.type === 'jump_down') && !('targetId' in cmd && cmd.targetId) && !('objectId' in cmd && cmd.objectId)
    && binek223On(state) && state.status === 'active' && state.order[state.turnIndex] === cmd.actorId) {
    const steed = controlledMountOf(state, state.combatants[cmd.actorId]);
    if (steed) return executeCommand(state, { ...cmd, actorId: steed.id }, ctx, rng);
  }
  const outOfTurn0 = (cmd.type === 'cast_spell' && (isReactionSpell(cmd.spellName) || !!cmd.fromReady)) || cmd.type === 'initiative_swap' || readyInner;
  // Kuyruk MB2 (74+): kontrollü binek binicisinin turunda, binicinin kararıyla oynar (yalnız hareket, Dash, Disengage, Dodge).
  const ctrl = controlledGate(state, cmd, ctx, outOfTurn0);
  if (ctrl && 'error' in ctrl) return fail(ctrl.error);
  // Görev ZIHIN-ATLAMA-1 (116): zihin atlayanın turunda konağın penceresi (yalnız yürü ve kendi dostlarına saldır).
  const zg = ctrl ? null : zihinGate(state, cmd, ctx);
  if (zg && 'error' in zg) return fail(zg.error);
  const outOfTurn = outOfTurn0 || !!ctrl || !!zg;
  const checked = checkActor(state, cmd.actorId, ctrl ? ctrl.ctx : ctx, cmd.type !== 'end_turn' && cmd.type !== 'rouse_dragon', outOfTurn,
    MOVE_ONLY_COMMANDS.includes(cmd.type));
  if (!checked.ok) return checked;
  const actor = checked.actor;
  // Kuyruk K64a: ele geçirilmiş beden yalnızca ele geçirenin eylemlerini yapar; bedendeki ele geçiren yalnızca bırakır.
  // Görev B94 (Abjure Foes): eylem ya da bonus eylem kullanılmışsa hareket yok.
  if (['move', 'jump', 'climb', 'shift_move', 'vertical_move', 'jump_down'].includes(cmd.type) && oneEconomyUsed(actor, 'move')) return fail(oneEconomyText);
  const possBlock = possessionCommandProblem(actor, cmd.type);
  if (possBlock) return fail(possBlock);
  // Görev ZIHIN-ATLAMA-1 (116): boş beden yalnız atlar ya da turunu bitirir; kendi turundaki konak yalnız saldırır ve hareket eder.
  const zBlock = zihinCommandProblem(state, actor, cmd.type);
  if (zBlock) return fail(zBlock);
  if (cmd.type === 'mind_jump') return executeMindJump(state, actor, rng);
  if (cmd.type === 'mind_return') return executeMindReturn(state, actor);
  if (cmd.type === 'possession_leave') return executePossessionLeave(state, actor.id, false, ctx);
  if (actor.asleep && cmd.type !== 'end_turn') return fail(`${actor.name} uyuyor: turunu atlar.`);
  // Kuyruk 16 K16D: devriyedeki habersiz üye yalnızca yürür.
  if (actor.unaware && cmd.type !== 'end_turn' && !(cmd.type === 'move' && patrolOf(state, actor))) return fail(`${actor.name} habersiz: alarm verilene dek turunu atlar.`);
  // Masumlar hiçbir eylem yapmaz: yerinde durur, sırası atlanır (hasar alabilir).
  if (actor.civilian && cmd.type !== 'end_turn') return fail(`${actor.name} masum: eylem yapmaz, sırası atlanır.`);
  // Görev ALPHAZAR-HAREKET-SETI (127+): yakın dövüş saldırısı yapan işaretli canavar dalış yapılabiliyorsa turu dalmadan bitiremez.
  if (cmd.type === 'end_turn' && actor.economy.dalisZorunlu && diveProblem(state, actor) === null) return fail(`${actor.name} yakın dövüş saldırısından sonra dalmak zorunda (bonus eylem: dal).`);
  if (cmd.type === 'rouse_dragon') return executeRouse(state, actor, rng);
  // Rage: büyü yapılamaz ve konsantrasyon sürdürülemez (SRD 5.2.1).
  if ((cmd.type === 'cast_spell' || cmd.type === 'spell_followup') && actor.rage) return fail('Rage sürerken büyü yapılamaz.');
  // Görev B1: Gaseous Form: saldıramaz ve büyü yapamaz.
  // Kuyruk 19: Pact of the Chain familiar saldırıları vardır ama kendi turunda yalnızca Investment emriyle saldırır.
  if (actor.summon?.noAttack && actor.attacks.length && (cmd.type === 'monster_attack' || cmd.type === 'multiattack') && !familiarOrdered(actor)) return fail('Familiar saldıramaz (emir yok).');
  const gas = actor.effects?.find((e) => e.noAttack);
  if (gas && NO_ATTACK_COMMANDS.includes(cmd.type)) return fail(`${gas.name} sürerken saldırı ve büyü yapılamaz.`);
  // Kuyruk S1 (Suggestion "bırak"): silahını bırakan silahla saldıramaz (silahsız vuruş serbest; canavar saldırıları da durur).
  // Görev YAKINDA-SIFIR Tur 7 (136+): Bound Weapon (Lanetli Gladyatör): silahı elinden düşmez, bırakma etkisi saldırısını durdurmaz.
  const dropped = bagliSilah(state, actor) ? undefined : actor.effects?.find((e) => e.disarmed);
  if (dropped && (((cmd.type === 'attack' || cmd.type === 'offhand_attack') && !('option' in cmd && cmd.option?.weaponId === 'unarmed-strike')) || cmd.type === 'monster_attack' || cmd.type === 'multiattack')) return fail(`${dropped.name}: silahını bıraktı, silahla saldıramaz.`);
  // Kuyruk MB1 (68+, B23; SRD Lance "Two-Handed (unless mounted)"): binekte değilken diğer el doluysa (kalkan, yan el) kullanılamaz.
  if (cmd.type === 'attack' && cmd.option?.unlessMounted && cmd.option.handBusy && !actor.riding && binekOn(state)) return fail(`${cmd.option.label}: binekte değilken iki el ister (kalkan ya da yan el silahıyla kullanılamaz).`);
  // KARAR101 (101+, SRD 5.2.1 s. 182 + s. 90): yakalama tutarken Two-Handed silahla saldırı yok.
  if ((cmd.type === 'attack' || cmd.type === 'horde_breaker' || cmd.type === 'attack_object' || cmd.type === 'attack_gate') && 'option' in cmd && cmd.option) {
    const hands = grappleHands(state, actor, cmd.option);
    if ('problem' in hands) return fail(hands.problem);
  }
  // Görev BUMERANG PR 1 (147+): uçuştaki bumerang nesneye ve kapıya da atılamaz (saldırı yolu `weaponAttackEvents`'te).
  if ((cmd.type === 'attack_object' || cmd.type === 'attack_gate') && cmd.option) {
    const boom = bumerangProblem(state, actor, cmd.option);
    if (boom) return fail(boom);
  }
  // Görev TE99 (99+, SRD 5.2.1 s. 90 Two-Handed): kalkan takılıyken iki elli silahla saldırı yok (KARAR101: `shield_toggle`).
  if ((cmd.type === 'attack' || cmd.type === 'horde_breaker' || cmd.type === 'attack_object' || cmd.type === 'attack_gate') && 'option' in cmd && cmd.option?.shieldBusy && te99On(state)) return fail(`${cmd.option.label}: kalkan takılıyken iki elli silah kullanılamaz.`);
  // Görev WS92 (92+): yutan midesinde yaratık varken Bite'ı kullanamaz (Giant Frog/Toad; biçimde de).
  const swBlock = cmd.type === 'attack' ? swallowBlockedAttack(state, actor, cmd.option?.beast?.attack ?? cmd.option?.label)
    : cmd.type === 'monster_attack' ? swallowBlockedAttack(state, actor, actor.attacks[cmd.attackIndex]?.name) : null;
  if (swBlock) return fail(swBlock);
  const events: BattleEvent[] = [];

  if (cmd.type === 'end_turn') {
    let current = state;
    let from = actor.id;
    const endChain = turnEndChain(current, actor.id, rng, true);
    events.push(...endChain.events);
    current = endChain.state;
    // Kuyruk MB2 (74+): bu tur binicinin turunda oynayan kontrollü bineğin tur sonu kancaları.
    for (const mid of ridMountIds(current, actor.id)) {
      const mEnd = turnEndChain(current, mid, rng, false);
      events.push(...mEnd.events);
      current = mEnd.state;
    }
    // Kuyruk 33: başka bir yaratığın turunun hemen ardından boss'un efsanevi eylemi (kural sürümü 11, anahtar).
    const legend = legendaryEvents(current, actor.id, rng);
    events.push(...legend);
    current = applyEvents(current, legend);
    for (let guard = 0; guard < state.order.length; guard++) {
      const next = nextActor(current);
      const turnEnded: BattleEvent = { type: 'turn_ended', actorId: from, nextActorId: next.id, round: next.round, ...(next.reflex !== undefined ? { reflex: next.reflex } : {}) };
      events.push(turnEnded);
      const roundBefore = current.round;
      const beforeTurn = current;
      current = applyEvents(current, [turnEnded]);
      if (current.round > roundBefore) {
        // Tur sonu: uyuyan ejderhanın Algı zarları (menzildeki gizlenmemiş karakterler).
        const watch = dragonRoundEvents(current, rng);
        events.push(...watch);
        current = applyEvents(current, watch);
        const rising = roundStartMapEvents(current, rng);
        events.push(...rising);
        current = applyEvents(current, rising);
        // Görev SRD-KALAN: salınmış taş (Rolling Stone).
        const tas = tuzakTurBasiTas(current, rng);
        events.push(...tas);
        current = applyEvents(current, tas);
        // Kuyruk 24: alarm boynuzu, çadır yangını, kemik yığınları (yalnızca kuralı olan haritalarda).
        const woods = forestRoundEvents(current, rng);
        events.push(...woods);
        current = applyEvents(current, woods);
        // Görev ZEMIN-SRD (225+): şiddetli rüzgâr alevi söndürür, sisi dağıtır.
        const ruzgar = ruzgarRoundEvents(current);
        events.push(...ruzgar);
        current = applyEvents(current, ruzgar);
        // Kuyruk 18b: rüzgâr bulutları sürükler.
        const drift = windDriftEvents(current);
        events.push(...drift);
        current = applyEvents(current, drift);
        // Kuyruk 29 K28b: zehirli gaz, kazan buharı, çığ.
        const wild = wildsRoundEvents(current, rng);
        events.push(...wild);
        current = applyEvents(current, wild);
        // Görev K26: soğuğa maruz kalma, çığın kendiliğinden uyarısı.
        const high = highlandsRoundEvents(current, rng);
        events.push(...high);
        current = applyEvents(current, high);
        // Kuyruk 29 K22: ani sel, kum solucanı pususu.
        const dry = desertRoundEvents(current, rng);
        events.push(...dry);
        current = applyEvents(current, dry);
        // Kuyruk 30 D2: suda gres/yağ küçülür, alev söner.
        const wet = waterDecayEvents(current);
        events.push(...wet);
        current = applyEvents(current, wet);
        // Görev HAVA-H3 (sürüm 125): Game Master'ın havası (yağmurda alev söner, şimşek, zehir, spor).
        const sky = weatherRoundEvents(current, rng);
        events.push(...sky);
        current = applyEvents(current, sky);
        // Görev ALEV-YAYILMA (sürüm 115): geçen tur yayılmayla tutuşan alev bir halka yayılır (yağ, gres, ağ).
        const spread = fireSpreadRoundEvents(current, beforeTurn, rng);
        events.push(...spread);
        current = applyEvents(current, spread);
        // Görev KALE-GECE-KAPISI (sürüm 128): gürültüden sonra kapı açılana dek surdan ok ve kızgın yağ.
        const sur = gateRoundEvents(current, rng);
        events.push(...sur);
        current = applyEvents(current, sur);
        // Kuyruk 33: in olayı (inisiyatif 20 = tur başı): Volkan'da boss'un lav püskürmesi.
        const lair = lairEvents(current, rng);
        events.push(...lair);
        current = applyEvents(current, lair);
      }
      const nextCombatant = current.combatants[next.id];
      if (!nextCombatant) break;
      const startChain = turnStartChain(current, next.id, rng);
      events.push(...startChain.events);
      current = startChain.state;
      const fx = { skip: startChain.skip };
      // Kuyruk 19: Animate Objects: sahibi bonus eylemle emretmediyse nesne yalnızca Kaçın yapar (turu geçer).
      const nx = current.combatants[next.id];
      const ownerOf = nx?.summon?.commandBonus ? current.combatants[nx.summon.by] : undefined;
      const outOfRange = !!nx?.summon?.commandFt && !!ownerOf?.pos && !!nx.pos && hexToFt(uzak166(current, ownerOf, nx), current) > nx.summon.commandFt;
      if (nx && ownerOf && (!ownerOf.economy.summonCommand || outOfRange) && nx.hp > 0 && (globalRule(current, 'spellsK19') || !!nx.summon?.commandFt)) {
        const dodge = [timedCondition(current, nx.id, { condition: DODGE, owner: 'target', end: 'turnStart' }, nx.id, 'Kaçın (emir yok)')];
        events.push(...dodge);
        current = applyEvents(current, dodge);
        fx.skip = true;
      }
      const after = current.combatants[next.id];
      // Yenilenemeyip ölen, uyuyan yaratığın, masumun ve Command'la turunu kaybedenin turu atlanır (masum tur başı
      // etkilerini yine alır).
      if (after && (after.hp > 0 || after.regenPending) && !after.asleep && (!after.unaware || patrolOf(current, after)) && !after.civilian && !fx.skip) {
        // Kuyruk MB2 (74+): binicinin turunda oynayan kontrollü bineğin tur başı kancaları (bineğin kendi turu yok).
        for (const mid of ridMountIds(current, next.id)) {
          const mStart = turnStartChain(current, mid, rng);
          events.push(...mStart.events);
          current = mStart.state;
        }
        break;
      }
      // Atlanan turun sonu da sayılır: sahibinin turuna bağlı süreler takılı kalmaz.
      const skippedEnd = [...timerEvents(current, next.id, 'turnEnd', rng)];
      skippedEnd.push(...effectTurnEndEvents(applyEvents(current, skippedEnd), next.id, rng));
      skippedEnd.push(...tarafKilidiEvents(applyEvents(current, skippedEnd), next.id, rng));
      skippedEnd.push(...turnEndHookEvents(applyEvents(current, skippedEnd), next.id, rng));
      events.push(...skippedEnd);
      current = applyEvents(current, skippedEnd);
      from = next.id;
    }
    return finish(state, events);
  }

  if (cmd.type === 'monster_attack') return executeMonsterAttack(state, actor, cmd.targetId, cmd.attackIndex, rng, cmd.targetHex);
  // Kuyruk K64a: bedenin Multiattack'ı ele geçirenin saldırılarıyla (ev sahibinin SRD planı geçmez).
  if (cmd.type === 'multiattack') return executeMultiattack(state, actor, cmd.targetId, rng, actor.shape?.possession ? undefined : cmd.plan);

  // Görev ALPHAZAR-DALIS (126+): işaretli canavarın bonus eylemli dalışı (tepkiyle yakalama denemeleri).
  if (cmd.type === 'dive') return executeDive(state, actor, rng);
  // KARAR101 (101+; SRD 5.2.1 s. 14 Dropping Prone): eylemsiz, hızsız; hız 0 iken olmaz.
  if (cmd.type === 'drop_prone') {
    const r = dropProneEvents(state, actor, speedHexes(actor, state));
    return r.ok ? finish(state, r.events) : fail(r.error);
  }
  // KARAR101 (101+; SRD 5.2.1 s. 182): yakalamayı bırakmak eylemsiz.
  if (cmd.type === 'release_grapple') {
    const r = releaseGrappleEvents(state, actor, cmd.targetId);
    return r.ok ? finish(state, r.events) : fail(r.error);
  }
  // KARAR101 (101+; SRD 5.2.1 s. 92): kalkan tak/çıkar (Utilize eylemi; ekonomi `economy.ts`).
  if (cmd.type === 'shield_toggle') {
    const why = shieldToggleProblem(state, actor);
    if (why) return fail(why);
    return finish(state, [{ type: 'shield_changed', actorId: actor.id, on: !!actor.shieldOff }]);
  }
  if (cmd.type === 'stabilize') {
    const target = state.combatants[cmd.targetId];
    if (!target) return fail('Hedef bulunamadı.');
    if (target.id === actor.id) return fail('Kendini stabilize edemezsin.');
    // KARAR101 (101+, SRD Knocking Out): bayıltılana ilk yardım (eylem, DC 10 WIS (Medicine)) Unconscious'ı bitirir.
    const firstAid = !!target.knockedOut && karar101On(state);
    if (target.life !== 'dying' && !firstAid) return fail('Hedef ölmekte değil.');
    // Kuyruk 19 (SRD Healer's Kit): kitle zarsız stabilize; kitsiz WIS (Medicine) DC 10 (`srdK19`; eskide yalnızca WIS).
    const k19s = !!globalRule(state, 'srdK19');
    if (k19s && actor.traits?.includes('healers-kit')) {
      events.push({ type: 'stabilized', actorId: actor.id, targetId: target.id, natural: 20, success: true });
      return { ok: true, state: applyEvents(state, events), events };
    }
    // Görev BECERI-SRD (144+, D3): Medicine bonusu ortak yoldan (`skillBonus`: Jack of All Trades, eşyanın beceri eki).
    const med = beceriSrdOn(state) ? skillBonus(actor, 'medicine') : k19s ? actor.skills?.medicine ?? actor.modifiers.wis : actor.modifiers.wis;
    // GENEL96 A16/F2/F12/B16 (sürüm 96+; SRD 5.2.1 s. 7: doğal 20/1 yalnız saldırı zarında otomatik; s. 18 Stabilizing DC 10
    // WIS (Medicine)): ortak kontrol yolu (Frightened/Poisoned/alt soy kipi, Exhaustion ve eklenti zarları, ikinci şans).
    if (genel96On(state)) {
      // Kontrole yardım (Help, 144+): avantaj; kontrolle biter.
      const help = helpFor(state, actor, 'medicine');
      const mode = checkMode(actor, 'medicine', checkBase(state, actor, helpBase(help), 'medicine'));
      const r = rollD20(mode, rollTag(rng, { kind: 'check', by: actor.id, bonus: med }));
      const fin = finishCheck(actor, 'medicine', r.kept, med, 10, mode, rng);
      events.push({ type: 'stabilized', actorId: actor.id, targetId: target.id, natural: r.kept, success: fin.total >= 10 }, ...helpUsed(actor, help), ...omuzTepkisi(fin.extra));
      return { ok: true, state: applyEvents(state, events), events };
    }
    const roll = rollD20('normal', rollTag(rng, { kind: 'check', by: actor.id, bonus: med }));
    const success = roll.kept === 20 || (roll.kept !== 1 && roll.kept + med >= 10);
    events.push({ type: 'stabilized', actorId: actor.id, targetId: target.id, natural: roll.kept, success });
    return { ok: true, state: applyEvents(state, events), events };
  }

  if (cmd.type === 'cast_spell') return executeCast(state, actor, cmd, rng);
  if (cmd.type === 'action_surge') return executeActionSurge(state, actor);
  if (cmd.type === 'shove') return executeShove(state, actor, cmd.targetId, cmd.effect, rng);
  if (cmd.type === 'grapple') return executeGrapple(state, actor, cmd.targetId, rng);
  if (cmd.type === 'second_wind') return executeSecondWind(state, actor, rng);
  if (cmd.type === 'rage') return executeRage(state, actor);
  if (cmd.type === 'reckless') return executeReckless(state, actor);
  if (cmd.type === 'use_feature') return executeUseFeature(state, actor, cmd, rng);
  // Görev SORCERER: Font of Magic.
  if (cmd.type === 'font_of_magic') return executeFontOfMagic(state, actor, cmd.mode, cmd.level);
  if (cmd.type === 'focus_action') return executeFocusAction(state, actor, cmd.action, rng);
  if (cmd.type === 'change_floor') return executeChangeFloor(state, actor, rng);
  if (cmd.type === 'stunning_strike') return executeStunningStrike(state, actor, cmd.targetId, rng);
  if (cmd.type === 'eldritch_smite') return executeEldritchSmite(state, actor, rng);
  if (cmd.type === 'bonus_strike') return executeBonusStrike(state, actor, cmd.targetId, cmd.technique, rng, !!cmd.crossSide);
  if (cmd.type === 'sphere_roll') return executeSphereRoll(state, actor, cmd.to);
  if (cmd.type === 'command_summons') return executeCommandSummons(state, actor);
  if (cmd.type === 'sphere_carry') return executeSphereCarry(state, actor, cmd.targetId, !!cmd.drop);
  if (cmd.type === 'spell_followup') {
    // Kuyruk K66a (sürüm 50): Earthquake yarığının yerleştirilmesi.
    if (cmd.choice?.startsWith('fissure:')) return executeFissurePlace(state, actor, cmd);
    // Kuyruk K62 (sürüm 46): parlayan boncuğa dokunma / fırlatma.
    if (cmd.choice === 'bead') return executeBeadTouch(state, actor, cmd.targetId, cmd.targetHex, rng);
    // Kuyruk P11: saklı büyünün ateşlenmesi.
    if (cmd.choice === 'sakli') {
      // Kuyruk P12 (sürüm 43+): dost tetiği (`sourceId` saklayan): büyüyü saklayan yapar, dostun ekonomisi harcanmaz.
      const owner = allyStoredOwner(state, actor, cmd.sourceId);
      if (owner === 'yok') return fail('Bu saklı büyüyü tetikleyemezsin.');
      return executeFireStored(state, owner ?? actor, cmd, rng);
    }
    // Görev B1: süreli tekrar (Heat Metal, Call Lightning, Vampiric Touch, Gust of Wind).
    // Kuyruk 19: Telekinesis sonraki turlarda Magic eylemiyle.
    const tk = spells.find((x) => x.name === actor.concentration?.spell);
    if (tk && telekinesisOn(state, tk)) return executeTelekinesis(state, actor, tk, { targetId: cmd.targetId, dest: cmd.targetHex, lift: cmd.choice === 'lift' }, rng, true);
    // Kuyruk 19: Dispel Evil and Good (Break Enchantment, Dismissal).
    if (dispelEvilSpellOf(state, actor)) return executeDispelEvil(state, actor, cmd.targetId, rng);
    // Kuyruk 19: Tree Stride (her tur bir kez ağaçtan ağaca).
    if (cmd.targetHex && strideSpellOf(state, actor)) return executeStride(state, actor, cmd.targetHex);
    // Kuyruk 19: Faithful Hound taşıma (hedef altıgen).
    if (cmd.targetHex && movableZoneOf(state, actor)) return executeZoneShift(state, actor, cmd.targetHex, cmd.targetHexes);
    // Kuyruk A6: elde tutulan büyü (Produce Flame) ve sürüme göre tekrar alanları; noktaya tekrar (Call Lightning).
    const fsp = spells.find((x) => x.name === (heldFollow(state, actor)?.spell ?? actor.concentration?.spell));
    if (fsp && mechanicsAt(state, fsp).repeat) return executeRepeat(state, actor, cmd.targetId, rng, cmd.choice, cmd.targetHex);
    return executeFollowup(state, actor, cmd.targetId, rng);
  }

  // Yerdeyken yürüme/atlama: önce otomatik ayağa kalkar (hızın yarısı).
  if (needsStand(actor, cmd)) {
    const stood = standUpEvents(actor, state);
    // Kuyruk 20 A2: kalkacak hareket kalmadıysa (hız 0 değilken) sürünür (SRD 5.2.1 Crawling; kural sürümü 2).
    const crawl = typeof stood === 'string' && cmd.type === 'move' && srdConditions(state) && !speedZero(actor.conditions);
    if (crawl) return executeMove(state, actor, cmd.to, rng, cmd.dikkatli);
    if (typeof stood === 'string') return fail(stood);
    const up = applyEvents(state, stood);
    const r = executeCommand(up, cmd, ctx, rng);
    return r.ok ? { ok: true, state: r.state, events: [...stood, ...r.events] } : r;
  }
  if (cmd.type === 'mount') {
    const r = executeMount(state, actor, cmd.mountId);
    // Kuyruk MB2 (74+): bu turda henüz oynamamış binek kontrollü olunca tur başı kancaları binicinin turunda çalışır.
    const m = r.ok ? r.state.combatants[cmd.mountId] : undefined;
    if (!r.ok || !m?.ridTurn?.hooks || m.ridTurn.round !== r.state.round || state.combatants[cmd.mountId]?.ridTurn?.round === state.round) return r;
    const chain = turnStartChain(r.state, m.id, rng);
    return finish(state, [...r.events, ...chain.events]);
  }
  if (cmd.type === 'dismount') return executeDismount(state, actor, cmd.to, cmd.toFt);
  // Görev KARAR104 (sürüm 104, A2): yapışan kendi hareketiyle ayrılır (5 ft), sonra yürür/atlar.
  if (cmd.type === 'move' || cmd.type === 'jump' || cmd.type === 'shift_move') {
    const det = detachSelfEvents(state, actor);
    if (typeof det === 'string') return fail(det);
    if (det.length) {
      const r = executeCommand(applyEvents(state, det), cmd, ctx, rng);
      return r.ok ? { ok: true, state: r.state, events: [...det, ...r.events] } : r;
    }
  }
  // Kuyruk 19 (Mounted Combat): binici kendi yürümez; bineği taşır.
  if (actor.riding && (cmd.type === 'move' || cmd.type === 'jump' || cmd.type === 'shift_move')) return fail('Bineğin üstündesin: önce in (bineğin hareketiyle taşınırsın).');
  // Kuyruk MB1 (68+): binicinin kendi tırmanması, dikey hareketi ve aşağı atlaması da yok (bineğin irtifasını izler).
  if (actor.riding && binekOn(state) && (cmd.type === 'climb' || cmd.type === 'jump_down' || (cmd.type === 'vertical_move' && !cmd.targetId && !cmd.objectId))) return fail('Bineğin üstündesin: önce in (bineğin hareketiyle taşınırsın).');
  // Kuyruk MB3 (69+, B14 ⚠): tırmanma hızı olmayan binek binicisiyle tırmanamaz (duvar, sur, katman uçurumu; K71b Çeviklik
  // tırmanışı dahil). Uçuş, Levitate, merdiven ve suda yükselme tırmanma değil.
  if (actor.rider && binekMb3On(state) && !climbs(actor, state) && !fliesOrHovers(actor) && (cmd.type === 'climb'
    || (cmd.type === 'vertical_move' && !cmd.targetId && !cmd.objectId && cmd.toFt > 0 && cmd.toFt > (actor.altitudeFt ?? 0)
      && !actor.effects?.some((e) => e.levitate) && !(actor.pos && stairsAt(state, actor.pos).length)))) return fail('Binici varken tırmanılamaz: bineğin tırmanma hızı yok.');
  // Kuyruk MB1 (68+, B13 ⚠): binicisi üstündeki binek kazamaz (yer altında binici yok); suya dalış serbest.
  if (actor.rider && binekOn(state) && cmd.type === 'vertical_move' && !cmd.targetId && !cmd.objectId && cmd.toFt < 0 && !inWater(state, actor)) return fail('Binici varken kazılamaz: önce binici insin.');
  if (cmd.type === 'move') return cmd.toFt !== undefined ? executeAirMove(state, actor, cmd.to, cmd.toFt, rng) : executeMove(state, actor, cmd.to, rng, cmd.dikkatli);
  if (cmd.type === 'shift_move') return executeShiftMove(state, actor, cmd.to, rng);
  if (cmd.type === 'superior_defense') return executeSuperiorDefense(state, actor);
  if (cmd.type === 'steed_action') return executeSteedAction(state, actor, cmd.kind, rng, cmd.targetId, cmd.to, !!cmd.crossSide);
  if (cmd.type === 'initiative_swap') return executeInitiativeSwap(state, actor, cmd.allyId);
  if (cmd.type === 'jump') return executeJump(state, actor, cmd.to, rng);
  if (cmd.type === 'climb') return executeClimb(state, actor, cmd.to, rng);
  if (cmd.type === 'jump_down') return executeJumpDown(state, actor, cmd.to, rng);
  if (cmd.type === 'stand_up') return executeStandUp(state, actor);
  if (cmd.type === 'escape_grapple') return executeEscapeGrapple(state, actor, rng);
  if (cmd.type === 'hide') return executeHide(state, actor, rng);
  if (cmd.type === 'search') return executeSearch(state, actor, rng);
  // Görev KALE-GECE-KAPISI (128): kepengi kaldır, kilidi aç (eylem).
  if (cmd.type === 'gate_lift') return executeGateLift(state, actor, rng);
  if (cmd.type === 'gate_pick') return executeGatePick(state, actor, rng);
  if (cmd.type === 'pull') return executePull(state, actor, cmd.targetId, rng);
  if (cmd.type === 'escape') return executeEscape(state, actor, rng);
  if (cmd.type === 'summon_move') return executeSummonMove(state, actor, cmd.to, cmd.ramId, rng, cmd.hand);
  if (cmd.type === 'haste_action') {
    // CILA (Haste): eylemini kullandıktan sonra turda bir ek eylem.
    if (!actor.effects?.some((e) => e.extraAction)) return fail('Haste etkisi yok.');
    if (actor.economy.hasteUsed) return fail('Haste\'in ek eylemi bu tur kullanıldı.');
    // Kuyruk A6 (sürüm 35): ek eylem asıl eylemden önce de alınabilir (SRD "an additional action on each of its turns").
    if (ruleVersion(state) >= 35 && !actor.economy.action && actor.economy.attacksLeft === 0) return finish(state, [{ type: 'haste_action', actorId: actor.id, first: true }]);
    if (!actor.economy.action || actor.economy.attacksLeft > 0) return fail('Önce eylemini kullanmalısın.');
    return finish(state, [{ type: 'haste_action', actorId: actor.id }]);
  }
  if (cmd.type === 'attack_gate') return withBumerangThrow(state, actor, cmd.option, executeAttackGate(state, actor, cmd.at, cmd.option, rng));
  if (cmd.type === 'dodge') return executeDodge(state, actor);
  // Hazırla (Ready, sürüm 90; SRD 5.2.1 s.186–187).
  if (cmd.type === 'ready') return executeReady(state, actor, cmd);
  if (cmd.type === 'help') return executeHelp(state, actor, cmd.targetId, rng, cmd.skill);
  if (cmd.type === 'distract') return executeDistract(state, actor, cmd.at);
  if (cmd.type === 'call_companion') return executeCallCompanion(state, actor, cmd);
  if (cmd.type === 'recall_companion') return executeRecallCompanion(state, actor);
  if (cmd.type === 'use_item') return executeUseItem(state, actor, cmd.itemId, cmd.targetId, rng, !!cmd.crossSide);
  if (cmd.type === 'moral_rally') return executeRally(state, cmd);
  if (cmd.type === 'dash') {
    const dashed: BattleEvent[] = [{ type: 'dashed', actorId: actor.id }];
    return { ok: true, state: applyEvents(state, dashed), events: dashed };
  }
  if (cmd.type === 'disengage') {
    const done: BattleEvent[] = [{ type: 'disengaged', actorId: actor.id }];
    return { ok: true, state: applyEvents(state, done), events: done };
  }

  if (cmd.type === 'change_height') {
    if (state.map) return fail('Haritalı savaşta yükseklik altıgenden gelir.');
    if (speedZero(actor.conditions)) {
      return fail('Hareket edemiyor: hızı 0.');
    }
    const from = actor.height;
    const to: Height = cmd.toHeight;
    if (to === from) return fail('Zaten bu konumda.');
    let change: BattleEvent;
    if (to < from) {
      change = { type: 'height_changed', actorId: actor.id, from, to, moved: true, check: null };
    } else {
      const dc = 12 + 3 * (to - from - 1);
      // GENEL96 F2 (sürüm 96+; SRD 5.2.1 s. 7): yetenek kontrolünde doğal 20/1 otomatik değil; ortak kontrol kipi ve zarları.
      const g96 = genel96On(state);
      // Görev BECERI-SRD (144+, D2): tırmanma Strength (Athletics) (`climbMod` = en iyi Athletics/Acrobatics değil); kontrole yardım.
      const climbBonus = beceriSrdOn(state) ? skillBonus(actor, 'athletics') : actor.climbMod;
      const help = helpFor(state, actor, 'athletics');
      const mode = g96 ? checkMode(actor, 'athletics', checkBase(state, actor, helpBase(help), 'athletics')) : 'normal';
      const roll = rollD20(mode, rollTag(rng, { kind: 'check', by: actor.id, bonus: climbBonus }));
      const total = g96 ? finishCheck(actor, 'athletics', roll.kept, climbBonus, dc, mode, rng).total : roll.kept + climbBonus;
      const success = g96 ? total >= dc : roll.kept === 20 || (roll.kept !== 1 && total >= dc);
      change = { type: 'height_changed', actorId: actor.id, from, to, moved: success, check: { natural: roll.kept, total, dc } };
      events.push(...helpUsed(actor, help));
    }
    if (change.type === 'height_changed' && change.moved) {
      // Haritasız savaşta aynı yükseklikteki düşmanlar "erişimde" sayılır: ayrılmadan hemen önce
      // fırsat saldırısı; düşerse yer değiştiremez.
      const opportunity = opportunityAttacks(state, actor.id, null, rng);
      events.push(...opportunity);
      if ((applyEvents(state, opportunity).combatants[actor.id]?.hp ?? 0) <= 0) return finish(state, events);
    }
    events.push(change);
    // Yükseklik değişince yayılıma (Spirit Guardians) giren veya yayılımı getiren büyücü.
    const moved = applyEvents(state, events);
    if (moved.combatants[actor.id]?.height !== from) events.push(...auraStepEvents(moved, actor.id, null, null, rng, from));
    return finish(state, events);
  }

  if (cmd.type === 'offhand_attack') return executeOffhandAttack(state, actor, cmd.targetId, rng, cmd.cunning);
  // Görev F: Steady Aim ve Horde Breaker.
  if (cmd.type === 'steady_aim') {
    if (!hasTrait(actor, 'steady-aim')) return fail('Steady Aim yok.');
    if (actor.movementUsed > 0) return fail('Steady Aim: bu tur hareket etmemiş olmalısın.');
    return finish(state, [{ type: 'steady_aim_used', actorId: actor.id, turn: turnKey(state) }]);
  }
  if (cmd.type === 'horde_breaker') {
    const t = state.combatants[cmd.targetId];
    if (!t) return fail('Hedef bulunamadı.');
    const why = hordeProblem(state, actor, t, cmd.option);
    if (why) return fail(why);
    const r = weaponAttackEvents(state, actor, t, cmd.option, rng, false, false, { traitTurns: { 'horde-breaker': turnKey(state) } });
    return r.ok ? finish(state, r.events) : r;
  }
  if (cmd.type === 'breath_weapon') return executeBreathWeapon(state, actor, cmd.shape, cmd.targetHex, rng);
  // Görev S2: nesneye saldırı ve nesne kullanımı.
  // Kuyruk 30 D1: bulunmamış gizli nesneyle yalnızca Game Master etkileşir.
  if ((cmd.type === 'attack_object' || cmd.type === 'object_use') && !ctx.isGm) {
    const hid = state.map?.objects?.find((o) => o.id === cmd.objectId);
    if (hid && concealed(state, hid)) return fail('Böyle bir nesne görünmüyor.');
  }
  if (cmd.type === 'attack_object') return withBumerangThrow(state, actor, cmd.option, executeAttackObject(state, actor, cmd.objectId, cmd.option, rng));
  // Kuyruk 24: Orman nesneleri (heykelin gözü, çadır, ağaç, kemik yığını) önce; değilse genel nesne kuralları.
  // Görev K26: kola bağlı kapı, balista.
  // A1: oyuncunun "Nesne fırlat" komutu (K53 nesne hareketi).
  if (cmd.type === 'object_use' && cmd.action === 'throw') {
    const p = playerThrowObject(state, actor, cmd.objectId, cmd.to);
    if ('problem' in p) return fail(p.problem);
    const r = throwObject(state, actor.pos as NonNullable<typeof actor.pos>, cmd.objectId, cmd.to as NonNullable<typeof cmd.to>, actor.id, rng, p.hit, p.range);
    return 'problem' in r ? fail(r.problem) : finish(state, r.events);
  }
  if (cmd.type === 'object_use') return executeHighlandsUse(state, actor, cmd.objectId, cmd.action, cmd.to, rng) ?? executeWildsUse(state, actor, cmd.objectId, cmd.action, rng) ?? executeForestUse(state, actor, cmd.objectId, cmd.action, rng) ?? executeObjectUse(state, actor, cmd.objectId, cmd.action, cmd.to, rng);
  if (cmd.type === 'wild_shape') return executeWildShape(state, actor, cmd.form);
  if (cmd.type === 'wild_resurgence') return executeWildResurgence(state, actor, cmd.mode, cmd.uses);
  // Kuyruk 19: kalan Eldritch Invocation'lar.
  if (cmd.type === 'familiar_strike') return executeFamiliarStrike(state, actor, cmd.targetId, rng);
  if (cmd.type === 'familiar_order') return executeFamiliarOrder(state, actor);
  if (cmd.type === 'gaze') return executeGaze(state, actor, cmd.targetId);
  if (cmd.type === 'monster_ability') return executeMonsterAbility(state, actor, cmd.abilityId, cmd.targetId, cmd.targetHex, rng, cmd.option, !!cmd.crossSide);
  if (cmd.type === 'retreat') return fail('Bilinmeyen komut.');
  // Kuyruk S2 (sürüm 41): dikey hareket, eşya bırakma ve yerden alma.
  // Kuyruk K66a (sürüm 50): yarıktaki uçmayan yaratık tırmanır (çift maliyet; 0 ft'te bitişik zemine çıkış).
  if (cmd.type === 'vertical_move' && !cmd.objectId && (!cmd.targetId || cmd.targetId === actor.id) && fissureClimbApplies(state, actor)) return executeFissureClimb(state, actor, cmd);
  if (cmd.type === 'vertical_move') return executeVerticalMove(state, actor, cmd, rng);
  if (cmd.type === 'drop_item') return cmd.item === 'flame-blade' ? executeDropBlade(state, actor) : executeDropItem(state, actor, cmd.item);
  if (cmd.type === 'pick_up') return executePickUp(state, actor, cmd.objectId);

  // Silah saldırısı
  const target = state.combatants[cmd.targetId];
  if (!target) return fail('Hedef bulunamadı.');
  if (cmd.type !== 'attack') return fail('Bilinmeyen komut.');
  // Kuyruk 19: Brutal Strike seçenekleri (Improved: Staggering, Sundering; 17'de iki farklı etki).
  if ((cmd.brutal && !brutalOptions(actor).blows.includes(cmd.brutal)) || (cmd.brutal2 && (brutalOptions(actor).max < 2 || cmd.brutal2 === cmd.brutal || !brutalOptions(actor).blows.includes(cmd.brutal2)))) return fail('Bu Brutal Strike seçeneği yok.');
  const why = cunningProblem(actor, cmd.cunning ?? []) ?? ((cmd.cunning ?? []).includes('poison') && !featuresOn(state) ? 'Poison bu kural sürümünde yok.' : null);
  if (why) return fail(why);
  // Kuyruk 18 H3: Tactical Master (Fighter 9): ustalığı olan silahta saldırı başına Push, Sap ya da Slow.
  const tm = cmd.mastery && TACTICAL.includes(cmd.mastery) && actor.traits?.includes('tactical-master') && cmd.option.mastery && globalRule(state, 'tacticalMaster');
  const option = tm ? { ...cmd.option, mastery: cmd.mastery as NonNullable<typeof cmd.option.mastery> } : cmd.option;
  const r = weaponAttackEvents(state, actor, target, option, rng, false, false, { ...(cmd.cunning?.length ? { cunning: cmd.cunning } : {}), ...(cmd.brutal ? { brutal: cmd.brutal } : {}), ...(cmd.brutal2 ? { brutal2: cmd.brutal2 } : {}), action: true });
  if (!r.ok) return r;
  // Kuyruk 19: Grappler feat'i Punch and Grab: Attack eylemindeki Unarmed Strike isabetinde hasar + Grapple (turda bir kez).
  if (cmd.grab && punchAndGrabReady(state, actor, option) && r.events.some((e) => e.type === 'attack_resolved' && e.hit && e.targetId === target.id)) {
    const s1 = applyEvents(state, r.events);
    const g = executeGrapple(s1, s1.combatants[actor.id] as Combatant, target.id, rng);
    const mark: BattleEvent = { type: 'trait_turn', actorId: actor.id, trait: 'punch-and-grab', key: turnKey(state) };
    return finish(state, [...r.events, mark, ...(g.ok ? g.events : [])]);
  }
  return finish(state, r.events);
}

/**
 * Kuyruk 31: bitmiş Serüven savaşında keşif yürüyüşü. Parti üyesi (ayakta) hareket sınırı sıfırlanmış olarak yürür
 * (`explore_step` + normal `move` olayları); savaş bitmiş kalır. Yalnızca savaşın `explore` alanı varsa.
 */
/** Kuyruk 31/32: keşif açık mı: Serüven savaşı bitmiş ya da sahada ayakta düşman yok (koridor yürüyüşü). */
export function exploreReady(state: BattleState): boolean {
  if (!state.explore) return false;
  if (state.status === 'finished') return true;
  return state.status === 'active' && !Object.values(state.combatants).some((c) => c.side === 'enemies' && c.hp > 0 && !c.summon?.gone);
}

/** Kuyruk 31: keşifte yürüyecek savaşçının hareket görünümü (sıfırlanmış hareket, sıra onda); arayüz yürünebilir altıgenleri bununla hesaplar. */
export function exploreView(state: BattleState, actorId: string): BattleState {
  const reset = applyEvents(state, [{ type: 'explore_step', actorId }]);
  return { ...reset, status: 'active', turnIndex: Math.max(0, reset.order.indexOf(actorId)) };
}

function executeExploreMove(state: BattleState, cmd: Extract<Command, { type: 'explore_move' }>, ctx: CommandContext, rng: Rng): CommandResult {
  if (!exploreReady(state)) return fail('Keşif yalnızca bitmiş (ya da düşmansız) Serüven savaşında.');
  const c = state.combatants[cmd.actorId];
  if (!c || c.side !== 'party' || c.civilian || c.hp <= 0 || !c.pos) return fail('Bu savaşçı keşfe çıkamaz.');
  const step: BattleEvent = { type: 'explore_step', actorId: c.id };
  const reset = applyEvents(state, [step]);
  const live: BattleState = { ...reset, status: 'active', turnIndex: Math.max(0, reset.order.indexOf(c.id)) };
  const r = executeCommand(live, { type: 'move', actorId: c.id, to: cmd.to }, ctx, rng);
  if (!r.ok) return r;
  return { ok: true, state: { ...r.state, status: state.status, turnIndex: state.turnIndex }, events: [step, ...r.events] };
}

/**
 * Tur sonu kanca zinciri (sırası biten savaşçı için; Kuyruk MB2'de kontrollü bineğe de). `global`: tur başına bir kez
 * çalışan genel tur sonu (`anyTurnEndEvents`) dahil mi. Olaylar tek tek uygulanarak üretilir (eski satır içi kodla aynı sıra).
 */
function turnEndChain(state: BattleState, id: string, rng: Rng, global: boolean): { events: BattleEvent[]; state: BattleState } {
  const events: BattleEvent[] = [];
  let cur = state;
  const push = (evs: readonly BattleEvent[]) => { events.push(...evs); cur = applyEvents(cur, evs as BattleEvent[]); };
  // Görev MALEK-CAGIRMA (185+): süzülen bossun kendi turundaki uçuşu biter, süzülme yüksekliğine iner (harita etkilerinden önce).
  push(suzulmeTurSonu(cur, id));
  // Tur sonu harita etkileri (sıcak, soğuk, alevde bitirme) sırası biten için.
  const ending = turnEndMapEvents(cur, cur.combatants[id] as Combatant, rng);
  push(ending);
  // Görev KARAR104-KALAN A6 (104+): Supreme Sneak siperi turun sonunda.
  push(supremeSneakEndEvents(cur, id));
  // Turunu düşman yayılımında (Spirit Guardians) bitiren save yapar.
  const aura = auraTurnEndEvents(cur, cur.combatants[id] as Combatant, rng);
  push(aura);
  // Rage: bu tur uzatılmadıysa biter.
  const rageEnd = rageTurnEndEvents(cur.combatants[id] as Combatant);
  push(rageEnd);
  // Süreli durumlar: sırası biten savaşçının tur sonu sayaçları ("sonuna dek", "save ends").
  const timedEnd = timerEvents(cur, id, 'turnEnd', rng);
  push(timedEnd);
  // Süren etkilerin tur sonu (Görev B1): gecikmeli hasar (Acid Arrow), tekrar save (Slow, Ray of Enfeeblement).
  const fxEnd = [...effectTurnEndEvents(cur, id, rng)];
  push(fxEnd);
  // Görev TARAF-KILIDI (175+): tarafın özgür üyesi kalmadıysa yönetilen üye yeniden kurtarma atar.
  push(tarafKilidiEvents(cur, id, rng));
  // Kuyruk K20 (ev kuralı): Celestial Kırık Kanat iner, Parlayan Ruh aurası.
  const celEnd = celestialTurnEndEvents(cur, id, rng);
  push(celEnd);
  // Kuyruk U1a (sürüm 61+): zorunlu inişli uçuş (`ucus.zorunluInis`) tur sonunda biter.
  const glideEnd = glideTurnEndEvents(cur, id);
  push(glideEnd);
  // Kuyruk 19: Telekinesis: önceki turun hedefi bırakılır (havadaysa düşer).
  // Görev ZEMIN-SRD (225+): şiddetli rüzgârda havada kalan uçan düşer.
  push(ruzgarTurSonu(cur, id, rng));
  const tkEnd = telekinesisTurnEndEvents(cur, id, rng);
  push(tkEnd);
  // K17 G2 (kural sürümü 13): Monk Self-Restoration: tur sonunda Charmed, Frightened ve Poisoned biter.
  const restored = selfRestorationEvents(cur, id);
  push(restored);
  // Büyü alanlarında tur bitirmek (Görev B2: Grease, Moonbeam, Flaming Sphere, ruh sürüsü).
  const zoneEnd = zoneTurnEvents(cur, id, 'end', rng);
  push(zoneEnd);
  // Kuyruk K61 (sürüm 44): büyücünün alanı her tur sonunda alandakileri tetikler (Earthquake).
  const casterEnd = casterEndZoneEvents(cur, id, rng);
  push(casterEnd);
  // Kuyruk K66a (sürüm 50): Earthquake'in bu turda yerleştirilen yarıkları açılır (sıradakinin turu başında açık).
  const opened = fissureOpenEvents(cur, id, rng);
  push(opened);
  // Kuyruk K66b (sürüm 50): Earthquake tur sonunda alandaki yapılara 50 Bludgeoning (çöküş, enkaz).
  const quaked = quakeTurnEndEvents(cur, id, rng);
  push(quaked);
  // Kuyruk K62 (sürüm 46): Delayed Blast Fireball boncuğu +1d6.
  const beadGrow = beadTurnEndEvents(cur, id);
  push(beadGrow);
  // Kuyruk K53 S5: veriden auraların tur sonu tetikleri.
  const auraEnd = auraTriggerEvents(cur, id, 'turnEnd', rng);
  push(auraEnd);
  // Kuyruk 19 (srdK19): canavarın tur sonu yetenekleri (Heat Aura, Mucus Cloud, akan su, Hydra başları).
  const monEnd = monsterTurnEvents(cur, cur.combatants[id] as Combatant, 'end', rng);
  push(monEnd);
  if (global) push(anyTurnEndEvents(cur));
  // Kuyruk 19 (srdK19): tur sonu canavar tepkileri (Ink Cloud, Pursuit).
  const reactEnd = reactionTurnEndEvents(cur, id, rng);
  push(reactEnd);
  // KUCUK-MOTOR 3 (202+): ertelenen vuruş (Kader Saptırma) turun en sonunda.
  push(turnEndHookEvents(cur, id, rng));
  return { events, state: cur };
}

/**
 * Tur başı kanca zinciri (sırası gelen savaşçı için; Kuyruk MB2'de kontrollü bineğe de). `skip`: süren etki turunu
 * aldırıyor (Command). Olaylar tek tek uygulanarak üretilir (eski satır içi kodla aynı sıra).
 */
function turnStartChain(state: BattleState, id: string, rng: Rng): { events: BattleEvent[]; state: BattleState; skip: boolean } {
  const events: BattleEvent[] = [];
  let cur = state;
  const c0 = cur.combatants[id] as Combatant;
  const push = (evs: readonly BattleEvent[]) => { events.push(...evs); cur = applyEvents(cur, evs as BattleEvent[]); };
  // Kuyruk 33: boss'un turu başlarken efsanevi eylem kullanımları yenilenir.
  const refresh = legendaryRefreshEvents(cur, id);
  push(refresh);
  const start = startOfTurnEvents(c0, rng);
  push(start);
  // Kuyruk 19 (srdK19): canavar yeteneklerinin şarjı ve tur başı yetenekleri (güneş, Barbed Hide, yutulanlar, Berserk).
  const monStart = [...abilitiesOf(cur, c0).filter((a) => a.recharge !== undefined && c0.abilityRecharge?.includes(a.id)).map((a) => {
    const d6 = rollDie(6, rollTag(rng, { kind: 'recharge', by: c0.id }));
    return { type: 'ability_recharge', actorId: c0.id, abilityId: a.id, d6, recharged: d6 >= (a.recharge ?? 6) } as BattleEvent;
  }), ...monsterTurnEvents(cur, cur.combatants[id] as Combatant, 'start', rng)];
  push(monStart);
  // Bitişikteki gizli düşmanları fark eder (Görev K).
  const noticed = noticeEvents(cur, cur.combatants[id] as Combatant);
  push(noticed);
  const startMap = turnStartMapEvents(cur, cur.combatants[id] as Combatant, rng);
  push(startMap);
  // Tur başlatana düşman tepkisi (Unnerving Gaze; Görev R1).
  const gaze = turnStartReactions(cur, id, rng);
  push(gaze);
  // Süreli durumlar: sırası gelen savaşçının tur başı sayaçları ("başına dek", Kaçın, Yardım).
  const timedStart = timerEvents(cur, id, 'turnStart', rng);
  push(timedStart);
  // Süren durum hasarı (zehir, cehennem yarası): sırası gelenin tur başında.
  const dot = dotEvents(cur, id, rng);
  push(dot);
  // Süren etkiler (Görev R2): geçici HP (Heroism), süregelen hasar ve save (Searing Smite), Command.
  // Büyü alanında tur başlatmak (Görev B2: Web, Sleet Storm, Stinking Cloud).
  // Kuyruk 19: büyücünün turunun başında ondan uzaklaşan bulut (Cloudkill).
  const preDrift = cur;
  const drift = [...zoneDriftEvents(cur, id)];
  push(drift);
  // Mekanik matris B21 (sürüm 83): kayan bulut yeni kapladığı yaratığa save attırır ("when the Sphere moves into its space").
  push(zoneDriftEnterEvents(preDrift, cur, drift, rng));
  // Kuyruk 19: büyücünün tur başı alanı (Faithful Hound ısırığı).
  const bite = casterTurnZoneEvents(cur, id, rng);
  push(bite);
  // Görev KARAR104 (sürüm 104, A1): aşamalı alanların bu tur başındaki aşaması (Storm of Vengeance).
  const stormStage = stormStageEvents(cur, id, rng);
  push(stormStage);
  const zoneStart = zoneTurnEvents(cur, id, 'start', rng);
  push(zoneStart);
  const auraStart = auraTriggerEvents(cur, id, 'turnStart', rng);
  push(auraStart);
  // GECE-KATALOG-KALAN (110; yalnız veride `ownerTurnStart` aura varken): sahibinin tur başında tek hedefli aura (Mirage Vesvese).
  push(auraOwnerTurnEvents(cur, id, rng));
  // Kuyruk K54b: kayıtlı tur başı kancaları (imza: Arazi Okuma).
  const hooked = turnStartHookEvents(cur, id, rng, applyEvents);
  push(hooked);
  const fx = effectTurnStartEvents(cur, id, rng);
  push(fx.events);
  const celStart = celestialTurnStartEvents(cur, id);
  push(celStart);
  const glideStart = glideTurnStartEvents(cur, id);
  push(glideStart);
  // Kuyruk AS1b (alt soy etkisi): zorlu arazide hız farkı.
  const soyStart = soyTurnStartEvents(cur, id);
  push(soyStart);
  return { events, state: cur, skip: !!fx.skip };
}

/**
 * Kuyruk MB2 (74+): kontrollü bineğin komut kapısı. Komutu veren kontrollü binekse: yalnız binicisinin turunda, yalnız izinli
 * komutlar (`controlledCommandProblem`), binicinin oyuncusu da yönetir (yetki için bineğin sahibinin bağlamı döner). Kontrollü
 * binek değilse null.
 */
function controlledGate(state: BattleState, cmd: Command, ctx: CommandContext, outOfTurn: boolean): { ctx: CommandContext } | { error: string } | null {
  if (outOfTurn || !binekMb2On(state) || !('actorId' in cmd) || state.status !== 'active') return null;
  const m = state.combatants[cmd.actorId];
  if (!m || !controlledNow(state, m)) return null;
  const rider = state.combatants[m.controlledBy as string] as Combatant;
  if (state.order[state.turnIndex] !== rider.id) return { error: `${m.name} kontrollü binek: yalnız binicisinin (${rider.name}) turunda hareket eder.` };
  const why = controlledCommandProblem(m, cmd, state);
  if (why) return { error: why };
  if (canControl(m, ctx)) return { ctx };
  if (!canControl(rider, ctx)) return { error: 'Bu savaşçıyı yönetme yetkin yok.' };
  return { ctx: m.side === 'enemies' || m.civilian ? { ...ctx, isGm: true } : { ...ctx, playerId: m.ownerId ?? ctx.playerId } };
}

registerReadyChain(zeminVeNesne);
// Hazırla (Ready, sürüm 90): tutulan büyü salınırken iç komut (sıra ve eylem ekonomisi dışında; slot hazırlarken harcandı).
/** Görev KARAR104-KALAN A9: Hazırla yanıtının iç komutu (eşzamanlı; yalnız salma sırasında doğru): sıra dışı çalışır. */
let readyInner = false;
registerReadyCast((s, cmd, rng) => {
  const prev = readyInner;
  readyInner = true;
  // Görev BAGISIK-TEPKI-2 (184+): salınan büyü de büyü komutu gibi: bağışık yaratığa işlemez, o da buna hasar tepkisi vermez.
  const buyu = cmd.type === 'cast_spell' && tepki184On(s) ? cmd : null;
  const once = buyu ? buyuKapsamiAc(buyu.actorId, buyu.slotLevel ?? spellBaseLevel(buyu.spellName), ilkBuyuDezavantaji(s, buyu.actorId)) : null;
  if (buyu) buyuAdiYaz(buyu.spellName, buyu.choice);
  try {
    const r = executeCommand(s, cmd, { isGm: true, playerId: s.combatants[(cmd as { actorId: string }).actorId]?.ownerId ?? null }, rng);
    const suzulen = buyu && r.ok ? spellImmuneFilter(s, buyu, r.events) : null;
    const yutulan = buyu && r.ok ? yutmaSuzgeci(s, buyu, suzulen ?? r.events) : null;
    return yutulan ? finish(s, yutulan) : suzulen ? finish(s, suzulen) : r;
  } finally { readyInner = prev; if (buyu) buyuKapsamiKapat(once); }
});
