/** Komut işleyicilerinin ortak parçaları: yetki kontrolü, sıra, savaşın bitişi. */
import { goalOutcome } from './goals';
import type { Spell, SpellMechanics } from '../data';
import { formatDice, parseDice } from '../rules/dice';
import { distance as hexDistance } from '../rules/hex';
import { isIncapacitated, speedZero } from '../rules/conditions';
import { applyEvents } from './reduce';
import { adjacent3D, k73bOn } from './adjacency';
import { globalRule } from './ruleControl';
import { controlConditions, isPossessedBody, POSSESS_FLOOR, possessorDisabled } from './possessionCore';
import { mountSkipsTurn } from './binekMb2';
import { mindJumperOf, zihinHitTarget } from './zihinCore';
import { tarafKilidiOn } from './tarafKilidiSurum';
import { ozgurUyeOn } from './s177Surum';
import { teslimOldu } from './teslimSurum';
import { homeSide, yonetenEtki } from './allegiance';
import { metinDuzelt2On } from './metinDuzelt2Surum';
import { nefsRuh } from './nefsSurum';
import { gucKimligi, gucOf } from './katalog109Data';
import type { BattleEvent, BattleState, Combatant, CommandContext } from './types';

export interface Failure {
  ok: false;
  error: string;
}
export type CommandResult = { ok: true; state: BattleState; events: BattleEvent[] } | Failure;

export const fail = (error: string): Failure => ({ ok: false, error });

/** Bu kişi bu savaşçıyı yönetebilir mi? GM yalnızca düşmanları, oyuncu yalnızca kendi karakterini. */
export function canControl(c: Combatant, ctx: CommandContext): boolean {
  // Görev TEMIZLIK-DND B (137): kılık değiştirmiş düşmanı (Eski Dost, `sahteDost`) Game Master yönetir.
  if (c.side === 'enemies' || c.civilian || c.effects?.some((e) => e.sahteDost)) return ctx.isGm;
  return ctx.playerId !== null && c.ownerId === ctx.playerId;
}

export function currentActorId(state: BattleState): string {
  const id = state.order[state.turnIndex];
  if (!id) throw new Error('Sıra boş');
  return id;
}

/** Sıradaki ayakta yaratığı bulur; sıranın sonuna gelince tur sayısını artırır. */
export function nextActor(state: BattleState): { id: string; round: number; reflex?: number } {
  // Kuyruk 19 (Time Stop): büyücü ek turlarını art arda oynar.
  const ts = state.timeStop;
  if (ts && ts.left > 0 && state.order[state.turnIndex] === ts.actorId && (state.combatants[ts.actorId]?.hp ?? 0) > 0) return { id: ts.actorId, round: state.round };
  const plain = nextActorPlain(state);
  // Görev KATALOG-GUC-TAM (109+; Out-of-Time Storm): her turda ikinci oyun (`k109.secondInit`), Thief's Reflexes'in yansıma yoluyla.
  const second = secondTurnOf(state, plain);
  if (second) return second;
  // Kuyruk 19 (11–20): Thief's Reflexes (Thief 17): ilk turda ikinci tur, inisiyatif − 10'da (`featuresK19`). Sıra, yansıma turundan sonra kaldığı yerden sürer (`reflexResume`).
  if (state.round !== 1) return plain;
  const nextInit = plain.round > 1 ? -Infinity : state.combatants[plain.id]?.initiative ?? -Infinity;
  const at = state.reflexResume ?? state.turnIndex;
  for (let i = 0; i <= at && i < state.order.length; i++) {
    const t = state.combatants[state.order[i] as string];
    if (!t || !globalRule(state, 'featuresK19') || !t.traits?.includes('thiefs-reflexes') || t.hp <= 0 || teslimOldu(t) || state.reflexDone?.includes(t.id)) continue;
    if (t.initiative - 10 >= nextInit) {
      const resume = plain.round > 1 ? state.order.length - 1 : state.order.indexOf(plain.id) - 1;
      return { id: t.id, round: 1, reflex: resume };
    }
  }
  return plain;
}

