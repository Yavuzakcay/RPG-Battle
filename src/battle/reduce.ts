/**
 * Olayları duruma uygular. Saf fonksiyondur: aynı olaylar aynı sırayla uygulanınca
 * her cihazda ve sunucuda tamamen aynı durum çıkar.
 */
import { nefsCanTut, nefsJetonu, nefsOn } from './nefsSurum';
import { gecici209, olay209, var209 } from './etki209';
import { gecici218, catlakYamasi, catlakta } from './etki218';
import { bossSuzulur, SUZULME_ID } from './suzulmeCore';
import { kabukIzi } from './elmasKabuk';
import { omegaYzOn } from './omegaYzSurum';
import { s178On } from './s178Surum';
import { s161On } from './s161Surum';
import { yzBagisikOn } from './yzBagisikSurum';
import { duvarIzi } from './duvarIzi176';
import { kilitDenedi, kilitSay } from './kilitSayaci';
import { izKur, izSil, izTur, yolYaz } from './gizliIz';
import { karanlikTur } from './karanlikIz';
import { yzGizliOn } from './yzGizliSurum';
import { submerged } from './underwaterCore';
import { dalisSpec } from './dalisCore';
import { b94On, weaponBase } from './b94Surum';
import { sourceDown } from './sourceDown';
import nesneAgirlik from '../../data/nesne-agirlik.json';
import { BOON_TURN_REFILL } from './boons';
import { syncRiders } from './mounted';
import { syncLav } from './lavCore';
import { boyutEsitle, esnekEsitle } from './boyut';
import { asilBoyut, esnekKapat, golgele } from './boyutSurum';
import { karadulAna } from './karadulBicim';
import { syncSwallowed } from './swallow92';
import { binekOn } from './binekSurum';
import { binekMb2On } from './binekMb2Surum';
import { controlledNow } from './binekMb2';
import { syncAuthority } from './authority';
import { buyuKimlikle } from '../data';
import { homeSide, syncAllegiance } from './allegiance';
import { POSSESS_FLOOR } from './possessionCore';
import { syncAuras } from './auras';
import { syncBurc } from './burc';
import { TESLIM_FLOOR } from './teslimSurum';
import { applyFloorChange } from './floorState';
import { globalRule } from './ruleControl';
import { applyPoolEvent, holdPools, trackPools } from './hpPool';
import { isIncapacitated, speedZero } from '../rules/conditions';
import { directionTo, isInside, neighbors, type Offset } from '../rules/hex';
import { terrainOf } from '../map/terrain';
import { defaultCivilianLook, withCivilianLook } from './civilianLooks';
import { slowFeet, tickMarks } from './marks';
import { wardedFrom } from './mind';
import { effectImmune, grantsAfterImmunity } from './srdD3';
import { srdD3On } from './srdD3Surum';
import { k75On } from './k75Surum';
import { FRESH_ECONOMY, resourceLeft, type ActiveEffect, type BattleEvent, type BattleState, type Combatant, type ConditionTimer, type DamageEffect, type KapiDurum, type KapiKademe } from './types';
import { effectSpeedZero, flySpeed } from './flight';
import { yuzmeOn } from './yuzmeSurum';
import { waterHexAt } from './yuzme';
import { exhaustionSpeedFt } from '../rules/exhaustion';
import { soyTeleportEnds } from './altSoySurum';
import { sinif97On } from './sinif97Surum';
import { monsterPrevOf, withMonsterPart, withoutMonsterPart } from './shapeMonsterCore';
import { genel96On } from './genel96Surum';
import { helpOnlySelf } from './genel96';
import { te99On } from './te99Surum';
import { karar101On } from './karar101Surum';
import { yerlesmeyiBekler } from './auraYerlesimSurum';
import { syncKarar101 } from './karar101';
import { sakatlikEffect, sakatlikKaldirPatch, sakatlikPatch } from './sakatlik';
import { ftToHex, hexToFt, withinFt, type HexScaleSrc } from '../rules/hexScale';
import { bumerangPrune } from './bumerang';
import { kontrolAtan, kontrolleBiter } from './ilkZar';
import { uzak166 } from './mesafe166';
import { metinDuzelt2On } from './metinDuzelt2Surum';

/** Yürüyüşün sonundaki düz koşuyu bulur; önceki koşu aynı yönde sürüyorsa üstüne ekler. */
function runAfter(start: Offset, path: Offset[], before: Combatant['run']): Combatant['run'] {
  let run = before;
  let prev = start;
  for (const step of path) {
    const dir = directionTo(prev, step);
    run = dir === null ? null : run && run.dir === dir ? { dir, hexes: run.hexes + 1 } : { dir, hexes: 1 };
    prev = step;
  }
  return run;
}

/**
 * Bir turdaki hareket bütçesi (altıgen): uçan yaratık uçuş hızını kullanır, Dash bir kat ekler. Slow ustalığı hızı
 * 10 ft azaltır (Dash azalmış hızı ekler).
 */
export function speedHexes(c: Combatant, /** PR-B3: ızgara ölçeği (savaş durumu). */ s: HexScaleSrc): number {
  // Hızı 0 olan durumlar (Grappled, Restrained, Paralyzed, Petrified, Unconscious; Görev H).
  // Görev S1: uçuş hızı etkiden de gelir (Fly); bitkinlik seviye başına 5 ft düşürür.
  const fly = flySpeed(c);
  // Etkinin yürüme yasağı uçuşu durdurmaz (Görev B2: Gaseous Form yalnızca 10 ft uçar; Levitate'te uçuş yok).
  // Kuyruk 19: Freedom of Movement: büyüler ve büyülü etkiler hızı düşüremez (büyüsüz Grappled yine durdurur).
  const free = !!c.effects?.some((e) => e.freeMove);
  if (speedZero(c.conditions) || (effectSpeedZero(c) && fly === 0 && !free)) return 0;
  // KUCUK-MOTOR 2 (199+): aura hızı 0 yaptı (Korku Aurası; uçuş dahil). Freedom of Movement bunu da aşar.
  if (c.auraHizSifir && !free) return 0;
  // Kuyruk K68a (sürüm 52'de oluşan enkaz etkisi): uçuş hızı ve Freedom of Movement da aşamaz.
  if (c.effects?.some((e) => e.pinned)) return 0;
  // Haste ×2, Slow ×0,5 (Görev S1; etkilerin çarpımı).
  const mult0 = (c.effects ?? []).reduce((m, e) => m * (e.speedMult !== undefined && !(e.turAtla !== undefined && e.turAtla === (s as { round?: number } | null)?.round) ? e.speedMult : 1), 1);
  // EMMARE-KAMILE (233+): Atalet aurası hızı yarıya indirir; Freedom of Movement bunu da aşar.
  const mult = free ? Math.max(1, mult0) : c.auraHizYari ? mult0 / 2 : mult0;
  const bonus = (c.effects ?? []).reduce((n, e) => n + (free ? Math.max(0, e.speedFt ?? 0) : e.speedFt ?? 0), 0);
  // Kuyruk K73c (sürüm 64+): yer altındaki (kazan) yaratık kazma hızıyla ilerler (işaret yalnız 64+ komutlarından gelir).
  const base = c.burrowed && c.burrowFt ? c.burrowFt : fly > 0 ? fly : c.lavHizi !== undefined ? c.lavHizi : c.inWater && c.swimFt ? Math.max(c.speed, c.swimFt) : c.speed; // KQ6-8: suda yüzme hızı
  // Kuyruk KQ3 NA1: ortak taşımada (iki ya da daha çok taşıyıcı) hız yarıya (`data/nesne-agirlik.json`).
  const groupMult = c.groupCarry ? nesneAgirlik.grupHizCarpani : 1;
  const ft = Math.floor(Math.max(0, base + bonus - slowFeet(c) - exhaustionSpeedFt(c.exhaustion)) * mult * groupMult);
  // KARAR101 (sürüm 101+; SRD 5.2.1 s. 188 Speed "Whenever you switch, subtract the distance already moved from the new speed";
  // s. 180 Dash "The increase equals your Speed … If you have a special speed … you can use that speed instead"): bütçe şimdiki
  // hızın (yürüme, uçuş, yüzme, kazma) kendisi + Dash'lerin Dash anında sabitlenen eki (`economy.dashFt`); harcanan hareket
  // (`movementUsed`) ortak düşer. Alan yalnız 101+ savaşın `dashed` olayıyla oluşur; 100 ve altı şimdiki hız × (1 + Dash).
  if (c.economy.dashFt !== undefined) return Math.floor(ftToHex(ft, s)) + Math.floor(ftToHex(c.economy.dashFt, s));
  return Math.floor(ftToHex(ft, s)) * (1 + c.economy.dashes);
}

/** KARAR101: Dash'siz hız bütçesi (altıgen): Dash katı (100-) ya da Dash eki (101+) düşülmüş. */
export function speedHexesNoDash(c: Combatant, s: HexScaleSrc): number {
  return speedHexes({ ...c, economy: { ...c.economy, dashes: 0, dashFt: undefined } }, s);
}

/** KARAR101: Dash anında eklenecek hareket (ft): şimdiki hızın Dash'siz değeri. */
function dashGainFt(c: Combatant, s: HexScaleSrc): number {
  const plain = speedHexes({ ...c, economy: { ...c.economy, dashes: 0, dashFt: undefined } }, s);
  return hexToFt(plain, s);
}

const sameAt = (a: Offset, b: Offset) => a.col === b.col && a.row === b.row;

/** KQ6-8 (sürüm 82): yüzücü canavarın "suda" işareti konumundan türetilir (olaylar aynı → replay aynı). */
function syncWater(state: BattleState, id: string): BattleState {
  const c = state.combatants[id];
  if (!c || !c.swimFt || !yuzmeOn(state)) return state;
  const w = !!c.pos && waterHexAt(state, c.pos);
  return (c.inWater ?? false) === w ? state : { ...state, combatants: { ...state.combatants, [id]: { ...c, inWater: w } } };
}

/** YZ-BAGISIKLIK (170+): isteyerek yer değiştiren yaratığın bıraktığı yer (irtifasıyla) tur izine yazılır. */
function izYaz(state: BattleState, before: Combatant): BattleState {
  const c = state.combatants[before.id];
  if (!yzBagisikOn(state) || !c || !before.pos || (c.pos?.col === before.pos.col && c.pos?.row === before.pos.row)) return state;
  return withCombatant(state, c.id, { turIzi: [...(before.turIzi ?? []), { ...before.pos, ft: before.altitudeFt ?? 0 }] });
}

function withCombatant(state: BattleState, id: string, patch: Partial<Combatant>): BattleState {
  const current = state.combatants[id];
  if (!current) throw new Error(`Savaşçı bulunamadı: ${id}`);
  return { ...state, combatants: { ...state.combatants, [id]: { ...current, ...patch } } };
}

/**
 * Kuyruk 19: Banishment'tan dönen yaratığın altıgeni doluysa en yakın boş altıgene (SRD 5.2.1); anahtar `spellsK19`.
 */
function unstack(state: BattleState, id: string): BattleState {
  const c = state.combatants[id];
  if (!c?.pos || !state.map || !globalRule(state, 'spellsK19')) return state;
  const taken = (h: Offset) => Object.values(state.combatants).some((o) => o.id !== id && o.hp > 0 && o.pos && o.pos.col === h.col && o.pos.row === h.row
    && !(o.effects ?? []).some((e) => e.ethereal));
  if (!taken(c.pos)) return state;
  const size = { cols: state.map.tiles[0]?.length ?? 0, rows: state.map.tiles.length };
  const seen = new Set([`${c.pos.col},${c.pos.row}`]);
  let ring: Offset[] = [c.pos];
  while (ring.length) {
    const next: Offset[] = [];
    for (const h of ring) for (const n of neighbors(h, size)) {
      const k = `${n.col},${n.row}`;
      if (seen.has(k) || !isInside(n, size)) continue;
      seen.add(k);
      if (terrainOf(state.map.tiles[n.row]?.[n.col] ?? '#').movement === 'blocked') continue;
      if (!taken(n)) return withCombatant(state, id, { pos: n });
      next.push(n);
    }
    ring = next;
  }
  return state;
}

/**
 * Kuyruk 19: Dominate: büyücünün tepkisi harcanmışsa yönetilen yaratık tepki veremez (`reactionLocked`, türetilmiş).
 */
/** Kuyruk K61 (sürüm 44): tepki bağı yalnız Dominate'te (`reactionLink`); sürüm 43 ve öncesinde her taraf değiştirme bağlar. */
const linksReaction = (state: BattleState, e: { reactionLink?: boolean }) => !!e.reactionLink || (state.kuralSurumu ?? 1) < 44;
function syncDominatedReactions(state: BattleState): BattleState {
  let next = state;
  for (const c of Object.values(state.combatants)) {
    const dom = c.hp > 0 ? (c.effects ?? []).find((e) => e.dominate && linksReaction(state, e)) : undefined;
    const lock = !!dom && globalRule(state, 'spellsK19') && !!state.combatants[dom.sourceId]?.economy.reaction;
    if (!!c.reactionLocked !== lock) next = withCombatant(next, c.id, { reactionLocked: lock || undefined });
  }
  return next;
}

/** Konsantrasyonu bitirir: büyünün koyduğu durumlar kalkar. */
function endConcentration(state: BattleState, id: string): BattleState {
  const c = state.combatants[id];
  if (!c?.concentration) return state;
  let next = withCombatant(state, id, { concentration: null });
  for (const link of c.concentration.conditions ?? []) {
    const t = next.combatants[link.targetId];
    if (t) next = withCombatant(next, t.id, { conditions: t.conditions.filter((x) => x !== link.condition) });
  }
  return next;
}

/** Büyünün koyduğu durumu büyücünün konsantrasyonuna bağlar. */
function linkCondition(state: BattleState, casterId: string, spell: string, targetId: string, condition: string): BattleState {
  const c = state.combatants[casterId];
  if (!c?.concentration || c.concentration.spell !== spell) return state;
  const conditions = [...(c.concentration.conditions ?? []), { targetId, condition }];
  return withCombatant(state, casterId, { concentration: { ...c.concentration, conditions } });
}

/** 0 HP'ye düşen veya Incapacitated olan yaratığın konsantrasyonu biter (SRD 5.2.1). */
function dropBrokenConcentration(state: BattleState): BattleState {
  let next = state;
  for (const c of Object.values(state.combatants)) {
    if (c.concentration && (c.hp <= 0 || isIncapacitated(c.conditions))) next = endConcentration(next, c.id);
  }
  return next;
}

/** Etkiyle bu duruma bağışık mı (Heroism: Frightened; Görev R2). */
// Görev D3 (89+): kaynak verilirse efendi istisnası (Vampire Familiar; `srdD3.ts`); istisnasız bağışıklıkta aynı sonuç.
export const immuneTo = (c: Combatant, condition: string, state?: BattleState, sourceId?: string) => effectImmune(state, c, condition, sourceId)
  // Kuyruk 18 H3: Nature's Ward (Circle of the Land 10): Poisoned bağışıklığı (anahtar naturesWard, kural sürümü 14).
  || (condition === 'Poisoned' && !!c.traits?.includes('natures-ward') && !!state && !!globalRule(state, 'naturesWard'))
  // GENEL96 B29 (sürüm 96+; SRD 5.2.1 s. 186 Petrified "Poison Immunity. You have Immunity to the Poisoned condition").
  || (condition === 'Poisoned' && !!state && genel96On(state) && c.conditions.includes('Petrified'));

/**
 * Süren etkilerin bitişi (Görev R2): kaynağın o büyüdeki konsantrasyonu bittiyse, süresi geçtiyse (`until` < tur),
 * taşıyan öldüyse ya da düşman 0 HP'ye indiyse.
 */
/** Görev S1: biten etkilerin verdiği durumlar düşer (başka süren etki aynı durumu vermiyorsa). */
function dropGranted(conditions0: string[], before: ActiveEffect[], after: ActiveEffect[], timers?: ConditionTimer[], round = 0): string[] {
  const conditions = restoreSuppressed(conditions0, before, after, timers, round);
  const lost = before.filter((e) => !after.includes(e)).flatMap((e) => e.grants ?? []);
  if (lost.length === 0) return conditions;
  const still = new Set(after.flatMap((e) => e.grants ?? []));
  return conditions.filter((x) => !lost.includes(x) || still.has(x));
}

/**
 * Kuyruk S1 (Calm Emotions, `suppressed`): biten bastırma etkisinin altındaki durumlar geri yazılır: süresiz olan her
 * zaman, süreli olan sayacı hâlâ duruyorsa (bastırma süresi sayaçtan düşer), bir etkiden gelen o etki sürüyorsa.
 */
function restoreSuppressed(conditions: string[], before: ActiveEffect[], after: ActiveEffect[], _timers?: ConditionTimer[], round = 0): string[] {
  const out = [...conditions];
  for (const s of suppressedBack(before, after, round)) if (!out.includes(s.condition)) out.push(s.condition);
  return out;
}

/** Kuyruk S1: biten bastırma etkilerinden geri gelecek durumlar (süreli olanın kalan sayacıyla). */
function suppressedBack(before: ActiveEffect[], after: ActiveEffect[], round: number): Array<{ condition: string; timer?: ConditionTimer }> {
  const ended = before.filter((e) => e.suppressed?.length && !after.some((x) => x.id === e.id));
  const out: Array<{ condition: string; timer?: ConditionTimer }> = [];
  for (const e of ended) for (const s of e.suppressed ?? []) {
    if (s.by && !after.some((x) => x.id === s.by)) continue;
    if (s.timer) {
      const left = s.timer.count - Math.max(0, round - (s.round ?? round));
      if (left <= 0) continue;
      out.push({ condition: s.condition, timer: { ...s.timer, count: left } });
    } else out.push({ condition: s.condition });
  }
  return out;
}

/** Kuyruk S1: withCombatant yaması (bastırılan süreli durum geri gelirse sayaç da). */
function suppressTimers(c: Combatant, before: ActiveEffect[], after: ActiveEffect[], round: number): { conditionTimers?: ConditionTimer[] } {
  const t = timersBack(c.conditionTimers, before, after, round);
  return t === c.conditionTimers ? {} : { conditionTimers: t };
}

/** Kuyruk S1: geri gelen süreli durumların sayaçları. */
function timersBack(timers: ConditionTimer[] | undefined, before: ActiveEffect[], after: ActiveEffect[], round: number): ConditionTimer[] | undefined {
  const back = suppressedBack(before, after, round).flatMap((x) => (x.timer ? [x.timer] : []));
  if (!back.length) return timers;
  return [...(timers ?? []).filter((t) => !back.some((b) => b.condition === t.condition)), ...back];
}

