/**
 * Alan etkileri (Görev R4; SRD 5.2.1 "Area of Effect"): alan büyüleri, canavar nefesleri ve koni/çizgi saldırıları,
 * Dragonborn Breath Weapon ve Draconic Spirit'in nefesi aynı yoldan geçer.
 *
 * - `pickArea`: alanın altıgenleri (rules/area.ts), noktanın menzil ve görüş denetimi, alandaki yaratıklar (dost ateşi:
 *   `targets: all` alandaki herkes, `enemies` yalnızca düşmanlar) ve çıkıştan tam siper arkasında kalanların çıkarılması.
 * - `areaSaveEvents`: hasar bir kez atılır (SRD: bütün hedefler için aynı zar), her hedef ayrı save yapar (elle zarda
 *   her hedef için ayrı istek), başarıda yarım hasar; hasar alanın tepkisi (Hellish Rebuke) her hedeften sonra.
 */
import { tekParca } from './elmasKabuk';
import { ruleVersion } from './ruleVersion';
import { katalog109On } from './katalog109Surum';
import { saveExtraEvents, saveExtraRolls, saveExtraTypes } from './katalog109Hit';
import { direncsizProfil, dirilirDurum, herZayiflikProfili, iyilesmeMiktari, sarjBekler, sarjIndex } from './nefesKip';
import { nefesKipOn } from './nefesKipSurum';
import { dirilisYeri } from './dirilis';
import type { DostIyilestir } from '../data/types';
import { isBurrowed } from './burrow';
import { breathOf } from './breath';
import { a2AreaDamage, a2Of, a2ZeroHpEvents } from './ridersA2';
import { bodyOf, gap, isMultiHex, reachToHex } from './body';
import { govde158On } from './govde158Surum';
import { profileIn } from './zones';
import { saveDamage } from './classTraits';
import type { AreaSpec } from '../rules/area';
import { areaHexes, center, coneDeger, coneNoktalari, coneProbe, coneYon, stepToward, yonKimligi } from '../rules/area';
import type { AttackArea } from '../rules/areaParse';
import { resolveSave } from '../rules/attack';
import { autoFailsStrDexSave } from '../rules/conditions';
import { adjustDamage, halfDamage } from '../rules/damage';
import { rollDice, rollTag, type Rng } from '../rules/dice';
import { distance, isInside, sameHex, withinRange, type Offset } from '../rules/hex';
import { combineModes, environmentSources, invertMode } from '../rules/modes';
import { getEnvironment } from '../data';
import type { Cover } from '../map/terrain';
import { fail, finish, isTargetable, type CommandResult, type Failure, damageProfile, isIntangible } from './common';
import { metinDuzelt2On } from './metinDuzelt2Surum';
import { coverFrom, sightBlockedBetween, type LineOfFire } from './cover';
import { areaOriginFt, areaReachesAltitude } from './altitude';
import { airPoint } from './airArea';
import { katmanOn } from './heights';
import { damageEffects } from './damage-effects';
import { tepkisiBitti } from './metinSonSurum';
import { attackEffect, saveMode, timedCondition } from './durations';
import { immuneToAll, saveDice, withoutLr } from './effectDice';
import { yz119On } from './yz119Surum';
import { riderConditionEvents } from './grapple';
import { hexLabel, terrainAt } from './movement';
import { cuttingWordsDamage, damagedReactions, hunterDefenseEvents } from './reactions';
import { applyEvents } from './reduce';
import { attackConditions, riderOf } from './riders';
import { gemBreathEvents, gemBreathTier } from './gemTam2Breath';
import { drainEvents } from './drain';
import { omegaDrenOn } from './omegaDrenSurum';
import type { BattleEvent, BattleState, Combatant } from './types';
import { formMonsterId } from './shapeMonsterCore';
import { saveVs } from './te99Surum';
import { ftToHex, hexToFt } from '../rules/hexScale';
import { uzak166 } from './mesafe166';

export type AreaTargetSpec = AreaSpec & { targets: 'all' | 'enemies' };

export interface AreaPick {
  hexes: Offset[];
  /** Siper ve görüşün hesaplandığı çıkış (noktadan çıkan alanda nokta, diğerlerinde yaratığın altıgeni). */
  origin: Offset;
  reached: Array<{ c: Combatant; cover: Cover }>;
}

const sizeOf = (state: BattleState) => ({ cols: state.map?.tiles[0]?.length ?? 0, rows: state.map?.tiles.length ?? 0 });

/**
 * Alanın kapladığı altıgenler ve etkilenenler. `aim`: noktadan çıkan alanda merkez, yaratıktan çıkanda yön (yaratığın
 * kendi altıgeni olamaz); yayılımda kullanılmaz. `rangeFt`: noktanın en çok uzaklığı.
 */
