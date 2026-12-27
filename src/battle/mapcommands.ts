/**
 * Harita komutları (Adım 8): bataktan çıkma ve çekme (`bog`), kapı (`gate`: GM açar/kapatır,
 * herkes kırmaya çalışabilir).
 * Parametreler haritanın JSON'undan.
 */
import { cuttingWordsCheck } from './reactions';
import { checkBase, ruleVersion } from './ruleVersion';
import { rollD20, rollTag, type Rng } from '../rules/dice';
import { checkMode, skillBonus } from '../rules/skills';
import { finishCheck } from './effectDice';
import { beceriSrdOn } from './beceriSrdSurum';
import { helpBase, helpFor, helpUsed } from './helpCheck';
import { resolveAttack } from '../rules/attack';
import { sameHex, type Offset } from '../rules/hex';
import { fail, type CommandResult } from './common';
import { checkEffect, nearestSolid, ruleHex, ruleObject, ruleOf, ruleNumber, ruleSkill, saplandi, solidGround, stuckInBog } from './maprules';
import { lavKiyisi } from './lav';
import { LAV_SAPLANMA, lavVar, oturduguBinek, stuckInLava } from './lavCore';
import { occupantAt } from './movement';
import { biyom224On } from './biyom224Surum';
import { applyEvents } from './reduce';
import type { AttackOption, BattleEvent, BattleState, Combatant } from './types';
import { ftToHex, hexToFt, adjacentHexes, costHexes } from '../rules/hexScale';
import { uzak166 } from './mesafe166';
import { distance, withinRange } from '../rules/hex';
import { hexesWithin } from '../rules/hexScale';
import { govde169On } from './govde169';
import { govdeSigar169 } from './cagriYeri165';

/** Bataktan çıkış başarılıysa: en yakın sağlam altıgen, sayaç sıfır, kalıcı zehir başlar. Lavdan (224+): en yakın boş kıyı, zehir yok. */
function freed(state: BattleState, ev: Extract<BattleEvent, { type: 'map_effect' }>, who: Combatant, near?: Offset): string | null {
  if (!ev.roll?.success || !who.pos) return null;
  if (stuckInLava(state, who)) {
    const kiyi = lavKiyisi(state, who, who.pos);
    if (!kiyi) return 'Yakında çıkılacak sağlam ve boş altıgen yok.';
    ev.moveTo = kiyi;
    ev.mapStatus = { sink: 0 };
    return null;
  }
  // MESAFE-GOVDE-3 (169+ ince ızgara): bütün gövde sağlam zemine sığar.
  const at = who.pos, size = { cols: state.map?.tiles[0]?.length ?? 0, rows: state.map?.tiles.length ?? 0 };
  const to = !govde169On(state) ? nearestSolid(state, at, who.id, near)
    : withinRange(at, hexesWithin(20, state), size).filter((h) => distance(at, h) > 0)
      .sort((a, b) => distance(at, a) - distance(at, b) || (near ? distance(a, near) - distance(b, near) : 0) || a.row - b.row || a.col - b.col)
      .find((h) => govdeSigar169(state, who, h, (x) => solidGround(state, x))) ?? null;
  if (!to) return 'Yakında çıkılacak sağlam ve boş altıgen yok.';
  ev.moveTo = to;
  ev.mapStatus = { sink: 0, lingeringPoison: ruleOf(state, 'bog')?.lingeringPoison !== undefined };
  return null;
}

