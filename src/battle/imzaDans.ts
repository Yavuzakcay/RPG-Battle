/**
 * Görev UC-ALT-SINIF (228+): Dans Koleji (Bard; `imza_dans`). Eş seçimi genel imza yolundan (dost ve düşman iki eylem, tek eş).
 * Burada: eşle yer değiştirme (turda bir, 5 ft hareket, fırsat saldırısı yok), Ritim (yürüyüşten sayılan süren etki; saldırı zarına
 * sabit ek), Tempo Ver (3 Ritim → kullanımsız Bardic Inspiration). Büyük Final `imza.ts`'te. Sayılar `data/imza.json`'da. Saf.
 */
import { gap64 } from './adjacency';
import { costHexes, hexToFt } from '../rules/hexScale';
import type { Rng } from '../rules/dice';
import { freeInspireEvents, inspireProblem } from './bard';
import { turnKey } from './economy';
import { hasImza, imzaOn, imzaPasifler } from './imzaCore';
import { arrivalEvents } from './motion';
import { yerlesmeSorunu } from './movement';
import { applyEvents, speedHexes } from './reduce';
import { registerCommandEnd, registerTurnEnd } from './turnHooks';
import { ucOn } from './ucAltSinifSurum';
import { mideOn } from './mideSurum';
import type { ActiveEffect, BattleEvent, BattleState, Combatant } from './types';

export const DANS = 'imza_dans';
const RITIM = `imza:${DANS}/rhythm:`;
const YOL = 'imza:dans-yol';
const DEGIS = 'imza:dans-degis';

const dansMi = (state: BattleState, c: Combatant | undefined): c is Combatant => !!c && hasImza(c, DANS) && ucOn(state) && imzaOn(state, DANS);
export const ritimOf = (c: Combatant): number => c.effects?.find((e) => e.id === `${RITIM}${c.id}`)?.ritim ?? 0;
/** Yaşayan dost eş. */
export const dostEs = (state: BattleState, me: Combatant): Combatant | undefined => Object.values(state.combatants)
  .find((c) => c.hp > 0 && c.life !== 'dead' && c.side === me.side && c.effects?.some((e) => e.id === `imza:${DANS}/partner-ally:${me.id}`));
/** Eş var mı (dost ya da düşman). */
export const esVar = (state: BattleState, me: Combatant): boolean => Object.values(state.combatants)
  .some((c) => c.hp > 0 && c.effects?.some((e) => e.sourceId === me.id && (e.id === `imza:${DANS}/partner-ally:${me.id}` || e.id === `imza:${DANS}/partner-foe:${me.id}`)));

/** Bu turda yürüdüğü ft. */
export function dansYolu(state: BattleState, c: Combatant): number {
  const [k, n] = (c.traitTurns?.[YOL] ?? '').split('|');
  return k === turnKey(state) ? Number(n) : 0;
}

/** Eşle yer değiştirmenin sorunu (null: yapılabilir). */
export function degisProblem(state: BattleState, me: Combatant, p: Record<string, unknown> | undefined): string | null {
  const es = dostEs(state, me);
  if (!es) return 'Dost eşin yok.';
  if (!state.map || !me.pos || !es.pos) return 'Yer değiştirme haritada yapılır.';
  if (me.traitTurns?.[DEGIS] === turnKey(state)) return 'Eşinle turda bir kez yer değiştirirsin.';
  const ft = Number(p?.menzilFt ?? 30);
  if (hexToFt(gap64(state, me, es), state) > ft) return `Eşin ${ft} ft içinde olmalı.`;
  if (me.movementUsed + costHexes(Number(p?.bedelFt ?? 5), state) > speedHexes(me, state)) return 'Yeterli hareket yok (5 ft gerekir).';
  for (const c of [me, es]) {
    if (c.riding || Object.values(state.combatants).some((x) => x.riding === c.id) || (c.altitudeFt ?? 0) !== 0 || c.climbing || c.burrowed || c.offFloor) return `${c.name} şu an yer değiştiremez.`;
  }
  // İki gövde de öbürünün yerine sığmalı (ikisi de kalkmış sayılır).
  const bos = { ...state, combatants: { ...state.combatants, [me.id]: { ...me, pos: null }, [es.id]: { ...es, pos: null } } };
  const ilk = yerlesmeSorunu(bos, me, es.pos);
  if (ilk) return ilk;
  const son = { ...bos, combatants: { ...bos.combatants, [me.id]: { ...me, pos: es.pos } } };
  return yerlesmeSorunu(son, es, me.pos);
}

