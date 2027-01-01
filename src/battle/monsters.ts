/** Canavar saldırıları: şablondan gelen saldırılar, nefes (save), Recharge ve Multiattack. */
import { menzilliIz } from './yakinKarsilikSurum';
import { imzaSilahOf, imzaSilahOfKey, type ImzaSilahi } from './imzaSilah';
import { tekParca, vurusParcalari } from './elmasKabuk';
import { ozelOf } from './ozelCanavar';
import { reactedTarget } from './bossEsya113';
import { nefsEkZarlari } from './nefsCore';
import { dominantType } from './sakatlik';
import { gucOf } from './katalog109Data';
import { saveExtraEvents, saveExtraRolls, saveExtraTypes } from './katalog109Hit';
import { katalog109On } from './katalog109Surum';
import { attachBlock, attachEvents, attachSources } from './attach';
import { submerged } from './underwaterCore';
import { hasSwimSpeed } from './deepWater';
import { k73cOn } from './k73cSurum';
import { globalRule } from './ruleControl';
import { nonmagicalProfile } from './magicStrike';
import { surenYutuldu } from './glarginCore';
import { guardExtras, guardedType, magicalMonsterAttack, spellImmuneTo, strikeGuard, withGuard } from './bossSavunma';
import { ruleVersion } from './ruleVersion';
import { profileIn } from './zones';
import { sightConditions } from './sight';
import { sarjBekler, sarjIndex } from './nefesKip';
import { attackDice, saveDice } from './effectDice';
import { attackEffect, saveMode, timedCondition } from './durations';
import { attackEffectEvents, fitsSize, riderConditionEvents } from './grapple';
import { attackConditions, riderExtras, riderOf, riderReplace } from './riders';
import { drainEvents } from './drain';
import { buyuAdiyla, getEnvironment } from '../data';
import { extrasTotal, resolveAttack, resolveSave, rollExtras, type RolledExtra } from '../rules/attack';
import { attackSources, autoFailsStrDexSave, isAutoCritical } from '../rules/conditions';
import { adjustDamage, halfDamage } from '../rules/damage';
import { zihinHitBegin, zihinHitEnd } from './zihinCore';
import { rollD20, rollDice, rollTag, type Rng } from '../rules/dice';
import { markSources } from './mastery';
import { combineModes, environmentSources, invertMode, underwaterSources } from '../rules/modes';
import { damageEffects } from './damage-effects';
import { tepkisiBitti } from './metinSonSurum';
import { knockOutFx } from './karar101';
import { fail, finish, isTargetable, withinFiveFt, type CommandResult, type Failure, damageProfile } from './common';
import { afterAttackMarks, elusiveFilter, saveDamage, traitSources } from './classTraits';
import { applyEvents } from './reduce';
import { damagePenalty } from './effects';
import { saldiriSuzuldu, SUZULDU } from './yzSuzgec';
import { checkReach, monsterAttackReach } from './range';
import { attackHeights } from './cover';
import { isUnderwater } from './maprules';
import { distance, type Offset } from '../rules/hex';
import { executeMonsterArea, monsterAreaEvents } from './areaAttack';
import { attackCtx96 } from './genel96';
import type { BattleEvent, BattleState, Combatant, MultiStep } from './types';
import multiData from '../../data/multiattack.json';
import bizimData from '../../data/multiattack-bizim.json';
import { metinDuzelt2On } from './metinDuzelt2Surum';
import { yeniOzel } from './yeniImzaCore';
import { srdKayit } from './srdD1';
import { turnKey } from './economy';
import { ws87On } from './wildShape87Surum';
import { a2AreaDamage, withA2Extras } from './ridersA2';
import { castWithoutAction } from './eylemsizBuyu';
import { castRaw } from './castHook';
import { korumaKurtarma, korumaOf } from './korumaVurus';
import { possessSpecOf, possessionProblem, possessionStartEvents } from './possession';
import { effectiveAc, wardSources } from './divine';
import { hedefEkZarlari, zarDezavantaji } from './reactionHooks';
import { afterAttackReactions, corrodeEvents, hitReactions, targetedHookReactions, targetedReactions, type HitOutcome } from './reactions';
import { formMonsterId } from './shapeMonsterCore';
import { saveVs } from './te99Surum';
import { hexToFt } from '../rules/hexScale';
import { cmpCode } from '../rules/order';
import { uzak166 } from './mesafe166';

/** Görev METIN-DUZELT PR B (201+): yaratığın konsantrasyonla sürdürdüğü işaretin (Hunter's Mark) hedefine isabette kendi zarı (veride `isaretZari`). */
function isaretZari(state: BattleState, actor: Combatant, target: Combatant): { ad: string; dice: string; type: string } | null {
  const dice = metinDuzelt2On(state) ? yeniOzel(state, actor)?.isaretZari : undefined;
  const c = actor.concentration;
  const m = dice && c?.targetId === target.id ? buyuAdiyla(c.spell)?.mechanics : undefined;
  if (!dice || !c || m?.kind !== 'mark' || spellImmuneTo(state, target, actor.side, c.slotLevel) || surenYutuldu(target, actor.id, c.spell)) return null;
  return { ad: c.spell, dice, type: m.damageType ?? 'force' };
}

