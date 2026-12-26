/**
 * Hazırla (Ready) eylemi, SRD 5.2.1 s.186–187 (kural sürümü 90; `readySurum.ts`). Yan etkisiz.
 *
 * - Komut `ready`: kendi turunda eylem (`economy.ts`). Algılanabilir bir tetik (`data/hazirla.json`) ve yanıt seçilir:
 *   tek saldırı (Extra Attack yalnız kendi turunda: s.48), hızın kadar hareket ya da hazırlanan büyü.
 * - Büyü (R2): döküm süresi eylem olmalı; slot hazırlarken harcanır ve tetik gelmezse geri gelmez; tutmak konsantrasyon
 *   ister (`ready:<büyü>` adıyla); konsantrasyon bozulursa büyü etkisiz dağılır. Hedef salınırken seçilir (tepki sorusu).
 *   Konsantrasyonlu büyü salınınca kendi konsantrasyonu tutmanın yerini alır (tek konsantrasyon).
 * - Tetik olunca, tetik bittikten hemen sonra tepkiyle yanıt verilir ya da tetik yok sayılır (karar `askReaction`).
 *   Tepki hakkı fırsat saldırısıyla ortak (`canReact`/`reactionUsed`); önce tetiklenen harcar.
 * - Hazırlık sonraki turunun başında biter (`ready_lapsed`); Incapacitated, düşme, haritadan ayrılma ve tutma
 *   konsantrasyonunun bozulması da bitirir.
 * - Time Stop sürerken başkasının hazırlığı tetiklenmez ("no time passes for other creatures").
 * - Yapay zekâ Ready kullanmaz (bu sürümde).
 */
import { konsantreEngeli } from './yaratik201';
import { sinif97On } from './sinif97Surum';
import { karar104On } from './karar104Surum';
import { cunningProblem } from './classTraits';
import { spells } from '../data';
import hazirla from '../../data/hazirla.json';
import { distance, isInside, sameHex, type Offset } from '../rules/hex';
import { askReaction, firstAnswer, type ReactionOption } from '../rules/reactionChoice';
import { isIncapacitated } from '../rules/conditions';
import { genel96On } from './genel96Surum';
import type { Rng } from '../rules/dice';
import { fail, finish, isTargetable, type CommandResult } from './common';
import { turnKey } from './economy';
import { meleeOf, weaponAttackEvents, withPos } from './features';
import { hiddenTo } from './k74Surum';
import { canSee } from './maprules';
import { monsterAttackEvents } from './monsters';
import { executeMove } from './movement';
import { korumaBuyuyuSorar, korumaliVurus, korumaOf } from './korumaVurus';
import { checkReach, monsterAttackReach, optionReach } from './range';
import { canReact, feetBetween, reactionUsed } from './reactions';
import { registerAfterAttack } from './reactionHooks';
import { readyOn } from './readySurum';
import { hazirla186On } from './hazirla186Surum';
import { dusendeIsler, dusenDost, hedefSec, kendiTarafaDegen, OLCUM, type Secim } from './hazirlaHedef';
import { hedefIster, sozHedefProblem } from './hedefSor';
import { applyEvents } from './reduce';
import { spendSlot } from './slots';
import { registerAfterStep, registerCommandEnd, registerTurnStart } from './turnHooks';
import type { AttackOption, BattleEvent, BattleState, Combatant, Command, ReadiedAction, ReadyResponse } from './types';
import { moduleSlots } from './moduleHooks';