function pruneEffects(state: BattleState): BattleState {
  let next = state;
  const exile: string[] = [];
  for (const c of Object.values(state.combatants)) {
    if (!c.effects?.length) continue;
    const gone = c.life === 'dead' || (homeSide(c) === 'enemies' && c.hp <= 0 && !c.regenPending);
    // Görev YAKINDA-SIFIR (136): vampir ısırığı işareti ölümde kalır (ölen sonraki tur kalkar); yalnız 136+ savaşta bulunur.
    const kept = gone ? c.effects.filter((e) => !!e.vampir) : c.effects.filter((e) => {
      if (e.until !== undefined && e.until < state.round) { if (e.banishForever) exile.push(c.id); return false; }
      // Görev YAKINDA-SIFIR (136): iyileşen (0 HP'den kalkan) için vampir ısırığı işareti biter.
      if (e.vampir && c.hp > 0) return false;
      if (e.dropAtZero && c.hp <= 0) return false;
      if (e.whileEffect && !c.effects?.some((x) => x.id === e.whileEffect && !(x.until !== undefined && x.until < state.round))) return false;
      // Kuyruk A2: yakalamaya bağlı etki yakalama bitince biter.
      if (e.whileGrappledBy && c.grapple?.by !== e.whileGrappledBy) return false;
      // Kuyruk 19: Incapacitated olunca biten etki (Superior Defense).
      if (e.breakOnIncapacitated && c.conditions.some((x) => ['Incapacitated', 'Stunned', 'Paralyzed', 'Unconscious', 'Petrified'].includes(x))) return false;
      // Görev B93 (Turn Undead): kaynak Incapacitated, 0 HP ya da ölü.
      // Görev B94 (A2): tek yardımcı `sourceDown` (aynı koşul).
      if (e.endsIfSourceDown && sourceDown(state.combatants[e.sourceId])) return false;
      if (e.concentration && state.combatants[e.sourceId]?.concentration?.spell !== e.concentration) return false;
      return true;
    });
    if (kept.length !== c.effects.length) {
      next = withCombatant(next, c.id, { effects: kept, conditions: dropGranted(c.conditions, c.effects, kept, c.conditionTimers, state.round), ...suppressTimers(c, c.effects, kept, state.round) });
      if (!gone) next = lethargyAfter(next, c, c.effects.filter((e) => !kept.includes(e)));
    }
  }
  // Kuyruk 19: Banishment'tan dönen (sürgün olmayan) yaratık dolu altıgende kalmaz.
  for (const c of Object.values(state.combatants)) {
    if (!exile.includes(c.id) && (c.effects ?? []).some((e) => e.banished) && !(next.combatants[c.id]?.effects ?? []).some((e) => e.banished)) next = unstack(next, c.id);
  }
  // Kuyruk 19: Banishment tam sürdü: yerli olmayan yaratık geri dönmez (savaştan çıkar).
  for (const id of exile) next = withCombatant(next, id, { hp: 0, pos: null, life: 'dead', conditions: [], concentration: null, effects: [], tempHp: 0, exiled: true });
  return next;
}

const FIZIKSEL = new Set(['bludgeoning', 'piercing', 'slashing']);
/** Tek kullanımlık zar eklentisi kullanıldıysa etkisi biter (olaydaki `bonusDice`). */
function consumeSingles(state: BattleState, event: BattleEvent): BattleState {
  const dice = 'bonusDice' in event ? event.bonusDice
    : event.type === 'effect_tick' ? event.save?.extra : undefined;
  let next = state;
  // Kuyruk 43: Legendary Resistance kilidi boss'un kendi turu başlayınca kalkar.
  if (event.type === 'turn_ended' && next.combatants[event.nextActorId]?.lrLock) next = withCombatant(next, event.nextActorId, { lrLock: false });
  // Kuyruk 19: Staggering Blow (sonraki save) ve Sundering Blow (başka yaratığın sonraki saldırısı) tek kullanımlık.
  if ((event.type === 'save_resolved' || event.type === 'condition_save') && next.combatants[event.targetId]?.effects?.some((e) => e.saveDisAll)) {
    next = dropEffects(next, event.targetId, (e) => !!e.saveDisAll);
  }
  // Görev B95-B (97+, SRD 5.2.1 s. 30 Staggering Blow "the next saving throw it makes"): dezavantajlı atılan tur sonu tekrar
  // save'i (`effect_tick`) ve ustalık save'i (Topple) de harcar.
  const saver97 = sinif97On(state) && (event.type === 'effect_tick' || event.type === 'mastery_applied') && event.save ? event.targetId : undefined;
  if (saver97 && next.combatants[saver97]?.effects?.some((e) => e.saveDisAll)) next = dropEffects(next, saver97, (e) => !!e.saveDisAll);
  // Kuyruk K54c: ilk zar etkisi (Yıldız Falı, Ölümsüz Taht) atılınca biter.
  if (event.type === 'attack_resolved' && next.combatants[event.actorId]?.effects?.some((e) => e.firstRoll?.on.includes('attack'))) {
    next = dropEffects(next, event.actorId, (e) => !!e.firstRoll?.on.includes('attack'));
  }
  if ((event.type === 'save_resolved' || event.type === 'condition_save') && next.combatants[event.targetId]?.effects?.some((e) => e.firstRoll?.on.includes('save'))) {
    next = dropEffects(next, event.targetId, (e) => !!e.firstRoll?.on.includes('save'));
  }
  // Görev METIN-DUZELT (200+): yetenek kontrolü de ilk zardır (etkinin `on` listesinde `check` varsa).
  const kontrolEden = kontrolAtan(next, event);
  if (kontrolEden && next.combatants[kontrolEden]?.effects?.some(kontrolleBiter)) next = dropEffects(next, kontrolEden, kontrolleBiter);
  if (event.type === 'attack_resolved' && next.combatants[event.targetId]?.effects?.some((e) => e.consumeOnAttacked && e.sourceId !== event.actorId)) {
    next = dropEffects(next, event.targetId, (e) => !!e.consumeOnAttacked && e.sourceId !== event.actorId);
  }
  // Görev METIN-DUZELT PR F (209 verisi, Işık İşareti): hedefe yapılan ilk saldırıda biter.
  if (event.type === 'attack_resolved' && var209(next.combatants[event.targetId], 'tekSaldiri')) next = dropEffects(next, event.targetId, (e) => !!e.e209?.tekSaldiri);
  // Görev METIN-DUZELT PR G (212 verisi): Siperli Saplama ilk silah darbesinde biter; Son Hüküm'ün kılıcı kırılır.
  if (event.type === 'attack_resolved' && event.hit && FIZIKSEL.has(event.damageType) && next.combatants[event.targetId]?.effects?.some((e) => e.e212?.ilkDarbe)) next = dropEffects(next, event.targetId, (e) => !!e.e212?.ilkDarbe);
  for (const x of dice ?? []) {
    const kiran = x.kirilan ? next.combatants[x.holderId ?? ''] : undefined;
    if (kiran) next = withCombatant(next, kiran.id, { weaponOptions: kiran.weaponOptions.filter((o) => o.weaponId !== x.kirilan) });
    // Kuyruk P11: başarısız ilham zarı Bard'a döner.
    if (x.refund) {
      const h = next.combatants[x.refund.holderId];
      if (h) next = withCombatant(next, h.id, { resources: { ...h.resources, [x.refund.resource]: resourceLeft(h, x.refund.resource) + 1 } });
    }
    // Kuyruk 18 H3: Countercharm sahibinin tepkisini harcar.
    // Görev P6: ek paket girişleri (zar mührü, zorla sonuç) tepki + kaynak + tek kullanımlık etkiyi birlikte tüketir.
    const pk = !!x.effectId?.startsWith('pk-');
    if (x.reaction && x.holderId) {
      const h = next.combatants[x.holderId];
      // Kuyruk 19: Burst of Ingenuity tepki havuzunu da azaltır.
      if (h) next = withCombatant(next, h.id, { economy: { ...h.economy, reaction: true }, ...(x.pool ? { reactionUses: { ...h.reactionUses, [x.pool.id]: x.pool.remaining } } : {}) });
      // Görev METIN-DUZELT PR B (201+): tepkiyle ve kaynakla yeniden atılan zar (paket `zarYenile`) kaynağını da harcar; eskiden hiç düşmüyordu.
      if (!pk && !(x.resource && metinDuzelt2On(state))) continue;
    }
    // Görev F: ikinci şansın kaynağı (Indomitable, Stroke of Luck, Tactical Mind → Second Wind).
    if (x.resource && x.holderId) {
      const h = next.combatants[x.holderId];
      if (h) next = withCombatant(next, h.id, { resources: { ...h.resources, [x.resource]: Math.max(0, resourceLeft(h, x.resource) - 1) }, ...(x.resource === 'legendaryResistance' ? { lrLock: true } : {}) });
      if (!pk) continue;
    }
    if (pk && !x.single) continue;
    if (!x.single || !x.holderId) continue;
    const c = next.combatants[x.holderId];
    if (c?.effects) next = withCombatant(next, c.id, { effects: c.effects.filter((e) => e.id !== x.effectId) });
  }
  return next;
}

function withEffects(state: BattleState, id: string, effects: DamageEffect[]): BattleState {
  let next = state;
  for (const e of effects) {
    // Geçici HP hasarı karşıladı; hasar azaltma etkisi bu tur kullanıldı (Görev R2).
    if (e.kind === 'temp_absorbed') next = withCombatant(next, id, { tempHp: e.left });
    if (e.kind === 'reduced') {
      const h = next.combatants[id];
      if (h?.effects) next = withCombatant(next, id, { effects: h.effects.map((x) => (x.id === e.effectId && x.reduce ? { ...x, reduce: { ...x.reduce, spent: true } } : x)) });
    }
    // Görev KATALOG-GUC (218+): Kozmik Alev Çatlağı: işaret o turun sonuna dek.
    if (e.kind === 'kozmik_catlak') { const h = next.combatants[id]; const y = h ? catlakYamasi(h) : null; if (y) next = withCombatant(next, id, y); }
    // Görev GEM-IMZA-HAREKET (130+): kalkanın kalanı; kırılınca biter.
    if (e.kind === 'gem_kalkan') {
      const h = next.combatants[id];
      if (h?.effects) next = e.left > 0 ? withCombatant(next, id, { effects: h.effects.map((x) => (x.id === e.effectId ? { ...x, gemKalkan: e.left } : x)) })
        : dropEffects(next, id, (x) => x.id === e.effectId);
    }
    if (e.kind === 'concentration' && !e.success) next = endConcentration(next, id);
    // Görev B3: hasarla yeniden save başarılı (Hideous Laughter): etki ve verdiği durumlar biter.
    if (e.kind === 'effect_save' && e.success) next = dropEffects(next, id, (x) => x.id === e.effectId);
    // Kuyruk 41b: Death Ward kullanıldı, biter.
    if (e.kind === 'death_ward') {
      // Kuyruk 19: Gift of the Protectors: tetiklenince bütün adlar silinir, uzun dinlenmeye dek yok.
      const gift = next.combatants[id]?.effects?.find((x) => x.id === e.effectId)?.giftOf;
      if (gift) {
        for (const o of Object.values(next.combatants)) if (o.effects?.some((x) => x.giftOf === gift)) next = dropEffects(next, o.id, (x) => x.giftOf === gift);
        const w = next.combatants[gift];
        if (w) next = withCombatant(next, gift, { resources: { ...w.resources, 'protectors-gift': 0 } });
      } else next = dropEffects(next, id, (x) => x.id === e.effectId);
    }
    if (e.kind === 'trait_fx') {
      const h = next.combatants[id];
      if (h && e.headsFire) next = withCombatant(next, id, { headsFire: true });
      else if (h && Object.keys(e.effect).length) next = withCombatant(next, id, { effects: [...(h.effects ?? []).filter((x) => x.id !== `srd19:${id}:fx:${e.name}`),
        { ...e.effect, id: `srd19:${id}:fx:${e.name}`, name: e.name, sourceId: id, until: next.round + 1 } as ActiveEffect] });
    }
    // KARAR101 (101+, SRD Knocking Out): 1 HP (olayın `targetHpAfter`'ı) + Unconscious; savaş sonunda yenilmiş sayılır.
    if (e.kind === 'knocked_out') {
      const h = next.combatants[id];
      if (h) next = withCombatant(next, id, { knockedOut: true, conditions: h.conditions.includes('Unconscious') ? h.conditions : [...h.conditions, 'Unconscious'] });
    }
    // KARAR101 (101+): Stone's Endurance tepkisi ve kaynağı harcandı.
    if (e.kind === 'stone_endurance') {
      const h = next.combatants[id];
      if (h) next = withCombatant(next, id, { economy: { ...h.economy, reaction: true },
        ...(e.resource ? { resources: { ...h.resources, [e.resource]: Math.max(0, (h.resources[e.resource] ?? 0) - 1) } } : {}) });
    }
    if (e.kind === 'relentless_endurance') {
      const h = next.combatants[id];
      if (h) next = withCombatant(next, id, { resources: { ...h.resources, relentlessEndurance: 0 } });
    }
    if (e.kind === 'relentless_rage') {
      const h = next.combatants[id];
      if (h) next = withCombatant(next, id, { resources: { ...h.resources, relentlessRage: Math.max(0, (h.resources.relentlessRage ?? 10) - 1) } });
    }
    if (e.kind === 'regen_blocked') next = withCombatant(next, id, { regenBlocked: true });
    if (e.kind === 'regen_pending') next = withCombatant(next, id, { regenPending: true });
    const c = next.combatants[id];
    if (!c) continue;
    const unconscious = c.conditions.includes('Unconscious') ? c.conditions : [...c.conditions, 'Unconscious'];
    if (e.kind === 'dying') {
      next = withCombatant(next, id, { life: 'dying', deathSaves: { successes: 0, failures: 0 }, conditions: unconscious });
      // Görev SAKATLIK-S1 (111+): kalıcı sakatlık: liste, azami HP / yetenek düşüşü, süren etki `sakatlik:<id>` (kademe artışında yenilenir).
      const inj = e.injury;
      const hurt = inj ? next.combatants[id] : undefined;
      if (inj && hurt) {
        next = withCombatant(next, id, sakatlikPatch(hurt, inj));
        const fxId = `sakatlik:${inj.id}`;
        if (next.combatants[id]?.effects?.some((x) => x.id === fxId)) next = applyEvent(next, { type: 'effect_ended', targetId: id, effectId: fxId, name: fxId, reason: 'expired' });
        const effect = sakatlikEffect(inj.id, inj.kademe);
        if (effect) next = applyEvent(next, { type: 'effect_added', targetId: id, effect });
      }
    }
    if (e.kind === 'instant_death') next = withCombatant(next, id, { life: 'dead', conditions: unconscious });
    if (e.kind === 'death_save_failed') {
      next = withCombatant(next, id, {
        life: e.died ? 'dead' : 'dying',
        deathSaves: { successes: c.deathSaves.successes, failures: e.failures },
        conditions: unconscious,
      });
    }
  }
  return next;
}

/**
 * Kuyruk KQ3 NA1: ortak taşıma işareti. İki ya da daha çok taşıyıcılı nesnenin taşıyıcıları `groupCarry` alır (hız yarıya,
 * `speedHexes`); tek taşıyıcıda ya da bırakınca işaret kalkar. Yalnız taşıyıcı değişen olaylardan sonra.
 */
function syncGroupCarry(state: BattleState, event: BattleEvent): BattleState {
  if (event.type !== 'object_changed' || (event.carriedBy === undefined && event.carriers === undefined)) return state;
  const group = new Set<string>();
  for (const o of state.map?.objects ?? []) if (o.carriedBy && (o.carriers?.length ?? 0) > 0) { group.add(o.carriedBy); for (const id of o.carriers ?? []) group.add(id); }
  let changed = false;
  const combatants = { ...state.combatants };
  for (const c of Object.values(state.combatants)) {
    if (group.has(c.id) === !!c.groupCarry) continue;
    const { groupCarry: _g, ...rest } = c;
    combatants[c.id] = group.has(c.id) ? { ...rest, groupCarry: true } : rest;
    changed = true;
  }
  return changed ? { ...state, combatants } : state;
}

/** Görev KALE-GECE-KAPISI: kapı durumu; ilk olaydan önce olayın kademesiyle başlar (kural okunmaz; reducer saf kalır). */
function kapiBase(map: NonNullable<BattleState['map']>, stage: KapiKademe): KapiDurum {
  return map.kapiGecidi ?? { stage, bridge: stage === 1 ? 'up' : 'down', lockFails: 0 };
}

/**
 * Görev YZ-DUVAR-ZAMAN (hız; sonuç aynı): tek komut içinde aynı durum nesnesine aynı olay nesnesi ikinci kez uygulanırsa önceki
 * sonuç döner (reducer saf; çok hedefli büyüler ara durumu her adımda baştan kurar). Bellek komutla birlikte biter (`execute`).
 */
let bellek: WeakMap<BattleState, Map<BattleEvent, BattleState>> | null = null;
export function olayBellegiAc(): void { bellek = new WeakMap(); }
export function olayBellegiKapat(): void { bellek = null; }

export function applyEvent(state: BattleState, event: BattleEvent): BattleState {
  if (!bellek) return applyEventAsil(state, event);
  let m = bellek.get(state);
  const once = m?.get(event);
  if (once) return once;
  const next = applyEventAsil(state, event);
  if (!m) { m = new Map(); bellek?.set(state, m); }
  m.set(event, next);
  return next;
}

function applyEventAsil(state: BattleState, event: BattleEvent): BattleState {
  return kilitDenedi(syncKarar101(state, syncGroupCarry(syncUnconsciousProne(state, applyEventCore(duvarIzi(state, event), event)), event), event), event);
}

/**
 * GENEL96 A2 (kural sürümü 96; SRD 5.2.1 s. 191 Unconscious "Inert. You have the Incapacitated and Prone conditions …
 * When this condition ends, you remain Prone"): yeni Unconscious olan (ölmemiş) yaratık Prone da olur; Unconscious bitince
 * Prone kalır. Prone'a bağışık olan hariç. "Elindekini düşür" kolu ertelendi (yapay zekâ yerden silah almıyor; DECISIONS GENEL96).
 * 95 ve altı aynen.
 */
function syncUnconsciousProne(prev: BattleState, next: BattleState): BattleState {
  if (prev.combatants === next.combatants || !genel96On(next)) return next;
  let out = next;
  for (const [id, c] of Object.entries(next.combatants)) {
    if (c.life === 'dead' || c.conditions.includes('Prone') || !c.conditions.includes('Unconscious')) continue;
    const before = prev.combatants[id];
    if (before && before.conditions === c.conditions) continue;
    if (before?.conditions.includes('Unconscious')) continue;
    if (immuneTo(c, 'Prone', next)) continue;
    out = withCombatant(out, id, { conditions: [...c.conditions, 'Prone'] });
  }
  return out;
}

/**
 * Görev YZ-DUVAR-ZAMAN (hız; sonuç aynı): yalnız yuva sayısını ya da turda bir işaretini (aura sayaçları hariç) yazan olaylar. Eşitlemeler bu alanları okumaz:
 * girdi zaten eşitlenmiş bir durumsa (önceki olayın çıktısı) aynı sonucu verirler, yinelenmezler.
 */