export function pickArea(state: BattleState, actor: Combatant, spec: AreaTargetSpec, rangeFt: number, aim: Offset | null, what = 'alan etkisi', airFt?: number,
  lofMemo?: Map<string, LineOfFire>): AreaPick | Failure {
  if (!state.map || !actor.pos) return fail('Alan etkisi yalnızca haritalı savaşta.');
  // Kuyruk K73c (sürüm 64+): yer altındaki alan etkisi yapamaz; yer üstü alan yer altındakine işlemez.
  if (isBurrowed(state, actor)) return fail(`${actor.name} yer altında: önce yüzeye çıkmalı.`);
  const size = sizeOf(state);
  if (spec.shape !== 'emanation') {
    if (!aim) return fail('Hedef altıgen seçmelisin.');
    // Yaratıktan çıkan alanda nişan yalnızca yön verir: harita dışında olabilir (yön okları; Görev R4).
    if (spec.origin === 'point' && !isInside(aim, size)) return fail('Hedef altıgen harita dışında.');
    if (spec.origin === 'self' && sameHex(aim, actor.pos)) return fail('Yön için başka bir altıgen seçmelisin.');
  }
  if (spec.origin === 'point' && aim) {
    // Kuyruk K69 (sürüm 53, çok altıgen): menzil gövdenin en yakın altıgeninden.
    const d = reachToHex(state, actor, aim);
    if (hexToFt(d, state) > rangeFt) return fail(`Nokta menzil dışında: ${d} altıgen (${hexToFt(d, state)} ft), menzil ${rangeFt} ft.`);
    const t = terrainAt(state, aim);
    if (t.blocksSight || t.outOfBounds) return fail(`${hexLabel(aim)} noktasına ${what} yapılamaz (${t.name}).`);
    // Kuyruk K73c (sürüm 64+): havadaki merkezin görüşü ve 3B menzili çağıranda (`airArea.ts` `airCenterProblem`).
    const wall = airFt ? null : sightBlockedBetween(state, actor.pos, aim, { from: actor });
    if (wall) return fail(`Nokta görülemiyor: arada ${wall} var.`);
  }
  // Görev GOVDE-158: çok altıgenli yaratığın kendinden çıkan alanı gövde kenarından (`selfAreaFromBody`).
  const edge = spec.origin === 'self' && spec.shape !== 'wall' && govde158On(state) && isMultiHex(state, actor) ? selfAreaFromBody(state, actor, spec, aim, size) : null;
  const origin = edge ? edge.origin : spec.origin === 'point' && aim ? aim : actor.pos;
  const hexes = edge ? edge.hexes : areaHexes(spec, actor.pos, aim, size, state);
  // Görev A6: çok altıgenli yaratık gövdesinin bir altıgeni alandaysa etkilenir.
  // Görev V2-YZ-HIZ: altıgen kümesi (aynı sonuç, dizi taraması yerine).
  const inHexes = edge ? edge.kume : alanKumesi(hexes);
  const inArea = (c: Combatant) => c.pos !== null && bodyOf(state, c).some((b) => inHexes.has((b.col + 1024) * 4096 + (b.row + 1024)));
  // Görev V2-YZ-HIZ: yaratıktan çıkan alanda görüş/siper çıkıştan (yaratığın kendisi) ve nişandan bağımsız: `bestAim` aynı
  // çağrıdaki yönler arasında hedef başına bir kez hesaplar (`lofMemo`; noktadan çıkan alanda kullanılmaz).
  const lofOf = (c: Combatant): LineOfFire => {
    if (spec.origin === 'point' || !lofMemo) return coverFrom(state, origin, c, [actor.id], spec.origin === 'point' ? (airFt ? airPoint(origin, airFt) : null) : actor);
    // GOVDE-158: gövde kenarından çıkışta çıkış nişana bağlı: anahtar çıkış + hedef.
    const key = edge ? `${origin.col},${origin.row}|${c.id}` : c.id;
    let r = lofMemo.get(key);
    if (!r) { r = coverFrom(state, origin, c, [actor.id], actor); lofMemo.set(key, r); }
    return r;
  };
  const reached = Object.values(state.combatants)
    .filter((c) => isTargetable(c) && !isIntangible(c) && inArea(c) && (spec.targets === 'all' || c.side !== actor.side) && !isBurrowed(state, c)
      // Görev GOVDE-158: alanın sahibi kendinden çıkan alanında değil.
      && !(edge && c.id === actor.id))
    .map((c) => ({ c, lof: lofOf(c) }))
    .filter((x) => !x.lof.blocked)
    .map((x) => ({ c: x.c, cover: x.lof.cover }));
  return { hexes, origin, reached };
}

/**
 * Görev GOVDE-158: çok altıgenli yaratığın kendinden çıkan alanı (SRD 5.2.1: alan yaratığın kapladığı yerden çıkar).
 * Yayılım gövdenin her altıgeninden ölçülür; koni, çizgi ve küp/küre nişan yönündeki kenar altıgeninden (çapadan nişana
 * uzatılmış yönde gövdenin en uç altıgeni; eşitlikte eksene en yakın, sonra sabit sıra) aynı yönde çıkar. Gövdenin
 * altıgenleri alanda değil. Nişan yalnızca yöndür (gövdenin içinde de olabilir; çapanın kendisi değil).
 */
function selfAreaFromBody(state: BattleState, actor: Combatant, spec: AreaTargetSpec, aim: Offset | null,
  size: { cols: number; rows: number }): GovdeAlani | null {
  const anchor = actor.pos;
  if (!anchor) return null;
  const body = bodyOf(state, actor);
  const exit = spec.shape === 'emanation' ? { origin: anchor, far: anchor } : bodyExit(state, actor, body, aim);
  if (!exit) return null;
  // Görev YOLDAS-DUDUK: alan yalnız geometridir (gövde, biçim, çıkış ve yön, ızgara): nişanların çoğu aynı alanı verir, yapay zekâ da aynı
  // alanı defalarca sorar.
  const k = `${anchor.col},${anchor.row}|${body.length}|${spec.shape}|${spec.sizeFt}|${spec.widthFt ?? ''}|${exit.origin.col},${exit.origin.row}|${exit.far.col},${exit.far.row}|${size.cols}x${size.rows}|${state.hexFeet ?? 5}`;
  let r = govdeAlanlari.get(k);
  if (!r) {
    if (govdeAlanlari.size > 3000) govdeAlanlari.clear();
    r = govdeAlani(state, spec, exit, size, anchor, body);
    govdeAlanlari.set(k, r);
  }
  return r;
}
interface GovdeAlani { origin: Offset; hexes: Offset[]; kume: ReadonlySet<number> }
const govdeAlanlari = new Map<string, GovdeAlani>();
const alanKumesi = (hexes: readonly Offset[]): Set<number> => new Set(hexes.map((h) => (h.col + 1024) * 4096 + (h.row + 1024)));
function govdeAlani(state: BattleState, spec: AreaTargetSpec, exit: { origin: Offset; far: Offset }, size: { cols: number; rows: number }, anchor: Offset, body: readonly Offset[]): GovdeAlani {
  const keyOf = (h: Offset) => (h.col + 1024) * 4096 + (h.row + 1024);
  const inBody = new Set(body.map(keyOf));
  if (spec.shape === 'emanation') {
    const r = Math.floor(ftToHex(spec.sizeFt, state));
    const seen = new Set<number>();
    const out: Offset[] = [];
    const hepsi = size.cols * size.rows - body.filter((b) => isInside(b, size)).length;
    for (const b of body) {
      if (out.length >= hepsi) break; // bütün harita alanda
      for (const h of withinRange(b, r, size)) {
        const k = keyOf(h);
        if (inBody.has(k) || seen.has(k)) continue;
        seen.add(k);
        out.push(h);
      }
    }
    return { origin: anchor, hexes: out, kume: alanKumesi(out) };
  }
  const hexes = areaHexes(spec, exit.origin, exit.far, size, state).filter((h) => !inBody.has(keyOf(h)));
  return { origin: exit.origin, hexes, kume: alanKumesi(hexes) };
}

