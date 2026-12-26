/**
 * Görev METIN-DUZELT PR F (kural sürümü 208): eşya gücünün kartında yazıp ilkelin veremediği küçük parçaları, dış komutun sonunda
 * (`commands.ts` `execute`, `esyaOlay201.ts`'in ardından). Veri `data/esya-etki-ek.json` (anahtar `<eşya>/<güç>`):
 *
 * - `tavan208`: gücün hasarı hedefin en yüksek canını düşürür (`vurus`: o darbenin nekrotik hasarı; `yarisi`: kurtulamayanın aldığı
 *   hasarın yarısı).
 * - `hepsiIt208`: gücün bütün saldırıları isabet ederse hedef bu kadar ft itilir.
 * - "Yapacağın ilk büyü" (`bicim.ilkBuyu`): komuttan önce süren etki, sahibi büyü yapınca biter; o büyünün yeniden kazandırdığı kalır.
 * - İşlemeyen etki (`etki208.ts` `olay208`) günlükten de çıkar.
 *
 * Kayıt ve replay veriden bağımsız (hepsi olay). 207 ve altı aynen. Saf.
 */
import data from '../../data/esya-etki-ek.json';
import type { Rng } from '../rules/dice';
import { olay208 } from './etki208';
import { metinDuzelt5On } from './metinDuzelt5Surum';
import { forcedMove } from './motion';
import { applyEvents } from './reduce';
import type { BattleEvent, BattleState, Command } from './types';

const TAVAN = data.tavan208 as Record<string, string>;
const HEPSI_IT = data.hepsiIt208 as Record<string, number>;

/** Kullanılan düğmenin eşya gücü (`pk:esya:<eşya>/<güç>:<tetik>`). */
const dugmeGucu = (cmd: Command): string | null => (cmd.type === 'use_feature' ? /^pk:esya:([^:]+):/.exec(cmd.feature)?.[1] ?? null : null);

function tavanDususu(kip: string, actorId: string, label: string, events: readonly BattleEvent[]): BattleEvent[] {
  const out: BattleEvent[] = [];
  for (const e of events) {
    let n = 0;
    if (kip === 'vurus' && e.type === 'attack_resolved' && e.actorId === actorId && e.hit) {
      const ek = (e.extra ?? []).reduce((a, x) => a + x.applied, 0);
      n = Math.min(e.appliedDamage, (e.extra ?? []).filter((x) => x.type === 'necrotic').reduce((a, x) => a + x.applied, 0) + (e.damageType === 'necrotic' ? Math.max(0, e.appliedDamage - ek) : 0));
    }
    if (kip === 'yarisi' && e.type === 'save_resolved' && e.actorId === actorId && !e.success) n = Math.floor(e.appliedDamage / 2);
    if (n > 0 && 'targetId' in e && e.targetId) out.push({ type: 'max_hp_drained', targetId: e.targetId, amount: n, label });
  }
  return out;
}

/**
 * Yaratık bu komutta büyü yaptı mı. Saldırı ve kurtarma büyüleri `spell_cast` yazmaz: komuta, tepkiyle yapılan büyüde harcanan yuvaya
 * bakılır. Süren büyünün yinelenmesi (`spell_followup`) yeni büyü değildir; Hazırla ile tutulan büyü salınınca sayılır (DC'si o an okunur).
 */
function buyuYapti(state: BattleState, cmd: Command, events: readonly BattleEvent[], id: string): boolean {
  if (cmd.type === 'spell_followup') return false;
  const kendi = 'actorId' in cmd && cmd.actorId === id;
  if (kendi && (cmd.type === 'cast_spell' || (cmd.type === 'attack' && !!cmd.option.spell))) return true;
  return events.some((e) => (e.type === 'spell_cast' && e.actorId === id) || (e.type === 'ready_released' && e.actorId === id && state.combatants[id]?.readied?.response.kind === 'spell')
    || (e.type === 'slot_spent' && e.actorId === id && !kendi));
}

/** Komutun olayları, eşya güçlerinin 208 parçalarıyla; değişen yoksa null. */
export function esyaOlaylari208(state: BattleState, cmd: Command, events: readonly BattleEvent[], rng: Rng): BattleEvent[] | null {
  if (!metinDuzelt5On(state)) return null;
  const guc = dugmeGucu(cmd);
  const guclu = !!guc && (!!TAVAN[guc] || !!HEPSI_IT[guc]);
  const isaretli = Object.values(state.combatants).filter((c) => c.effects?.some((e) => e.e208));
  if (!guclu && !isaretli.length) return null;
  let list = events as BattleEvent[];
  if (isaretli.length) {
    const suz = events.map((e) => olay208(state, e));
    if (suz.some((e, i) => e !== events[i])) list = suz.filter((e): e is BattleEvent => !!e);
  }
  const ek: BattleEvent[] = [];
  for (const c of isaretli) {
    if (!buyuYapti(state, cmd, list, c.id)) continue;
    for (const x of c.effects ?? []) {
      if (!x.e208?.ilkBuyu || list.some((e) => (e.type === 'effect_added' || e.type === 'effect_ended') && e.targetId === c.id && (e.type === 'effect_added' ? e.effect.id : e.effectId) === x.id)) continue;
      ek.push({ type: 'effect_ended', targetId: c.id, effectId: x.id, name: x.name, reason: 'used' });
    }
  }
  if (guclu && cmd.type === 'use_feature') {
    const f = state.combatants[cmd.actorId]?.paket?.ozellikler.find((x) => x.key === `esya:${guc}`);
    if (TAVAN[guc]) ek.push(...tavanDususu(TAVAN[guc], cmd.actorId, f?.ad ?? '', list));
    const it = HEPSI_IT[guc];
    const vur = list.filter((e) => e.type === 'attack_resolved' && e.actorId === cmd.actorId && e.targetId === cmd.targetId);
    if (it && cmd.targetId && vur.length >= 3 && vur.every((e) => e.type === 'attack_resolved' && e.hit)) {
      const cur = applyEvents(state, [...list, ...ek]);
      const a = cur.combatants[cmd.actorId], t = cur.combatants[cmd.targetId];
      if (cur.map && a?.pos && t?.pos && t.hp > 0) ek.push(...forcedMove(cur, t.id, 'push', it, a.id, rng, { origin: a.pos }));
    }
  }
  return ek.length ? [...list, ...ek] : list === events ? null : list;
}