/** Tek bir canavar saldırısını çözer ve olaylarını döndürür. */
export function monsterAttackEvents(
  state: BattleState,
  actor: Combatant,
  target: Combatant,
  index: number,
  rng: Rng,
  opportunity = false,
  /** Görev KATALOG-GUC-TAM (109): çok hedefli save saldırısının sonraki hedefi (şarj denetimi ve şarj olayı yok). */
  chain = false,
): { ok: true; events: BattleEvent[] } | Failure {
  const atk = actor.attacks[index];
  if (!atk) return fail('Böyle bir saldırı yok.');
  if (sarjBekler(actor, index) && !chain) return fail(`${atk.name} henüz şarj olmadı.`);
  const inReach = checkReach(state, actor, target, monsterAttackReach(atk));
  if (!inReach.ok) return { ok: false, error: `${atk.name}: ${inReach.error}` };
  // Görev KARAR104 (sürüm 104, A2): yapışıkken saldırı kısıtı (Stirge, Cloaker, Darkmantle).
  const attachWhy = attachBlock(state, actor, target, atk.name);
  if (attachWhy) return fail(attachWhy);
  // Görev METIN-DUZELT PR B (201+): "tuttuğu Huge ya da daha küçük yaratık" (Fling, Abyssal Swallow, Cosmic Fling) kartta yazdığı gibi.
  if (atk.tuttugu && metinDuzelt2On(state)) {
    if (target.grapple?.by !== actor.id) return fail(`${atk.name}: yalnızca tuttuğu yaratığa.`);
    if (!fitsSize(target, atk.tuttugu)) return fail(`${atk.name}: hedef çok büyük.`);
  }
  // Kuyruk K64a (sürüm 48): ele geçirme engelleri save'den önce (Humanoid, 5 ft, görme, bağışıklık, PfEG, zaten ele geçirilmiş).
  const poss = possessSpecOf(state, actor, atk.name);
  const possWhy = poss ? possessionProblem(state, actor, target, poss) : null;
  if (possWhy) return fail(`${atk.name}: ${possWhy}`);
  // Kuyruk 19 (srdK19): Rust Monster Antennae: metal silah aşınması (DEX save; `reactions.ts` `corrodeEvents`).
  if (globalRule(state, 'srdK19') && formMonsterId(actor) === 'rust-monster' && atk.name === 'Antennae') {
    return { ok: true, events: corrodeEvents(actor, target, atk.save?.dc ?? 11, rng, state) };
  }
  // Kuyruk 19 (srdK19): Redirect Attack canavar saldırı zarlarında da (yer değiştiren dosta gider).
  if (!atk.save && !opportunity) {
    const tr = globalRule(state, 'srdK19') ? targetedReactions(state, actor, target, rng) : targetedHookReactions(state, actor, target, rng);
    const other = tr.targetId !== target.id ? applyEvents(state, tr.events) : null;
    const next = other?.combatants[tr.targetId];
    if (other && next) {
      const r = monsterAttackEvents(other, other.combatants[actor.id] as Combatant, next, index, rng, opportunity);
      return r.ok ? { ok: true, events: [...tr.events, ...r.events] } : r;
    }
    // Kuyruk P10 (sürüm 39): yer değiştirmeyen hedef alınma tepkisinin olayları (ek paket `avantajSifirla`) saldırıdan önce uygulanır.
    if (!other && tr.events.length && ruleVersion(state) >= 39) {
      const s2 = applyEvents(state, tr.events);
      const r = monsterAttackEvents(s2, s2.combatants[actor.id] as Combatant, s2.combatants[target.id] as Combatant, index, rng, opportunity);
      return r.ok ? { ok: true, events: [...tr.events, ...r.events] } : r;
    }
  }

  const env = getEnvironment(state.environmentId);
  const tag = `${actor.casterTag} ${atk.name} ${atk.text}`.toLowerCase();
  const events: BattleEvent[] = [];
  let hr: HitOutcome | null = null;
  let melee = !atk.ranged;
  let damageType = atk.damageType ?? '';

  if (atk.save) {
    // Nefes gibi: hedef save yapar, başarılıysa hasar yarıya iner (veya hiç olmaz).
    const reasons = environmentSources(env, tag);
    const mode = invertMode(combineModes(reasons));
    const autoFail =
      (atk.save.ability === 'str' || atk.save.ability === 'dex') && autoFailsStrDexSave(target.conditions);
    const dexCover = atk.save.ability === 'dex' ? inReach.cover : 0;
    const save = resolveSave(
      { extra: saveDice(target, atk.save.ability), modifier: target.saves[atk.save.ability] + dexCover, dc: atk.save.dc, mode: saveMode(mode, target, atk.save.ability, actor, { damage: damageType }), autoFail,
        // Görev TE99 (99+): save'in önlediği durumlara tür save avantajı (Dwarven Resilience: Poisoned…).
        ...saveVs(target, attackConditions(formMonsterId(actor), atk.name, attackEffect(formMonsterId(actor), atk.name))) },
      rollTag(rng, { by: target.id }),
    );
    // Kuyruk A2 (sürüm 30+): hasarsız save saldırısına veriden hasar (Yarı-Ejderha nefesi).
    const a2d = !atk.damageDice ? a2AreaDamage(state, formMonsterId(actor), atk.name) : undefined;
    const sDice = atk.damageDice ?? a2d?.dice;
    const sType = atk.damageType ?? a2d?.type;
    const raw = sDice ? rollDice(sDice, rollTag(rng, { kind: 'damage', by: actor.id })) : { rolls: [] as number[], total: 0 };
    const amount = saveDamage(target, atk.save.ability, save.success, raw.total, !!atk.save.halfOnSave);
    const adj = amount > 0 ? adjustDamage(amount, sType, profileIn(state, target, false, katalog109On(state) ? actor : undefined)) : { amount: 0, note: null };
    const fx = damageEffects(tepkisiBitti(state, target, save.extra), adj.amount, sType ?? '', false, rng, undefined, [...tekParca(amount, adj.amount, sType ?? ''), ...(katalog109On(state) ? saveExtraTypes(state, actor, atk.name).map((type) => ({ raw: 0, applied: 0, type })) : [])]);
    events.push({
      type: 'save_resolved', actorId: actor.id, targetId: target.id, label: atk.name,
      ability: atk.save.ability, dc: atk.save.dc, mode, reasons: reasons.map((r) => r.reason),
      d20: save.d20?.rolls ?? [], natural: save.d20?.kept ?? null, total: save.total, success: save.success,
      damageRolls: raw.rolls, rawDamage: raw.total, appliedDamage: adj.amount, damageType: sType ?? '',
      damageNote: adj.note, targetHpAfter: fx.hpAfter, conditionsAdded: [], effects: fx.effects,
      ...(atk.rider ? { rider: atk.rider } : {}),
      ...(dexCover ? { cover: dexCover } : {}),
      ...(save.extra ? { bonusDice: save.extra } : {}),
    });
    // Süreli etki (Dreadful Glare, Stunning Screech…): save başarısızsa durum.
    const effect = attackEffect(formMonsterId(actor), atk.name);
    if (effect && !save.success && fx.hpAfter > 0) events.push(timedCondition(state, target.id, effect, actor.id, `${actor.name}: ${atk.name}`));
    // Rider durum etkileri (Prone, yakalama, süreli durumlar; attack-riders.json): save başarısızsa.
    if (!save.success) events.push(...riderConditionEvents(state, actor, { ...target, hp: fx.hpAfter }, riderOf(formMonsterId(actor), atk.name, ruleVersion(state)), atk.name, rng));
    // Görev KATALOG-GUC-TAM (109+): ikinci hasar türü (`saveEk`; başarıda yarı).
    if (katalog109On(state)) events.push(...saveExtraEvents({ ...target, hp: fx.hpAfter }, atk.name, saveExtraRolls(state, actor, atk.name, rng), save.success, !!atk.save.halfOnSave));
    // Kuyruk 19: kalıcı azalmalar (Life Drain save başarısızsa).
    if (!save.success) events.push(...drainEvents(state, actor, target, riderOf(formMonsterId(actor), atk.name, ruleVersion(state)), adj.amount, atk.damageType ?? '', [], atk.name, rng));
    // Kuyruk K64a: ele geçirme (başarısızsa başlar, başarılıysa bağışıklık; SRD 24 saat = savaş sonuna dek).
    if (poss && fx.hpAfter > 0) events.push(...(save.success
      ? [{ type: 'possession_resisted', possessorId: actor.id, hostId: target.id, label: atk.name } as BattleEvent]
      : possessionStartEvents(state, actor, target, poss, `${actor.name}: ${atk.name}`)));
  } else {
    const allyAlive = Object.values(state.combatants).some(
      (c) => c.id !== actor.id && c.side === actor.side && c.hp > 0,
    );
    const beyond = !!atk.range && !!actor.pos && !!target.pos && hexToFt(uzak166(state, actor, target), state) > atk.range[0];
    // Kuyruk K73c (sürüm 64+, tam SRD): yüzme hızı olan canavarın yakın dövüşü cezasız; hedef batıksa saldıran su dışında da.
    const v64 = k73cOn(state);
    const wet = isUnderwater(state, actor) || (v64 && submerged(state, target));
    const water = wet && !(v64 && !atk.ranged && hasSwimSpeed(actor, state)) ? underwaterSources(atk.ranged, atk.damageType, beyond) : { sources: [], autoMiss: false };
    const sources = [
      ...environmentSources(env, tag, { weapon: true, ranged: atk.ranged }),
      ...attackSources({
        ...sightConditions(actor, target, state, !atk.ranged), ...attackCtx96(state, actor, target),
        ...attackHeights(state, actor, target), ranged: atk.ranged, spell: false,
        packTactics: actor.packTactics && allyAlive, targetAsleep: target.asleep === true,
      }),
      ...inReach.sources,
      ...water.sources,
      // Görev KARAR104 (A2): Darkmantle yapışık olduğu hedefe avantajlı.
      ...attachSources(state, actor, target),
    ];
    // Silah ustalığı işareti (Sap): bir sonraki saldırı zarı dezavantajlı, kullanılınca kalkar.
    const marks = markSources(actor, target);
    sources.push(...marks.sources);
    events.push(...marks.used);
    // Görev F: Escape the Horde (fırsat saldırısı dezavantajlı); Elusive hedefe avantaj yok.
    sources.push(...traitSources(state, actor, target, { opportunity, attack: atk.name }));
    // Hedefin korumaları (Shield of Faith AC, Shining Smite, Protection from Evil and Good; Görev P-Paladin).
    sources.push(...wardSources(state, actor, target, { melee: !atk.ranged }));
    const kept = [...elusiveFilter(target, sources)];
    sources.length = 0;
    sources.push(...kept);
    // Görev KUCUK-MOTOR 1 (198+): tepkiyle dezavantaj, zar atılmadan önce (fırsat saldırısı dahil).
    const dez = zarDezavantaji(state, actor, target, sources, { melee: !atk.ranged, ranged: atk.ranged, label: atk.name }, rng);
    if (dez) { sources.push(dez.source); events.push(...dez.events); }
    const dState = dez ? applyEvents(state, dez.events) : state;
    const dTarget = dez ? dState.combatants[target.id] as Combatant : target;
    const mode = combineModes(sources);
    const k19i = !!globalRule(state, 'srdK19');
    const targetAc = effectiveAc(state, target) + inReach.cover + (atk.ranged && k19i ? Math.max(0, ...(target.effects ?? []).map((e) => e.acRanged ?? 0)) : 0);
    // Ek etkiler (rider, data/attack-riders.json): koşulu tutarsa hasar ifadesi değişir (Bloodied sürü, avantajlı Chimera).
    // Kuyruk A2 (sürüm 30+): veriden ek hasar (Kültist +1 nekrotik, Yarı-Ejderha pençesi).
    // Görev MAHSER-YOL-A PR2: imza silahının eki kendi anahtarıyla (tabanın saldırı eki değil).
    const mid = atk.imzaSilah ?? formMonsterId(actor);
    const spec = withA2Extras(state, riderOf(mid, atk.name, ruleVersion(state)), mid, atk.name);
    const swap = riderReplace(spec, mode, actor, target, state);
    const dmgDice = swap?.dice ?? atk.damageDice;
    const dmgType0 = swap?.type ?? atk.damageType;
    // Kuyruk 19: Investment of the Chain Master: BPS hasarı Necrotic ya da Radiant (hedefe en çok işleyen).
    const dmgType = actor.chainDamage && ['bludgeoning', 'piercing', 'slashing'].includes(dmgType0 ?? '')
      ? (['radiant', 'necrotic'] as const).reduce((a, b) => (adjustDamage(10, b, profileIn(state, target)).amount > adjustDamage(10, a, profileIn(state, target)).amount ? b : a), 'radiant' as string)
      : dmgType0;
    // Görev YZ-HIZ: yapay zekâ yalnız geçerliliği ve kipi soruyorsa zar atılmaz (`yzSuzgec.ts`; süzgeç yokken etkisiz).
    if (saldiriSuzuldu({ targetId: target.id, mode, cover: inReach.cover, autoMiss: !!inReach.autoMiss, damageType: dmgType ?? '' }, !opportunity)) return fail(SUZULDU);
    let d20: number[];
    let natural: number;
    let total: number;
    let hit: boolean;
    let critical: boolean;
    let fumble: boolean;
    let rolls: number[] = [];
    let raw = 0;
    let bonusDice: RolledExtra[] | undefined;
    if (atk.damageDice) {
      const res = resolveAttack(
        { attackBonus: atk.bonus, targetAc, mode, ...(k19i && target.effects?.some((e) => e.noCrit) ? { noCrit: true } : {}), damage: dmgDice as string, autoCritical: isAutoCritical(target.conditions, withinFiveFt(state, actor, target, !atk.ranged)), extra: [...attackDice(actor), ...hedefEkZarlari(dState, actor, dTarget)] },
        rollTag(rng, { by: actor.id }),
      );
      d20 = res.d20.rolls; natural = res.d20.kept; total = res.total; hit = res.hit; bonusDice = res.extra;
      critical = res.critical; fumble = res.fumble; rolls = res.damage?.rolls ?? []; raw = res.damage?.total ?? 0;
    } else {
      // Hasar zarı olmayan saldırı (Web gibi): yalnızca isabet belirlenir, etkisi elle uygulanır.
      const r = rollD20(mode, rollTag(rng, { kind: 'attack', by: actor.id, bonus: atk.bonus }));
      bonusDice = rollExtras(attackDice(actor), 'attack', rollTag(rng, { by: actor.id }));
      d20 = r.rolls; natural = r.kept; total = natural + atk.bonus + extrasTotal(bonusDice); fumble = natural === 1;
      hit = natural === 20 || (!fumble && total >= targetAc); critical = natural === 20;
    }
    // Su altında menzilli silahla normal menzil ötesine atış otomatik ıskalar (SRD 5.2.1).
    // CILA: rüzgâr duvarından geçen menzilli saldırı da otomatik ıskalar.
    if (water.autoMiss || inReach.autoMiss) { hit = false; critical = false; rolls = []; raw = 0; }
    // Görev B1: saldıranın hasar cezası (Ray of Enfeeblement; Reduce yalnızca silahta: canavar saldırısı silah sayılır).
    // Görev ZIHIN-ATLAMA-1: boş bedene isabet hasarı geçer (isabet kapsamı; hasar ve isabet tepkileri bu aralıkta).
    const zihinPrev = zihinHitBegin(target.id);
    const penalty = hit && raw > 0 ? damagePenalty(actor, raw, true, rng) : null;
    if (penalty) raw = penalty.total;
    // Görev BOSS-ATOLYESI (A1, 124+): büyüsüz doğal/silah saldırısına savunma (B/P/S; aynı türdeki ekler de).
    const guard = strikeGuard(state, target, magicalMonsterAttack(actor, atk));
    const adj = hit && raw > 0 ? adjustDamage(raw, dmgType, withGuard(nonmagicalProfile(actor, target, dmgType, profileIn(state, target, false, katalog109On(state) ? actor : undefined)), guard)) : { amount: 0, note: null };
    // İsabette ek hasarlar (her zaman olanlar ve koşulu tutanlar); kritikte zarlar ikiye katlanır.
    let extras = hit ? riderExtras(spec, { mode, critical, actor, target, state }, rollTag(rng, { kind: 'damage', by: actor.id })) : [];
    // Görev P7 (sürüm 34): süren etkinin isabet zarı (`hitDie`: Enlarge, paket çağrı güçlendirmesi) canavar saldırısında da.
    if (hit && ruleVersion(state) >= 34) for (const e of (actor.effects ?? []).filter((x) => x.hitDie)) {
      const d = rollDice(e.hitDie as string, rollTag(rng, { kind: 'damage', by: actor.id }), critical);
      const t = e.hitType ?? dmgType ?? '';
      const a = adjustDamage(d.total, t, nonmagicalProfile(actor, target, t, profileIn(state, target, false, katalog109On(state) ? actor : undefined)));
      extras = [...extras, { label: e.name, rolls: d.rolls, raw: d.total, applied: a.amount, type: t, note: a.note }];
    }
    // Görev METIN-DUZELT PR B (201+): yaratığın işaret büyüsünün zarı (Horned Huntsman: Quarry Mark); hasar türü büyününki.
    const isaret = hit ? isaretZari(state, actor, target) : null;
    if (isaret) {
      const d = rollDice(isaret.dice, rollTag(rng, { kind: 'damage', by: actor.id }), critical);
      const a = adjustDamage(d.total, isaret.type, profileIn(state, target, false, actor));
      extras = [...extras, { label: isaret.ad, rolls: d.rolls, raw: d.total, applied: a.amount, type: isaret.type, note: a.note }];
    }
    // Görev EMMARE-KAMILE (233+): açık güçlerin isabet zarı (Hasid işaretliye, Gazab, Mahir).
    if (hit) for (const x of nefsEkZarlari(state, actor, target)) {
      const d = rollDice(x.dice, rollTag(rng, { kind: 'damage', by: actor.id }), critical);
      const a = adjustDamage(d.total, x.type, profileIn(state, target, false, actor));
      extras = [...extras, { label: x.ad, rolls: d.rolls, raw: d.total, applied: a.amount, type: x.type, note: a.note }];
    }
    if (guard && hit) extras = guardExtras(extras, guard, profileIn(state, target, false, katalog109On(state) ? actor : undefined));
    // Hedefin isabet tepkisi (Görev R1): Shield ıskalatabilir; Uncanny Dodge, Deflect Attacks hasarı azaltır.
    hr = hit ? hitReactions(dState, {
      attacker: actor, target: dTarget, label: atk.name, total, ac: targetAc, critical, melee: !atk.ranged, ranged: atk.ranged,
      damage: adj.amount + extras.reduce((n, x) => n + x.applied, 0), damageType: dmgType ?? '',
    }, rng) : null;
    zihinHitEnd(zihinPrev);
    if (hr) events.push(...hr.events);
    if (hr && !hr.hit) { hit = false; critical = false; rolls = []; raw = 0; extras = []; }
    const dealt = hit ? hr?.damage ?? 0 : 0;
    melee = !atk.ranged;
    damageType = dmgType ?? '';
    // KARAR101 (101+, SRD Knocking Out): yakın dövüş canavar saldırısında da (oyuncunun yönettiği çağrı/biçim; yapay zekâ bayıltmaz).
    // Görev BOSS-ESYA-KANCA (113+): isabet tepkisi harcandıysa hasar tepkisi onu görür.
    const fx = knockOutFx(state, actor, target, !atk.ranged, damageEffects(reactedTarget(dState, dTarget, hr?.events), dealt, dmgType ?? '', critical, rng, target.sakatlikOn ? dominantType([{ amount: adj.amount, type: dmgType }, ...extras.map((x) => ({ amount: x.applied, type: x.type }))]) : undefined, vurusParcalari(raw, adj.amount, dmgType, extras)), rng, !!imzaSilahOfKey(atk.imzaSilah)?.bayiltir);
    events.push({
      type: 'attack_resolved', actorId: actor.id, targetId: target.id, label: atk.name, mode,
      reasons: sources.map((s) => s.reason), d20, natural, total, targetAc: hr?.ac ?? targetAc, hit, critical, fumble,
      damageRolls: rolls, rawDamage: raw, appliedDamage: dealt, damageType: dmgType ?? '',
      damageNote: hit ? adj.note : null, targetHpAfter: fx.hpAfter, effects: fx.effects,
      ...(extras.length > 0 ? { extra: extras } : {}),
      ...(guard && hit && (guardedType(dmgType) || extras.some((x) => guardedType(x.type))) ? { guard } : {}),
      ...(hit && penalty?.note ? { penalty: penalty.note } : {}),
      ...(atk.rider && hit ? { rider: atk.rider } : {}),
      ...(inReach.cover ? { cover: inReach.cover } : {}), ...(inReach.autoMiss ? { autoMiss: inReach.autoMiss } : {}),
      ...(hr?.deflected ? { deflected: hr.deflected } : {}),
      ...(hr?.reacted ? { reacted: hr.reacted } : {}),
      ...(bonusDice?.length ? { bonusDice } : {}), ...menzilliIz(target, atk.ranged),
    });
    if (dez && !hit) events.push(...dez.kacinca);
    // Kuyruk 19: kalıcı azalmalar (HP maksimumu, yetenek puanı).
    if (hit) events.push(...drainEvents(state, actor, target, spec, dealt, dmgType ?? '', extras, atk.name, rng));
    // Kuyruk 19: Web Bolt: hız 0, saldıranın sonraki turunun başına dek.
    if (hit && spec?.speedZeroSource) events.push({ type: 'effect_added', targetId: target.id, effect: { id: `web:${actor.id}`, name: atk.name, sourceId: actor.id, speedZero: true, untilSourceTurn: true, until: state.round + 1 } });
    // Görev F: Multiattack Defense işareti (hedefe isabet eden bu tur diğer saldırılarında dezavantajlı).
    events.push(...afterAttackMarks(state, actor, target, hit));
    // Süreli etki (Wyvern zehri, Ghoul felci…): isabette, varsa hedefin kurtarma zarından sonra.
    if (hit) events.push(...attackEffectEvents(state, actor, { ...target, hp: fx.hpAfter }, formMonsterId(actor), atk.name, rng));
    // Rider durum etkileri (Prone, yakalama, hücum, süreli durumlar; attack-riders.json): isabette.
    if (hit) events.push(...riderConditionEvents(state, actor, { ...target, hp: fx.hpAfter }, spec, atk.name, rng, ...(atk.imzaSilah ? [atk.imzaSilah] : [])));
    // Görev KARAR104 (sürüm 104, A2): yapışma (Darkmantle örtmesi avantajlı saldırıda).
    if (hit) events.push(...attachEvents(applyEvents(state, events), actor, { ...target, hp: fx.hpAfter }, atk.name, mode === 'advantage'));
  }
  if (atk.recharge && !chain) events.push({ type: 'recharge_used', actorId: actor.id, attackIndex: sarjIndex(actor, index) });
  // Geri yöneltme, karşılık saldırısı ve hasar alanın tepkisi (Görev R1).
  const after = applyEvents(state, events);
  const dealt = target.hp - (after.combatants[target.id]?.hp ?? target.hp);
  events.push(...afterAttackReactions(after, actor.id, target.id, hr, { melee, damageType, dealt }, rng));
  // Görev KATALOG-GUC-TAM (109+): tek hedefli save saldırısının hedef sayısı (`hedefSayisi`: Storm Lightning, Void-Lightning 3).
  const n = atk.save && !atk.area && !chain && katalog109On(state) ? gucOf(state, formMonsterId(actor))?.hedefSayisi?.[atk.name] ?? 1 : 1;
  if (n > 1) {
    let cur = applyEvents(state, events);
    const done = new Set([target.id]);
    for (let i = 1; i < n; i++) {
      const me = cur.combatants[actor.id];
      if (!me || me.hp <= 0) break;
      const next = Object.values(cur.combatants).filter((o) => o.side !== actor.side && !o.civilian && o.hp > 0 && !done.has(o.id) && isTargetable(o) && checkReach(cur, me, o, monsterAttackReach(atk)).ok)
        .sort((x, y) => (x.pos && me.pos && y.pos ? distance(x.pos, me.pos) - distance(y.pos, me.pos) : 0) || cmpCode(x.id, y.id))[0];
      if (!next) break;
      done.add(next.id);
      const r = monsterAttackEvents(cur, me, next, index, rng, false, true);
      if (!r.ok) break;
      events.push(...r.events);
      cur = applyEvents(cur, r.events);
    }
  }
  return { ok: true, events };
}