/**
 * GOVDE-158: nişan yönündeki kenar altıgeni (çıkış) ve yönü taşıyan uzak nokta. YZ-HIZ: gövdenin yarıçapı ve merkezleri bir kez
 * hesaplanır, dönen işlev nişan başına sorulur (nişan çapanın kendisi olamaz).
 */
function kenarCikisi(state: BattleState, actor: Combatant, body: readonly Offset[]): (aim: Offset) => { origin: Offset; far: Offset } {
  const anchor = actor.pos as Offset;
  const radius = Math.max(...body.map((b) => distance(anchor, b)));
  const a = center(anchor);
  const merkez = body.map((b) => ({ b, p: center(b) }));
  return (aim) => {
    const far = stepToward(anchor, aim, radius + Math.max(64, distance(anchor, aim)));
    const f = center(far);
    const len = Math.hypot(f.x - a.x, f.y - a.y) || 1;
    let origin = anchor;
    let uzak = Infinity;
    let sapma = Infinity;
    for (const { b, p } of merkez) {
      const d = distance(b, far);
      if (d > uzak) continue;
      const off = Math.abs((f.x - a.x) * (a.y - p.y) - (a.x - p.x) * (f.y - a.y)) / len;
      if (d < uzak || off < sapma - 1e-9) { uzak = d; sapma = off; origin = b; }
    }
    return { origin, far };
  };
}
const bodyExit = (state: BattleState, actor: Combatant, body: readonly Offset[], aim: Offset | null): { origin: Offset; far: Offset } | null =>
  (!actor.pos || !aim || sameHex(aim, actor.pos) ? null : kenarCikisi(state, actor, body)(aim));

/**
 * Görev GOVDE-158 (yapay zekâ): canavarın alan saldırısı bu dosta zarar vermez mi: alanın her hasar türüne bağışık ve
 * saldırının hasar dışında ek etkisi (süreli etki, rider, A2 eki, imza nefesi eki, ikinci hasar türü) yok. Hasarsız alan zararsız sayılmaz.
 */
export function areaHarmlessTo(state: BattleState, actor: Combatant, index: number, c: Combatant): boolean {
  const area = monsterAreaOf(actor, index, state);
  if (!area?.save.damageDice || !area.save.damageType) return false;
  const mid = formMonsterId(actor);
  const name = area.save.label;
  if (attackEffect(mid, name) || riderOf(mid, name, ruleVersion(state)) || a2Of(state, mid, name) || gemBreathTier(state, actor, name, 0) !== null) return false;
  if (katalog109On(state) && saveExtraTypes(state, actor, name).length) return false;
  const p = profileIn(state, c, false, actor);
  return immuneToAll(area.save.direncYokSay ? direncsizProfil(p, c) : p, [area.save.damageType], true);
}

/** Alanlı save etkisinin verisi (büyü dışı: canavar nefesi, Dragonborn, Draconic Spirit). */
export interface AreaSave {
  label: string;
  ability: 'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha';
  dc: number;
  damageDice?: string;
  damageType?: string;
  halfOnSave: boolean;
  /** Kuyruk P11: büyü hasarı (`profileIn` büyü direnci). */
  fromSpell?: boolean;
  /** Canavar saldırısı: süreli etki ve rider durumları (save başarısızsa; data/condition-effects.json, attack-riders.json). */
  monster?: { attackName: string; /** NEFES-IKI-KIP (171+): saldırının kendi ek zarları (nefes kipi). */ saveEk?: Array<{ dice: string; type: string }> };
  /** NEFES-IKI-KIP (171+): alandaki dostlar bu kadar HP iyileşir (`areaHealEvents`). */
  dostIyilestir?: DostIyilestir;
  /** Görev METIN-DUZELT PR B (201+): alandaki dostlara (kendisi hariç) hasardan önce geçici can. */
  dostGecici?: number;
  /** NEFES-IKI-KIP: hasar direnci ve bağışıklığı yok sayar. */
  direncYokSay?: true;
  /** NEFES-IKI-KIP (171+): hedefin herhangi bir zayıflığı ve hasar türüne bağlı kurtarma dezavantajı bu alanda işler. */
  herZayiflik?: true;
}

/**
 * Görev NEFES-IKI-KIP (171+): `dostIyilestir` alanındaki dostlar: aynı alan (görüş, siper ve dikey kapsam hasarla aynı), sahibinin tarafı,
 * kendisi hariç. 0 HP'deki dahil; ölü yalnız `diriltir`de (`revive`, bu savaşta ölmüş ve bedeni duran). Kazanacağı HP yoksa listede yok.
 */
export function areaHealTargets(state: BattleState, actor: Combatant, spec: AttackArea, heal: DostIyilestir, aim: Offset | null): Array<{ c: Combatant; amount: number; revive: boolean }> {
  const all: AttackArea = { ...spec, targets: 'all' };
  const s = heal.diriltir ? dirilirDurum(state, actor.side) : state;
  const pick = pickArea(s, actor, all, spec.rangeFt ?? 0, aim);
  if ('ok' in pick) return [];
  const fromFt = katmanOn(s) ? areaOriginFt(s, actor, all, pick.origin) : undefined;
  return pick.reached.filter(({ c }) => c.side === actor.side && c.id !== actor.id && (fromFt === undefined || areaReachesAltitude(s, all, c, fromFt)))
    .map(({ c: { id } }) => {
      const c = state.combatants[id] as Combatant;
      const revive = c.life === 'dead';
      return { c, revive, amount: revive ? Math.min(c.maxHp, heal.hp) : iyilesmeMiktari(c, heal) };
    }).filter((x) => x.amount > 0);
}