export type ReadyEventKind = 'adim' | 'saldiri' | 'buyu' | 'hareketBitti';
export interface ReadyTriggerDef {
  id: string; olay: ReadyEventKind; kosul: 'erisim' | 'altigen' | 'mesafe' | 'herhangi' | 'dost' | 'bana';
  mesafeFt?: number; ad: { tr: string; en: string };
}
export const READY_TRIGGERS = hazirla.tetikler as ReadyTriggerDef[];
export const READY_RESPONSES = hazirla.yanitlar as Array<{ id: ReadyResponse['kind']; ad: { tr: string; en: string }; surum?: number }>;
/** Bu savaşın kural sürümünde seçilebilen yanıtlar (veride `surum`: KARAR104-KALAN A9 yanıtları 104+). */
export const readyResponsesFor = (state: Pick<BattleState, 'kuralSurumu'>) => READY_RESPONSES.filter((r) => (r.surum ?? 0) <= (state.kuralSurumu ?? 1));
/** Görev KARAR104-KALAN A9: eylem yanıtları (Dash dışında hareketsiz). */
const ACTION_KINDS = ['dash', 'disengage', 'dodge', 'help', 'hide', 'utilize'] as const;
export const readyTrigger = (id: string): ReadyTriggerDef | undefined => READY_TRIGGERS.find((t) => t.id === id);

/** Tutulan büyünün konsantrasyon adı. */
export const holdName = (spellName: string): string => `ready:${spellName}`;
/** Tutulan büyü hâlâ tutuluyor mu (konsantrasyon bozulmadı). */
const holdIntact = (c: Combatant): boolean =>
  c.readied?.response.kind !== 'spell' || c.concentration?.spell === holdName(c.readied.response.spellName);

/** Büyü salma (iç komut) için komut yürütücüsü: `commands.ts` yüklenirken kaydeder; kayıt yaprak modülde (`moduleHooks.ts`). */
export { registerReadyCast } from './moduleHooks';
const castExecOf = () => moduleSlots.readyCast;

const DRY: Rng = () => 0.5;
const ACTION_LABEL: Record<string, string> = { dash: 'Dash', disengage: 'Disengage', dodge: 'Kaçın (Dodge)', help: 'Yardım (Help)', hide: 'Gizlen (Hide)', utilize: 'Utilize' };
const responseLabel = (r: ReadyResponse): string =>
  r.kind === 'attack' ? `saldırı (${r.option?.label ?? 'canavar saldırısı'})` : r.kind === 'move' ? 'hareket' : r.kind === 'spell' ? `büyü (${r.spellName})` : ACTION_LABEL[r.kind] ?? r.kind;

// ---------------------------------------------------------------- komut