/** Görev KATALOG-GUC-TAM (109+): bu turda ikinci oyununa gelen yaratık (ilk turu bu turda oynanmış, inisiyatifi sıradakinden düşük değil). */
function secondTurnOf(state: BattleState, plain: { id: string; round: number }): { id: string; round: number; reflex: number } | null {
  if ((state.kuralSurumu ?? 1) < 109) return null;
  const nextInit = plain.round > state.round ? -Infinity : state.combatants[plain.id]?.initiative ?? -Infinity;
  const at = state.reflexResume ?? state.turnIndex;
  for (let i = 0; i <= at && i < state.order.length; i++) {
    const t = state.combatants[state.order[i] as string];
    const sec = t?.effects?.find((e) => e.k109?.secondInit !== undefined)?.k109?.secondInit;
    if (!t || sec === undefined || t.hp <= 0 || t.summon?.gone) continue;
    if ((state.reflexDone ?? []).filter((x) => x === t.id).length >= state.round) continue;
    if (sec >= nextInit && t.initiative > sec) return { id: t.id, round: state.round, reflex: plain.round > state.round ? state.order.length - 1 : state.order.indexOf(plain.id) - 1 };
  }
  return null;
}

function nextActorPlain(state: BattleState): { id: string; round: number } {
  const n = state.order.length;
  let index = state.reflexResume ?? state.turnIndex;
  let round = state.round;
  for (let step = 0; step < n; step++) {
    index += 1;
    if (index >= n) {
      index = 0;
      round += 1;
    }
    const id = state.order[index];
    const c = id ? state.combatants[id] : undefined;
    // CILA: sahibinin bonus eylemiyle taşınan çağrının (Flaming Sphere, ruh sürüsü) kendi turu yok.
    // Kuyruk MB2 (74+): kontrollü binek (ya da bu turdaki sırası binicinin turunda kullanılmış binek) kendi turunu almaz.
    // Görev MALEK-CAGIRMA (185+): boss profilinin çağırdığı yaratık belirdiği tur oynamaz.
    if (id && c && !c.summon?.ownerBonus && c.summon?.bekle !== round && !c.offFloor && (c.hp > 0 || c.regenPending || c.life === 'dying') && !mountSkipsTurn(state, c, round)) return { id, round };
  }
  return { id: currentActorId(state), round };
}

/** Hayatta kalan masum sayısı (masumları koru). */
export function civiliansAlive(state: BattleState): number {
  return Object.values(state.combatants).filter((c) => c.civilian && c.hp > 0).length;
}

/**
 * Görev METIN-DUZELT PR B (201+): Rebirth from Ashes'ını henüz kullanmamış yaratık (Cosmic Phoenix) 0 HP'de tarafını tutar; yoksa
 * son düşman olduğunda savaş, yumurtası doğmadan bitiyordu. Yeniden doğuş komutun sonunda işler, sonrasını yumurtanın kendisi tutar.
 */
const doguyor = (state: BattleState, c: Combatant): boolean =>
  c.hp <= 0 && !!state.map && !!c.pos && metinDuzelt2On(state) && !c.traitTurns?.['k109:rebirth'] && !!gucOf(state, gucKimligi(c))?.ozel?.rebirth;

/** Asıl tarafını ayakta tutan üye mi (`winnerOf`; TARAF-KILIDI aynı üyeleri sayar)? */
export const tarafiTutar = (state: BattleState, c: Combatant): boolean =>
  !c.civilian && !c.summon && !c.yoldas?.ayaktaTutmaz && (!c.offFloor || c.offFloor === POSSESS_FLOOR) && !isPossessedBody(c)
  // Görev ZIHIN-ATLAMA-1 (116): zihninde bir zihin atlayan olan konak tarafını ayakta tutmaz (ele geçirilmiş beden gibi).
  // Görev TARAF-KILIDI (175–176): tutar; savaş hemen bitmez, konak her tur sonunda yeniden kurtarma atar.
  && (tarafKilidiOn(state) || !mindJumperOf(state, c)) && !(c.asleep && !c.group) && (c.hp > 0 || !!c.regenPending || doguyor(state, c))
  // KARAR101 (101+, SRD Knocking Out): bayıltılan (1 HP, Unconscious) yenilmiş sayılır (SRD savaş sonunu tanımlamıyor; karar).
  && !c.knockedOut
  // OZGUR-UYE (177+, kullanıcı kararı): karşı tarafın yönettiği üye (Dominate, Charm Person, canavar ve paket yönetimi) tarafını ayakta tutmaz.
  && !(ozgurUyeOn(state) && c.effects?.some((e) => e.dominate) && yonetenEtki(state, c));

/** Savaş, kaybedenin ayaktaki bütün üyeleri karşı tarafın yönetiminde olduğu için mi bitti (177+; günlük ve sonuç ekranı "Ayakta özgür üye kalmadı"). */
export function ozgurUyesizBitti(state: BattleState): boolean {
  if (!ozgurUyeOn(state) || state.status !== 'finished' || !state.winner) return false;
  const kaybeden = Object.values(state.combatants).filter((c) => homeSide(c) !== state.winner);
  return !kaybeden.some((c) => tarafiTutar(state, c)) && kaybeden.some((c) => !c.civilian && !c.summon && c.hp > 0 && (!!mindJumperOf(state, c) || !!yonetenEtki(state, c)));
}