const yalin = (e: BattleEvent): boolean => e.type === 'slot_spent' || (e.type === 'trait_turn' && !e.trait.startsWith('aura'));
const esitlenmis = new WeakSet<BattleState>();

/**
 * Ham olay + eşitlemeler, yazıldığı sırayla. Görev DERLEME-HIZI: yeni eşitleme ayrı satır olarak eklenir, `f(g(h(…)))` diye iç içe
 * yazılmaz: Rollup'ın ağaç ayıklaması iç içe çağrıda her düzeyde işi ikiye katlar (20 düzey derlemeyi 400 sn uzatıyordu).
 */
function applyEventCore(state0: BattleState, event0: BattleEvent): BattleState {
  // Görev METIN-DUZELT PR F (209 eşya verisi): işlemeyen etki (Burning, en yüksek can düşüşü, aşındırma) duruma girmez.
  const event = olay209(state0, event0);
  if (!event) return state0;
  const state = esnekBirak(state0, event);
  const esitle = !(yalin(event) && esitlenmis.has(state));
  let s = nefsTut(state, applyRaw(state, event));
  if (esitle) {
    s = markDeaths(state, s);
    s = dropOnDamage(state, s, event);
    s = holdPools(state, s, event);
    s = breakOnAct(s, event);
    s = consumeSingles(s, event);
    s = dropBrokenConcentration(s);
    s = dropBrokenRage(s);
    s = pruneTimers(s);
    s = pruneEffects(s);
    s = syncBoyut(s);
    s = pruneZones(s);
    s = trackPools(state, s, event);
    s = syncAllegiance(s);
    s = syncAuras(s);
    s = syncBurc(s);
    s = syncDominatedReactions(s);
    s = syncRiders(s, state);
    s = syncAuthority(s);
    s = syncSwallowed(s, state);
    s = syncLav(s);
    s = gecici218(gecici209(state, s));
  }
  const next = esnekEsitle(state, s);
  esitlenmis.add(next);
  return next;
}

/** Görev EMMARE-KAMILE (233+): iki varlığın canı 1'in altına inmez, çıplak ruhunki değişmez (ölüm işaretinden önce). */
function nefsTut(prev: BattleState, s: BattleState): BattleState {
  if (prev.combatants === s.combatants || !nefsOn(s)) return s;
  let out = s;
  for (const [id, c] of Object.entries(s.combatants)) {
    const t = c === prev.combatants[id] ? c : nefsCanTut(prev.combatants[id], c);
    if (t !== c) out = { ...out, combatants: { ...out.combatants, [id]: t } };
  }
  return out;
}

/** Görev BOYUT-ALT-SINIF (193+): boyutu yazan olay (boyut etkisi, biçim) kalıcı büyümüş yaratığın kendi boyuna uygulanır. */
function esnekBirak(state: BattleState, e: BattleEvent): BattleState {
  const id = e.type === 'shape_changed' ? e.actorId : e.type === 'effect_added' && e.effect.k109 ? e.targetId : undefined;
  const c = id === undefined ? undefined : state.combatants[id];
  return c?.esnek === undefined ? state : { ...state, combatants: { ...state.combatants, [c.id]: esnekKapat(c) } };
}

/** Görev BOYUT-GERCEK (189+): boyut etkisi eklenen, biten ya da biçimi değişen yaratığın boyutu ve yeri (`boyut.ts`); yer değişince suda işareti. */
function syncBoyut(state: BattleState): BattleState {
  const next = boyutEsitle(state);
  if (next === state) return state;
  return Object.keys(next.combatants).reduce((s, id) => (next.combatants[id]?.pos === state.combatants[id]?.pos ? s : syncWater(s, id)), next);
}

/**
 * Görev B2: biten büyü alanları kalkar: süre doldu, büyücünün konsantrasyonu bitti (ya da büyücü öldü/kayboldu), alanın
 * bağlı olduğu yaratık (Flaming Sphere, ruh sürüsü) kayboldu.
 */
function pruneZones(state: BattleState): BattleState {
  const zones = state.map?.zones;
  if (!zones?.length) return state;
  const permanent: string[] = [];
  const kept = zones.filter((z) => {
    // Kuyruk 19: Wall of Stone: konsantrasyon tam süre sürdüyse duvar kalıcı (süre ve konsantrasyon bağı düşer).
    if (z.until !== undefined && z.until < state.round && z.concentration && state.combatants[z.casterId]?.concentration?.spell === z.concentration
      && buyuKimlikle(z.spellId)?.mechanics.zone?.permanent && globalRule(state, 'spellsK19')) { permanent.push(z.id); return true; }
    if (z.until !== undefined && z.until < state.round) return false;
    const caster = state.combatants[z.casterId];
    if (z.concentration && caster?.concentration?.spell !== z.concentration) return false;
    // Görev B94 (A2, sürüm 94+): büyücüsü Incapacitated olunca ya da ölünce biten alan (Nature's Sanctuary).
    if (z.endsIfCasterDown && sourceDown(caster)) return false;
    if (z.anchorId) {
      const a = state.combatants[z.anchorId];
      if (!a || a.summon?.gone || a.hp <= 0) return false;
      // Görev BOYUT-ALT-SINIF (193+): Wild Shape biçiminin aurası (Fire Elemental Fire Aura) biçimle biter.
      if (z.bicim && a.shape?.form !== z.bicim) return false;
      // Görev AURA-YERLESIM-162 (162+): savaş başında henüz konmamış sahibin aurası budanmaz.
      if (!a.pos && !yerlesmeyiBekler(state, a)) return false;
    }
    return true;
  });
  const fixed = permanent.length ? kept.map((z) => (permanent.includes(z.id) ? { ...z, until: undefined, concentration: undefined } : z)) : kept;
  return kept.length === zones.length && !permanent.length ? state : { ...state, map: { ...(state.map as NonNullable<BattleState['map']>), zones: fixed } };
}

/** Görev B3: savaşçının bazı etkilerini kaldırır (verdiği durumlar da düşer). */
function dropEffects(state: BattleState, id: string, drop: (e: ActiveEffect) => boolean): BattleState {
  const c = state.combatants[id];
  if (!c?.effects?.some(drop)) return state;
  const kept = c.effects.filter((e) => !drop(e));
  return withCombatant(state, id, { effects: kept, conditions: dropGranted(c.conditions, c.effects, kept, c.conditionTimers, state.round), ...suppressTimers(c, c.effects, kept, state.round) });
}

/**
 * Görev K2c: olayın hasarını veren yaratık (saldıran, save'i isteyen büyücü, süregelen etkinin ya da büyü alanının
 * sahibi); harita, ortam ve kaynağı belirsiz hasarda undefined.
 */
/** Görev BOSS-ESYA-KANCA: olayın hasar türleri (saldırının ana ve ek hasarları; save ve harita hasarı). */
function damageTypesOf(event: BattleEvent): string[] {
  if (event.type === 'attack_resolved') return [event.damageType, ...(event.extra ?? []).map((x) => x.type)].filter((x): x is string => !!x);
  if (event.type === 'save_resolved') return event.damageType ? [event.damageType] : [];
  if (event.type === 'map_effect') return event.damage?.type ? [event.damage.type] : [];
  return [];
}
function damageSourceId(before: BattleState, event: BattleEvent): string | undefined {
  switch (event.type) {
    case 'attack_resolved': case 'save_resolved': case 'extra_damage': return event.actorId;
    case 'effect_tick': return before.combatants[event.targetId]?.effects?.find((e) => e.id === event.effectId)?.sourceId;
    case 'zone_triggered': return before.map?.zones?.find((z) => z.id === event.zoneId)?.casterId;
    default: return undefined;
  }
}

/** Görev MAHSER-YOL-A PR2b: `elmasKabuk.ts` `kabukIzi` (kabuksuz hedefte aynı durum döner). */
function kabukYaz(before: BattleState, next: BattleState, event: Extract<BattleEvent, { type: 'attack_resolved' | 'save_resolved' }>): BattleState {
  const kabukVurus = kabukIzi(before, event);
  const a = kabukVurus && next.combatants[event.actorId];
  return a ? withCombatant(next, a.id, { economy: { ...a.economy, kabukVurus } }) : next;
}

/**
 * Görev B3: hasar alan (HP'si düşen) savaşçıda hasarla biten etkiler kalkar (Hypnotic Pattern…). Görev K2c:
 * `casterSide` etkiler (Charm Person, Animal Friendship) yalnızca hasarı koyanın tarafından biri verdiyse.
 */
function dropOnDamage(before: BattleState, after: BattleState, event: BattleEvent): BattleState {
  let next = after;
  const source = damageSourceId(before, event);
  const sourceSide = source ? before.combatants[source]?.side : undefined;
  // Görev BOSS-ESYA-KANCA (113): türe bağlı uyanma (`breakOnDamageTypes`; olayın hasar türleri, ek hasarlar dahil).
  const types = damageTypesOf(event);
  const breaks = (e: ActiveEffect) => e.breakOnDamage === true
    || (e.breakOnDamage === 'casterSide' && sourceSide !== undefined && sourceSide === before.combatants[e.sourceId]?.side)
    || (!!e.breakOnDamageTypes && e.breakOnDamageTypes.some((t) => types.includes(t)));
  for (const c of Object.values(after.combatants)) {
    const was = before.combatants[c.id];
    if (!was || c.hp >= was.hp) continue;
    if (c.effects?.some(breaks)) next = dropEffects(next, c.id, breaks);
    // Kuyruk A6 (sürüm 35): kayıtsızlık (Calm Emotions) kendisi ya da yanındaki (30 ft, görüş: harita yaklaşığı) dostu
    // hasar alınca biter.
    for (const o of Object.values(next.combatants)) {
      if (!o.effects?.some((e) => e.indifferentTo)) continue;
      const near = o.id === c.id || (o.side === c.side && !!o.pos && !!c.pos && withinFt(uzak166(next, o, c), 30, next));
      if (near) next = dropEffects(next, o.id, (e) => !!e.indifferentTo);
    }
    // Görev WIZARD (Sleep): hasar alan uyanır (hasarla biten süreli durumlar).
    const cur = next.combatants[c.id] as Combatant;
    const woke = (cur.conditionTimers ?? []).filter((t) => t.wakeOnDamage);
    if (woke.length && cur.hp > 0) {
      next = withCombatant(next, c.id, {
        conditionTimers: (cur.conditionTimers ?? []).filter((t) => !t.wakeOnDamage),
        conditions: cur.conditions.filter((x) => !woke.some((t) => t.condition === x)),
      });
    }
  }
  // Kuyruk A6 (sürüm 35): hasar veren (Invisibility "deals damage") etkisi biter.
  const dealer = source ? next.combatants[source] : undefined;
  if (dealer?.effects?.some((e) => e.breakOnDamageDealt) && Object.values(after.combatants).some((c) => c.hp < (before.combatants[c.id]?.hp ?? c.hp))) {
    next = dropEffects(next, dealer.id, (e) => !!e.breakOnDamageDealt);
  }
  return next;
}

/** Görev B1: ölen savaşçının öldüğü tur (Revivify'ın "son bir dakika" denetimi; 10 tur = 1 dakika). */
function markDeaths(before: BattleState, after: BattleState): BattleState {
  let next = after;
  for (const c of Object.values(after.combatants)) {
    if (c.life === 'dead' && before.combatants[c.id]?.life !== 'dead') next = withCombatant(next, c.id, { diedRound: after.round });
    else if (c.life !== 'dead' && c.diedRound !== undefined) next = withCombatant(next, c.id, { diedRound: undefined, ...(c.bedensiz ? { bedensiz: undefined } : {}) });
  }
  return next;
}

/**
 * Görev B1: Haste bitince uyuşukluk (SRD: sonraki turunun sonuna dek Incapacitated ve hız 0): bir turluk etki
 * (Incapacitated verir, hız 0). Ölen ya da düşmüş yaratığa uygulanmaz.
 */
function lethargyAfter(state: BattleState, c: Combatant, lost: ActiveEffect[]): BattleState {
  // Görev TE99 (99+, SRD 5.2.1 s. 236 Potion of Speed "without suffering the wave of lethargy"): eşyanın Haste etkisi uyuşukluk vermez.
  const h = lost.find((e) => e.lethargy && !(te99On(state) && e.id.startsWith('item:')));
  if (!h || c.hp <= 0 || c.life === 'dead') return state;
  const cur = state.combatants[c.id] as Combatant;
  const effect: ActiveEffect = { id: `${h.id}/lethargy`, name: `${h.name}: uyuşukluk`, sourceId: h.sourceId, until: state.round + 1, speedZero: true, grants: ['Incapacitated'] };
  const grants = cur.conditions.includes('Incapacitated') ? [] : ['Incapacitated'];
  return withCombatant(state, c.id, { effects: [...(cur.effects ?? []), effect], conditions: [...cur.conditions, ...grants] });
}

/** Görev S1: saldıran ya da büyü yapanın "eylemle biter" etkileri (Invisibility) kalkar. */
/** Kuyruk 19 (Epic Boon): Peerless Aim ve Blink Steps kendi turunun başında dolar. */
function boonRefill(c: Combatant): Record<string, number> | null {
  const out: Record<string, number> = {};
  for (const [t, r] of Object.entries(BOON_TURN_REFILL)) if (c.traits?.includes(t) && resourceLeft(c, r) < 1) out[r] = 1;
  return Object.keys(out).length ? out : null;
}

function breakOnAct(state: BattleState, event: BattleEvent): BattleState {
  // Kuyruk 19 (Merge with Shadows): eylem, bonus eylem ya da tepki.
  const anyId = event.type === 'action_used' && event.kind !== 'attack' ? event.actorId : event.type === 'reaction_used' ? event.actorId : null;
  if (anyId && state.combatants[anyId]?.effects?.some((e) => e.breakOnAnyAct)) {
    const c0 = state.combatants[anyId] as Combatant;
    const kept0 = (c0.effects ?? []).filter((e) => !e.breakOnAnyAct);
    state = withCombatant(state, c0.id, { effects: kept0, conditions: dropGranted(c0.conditions, c0.effects ?? [], kept0, c0.conditionTimers, state.round), ...suppressTimers(c0, c0.effects ?? [], kept0, state.round) });
  }
  const id = event.type === 'attack_resolved' || event.type === 'spell_cast' ? event.actorId : null;
  const c = id ? state.combatants[id] : undefined;
  // Görev B1: tek saldırılık dezavantaj (Ray of Enfeeblement başarılı save) ilk saldırıdan sonra biter.
  const single = (e: ActiveEffect) => event.type === 'attack_resolved' && !!e.attackDis?.single;
  if (!c?.effects?.some((e) => e.breakOnAct || single(e))) return state;
  const kept = c.effects.filter((e) => !e.breakOnAct && !single(e));
  return withCombatant(state, c.id, { effects: kept, conditions: dropGranted(c.conditions, c.effects, kept, c.conditionTimers, state.round), ...suppressTimers(c, c.effects, kept, state.round) });
}

/** Rage'i bitirir: Rage'in eklediği dirençler kalkar. */
function endRage(state: BattleState, id: string): BattleState {
  const c = state.combatants[id];
  if (!c?.rage) return state;
  const added = new Set(c.rage.added);
  return withCombatant(state, id, { rage: null, resistances: c.resistances.filter((r) => !added.has(r)) });
}

/** Incapacitated olan ya da 0 HP'ye düşen yaratığın Rage'i biter (SRD 5.2.1). */
function dropBrokenRage(state: BattleState): BattleState {
  let next = state;
  for (const c of Object.values(state.combatants)) {
    // Görev B95-B (97+): Persistent Rage (SRD 5.2.1 s. 30) yalnız Unconscious ile biter ("not just the Incapacitated condition").
    const persistent = sinif97On(state) && !!c.traits?.includes('persistent-rage');
    if (c.rage && (c.hp <= 0 || (persistent ? c.conditions.includes('Unconscious') : isIncapacitated(c.conditions)))) next = endRage(next, c.id);
  }
  return next;
}

/** Saldıran Rage'deyse ve hedef düşmansa Rage bu tur uzamış sayılır (saldırı zarı ya da save yaptırma). */
function refreshRage(state: BattleState, actorId: string, targetId: string): BattleState {
  const a = state.combatants[actorId];
  const t = state.combatants[targetId];
  if (!a?.rage || a.rage.refreshed || !t || t.side === a.side) return state;
  // Görev B95-B (97+): SRD 5.2.1 s. 29 "If your Rage is still active on your next turn": yalnız Barbarian'ın kendi turunda
  // (başkasının turundaki fırsat saldırısı, Retaliation uzatmaz).
  if (sinif97On(state) && state.order[state.turnIndex] !== actorId) return state;
  return withCombatant(state, actorId, { rage: { ...a.rage, refreshed: true } });
}

/** Durumu kalkan (konsantrasyon bitti, iyileşti, Burning söndü…) süreli durumun sayacı da düşer. */
function pruneTimers(state: BattleState): BattleState {
  let next = state;
  for (const c of Object.values(state.combatants)) {
    const timers = c.conditionTimers;
    if (!timers?.length) continue;
    const kept = timers.filter((t) => c.conditions.includes(t.condition));
    if (kept.length !== timers.length) next = withCombatant(next, c.id, { conditionTimers: kept });
  }
  return next;
}