function checkTarget(state: BattleState, actor: Combatant, targetId: string): Combatant | Failure {
  const target = state.combatants[targetId];
  if (!target) return fail('Hedef bulunamadı.');
  if (target.id === actor.id) return fail('Kendine saldıramazsın.');
  if (!isTargetable(target)) return fail('Hedef zaten düşmüş.');
  return target;
}

export function executeMonsterAttack(
  state: BattleState, actor: Combatant, targetId: string, attackIndex: number, rng: Rng, targetHex?: Offset,
): CommandResult {
  // Alanlı saldırı (nefes, koni, çizgi; Görev R4): haritalı savaşta alandaki herkes save yapar.
  if (state.map && actor.attacks[attackIndex]?.area) return executeMonsterArea(state, actor, attackIndex, targetHex ?? null, targetId || null, rng);
  const target = checkTarget(state, actor, targetId);
  if ('ok' in target) return target;
  const r = monsterAttackEvents(state, actor, target, attackIndex, rng);
  if (!r.ok) return r;
  return finish(state, r.events);
}

/** Multiattack: Recharge'sız tüm saldırılar, tekrar sayısı kadar sırayla. Hedef düşerse durur. */
/** Kuyruk 19: SRD Multiattack planı (`data/multiattack.json`, `scripts/k19-multiattack.py`). */
export interface MultiSpec {
  total: number; names?: string[]; max?: Record<string, number>; extra?: string[]; extraTwice?: boolean;
  replace?: Array<{ name?: string; spell?: string; level?: number; cost: number }>; heads?: boolean;
  /** Görev D1 (86+): bu tur yetenek (`mab:<ability>`) kullanıldıysa saldırı sayısı `total` (Clay Golem Hasten). */
  ifUsed?: { ability: string; total: number };
  /**
   * Görev WS87 (87+): "ya … ya da …" Multiattack'ı (Barbed Devil, Medusa): iki ayrı bileşim, ad → sayı. Plansız düğme
   * yalnız bir seçeneği yapar, plan tek seçeneğe sığmalı. 86 ve altında yok sayılır (eski: hepsi / karışım).
   */
  secenekler?: Array<Record<string, number>>;
  /** Görev METIN-DUZELT PR B (201+): ek kullanım saldırılardan önce ("Crushing Presence kullanır; ardından…"). */
  ekOnce?: boolean;
  /** Görev METIN-DUZELT PR B (201+): en çok bu kadar saldırının yerine `replace` ("birinin yerine", "ikisinin yerine"). */
  yerineEnCok?: number;
}
/**
 * Görev METIN-DUZELT PR B (201+): SRD dışı yaratığımızın planı (`data/multiattack-bizim.json`). Süren etkinin saldırı tekrarı
 * (Faz 2: Titan 4 dokunaç) adın payını ve toplamı birlikte büyütür.
 */