/**
 * Bir taraf tamamen düştüyse kazananı döndürür. Masumlar partiyi ayakta tutmaz. Masumların
 * ölümü bilgi amaçlıdır (GM hikâyede işler); yalnızca GM'in açtığı sıkı kuralda hayatta kalan
 * masum gerekenin altına düşünce düşmanlar kazanır.
 */
export function winnerOf(state: BattleState): 'party' | 'enemies' | null {
  // Uyuyan ejderha: uyanık düşmanlar yenilince parti kazanır (ejderha uyurken sıvışılır). Çağrılmış yaratıklar
  // (Görev R3) tarafı ayakta tutmaz. Uyuyan grup üyesi (Görev S4) ayakta sayılır: uyanabilir.
  const alive = (side: 'party' | 'enemies') =>
    Object.values(state.combatants).some((c) => (c.allegiance?.side ?? c.side) === side && tarafiTutar(state, c));
  const objective = state.map?.objective;
  if (objective?.strict && civiliansAlive(state) < objective.needed) return 'enemies';
  // Görev S3: hedefler (varsa) önce; düşmanların hepsi düşünce yine parti kazanır, parti düşünce düşman.
  if (state.goals) { const g = goalOutcome(state); if (g) return g; }
  if (!alive('enemies')) return 'party';
  if (!alive('party')) return 'enemies';
  return null;
}

/** Hedef alınabilir mi? Ayakta olan veya yenilenmeyi bekleyen yaratık. */
/** Görev B2: dokunulamaz çağrı (Flaming Sphere, ruh sürüsü): hedef alınmaz, alanlardan etkilenmez, geçişi engellemez. */
export const isIntangible = (c: Combatant | undefined): boolean => !!c?.summon?.intangible && !c.summon.gone;

export function isTargetable(c: Combatant): boolean {
  // Kuyruk 18 H4: başka kattaki savaşçı.
  if (c.offFloor) return false;
  // Görev WIZARD: Blink ile Ethereal'deki yaratık hedef alınamaz.
  if (c.effects?.some((e) => e.ethereal)) return false;
  // Görev WS92 (92+ işareti): yutanın midesindeki yaratık dışarıdan hedef alınmaz, hücre kaplamaz (Total Cover).
  if (c.effects?.some((e) => e.swallowedBy && e.swallow?.inside)) return false;
  // Görev EMMARE-KAMILE (233+): çıplak ruh hedef alınmaz.
  if (nefsRuh(c)) return false;
  return c.hp > 0 || c.regenPending || c.life === 'dying' || c.life === 'stable';
}

/** Sırası gelen, ayakta ve yönetebildiğin bir savaşçı mı? Aksiyon gerekiyorsa aksiyon yapabilmeli. */
export function checkActor(
  state: BattleState,
  actorId: string,
  ctx: CommandContext,
  needsAction: boolean,
  outOfTurn = false,
  /** Yalnızca hareket (yürü, atla, kalk): Incapacitated ama hızı 0 olmayan yapabilir (Görev H). */
  moveOnly = false,
): { ok: true; actor: Combatant } | Failure {
  if (state.status !== 'active') return fail('Savaş bitti.');
  const actor = state.combatants[actorId];
  if (!actor) return fail('Savaşçı bulunamadı.');
  if (!canControl(actor, ctx)) return fail('Bu savaşçıyı yönetme yetkin yok.');
  if (!outOfTurn && currentActorId(state) !== actor.id) return fail('Sıra bu savaşçıda değil.');
  // Kendi turunda düşen (alev, tuzak) savaşçının turu yine bitirilebilir; başka bir şey yapamaz.
  if (actor.hp <= 0 && needsAction) return fail('Bu savaşçı ayakta değil.');
  if (needsAction && moveOnly && speedZero(actor.conditions)) return fail(`Hareket edemiyor: hızı 0 (${actor.conditions.join(', ')}).`);
  // Kuyruk K64a: ele geçirilmiş bedeni ele geçiren yönetir (ev sahibinin Incapacitated'ı eylemi engellemez).
  // Kuyruk K64b: bedeni yöneten ele geçiren Incapacitated ise (Turn Undead) beden ne eylem ne hareket yapar.
  if (needsAction && possessorDisabled(state, actor, isIncapacitated)) return fail(`Aksiyon yapamaz: ${actor.name} bedenini yöneten etkisiz.`);
  if (needsAction && isIncapacitated(controlConditions(actor)) && !moveOnly) {
    return fail(`Aksiyon yapamaz: ${actor.conditions.join(', ')}`);
  }
  return { ok: true, actor };
}