/** Hazırlığın neden kurulamadığı (yoksa null): sürüm, harita, tetik, yanıt. Kapılar (sıra, eylem, Incapacitated, binek, beden) `commands.ts`'te. */
export function readyProblem(state: BattleState, actor: Combatant, cmd: Extract<Command, { type: 'ready' }>): string | null {
  if (!readyOn(state)) return 'Hazırla bu savaşta yok (savaş eski kurallarla başladı).';
  if (!state.map || !actor.pos) return 'Hazırla yalnızca haritalı savaşta.';
  if (actor.offFloor) return `${actor.name} haritada değil: hazırlanamaz.`;
  if (actor.readied) return 'Zaten hazırlanmış bir eylem var.';
  const t = readyTrigger(cmd.trigger);
  if (!t) return `Bilinmeyen tetik: ${cmd.trigger}.`;
  const size = { cols: state.map.tiles[0]?.length ?? 0, rows: state.map.tiles.length };
  if (t.kosul === 'altigen' && (!cmd.hex || !isInside(cmd.hex, size))) return 'Tetik altıgenini seç.';
  if (cmd.sourceId) {
    const s = state.combatants[cmd.sourceId];
    if (!s || s.side === actor.side) return 'Tetikleyen bir düşman olmalı.';
  }
  const r = cmd.response;
  if (r.kind === 'attack') {
    if (r.option) {
      if (!actor.weaponOptions.some((o) => o.label === r.option?.label)) return 'Bu saldırı seçeneği yok.';
    } else {
      const a = actor.attacks[r.attackIndex ?? -1];
      if (!a || a.save || !a.damageDice) return 'Bu saldırı hazırlanamaz.';
    }
    if (actor.effects?.some((e) => e.noAttack)) return 'Bu durumda saldırı hazırlanamaz.';
    // Görev B95-B (97+): hazırlanan saldırının Cunning Strike seçenekleri (Sneak Attack verirse uygulanır).
    if (r.cunning?.length) {
      if (!sinif97On(state) || !r.option) return 'Bu saldırıda Cunning Strike hazırlanamaz.';
      const bad = cunningProblem(actor, r.cunning);
      if (bad) return bad;
    }
  } else if ((ACTION_KINDS as readonly string[]).includes(r.kind)) {
    // Görev KARAR104-KALAN A9 (104+): eylem yanıtları.
    if (!karar104On(state)) return 'Bu yanıt bu savaşta yok (savaş eski kurallarla başladı).';
    if (r.kind === 'dash' && (!isInside(r.to, size) || sameHex(r.to, actor.pos))) return 'Hareket hedefini seç.';
    if (r.kind === 'utilize' && !state.map.objects?.some((o) => o.id === r.objectId)) return 'Kullanılacak nesneyi seç.';
  } else if (r.kind === 'move') {
    if (!isInside(r.to, size) || sameHex(r.to, actor.pos)) return 'Hareket hedefini seç.';
  } else if (r.kind === 'spell') {
    const sp = spells.find((s) => s.name === r.spellName);
    if (!sp) return `Büyü bulunamadı: ${r.spellName}`;
    if (!actor.spellNames.includes(sp.name)) return 'Bu büyüyü bilmiyor.';
    // SRD 5.2.1 s.186: hazırlanan büyünün döküm süresi bir eylem olmalı.
    if (sp.castingTime !== 'action') return `${sp.name} hazırlanamaz: döküm süresi eylem olmalı.`;
    if (actor.shape && !actor.traits?.includes('beast-spells')) return 'Wild Shape biçiminde büyü hazırlanamaz.';
    if (actor.rage) return 'Rage sürerken büyü hazırlanamaz (konsantrasyon sürdürülemez).';
    // Görev METIN-DUZELT PR B (201+): hazırlanan büyüyü tutmak da konsantrasyon ister.
    const kesik = konsantreEngeli(state, actor);
    if (kesik) return `${kesik.name}: konsantrasyon isteyen büyü yapılamaz.`;
  }
  return null;
}

/** `ready` komutu (eylem ekonomisi ve sıra denetimi `execute`/`executeCommand`'de). */
export function executeReady(state: BattleState, actor: Combatant, cmd: Extract<Command, { type: 'ready' }>): CommandResult {
  const problem = readyProblem(state, actor, cmd);
  if (problem) return fail(problem);
  const events: BattleEvent[] = [];
  let response: ReadyResponse = cmd.response;
  if (response.kind === 'attack' && response.option) {
    const own = actor.weaponOptions.find((o) => o.label === (response as { option: AttackOption }).option.label) as AttackOption;
    response = { kind: 'attack', option: own, ...(response.cunning?.length ? { cunning: response.cunning } : {}) };
  }
  if (response.kind === 'spell') {
    const sp = spells.find((s) => s.name === (response as { spellName: string }).spellName)!;
    // Slot hemen harcanır (tetik gelmezse geri gelmez); tutmak konsantrasyon ister.
    const slot = spendSlot(actor, sp.level, response.slotLevel ?? undefined, sp.name);
    if (!slot.ok) return slot;
    events.push(...slot.events);
    response = { kind: 'spell', spellName: sp.name, slotLevel: slot.slotLevel };
    events.push({ type: 'concentration_started', actorId: actor.id, spell: holdName(sp.name), slotLevel: slot.slotLevel ?? 0, turn: turnKey(state) });
  }
  const t = readyTrigger(cmd.trigger)!;
  const readied: ReadiedAction = {
    trigger: t.id, response, round: state.round,
    ...(cmd.sourceId ? { sourceId: cmd.sourceId } : {}), ...(cmd.hex ? { hex: cmd.hex } : {}),
  };
  events.unshift({ type: 'readied', actorId: actor.id, readied, label: `${actor.name} hazırlandı: ${t.ad.tr} → ${responseLabel(response)}` });
  return finish(state, events);
}