function bizimPlan(id: string, actor: Combatant): MultiSpec | null {
  const p = (bizimData as Record<string, unknown>)[id] as MultiSpec | undefined;
  if (!p) return null;
  const max: Record<string, number> = { ...p.max };
  let total = p.total;
  for (const e of actor.effects ?? []) for (const [n, k] of Object.entries(e.k109?.repeat ?? {})) if (max[n] !== undefined) { total += k - max[n]!; max[n] = k; }
  return { ...p, total, max };
}
/** Plansız Multiattack'ın planı (201+, ek kullanımı önce gelen yaratık): ek kullanım, ardından kartın bütün saldırıları aynı hedefe. */
function varsayilanPlan(actor: Combatant, target: Combatant, spec: MultiSpec): MultiStep[] {
  const ek = spec.extra?.[0];
  const alan = !!actor.attacks.find((a) => a.name === ek)?.area;
  return [...(ek ? [alan && target.pos ? { attack: ek, targetHex: target.pos } : { attack: ek, targetId: target.id }] : []),
    ...(spec.names ?? []).flatMap((n) => Array.from({ length: spec.max?.[n] ?? 0 }, () => ({ attack: n, targetId: target.id })))];
}
function imzaPlani(at: MultiSpec, w: ImzaSilahi): MultiSpec {
  const ad = (n: string) => (n === w.yerine ? w.ad.tr : n === `${w.yerine} (menzilli)` ? `${w.ad.tr} (menzilli)` : n);
  const max = (m: Record<string, number>) => Object.fromEntries(Object.entries(m).map(([k, v]) => [ad(k), v]));
  // Fırlatılan yakın dövüş silahı planda da kullanılabilir (SRD "Melee or Ranged").
  const uzak = w.erisimFt && w.menzil && (at.names ?? []).includes(w.yerine) ? [`${w.ad.tr} (menzilli)`] : [];
  return { ...at, ...(at.names ? { names: [...new Set([...at.names.map(ad), ...uzak])] } : {}), ...(at.max ? { max: max(at.max) } : {}), ...(at.secenekler ? { secenekler: at.secenekler.map(max) } : {}) };
}
export function multiSpecOf(state: BattleState, actor: Combatant): MultiSpec | null {
  // Görev WS91: biçimdeyken (Polymorph) biçimin planı.
  const id = formMonsterId(actor);
  // Görev BOSS-ATOLYESI (B, 124+): kayıtlı canavarın Multiattack'ı saldırıların tekrar sayısıyla (şablonun planı değil).
  if (!id || !globalRule(state, 'srdK19') || ozelOf(actor)) return null;
  if (metinDuzelt2On(state) && !(id in multiData)) return bizimPlan(id, actor);
  // Görev D1: plan savaşın kural sürümünde (85 ve altı: Clay Golem hep 3).
  const rec = (multiData as Record<string, unknown>)[id] as MultiSpec | undefined;
  const at = rec ? srdKayit('data/multiattack.json', id, rec, state.kuralSurumu ?? 1) : null;
  // Görev MAHSER-YOL-A PR2: Multiattack planında imza silahı yerini aldığı saldırının adıyla değişir.
  const imza = at && !actor.shape ? imzaSilahOf(actor) : undefined;
  if (at && imza) return imzaPlani(at, imza);
  if (at?.secenekler && !ws87On(state)) { const { secenekler: _s, ...rest } = at; return rest; }
  return at;
}
/** Görev WS87 (87+): Multiattack seçenekleri (`srdK19`'dan bağımsız: plansız düğme SRD sayısını yapar). */
export function multiOptionsAt(state: BattleState, actor: Combatant): Array<Record<string, number>> | null {
  const id = formMonsterId(actor);
  if (!id || !ws87On(state) || ozelOf(actor)) return null;
  return ((multiData as Record<string, unknown>)[id] as MultiSpec | undefined)?.secenekler ?? null;
}
/** Görev D1: koşullu yetenek (Hasten) bu tur kullanıldı mı (`trait_turn` `mab:<ability>`). */
const ifUsedNow = (spec: MultiSpec, actor: Combatant, state?: BattleState): boolean =>
  !!spec.ifUsed && !!state && actor.traitTurns?.[`mab:${spec.ifUsed.ability}`] === turnKey(state);