/** Kuyruk S1: kaybeden tarafın ayakta kalanları haritadan ayrıldı mı (Plane Shift). */
export const retreatedLoser = (state: BattleState, winner: 'party' | 'enemies'): boolean =>
  Object.values(state.combatants).some((c) => c.offFloor === 'duzlem' && (c.allegiance?.side ?? c.side) !== winner && c.hp > 0);

/** Olayları uygular, savaş bittiyse "battle_finished" olayını da ekler. */
export function finish(state: BattleState, events: BattleEvent[]): CommandResult {
  let next = applyEvents(state, events);
  const winner = winnerOf(next);
  if (winner) {
    const done: BattleEvent = { type: 'battle_finished', winner, ...(retreatedLoser(next, winner) ? { retreat: true } : {}) };
    events.push(done);
    next = applyEvents(next, [done]);
  }
  return { ok: true, state: next, events };
}

/** Uygulanan yukarı slot etkisinde ek zar sayısı: büyü seviyesinin üstündeki her slot seviyesi için `upcast.dice`. */
/**
 * Görev K9b: büyünün yukarı slottaki biçimi: alan yarıçapı (`radiusFt`), patlama zarı (`burstDice`), güçlendirme bonusu
 * eşikleri (`bonusBySlot`), süre ve konsantrasyon eşikleri (`durationBySlot`). Uygulanmayan (`applied` değil) ya da
 * temel slotta aynı büyü döner. Zar artışı (`dice`) `upcastDiceCount` ile ayrı.
 */
export function atSlot(spell: Spell, slotLevel: number | null | undefined): Spell {
  const up = spell.mechanics.upcast;
  const level = slotLevel ?? spell.level;
  const above = Math.max(0, level - spell.level);
  if (!up?.applied || above === 0) return spell;
  const atLeast = <T>(table: Record<string, T> | undefined): T | undefined =>
    Object.entries(table ?? {}).filter(([k]) => level >= Number(k)).sort((a, b) => Number(a[0]) - Number(b[0])).pop()?.[1];
  let s = spell;
  if (up.radiusFt && s.area) s = { ...s, area: { ...s.area, sizeFt: s.area.sizeFt + up.radiusFt * above } };
  if (up.burstDice && s.mechanics.burst) {
    const b = parseDice(s.mechanics.burst.damage);
    const u = parseDice(up.burstDice);
    s = { ...s, mechanics: { ...s.mechanics, burst: { ...s.mechanics.burst, damage: formatDice(b.count + u.count * above, b.sides, b.bonus) } } };
  }
  const bonus = atLeast(up.bonusBySlot);
  if (bonus !== undefined && s.mechanics.selfBuff) {
    s = { ...s, mechanics: { ...s.mechanics, selfBuff: { ...s.mechanics.selfBuff, attackBonus: bonus, damageBonus: bonus } } };
  }
  const dur = atLeast(up.durationBySlot);
  if (dur && s.mechanics.effect) {
    s = { ...s, ...(dur.concentration === false ? { concentration: false } : {}), mechanics: { ...s.mechanics, effect: { ...s.mechanics.effect, rounds: dur.rounds } } };
  }
  return s;
}

export function upcastDiceCount(m: SpellMechanics, levelsAbove: number): number {
  if (!m.upcast?.applied || !m.upcast.dice || levelsAbove <= 0) return 0;
  return parseDice(m.upcast.dice).count * levelsAbove;
}

/**
 * Saldıran hedefin 5 ft içinde mi (Paralyzed/Unconscious otomatik kritiği; Görev H): haritada bitişik altıgen,
 * haritasız savaşta yakın dövüş saldırısı. Kuyruk K73b (sürüm 63+): 3B bitişiklik (`adjacency.ts` `adjacent3D`: dikey bant
 * aralığı ve döşeme dahil).
 */
export function withinFiveFt(state: BattleState, a: Combatant, b: Combatant, melee: boolean): boolean {
  if (state.map && k73bOn(state)) return adjacent3D(state, a, b);
  if (state.map) return !!a.pos && !!b.pos && hexDistance(a.pos, b.pos) <= 1;
  return melee;
}