/** NEFES-IKI-KIP: alandaki dostların iyileşmesi (`healed`) ve dirilmesi (`life_restored`; Revivify ile aynı olay). Kurtarma yok. */
function areaHealEvents(state: BattleState, actor: Combatant, spec: AttackArea, save: AreaSave, aim: Offset | null): BattleEvent[] {
  const d = save.dostIyilestir;
  if (!d) return [];
  const events: BattleEvent[] = [];
  let current = state;
  for (const { c, revive, amount } of areaHealTargets(state, actor, spec, d, aim)) {
    // İyileşme çarpanını reducer uygular: olay çarpansız miktarı taşır.
    const n = Math.min(c.maxHp - c.hp, d.hp);
    // Dirilenin yeri öncekilerin dirildiği duruma göre: aynı altıgende ölmüş iki dost üst üste kalkmaz.
    const ev: BattleEvent = revive ? { type: 'life_restored', targetId: c.id, hpAfter: amount, life: 'alive', label: save.label, ...dirilisYeri(current, c) }
      : { type: 'healed', actorId: actor.id, targetId: c.id, label: save.label, amount: n, targetHpAfter: c.hp + n, ...(d.engelsiz ? { engelsiz: true as const } : {}) };
    events.push(ev);
    if (revive) current = applyEvents(current, [ev]);
  }
  return events;
}