export function executeEscape(state: BattleState, actor: Combatant, rng: Rng): CommandResult {
  // CILA (Entangle, Web): büyünün tuttuğu yaratık eylemle STR (Athletics) kontrolüyle kurtulur.
  const held = actor.effects?.find((e) => e.escapeCheck);
  // Kuyruk K68a (sürüm 52): Freedom of Movement enkazı büyüsüz kısıtlama sayar: 5 ft hareket harcayarak kendiliğinden kurtulur
  // (eylem yok; SRD "spend 5 feet of movement to automatically escape from nonmagical restraints").
  if (held?.pinned && actor.pos && actor.effects?.some((e) => e.freeMove) && ruleVersion(state) >= 52) {
    if (Math.floor(ftToHex(actor.speed, state)) - actor.movementUsed < costHexes(5, state)) return fail('Freedom of Movement: kurtulmak için 5 ft hareket gerekli.');
    const events: BattleEvent[] = [{ type: 'moved', actorId: actor.id, path: [actor.pos], cost: 1 }, { type: 'effect_ended', targetId: actor.id, effectId: held.id, name: held.name, reason: 'save' }];
    return { ok: true, state: applyEvents(state, events), events };
  }
  // Görev TE99 (99+, SRD 5.2.1 s. 178 Burning): yanan yaratık eylemle Prone olup ateşi söndürür (zar yok).
  const burning = !held?.escapeCheck ? actor.effects?.find((e) => e.ongoing?.extinguish) : undefined;
  if (burning) {
    const events: BattleEvent[] = [
      ...(actor.conditions.includes('Prone') ? [] : [{ type: 'condition_changed', targetId: actor.id, condition: 'Prone', present: true, reason: `${burning.name}: söndürme` } as BattleEvent]),
      { type: 'effect_ended', targetId: actor.id, effectId: burning.id, name: burning.name, reason: 'save' },
    ];
    return { ok: true, state: applyEvents(state, events), events };
  }
  // Görev KARAR104 (A2, Stirge): yapışanı ayırmak zarsız ("can detach the stirge as an action").
  if (held?.attachAuto) {
    const events: BattleEvent[] = [{ type: 'effect_ended', targetId: actor.id, effectId: held.id, name: held.name, reason: 'save' }];
    return { ok: true, state: applyEvents(state, events), events };
  }
  if (held?.escapeCheck) {
    const dc = held.escapeCheck.dc;
    // Kuyruk A6: Phantasmal Force'ta Study eylemi INT (Investigation).
    // Görev BECERI-SRD (144+, D4): canavar yakalaması + Restrained (Roper, Rug of Smothering…) SRD'deki gibi Athletics ya da
    // Acrobatics, iyisi (`escapeCheck.skills`; 143 ve altı yalnız Athletics).
    const pickBest = beceriSrdOn(state) && !held.escapeCheck.skill && held.escapeCheck.skills?.length;
    const skill = pickBest ? (held.escapeCheck.skills as Array<'athletics' | 'acrobatics'>).reduce((a, b) => (skillBonus(actor, b) > skillBonus(actor, a) ? b : a))
      : held.escapeCheck.skill ?? 'athletics';
    const bonus = skillBonus(actor, skill);
    // Kontrole yardım (Help, 144+): avantaj; kontrolle biter.
    const help = helpFor(state, actor, skill);
    const mode0 = checkMode(actor, skill, checkBase(state, actor, helpBase(help), skill));
    // KANCA-122 B3 (Dalgıç Basınca Alışkın): Restrained kurtulmasında avantaj (avantaj ile dezavantaj birbirini götürür).
    const adv = skill !== 'investigation' && !!actor.effects?.some((e) => e.escapeAdv);
    const mode = !adv ? mode0 : mode0 === 'disadvantage' ? 'normal' : 'advantage';
    const d = rollD20(mode, rollTag(rng, { kind: 'check', by: actor.id, bonus }));
    const { total: total0, extra } = finishCheck(actor, skill, d.kept, bonus, dc, mode, rng);
    // Görev B94 (sürüm 94+): Cutting Words başarılı kontrolü çevirebilir.
    const cw = cuttingWordsCheck(state, actor, total0, dc, held.name, rng);
    const total = cw.total;
    const success = total >= dc;
    const events: BattleEvent[] = [...cw.events, { type: 'grapple_escape', actorId: actor.id, skill, d20: d.rolls, total, dc, success, ...(extra.length ? { bonusDice: extra } : {}) }, ...helpUsed(actor, help)];
    if (success) events.push({ type: 'effect_ended', targetId: actor.id, effectId: held.id, name: held.name, reason: 'save' });
    return { ok: true, state: applyEvents(state, events), events };
  }
  const lav = stuckInLava(state, actor);
  const bog = ruleOf(state, 'bog');
  if (!lav && (!bog || !stuckInBog(state, actor))) return fail('Batağa saplanmış değil.');
  const esc = lav ? LAV_SAPLANMA.escape : ruleObject(bog as NonNullable<typeof bog>, 'escape');
  const bogSkill = ruleSkill(esc.skill);
  const help = helpFor(state, actor, bogSkill);
  const ev = checkEffect(actor, lav ? 'lavSaplanma' : 'bog', lav ? 'lavdan çıkmaya çalışıyor' : 'bataktan çıkmaya çalışıyor', bogSkill, ruleNumber(esc, 'dc'), rng, state, help);
  const problem = freed(state, ev, actor);
  if (problem) return fail(problem);
  const events: BattleEvent[] = [ev, ...helpUsed(actor, help)];
  return { ok: true, state: applyEvents(state, events), events };
}