// ---------------------------------------------------------------- tetik

interface Trigger { olay: ReadyEventKind; sourceId: string; targetId?: string; from?: Offset }

/** Erişim (ft): hazırlanan saldırının erişimi, yoksa en iyi yakın dövüş erişimi (en az 5 ft). */
function reachFtOf(c: Combatant): number {
  const r = c.readied?.response;
  if (r?.kind === 'attack') {
    if (r.option) return r.option.ranged ? 5 : r.option.reachFt ?? 5;
    const a = c.attacks[r.attackIndex ?? 0];
    if (a && !a.ranged) return a.reachFt ?? 5;
  }
  return Math.max(5, meleeOf(c)?.reachFt ?? 5);
}

/** Hazırlık bu olayla tetikleniyor mu (algılanabilir, karşı taraf, koşul). */
export function readyFires(state: BattleState, c: Combatant, ev: Trigger): boolean {
  const r = c.readied;
  if (!r || !c.pos || c.offFloor || !canReact(c) || !holdIntact(c)) return false;
  if (state.timeStop && state.timeStop.actorId !== c.id) return false;
  const t = readyTrigger(r.trigger);
  if (!t || t.olay !== ev.olay) return false;
  const src = state.combatants[ev.sourceId];
  if (!src || src.id === c.id || src.hp <= 0 || !src.pos || src.side === c.side) return false;
  if (r.sourceId && r.sourceId !== src.id) return false;
  // SRD: tetik algılanabilir olmalı (görünmez, saklanan, karanlıktaki tetikleyen yok).
  if (hiddenTo(state, c, src) || !canSee(state, c, src)) return false;
  switch (t.kosul) {
    case 'erisim':
    case 'mesafe': {
      const lim = t.kosul === 'erisim' ? reachFtOf(c) : t.mesafeFt ?? 30;
      if (feetBetween(state, c, src) > lim) return false;
      if (!ev.from) return true;
      const before = withPos(state, src.id, ev.from);
      return feetBetween(before, before.combatants[c.id] as Combatant, before.combatants[src.id] as Combatant) > lim;
    }
    case 'altigen': return !!r.hex && sameHex(src.pos, r.hex);
    case 'dost': { const tg = ev.targetId ? state.combatants[ev.targetId] : undefined; return !!tg && tg.id !== c.id && tg.side === c.side; }
    case 'bana': return ev.targetId === c.id;
    default: return true;
  }
}

/** Saldırı yanıtının geçerli hedefleri (tetikleyen önce). */
function attackTargets(state: BattleState, c: Combatant, sourceId: string): Combatant[] {
  const r = c.readied?.response;
  if (r?.kind !== 'attack') return [];
  const reach = r.option ? optionReach(r.option) : monsterAttackReach(c.attacks[r.attackIndex ?? 0] as NonNullable<Combatant['attacks'][number]>);
  return Object.values(state.combatants)
    .filter((t) => t.id !== c.id && t.side !== c.side && t.pos && isTargetable(t) && !t.civilian && !hiddenTo(state, c, t) && canSee(state, c, t) && checkReach(state, c, t, reach).ok)
    .sort((a, b) => (a.id === sourceId ? -1 : b.id === sourceId ? 1 : distance(c.pos!, a.pos!) - distance(c.pos!, b.pos!)));
}

/** Büyü yanıtının salma komutu (seçim: yaratık kimliği ya da hedefsiz `-`). */
function spellCmd(state: BattleState, c: Combatant, choice: string): Extract<Command, { type: 'cast_spell' }> {
  const r = c.readied?.response as Extract<ReadyResponse, { kind: 'spell' }>;
  const sp = spells.find((s) => s.name === r.spellName);
  const t = choice === '-' ? undefined : state.combatants[choice];
  const base = { type: 'cast_spell' as const, actorId: c.id, spellName: r.spellName, fromReady: true, ...(r.slotLevel ? { slotLevel: r.slotLevel } : {}) };
  if (!t) return base;
  return sp?.area && t.pos ? { ...base, targetHex: t.pos, targetId: t.id } : { ...base, targetId: t.id, targetIds: [t.id] };
}