/** Alandaki her hedefin save'i ve hasarı (hasar bir kez atılır); `area_used` olayıyla başlar. */
export function areaSaveEvents(state: BattleState, actor: Combatant, pick0: AreaPick, spec: AreaTargetSpec, save: AreaSave, rng: Rng,
  aim: Offset | null): BattleEvent[] {
  // Kuyruk K71d (sürüm 59+, K9; K68 açığı): canavar nefesi ve Dragonborn alanı büyüyle aynı dikey kapsamda (çıkış yüksekliğinden).
  const fromFt = katmanOn(state) ? areaOriginFt(state, actor, spec, pick0.origin) : undefined;
  const pick = fromFt === undefined ? pick0 : { ...pick0, reached: pick0.reached.filter((x) => areaReachesAltitude(state, spec, x.c, fromFt)) };
  const env = getEnvironment(state.environmentId);
  const reasons = environmentSources(env, `${actor.casterTag} ${save.label}`.toLowerCase());
  const mode = invertMode(combineModes(reasons));
  const events: BattleEvent[] = [{
    type: 'area_used', actorId: actor.id, label: save.label, shape: spec.shape, sizeFt: spec.sizeFt,
    ...(spec.widthFt && spec.widthFt !== 5 ? { widthFt: spec.widthFt } : {}),
    ...(aim ? { aim } : {}), hexes: pick.hexes, targetIds: pick.reached.map((x) => x.c.id),
    // Görev Y1: yüzey tepkimeleri için hasar türü, zorluk sınıfı ve zar.
    ...(save.damageType ? { damageType: save.damageType } : {}), dc: save.dc, ...(save.damageDice ? { dice: save.damageDice } : {}),
  }];
  const damage0 = save.damageDice && pick.reached.length > 0
    ? rollDice(save.damageDice, rollTag(rng, { kind: 'damage', by: actor.id })) : { rolls: [] as number[], total: 0 };
  // Görev B94 (sürüm 94+): Cutting Words hasar zarından düşer (bir kez, bütün hedeflere).
  const cw = cuttingWordsDamage(applyEvents(state, events), actor, damage0.total, pick.reached.map((x) => x.c), save.label, rng);
  events.push(...cw.events);
  const damage = { ...damage0, total: cw.total };
  // Görev KATALOG-GUC-TAM (109+): canavar alan saldırısının ikinci hasar türü (zar bir kez).
  const extraRolls = save.monster && katalog109On(state) && pick.reached.length > 0 ? saveExtraRolls(state, actor, save.monster.attackName, rng, save.monster.saveEk) : [];
  let current = applyEvents(state, events);
  // Görev METIN-DUZELT PR B (201+): nefesin alanındaki dostlar önce geçici can kazanır (Sigma: Rainbow Burst); hasar ondan düşer.
  if (save.dostGecici) {
    const gecici = pick.reached.filter(({ c }) => c.side === actor.side && c.id !== actor.id && (c.tempHp ?? 0) < (save.dostGecici ?? 0))
      .map(({ c }): BattleEvent => ({ type: 'temp_hp', targetId: c.id, amount: save.dostGecici ?? 0, label: save.label }));
    events.push(...gecici);
    current = applyEvents(current, gecici);
  }
  for (const { c, cover } of pick.reached) {
    const t = current.combatants[c.id];
    if (!t || !isTargetable(t)) continue;
    const autoFail = (save.ability === 'str' || save.ability === 'dex') && autoFailsStrDexSave(t.conditions);
    const dexCover = save.ability === 'dex' ? cover : 0;
    // Görev MORA-GUC-BAGLA B3 (119+): başarısızlığın sonucu yoksa (bütün hasar türlerine bağışık, durum/etki yok) LR harcanmaz.
    const noStake = !save.direncYokSay && yz119On(state) && immuneToAll(profileIn(state, t, !!save.fromSpell, actor), [save.damageType, ...extraRolls.map((x) => x.type)], !!save.damageDice || extraRolls.length > 0)
      && !(save.monster && (attackEffect(formMonsterId(actor), save.monster.attackName) || riderOf(formMonsterId(actor), save.monster.attackName, ruleVersion(state))));
    const r = resolveSave({ extra: withoutLr(saveDice(t, save.ability), noStake), modifier: t.saves[save.ability] + dexCover, dc: save.dc, mode: saveMode(mode, t, save.ability, actor, { damage: save.damageType, ...(save.herZayiflik ? { herHasar: true as const } : {}) }), autoFail,
      // Görev TE99 (99+): canavar alan saldırısının durumlarına tür save avantajı.
      ...(save.monster ? saveVs(t, attackConditions(formMonsterId(actor), save.monster.attackName, attackEffect(formMonsterId(actor), save.monster.attackName))) : {}) },
      rollTag(rng, { by: t.id }));
    const amount = saveDamage(t, save.ability, r.success, damage.total, !!save.halfOnSave);
    // Kuyruk 19 (11–20): Superior Hunter's Defense alan hasarında da (SRD "hasar aldığında"): tepkiyle o türe direnç.
    const shd = amount > 0 && !save.direncYokSay ? hunterDefenseEvents(current, tepkisiBitti(current, t, r.extra), actor.id, save.damageType) : [];
    const profIn = profileIn(state, t, !!save.fromSpell, actor);
    const profGercek = save.direncYokSay ? direncsizProfil(profIn, t) : profIn;
    const prof0 = save.herZayiflik ? herZayiflikProfili(profGercek, save.damageType) : profGercek;
    const prof = shd.length && save.damageType ? { ...prof0, resistances: [...prof0.resistances, save.damageType] } : prof0;
    const adj = amount > 0 ? adjustDamage(amount, save.damageType, prof) : { amount: 0, note: null };
    const fx = damageEffects(tepkisiBitti(shd.length ? applyEvents(current, shd) : current, t, r.extra), adj.amount, save.damageType ?? '', false, rng, undefined, [...tekParca(amount, adj.amount, save.damageType ?? ''), ...extraRolls.map((x) => ({ raw: 0, applied: 0, type: x.type }))]);
    const ev: BattleEvent = {
      type: 'save_resolved', actorId: actor.id, targetId: t.id, label: save.label,
      ability: save.ability, dc: save.dc, mode, reasons: reasons.map((x) => x.reason),
      d20: r.d20?.rolls ?? [], natural: r.d20?.kept ?? null, total: r.total, success: r.success,
      damageRolls: damage.rolls, rawDamage: damage.total, appliedDamage: adj.amount, damageType: save.damageType ?? '',
      damageNote: adj.note, targetHpAfter: fx.hpAfter, effects: fx.effects, conditionsAdded: [],
      ...(dexCover === 2 || dexCover === 5 ? { cover: dexCover } : {}),
      ...(r.extra ? { bonusDice: r.extra } : {}),
      ...(save.herZayiflik ? { herZayiflik: true as const } : {}),
    };
    const local: BattleEvent[] = [...shd, ev];
    // Görev GEM-TAM Faz 2 (134+): taş ejderha imza nefesi: ekler değdiği herkese kurtarma toplamının kademesiyle (`gemTam2Breath.ts`).
    const gemTier = save.monster ? gemBreathTier(state, actor, save.monster.attackName, r.total ?? 0) : null;
    if (gemTier !== null) {
      if (gemTier > 0 && save.monster) local.push(...gemBreathEvents(current, actor, { ...t, hp: fx.hpAfter }, save.monster.attackName, gemTier as 1 | 2, rng));
    } else if (save.monster && !r.success) {
      // Canavar saldırısının süreli etkisi ve rider durumları (save başarısızsa; tek hedefli yolla aynı).
      const effect = attackEffect(formMonsterId(actor), save.monster.attackName);
      if (effect && fx.hpAfter > 0) local.push(timedCondition(current, t.id, effect, actor.id, `${actor.name}: ${save.label}`));
      local.push(...riderConditionEvents(current, actor, { ...t, hp: fx.hpAfter }, riderOf(formMonsterId(actor), save.monster.attackName, ruleVersion(state)), save.monster.attackName, rng));
    }
    // Görev OMEGA-DREN (142+): kalıcı azaltma (Crimson Smoke `drainMax`) tek hedefli yolla aynı `drainEvents`; taş ejderha
    // nefesinde öteki ekler gibi kademeyle (toplam < 15), öteki canavarlarda başarısız save'de. Miktar alınan hasar (kademe ×2 değil).
    if (save.monster && omegaDrenOn(state) && (gemTier !== null ? gemTier > 0 : !r.success)) {
      local.push(...drainEvents(current, actor, t, riderOf(formMonsterId(actor), save.monster.attackName, ruleVersion(state)),
        adj.amount, save.damageType ?? '', [], save.monster.attackName, rng));
    }
    if (extraRolls.length) {
      const ek = saveExtraEvents({ ...t, hp: fx.hpAfter }, save.label, extraRolls, r.success, !!save.halfOnSave, !!save.herZayiflik);
      local.push(...ek);
      // NEFES-IKI-KIP (171+): ana hasar değil ikinci hasar türü 0 HP'ye indirdiyse de 0 HP kuralı (atomlarına ayrılma) işler.
      if (save.monster && !r.success && fx.hpAfter > 0 && nefesKipOn(state) && ek.some((e) => e.type === 'map_effect' && e.hpAfter === 0)) {
        local.push(...a2ZeroHpEvents(current, actor, { ...t, hp: 0 }, save.monster.attackName, formMonsterId(actor)));
      }
    }
    events.push(...local);
    current = applyEvents(current, local);
    // Hasar alanın tepkisi (Hellish Rebuke; Görev R1).
    if (adj.amount > 0) {
      const back = damagedReactions(current, t.id, actor.id, rng);
      events.push(...back);
      current = applyEvents(current, back);
    }
  }
  return events;
}