/** Hydra: Multiattack'taki ısırık sayısı baş sayısı kadar (Multiple Heads; savaşçıda `heads`). Görev D1: Hasten turunda `ifUsed.total`. */
export const multiTotal = (spec: MultiSpec, actor: Combatant, state?: BattleState): number =>
  (spec.heads ? actor.heads ?? spec.total : ifUsedNow(spec, actor, state) ? (spec.ifUsed as { total: number }).total : spec.total);

/** Planın SRD kurallarına uygunluğu (hata metni ya da null). */
export function multiPlanProblem(spec: MultiSpec, actor: Combatant, plan: MultiStep[], state?: BattleState): string | null {
  let used = 0;
  const per: Record<string, number> = {};
  const extras: Record<string, number> = {};
  const repl = new Set<string>();
  let yerine = 0;
  for (const st of plan) {
    const r = spec.replace?.find((x) => (st.spell && x.spell === st.spell) || (st.attack && x.name === st.attack));
    if (st.attack && spec.names?.includes(st.attack) && !(r && repl.has(st.attack))) {
      per[st.attack] = (per[st.attack] ?? 0) + 1;
      if (spec.max?.[st.attack] !== undefined && per[st.attack]! > spec.max[st.attack]!) return `${st.attack} en çok ${spec.max[st.attack]} kez.`;
      used++;
      continue;
    }
    if (st.attack && spec.extra?.includes(st.attack)) {
      extras[st.attack] = (extras[st.attack] ?? 0) + 1;
      if (Object.values(extras).reduce((t, n) => t + n, 0) > (spec.extraTwice ? 2 : 1)) return 'Ek kullanım hakkı aşıldı.';
      continue;
    }
    if (r) {
      const key = r.spell ?? r.name ?? '';
      if (repl.has(key)) return `${key} bu Multiattack'ta bir kez.`;
      repl.add(key);
      used += r.cost;
      yerine += r.cost;
      if (spec.yerineEnCok !== undefined && yerine > spec.yerineEnCok) return `En çok ${spec.yerineEnCok} saldırının yerine başka bir eylem kullanılabilir.`;
      continue;
    }
    return `${st.attack ?? st.spell ?? '?'} bu yaratığın Multiattack'ında yok.`;
  }
  if (used > multiTotal(spec, actor, state)) return `Multiattack en çok ${multiTotal(spec, actor, state)} saldırı.`;
  // Görev WS87 (87+): seçenekli Multiattack'ta bileşim tek seçeneğe sığmalı (Claws + Hurl Flame karışımı yok).
  if (spec.secenekler && !spec.secenekler.some((o) => Object.entries(per).every(([n, k]) => k <= (o[n] ?? 0)))) {
    return `Multiattack seçeneklerinden birini seç: ${spec.secenekler.map((o) => Object.entries(o).map(([n, k]) => `${k}× ${n}`).join(' + ')).join(' ya da ')}.`;
  }
  return null;
}