/** Salma anında slotu yerine koyulmuş geçici durum (slot hazırlarken harcandı; salma olayı slotu yeniden düşürmez). */
function withHeldSlot(state: BattleState, c: Combatant): BattleState {
  const r = c.readied?.response;
  const lvl = r?.kind === 'spell' ? r.slotLevel ?? 0 : 0;
  if (!lvl) return state;
  const slots = [...c.spellSlots];
  slots[lvl - 1] = (slots[lvl - 1] ?? 0) + 1;
  return { ...state, combatants: { ...state.combatants, [c.id]: { ...c, spellSlots: slots } } };
}
/** Salma olaylarından yer tutucu slot harcamasını çıkarır. */
function dropHeldSlot(events: BattleEvent[], c: Combatant, lvl: number): BattleEvent[] {
  if (!lvl) return events;
  const i = events.findIndex((e) => e.type === 'slot_spent' && e.actorId === c.id && e.level === lvl);
  return i < 0 ? events : [...events.slice(0, i), ...events.slice(i + 1)];
}

/** Görev KARAR104-KALAN A9: hedefsiz eylem yanıtının iç komutu (Help hedefli: `helpChoices`). */
function actionCmd(c: Combatant, r: ReadyResponse): Command | null {
  if (r.kind === 'disengage') return { type: 'disengage', actorId: c.id };
  if (r.kind === 'dodge') return { type: 'dodge', actorId: c.id };
  if (r.kind === 'hide') return { type: 'hide', actorId: c.id };
  if (r.kind === 'utilize') return { type: 'object_use', actorId: c.id, objectId: r.objectId, action: r.action, ...(r.to ? { to: r.to } : {}) };
  return null;
}
/** Help yanıtının geçerli hedefleri (kuru çalıştırma; tetikleyen önce, sonra yakınlık). */
function helpChoices(state: BattleState, c: Combatant): Array<{ id: string; label: string }> {
  if (!moduleSlots.readyCast || !c.pos) return [];
  return Object.values(state.combatants)
    .filter((t) => t.id !== c.id && t.pos && t.hp > 0 && !t.summon?.gone && !t.offFloor && moduleSlots.readyCast!(state, { type: 'help', actorId: c.id, targetId: t.id }, DRY).ok)
    .sort((a, b) => distance(c.pos!, a.pos!) - distance(c.pos!, b.pos!))
    .map((t) => ({ id: t.id, label: t.name }));
}

/** Görev BAGISIK-TEPKI-2 (184+): salınan büyü yalnız bağışık yaratığa değiyorsa onun bağışıklık seviyesi (süzülmüş kuru çalıştırmadan). */
function bosaSalma(c: Combatant, events: BattleEvent[]): number | undefined {
  const bagisik = events.filter((e): e is Extract<BattleEvent, { type: 'spell_immune' }> => e.type === 'spell_immune');
  if (!bagisik.length || events.some((e) => e.type === 'zone_created')) return undefined;
  const disi = new Set([c.id, ...bagisik.map((e) => e.targetId)]);
  return events.some((e) => { const t = (e as { targetId?: unknown }).targetId; return typeof t === 'string' && !disi.has(t); }) ? undefined : bagisik[0]!.immuneTo;
}

