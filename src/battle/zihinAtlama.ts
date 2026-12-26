/**
 * Görev ZIHIN-ATLAMA-1 (kural sürümü 116; DECISIONS.md "ZIHIN-ATLAMA-1"): zincirli zihin atlama. Davranış veriden: kâğıt bossun
 * profilinde `zihinAtlama` (`bossProfil.ts`; şema harita/belgeler/BOSS-PROFIL-SEMA.md). Kodda boss adı yok.
 *
 * - Komut `mind_jump` (eylemsiz, zihin atlayanın kendi turunda): başlangıç sırasında bir sonraki düşmana (`nextMindTarget`)
 *   `yetenek` save'i (DC `dc`). Başarısız: zihin ona geçer (`mind_jump` olayı), önceki konak serbest kalır (bağışıklık yok),
 *   zihin atlayanın bedeni boşalır (haritada kalır, hedef alınır, sırası atlanmaz). Başarılı: zincir bu tur kesilir, zihin
 *   olduğu yerde kalır (ilk denemede kendi bedeninde). Tur başına en çok `tavan` deneme (teknik güvenlik tavanı).
 * - Pencere: atlama anında ve zihin atlayanın her tur başında (zihni konaktaysa; `mind_window`) konağın bir Attack eylemi
 *   (Extra Attack dahil) ve hareketi tazelenir. Zihin atlayanın turunda konak yalnız `move` ve saldırı komutlarıyla, yalnız kendi
 *   (asıl) tarafındaki yaratıklara oynar (`zihinGate`); komutları zihin atlayanı yöneten verir.
 * - Konak: zihin atlayanın tarafına geçer (`allegiance.ts`), kendi sırası zihin atlayanı yönetenle oynanır (yalnız saldırı ve
 *   hareket komutları: `BODY_COMMANDS`), tarafını ayakta tutmaz (`winnerOf`; 175–176 tutar, son üyeyse her tur sonunda yeniden kurtarma
 *   atar: `tarafKilidi.ts`).
 * - Boş beden: yalnız `mind_jump` ve `end_turn`; tepki yok; her hasara bağışık, yalnız isabetli saldırının hasarı geçer
 *   (`zihinCore.ts` isabet kapsamı) ve `bos.kacinma` varsa bedenin save'i (tepki/kaynak harcamaz) başarıda hasarı önler.
 * - Dönüş (`mind_returned`): konak 0 HP/öldü/haritadan ayrıldı ya da zihin atlayanın bedeni düştü (komut sonu `zihinCleanup`).
 */
import { autoFailsStrDexSave, isIncapacitated } from '../rules/conditions';
import { resolveSave } from '../rules/attack';
import { rollTag, type Rng } from '../rules/dice';
import type { Ability } from '../rules/abilities';
import { homeSide } from './allegiance';
import { ZIHIN_TAVAN, type ZihinAtlama } from './bossProfil';
import { canControl, currentActorId, fail, finish, isIntangible, isTargetable, type CommandResult } from './common';
import { saveMode } from './durations';
import { saveDice } from './effectDice';
import { BODY_COMMANDS } from './possession';
import { possessedEffect } from './possessionCore';
import { registerAllyHit } from './reactionHooks';
import { registerTurnStart } from './turnHooks';
import { zihinAcilisOn, zihinOn } from './zihinSurum';
import { mindWardOn } from './zihinSiper';
import type { BattleEvent, BattleState, Combatant, Command, CommandContext } from './types';

import { DODGE_SAVE_SUFFIX, MIND_SAVE_LABEL } from './zihinCore';
export { isEmptyBody, mindJumperOf } from './zihinCore';

/** Savaşçının zihin atlama kuralı (116+, profilde; yoksa undefined). */
export function zihinSpecOf(state: Pick<BattleState, 'kuralSurumu'>, c: Combatant | undefined): ZihinAtlama | undefined {
  return c && zihinOn(state) ? c.bossProfil?.zihinAtlama : undefined;
}

/** Zihnin şu anki yeri: konak ya da (konak yoksa) kendi bedeni. */
const mindAt = (state: BattleState, j: Combatant): Combatant => (j.zihin?.konak ? state.combatants[j.zihin.konak] ?? j : j);