/** Planı adım adım yürütür (her adım ayrı hedef; saldıran düşerse durur). */
function executeMultiPlan(state: BattleState, actor: Combatant, targetId: string, plan: MultiStep[], spec: MultiSpec, rng: Rng): CommandResult {
  const bad = multiPlanProblem(spec, actor, plan, state);
  if (bad) return fail(bad);
  const events: BattleEvent[] = [];
  let current = state;
  // 174+: komutun hedefi dışındaki korunana giden adım (Sanctuary türü): hedef başına bir kurtarma, başarısızsa o hedefin adımları düşer.
  const koruma = new Map<string, boolean>();
  for (const st of plan) {
    const me = current.combatants[actor.id] as Combatant;
    if (me.hp <= 0) break;
    const tId = st.targetId ?? targetId;
    if (st.spell) {
      const r = spec.replace?.find((x) => x.spell === st.spell);
      // Komutun hedefinde koruma `wards.ts`'te soruldu; başka hedefte `castWithoutAction` sorar.
      const evs = (tId === targetId ? castRaw : castWithoutAction)(current, me, st.spell, { ...(st.targetHex ? { targetHex: st.targetHex } : { targetId: tId }) }, rng, { ...(r?.level ? { level: r.level } : {}) });
      if (!evs) return fail(`${st.spell} yapılamadı.`);
      events.push(...evs); current = applyEvents(current, evs);
      continue;
    }
    const i = me.attacks.findIndex((a) => a.name === st.attack);
    const atk = me.attacks[i];
    if (!atk) return fail(`${st.attack} saldırısı yok.`);
    const t = current.combatants[tId];
    if (!atk.area && (!t || !isTargetable(t) || (t.hp <= 0 && !t.regenPending))) continue;
    const ward = t && tId !== targetId && !atk.area && !atk.save ? korumaOf(current, me.id, tId) : undefined;
    if (t && ward && koruma.get(tId) === undefined && monsterAttackEvents(current, me, t, i, () => 0.5).ok) {
      const sv = korumaKurtarma(me, t, ward, rng);
      koruma.set(tId, sv.success);
      events.push(sv, ...(sv.success ? [] : [{ type: 'map_note', text: `${me.name}: ${ward.name} — saldırı boşa gitti.` } as BattleEvent]));
    }
    if (ward && koruma.get(tId) === false) continue;
    const r = current.map && atk.area ? monsterAreaEvents(current, me, i, st.targetHex ?? t?.pos ?? null, st.targetHex ? null : tId, rng) : monsterAttackEvents(current, me, t as Combatant, i, rng);
    // K59 (duman bulgusu): önceki adımın sonucu (tepkiyle ışınlanma, itme) hedefi erişim/görüş dışına çıkardıysa bu adım
    // atlanır (ölü hedefteki gibi); eskiden bütün komut reddediliyor, canavar eylemini kaybediyordu. Reddedilen komut olay
    // üretmediği için kayıtlı savaşların baştan oynatılması değişmez.
    // Görev METIN-DUZELT PR B: önce gelen bakış (`ekOnce`) kimseye değmiyorsa atlanır, saldırılar sürer.
    const bakis = !!spec.ekOnce && !!spec.extra?.includes(st.attack ?? '');
    if (bakis && (!r.ok || !r.events.some((e) => e.type === 'save_resolved'))) continue;
    if (!r.ok && events.length > 0) continue;
    if (!r.ok) return r;
    events.push(...r.events); current = applyEvents(current, r.events);
  }
  if (events.length === 0) return fail('Yapılacak saldırı yok.');
  return finish(state, events);
}