/** Tutulan büyünün geçerli hedefleri (kuru çalıştırma) ve öneri. 186+ sıra ve öneri `hazirlaHedef.ts`'te; 185 ve altı savaşçı sırası, ilk aday. */
function spellChoices(state: BattleState, c: Combatant, sourceId: string): { choices: Secim[]; oneri?: string | null } {
  if (!moduleSlots.readyCast) return { choices: [] };
  const v186 = hazirla186On(state);
  const sp = spells.find((s) => s.name === (c.readied?.response as { spellName: string }).spellName);
  // 186+: iyileştirme ve Spare the Dying 0 HP'deki, ölmemiş dosta da (geçerliliği büyünün kendi yapımı denetler); Power Word hep hedefli.
  const dusen = v186 && !!sp && dusendeIsler(state, sp);
  const soz = v186 && !!sp && hedefIster(sp);
  const cands = [...(soz ? [] : ['-']), ...Object.values(state.combatants)
    .filter((t) => t.pos && (t.hp > 0 || (dusen && dusenDost(t, c))) && !t.summon?.gone && !t.offFloor && (!soz || !sozHedefProblem(state, c, t, sp))).map((t) => t.id)];
  const out: Array<Secim & { degen: number }> = [];
  const sim = withHeldSlot(state, c);
  for (const id of cands) {
    const r = moduleSlots.readyCast(sim, spellCmd(sim, sim.combatants[c.id] as Combatant, id), v186 ? OLCUM : DRY);
    if (!r.ok) continue;
    const bagisik = bosaSalma(c, r.events);
    out.push({ id, label: id === '-' ? (c.readied?.response as { spellName: string }).spellName : (state.combatants[id] as Combatant).name, ...(bagisik !== undefined ? { bagisik } : {}), degen: v186 ? kendiTarafaDegen(sim, c, r.events, moduleSlots.readyChain?.(r.state, r.events, OLCUM) ?? r) : 0 });
  }
  // Hedefsiz yapılabiliyorsa yaratık seçimi gerekmez.
  const kalan = out.some((x) => x.id === '-') ? out.filter((x) => x.id === '-') : out;
  return v186 && sp ? hedefSec(state, c, sourceId, sp, kalan) : { choices: kalan.map(({ degen: _d, ...x }) => x) };
}