/** PfEG korunanı (herhangi bir büyücünün Protection from Evil and Good konsantrasyon hedefi). */
const pfegWarded = (state: BattleState, t: Combatant): boolean =>
  Object.values(state.combatants).some((c) => c.concentration?.spell === 'Protection from Evil and Good' && c.concentration.targetId === t.id);

/** Atlanabilir hedef mi (kural 6): zihin atlayanın düşmanı, ayakta, haritada, bağışık değil, korunmuyor, içinde olunmuyor. */
export function mindTargetProblem(state: BattleState, j: Combatant, t: Combatant): string | null {
  if (t.id === j.id || t.id === j.zihin?.konak) return 'zaten içinde';
  if (homeSide(t) === homeSide(j) || t.civilian) return 'düşman değil';
  if (t.hp <= 0 || t.life === 'dead' || !isTargetable(t) || isIntangible(t) || !t.pos) return 'ayakta değil';
  if (t.possessionImmune?.includes(j.id)) return 'bağışık';
  const siper = mindWardOn(state, t);
  if (siper) return siper;
  if (pfegWarded(state, t)) return 'Protection from Evil and Good';
  if (possessedEffect(t) || t.possessing) return 'ele geçirilmiş';
  if (Object.values(state.combatants).some((o) => o.id !== j.id && o.zihin?.konak === t.id && o.hp > 0)) return 'başka bir zihin içinde';
  return null;
}

/** Başlangıç sırasında zihnin bulunduğu yaratıktan sonraki ilk uygun düşman (sıra dolanır); yoksa undefined. */
export function nextMindTarget(state: BattleState, j: Combatant): Combatant | undefined {
  const from = state.order.indexOf(mindAt(state, j).id);
  const n = state.order.length;
  for (let k = 1; k <= n; k++) {
    const id = state.order[((from < 0 ? -1 : from) + k + n) % n];
    const t = id ? state.combatants[id] : undefined;
    if (t && !mindTargetProblem(state, j, t)) return t;
  }
  return undefined;
}

/** Save olayı (`save_resolved`; hasar yok). `actorId`: save'i isteyen. */
function saveEvent(state: BattleState, by: Combatant, t: Combatant, ability: Ability, dc: number, label: string, rng: Rng, noLr = false): { ev: BattleEvent; success: boolean } {
  const mode = saveMode('normal', t, ability, by, { genis: true });
  const autoFail = (ability === 'str' || ability === 'dex') && autoFailsStrDexSave(t.conditions);
  // Görev ZIHIN-ATLAMA-2: boş bedenin kaçınması Legendary Resistance'a kapalı (LR harcanmaz).
  const extra = saveDice(t, ability).filter((d) => !(noLr && d.resource === 'legendaryResistance'));
  const sv = resolveSave({ extra, modifier: t.saves[ability], dc, mode, ...(autoFail ? { autoFail: true } : {}) }, rollTag(rng, { by: t.id }));
  return {
    success: sv.success,
    ev: { type: 'save_resolved', actorId: by.id, targetId: t.id, label, ability, dc, mode, reasons: autoFail ? ['otomatik başarısız'] : [], d20: sv.d20?.rolls ?? [],
      natural: sv.d20?.kept ?? null, total: sv.total, success: sv.success, damageRolls: [], rawDamage: 0, appliedDamage: 0, damageType: '', damageNote: null,
      targetHpAfter: t.hp, effects: [], conditionsAdded: [], ...(sv.extra ? { bonusDice: sv.extra } : {}) } as BattleEvent,
  };
}

/** `mind_jump` komutu (çağıran sırayı ve yetkiyi denetledi). */
export function executeMindJump(state: BattleState, j: Combatant, rng: Rng): CommandResult {
  const spec = zihinSpecOf(state, j);
  if (!spec) return fail(`${j.name} zihin atlayamaz.`);
  const z = j.zihin?.zincir;
  const now = z && z.round === state.round ? z : undefined;
  if (now?.kirik) return fail(`${j.name}: zihin zinciri bu tur kesildi.`);
  const cap = spec.tavan ?? ZIHIN_TAVAN;
  if ((now?.n ?? 0) >= cap) return fail(`${j.name}: zihin atlama güvenlik tavanı (${cap} deneme/tur).`);
  const t = nextMindTarget(state, j);
  if (!t) return fail(`${j.name}: atlanacak zihin yok.`);
  const label = MIND_SAVE_LABEL;
  const sv = saveEvent(state, j, t, spec.yetenek, spec.dc, label, rng);
  return finish(state, [sv.ev, { type: 'mind_jump', jumperId: j.id, fromId: j.zihin?.konak ?? null, targetId: t.id, success: !sv.success, round: state.round, label }]);
}