export function degisEvents(state: BattleState, me: Combatant, p: Record<string, unknown> | undefined, ad: string, rng: Rng): BattleEvent[] {
  const es = dostEs(state, me);
  if (!es?.pos || !me.pos) return [];
  const out: BattleEvent[] = [
    { type: 'trait_turn', actorId: me.id, trait: DEGIS, key: turnKey(state) },
    { type: 'map_effect', rule: 'imza', targetId: me.id, text: `${ad}: 5 ft hareket`, burnMove: costHexes(Number(p?.bedelFt ?? 5), state) },
    { type: 'swapped', actorId: me.id, otherId: es.id },
  ];
  // Varış: ışınlanmadaki gibi yeni altıgenin zemini, auraları ve alanları (fırsat saldırısı yok).
  for (const [id, from, to] of [[me.id, me.pos, es.pos], [es.id, es.pos, me.pos]] as const) out.push(...arrivalEvents(applyEvents(state, out), id, from, to, rng));
  return out;
}

const bardic = (c: Combatant) => (c.features ?? []).find((f) => f.effect.kind === 'inspire');
export function tempoProblem(state: BattleState, me: Combatant, p: Record<string, unknown> | undefined): string | null {
  const gerek = Number(p?.ritim ?? 3);
  if (ritimOf(me) < gerek) return `${gerek} Ritim gerekir (şu an ${ritimOf(me)}).`;
  const es = dostEs(state, me), f = bardic(me);
  if (!es) return 'Dost eşin yok.';
  return f ? inspireProblem(state, me, f, es.id, false, true) : 'Bardic Inspiration yok.';
}
export function tempoEvents(state: BattleState, me: Combatant, p: Record<string, unknown> | undefined): BattleEvent[] {
  const es = dostEs(state, me), f = bardic(me);
  return es && f ? [...ritimYaz(state, me, ritimOf(me) - Number(p?.ritim ?? 3)), ...freeInspireEvents(state, me, f, es.id)] : [];
}

/** Ritim sayacını yazar (0: etki kalkar). */
export function ritimYaz(state: BattleState, c: Combatant, n: number): BattleEvent[] {
  const id = `${RITIM}${c.id}`;
  if (n <= 0) return c.effects?.some((e) => e.id === id) ? [{ type: 'effect_ended', targetId: c.id, effectId: id, name: 'Ritim', reason: 'used' }] : [];
  return [{ type: 'effect_added', targetId: c.id, effect: ritimEtkisi(state, c, n) }];
}
function ritimEtkisi(state: BattleState, c: Combatant, n: number): ActiveEffect {
  const birim = Number((imzaPasifler(c).find((p) => p.sinif === DANS && p.etki.ritim)?.etki.ritim as { saldiri: number } | undefined)?.saldiri ?? 1);
  return { id: `${RITIM}${c.id}`, name: 'Ritim', sourceId: c.id, ritim: n, dice: { on: ['attack'], die: String(n * birim), sign: 1 }, icon: '♪', until: state.round + 100000 } as ActiveEffect;
}
/** Görev GLARGIN-MIDE (229+): savaş 1 Ritimle başlar (`imza.ts` `withImza`). */
export function withDans(state: BattleState, c: Combatant): Combatant {
  return mideOn(state) && dansMi(state, c) ? { ...c, effects: [...(c.effects ?? []), ritimEtkisi(state, c, 1)] } : c;
}

// Yürüyüş: kendi turunda yürünen yol birikir; 15 ft dolunca 1 Ritim (turda bir, en çok 3).
registerCommandEnd((_before, next, events) => {
  if (!ucOn(next) || next.status !== 'active') return [];
  const me = next.combatants[next.order[next.turnIndex] ?? ''];
  if (!dansMi(next, me)) return [];
  const adim = events.reduce((n, e) => n + (e.type === 'moved' && e.actorId === me.id && !e.free ? e.path.length : 0), 0);
  if (!adim) return [];
  const p = imzaPasifler(me).find((x) => x.sinif === DANS && x.etki.ritim)?.etki.ritim as { yolFt: number; enCok: number } | undefined;
  const once = dansYolu(next, me), son = once + hexToFt(adim, next);
  const out: BattleEvent[] = [{ type: 'trait_turn', actorId: me.id, trait: YOL, key: `${turnKey(next)}|${son}` }];
  if (p && once < p.yolFt && son >= p.yolFt && ritimOf(me) < p.enCok) out.push(...ritimYaz(next, me, ritimOf(me) + 1));
  return out;
});
// Hiç yürümeden biten tur 1 Ritim düşürür (228: sıfırlar).
registerTurnEnd((state, id) => {
  const me = state.combatants[id];
  return dansMi(state, me) && ritimOf(me) > 0 && dansYolu(state, me) === 0 ? ritimYaz(state, me, mideOn(state) ? ritimOf(me) - 1 : 0) : [];
});
