/**
 * Görev CUGGUL-KAYIT (kural sürümü 181): Cuggul ağının uyanması. Komut sonunda, bu komutta canı (ya da geçici canı) azalan ya da
 * kendisi saldıran (sıkışınca) sakin Cuggul'dan başlayarak aynı kabilenin, aralarında en çok `agFt` olan halkalarla bağlı bütün sakin
 * üyeleri süresiz `SAVUNMA` işareti alır. Tek vuruşta düşen Cuggul da ağını uyandırır. Olay var olan `effect_added` (kayıt sürümü aynı).
 */
import { hexToFt } from '../rules/hexScale';
import { applyEvents } from './reduce';
import { cuggulOn } from './cuggulSurum';
import { SAVUNMA, sakinCuggul } from './cuggulCore';
import { uzak166 } from './mesafe166';
import { registerCommandEnd } from './turnHooks';
import type { BattleEvent, BattleState, Combatant } from './types';

const can = (c: Combatant): number => c.hp + (c.tempHp ?? 0);

/** Kışkırtılan Cuggul'un ağı (kendisi dahil, `s` sırasıyla); bağ yalnız haritada ve aynı tarafta. */
function agi(s: BattleState, ilk: Combatant, sakinler: Combatant[]): Combatant[] {
  const y = sakinCuggul(s, ilk);
  if (!y) return [];
  const bagli = new Set([ilk.id]);
  const sira = [ilk];
  for (let c = sira.shift(); c; c = sira.shift()) {
    for (const o of sakinler) {
      if (bagli.has(o.id) || o.side !== ilk.side || sakinCuggul(s, o)?.kabile !== y.kabile || !o.pos || !c.pos) continue;
      if (hexToFt(uzak166(s, c, o), s) > y.agFt) continue;
      bagli.add(o.id);
      sira.push(o);
    }
  }
  return sakinler.filter((o) => bagli.has(o.id));
}

export function cuggulEvents(before: BattleState, next: BattleState, events: BattleEvent[]): BattleEvent[] {
  if (!cuggulOn(next)) return [];
  // Kök (`bolgeFt`) ağa katılmaz: yerini tutar, uyanıp kovalamaz.
  const hepsi = Object.values(next.combatants).filter((c) => { const y = sakinCuggul(next, c); return y && y.bolgeFt === undefined; });
  if (!hepsi.length) return [];
  const saldiran = new Set(events.flatMap((e) => (e.type === 'attack_resolved' || e.type === 'area_used' ? [e.actorId] : [])));
  const out: BattleEvent[] = [];
  let s = next;
  for (const c0 of hepsi) {
    const eski = before.combatants[c0.id];
    if (!saldiran.has(c0.id) && !(eski && can(eski) > can(c0))) continue;
    // Düşen üyenin konumu ağın bağını kurar, ama işareti yalnız ayaktakiler alır.
    for (const o of agi(s, s.combatants[c0.id] as Combatant, Object.values(s.combatants).filter((c) => sakinCuggul(s, c)))) {
      if (o.hp <= 0) continue;
      const e: BattleEvent = { type: 'effect_added', targetId: o.id, effect: { id: SAVUNMA, name: 'Ağ savunması', sourceId: c0.id, icon: '🍄' } };
      out.push(e);
      s = applyEvents(s, [e]);
    }
  }
  return out;
}
registerCommandEnd((before, next, events) => cuggulEvents(before, next, events));