/** Çekmek için bitişik mi. Lavda binicinin bineğinin gövdesi de sayılır (kıyısız lavda dostuna yanaşan çoğunlukla lav bineğinin sırtındadır). */
export function cekmeyeBitisik(state: BattleState, actor: Combatant, target: Combatant): boolean {
  const binek = stuckInLava(state, target) ? oturduguBinek(state, actor) : undefined;
  return !!actor.pos && !!target.pos && [actor, ...(binek ? [binek] : [])].some((c) => uzak166(state, c, target) === adjacentHexes(state));
}

export function executePull(state: BattleState, actor: Combatant, targetId: string, rng: Rng): CommandResult {
  const bog = ruleOf(state, 'bog');
  if (!bog && !(biyom224On(state) && lavVar(state))) return fail('Bu haritada batak yok.');
  const target = state.combatants[targetId];
  if (!target || target.side !== actor.side || target.id === actor.id) return fail('Yalnızca bir müttefik çekilebilir.');
  if (!saplandi(state, target)) return fail(`${target.name} batağa saplanmış değil.`);
  const lav = stuckInLava(state, target);
  if (!actor.pos || !cekmeyeBitisik(state, actor, target)) return fail('Çekmek için bitişik olmalı.');
  const pull = lav ? LAV_SAPLANMA.allyPull : ruleObject(bog as NonNullable<typeof bog>, 'allyPull');
  const pullSkill = ruleSkill(pull.skill);
  const help = helpFor(state, actor, pullSkill);
  const ev = checkEffect(actor, lav ? 'lavSaplanma' : 'bog', `${target.name} adlı müttefiği çekiyor`, pullSkill, ruleNumber(pull, 'dc'), rng, state, help);
  // Zar çekenin; sonuç (yer değiştirme, sayaç) çekilene uygulanır.
  const onTarget: Extract<BattleEvent, { type: 'map_effect' }> = { ...ev, targetId: target.id, text: `${actor.name} tarafından çekiliyor` };
  const problem = freed(state, onTarget, target, actor.pos);
  if (problem) return fail(problem);
  const events: BattleEvent[] = [onTarget, ...helpUsed(actor, help)];
  return { ok: true, state: applyEvents(state, events), events };
}

/** Kapı kuralı ve kapının o anki durumu (aynalı haritada konum çevrilir). */
export function gateAt(state: BattleState, at: Offset): { state: 'open' | 'closed' | 'broken'; hp: number; ac: number } | null {
  const rule = ruleOf(state, 'gate');
  if (!rule || !sameHex(ruleHex(state, rule.hex), at)) return null;
  const saved = state.map?.gates?.[`${at.col},${at.row}`];
  const initial = rule.state === 'closed' ? 'closed' : 'open';
  return { state: saved?.state ?? initial, hp: saved?.hp ?? ruleNumber(rule, 'hp'), ac: ruleNumber(rule, 'ac') };
}