/** Tetiklenen hazırlığın salınması: karar, tepki, yanıt olayları. Kullanılmazsa boş (hazırlık sürer). */
function release(state: BattleState, c: Combatant, ev: Trigger, rng: Rng): BattleEvent[] {
  const r = c.readied as ReadiedAction;
  const t = readyTrigger(r.trigger) as ReadyTriggerDef;
  const src = state.combatants[ev.sourceId] as Combatant;
  let choices: Secim[] | undefined;
  let oneri: string | null | undefined;
  if (r.response.kind === 'attack') {
    choices = attackTargets(state, c, src.id).map((x) => ({ id: x.id, label: x.name }));
    if (!choices.length) return [];
  } else if (r.response.kind === 'move' || r.response.kind === 'dash') {
    const probe = executeMove(state, { ...c, movementUsed: 0 }, r.response.to, DRY);
    if (!probe.ok) return [];
  } else if (r.response.kind === 'help') {
    choices = helpChoices(state, c);
    if (!choices.length) return [];
  } else if (r.response.kind !== 'spell') {
    // Görev KARAR104-KALAN A9: hedefsiz eylem yanıtları yapılabiliyorsa (kuru çalıştırma).
    const cmd = actionCmd(c, r.response);
    if (!cmd || !moduleSlots.readyCast || !moduleSlots.readyCast(state, cmd, DRY).ok) return [];
  } else {
    ({ choices, oneri } = spellChoices(state, c, src.id));
    if (!choices.length) return [];
  }
  const option: ReactionOption = { id: 'ready', name: `Hazırla: ${responseLabel(r.response)}`, ...(choices ? { choices } : {}) };
  const ilk = firstAnswer(option);
  const answer = askReaction(rng, {
    reactorId: c.id, trigger: 'ready', sourceId: src.id, info: { label: t.ad.tr }, options: [option],
    // Görev HAZIRLA-HEDEF (186+): öneri kendi tarafına zarar vermez; güvenli hedef yoksa boş ve "Her zaman" ayarında da sorulur.
    suggested: oneri === undefined ? ilk : oneri === null ? null : { option: 'ready', choice: oneri },
    ...(oneri === null && ilk ? { sor: true } : {}),
  });
  if (!answer) return [];
  const head: BattleEvent[] = [
    reactionUsed(c, { id: 'ready', name: 'Ready' }, 'ready', src.id),
    { type: 'ready_released', actorId: c.id, sourceId: src.id, trigger: t.id, label: `${c.name}: hazırlanan eylem (${t.ad.tr})` },
  ];
  const s1 = applyEvents(state, head);
  const me = s1.combatants[c.id] as Combatant;
  const resp = r.response;
  if (resp.kind === 'attack') {
    const target = s1.combatants[answer.choice ?? ''] as Combatant;
    const cun = resp.cunning?.length && sinif97On(s1) && !cunningProblem(me, resp.cunning) ? { cunning: resp.cunning } : {};
    const vur = (id: string, z: Rng): BattleEvent[] => {
      const t1 = s1.combatants[id] as Combatant;
      const res = resp.option ? weaponAttackEvents(s1, me, t1, resp.option, z, true, false, cun) : monsterAttackEvents(s1, me, t1, resp.attackIndex ?? 0, z, true);
      return res.ok ? res.events : [];
    };
    // 174+: Sanctuary türü koruma; yeni hedef hazırlanan saldırının öbür geçerli hedefleri (yalnız kurtarma attıran saldırıda sorulmaz).
    const evs = !resp.option && me.attacks[resp.attackIndex ?? 0]?.save ? vur(target.id, rng)
      : korumaliVurus(s1, me.id, target.id, rng, vur, { adaylar: (choices ?? []).map((x) => x.id) });
    if (!evs.length) return [];
    return [...head, ...evs.map((e) => {
      if (e.type !== 'attack_resolved' || e.actorId !== c.id) return e;
      const { opportunity: _o, ...rest } = e;
      return { ...rest, ready: true };
    })];
  }
  if (resp.kind === 'help' || resp.kind === 'disengage' || resp.kind === 'dodge' || resp.kind === 'hide' || resp.kind === 'utilize') {
    // Görev KARAR104-KALAN A9 (104+): eylemin kendi yürütücüsü (eylem ekonomisi yok: tepkiyle).
    const cmd = resp.kind === 'help' ? { type: 'help' as const, actorId: c.id, targetId: answer.choice ?? '' } : actionCmd(me, resp);
    const res = cmd && moduleSlots.readyCast ? moduleSlots.readyCast(s1, cmd, rng) : null;
    if (!res?.ok) return [];
    return [...head, ...res.events];
  }
  if (resp.kind === 'move' || resp.kind === 'dash') {
    // GENEL96 A8/A25 (sürüm 96+; SRD 5.2.1 s. 181 Disengage/Dash "for the rest of the current turn", s. 186 Ready "move
    // up to your Speed"): kendi turunda alınan Disengage ve Dash tepki hareketine taşınmaz (yalnız bu hesap; durum değişmez).
    const g96 = genel96On(s1);
    const mover: Combatant = g96 ? { ...me, movementUsed: 0, economy: { ...me.economy, disengaged: false, dashes: 0 } } : { ...me, movementUsed: 0 };
    const sMove = g96 ? { ...s1, combatants: { ...s1.combatants, [c.id]: mover } } : s1;
    const res = executeMove(sMove, mover, resp.to, rng);
    if (!res.ok) return [];
    return [...head, ...res.events.map((e) => (e.type === 'moved' && e.actorId === c.id ? { ...e, reaction: true } : e))];
  }
  if (!moduleSlots.readyCast) return [];
  const sim = withHeldSlot(s1, { ...me, readied: r });
  const cast = moduleSlots.readyCast;
  const vur = (id: string, z: Rng): BattleEvent[] => {
    const res = cast(sim, spellCmd(sim, { ...(sim.combatants[c.id] as Combatant), readied: r }, id), z);
    return res.ok ? res.events : [];
  };
  // 174+: hedefli hasarlı büyüde Sanctuary türü koruma (slot hazırlarken harcandı; başarısızlıkta büyü kaybedilir).
  const pick = answer.choice ?? '-';
  const evs = pick !== '-' && korumaBuyuyuSorar(sim, korumaOf(sim, c.id, pick), resp.spellName) ? korumaliVurus(sim, c.id, pick, rng, vur, { buyu: resp.spellName, adaylar: (choices ?? []).map((x) => x.id) }) : vur(pick, rng);
  if (!evs.length) return [];
  return [...head, ...dropHeldSlot(evs, c, resp.slotLevel ?? 0)];
}