/**
 * Görev MORA-CUBBE-VE-DENGE (kural sürümü 117; profilde `zihinAtlama.acilis`): açılış hamlesi. Savaş başlar başlamaz (`start_battle`
 * sonu, ilk turdan önce) zihin atlayan bonus eylemiyle inisiyatif sırasında ilk oynayacak uygun düşmana atlar: aynı save (`dc`,
 * `yetenek`; menzil/görüş şartı atlama kuralıyla aynı: yok). Uygun değilse sıradaki; kimse uygun değilse hamle yok. Bonus eylemi
 * olmayan (Incapacitated, 0 HP, haritada değil) atlamaz. Olay `mind_jump` `acilis: true`: zincir sayacına ve tavana girmez, pencere
 * açmaz; save tutarsa zihin bedeninde kalır, tutmazsa zihin konakta başlar (zincir ve boş beden kuralları aynen). Zar save atanın
 * (`rollTag` `by: hedef`): fiziksel zar kipinde oyuncudan istenir.
 */
export function mindOpeningEvents(state: BattleState, rng: Rng): BattleEvent[] {
  if (!zihinAcilisOn(state) || state.status !== 'active') return [];
  const out: BattleEvent[] = [];
  const n = state.order.length;
  for (const id of state.order) {
    const j = state.combatants[id];
    const spec = zihinSpecOf(state, j);
    if (!j || !spec?.acilis || j.hp <= 0 || j.life === 'dead' || !j.pos || j.zihin?.konak || isIncapacitated(j.conditions)) continue;
    let target: Combatant | undefined;
    for (let k = 0; k < n && !target; k++) {
      const t = state.combatants[state.order[(state.turnIndex + k) % n] ?? ''];
      if (t && !mindTargetProblem(state, j, t) && !out.some((e) => e.type === 'mind_jump' && e.success && e.targetId === t.id)) target = t;
    }
    if (!target) continue;
    const sv = saveEvent(state, j, target, spec.yetenek, spec.dc, MIND_SAVE_LABEL, rng);
    out.push(sv.ev, { type: 'mind_jump', jumperId: j.id, fromId: null, targetId: target.id, success: !sv.success, round: state.round, label: MIND_SAVE_LABEL, acilis: true });
  }
  return out;
}

/** Görev ZIHIN-ATLAMA-2: `mind_return` (çağıran sırayı ve yetkiyi denetledi): zihin konaktan bedenine döner. */
export function executeMindReturn(state: BattleState, j: Combatant): CommandResult {
  const hostId = j.zihin?.konak;
  if (!zihinSpecOf(state, j) || !hostId) return fail(`${j.name}: zihni bir konakta değil.`);
  return finish(state, [{ type: 'mind_returned', jumperId: j.id, hostId, reason: 'leave' }]);
}

/** Komut sonu: biten bağlar (konak 0 HP/öldü/haritadan ayrıldı; zihin atlayanın bedeni düştü). */
export function zihinCleanup(state: BattleState): BattleEvent[] {
  const out: BattleEvent[] = [];
  for (const j of Object.values(state.combatants)) {
    const hostId = j.zihin?.konak;
    if (!hostId) continue;
    const h = state.combatants[hostId];
    const reason = j.hp <= 0 || j.life === 'dead' ? 'down' : !h || h.hp <= 0 || h.life === 'dead' ? 'hp0' : h.offFloor || !isTargetable(h) ? 'gone' : null;
    if (reason) out.push({ type: 'mind_returned', jumperId: j.id, hostId, reason });
  }
  return out;
}

