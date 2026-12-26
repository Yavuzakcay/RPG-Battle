/**
 * Görev METIN-DUZELT PR C (kural sürümü 203; `../metinDuzelt3Surum.ts`): Sarsan Yankı'nın (Yankı Adımı Çizmeleri) sayımı. Yalnız
 * `herDurum` yazan `durumVerince` ilkelinde: sahibinin kendi komutuyla düşmanın üstünde yeni beliren her durum (büyü, Topple, Shove,
 * Grapple, sınıf özelliği, itilince düşme), artan Exhaustion, Slow (büyü ya da ustalık) ve Sap işareti. 202 ve altında, `herDurum`
 * yazmayan ilkelde yalnız kaynağı yazılı durumlar (`p136.ts` `olayTaramasi`). Saf.
 */
import { conditions } from '../../data';
import { metinDuzelt3On } from '../metinDuzelt3Surum';
import type { BattleEvent, BattleState, Combatant, Command } from '../types';

/** Invisible'ı kimse düşmanına vermez: düşmanın kendi tepkisidir. */
const sayilan = () => conditions.all.filter((c) => c !== 'Invisible');

/** Slow (büyüsü ya da ustalık işareti) ya da Sap işareti. */
const isaret = (e: BattleEvent, owner: string, id: string): boolean =>
  (e.type === 'mastery_applied' && e.actorId === owner && e.targetId === id && (e.mark?.mark.kind === 'sap' || e.mark?.mark.kind === 'slow'))
  || (e.type === 'effect_added' && e.targetId === id && e.effect.sourceId === owner && !!e.effect.slowed);

/** Durumu veren: olaydaki kaynak, yoksa hedefe en son dokunan (komutun içinde tepkiyle vuran dostun Topple'ı onundur). */
function vereni(events: BattleEvent[], id: string, cond: string, owner: string): string {
  let son = owner;
  for (const e of events) {
    if ((e.type === 'attack_resolved' || e.type === 'save_resolved' || e.type === 'mastery_applied') && e.targetId === id) son = e.actorId;
    else if (e.type === 'condition_changed' && e.present && e.targetId === id && e.condition === cond) return e.sourceId ?? son;
    else if (e.type === 'effect_added' && e.targetId === id && e.effect.grants?.includes(cond)) return e.effect.sourceId ?? son;
    else if (e.type === 'grappled' && e.targetId === id && (cond === 'Grappled' || cond === 'Restrained')) return e.by;
  }
  return son;
}

/** Sahibin bu komutta durum verdiği düşmanlar (düşen, bayıltılan ve sahibin tarafına geçen yaratık sayılmaz). */
export function herDurumHedefleri(before: BattleState, next: BattleState, events: BattleEvent[], cmd: Command): { ownerId: string; hedefler: string[] } | null {
  if (!metinDuzelt3On(next) || !('actorId' in cmd) || cmd.type === 'end_turn') return null;
  const me: Combatant | undefined = next.combatants[(cmd as { actorId: string }).actorId];
  if (!me?.paket?.ozellikler.some((f) => f.ilkeller.some((p) => p.herDurum === true))) return null;
  const hedefler = Object.values(next.combatants).filter((t) => {
    const b = before.combatants[t.id];
    if (!b || t.side === me.side || t.hp <= 0 || t.knockedOut || t.offFloor) return false;
    return (t.exhaustion ?? 0) > (b.exhaustion ?? 0) || events.some((e) => isaret(e, me.id, t.id))
      || sayilan().some((k) => t.conditions.includes(k) && !b.conditions.includes(k) && vereni(events, t.id, k, me.id) === me.id);
  }).map((t) => t.id);
  return { ownerId: me.id, hedefler };
}