/** Canavarın alanlı saldırısının verisi. */
export function monsterAreaOf(actor: Combatant, index: number, state?: Pick<BattleState, 'kuralSurumu'>): { spec: AttackArea; save: AreaSave } | null {
  const atk = actor.attacks[index];
  if (!atk?.area || !atk.save) return null;
  // Kuyruk A2 (sürüm 30+): hasarsız alan saldırısına veriden hasar (Yarı-Ejderha nefesi).
  const a2d = !atk.damageDice && state ? a2AreaDamage(state, formMonsterId(actor), atk.name) : undefined;
  // Görev KATALOG-F0 (107+): Faz 2'de Recharge'lı alan saldırısının boyu çarpanla (5 ft'e aşağı; çizginin eni aynı).
  const k = atk.recharge && actor.areaScale && actor.areaScale !== 1 ? actor.areaScale : 1;
  const spec = k === 1 ? atk.area : { ...atk.area, sizeFt: Math.max(5, Math.floor((atk.area.sizeFt * k) / 5) * 5) };
  return {
    spec,
    save: { label: atk.name, ability: atk.save.ability, dc: atk.save.dc, halfOnSave: atk.save.halfOnSave,
      ...(atk.damageDice ? { damageDice: atk.damageDice } : {}), ...(atk.damageType ? { damageType: atk.damageType } : {}),
      ...(a2d ? { damageDice: a2d.dice, damageType: a2d.type } : {}),
      monster: { attackName: atk.name, ...(atk.saveEk ? { saveEk: atk.saveEk } : {}) },
      ...(atk.dostIyilestir ? { dostIyilestir: atk.dostIyilestir } : {}), ...(atk.herZayiflik ? { herZayiflik: true as const } : {}),
      ...(atk.direncYokSay ? { direncYokSay: true as const } : {}), ...(atk.dostGecici && metinDuzelt2On(state) ? { dostGecici: atk.dostGecici } : {}) },
  };
}

/**
 * Canavarın alanlı saldırısı (nefes, koni, çizgi, yayılım…). `aim` verilmezse `targetId`'nin altıgeni; `targetId`
 * verildiyse alanda olmalı. Recharge harcanır.
 */
export function monsterAreaEvents(state: BattleState, actor: Combatant, index: number, aim: Offset | null, targetId: string | null,
  rng: Rng): { ok: true; events: BattleEvent[] } | Failure {
  const area = monsterAreaOf(actor, index, state);
  const atk = actor.attacks[index];
  if (!area || !atk) return fail('Bu saldırının alanı yok.');
  if (sarjBekler(actor, index)) return fail(`${atk.name} henüz şarj olmadı.`);
  const target = targetId ? state.combatants[targetId] : undefined;
  const pick = pickArea(state, actor, area.spec, area.spec.rangeFt ?? 0, aim ?? target?.pos ?? null);
  if ('ok' in pick) return pick;
  if (target && !pick.reached.some((x) => x.c.id === target.id)) return fail(`${target.name} alanın dışında ya da tam siper arkasında.`);
  const events = areaSaveEvents(state, actor, pick, area.spec, area.save, rng, aim ?? target?.pos ?? null);
  events.push(...areaHealEvents(applyEvents(state, events), actor, area.spec, area.save, aim ?? target?.pos ?? null));
  if (atk.recharge) events.push({ type: 'recharge_used', actorId: actor.id, attackIndex: sarjIndex(actor, index) });
  return { ok: true, events };
}

export function executeMonsterArea(state: BattleState, actor: Combatant, index: number, aim: Offset | null, targetId: string | null, rng: Rng): CommandResult {
  const r = monsterAreaEvents(state, actor, index, aim, targetId, rng);
  return r.ok ? finish(state, r.events) : r;
}

/**
 * Yapay zekâ (Görev R4): alanın en iyi hedef altıgeni. Yaratıktan çıkan koni/çizgide alanın boyu kadar uzaklıktaki her
 * altıgen yön olarak denenir. Noktadan çıkan alanda (küre, küp) varsayılan olarak yalnızca görünen düşmanların
 * altıgenleri denenir (eski davranış); `anyPoint: true` menzildeki her altıgeni dener ("akıllı hedefleme"; kapalı:
 * partinin Fireball'unu denge dışı güçlendirdi, Kale 5. seviye %80 → %97; DECISIONS.md). En çok görünen düşmanı
 * kapsayan, dost (kendi tarafı, masumlar) vurmayan seçilir; eşitlikte daha az altıgen, sonra sabit sıra. Dost vurmayan
 * yoksa en iyi skor (düşman − 2 × dost) ile döner (çağıran karar verir).
 */