/** Bu yaratık şu an bir zihin atlayanın penceresindeki konak mı (zihin atlayanın turu, pencere açık)? */
function windowJumper(state: BattleState, actor: Combatant): Combatant | undefined {
  if (state.status !== 'active' || !zihinOn(state)) return undefined;
  const cur = state.combatants[state.order[state.turnIndex] ?? ''];
  return cur && cur.id !== actor.id && cur.zihin?.konak === actor.id && cur.zihin.pencere && cur.hp > 0 ? cur : undefined;
}

const WINDOW_COMMANDS = ['move', 'attack', 'monster_attack', 'multiattack'];

/**
 * Pencere kapısı: zihin atlayanın turunda konağın komutu. Uygulanmıyorsa null; uygulanıyorsa sıra dışı izin (`{}`) ya da hata.
 * Konak yalnız yürür ve saldırır; saldırı yalnız konağın asıl tarafındaki yaratıklara ("onun bir dostuna").
 */
export function zihinGate(state: BattleState, cmd: Command, ctx: CommandContext): { error: string } | Record<string, never> | null {
  if (!('actorId' in cmd)) return null;
  const actor = state.combatants[cmd.actorId];
  const j = actor ? windowJumper(state, actor) : undefined;
  if (!actor || !j) return null;
  if (!canControl(actor, ctx)) return { error: 'Bu savaşçıyı yönetme yetkin yok.' };
  if (!WINDOW_COMMANDS.includes(cmd.type)) return { error: `${actor.name}: zihnindeki ${j.name} yalnız yürür ve Attack eylemiyle saldırır.` };
  const ids = cmd.type === 'multiattack' ? [cmd.targetId, ...(cmd.plan ?? []).map((p) => (p as { targetId?: string }).targetId).filter((x): x is string => !!x)]
    : 'targetId' in cmd && typeof cmd.targetId === 'string' ? [cmd.targetId] : [];
  for (const id of ids) {
    const t = state.combatants[id];
    if (!t || t.id === actor.id || homeSide(t) !== homeSide(actor)) return { error: `${actor.name} yalnız kendi dostlarına saldırır (zihnindeki ${j.name}).` };
  }
  return {};
}

/** Komut sorunu: boş beden ve kendi turundaki konak (pencere `zihinGate`'te). */
export function zihinCommandProblem(state: BattleState, actor: Combatant, type: string): string | null {
  if (actor.zihin?.konak) return type === 'end_turn' || type === 'mind_jump' || type === 'mind_return' ? null : `${actor.name}: bedeni boş (zihni ${state.combatants[actor.zihin.konak]?.name ?? '?'} içinde).`;
  if (type === 'mind_jump') return null;
  const j = Object.values(state.combatants).find((o) => o.zihin?.konak === actor.id && o.hp > 0 && o.life !== 'dead');
  if (j && currentActorId(state) === actor.id && !BODY_COMMANDS.includes(type) && type !== 'end_turn') return `${actor.name}: zihnindeki ${j.name} yalnız saldırır ve hareket eder.`;
  return null;
}

// Tur başı: zihni konaktaysa konağın penceresi açılır (Attack eylemi + hareket).
registerTurnStart((state, id) => {
  const j = state.combatants[id];
  const hostId = j?.zihin?.konak;
  if (!j || !hostId || !zihinOn(state) || j.hp <= 0) return [];
  const h = state.combatants[hostId];
  return h && h.hp > 0 ? [{ type: 'mind_window', jumperId: j.id, hostId }] : [];
});

// Boş bedene isabet: bedenin kaçınma save'i (tepki/kaynak yok). Başarıda isabet hasarsız ıskaya döner.
registerAllyHit((state, hit, rng) => {
  const t = hit.target;
  if (!t.zihin?.konak || !zihinOn(state)) return null;
  const k = zihinSpecOf(state, t)?.bos?.kacinma;
  if (!k || (k.esya && !t.effects?.some((e) => e.id === `item:${k.esya}`))) return null;
  const name = k.esya ? (t.effects?.find((e) => e.id === `item:${k.esya}`)?.name ?? k.esya) : 'Boş beden';
  const sv = saveEvent(state, hit.attacker, t, k.yetenek, k.dc, `${name}${DODGE_SAVE_SUFFIX}`, rng, true);
  return sv.success ? { events: [sv.ev], name } : { events: [sv.ev], name, damage: hit.damage };
});