export function executeGate(state: BattleState, at: Offset, open: boolean, isGm: boolean): CommandResult {
  if (!isGm) return fail('Kapıyı yalnızca GM açıp kapatır.');
  if (state.status !== 'active') return fail('Savaş sürmüyor.');
  const gate = gateAt(state, at);
  if (!gate) return fail('Burada kapı yok.');
  if (gate.state === 'broken') return fail('Kapı kırık: kapanmaz.');
  if (open === (gate.state === 'open')) return fail(open ? 'Kapı zaten açık.' : 'Kapı zaten kapalı.');
  if (!open && occupantAt(state, at)) return fail('Kapının altında biri var: kapanmaz.');
  const events: BattleEvent[] = [
    { type: 'tile_changed', at, to: open ? 'o' : 'O' },
    { type: 'map_note', text: open ? 'Kapı açıldı.' : 'Kapı kapandı.', gate: { at, state: open ? 'open' : 'closed', hp: gate.hp } },
  ];
  return { ok: true, state: applyEvents(state, events), events };
}

/** Kapalı kapıya saldırı: AC'ye karşı saldırı zarı, hasar kapının HP'sinden düşer; 0'da kırılır. */
export function executeAttackGate(state: BattleState, actor: Combatant, at: Offset, option: AttackOption, rng: Rng): CommandResult {
  const gate = gateAt(state, at);
  if (!gate || gate.state !== 'closed') return fail('Kırılacak kapalı kapı yok.');
  if (!actor.pos) return fail('Konum yok.');
  const d = uzak166(state, actor, at);
  if (option.ranged) {
    const long = option.range?.[1] ?? Infinity;
    if (hexToFt(d, state) > long) return fail(`Kapı menzil dışında (${hexToFt(d, state)} ft).`);
  } else if (hexToFt(d, state) > (option.reachFt ?? 5)) {
    return fail(`Kapı erişim dışında (${hexToFt(d, state)} ft).`);
  }
  const r = resolveAttack({ attackBonus: option.attackBonus, targetAc: gate.ac, mode: 'normal', damage: option.damage, autoCritical: false }, rollTag(rng, { by: actor.id }));
  const dealt = r.hit ? r.damage?.total ?? 0 : 0;
  const hp = Math.max(0, gate.hp - dealt);
  const verdict = r.hit ? `isabet, ${dealt} hasar, kapının HP'si ${hp}` : 'ıska';
  const events: BattleEvent[] = [{
    type: 'map_note', text: `${actor.name} kapıya vurdu (${option.label}): zar ${r.d20.kept}, toplam ${r.total} / AC ${gate.ac}: ${verdict}.`,
    gate: { at, state: hp === 0 ? 'broken' : 'closed', hp },
  }];
  if (hp === 0) events.push({ type: 'tile_changed', at, to: 'o' }, { type: 'map_note', text: 'Kapı kırıldı!' });
  return { ok: true, state: applyEvents(state, events), events };
}

/**
 * Kuyruk A6 (sürüm 35; Ensnaring Strike `allyHelp`): erişimindeki (bitişik) bir dost eylemle, kendi STR (Athletics)
 * kontrolüyle tutulanı kurtarır (Yardım komutunun dosta yönelik yolu).
 */
export function allyEscapeEvents(state: BattleState, actor: Combatant, target: Combatant, rng: Rng): BattleEvent[] | null {
  const held = target.effects?.find((e) => e.escapeCheck?.allyHelp);
  if (!held?.escapeCheck) return null;
  // Görev KARAR104 (A2, Stirge): zarsız ayırma.
  if (held.attachAuto) return [{ type: 'effect_ended', targetId: target.id, effectId: held.id, name: held.name, reason: 'save' }];
  const dc = held.escapeCheck.dc;
  const bonus = skillBonus(actor, 'athletics');
  const help = helpFor(state, actor, 'athletics');
  const mode = checkMode(actor, 'athletics', checkBase(state, actor, helpBase(help), 'athletics'));
  const d = rollD20(mode, rollTag(rng, { kind: 'check', by: actor.id, bonus }));
  const { total, extra } = finishCheck(actor, 'athletics', d.kept, bonus, dc, mode, rng);
  const success = total >= dc;
  const events: BattleEvent[] = [{ type: 'grapple_escape', actorId: actor.id, skill: 'athletics', d20: d.rolls, total, dc, success, ...(extra.length ? { bonusDice: extra } : {}) }, ...helpUsed(actor, help)];
  if (success) events.push({ type: 'effect_ended', targetId: target.id, effectId: held.id, name: held.name, reason: 'save' });
  return events;
}