export function bestAim(state: BattleState, actor: Combatant, spec: AreaTargetSpec, rangeFt: number,
  sees: (c: Combatant) => boolean = () => true,
  /** GOVDE-158: `harmless` alanın zarar vermediği dost (vurulan dost sayılmaz). */
  opts: { anyPoint?: boolean; harmless?: (c: Combatant) => boolean;
    /** NEFES-IKI-KIP: nişanın değeri (yalnız dost vurmayan ve düşman kapsayan nişanda sorulur); verilmezse düşman/dost sayısı. */
    deger?: (pick: AreaPick) => number;
    /** NEFES-IKI-KIP: düşman kapsamayan nişan da sorulur (dostu ayağa kaldıran ya da dirilten nefes). */
    dusmansiz?: boolean;
    /** YZ-HIZ: çağıran yalnız en az bu kadar düşmanı kapsayan ve dost vurmayan yönü kullanacak: öyle yön yoksa null (tarama erken eler). */
    enAz?: number;
    /** Yalnız test: hızlı yön taraması kapalı. */
    eski?: boolean } = {}): { aim: Offset | null; foes: number; allies: number } | null {
  if (!state.map || !actor.pos) return null;
  const size = sizeOf(state);
  const count = (pick: AreaPick) => {
    let foes = 0;
    let allies = 0;
    for (const { c } of pick.reached) {
      if (c.side === actor.side || c.civilian) allies += c.id === actor.id || (opts.harmless && c.side === actor.side && opts.harmless(c)) ? 0 : 1;
      else if (c.hp > 0 && sees(c)) foes += 1;
    }
    return { foes, allies };
  };
  if (spec.shape === 'emanation') {
    const pick = pickArea(state, actor, spec, rangeFt, null);
    return 'ok' in pick ? null : { aim: null, ...count(pick) };
  }
  // YZ-DUVAR-ZAMAN, YZ-HIZ: hızlı yön taraması; nefes kipi (`deger`/`dusmansiz`) kendi puanıyla aşağıdaki taramada.
  if (spec.shape !== 'wall' && spec.origin === 'self' && !opts.anyPoint && !opts.eski && !opts.deger && !opts.dusmansiz) {
    return bestYon(state, actor, spec, (c) => (c.side === actor.side || c.civilian ? (c.id === actor.id || (opts.harmless && c.side === actor.side && opts.harmless(c)) ? 0 : -1)
      : c.hp > 0 && sees(c) ? 1 : 0), size, opts.enAz);
  }
  let best: { aim: Offset; foes: number; allies: number; n: number; puan: number } | null = null;
  const lofMemo = new Map<string, LineOfFire>();
  // METIN-DUZELT PR C: düşmansız nişanı da soran nefeste (sütun kipi) ayağa kaldırılacak dostun altıgeni de nokta adayı.
  const foeHexes = spec.origin === 'point' && !opts.anyPoint
    ? new Set(Object.values(state.combatants).filter((c) => c.pos && (c.side !== actor.side ? !c.civilian && c.hp > 0 && sees(c) : !!opts.dusmansiz && c.hp <= 0 && c.id !== actor.id))
      .map((c) => `${(c.pos as Offset).col},${(c.pos as Offset).row}`))
    : null;
  for (let row = 0; row < size.rows; row++) {
    for (let col = 0; col < size.cols; col++) {
      const aim = { col, row };
      if (foeHexes && !foeHexes.has(`${col},${row}`)) continue;
      if (sameHex(aim, actor.pos)) continue;
      if (spec.origin === 'point' && hexToFt(uzak166(state, actor, aim), state) > rangeFt) continue;
      // Yaratıktan çıkan alanda yön için yalnızca alanın boyu kadar uzaklıktaki (ya da kenardaki) altıgenler yeter.
      if (spec.origin === 'self' && distance(actor.pos, aim) > Math.max(1, Math.floor(ftToHex(spec.sizeFt, state)))) continue;
      const pick = pickArea(state, actor, spec, rangeFt, aim, undefined, undefined, lofMemo);
      if ('ok' in pick) continue;
      const c = count(pick);
      const score = (x: { foes: number; allies: number }) => (x.allies === 0 ? 1000 : 0) + x.foes * 10 - x.allies * 20;
      const puan = opts.deger ? (c.allies === 0 && (c.foes > 0 || opts.dusmansiz) ? opts.deger(pick) : -1) : score(c);
      if (!best || puan > best.puan || (puan === best.puan && pick.hexes.length < best.n)) best = { aim, ...c, n: pick.hexes.length, puan };
    }
  }
  return best ? { aim: best.aim, foes: best.foes, allies: best.allies } : null;
}

/**
 * Görev YZ-DUVAR-ZAMAN + YZ-HIZ (hız; `bestAim`'in tam taramasıyla aynı sonuç, test `src/battle/bestCone.test.ts`): yaratıktan çıkan
 * koni, çizgi, küp ve kürenin en iyi yönü. Her yönde alanın bütün altıgenleri kurulmaz: yalnız sayılan yaratıkların (`tur`: 1 düşman,
 * −1 dost, 0 sayılmaz) gövdesi sınanır; aynı alanı veren yönler bir kez denenir; düşman sayısı en iyiye (ya da `enAz`'a) yetmeyen
 * yönde dost ve siper sorulmaz; altıgen sayısı (eşitlik bozucu) yalnız puan eşitse sayılır.
 */
