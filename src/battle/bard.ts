/**
 * Görev BARD (SRD 5.2.1; veriden, kodda sınıf adı yok): Bardic Inspiration (`inspire` etki türü; zar dostta süren
 * etkinin `inspire` alanı, başarısız D20 Testinde `effectDice` ikinci şans yolunda atılır ve etki biter), Font of
 * Inspiration (`font-of-inspiration`: kullanım yoksa slot), Superior Inspiration (`superior-inspiration`: savaş başı).
 * Cutting Words tepkisi `reactions.ts`'te. Saf.
 */
import { b94On } from './b94Surum';
import { hexToFt } from '../rules/hexScale';
import { canSee } from './maprules';
import { ruleVersion } from './ruleVersion';
import { resourceLeft, type BattleEvent, type BattleState, type Combatant, type UsableFeature } from './types';
import { uzak166 } from './mesafe166';

export const INSPIRATION = 'bard:bardic-inspiration';

/** Bardic Inspiration zarı (savaşçının `inspire` özelliğinden; yoksa null). */
export const inspirationDie = (c: Combatant): string | null => {
  const f = (c.features ?? []).find((x) => x.effect.kind === 'inspire');
  return f && f.effect.kind === 'inspire' ? f.effect.die ?? null : null;
};

/** Kuyruk P11 (kural sürümü 42): Bard'ın paket `ilham` ilkeli (iade, kaynaksız zar, hasar/AC hedefi). */
type Ilham = { iade?: string; kaynaksiz?: boolean; zarBoyu?: string; hedefler?: string[] };
export function ilhamOf(state: Pick<BattleState, 'kuralSurumu'>, c: Combatant): Ilham | null {
  if (ruleVersion(state) < 42) return null;
  const ps = (c.paket?.ozellikler ?? []).flatMap((f) => f.ilkeller).filter((p) => p.tur === 'ilham' && !p.kosul) as Ilham[];
  return ps.length ? Object.assign({}, ...ps) as Ilham : null;
}

/** Ödeme: kullanım, yoksa Font of Inspiration ile en düşük slot. */
function payment(actor: Combatant, f: UsableFeature, state?: Pick<BattleState, 'kuralSurumu'>): BattleEvent | null {
  if (f.resource && resourceLeft(actor, f.resource) > 0) {
    return { type: 'feature_used', actorId: actor.id, feature: f.resource, remaining: resourceLeft(actor, f.resource) - 1 };
  }
  const i = actor.traits?.includes('font-of-inspiration') ? actor.spellSlots.findIndex((n) => n > 0) : -1;
  if (i >= 0) return { type: 'slot_spent', actorId: actor.id, level: i + 1, remaining: (actor.spellSlots[i] ?? 1) - 1 };
  // Kuyruk P11: kaynak kalmadıysa paket `ilham.kaynaksiz` ile bedava (zar `zarBoyu`).
  const il = state ? ilhamOf(state, actor) : null;
  return il?.kaynaksiz ? { type: 'map_note', text: `${actor.name}: ${f.name} kaynaksız (${il.zarBoyu ?? 'd6'})` } : null;
}

/** Görev B94: ilham ödenebiliyor mu (kullanım, Font of Inspiration ile slot ya da paket kaynaksız); arayüz düğmesi için. */
export const inspirePayable = (state: Pick<BattleState, 'kuralSurumu'>, actor: Combatant, f: UsableFeature): boolean => !!payment(actor, f, state);

/**
 * Görev B94 (sürüm 94+, SRD 5.2.1 s. 31 "a creature … who can see or hear you"): hedef Bard'ı göremiyor (Blinded ya da
 * görüş hattı yok) ve duyamıyorsa (Deafened ya da ikisinden biri Silence içinde) zar verilmez.
 */
function perceives(state: BattleState, t: Combatant, actor: Combatant): boolean {
  const sees = !t.conditions.includes('Blinded') && (!state.map || canSee(state, t, actor));
  const hears = !t.conditions.includes('Deafened') && !t.silenced && !actor.silenced;
  return sees || hears;
}

export function inspireProblem(state: BattleState, actor: Combatant, f: UsableFeature, targetId: string | undefined, /** Görev OYUNCU-HEDEF-DOST */ cross = false, /** UC-ALT-SINIF (Tempo Ver): kullanım harcanmaz. */ bedava = false): string | null {
  const e = f.effect;
  if (e.kind !== 'inspire') return null;
  if (!bedava && !payment(actor, f, state)) return `${f.name}: kullanım kalmadı.`;
  if (!targetId) return 'Bir dost seçmelisin.';
  const t = state.combatants[targetId];
  if (!t || t.id === actor.id) return 'Kendinden başka bir dost seçmelisin.';
  // Görev OYUNCU-HEDEF-DOST: SRD "another creature within 60 feet" (onaylı karşı taraf da).
  if ((t.side !== actor.side && !cross) || t.hp <= 0) return 'Ayakta bir dost seçmelisin.';
  if (state.map && actor.pos && t.pos && hexToFt(uzak166(state, actor, t), state) > e.rangeFt) return `${e.rangeFt} ft içinde olmalı.`;
  if (t.effects?.some((x) => x.inspire)) return `${t.name} zaten bir Bardic Inspiration zarı taşıyor.`;
  if (b94On(state) && !perceives(state, t, actor)) return `${t.name} seni göremiyor ve duyamıyor.`;
  return null;
}

export function inspireEvents(state: BattleState, actor: Combatant, f: UsableFeature, targetId: string): BattleEvent[] {
  const e = f.effect;
  if (e.kind !== 'inspire') return [];
  const pay = payment(actor, f, state) as BattleEvent;
  const il = ilhamOf(state, actor);
  const free = pay.type === 'map_note';
  const die = free ? `1${(il?.zarBoyu ?? 'd6').replace(/^1/, '')}` : e.die ?? '1d6';
  const uses = (il?.hedefler ?? []).map((h) => (h === 'hasar' ? 'damage' : 'ac') as 'damage' | 'ac');
  return [pay, { type: 'effect_added', targetId, effect: { id: INSPIRATION, name: f.name, sourceId: actor.id, until: state.round + e.rounds - 1,
    inspire: die, icon: '🎵',
    ...(il?.iade === 'hedefte' ? { inspireKeep: 'target' as const } : il?.iade === 'kaynaga' && f.resource && !free ? { inspireKeep: 'source' as const, inspireRes: f.resource } : {}),
    ...(uses.length ? { inspireUses: uses } : {}) } }];
}

/** Görev UC-ALT-SINIF (Dans Koleji Tempo Ver): kullanım harcamadan Bardic Inspiration zarı. */
export function freeInspireEvents(state: BattleState, actor: Combatant, f: UsableFeature, targetId: string): BattleEvent[] {
  const e = f.effect;
  return e.kind !== 'inspire' ? [] : [{ type: 'effect_added', targetId, effect: { id: INSPIRATION, name: f.name, sourceId: actor.id, until: state.round + e.rounds - 1, inspire: e.die ?? '1d6', icon: '🎵' } }];
}

/** Superior Inspiration: savaş başında (inisiyatifte) kullanım en az 2'ye tamamlanır. */
export function superiorInspirationEvents(c: Combatant): BattleEvent[] {
  if (!c.traits?.includes('superior-inspiration')) return [];
  const f = (c.features ?? []).find((x) => x.effect.kind === 'inspire');
  if (!f?.resource || resourceLeft(c, f.resource) >= 2) return [];
  return [{ type: 'feature_used', actorId: c.id, feature: f.resource, remaining: 2 }];
}