function applyRaw(state: BattleState, event: BattleEvent): BattleState {
  switch (event.type) {
    case 'battle_started':
      return withCivilianLooks(event.state);
    case 'attack_resolved': {
      // Kuyruk 19 (SRD Ammunition): cephane azalır.
      if (event.ammo) {
        const sh = state.combatants[event.actorId];
        if (sh?.ammo) state = withCombatant(state, sh.id, { ammo: { ...sh.ammo, [event.ammo]: Math.max(0, (sh.ammo[event.ammo] ?? 0) - 1) } });
      }
      let next = event.sneakTurn ? withCombatant(state, event.actorId, { sneakTurn: event.sneakTurn }) : state;
      if (event.frenzyTurn) next = withCombatant(next, event.actorId, { frenzyTurn: event.frenzyTurn });
      // Görev F: turda bir kez özellikler, Steady Aim harcandı, Horde Breaker için son hedef.
      const att = next.combatants[event.actorId];
      if (att && (event.traitTurns || event.steadyAim || !event.opportunity)) {
        next = withCombatant(next, att.id, {
          ...(event.traitTurns ? { traitTurns: { ...att.traitTurns, ...event.traitTurns } } : {}),
          ...(event.steadyAim ? { steadyAim: undefined } : {}),
          ...(!event.opportunity && state.order[state.turnIndex] === att.id ? { economy: { ...att.economy, lastTargetId: event.targetId,
            // Görev B94 (94+): Horde Breaker'ın "bu tur saldırmadığın" ve "aynı silah" şartları.
            ...(b94On(state) ? { attackedIds: [...new Set([...(att.economy.attackedIds ?? []), event.targetId])], lastWeapon: weaponBase(event.label) } : {}) } } : {}),
        });
      }
      // Görev ALPHAZAR-HAREKET-SETI (127+): işaretli canavar kendi turunda yakın dövüş saldırısı yaptı: turu dalmadan bitemez.
      const diver = next.combatants[event.actorId];
      if (diver && !event.opportunity && next.order[next.turnIndex] === diver.id && dalisSpec(next, diver)?.zorunluDalis
        && diver.attacks.some((a) => a.name === event.label && !a.ranged) && !diver.economy.dalisZorunlu) {
        next = withCombatant(next, diver.id, { economy: { ...diver.economy, dalisZorunlu: true } });
      }
      next = refreshRage(next, event.actorId, event.targetId);
      // Görev MAHSER-YOL-A PR2b: Elmas Kabuklu hedefe isabetin izi (Smite aynı hasar örneği).
      next = kabukYaz(state, next, event);
      // Yakın dövüş silah isabeti: bu tur smite büyüleri bu hedefe yapılabilir.
      const hitter = next.combatants[event.actorId];
      if ((event.melee || event.meleeWeapon) && event.hit && hitter) {
        next = withCombatant(next, hitter.id, { economy: { ...hitter.economy, meleeHit: { targetId: event.targetId, critical: event.critical, ...(event.martialArts ? { martialArts: true } : {}), ...(event.pact ? { pact: true } : {}), ...(event.unarmed ? { unarmed: true } : {}), ...(event.monkWeapon ? { monkWeapon: true } : {}) } } });
      }
      // Deflect Attacks: tepki harcandı.
      const deflector = next.combatants[event.targetId];
      if (event.deflected && deflector) next = withCombatant(next, deflector.id, { economy: { ...deflector.economy, reaction: true } });
      // Yardım (Help): saldıranın tarafına ait işaret ilk saldırıda kullanılır ve kalkar.
      const side = state.combatants[event.actorId]?.side;
      const target = next.combatants[event.targetId];
      const mark = side ? `Help:${side}` : '';
      // GENEL96 A13 (sürüm 96+): yardım edenin kendi saldırısı işareti harcamaz (yararlanmaz da).
      const helper = state.combatants[event.actorId];
      if (target && side && target.conditions.includes(mark) && !(helper && helpOnlySelf(state, helper, target))) {
        next = withCombatant(next, target.id, { conditions: target.conditions.filter((x) => x !== mark) });
      }
      return withEffects(withCombatant(next, event.targetId, { hp: event.targetHpAfter }), event.targetId, event.effects);
    }
    case 'height_changed':
      return event.moved ? withCombatant(state, event.actorId, { height: event.to }) : state;
    case 'turn_ended': {
      let next: BattleState = { ...state, turnIndex: state.order.indexOf(event.nextActorId), round: event.round };
      // Kuyruk 19 (11–20): Thief's Reflexes: yansıma turunda sıra kaldığı yerden sürer.
      if (event.reflex !== undefined) next = { ...next, reflexResume: event.reflex, reflexDone: [...(state.reflexDone ?? []), event.nextActorId] };
      else if (state.reflexResume !== undefined) { const { reflexResume: _r, ...rest } = next; next = rest as BattleState; }
      // Rage: biten turun uzatması harcandı; sonraki turunda yeniden uzatılmalı.
      const ender = next.combatants[event.actorId];
      // Görev OMEGA-YZ-150 (150+): yapay zekânın kazı sayacı: turunu yer altında bitiren +1, yüzeyde bitiren sıfırlanır (alan kalkar).
      if (ender && omegaYzOn(next) && (ender.burrowed || ender.yerAltiTur !== undefined)) {
        const { yerAltiTur: _y, ...rest } = ender;
        next = { ...next, combatants: { ...next.combatants, [ender.id]: ender.burrowed ? { ...rest, yerAltiTur: (ender.yerAltiTur ?? 0) + 1 } : rest } };
      }
      // BATIK-KILIT-161 (161+): aynı sayaç batık yüzücüde: turunu batık bitiren +1, yüzeyde bitiren sıfırlanır (alan kalkar).
      if (ender && s161On(next)) {
        const batik = submerged(next, ender);
        if (batik || ender.batikTur !== undefined) {
          const { batikTur: _b, ...rest } = next.combatants[ender.id] as Combatant;
          next = { ...next, combatants: { ...next.combatants, [ender.id]: batik ? { ...rest, batikTur: (ender.batikTur ?? 0) + 1 } : rest } };
        }
      }
      // KATALOG-GUC (218+): Kozmik Alev Çatlağı o turla biter.
      for (const c of Object.values(next.combatants)) if (catlakta(c)) next = dropEffects(next, c.id, (e) => !!e.e218?.catlak);
      // YZ-BAGISIKLIK (170+): tur içi yer izi biten turla silinir (alan kalkar).
      if (yzBagisikOn(next)) for (const c of Object.values(next.combatants)) {
        if (!c.turIzi) continue;
        const { turIzi: _i, ...rest } = c;
        next = { ...next, combatants: { ...next.combatants, [c.id]: rest } };
      }
      // YZ-DONUK-HAVA (173+): kilit sayacı (hasar vermeden ve yaklaşmadan biten tur).
      next = kilitSay(next, event.actorId, event.nextActorId);
      // YZ-GIZLI (191+): gizlenene bakılan yerler ve düşen "son görülen yer"; tur yolları silinir.
      next = izTur(next, event.actorId, event.nextActorId);
      // YZ-KARANLIK (194+): biten yaratığın karanlıkta gördüğü ya da boş bulduğu yer.
      next = karanlikTur(next, event.actorId, state.combatants[event.actorId]);
      if (ender?.rage?.refreshed) next = withCombatant(next, ender.id, { rage: { ...ender.rage, refreshed: false } });
      // Kuyruk 19 (11–20): "geçerli turun sonuna dek" süren etkiler (Superior Hunter's Defense) biten turla biter.
      for (const c of Object.values(next.combatants)) {
        if (c.effects?.some((e) => e.turnEndOf === event.actorId)) next = withCombatant(next, c.id, { effects: c.effects.filter((e) => e.turnEndOf !== event.actorId) });
      }
      // Kuyruk 19 (Time Stop): ek tur harcandı; bitince kalkar.
      if (next.timeStop && event.actorId === next.timeStop.actorId && event.nextActorId === next.timeStop.actorId) {
        next = { ...next, timeStop: { ...next.timeStop, left: next.timeStop.left - 1 }, timeStopTurn: (next.timeStopTurn ?? 0) + 1 };
      } else if (next.timeStop || next.timeStopTurn) {
        const { timeStop: _t, timeStopTurn: _n, ...rest } = next;
        next = (next.timeStop && event.nextActorId === next.timeStop.actorId ? { ...rest, timeStop: next.timeStop } : rest) as BattleState;
      }
      // Kuyruk 19 (Marilith Reactive): her turda bir tepki.
      for (const c of Object.values(next.combatants)) {
        if ((c.traits?.includes('reactive') || c.effects?.some((e) => e.pkReactive)) && c.economy.reaction) next = withCombatant(next, c.id, { economy: { ...c.economy, reaction: false } });
      }
      // Turda bir hasar azaltma (Resistance; Görev R2): her tur geçişinde yeniden kullanılabilir.
      for (const c of Object.values(next.combatants)) {
        if (c.effects?.some((e) => e.reduce?.spent)) next = withCombatant(next, c.id, { effects: c.effects.map((e) => (e.reduce?.spent ? { ...e, reduce: { ...e.reduce, spent: false } } : e)) });
      }
      // Ustalık işaretleri: biten turun sonu ve başlayan turun başı sayılır.
      for (const c of Object.values(next.combatants)) {
        if (!c.marks?.length) continue;
        // Koyanı ölen işaret de kalkar (turu bir daha gelmez).
        const marks = tickMarks(c.marks, event.actorId, event.nextActorId)?.filter((m) => next.combatants[m.by]?.life !== 'dead');
        if (marks?.length !== c.marks.length || marks.some((m, i) => m !== c.marks?.[i])) next = withCombatant(next, c.id, { marks: marks ?? [] });
      }
      const nx = next.combatants[event.nextActorId];
      // Kuyruk 18 H3: Heroic Warrior (Champion 10): tur başında Heroic Inspiration yoksa gelir (anahtar heroicWarrior).
      const heroic = nx?.traits?.includes('heroic-warrior') && globalRule(next, 'heroicWarrior') && resourceLeft(nx, 'heroicInspiration') < 1;
      // Görev MORA-CUBBE-VE-DENGE (117+): açılış hamlesinin bonus eylemi bu turda harcanmış sayılır (işaret silinir).
      const openBonus = nx?.zihin?.acilisBonus !== undefined;
      const openZihin = openBonus ? (({ acilisBonus: _a, ...r }) => (Object.keys(r).length ? r : undefined))(nx!.zihin!) : undefined;
      const started = nx
        ? withCombatant(next, event.nextActorId, {
          movementUsed: 0, run: null,
          economy: { ...FRESH_ECONOMY, slotTurn: nx.economy.slotTurn, ...(openBonus && nx.zihin!.acilisBonus === event.round ? { bonus: true } : {}) },
          ...(openBonus ? { zihin: openZihin } : {}),
          ...(heroic || boonRefill(nx) ? { resources: { ...nx.resources, ...(heroic ? { heroicInspiration: 1 } : {}), ...boonRefill(nx) } } : {}),
          // Görev BUMERANG PR 1 (147+): dönmüş bumerangların kaydı sahibin tur başında silinir (yalnız kaydı olanda).
          ...(nx.bumerangUcusta ? { bumerangUcusta: bumerangPrune(nx.bumerangUcusta, event.round) } : {}),
        })
        : next;
      // Kuyruk MB2 (74+): binicinin turu bineğin de turu: kontrollü bineğin hareketi ve ekonomisi tazelenir.
      return binekMb2On(started) ? refreshControlledMounts(started, event.nextActorId, event.round) : started;
    }
    case 'placed':
      return syncWater(withCombatant(state, event.actorId, { pos: event.at }), event.actorId);
    case 'dice_rolled':
    case 'distracted':
      return state;
    case 'moral_changed': return withCombatant(state, event.targetId, { moral: event.moral });
    case 'item_used': {
      const c = state.combatants[event.actorId];
      if (!c) return state;
      return withCombatant(state, c.id, { consumables: { ...(c.consumables ?? {}), [event.itemId]: event.left } });
    }
    case 'civilian_art': {
      const c = state.combatants[event.actorId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.actorId}`);
      return { ...state, combatants: { ...state.combatants, [c.id]: withCivilianLook(c, event.gorselId) } };
    }
    case 'combat_started': {
      let st: BattleState = { ...state, status: 'active' };
      for (const c of Object.values(st.combatants)) if (c.swimFt) st = syncWater(st, c.id);
      // Görev B95-B (97+): Heroic Warrior (Champion, bizim sürüm: "tur başında") inisiyatifte ilk sıradakine 1. turunda da gelir
      // (tur başı yenilemesi yalnız `turn_ended`'deydi).
      const first = sinif97On(st) ? st.combatants[st.order[st.turnIndex] ?? ''] : undefined;
      if (first?.traits?.includes('heroic-warrior') && globalRule(st, 'heroicWarrior') && resourceLeft(first, 'heroicInspiration') < 1) {
        st = withCombatant(st, first.id, { resources: { ...first.resources, heroicInspiration: 1 } });
      }
      return st;
    }
    case 'moved': {
      const c = state.combatants[event.actorId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.actorId}`);
      const last = event.path[event.path.length - 1];
      const run = c.pos ? runAfter(c.pos, event.path, c.run) : null;
      let moved = withCombatant(state, event.actorId, event.free
        ? { pos: last ?? c.pos, run, economy: { ...c.economy, shiftLeft: Math.max(0, (c.economy.shiftLeft ?? 0) - event.cost) } }
        // Hazırla (Ready, sürüm 90): tepkiyle hareket turun hareketinden düşmez.
        : event.reaction ? { pos: last ?? c.pos, run } : { pos: last ?? c.pos, movementUsed: c.movementUsed + event.cost, run });
      if (!event.reaction) moved = yolYaz(izYaz(moved, c), c, event.path);
      moved = syncWater(moved, event.actorId);
      // Kuyruk 19: Resilient Sphere: taşınan küre taşıyanın bir arkasındaki altıgende kalır.
      const behind = event.path.length > 1 ? event.path[event.path.length - 2] : c.pos;
      for (const o of Object.values(state.combatants)) {
        if (behind && o.hp > 0 && (o.effects ?? []).some((e) => e.sealed && e.carriedBy === c.id)) moved = withCombatant(moved, o.id, { pos: behind });
      }
      return moved;
    }
    case 'jumped': {
      const c = state.combatants[event.actorId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.actorId}`);
      return yolYaz(izYaz(withCombatant(state, event.actorId, {
        pos: event.to, movementUsed: c.movementUsed + event.cost, run: null,
        ...(event.traitTurns ? { traitTurns: { ...c.traitTurns, ...event.traitTurns } } : {}),
      }), c), c, [event.to]);
    }
    case 'hide_attempted':
      return event.success ? izKur(withCombatant(state, event.actorId, { hidden: { dc: event.total } }), event.actorId) : state;
    case 'revealed':
      return izSil(withCombatant(state, event.actorId, { hidden: null }), event.actorId);
    case 'skill_checked':
      return state;
    case 'action_used': {
      const c = state.combatants[event.actorId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.actorId}`);
      const economy = { ...c.economy };
      if (event.kind !== 'attack') economy[event.kind] = true;
      if (event.attacksLeft !== undefined) economy.attacksLeft = event.attacksLeft;
      else if (event.kind === 'action') economy.attacksLeft = 0;
      if (event.slotTurn !== undefined) economy.slotTurn = event.slotTurn;
      if (event.leveled) economy.leveledCast = true;
      if (event.quickened) economy.quickened = true;
      if (event.light) economy.lightAttack = true;
      if (event.offhand) economy.offhandUsed = true;
      if (event.flurryLeft !== undefined) economy.flurryLeft = event.flurryLeft;
      if (event.stunUsed) economy.stunUsed = true;
      if (event.pactOnly) economy.pactOnly = true;
      if (event.extraBonus) economy.bonusExtraUsed = (economy.bonusExtraUsed ?? 0) + 1;
      if (event.packMoved) economy.packMoved = true;
      if (event.fleet) economy.fleetUsed = true;
      if (event.apotheosis) economy.apotheosisUsed = true;
      if (event.loadingFired) economy.loadingFired = true;
      // Görev KALAN100: serbest nesne etkileşimi (aç/kapa, al, bırak) bu tur kullanıldı.
      if (event.interaction) economy.interacted = true;
      // Görev TE99: Loading silah başına (yeni eylemde liste yeniden başlar).
      if (event.loadingId) economy.loadingIds = [...(event.kind === 'action' ? [] : economy.loadingIds ?? []), event.loadingId];
      // Görev TE99: bu turun eylemi Attack ya da Magic mi (Blink Steps; 99+ kullanılır, eski kayıtta okunmaz).
      if (event.kind === 'action') economy.attackOrMagic = event.what === 'Attack' || !!event.magic;
      // Yeni eylem (Attack): önceki eylemin Loading atışı sayılmaz.
      if (event.kind === 'action' && !event.loadingFired) { economy.loadingFired = false; delete economy.loadingIds; }
      // Görev WS92 (92+): biçim Multiattack bileşimi: yeni eylemde sayaç sıfırlanır, saldırının adı sayılır.
      if (event.kind === 'action') delete economy.beastUsed;
      if (event.beast) economy.beastUsed = { ...(economy.beastUsed ?? {}), [event.beast]: (economy.beastUsed?.[event.beast] ?? 0) + 1 };
      // Kuyruk A6: önce alınan Haste eylemi kullanıldı: asıl eylem geri gelir (kısıtsız).
      if (event.kind === 'action' && economy.hasteFirst) { economy.action = false; economy.attacksLeft = 0; economy.hasted = false; economy.hasteFirst = false; }
      return withCombatant(state, event.actorId, { economy });
    }
    case 'summon_steered': {
      const c = state.combatants[event.summonId];
      return c ? withCombatant(state, c.id, { movementUsed: 0, run: null }) : state;
    }
    case 'haste_action': {
      const c = state.combatants[event.actorId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.actorId}`);
      // Kuyruk K54c: Ferman'ın ek eylemi bir kez.
      const once = (c.effects ?? []).some((e) => e.extraActionOnce);
      // Kuyruk A6: önce alınan ek eylem (asıl eylem sonra geri gelir; `hasteFirst`).
      if (event.first) return withCombatant(state, c.id, { economy: { ...c.economy, hasted: true, hasteUsed: true, hasteFirst: true },
        ...(once ? { effects: (c.effects ?? []).filter((e) => !e.extraActionOnce) } : {}) });
      return withCombatant(state, c.id, { economy: { ...c.economy, action: false, attacksLeft: 0, hasted: true, hasteUsed: true },
        ...(once ? { effects: (c.effects ?? []).filter((e) => !e.extraActionOnce) } : {}) });
    }
    case 'readied': {
      // Hazırla (Ready, sürüm 90): hazırlık kurulur (bir anda bir tane).
      if (!state.combatants[event.actorId]) throw new Error(`Savaşçı bulunamadı: ${event.actorId}`);
      return withCombatant(state, event.actorId, { readied: event.readied });
    }
    case 'ready_released':
    case 'ready_lapsed': {
      // Hazırlık biter; tutulan büyünün konsantrasyonu (`ready:<büyü>`) da (salınan konsantrasyonlu büyü kendi konsantrasyonunu
      // ardından kurar: tek konsantrasyon).
      const c = state.combatants[event.actorId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.actorId}`);
      const held = c.concentration?.spell.startsWith('ready:') ? endConcentration(state, c.id) : state;
      return withCombatant(held, c.id, { readied: undefined });
    }
    case 'reaction_used': {
      // Tepki hakkı harcanır (Görev R1): kendi turunun başında yenilenir (turn_ended).
      const c = state.combatants[event.actorId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.actorId}`);
      const next = withCombatant(state, c.id, {
        economy: { ...c.economy, reaction: true },
        ...(event.mark ? { marks: [...(c.marks ?? []).filter((m) => m.kind !== event.mark?.kind), event.mark] } : {}),
        ...(event.pool ? { reactionUses: { ...c.reactionUses, [event.pool.id]: event.pool.remaining } } : {}),
        ...(event.resource ? { resources: { ...c.resources, [event.resource.id]: event.resource.remaining } } : {}),
        ...(event.recharge ? { reactionSpent: [...(c.reactionSpent ?? []).filter((x) => x !== event.reaction), event.reaction] } : {}),
      });
      // Kuyruk 19: Dominate: yönetilen yaratığın tepkisi büyücünün tepkisini de harcar (SRD 5.2.1).
      const dom = (c.effects ?? []).find((e) => e.dominate && linksReaction(state, e));
      const owner = dom && globalRule(state, 'spellsK19') ? next.combatants[dom.sourceId] : undefined;
      return owner ? withCombatant(next, owner.id, { economy: { ...owner.economy, reaction: true } }) : next;
    }
    case 'effect_added': {
      const c = state.combatants[event.targetId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.targetId}`);
      // Görev B3: Protection from Evil and Good: korunan türlerden gelen Charmed/Frightened veren etki tutmaz.
      if ((event.effect.grants ?? []).some((g) => wardedFrom(state, c.id, event.effect.sourceId, g))) return state;
      // Görev D3 (89+): verdiği durum bağışıklığa takılır (taşıyıcı Charmed/Frightened ya da hepsi bağışıksa etki tutmaz).
      let effect = event.effect;
      if (srdD3On(state) && effect.grants?.length) {
        const kept = grantsAfterImmunity(effect.grants, (g) => immuneTo(c, g, state, effect.sourceId));
        if (!kept) return state;
        if (kept !== effect.grants) effect = { ...effect, grants: kept };
      }
      const effects = golgele([...(c.effects ?? []).filter((e) => e.id !== effect.id), effect], effect);
      // Görev S1: etkinin verdiği durumlar (Invisibility → Invisible) etki sürdükçe.
      const grants = (effect.grants ?? []).filter((g) => !c.conditions.includes(g));
      // Görev KATALOG-GUC-TAM (109; Size Shift): boyut değişimi (alan yalnız 109 savaşında oluşur; hasar/saldırı değişmez).
      // Görev BOYUT-GERCEK (189+): `sizeStep`li etki (Large Form, Enlarge/Reduce) asıl boyutu saklar, büyüyen gövdenin çapası `sizeAt`;
      // Size Shift asıl boyutu seçer (süren kademeler `syncBoyut`te üstüne eklenir).
      const k = effect.k109;
      const resized = k?.sizeStep !== undefined ? { boyutAsil: c.boyutAsil ?? c.size, ...(k.sizeTo ? { size: k.sizeTo } : {}), ...(k.sizeAt ? { pos: k.sizeAt } : {}) }
        : k?.sizeTo ? { size: k.sizeTo, ...(c.boyutAsil !== undefined ? { boyutAsil: k.sizeTo } : {}) } : {};
      if (k?.sizeAt) return syncWater(withCombatant(state, c.id, { effects, ...resized }), c.id);
      // Görev BOYUT-GERCEK-2 (190+): uzayan kılık: dikey boy `syncBoyut`te tavana göre.
      if (effect.uzun) return withCombatant(state, c.id, { effects, boyFt: effect.uzun.boyFt });
      return withCombatant(state, c.id, { effects, ...resized, ...(effect.nefs ? nefsJetonu(c, effect.nefs) : {}), ...(grants.length ? { conditions: [...c.conditions, ...grants] } : {}) });
    }
    case 'effect_ended': {
      const c = state.combatants[event.targetId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.targetId}`);
      const kept = (c.effects ?? []).filter((e) => e.id !== event.effectId);
      let next = withCombatant(state, c.id, { effects: kept, conditions: dropGranted(c.conditions, c.effects ?? [], kept, c.conditionTimers, state.round), ...suppressTimers(c, c.effects ?? [], kept, state.round) });
      if ((c.effects ?? []).some((e) => e.id === event.effectId && e.banished)) next = unstack(next, c.id);
      return lethargyAfter(next, c, (c.effects ?? []).filter((e) => !kept.includes(e)));
    }
    case 'temp_hp': {
      const c = state.combatants[event.targetId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.targetId}`);
      return withCombatant(state, c.id, { tempHp: Math.max(c.tempHp ?? 0, event.amount) });
    }
    case 'phase_changed': {
      // Görev KATALOG-F0 (107+): yarı can fazı. Değerler olayda çözülmüş; geri dönmez (`faz: 2`).
      const c = state.combatants[event.targetId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.targetId}`);
      const drop = (xs: string[], rm?: string[]) => (rm?.length ? xs.filter((x) => !rm.includes(x)) : xs);
      // Görev BOSS-ATOLYESI (A3, 124+): çok fazlı geçiş: görsel savaşçının kopyasından, hız farkı, savunmalar (`null` kapatır).
      const img = event.image ? c.fazlar?.[event.phase - 2]?.gorsel : undefined;
      const g = event.guard;
      // Görev MALEK-CAGIRMA (185+): süzülme yürüme hızında; hız değişince süzülme etkisininki de.
      const fx = event.speedDelta && bossSuzulur(c)
        ? (c.effects ?? []).map((e) => (e.id === SUZULME_ID ? { ...e, fly: Math.max(0, c.speed + (event.speedDelta ?? 0)) } : e)) : undefined;
      return withCombatant(state, c.id, {
        faz: event.phase,
        ...(img ? { avatar: { ...c.avatar, src: img, fallbacks: undefined, asleepSrc: undefined } } : {}),
        ...(event.speedDelta ? { speed: Math.max(0, c.speed + event.speedDelta) } : {}),
        ...(g && 'buyusuzSilah' in g ? { buyusuzSilah: g.buyusuzSilah ?? undefined } : {}),
        ...(g && 'buyuSeviyeBagisik' in g ? { buyuSeviyeBagisik: g.buyuSeviyeBagisik ?? undefined } : {}),
        ...(event.tempHp ? { tempHp: Math.max(c.tempHp ?? 0, event.tempHp) } : {}),
        ...(fx ? { effects: fx } : {}),
        ...(event.effect ? { effects: [...(fx ?? c.effects ?? []).filter((e) => e.id !== event.effect!.id), event.effect] } : {}),
        ...(event.remove ? {
          resistances: drop(c.resistances, event.remove.resistances),
          vulnerabilities: drop(c.vulnerabilities, event.remove.vulnerabilities),
          immunities: drop(c.immunities, event.remove.immunities),
        } : {}),
        ...(event.rechargeReset ? { rechargeUsed: [], abilityRecharge: [] } : {}),
        ...(event.areaScale ? { areaScale: event.areaScale } : {}),
        ...(event.legendaryExtra ? { legendaryExtra: (event.phase > 2 ? c.legendaryExtra ?? 0 : 0) + event.legendaryExtra } : {}),
      });
    }
    case 'spell_immune':
      // Görev BOSS-ATOLYESI (A2): yalnız günlük/önizleme; durum değişmez.
      return state;
    case 'hp_boosted': {
      const c = state.combatants[event.targetId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.targetId}`);
      return withCombatant(state, c.id, { maxHp: c.maxHp + event.amount, hp: c.hp + event.amount });
    }
    case 'sanctuary_save': {
      // Kuyruk A6 (sürüm 35): başarısızsa saldıran bu turda o korunanı yeniden hedefleyemez (`retarget`: tur anahtarı).
      const a = state.combatants[event.actorId];
      if (!event.retarget || event.success || !a) return state;
      const prev = a.sanctuaryLost?.turn === event.retarget ? a.sanctuaryLost.ids : [];
      return withCombatant(state, a.id, { sanctuaryLost: { turn: event.retarget, ids: [...prev, event.targetId] } });
    }
    case 'curse_save':
      return state;
    case 'bond_damage':
      return withEffects(withCombatant(state, event.targetId, { hp: event.targetHpAfter }), event.targetId, event.effects);
    case 'effect_tick':
      return withEffects(withCombatant(state, event.targetId, { hp: event.targetHpAfter }), event.targetId, event.effects);
    case 'turn_lost': {
      const c = state.combatants[event.actorId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.actorId}`);
      return event.command === 'grovel' && !c.conditions.includes('Prone') ? withCombatant(state, c.id, { conditions: [...c.conditions, 'Prone'] }) : state;
    }
    case 'reaction_recharged': {
      const c = state.combatants[event.actorId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.actorId}`);
      return event.recharged ? withCombatant(state, c.id, { reactionSpent: (c.reactionSpent ?? []).filter((x) => x !== event.reaction) }) : state;
    }
    case 'swapped': {
      const a = state.combatants[event.actorId];
      const b = state.combatants[event.otherId];
      if (!a || !b) throw new Error('Savaşçı bulunamadı');
      return withCombatant(withCombatant(state, a.id, { pos: b.pos, height: b.height }), b.id, { pos: a.pos, height: a.height });
    }
    case 'buff_removed': {
      const c = state.combatants[event.targetId];
      return c ? withCombatant(state, c.id, { buffs: (c.buffs ?? []).filter((b) => b.source !== event.source) }) : state;
    }
    case 'buff_added': {
      const c = state.combatants[event.targetId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.targetId}`);
      return withCombatant(state, c.id, { buffs: [...(c.buffs ?? []).filter((b) => b.source !== event.buff.source), event.buff] });
    }
    case 'map_effect': {
      let next = state;
      if (event.hpAfter !== undefined) next = withCombatant(next, event.targetId, { hp: event.hpAfter });
      if (event.effects) next = withEffects(next, event.targetId, event.effects);
      const c = next.combatants[event.targetId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.targetId}`);
      let conditions = c.conditions;
      if (event.addCondition && !conditions.includes(event.addCondition) && !(event.addCondition === 'Burning' && var209(c, 'yanmaz'))) conditions = [...conditions, event.addCondition];
      if (event.removeCondition) conditions = conditions.filter((x) => x !== event.removeCondition);
      // Kuyruk K72 (sürüm 60+): çöken kat döşemesi.
      if (event.katCokuk?.length && next.map) next = { ...next, map: { ...next.map, katCokuk: [...new Set([...(next.map.katCokuk ?? []), ...event.katCokuk])] } };
      return withCombatant(next, event.targetId, {
        conditions,
        ...(event.bedensiz ? { bedensiz: true as const } : {}),
        ...(event.mapStatus ? { mapStatus: { ...c.mapStatus, ...event.mapStatus } } : {}),
        ...(event.moveTo ? { pos: event.moveTo, run: null } : {}),
        ...(event.stopMovement ? { movementUsed: Math.max(c.movementUsed, speedHexes(c, state)) } : event.burnMove ? { movementUsed: c.movementUsed + event.burnMove } : {}),
      });
    }
    case 'tile_changed': {
      if (!state.map) return state;
      const tiles = state.map.tiles.map((row, r) =>
        r === event.at.row ? row.slice(0, event.at.col) + event.to + row.slice(event.at.col + 1) : row);
      const left = state.map.lavaWarning?.hexes.filter((h) => !sameAt(h, event.at)) ?? [];
      const { lavaWarning, ...rest } = state.map;
      return {
        ...state,
        map: { ...rest, tiles, ...(lavaWarning && left.length > 0 ? { lavaWarning: { ...lavaWarning, hexes: left } } : {}) },
      };
    }
    case 'legendary_used': {
      const c = state.combatants[event.actorId];
      if (!c) return state;
      return { ...state, combatants: { ...state.combatants, [c.id]: { ...c, legendaryLeft: event.left, legendaryUsed: [...(c.legendaryUsed ?? []), event.actionId] } } };
    }
    case 'legendary_refresh': {
      const c = state.combatants[event.actorId];
      if (!c) return state;
      return { ...state, combatants: { ...state.combatants, [c.id]: { ...c, legendaryLeft: event.left, legendaryUsed: [] } } };
    }
    case 'lava_warning':
      return state.map ? { ...state, map: { ...state.map, lavaWarning: { hexes: event.hexes, round: event.round } } } : state;
    case 'map_note': {
      if (!state.map) return state;
      const key = (o: Offset) => `${o.col},${o.row}`;
      const map = { ...state.map };
      if (event.trapFound) map.trapsFound = [...(map.trapsFound ?? []), key(event.trapFound)];
      if (event.trapSprung) map.trapsSprung = [...(map.trapsSprung ?? []), key(event.trapSprung)];
      if (event.gate) map.gates = { ...map.gates, [key(event.gate.at)]: { state: event.gate.state, hp: event.gate.hp } };
      if (event.hornRound !== undefined) map.hornRound = event.hornRound;
      if (event.avalancheRound !== undefined) map.avalancheRound = event.avalancheRound;
      if (event.floodRound !== undefined) map.floodRound = event.floodRound;
      if (event.crackIce) map.crackedIce = [...(map.crackedIce ?? []), key(event.crackIce)];
      const flags = event.flag && !(state.flags ?? []).includes(event.flag) ? { flags: [...(state.flags ?? []), event.flag] } : {};
      return { ...state, map, ...flags };
    }
    case 'dashed': {
      const c = state.combatants[event.actorId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.actorId}`);
      // KARAR101 (101+): Dash'in eki Dash anındaki hızdan sabitlenir (sonra hız değişse de ek aynı kalır).
      const dashFt = karar101On(state) ? { dashFt: (c.economy.dashFt ?? 0) + dashGainFt(c, state) } : {};
      return withCombatant(state, event.actorId, { economy: { ...c.economy, dashes: c.economy.dashes + 1, ...dashFt } });
    }
    case 'initiative_swapped': {
      const a = state.combatants[event.actorId];
      const b = state.combatants[event.allyId];
      if (!a || !b) return state;
      const order = state.order.map((id) => (id === a.id ? b.id : id === b.id ? a.id : id));
      return { ...withCombatant(withCombatant(state, a.id, { initiative: b.initiative }), b.id, { initiative: a.initiative }), order };
    }
    case 'shift_granted': {
      const c = state.combatants[event.actorId];
      if (!c) return state;
      return withCombatant(state, event.actorId, { economy: { ...c.economy, shiftLeft: event.hexes } });
    }
    case 'disengaged': {
      const c = state.combatants[event.actorId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.actorId}`);
      return withCombatant(state, event.actorId, { economy: { ...c.economy, disengaged: true } });
    }
    case 'searched': {
      const bulunan = event.found.reduce((s, id) => izSil(withCombatant(s, id, { hidden: null }), id), state);
      const c = bulunan.combatants[event.actorId];
      return c && yzGizliOn(state) ? withCombatant(bulunan, c.id, { economy: { ...c.economy, aradi: true } }) : bulunan;
    }
    case 'fell_into_lava': {
      const c = state.combatants[event.actorId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.actorId}`);
      return withCombatant(state, event.actorId, {
        pos: event.at, hp: 0, life: 'dead', regenPending: false, deathSaves: { successes: 0, failures: 0 },
      });
    }
    case 'shape_changed': {
      // Görev DRUID: Wild Shape: biçimin değerleri uygulanır, eskileri `prev`te; bırakınca geri gelir.
      const c = state.combatants[event.actorId];
      if (!c) return state;
      const base = c.shape?.prev ?? { ac: c.ac, speed: c.speed, fly: c.fly, size: asilBoyut(c), modifiers: c.modifiers, saves: c.saves,
        weaponOptions: c.weaponOptions, attacksPerAction: c.attacksPerAction, avatar: c.avatar,
        // Görev ELDIVEN-AILESI (234+): eldiven biçimde işlemez; bırakınca geri gelir.
        ...(c.eldiven?.yalinBonus && event.stats && !event.stats.possession ? { bonusStrike: c.bonusStrike } : {}),
        // Kuyruk 18 H2: Polymorph canavar saldırılarını da değiştirir.
        ...(event.stats?.attacks ? { attacks: c.attacks, multiattack: c.multiattack } : {}),
        // Kural sürümü 87 (`bicimYuzme`): biçimin yüzme hızı; bırakınca eski yüzme hızı.
        ...(event.stats && 'swimFt' in event.stats ? { swimFt: c.swimFt } : {}),
        // Görev D3 (89+): biçimin beceri bonusları; bırakınca eskileri.
        ...(event.stats?.skills ? { skills: c.skills } : {}),
        // Görev BECERI-KALAN (146+): yetkinsiz beceri listesi (alt soy eki) biçimle birlikte; bırakınca eskisi.
        ...(event.stats && 'nonProfSkills' in event.stats ? { nonProfSkills: c.nonProfSkills } : {}),
        // Görev WS92 (92+): biçimin STR/DEX skoru ve taşıma kapasitesi (biçimde STR × 15 × boyuttan); bırakınca eskileri.
        ...(event.stats?.scores ? { strScore: c.strScore, dexScore: c.dexScore, carryCapLb: c.carryCapLb } : {}) };
      // Görev WS91 (91+): önceki biçimin canavar parçası kaldırılır (asıl değerler `prev.mon`'dan), yenisi aşağıda uygulanır.
      const monPrev = c.shape?.prev.mon;
      const bare = c.shape?.monster && monPrev ? withoutMonsterPart(c, c.shape.monster, monPrev) : c;
      if (!event.stats) {
        // Kuyruk K48: Örümcek Biçimi bitince biçim canı (geçici HP) da gider. Görev WS91 (s.153): Polymorph bitince kalan geçici HP gider.
        const { shape: _s, ...rest1 } = bare;
        // Görev KARADUL-BICIM: Veshrathul Vidua bitince kalan efsanevi hak düşer.
        const rest0 = karadulAna(c) ? { ...rest1, legendaryLeft: undefined, legendaryUsed: undefined } : rest1;
        const rest = c.shape?.spider || (c.shape?.polymorph && c.shape.monster) ? { ...rest0, tempHp: 0 } : rest0;
        const { mon: _m, ...back } = base as typeof base & { mon?: unknown };
        return withCombatant({ ...state, combatants: { ...state.combatants, [c.id]: rest as Combatant } }, c.id, { ...back, ...(c.boyutAsil !== undefined ? { boyutAsil: back.size } : {}) });
      }
      const s = event.stats;
      const mon = s.monster ? monsterPrevOf(bare, s.monster, monPrev) : undefined;
      const state1 = s.monster || bare !== c ? { ...state, combatants: { ...state.combatants, [c.id]: s.monster ? withMonsterPart(bare, s.monster) : bare } } : state;
      const shaped = withCombatant(state1, c.id, { shape: { ...s, prev: mon ? { ...base, mon } : base }, ac: s.ac, speed: s.speed, fly: s.fly, size: s.size, ...(c.boyutAsil !== undefined ? { boyutAsil: s.size } : {}), modifiers: s.modifiers,
        saves: s.saves, weaponOptions: s.weaponOptions, attacksPerAction: s.attacksPerAction, avatar: s.avatar,
        ...(s.attacks ? { attacks: s.attacks, multiattack: !!s.multiattack } : {}),
        ...(c.eldiven?.yalinBonus && !s.possession ? { bonusStrike: c.eldiven.yalinBonus } : {}),
        ...(event.at ? { pos: event.at } : {}), ...('swimFt' in s ? { swimFt: s.swimFt || undefined } : {}), ...(s.skills ? { skills: s.skills } : {}),
        ...('nonProfSkills' in s ? { nonProfSkills: s.nonProfSkills?.length ? s.nonProfSkills : undefined } : {}),
        ...(s.scores ? { strScore: s.scores.str, dexScore: s.scores.dex, carryCapLb: undefined } : {}) });
      // Kural sürümü 87: yüzen biçim sudaysa "suda" işareti hemen (yüzme hızı ve çok derin su).
      return 'swimFt' in s || event.at ? syncWater(shaped, c.id) : shaped;
    }
    case 'trait_turn': {
      const c = state.combatants[event.actorId];
      return c ? withCombatant(state, c.id, { traitTurns: { ...c.traitTurns, [event.trait]: event.key } }) : state;
    }
    case 'slot_created': {
      const c = state.combatants[event.actorId];
      if (!c) return state;
      if (event.pact) return c.pactSlots ? withCombatant(state, event.actorId, { pactSlots: { ...c.pactSlots, left: Math.min(c.pactSlots.max, c.pactSlots.left + 1) } }) : state;
      const slots = [...c.spellSlots];
      slots[event.level - 1] = (slots[event.level - 1] ?? 0) + 1;
      // Görev B93: yaratılan slotlar sayılır (savaş sonunda tablonun üstüne çıkabilir; uzun dinlenmede kaybolur).
      if (!event.extra) return withCombatant(state, event.actorId, { spellSlots: slots });
      const created = [...(c.createdSlots ?? [])];
      created[event.level - 1] = (created[event.level - 1] ?? 0) + 1;
      return withCombatant(state, event.actorId, { spellSlots: slots, createdSlots: created });
    }
    case 'slot_spent': {
      const c = state.combatants[event.actorId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.actorId}`);
      // Görev MC3: çoklu sınıfın ayrı Pact havuzu.
      if (event.pact) return c.pactSlots ? withCombatant(state, event.actorId, { pactSlots: { ...c.pactSlots, left: event.remaining } }) : state;
      const slots = [...c.spellSlots];
      slots[event.level - 1] = event.remaining;
      return withCombatant(state, event.actorId, { spellSlots: slots });
    }
    case 'save_resolved': {
      const c = state.combatants[event.targetId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.targetId}`);
      const conditions = [...c.conditions, ...event.conditionsAdded.filter((x) => !c.conditions.includes(x) && !immuneTo(c, x, state, event.actorId) && !wardedFrom(state, c.id, event.actorId, x))];
      let next = kabukYaz(state, withCombatant(state, event.targetId, { hp: event.targetHpAfter, conditions }), event);
      // Görev B95-B (97+): düşmana save yaptırmak (Intimidating Presence…) Rage'i uzatır (SRD 5.2.1 s. 29).
      if (sinif97On(state)) next = refreshRage(next, event.actorId, event.targetId);
      for (const x of event.conditionsAdded) next = linkCondition(next, event.actorId, event.label, event.targetId, x);
      const caster = next.combatants[event.actorId];
      if (event.aura && caster?.concentration) {
        const auraHits = { ...caster.concentration.auraHits, [event.targetId]: event.aura.turn };
        next = withCombatant(next, caster.id, { concentration: { ...caster.concentration, auraHits } });
      }
      return withEffects(next, event.targetId, event.effects);
    }
    case 'summons_commanded': {
      const c = state.combatants[event.actorId];
      return c ? withCombatant(state, c.id, { economy: { ...c.economy, summonCommand: true } }) : state;
    }
    case 'exiled': {
      const c = state.combatants[event.targetId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.targetId}`);
      return withCombatant(state, c.id, { hp: 0, pos: null, life: 'dead', conditions: [], concentration: null, effects: [], tempHp: 0, exiled: true });
    }
    case 'concentration_ended':
      return endConcentration(state, event.actorId);
    case 'max_hp_drained': {
      const c = state.combatants[event.targetId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.targetId}`);
      const maxHp = Math.max(0, c.maxHp - event.amount);
      if (maxHp === 0) return withCombatant(state, c.id, { maxHp, hp: 0, life: 'dead', concentration: null, maxHpLoss: (c.maxHpLoss ?? 0) + event.amount });
      return withCombatant(state, c.id, { maxHp, hp: Math.min(c.hp, maxHp), maxHpLoss: (c.maxHpLoss ?? 0) + event.amount });
    }
    case 'ability_drained': {
      const c = state.combatants[event.targetId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.targetId}`);
      const prev = c.abilityLoss?.[event.ability] ?? { amount: 0, mod: 0 };
      const ab = event.ability;
      const patch: Partial<Combatant> = {
        abilityLoss: { ...c.abilityLoss, [ab]: { amount: prev.amount + event.amount, mod: prev.mod + event.modDelta } },
        modifiers: { ...c.modifiers, [ab]: c.modifiers[ab] + event.modDelta }, saves: { ...c.saves, [ab]: c.saves[ab] + event.modDelta },
      };
      return withCombatant(state, c.id, event.dies ? { ...patch, hp: 0, life: 'dead', concentration: null } : patch);
    }
    case 'drain_restored': {
      const c = state.combatants[event.targetId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.targetId}`);
      // Görev SAKATLIK-S3-A: `keep` sakatlığın payı (geri verilmez; olay yalnız 111+ savaşta bu alanla üretilir).
      const keep = event.keep;
      if (event.what === 'maxHp') {
        const back = Math.max(0, (c.maxHpLoss ?? 0) - (keep?.amount ?? 0));
        return withCombatant(state, c.id, { maxHp: c.maxHp + back, maxHpLoss: keep?.amount ? keep.amount : undefined });
      }
      const loss = c.abilityLoss?.[event.what];
      if (!loss) return state;
      const ab = event.what;
      const rest = { ...c.abilityLoss }; delete rest[ab];
      const keepMod = keep?.mod ?? 0;
      return withCombatant(state, c.id, { abilityLoss: keep?.amount ? { ...rest, [ab]: { amount: keep.amount, mod: keepMod } } : Object.keys(rest).length ? rest : undefined,
        modifiers: { ...c.modifiers, [ab]: c.modifiers[ab] - (loss.mod - keepMod) }, saves: { ...c.saves, [ab]: c.saves[ab] - (loss.mod - keepMod) } });
    }
    case 'injury_healed': {
      // Görev SAKATLIK-S3-A: kayıt, azami HP/yetenek payı ve süren etki (verdiği durumlarla) kalkar.
      const c = state.combatants[event.targetId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.targetId}`);
      let next = withCombatant(state, c.id, sakatlikKaldirPatch(c, event.id));
      const fxId = `sakatlik:${event.id}`;
      if (next.combatants[c.id]?.effects?.some((x) => x.id === fxId)) next = applyEvent(next, { type: 'effect_ended', targetId: c.id, effectId: fxId, name: fxId, reason: 'dispelled' });
      return next;
    }
    case 'hit_die_spent': {
      const c = state.combatants[event.actorId];
      if (!c?.hitDice) return state;
      // Görev MC4: çoklu sınıf havuzunda harcanan türden düşülür, sonraki zar kalanların en büyüğü.
      if (c.hitDice.pool && event.die !== undefined) {
        const pool = { ...c.hitDice.pool, [event.die]: Math.max(0, (c.hitDice.pool[event.die] ?? 0) - 1) };
        const die = Math.max(0, ...Object.entries(pool).filter(([, n]) => (n as number) > 0).map(([d]) => Number(d))) || c.hitDice.die;
        return withCombatant(state, event.actorId, { hitDice: { die, left: event.left, pool } });
      }
      return withCombatant(state, event.actorId, { hitDice: { ...c.hitDice, left: event.left } });
    }
    case 'healed': {
      const c = state.combatants[event.targetId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.targetId}`);
      // Kuyruk 19 (Swarm, Mucus Cloud): HP kazanamaz.
      // NEFES-IKI-KIP (171+): `engelsiz` iyileşme yasağı ve çarpan tanımaz.
      if (!event.engelsiz && (c.effects?.some((e) => e.noHeal || e.k109?.sealed) || c.auraNoHeal) && event.targetHpAfter > c.hp) return state;
      // Görev KATALOG-GUC-TAM (109; alanlar yalnız 109 savaşında oluşur): iyileşme çarpanı (Cerbones Faz 2 aurası, `k109.healMult`).
      const healK = event.engelsiz ? 1 : Math.min(c.auraHealMult ?? 1, ...(c.effects ?? []).map((e) => e.k109?.healMult ?? 1));
      const hpTo = healK < 1 && event.targetHpAfter > c.hp ? c.hp + Math.floor((event.targetHpAfter - c.hp) * healK) : event.targetHpAfter;
      // Görev YAKINDA-SIFIR (136; yalnız 136 verisinde oluşur): iyileşince biten etkiler (kanama).
      const bleed = hpTo > c.hp && c.effects?.some((e) => e.endsOnHeal) ? { effects: (c.effects ?? []).filter((e) => !e.endsOnHeal) } : {};
      // 0 HP'deki karakter iyileşince ayağa kalkar.
      if (c.hp === 0 && hpTo > 0 && (c.life === 'dying' || c.life === 'stable')) {
        return withCombatant(state, event.targetId, {
          hp: hpTo, life: 'alive', deathSaves: { successes: 0, failures: 0 },
          conditions: c.conditions.filter((x) => x !== 'Unconscious'), ...bleed,
        });
      }
      return withCombatant(state, event.targetId, { hp: hpTo, ...bleed });
    }
    case 'death_save': {
      const c = state.combatants[event.actorId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.actorId}`);
      if (event.outcome === 'revived') {
        return withCombatant(state, event.actorId, {
          hp: 1, life: 'alive', deathSaves: { successes: 0, failures: 0 },
          conditions: c.conditions.filter((x) => x !== 'Unconscious'),
        });
      }
      // GENEL96 A1 (sürüm 96; SRD 5.2.1 s. 17 "When you become Stable or regain any Hit Points, reset both counts to zero"):
      // ölüm save'iyle stabil olunca sayaçlar sıfırlanır; stabilken hasar alan 1 başarısızlıkla yeniden ölmekte (s. 18).
      // 95 ve altı: sayaçlar olduğu gibi kalır.
      const reset = event.outcome === 'stable' && genel96On(state);
      return withCombatant(state, event.actorId, {
        deathSaves: reset ? { successes: 0, failures: 0 } : { successes: event.successes, failures: event.failures },
        life: event.outcome === 'dead' ? 'dead' : event.outcome === 'stable' ? 'stable' : 'dying',
      });
    }
    case 'stabilized': {
      // KARAR101 (101+, SRD Knocking Out "until someone uses an action to administer first aid to it … DC 10 Wisdom (Medicine)"):
      // bayıltılanda ilk yardım Unconscious'ı bitirir (Prone kalır).
      const ko = state.combatants[event.targetId];
      if (ko?.knockedOut) {
        if (!event.success) return state;
        const { knockedOut: _k, ...rest } = ko;
        return { ...state, combatants: { ...state.combatants, [ko.id]: { ...rest, conditions: ko.conditions.filter((x) => x !== 'Unconscious') } } };
      }
      return event.success
        ? withCombatant(state, event.targetId, { life: 'stable', deathSaves: { successes: 0, failures: 0 } })
        : state;
    }
    case 'shield_changed': {
      // KARAR101 (101+, SRD Shield "Utilize Action to Don or Doff"): AC kalkan katkısı kadar; Two-Handed seçenekleri açılır/kapanır.
      const c = state.combatants[event.actorId];
      if (!c || c.shieldAc === undefined || !!c.shieldOff === !event.on) return state;
      const d = event.on ? c.shieldAc : -c.shieldAc;
      const acExtra = c.acExtra !== undefined || d > 0 ? { acExtra: (c.acExtra ?? 0) + d } : {};
      const { shieldOff: _o, shieldHeld: _h, ...rest } = c;
      const opts = event.on
        ? { weaponOptions: c.weaponOptions.filter((o) => !o.shieldBusy), shieldBlocked: [...(c.shieldBlocked ?? []), ...c.weaponOptions.filter((o) => o.shieldBusy)] }
        : { weaponOptions: [...c.weaponOptions, ...(c.shieldBlocked ?? [])], shieldBlocked: [] as typeof c.weaponOptions };
      const blocked = opts.shieldBlocked.length ? { shieldBlocked: opts.shieldBlocked } : {};
      const { shieldBlocked: _sb, ...base } = rest;
      return { ...state, combatants: { ...state.combatants, [c.id]: { ...base, ...blocked, weaponOptions: opts.weaponOptions, ac: c.ac + d, ...acExtra,
        ...(event.on ? { shieldHeld: true } : { shieldOff: true }) } as Combatant } };
    }
    case 'condition_changed': {
      const c = state.combatants[event.targetId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.targetId}`);
      const has = c.conditions.includes(event.condition);
      // Bağışıklık (Heroism: Frightened): durum eklenmez.
      if (event.present && !has && immuneTo(c, event.condition, state, event.sourceId ?? event.timer?.sourceId)) return state;
      // Kuyruk K75 (79+): süreli Charmed/Frightened da korumaya (Protection from Evil and Good, Magic Circle, Hallow, aura) takılır.
      if (event.present && !has && k75On(state) && wardedFrom(state, c.id, event.sourceId ?? event.timer?.sourceId, event.condition)) return state;
      const conditions = event.present
        ? has ? c.conditions : [...c.conditions, event.condition]
        : c.conditions.filter((x) => x !== event.condition);
      // Süreli durum: sayaç eklenir (aynı durumun eski sayacının yerine).
      const timers = (c.conditionTimers ?? []).filter((t) => t.condition !== event.condition);
      const next = withCombatant(state, event.targetId, { conditions, ...(event.present && event.timer ? { conditionTimers: [...timers, event.timer] } : {}) });
      return event.present && event.sourceId
        ? linkCondition(next, event.sourceId, event.reason, event.targetId, event.condition)
        : next;
    }
    case 'shove_resolved': {
      const c = state.combatants[event.targetId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.targetId}`);
      const next = refreshRage(state, event.actorId, event.targetId);
      // GENEL96 B4 (sürüm 96+; s. 184 Immunity): Prone'a bağışık hedef Shove ile yere düşmez.
      const proneImmune = genel96On(state) && immuneTo(c, 'Prone', state, event.actorId);
      return !event.success && event.effect === 'prone' && !c.conditions.includes('Prone') && !proneImmune
        ? withCombatant(next, event.targetId, { conditions: [...c.conditions, 'Prone'] })
        : next;
    }
    case 'rage_started': {
      const c = endConcentration(state, event.actorId).combatants[event.actorId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.actorId}`);
      return withCombatant(endConcentration(state, event.actorId), event.actorId, {
        rage: { refreshed: true, added: event.added }, resistances: [...c.resistances, ...event.added.filter((r) => !c.resistances.includes(r))],
        ...(event.pounce ? { movementUsed: c.movementUsed - event.pounce } : {}),
        ...(event.cleared?.length ? { conditions: c.conditions.filter((x) => !event.cleared?.includes(x)) } : {}),
      });
    }
    case 'rage_extended': {
      const c = state.combatants[event.actorId];
      return c?.rage ? withCombatant(state, event.actorId, { rage: { ...c.rage, refreshed: true } }) : state;
    }
    case 'rage_ended':
      return endRage(state, event.actorId);
    case 'reckless_started': {
      const c = state.combatants[event.actorId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.actorId}`);
      const marks = (c.marks ?? []).filter((m) => m.kind !== 'reckless');
      return withCombatant(state, event.actorId, { marks: [...marks, { kind: 'reckless', by: c.id, end: 'turnStart', count: 1 }] });
    }
    case 'jump_check':
      return state;
    case 'pushed':
      return withCombatant(state, event.targetId, { pos: event.to, run: null });
    case 'mastery_applied': {
      let next = state;
      if (event.mark) {
        const holder = next.combatants[event.mark.holderId];
        const m = event.mark.mark;
        if (!holder) throw new Error(`Savaşçı bulunamadı: ${event.mark.holderId}`);
        // Aynı kişinin aynı türden (Vex'te aynı hedefe) işareti yenilenir.
        const kept = (holder.marks ?? []).filter((x) => !(x.kind === m.kind && x.by === m.by && x.targetId === m.targetId));
        next = withCombatant(next, holder.id, { marks: [...kept, m] });
      }
      if (event.turn) next = withCombatant(next, event.actorId, { cleaveTurn: event.turn });
      if (event.save) next = refreshRage(next, event.actorId, event.targetId);
      if (event.hpAfter !== undefined) next = withEffects(withCombatant(next, event.targetId, { hp: event.hpAfter }), event.targetId, event.effects ?? []);
      return next;
    }
    case 'mark_added': {
      const holder = state.combatants[event.holderId];
      if (!holder) throw new Error(`Savaşçı bulunamadı: ${event.holderId}`);
      const m = event.mark;
      const kept = (holder.marks ?? []).filter((x) => !(x.kind === m.kind && x.by === m.by && x.targetId === m.targetId));
      return withCombatant(state, holder.id, { marks: [...kept, m] });
    }
    case 'steady_aim_used': {
      const c = state.combatants[event.actorId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.actorId}`);
      // Hız 0: bu tur hareket kalmaz (Dash dahil; tur başında sıfırlanır).
      // Görev B95-B (97+, SRD 5.2.1 s. 62 "your Speed is 0 until the end of the current turn"): ekonomide işaret (kayma yarı hız = 0).
      return withCombatant(state, c.id, { steadyAim: event.turn, movementUsed: Math.max(c.movementUsed, 999), ...(sinif97On(state) ? { economy: { ...c.economy, speedZero: true } } : {}) });
    }
    case 'extra_damage': {
      const c = state.combatants[event.actorId];
      const next = c && event.traitTurns ? withCombatant(state, c.id, { traitTurns: { ...c.traitTurns, ...event.traitTurns } }) : state;
      return withEffects(withCombatant(next, event.targetId, { hp: event.targetHpAfter }), event.targetId, event.effects);
    }
    case 'mastery_mark_used': {
      const c = state.combatants[event.holderId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.holderId}`);
      const marks = (c.marks ?? []).filter((m) => !(m.kind === event.kind && m.by === event.by && m.targetId === event.targetId));
      return withCombatant(state, c.id, { marks });
    }
    case 'feature_used': {
      const c = state.combatants[event.actorId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.actorId}`);
      const resources = { ...c.resources, [event.feature]: event.remaining };
      // Action Surge: bir eylem daha (Attack eyleminden kalan saldırılar korunur).
      const economy = event.feature === 'actionSurge' ? { ...c.economy, action: false, surged: true } : c.economy;
      return withCombatant(state, event.actorId, { resources, economy });
    }
    case 'area_used':
      // Görev B95-B (97+): düşmana save yaptıran alan (Dragonborn nefesi…) Rage'i uzatır (SRD 5.2.1 s. 29).
      return sinif97On(state) ? event.targetIds.reduce((s, id) => refreshRage(s, event.actorId, id), state) : state;
    case 'surface_reacted': {
      // Kuyruk K55: zincirle çalışan ikililer turda bir kez (çözücü okur).
      if (!event.pairs?.length) return state;
      const turn = `${state.round}:${state.turnIndex}`;
      const prev = state.hexReacted?.turn === turn ? state.hexReacted.keys : [];
      return { ...state, hexReacted: { turn, keys: [...prev, ...event.pairs] } };
    }
    case 'trap_set': {
      if (!state.map) return state;
      const eski = state.map.traps?.find((t) => t.id === event.id);
      // Kaldırılan tuzağın bulundu/tetiklendi kaydı da gider (aynı altıgene yenisi konabilir).
      const anahtar = !event.trap && eski ? `${eski.at.col},${eski.at.row}` : null;
      const kalan = (l?: string[]) => (anahtar ? l?.filter((k) => k !== anahtar) : l);
      const f = kalan(state.map.trapsFound), sp = kalan(state.map.trapsSprung);
      const traps = event.trap && eski ? (state.map.traps ?? []).map((t) => (t.id === event.id ? event.trap as typeof t : t)) : [...(state.map.traps ?? []).filter((t) => t.id !== event.id), ...(event.trap ? [event.trap] : [])];
      return { ...state, map: { ...state.map, traps, ...(f ? { trapsFound: f } : {}), ...(sp ? { trapsSprung: sp } : {}) } };
    }
    case 'object_placed':
      return state.map ? { ...state, map: { ...state.map, objects: [...(state.map.objects ?? []).filter((o) => o.id !== event.object.id), event.object] } } : state;
    // Görev KALE-GECE-KAPISI (128): kapı durumu (olay yoksa kapının kademesi olayın bağlamından).
    case 'gate_stage_changed': {
      if (!state.map) return state;
      const cur = kapiBase(state.map, event.stage);
      const bridge = event.bridge ?? (event.stage >= 2 ? 'down' : cur.bridge);
      return { ...state, map: { ...state.map, kapiGecidi: { ...cur, stage: event.stage, bridge, ...(event.stage > 1 ? { catchers: undefined } : {}) } } };
    }
    case 'gate_roll': {
      if (!state.map) return state;
      const cur = kapiBase(state.map, event.kind === 'lift' ? 2 : 3);
      const next = event.kind === 'lift' ? { ...cur, liftRounds: { ...cur.liftRounds, [event.actorId]: event.round } }
        : { ...cur, lockFails: event.lockFails ?? cur.lockFails, ...(event.lockBroken ? { lockBroken: true } : {}) };
      return { ...state, map: { ...state.map, kapiGecidi: next } };
    }
    case 'gate_noise': {
      if (!state.map) return state;
      const cur = kapiBase(state.map, 4);
      return { ...state, map: { ...state.map, kapiGecidi: { ...cur, noiseRound: cur.noiseRound ?? event.round } } };
    }
    case 'bridge_catchers':
      return state.map ? { ...state, map: { ...state.map, kapiGecidi: { ...kapiBase(state.map, 1), catchers: event.catchers } } } : state;
    case 'object_removed':
    case 'object_destroyed':
      return state.map ? { ...state, map: { ...state.map, objects: (state.map.objects ?? []).filter((o) => o.id !== event.objectId) } } : state;
    case 'object_damaged':
      return state.map ? { ...state, map: { ...state.map, objects: (state.map.objects ?? []).map((o) => (o.id === event.objectId ? { ...o, hp: event.hpAfter } : o)) } } : state;
    case 'object_changed':
      if (!state.map || (!event.state && event.carriedBy === undefined && !event.at && !event.found && event.light === undefined && event.outlined === undefined
        && event.altitudeFt === undefined && event.levitatedBy === undefined && event.resized === undefined && event.hp === undefined
        && event.carriers === undefined && event.agirlikLb === undefined)) return state;
      return { ...state, map: { ...state.map, objects: (state.map.objects ?? []).map((o) => {
        if (o.id !== event.objectId) return o;
        // Görev S3: taşıma (retrieve): `carriedBy` null bırakır, `at` düştüğü yer.
        const { carriedBy: _c, ...rest0 } = o;
        // Kuyruk A7: nesne ışığı (Light, Continual Flame); null kaldırır.
        const { light: _l, lightSpell: _ls, lightBy: _lb, ...bare } = rest0;
        const rest = event.light === undefined ? rest0 : event.light === null ? bare : { ...bare, light: event.light.r, lightSpell: event.light.spell, lightBy: event.light.by };
        const carried = event.carriedBy === undefined ? o.carriedBy : event.carriedBy ?? undefined;
        // Kuyruk KQ3 NA1: ek taşıyıcılar (taşıyan yoksa hiç) ve ağırlık ezmesi.
        const { carriers: _cs, agirlikLb: _ag, ...rest1 } = rest;
        const carriers = !carried ? undefined : event.carriers === undefined ? o.carriers : event.carriers ?? undefined;
        const agirlik = event.agirlikLb === undefined ? o.agirlikLb : event.agirlikLb ?? undefined;
        const base = { ...rest1, ...(carriers?.length ? { carriers } : {}), ...(agirlik !== undefined ? { agirlikLb: agirlik } : {}), ...(event.state ? { state: event.state } : {}), ...(event.at ? { at: event.at } : {}), ...(carried ? { carriedBy: carried } : {}), ...(event.found ? { found: true } : {}), ...(event.outlined !== undefined ? { outlined: event.outlined } : {}),
          ...(event.altitudeFt !== undefined ? { altitudeFt: event.altitudeFt } : {}), ...(event.hp !== undefined ? { hp: event.hp } : {}) };
        // Kuyruk S2: Levitate ve boyut büyüsü (null kaldırır).
        const { levitatedBy: _lv, ...noLev } = base;
        const lev = event.levitatedBy === undefined ? base : event.levitatedBy === null ? noLev : { ...base, levitatedBy: event.levitatedBy };
        const { resized: _rz, resizedBy: _rb, baseHp: _bh, ...noSize } = lev;
        return event.resized === undefined ? lev : event.resized === null ? noSize : { ...lev, resized: event.resized, resizedBy: event.resizedBy, baseHp: lev.baseHp ?? o.hp };
      }) }, ...(((): Partial<BattleState> => {
        // Kuyruk 36: doğaçlama silah taşıyanın silah seçeneklerine eklenir.
        const who = event.arm && event.carriedBy ? state.combatants[event.carriedBy] : undefined;
        return who && event.arm ? { combatants: { ...state.combatants, [who.id]: { ...who, weaponOptions: [...(who.weaponOptions ?? []), event.arm] } } } : {};
      })()) };
    case 'groups_formed': {
      // Görev S4: grup üyeleri: uyuyan `asleep`, habersiz `unaware`.
      const groups = (state.groups ?? []).map((g) => ({ ...g, members: event.members[g.id] ?? [] }));
      const combatants = { ...state.combatants };
      for (const g of groups) for (const id of g.members) {
        const c = combatants[id];
        if (c) combatants[id] = { ...c, group: g.id, ...(g.state === 'asleep' ? { asleep: true } : {}), ...(g.state === 'calm' ? { unaware: true } : {}) };
      }
      return { ...state, groups, combatants };
    }
    case 'patrol_moved':
      return { ...state, groups: (state.groups ?? []).map((g) => (g.id === event.groupId ? { ...g, routeIndex: event.index, waitUntil: event.waitUntil } : g)) };
    case 'group_alarmed': {
      const combatants = { ...state.combatants };
      const g0 = state.groups?.find((g) => g.id === event.groupId);
      for (const id of g0?.members ?? []) {
        const c = combatants[id];
        if (!c) continue;
        const { unaware: _u, ...rest } = c;
        combatants[id] = { ...rest, asleep: false, ...(event.initiatives[id] !== undefined ? { initiative: event.initiatives[id] as number } : {}) };
      }
      return {
        ...state, combatants, order: [...event.order], turnIndex: event.turnIndex, alarmRound: state.alarmRound ?? event.round,
        groups: (state.groups ?? []).map((g) => (g.id === event.groupId ? { ...g, state: 'alarmed' as const, alarmedRound: event.round } : g)),
      };
    }
    case 'goal_changed':
      return state.goals ? { ...state, goals: { ...state.goals, status: { ...state.goals.status, [event.goalId]: event.status } } } : state;
    case 'summoned': {
      // Çağrılan yaratık (Görev R3): savaşçılara ve sıraya girer. Savaş sürerken sıradaki yeri şimdikinden önceyse
      // sıra göstergesi kayar (sırası gelen değişmez).
      const order = [...state.order];
      order.splice(event.index, 0, event.combatant.id);
      const shift = state.status === 'active' && event.index <= state.turnIndex ? 1 : 0;
      return { ...state, order, turnIndex: state.turnIndex + shift, combatants: { ...state.combatants, [event.combatant.id]: event.combatant } };
    }
    case 'zone_created':
      return state.map ? { ...state, map: { ...state.map, zones: [...(state.map.zones ?? []).filter((z) => z.id !== event.zone.id), event.zone] } } : state;
    case 'explore_step': {
      const c = state.combatants[event.actorId];
      return c ? { ...state, combatants: { ...state.combatants, [c.id]: { ...c, movementUsed: 0, economy: { ...c.economy, dashes: 0, ...(c.economy.dashFt !== undefined ? { dashFt: 0 } : {}) } } } } : state;
    }
    case 'floor_changed': {
      // YZ-KARANLIK (194+): bakılan ve son görülen yerler bırakılan haritanındır.
      const { karanlikIz: _iz, ...rest } = applyFloorChange(state, event);
      return rest;
    }
    case 'zone_moved':
      return state.map ? { ...state, map: { ...state.map, zones: (state.map.zones ?? []).map((z) => (z.id === event.zoneId ? { ...z, hexes: event.hexes, ...(event.until !== undefined ? { until: event.until } : {}), ...(event.center ? { center: event.center } : {}) } : z)) } } : state;
    case 'zone_triggered':
      return state.map ? { ...state, map: { ...state.map, zones: (state.map.zones ?? []).map((z) => (z.id === event.zoneId
        ? { ...z, hits: { ...Object.fromEntries(Object.entries(z.hits ?? {}).filter(([, t]) => t === event.turn)), [event.targetId]: event.turn } } : z)) } } : state;
    case 'zone_panel_damaged': {
      const k = `${event.hex.col},${event.hex.row}`;
      return state.map ? { ...state, map: { ...state.map, zones: (state.map.zones ?? []).map((z) => (z.id === event.zoneId ? { ...z, panelDamage: { ...z.panelDamage, [k]: (z.panelDamage?.[k] ?? 0) + event.amount } } : z)) } } : state;
    }
    case 'zone_stage':
      return state.map ? { ...state, map: { ...state.map, zones: (state.map.zones ?? []).map((z) => (z.id === event.zoneId ? { ...z, stage: event.stage } : z)) } } : state;
    case 'zone_dealt':
      return state.map ? { ...state, map: { ...state.map, zones: (state.map.zones ?? []).map((z) => (z.id === event.zoneId ? { ...z, dealt: (z.dealt ?? 0) + event.amount } : z)) } } : state;
    case 'zone_ended': {
      if (!state.map) return state;
      // Kuyruk 19: dönüştürülen zemin (Control Water) alan bitince eski hâline döner.
      const gone = (state.map.zones ?? []).find((z) => z.id === event.zoneId);
      let tiles = state.map.tiles;
      for (const r of gone?.restore ?? []) tiles = tiles.map((row, i) => (i === r.at.row ? row.slice(0, r.at.col) + r.ch + row.slice(r.at.col + 1) : row));
      return { ...state, map: { ...state.map, tiles, zones: (state.map.zones ?? []).filter((z) => z.id !== event.zoneId) } };
    }
    case 'summon_vanished': {
      // Kaybolan yaratık savaşçılarda kalır (günlük adları), sırada atlanır (0 HP, ölü), haritadan kalkar.
      const c = state.combatants[event.actorId];
      if (!c) return state;
      // HATA-FAMILIAR: savaş öncesi (kurulum) kaybolan yaratığın kaydı tamamen silinir (yeniden çağrı = biçim değişimi; artık kayıt
      // "Henüz yerleşmeyenler var" diye başlatmayı kilitlemez). Savaşta günlük adları için kayıt kalır.
      if (state.status === 'setup') {
        const { [c.id]: _gone, ...rest } = state.combatants;
        // Kaldırılan kaydı binek olarak gösteren binici bağı da temizlenir (artık kayıt "binekten indi" gürültüsü üretmesin).
        for (const [id, x] of Object.entries(rest)) if (x.riding === c.id) { const { riding: _r, ...nx } = x; rest[id] = nx as typeof x; }
        return { ...state, combatants: rest, order: state.order.filter((id) => id !== c.id) };
      }
      return withCombatant(state, c.id, {
        hp: 0, pos: null, life: 'dead', conditions: [], concentration: null, effects: [], tempHp: 0,
        ...(c.summon ? { summon: { ...c.summon, gone: true } } : {}),
        // Görev YOLDAS-DUDUK: düdüğe dönen yoldaşın kalan canı savaş sonunda kaydına yazılır.
        ...(event.reason === 'recalled' && c.yoldas ? { yoldas: { ...c.yoldas, geriHp: c.hp } } : {}),
      });
    }
    case 'concentration_started': {
      // Görev KONS-YENIDEN (178+): `executeCast` aynı büyünün öncekini baştan bitirir; o yoldan geçmeyen yeniden kurmada (saklı büyü, paket
      // özelliği) eski alan burada budanır. Bağ yalnız ada baktığı için yeni konsantrasyon yazılmadan önce (177 ve altı: eski alan kalır).
      const ended = endConcentration(state, event.actorId);
      const next = s178On(state) && state.combatants[event.actorId]?.concentration?.spell === event.spell ? pruneZones(ended) : ended;
      return withCombatant(next, event.actorId, {
        concentration: {
          spell: event.spell, slotLevel: event.slotLevel, turn: event.turn,
          ...(event.targetId ? { targetId: event.targetId } : {}), ...(event.pos ? { pos: event.pos } : {}),
        },
      });
    }
    case 'concentration_moved': {
      const c = state.combatants[event.actorId];
      if (!c?.concentration) return state;
      return withCombatant(state, event.actorId, {
        concentration: {
          ...c.concentration, ...(event.targetId ? { targetId: event.targetId } : {}), ...(event.pos ? { pos: event.pos } : {}),
        },
      });
    }
    case 'spell_cast':
      return state;
    case 'recharge_used': {
      const c = state.combatants[event.actorId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.actorId}`);
      return withCombatant(state, event.actorId, {
        rechargeUsed: c.rechargeUsed.includes(event.attackIndex) ? c.rechargeUsed : [...c.rechargeUsed, event.attackIndex],
      });
    }
    case 'recharge_rolled': {
      const c = state.combatants[event.actorId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.actorId}`);
      return event.recharged
        ? withCombatant(state, event.actorId, { rechargeUsed: c.rechargeUsed.filter((i) => i !== event.attackIndex) })
        : state;
    }
    case 'regeneration':
      return withCombatant(state, event.actorId, { hp: event.hpAfter, regenPending: false, regenBlocked: false });
    case 'hp_adjusted': {
      const c = state.combatants[event.targetId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.targetId}`);
      const without = c.conditions.filter((x) => x !== 'Unconscious');
      if (event.life === 'alive') {
        return withCombatant(state, event.targetId, {
          hp: event.hpAfter, life: 'alive', deathSaves: { successes: 0, failures: 0 }, conditions: without,
        });
      }
      return withCombatant(state, event.targetId, {
        hp: event.hpAfter, life: event.life, deathSaves: { successes: 0, failures: 0 },
        conditions: event.life === 'dying' ? [...without, 'Unconscious'] : c.conditions, ...(event.bedensiz ? { bedensiz: true as const } : {}),
      });
    }
    case 'life_restored': {
      const c = state.combatants[event.targetId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.targetId}`);
      // Stabil: 0 HP, baygın kalır, ölüm save'i atmaz. Diriltme: 1 HP, ayakta.
      return withCombatant(state, c.id, {
        hp: event.hpAfter, life: event.life, deathSaves: { successes: 0, failures: 0 },
        conditions: event.life === 'alive' ? c.conditions.filter((x) => x !== 'Unconscious') : c.conditions,
        ...(event.to ? { pos: event.to } : {}),
      });
    }
    case 'mounted': {
      const c = state.combatants[event.actorId];
      const m = state.combatants[event.mountId];
      if (!c || !m) return state;
      // Kuyruk MB1 (68+): binici bineğin irtifasına da geçer.
      const alt = binekOn(state) && ((m.altitudeFt ?? 0) !== 0 || c.altitudeFt !== undefined) ? { altitudeFt: m.altitudeFt ?? 0 } : {};
      const s1 = withCombatant(state, c.id, { riding: m.id, pos: m.pos, movementUsed: c.movementUsed + event.cost, ...alt });
      const s2 = withCombatant(s1, m.id, { rider: c.id });
      return event.control === 'kontrollu' && binekMb2On(state) ? controlMount(s2, c.id, m.id) : s2;
    }
    case 'dismounted': {
      const c = state.combatants[event.actorId];
      if (!c) return state;
      const { riding: mid, ...rest } = c;
      let s1: BattleState = { ...state, combatants: { ...state.combatants, [c.id]: { ...rest, pos: event.at, movementUsed: c.movementUsed + event.cost, ...(event.toFt !== undefined ? { altitudeFt: event.toFt } : {}) } as Combatant } };
      const m = mid ? s1.combatants[mid] : undefined;
      // Kuyruk MB2 (74+): inince kontrol düşer (sırası binicinin hemen ardında kalır; bu turdaki sırası `ridTurn` ile kullanılmış).
      if (m) { const { rider: _r, controlledBy: _cb, ...mr } = m; s1 = { ...s1, combatants: { ...s1.combatants, [m.id]: mr as Combatant } }; }
      return s1;
    }
    case 'teleported': {
      const c = state.combatants[event.actorId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.actorId}`);
      return yolYaz(syncWater(withCombatant(state, c.id, { pos: event.to, ...(event.cost ? { movementUsed: c.movementUsed + event.cost } : {}),
        // Kuyruk AS1b (alt soy etkisi `teleportEnds`, Cloud): ışınlanınca turun kalan hareketi biter.
        ...(soyTeleportEnds(c) ? { movementUsed: Math.max(c.movementUsed + (event.cost ?? 0), speedHexes(c, state)) } : {}),
        ...(event.stride ? { economy: { ...c.economy, treeStride: true } } : {}) }), c.id), c, [event.to]);
    }
    case 'ability_recharge': {
      const c = state.combatants[event.actorId];
      if (!c) return state;
      const have = c.abilityRecharge ?? [];
      if (event.used) return withCombatant(state, event.actorId, { abilityRecharge: have.includes(event.abilityId) ? have : [...have, event.abilityId] });
      return event.recharged ? withCombatant(state, event.actorId, { abilityRecharge: have.filter((x) => x !== event.abilityId) }) : state;
    }
    case 'time_stop':
      return { ...state, timeStop: { actorId: event.actorId, left: event.turns } };
    case 'time_stop_ended': {
      const { timeStop: _t, ...rest } = state;
      return rest as BattleState;
    }
    case 'heads_changed':
      return withCombatant(state, event.actorId, { heads: event.heads, headsLost: event.lost, headsFire: event.fire, headsTurnHp: event.turnHp });
    case 'burst_done':
      return withCombatant(state, event.actorId, { burstDone: true });
    case 'boomerang_thrown': {
      // Görev BUMERANG PR 1 (147+): atılan bumerang `donus` turuna dek uçuşta.
      const c = state.combatants[event.actorId];
      return c ? withCombatant(state, c.id, { bumerangUcusta: { ...c.bumerangUcusta, [event.weaponId]: event.donus } }) : state;
    }
    case 'inspiration_granted': {
      // Görev HEROIC-INSPIRATION-TAM (111+): hak alana 1 (en çok bir); `lost` durumu değiştirmez.
      const to = event.toId ? state.combatants[event.toId] : undefined;
      return to ? withCombatant(state, to.id, { resources: { ...to.resources, heroicInspiration: 1 } }) : state;
    }
    case 'ai_role_set': {
      const c = state.combatants[event.targetId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.targetId}`);
      const { aiRole: _old, ...rest } = c;
      void _old;
      return { ...state, combatants: { ...state.combatants, [c.id]: event.role ? { ...rest, aiRole: event.role } : rest } };
    }
    case 'exhaustion_changed': {
      const c = state.combatants[event.targetId];
      if (!c) throw new Error(`Savaşçı bulunamadı: ${event.targetId}`);
      // GENEL96 B3 (sürüm 96+; SRD 5.2.1 s. 184 Immunity "it doesn't affect you in any way"): Exhaustion'a bağışık olan
      // (ör. Zombie) seviye kazanmaz; azalma serbest. 95 ve altı: bağışıklığa bakılmaz.
      if (genel96On(state) && event.level > (c.exhaustion ?? 0) && immuneTo(c, 'Exhaustion', state)) return state;
      // SRD 5.2.1: 6. seviyede ölür.
      if (event.level >= 6) return withCombatant(state, c.id, { exhaustion: event.level, hp: 0, life: 'dead', concentration: null });
      return withCombatant(state, c.id, { exhaustion: event.level });
    }
    case 'item_dropped': {
      const c = state.combatants[event.actorId];
      if (!c) return state;
      // Görev B94 (Sacred Weapon): bırakılan silaha bağlı güçlendirme ve ışığı biter (yalnız 94+'ta yazılan `endsOnDrop`).
      const gone = (c.buffs ?? []).filter((b) => b.endsOnDrop && b.enchantBy === event.item);
      const lights = new Set(gone.map((b) => b.endsOnDrop?.lightId).filter(Boolean));
      const next = withCombatant(state, c.id, { dropped: [...new Set([...(c.dropped ?? []), event.item])], weaponOptions: c.weaponOptions.filter((o) => o.weaponId !== event.item),
        ...(gone.length ? { buffs: (c.buffs ?? []).filter((b) => !gone.includes(b)), ...(lights.size ? { effects: (c.effects ?? []).filter((e) => !lights.has(e.id)) } : {}) } : {}) });
      if (!event.objectId || !event.at || !next.map) return next;
      return { ...next, map: { ...next.map, objects: [...(next.map.objects ?? []), { id: event.objectId, kind: 'droppedItem', at: event.at, hp: 5, item: event.item, options: event.options ?? [] }] } };
    }
    case 'item_picked': {
      const c = state.combatants[event.actorId];
      const o = state.map?.objects?.find((x) => x.id === event.objectId);
      if (!c || !o || !state.map) return state;
      const next = withCombatant(state, c.id, { dropped: (c.dropped ?? []).filter((x) => x !== o.item), weaponOptions: [...c.weaponOptions, ...(o.options ?? [])],
        economy: event.bond ? c.economy : { ...c.economy, interacted: true } });
      return { ...next, map: { ...(next.map as NonNullable<BattleState['map']>), objects: (next.map?.objects ?? []).filter((x) => x.id !== o.id) } };
    }
    case 'zone_spotted':
      return state.map ? { ...state, map: { ...state.map, zones: (state.map.zones ?? []).map((z) => (z.id === event.zoneId ? { ...z, seenBy: [...new Set([...(z.seenBy ?? []), ...event.by])] } : z)) } } : state;
    case 'altitude_changed': {
      if (event.objectId) {
        return state.map ? { ...state, map: { ...state.map, objects: (state.map.objects ?? []).map((o) => (o.id === event.objectId
          ? (event.altitudeFt > 0 ? { ...o, altitudeFt: event.altitudeFt } : (({ altitudeFt: _a, ...rest }) => rest)(o)) : o)) } } : state;
      }
      const c = event.targetId ? state.combatants[event.targetId] : undefined;
      if (!c) return state;
      const prev = c.vertTurn && c.vertTurn.turn === event.turn ? c.vertTurn.ft : 0;
      // Kuyruk K68b: tırmanma işareti tırmanma olayıyla gelir, irtifa 0'a (ya da altına) inince kalkar.
      // Kuyruk K72 (sürüm 60+): duruş yüzeyine (sur tepesi, kat) çıkınca işaret kalkar.
      const climbing = event.altitudeFt > 0 && !event.stand && (event.climb || c.climbing) ? { climbing: true as const } : {};
      // Kuyruk K73c (sürüm 64+): kazma işareti eksi irtifaya kazarak inince gelir, irtifa 0'a (ya da üstüne) çıkınca kalkar.
      const burrowed = event.altitudeFt < 0 && (event.burrow || c.burrowed) ? { burrowed: true as const } : {};
      const base0 = c.climbing && !climbing.climbing ? { ...state, combatants: { ...state.combatants, [c.id]: (({ climbing: _c, ...rest }) => rest)(c) } } : state;
      const c1 = base0.combatants[c.id] as Combatant;
      const base = c1.burrowed && !burrowed.burrowed ? { ...base0, combatants: { ...base0.combatants, [c.id]: (({ burrowed: _b, ...rest }) => rest)(c1) } } : base0;
      return withCombatant(base, c.id, { altitudeFt: event.altitudeFt, altitudeGentle: event.altitudeFt > 0 ? (event.gentle ?? c.altitudeGentle ?? false) : false, ...climbing, ...burrowed, ...(event.cost ? { movementUsed: c.movementUsed + event.cost } : {}),
        ...(event.turn ? { vertTurn: { turn: event.turn, ft: prev + (event.moved ?? 0) } } : {}) });
    }
    case 'retreated': {
      let next = state;
      for (const id of event.ids) {
        const c = next.combatants[id];
        if (c) next = withCombatant(next, id, { pos: null, offFloor: event.floor ?? 'duzlem', floorPos: c.pos ?? undefined });
      }
      return next;
    }
    case 'companion_called': {
      const c = state.combatants[event.actorId];
      return c?.duduk ? withCombatant(state, c.id, { duduk: { ...c.duduk, cagrildi: true } }) : state;
    }
    case 'companion_permission': {
      const c = state.combatants[event.targetId];
      return c?.duduk ? withCombatant(state, c.id, { duduk: { ...c.duduk, izin: event.izin, izinDegisti: true } }) : state;
    }
    case 'surrendered': {
      // Görev TESLIM (182+): teslim olanın etkileri (yaratıklardaki), alanları biter; kendisi haritadan çıkar. Lanet ve hastalık izi kalır.
      const ids = new Set(event.ids);
      let next = state;
      for (const c of Object.values(state.combatants)) {
        if (ids.has(c.id)) continue;
        next = dropEffects(next, c.id, (e) => ids.has(e.sourceId) && !e.lycanthropy && !e.vampir && !e.hastalik);
        const cur = next.combatants[c.id] as Combatant;
        const biten = (cur.conditionTimers ?? []).filter((t) => t.sourceId && ids.has(t.sourceId));
        if (biten.length) next = withCombatant(next, c.id, { conditionTimers: (cur.conditionTimers ?? []).filter((t) => !biten.includes(t)), conditions: cur.conditions.filter((x) => !biten.some((t) => t.condition === x)) });
      }
      for (const id of ids) {
        const c = next.combatants[id];
        if (!c) continue;
        const { grapple: _g, readied: _r, conditionTimers: _t, ...rest } = c;
        next = { ...next, combatants: { ...next.combatants, [id]: { ...rest, pos: null, offFloor: TESLIM_FLOOR, ...(c.pos ? { floorPos: c.pos } : {}), regenPending: false, concentration: null, conditions: [], effects: [], tempHp: 0 } } };
      }
      const zones = next.map?.zones;
      const kalan = zones?.filter((z) => !ids.has(z.casterId) || !!z.surface || !!z.bead);
      return kalan && kalan.length !== zones!.length ? { ...next, map: { ...(next.map as NonNullable<BattleState['map']>), zones: kalan } } : next;
    }
    case 'surrender_fate':
      return { ...state, teslimKarari: { choice: event.choice, zaman: event.zaman } };
    case 'possessed': {
      // Kuyruk K64a (sürüm 48): bedene etki (Incapacitated: ev sahibi kontrolü kaybeder), ele geçiren haritadan çekilir.
      const h = state.combatants[event.hostId];
      const g = state.combatants[event.possessorId];
      if (!h || !g) return state;
      const effect: ActiveEffect = { id: `possess:${g.id}`, name: event.label, sourceId: g.id, possessed: true, until: event.until,
        ...(event.incap ? { grants: ['Incapacitated'] } : {}) };
      const next = applyRaw(state, { type: 'effect_added', targetId: h.id, effect });
      return withCombatant(next, g.id, { pos: null, offFloor: POSSESS_FLOOR, floorPos: g.pos ?? undefined, possessing: h.id });
    }
    case 'possession_ended': {
      let next = state;
      const h = next.combatants[event.hostId];
      if (h) {
        if ((h.effects ?? []).some((e) => e.id === `possess:${event.possessorId}`)) {
          next = applyRaw(next, { type: 'effect_ended', targetId: h.id, effectId: `possess:${event.possessorId}`, name: event.label, reason: 'dispelled' });
        }
        const h2 = next.combatants[h.id] as Combatant;
        next = withCombatant(next, h.id, { possessionImmune: [...new Set([...(h2.possessionImmune ?? []), event.possessorId])] });
      }
      const g = next.combatants[event.possessorId];
      if (g?.possessing) {
        const { offFloor: _o, floorPos, possessing: _p, ...rest } = g;
        // Kuyruk K64b: sürgün edilen (Dismissal) ele geçiren haritaya dönmez.
        next = { ...next, combatants: { ...next.combatants, [g.id]: { ...rest, pos: g.exiled ? null : event.to ?? floorPos ?? null } as Combatant } };
      }
      return next;
    }
    case 'possession_resisted': {
      const h = state.combatants[event.hostId];
      return h ? withCombatant(state, h.id, { possessionImmune: [...new Set([...(h.possessionImmune ?? []), event.possessorId])] }) : state;
    }
    // Görev ZIHIN-ATLAMA-1 (sürüm 116): zihin atlama. Taraf değişimi reducer sonu `syncAllegiance`'ta (konak zihin atlayanın tarafı).
    case 'mind_jump': {
      const j = state.combatants[event.jumperId];
      if (!j) return state;
      if (event.acilis) {
        // Görev MORA-CUBBE-VE-DENGE (117+): açılış hamlesi zincire girmez, pencere açmaz; bonus eylem harcanır (sırası şimdiyse hemen,
        // yoksa 1. turdaki turunun başında).
        const now = state.order[state.turnIndex] === j.id;
        const zihin = { ...(j.zihin ?? {}), ...(event.success ? { konak: event.targetId } : {}), ...(now ? {} : { acilisBonus: event.round }) };
        return withCombatant(state, j.id, { zihin, ...(now ? { economy: { ...j.economy, bonus: true } } : {}) });
      }
      const prev = j.zihin?.zincir;
      const zincir = { round: event.round, n: (prev && prev.round === event.round ? prev.n : 0) + 1, kirik: !event.success };
      const next = withCombatant(state, j.id, { zihin: { ...(j.zihin ?? {}), ...(event.success ? { konak: event.targetId, pencere: true } : {}), zincir } });
      return event.success ? mindWindow(next, event.targetId) : next;
    }
    case 'mind_window': {
      const j = state.combatants[event.jumperId];
      return j ? mindWindow(withCombatant(state, j.id, { zihin: { ...(j.zihin ?? {}), pencere: true } }), event.hostId) : state;
    }
    case 'mind_returned': {
      const j = state.combatants[event.jumperId];
      if (!j) return state;
      const { konak: _k, pencere: _p, ...rest } = j.zihin ?? {};
      return withCombatant(state, j.id, { zihin: Object.keys(rest).length ? rest : undefined });
    }
    case 'battle_finished':
      return { ...state, status: 'finished', winner: event.winner };
    case 'dragon_woke':
      return withCombatant(state, event.actorId, { asleep: false });
    case 'condition_timer': {
      const c = state.combatants[event.targetId];
      if (!c) return state;
      return withCombatant(state, c.id, { conditionTimers: (c.conditionTimers ?? []).map((t) => (t.condition === event.condition ? { ...t, count: event.count } : t)) });
    }
    case 'condition_save':
      // Görev B95-B (97+): Grapple save'i yaptıran Rage'i uzatır (SRD 5.2.1 s. 29 "Force an enemy to make a saving throw").
      return event.by && sinif97On(state) ? refreshRage(state, event.by, event.targetId) : state;
    case 'stood_up': {
      const c = state.combatants[event.actorId];
      if (!c) return state;
      return withCombatant(state, c.id, { conditions: c.conditions.filter((x) => x !== 'Prone'), movementUsed: c.movementUsed + event.cost });
    }
    case 'grappled': {
      const c = state.combatants[event.targetId];
      if (!c) return state;
      const add = ['Grappled', ...(event.restrained ? ['Restrained'] : [])].filter((x) => !c.conditions.includes(x));
      return withCombatant(state, c.id, { conditions: [...c.conditions, ...add], grapple: { by: event.by, escapeDc: event.escapeDc, restrained: event.restrained } });
    }
    case 'grapple_ended': {
      const c = state.combatants[event.targetId];
      if (!c) return state;
      const drop = ['Grappled', ...(c.grapple?.restrained ? ['Restrained'] : [])];
      const { grapple: _g, ...rest } = c;
      return { ...state, combatants: { ...state.combatants, [c.id]: { ...rest, conditions: c.conditions.filter((x) => !drop.includes(x)) } } };
    }
    case 'grapple_escape':
    case 'dive_grab':
      return state;
    case 'condition_ended': {
      const c = state.combatants[event.targetId];
      if (!c) return state;
      return withCombatant(state, c.id, {
        conditions: c.conditions.filter((x) => x !== event.condition),
        conditionTimers: (c.conditionTimers ?? []).filter((t) => t.condition !== event.condition),
      });
    }
    case 'dragon_perception':
      return state;
    case 'rouse_roll':
      return withCombatant(state, event.actorId, { rouseTurn: event.turn, rouseHit: event.success });
    case 'hp_pool_created': case 'hp_pool_synced':
      return applyPoolEvent(state, event);
    case 'imza_kurulum': {
      const c = state.combatants[event.actorId];
      let st = c ? withCombatant(state, c.id, { ...(event.hidden ? { hidden: event.hidden } : {}), ...(event.ac !== undefined ? { ac: event.ac } : {}),
        ...(event.attacks ? { attacks: event.attacks } : {}), ...(event.kopya ?? {}) }) : state;
      if (event.objects?.length && st.map) {
        const lock = new Map(event.objects.map((o) => [o.objectId, o.lockDc]));
        st = { ...st, map: { ...st.map, objects: (st.map.objects ?? []).map((o) => (lock.has(o.id) ? { ...o, state: 'locked' as const, lockDc: lock.get(o.id) } : o)) } };
      }
      return st;
    }
  }
}

export function applyEvents(state: BattleState, events: BattleEvent[]): BattleState {
  return events.reduce(applyEvent, state);
}

/** Verilen ilk durumdan başlayıp tüm olayları uygulayarak durumu yeniden kurar. */
export function replay(events: BattleEvent[]): BattleState {
  const first = events[0];
  if (!first || first.type !== 'battle_started') {
    throw new Error('İlk olay battle_started olmalı');
  }
  return applyEvents(first.state, events.slice(1));
}

/**
 * `gorselId` alanı olmayan masumlar (Görev F ek'ten önceki kayıtlar) tohumlu varsayılan görünüme düşer;
 * baştan oynatma aynı sonucu verir.
 */
function withCivilianLooks(state: BattleState): BattleState {
  const missing = Object.values(state.combatants).filter((c) => c.civilian && !c.gorselId);
  if (missing.length === 0) return state;
  const combatants = { ...state.combatants };
  for (const c of missing) combatants[c.id] = withCivilianLook(c, defaultCivilianLook(Number(c.id.replace(/\D/g, '')) || 1));
  return { ...state, combatants };
}

/** Kuyruk MB2 (74+): binilen binek kontrollü olur: sırası binicinin hemen ardına, inisiyatifi binicininki; bu turda henüz oynamadıysa
 * hareketi ve ekonomisi tazelenir ve tur kancaları binicininkiyle çalışır (`ridTurn.hooks`). Geçerli savaşçı aynı kalır. */
function controlMount(state: BattleState, riderId: string, mountId: string): BattleState {
  const r = state.combatants[riderId];
  const m = state.combatants[mountId];
  if (!r || !m) return state;
  if (state.status !== 'active') return withCombatant(state, m.id, { controlledBy: r.id, initiative: r.initiative });
  const curId = state.order[state.turnIndex];
  const oldIdx = state.order.indexOf(m.id);
  const order = state.order.filter((id) => id !== m.id);
  order.splice(order.indexOf(r.id) + 1, 0, m.id);
  const turnIndex = curId !== undefined && order.includes(curId) ? order.indexOf(curId) : state.turnIndex;
  const already = m.ridTurn?.round === state.round;
  const fresh = !already && oldIdx > state.turnIndex;
  const patch: Partial<Combatant> = { controlledBy: r.id, initiative: r.initiative,
    ...(already ? {} : { ridTurn: { by: r.id, round: state.round, ...(fresh ? { hooks: true as const } : {}) } }),
    ...(fresh ? { movementUsed: 0, run: null, economy: { ...FRESH_ECONOMY, slotTurn: m.economy.slotTurn } } : {}) };
  return withCombatant({ ...state, order, turnIndex }, m.id, patch);
}

/**
 * Görev ZIHIN-ATLAMA-1 (116): zihin atlayanın konağı bir Attack eylemi ve hareketi için tazelenir (bonus eylem yok, tepki
 * olduğu gibi). Konağın kendi turu gelince ekonomisi yine `turn_ended`'de tazelenir.
 */
function mindWindow(state: BattleState, hostId: string): BattleState {
  const h = state.combatants[hostId];
  return h ? withCombatant(state, h.id, { movementUsed: 0, run: null, economy: { ...FRESH_ECONOMY, slotTurn: h.economy.slotTurn, reaction: h.economy.reaction, bonus: true } }) : state;
}

/** Kuyruk MB2 (74+): sırası gelen binicinin kontrollü bineği: hareketi ve ekonomisi tazelenir, bu turdaki sırası kullanılmış sayılır. */
function refreshControlledMounts(state: BattleState, riderId: string, round: number): BattleState {
  let next = state;
  for (const c of Object.values(state.combatants)) {
    if (c.controlledBy !== riderId || !controlledNow(next, c)) continue;
    next = withCombatant(next, c.id, { movementUsed: 0, run: null, economy: { ...FRESH_ECONOMY, slotTurn: c.economy.slotTurn }, ridTurn: { by: riderId, round, hooks: true } });
  }
  return next;
}