function bestYon(state: BattleState, actor: Combatant, spec: AreaTargetSpec, tur: (c: Combatant) => 1 | -1 | 0,
  size: { cols: number; rows: number }, enAz = 0): { aim: Offset; foes: number; allies: number } | null {
  const pos = actor.pos;
  if (!pos || isBurrowed(state, actor)) return null;
  const edge = govde158On(state) && isMultiHex(state, actor) ? bodyOf(state, actor) : null;
  const koni = spec.shape === 'cone';
  const boy = ftToHex(spec.sizeFt, state);
  const len = Math.floor(boy);
  const en = spec.widthFt ? Math.ceil(ftToHex(spec.widthFt, state)) : 1;
  // Alanın çıkıştan en uzak altıgeni (kesin üst sınır): gövdeler arası bundan uzak yaratık hiçbir yönde alanda değil.
  const enUzak = (koni || spec.shape === 'line' ? 1 : 2) * Math.ceil(boy) + 2 + en;
  const inBody = edge ? new Set(edge.map((h) => `${h.col},${h.row}`)) : null;
  const cands = Object.values(state.combatants)
    .filter((c) => c.pos !== null && isTargetable(c) && !isIntangible(c) && (spec.targets === 'all' || c.side !== actor.side) && !isBurrowed(state, c) && !(edge && c.id === actor.id)
      && gap(state, actor, c) <= enUzak)
    .map((c) => ({ c, tur: tur(c), body: bodyOf(state, c).filter((b) => !inBody?.has(`${b.col},${b.row}`)) }));
  const dusman = cands.filter((x) => x.tur > 0);
  const dost = cands.filter((x) => x.tur < 0);
  if (dusman.length < enAz) return null;
  const lofMemo = new Map<string, boolean>();
  const acik = (origin: Offset, c: Combatant): boolean => {
    const key = `${origin.col},${origin.row}|${c.id}`;
    let r = lofMemo.get(key);
    if (r === undefined) { r = !coverFrom(state, origin, c, [actor.id], actor).blocked; lofMemo.set(key, r); }
    return r;
  };
  const cikis = edge ? kenarCikisi(state, actor, edge) : null;
  const reach = Math.max(1, len);
  const tried = new Set<string>();
  // Çıkış başına: koni noktaları (yaratık başına) ve koninin sayılacağı çevre.
  const noktalar = new Map<string, number[]>();
  const cevreler = new Map<string, Offset[]>();
  const yer = new Uint8Array(size.cols * size.rows);
  let best: { aim: Offset; foes: number; allies: number; score: number; n: () => number } | null = null;
  /** Bu kadar düşman kapsayan yön seçilebilir mi (dost yoksa en iyi puan 1000 + 10 × düşman). */
  const yeter = (n: number) => n >= enAz && !(best && 1000 + n * 10 < best.score);
  // Çizgi, küp ve kürede alanı kurmadan üst sınır: yön ekseninin (ya da merkezin) yakınındaki düşman sayısı; pay altıgene yuvarlamaları örter.
  const yer0 = dusman.map((x) => x.body.map(center));
  const merkezAdim = Math.ceil(boy / 2);
  const merkezPay = (spec.shape === 'cube' ? Math.floor(boy / 2) : len) + 1.5;
  const yakinSay = (origin: Offset, far: Offset): number => {
    const o = center(origin);
    const f = center(far);
    const L = Math.hypot(f.x - o.x, f.y - o.y) || 1;
    const ux = (f.x - o.x) / L;
    const uy = (f.y - o.y) / L;
    const m = spec.shape === 'line' ? 0 : (L * merkezAdim) / Math.max(1, distance(origin, far));
    const pay = Math.sqrt(3) * (spec.shape === 'line' ? 1.5 + en : merkezPay);
    return yer0.reduce((n, body) => n + (body.some((b) => {
      const dx = b.x - o.x - ux * m;
      const dy = b.y - o.y - uy * m;
      return spec.shape === 'line' ? Math.abs(dy * ux - dx * uy) <= pay && dx * ux + dy * uy > -pay : dx * dx + dy * dy <= pay * pay;
    }) ? 1 : 0), 0);
  };
  for (let row = 0; row < size.rows; row++) {
    for (let col = 0; col < size.cols; col++) {
      const aim = { col, row };
      if (sameHex(aim, pos) || distance(pos, aim) > reach) continue;
      const { origin, far } = cikis ? cikis(aim) : { origin: pos, far: aim };
      if (!koni && !yeter(yakinSay(origin, far))) continue;
      const cik = `${origin.col},${origin.row}`;
      // Aynı çıkış ve yön aynı alanı verir; ilk denenen eşitlikte zaten önde.
      const id = `${cik}|${yonKimligi(spec, origin, far, state)}`;
      if (tried.has(id)) continue;
      tried.add(id);
      let icinde: (x: (typeof cands)[number]) => boolean;
      let say: () => number;
      let hexes: Offset[] = [];
      if (koni) {
        const yon = coneYon(origin, far);
        icinde = (x) => {
          const k = `${cik}|${x.c.id}`;
          let n = noktalar.get(k);
          if (!n) { n = coneNoktalari(spec.sizeFt, origin, x.body, size, state); noktalar.set(k, n); }
          return coneDeger(n, len, yon);
        };
        say = () => {
          let l = cevreler.get(cik);
          if (!l) { l = withinRange(origin, len + 1, size); cevreler.set(cik, l); }
          return coneProbe(spec.sizeFt, origin, far, size, state).count(edge ?? [], l);
        };
      } else {
        hexes = areaHexes(spec, origin, far, size, state);
        for (const h of hexes) yer[h.row * size.cols + h.col] = 1;
        icinde = (x) => x.body.some((b) => isInside(b, size) && yer[b.row * size.cols + b.col] === 1);
        const kendi = edge ? edge.filter((b) => isInside(b, size) && yer[b.row * size.cols + b.col] === 1).length : 0;
        const n = hexes.length - kendi;
        say = () => n;
      }
      const degen = dusman.filter(icinde);
      if (yeter(degen.length)) {
        const foes = degen.filter((x) => acik(origin, x.c)).length;
        const allies = yeter(foes) ? dost.filter((x) => icinde(x) && acik(origin, x.c)).length : 0;
        const score = (allies === 0 ? 1000 : 0) + foes * 10 - allies * 20;
        if (yeter(foes) && !(enAz && allies) && !(best && score < best.score)) {
          let memo = -1;
          const n = () => (memo < 0 ? (memo = say()) : memo);
          if (!best || score > best.score || n() < best.n()) best = { aim, foes, allies, score, n };
        }
      }
      for (const h of hexes) yer[h.row * size.cols + h.col] = 0;
    }
  }
  return best ? { aim: best.aim, foes: best.foes, allies: best.allies } : null;
}

/**
 * Dragonborn Breath Weapon (Görev R4; SRD 5.2.1 tür özelliği): Attack eyleminin bir saldırısının yerine (ekonomi
 * `economy.ts`), 15 ft koni ya da 30 ft × 5 ft çizgi, DEX save (DC 8 + CON + yetkinlik), başarıda yarım hasar; kullanım
 * kaynaktan (yetkinlik bonusu kadar, uzun dinlenmede dolar).
 */
export function executeBreathWeapon(state: BattleState, actor: Combatant, shape: 'cone' | 'line', aim: Offset, rng: Rng): CommandResult {
  // Kuyruk A7: büyüyle verilen nefes (Dragon's Breath; kaynak harcanmaz, Magic eylemi).
  const bo = breathOf(actor);
  const b = bo?.spec;
  if (!b) return fail('Bu karakterin nefes silahı yok.');
  const left = bo.spell ? 1 : actor.resources[b.resource] ?? 0;
  if (left <= 0) return fail('Breath Weapon kullanımı kalmadı (uzun dinlenmede dolar).');
  const s = b.shapes.find((x) => x.shape === shape);
  if (!s) return fail(`Bu şekil yok: ${shape}.`);
  const spec: AreaTargetSpec = { shape: s.shape, sizeFt: s.sizeFt, origin: 'self', targets: 'all', ...(s.widthFt ? { widthFt: s.widthFt } : {}) };
  const pick = pickArea(state, actor, spec, 0, aim);
  if ('ok' in pick) return pick;
  const used: BattleEvent[] = bo.spell ? [] : [{ type: 'feature_used', actorId: actor.id, feature: b.resource, remaining: left - 1 }];
  const events = [...used, ...areaSaveEvents(applyEvents(state, used), actor, pick, spec,
    { label: bo.spell ? "Dragon's Breath" : 'Breath Weapon', ability: b.save, dc: b.dc, damageDice: b.dice, damageType: b.damageType, halfOnSave: true, ...(bo.spell ? { fromSpell: true } : {}) }, rng, aim)];
  return finish(state, events);
}