/** Plansız Multiattack'ın seçeneği (87+; seçenek yoksa null): hedefe saldırıları ulaşan ilk seçenek, yoksa ilki. */
export function multiOptionChoice(state: BattleState, actor: Combatant, target: Combatant | undefined): Record<string, number> | null {
  const opts = multiOptionsAt(state, actor);
  if (!opts?.length) return null;
  const reaches = (o: Record<string, number>) => !!target && Object.keys(o).every((n) => {
    const a = actor.attacks.find((x) => x.name === n);
    return !!a && (!!a.area || checkReach(state, actor, target, monsterAttackReach(a)).ok);
  });
  return opts.find(reaches) ?? opts[0] ?? null;
}

export function executeMultiattack(state: BattleState, actor: Combatant, targetId: string, rng: Rng, plan?: MultiStep[]): CommandResult {
  if (!actor.multiattack) return fail('Bu yaratığın Multiattack\'ı yok.');
  const spec = plan?.length ? multiSpecOf(state, actor) : null;
  if (spec && plan) return executeMultiPlan(state, actor, targetId, plan, spec, rng);
  const first = checkTarget(state, actor, targetId);
  if ('ok' in first) return first;
  const events: BattleEvent[] = [];
  let current = state;
  // Görev D1 (86+): plansız Multiattack'ta da Hasten turunda ek saldırı (Clay Golem: 2 → 3).
  const sp = multiSpecOf(state, actor);
  // Görev METIN-DUZELT PR B (201+): bakışı Multiattack'ın parçası olan yaratık plansız düğmede de önce onu kullanır.
  if (sp?.ekOnce) return executeMultiPlan(state, actor, targetId, varsayilanPlan(actor, first, sp), sp, rng);
  const plus = sp && ifUsedNow(sp, actor, state) ? (sp.ifUsed as { total: number }).total - sp.total : 0;
  const plusAt = plus > 0 ? actor.attacks.findIndex((a) => a.name === sp?.names?.[0]) : -1;
  // Görev WS87 (87+): "ya … ya da …" Multiattack'ta tek seçenek (Barbed Devil 4 → 2, Medusa 6 → 3): hedefe hepsi ulaşan
  // ilk seçenek, yoksa ilk seçenek.
  const opt = multiOptionChoice(state, actor, first);
  // Görev KATALOG-GUC-TAM (109+; Faz 2): saldırı tekrarı (Titan 4 dokunaç) ve sırası (Kongark: Grab → Fist).
  const kfx = katalog109On(state) ? (actor.effects ?? []).flatMap((e) => (e.k109 ? [e.k109] : [])) : [];
  const rep: Record<string, number> = Object.assign({}, ...kfx.map((f) => f.repeat ?? {}));
  const ord = kfx.find((f) => f.order)?.order;
  const rank = (i: number) => { const r = ord ? ord.indexOf(actor.attacks[i]?.name ?? '') : -1; return r < 0 ? 99 : r; };
  const idxs = [...actor.attacks.keys()].sort((x, y) => rank(x) - rank(y) || x - y);
  for (const i of idxs) {
    const atk = actor.attacks[i];
    if (!atk || atk.recharge) continue;
    const times = opt ? opt[atk.name] ?? 0 : (rep[atk.name] ?? atk.repeat) + (i === plusAt ? plus : 0);
    for (let k = 0; k < times; k++) {
      const t = current.combatants[targetId];
      // Tepkiyle (Hellish Rebuke, Retaliation) düşen saldıran devam edemez.
      if ((current.combatants[actor.id]?.hp ?? 0) <= 0) break;
      if (!t || !isTargetable(t) || (t.hp <= 0 && !t.regenPending)) break;
      const r = current.map && atk.area
        ? monsterAreaEvents(current, current.combatants[actor.id] as Combatant, i, t.pos, null, rng)
        : monsterAttackEvents(current, current.combatants[actor.id] as Combatant, t, i, rng);
      // K60 (duman bulgusu, plan yolundaki K59 düzeltmesinin eşi): önceki saldırının sonucu hedefi erişim dışına
      // çıkardıysa kalan saldırılar atlanır; bütün komut reddedilmez.
      if (!r.ok && events.length > 0) break;
      if (!r.ok) return r;
      events.push(...r.events);
      current = applyEvents(current, r.events);
    }
  }
  if (events.length === 0) return fail('Yapılacak saldırı yok.');
  return finish(state, events);
}