/**
 * Hasar profili (direnç, bağışıklık, zafiyet): savaşçının kendi listeleri ve süren etkilerin dirençleri (Görev B1:
 * Protection from Energy, Gaseous Form). Hasar ayarlamanın tek yolu (`adjustDamage` çağıranlar).
 */
/** Görev HEX-TAKIM (214): süren etkinin kırdığı dirençler. */
export const kirikDirenc = (t: Pick<Combatant, 'effects'>): string[] => (t.effects ?? []).flatMap((e) => e.direncKirar ?? []);
const SEALED_IMMUNE = ['acid', 'bludgeoning', 'cold', 'fire', 'force', 'lightning', 'necrotic', 'piercing', 'poison', 'psychic', 'radiant', 'slashing', 'thunder'];
export function damageProfile(t: Combatant): { resistances: string[]; immunities: string[]; vulnerabilities: string[]; absorb?: string[]; srdOrder?: boolean; immuneAll?: boolean } {
  // Görev ZIHIN-ATLAMA-1 (sürüm 116): boş beden (zihni konakta) her hasara bağışık; yalnız isabetli saldırının hasarı geçer
  // (saldırı çözücüsünün isabet kapsamı, `zihinCore.ts`).
  if (t.zihin?.konak && zihinHitTarget() !== t.id) return { resistances: t.resistances, immunities: [...SEALED_IMMUNE], vulnerabilities: [], immuneAll: true };
  // GENEL96 (sürüm 96+, `srd96` işareti; SRD 5.2.1 s. 186 Petrified "Resist Damage. You have Resistance to all damage").
  const stone = t.srd96 && t.conditions.includes('Petrified') ? SEALED_IMMUNE : [];
  const extra = [...(t.effects ?? []).flatMap((e) => e.resist ?? []), ...(t.auraResist ?? []), ...stone];
  // Görev HEX-TAKIM (214): sarmalın akıttığı türe direnç sayılmaz.
  const kirik = kirikDirenc(t);
  const direnc = extra.length ? [...new Set([...t.resistances, ...extra])] : t.resistances;
  // K17 G1: Resilient Sphere: kürenin içindeki yaratık hasar almaz (SRD 5.2.1: dışarıdan gelen saldırı ve etkiler).
  if (t.effects?.some((e) => e.sealed)) return { resistances: t.resistances, immunities: [...SEALED_IMMUNE], vulnerabilities: [] };
  return {
    // GENEL96 (s. 17 Order of Application): direnç, sonra zayıflık.
    ...(t.srd96 ? { srdOrder: true } : {}),
    resistances: kirik.length ? direnc.filter((x) => !kirik.includes(x)) : direnc,
    // Kuyruk 19 (Mind Blank): süren etkinin hasar bağışıklığı.
    immunities: t.effects?.some((e) => e.immuneDamage?.length) ? [...new Set([...t.immunities, ...(t.effects ?? []).flatMap((e) => e.immuneDamage ?? [])])] : t.immunities,
    // Kuyruk 19: Armor of Vulnerability (eşya etkisi `vulnerable`).
    vulnerabilities: t.effects?.some((e) => e.vulnerable?.length) ? [...new Set([...t.vulnerabilities, ...(t.effects ?? []).flatMap((e) => e.vulnerable ?? [])])] : t.vulnerabilities,
    // Kuyruk 19 (srdK19 canavar yetenekleri): emilen hasar türleri (iyileştirir).
    ...(t.effects?.some((e) => e.absorb?.length) ? { absorb: (t.effects ?? []).flatMap((e) => e.absorb ?? []) } : {}),
    // Görev KATALOG-GUC-TAM D: yuvadaki Çatlak Element Taşı (türe sabit −3; aynı türde en büyüğü).
    // Görev YAKINDA-SIFIR (136 verisi): eksi değer (eşya bedeli) her hasara eklenir; eksiler toplanır, artılardan en büyüğüyle birleşir.
    ...(t.effects?.some((e) => e.k109?.flatReduce) ? { flat: ((): Record<string, number> => {
      const pos: Record<string, number> = {};
      const neg: Record<string, number> = {};
      for (const e of t.effects ?? []) for (const [k, v] of Object.entries(e.k109?.flatReduce ?? {})) {
        if (v < 0) neg[k] = (neg[k] ?? 0) + v; else pos[k] = Math.max(pos[k] ?? 0, v);
      }
      const out = { ...pos };
      for (const [k, v] of Object.entries(neg)) out[k] = (out[k] ?? 0) + v;
      return out;
    })() } : {}),
  };
}