/** Olaya bağlı bütün hazırlıklar (sıra düzeninde; her salma bir sonrakini görür). */
export function readyTriggerEvents(state: BattleState, ev: Trigger, rng: Rng): BattleEvent[] {
  if (!readyOn(state) || !Object.values(state.combatants).some((c) => c.readied)) return [];
  const out: BattleEvent[] = [];
  let cur = state;
  for (const id of state.order) {
    const c = cur.combatants[id];
    if (!c?.readied || !readyFires(cur, c, ev)) continue;
    const evs = release(cur, c, ev, rng);
    if (!evs.length) continue;
    out.push(...evs);
    cur = applyEvents(cur, evs);
  }
  return out;
}

/** Biten hazırlıklar: düştü, haritadan ayrıldı, Incapacitated, tutma konsantrasyonu bozuldu. */
export function readyCleanupEvents(state: BattleState): BattleEvent[] {
  if (!readyOn(state)) return [];
  const out: BattleEvent[] = [];
  for (const c of Object.values(state.combatants)) {
    if (!c.readied) continue;
    const reason = c.hp <= 0 ? 'died' : c.offFloor || c.summon?.gone ? 'gone' : isIncapacitated(c.conditions) ? 'incapacitated' : !holdIntact(c) ? 'concentration' : null;
    if (reason) out.push({ type: 'ready_lapsed', actorId: c.id, reason, label: `${c.name}: hazırlık bitti` });
  }
  return out;
}

// ---------------------------------------------------------------- kancalar

// Düşman yürürken her adımdan sonra (erişime/altıgene/menzile girme).
registerAfterStep((state, moverId, from, rng) => readyTriggerEvents(state, { olay: 'adim', sourceId: moverId, from }, rng));
// Saldırı çözüldükten sonra.
registerAfterAttack((state, attackerId, targetId, _info, rng) => readyTriggerEvents(state, { olay: 'saldiri', sourceId: attackerId, targetId }, rng));
// Komut sonu: büyü yapıldı, hareket bitti; ardından biten hazırlıklar.
registerCommandEnd((_before, next, events, cmd, rng) => {
  if (!readyOn(next)) return [];
  const out: BattleEvent[] = [];
  let cur = next;
  const add = (evs: BattleEvent[]) => { if (evs.length) { out.push(...evs); cur = applyEvents(cur, evs); } };
  const seen = new Set<string>();
  // Büyü yapanlar: komutun büyüsü (saldırı büyüsü yalnız `attack_resolved` üretir) ve olaylardaki `spell_cast`.
  const casters = [...(cmd.type === 'cast_spell' && !cmd.fromReady ? [cmd.actorId] : []), ...events.flatMap((e) => (e.type === 'spell_cast' ? [e.actorId] : []))];
  for (const id of casters) {
    if (!seen.has(`b:${id}`)) { seen.add(`b:${id}`); add(readyTriggerEvents(cur, { olay: 'buyu', sourceId: id }, rng)); }
  }
  for (const e of [...events].reverse()) {
    if (e.type === 'moved' && !seen.has(`m:${e.actorId}`)) { seen.add(`m:${e.actorId}`); add(readyTriggerEvents(cur, { olay: 'hareketBitti', sourceId: e.actorId }, rng)); }
  }
  add(readyCleanupEvents(cur));
  return out;
});
// Sonraki turunun başında biter.
registerTurnStart((state, id) => {
  const c = state.combatants[id];
  if (!c?.readied || !readyOn(state)) return [];
  return [{ type: 'ready_lapsed', actorId: id, reason: 'turnStart', label: `${c.name}: hazırlık süresi doldu` }];
});
