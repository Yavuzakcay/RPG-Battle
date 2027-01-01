/**
 * Görev ASTROLOG-BURC (231+): Burç Ruhu (Astrolog). Ruh savaşçı değildir: hedef alınmaz, yer kaplamaz, sıra almaz; savaşçıda
 * yalnız `burc` (burç kimliği). Veri `data/burclar.json`. Astrolog 0 HP ya da Incapacitated iken güç kalkar (`burcGucu`).
 * - Süren etkiler (AC, kurtulma, konsantrasyon, tırmanma, yüzme, direnç, aura) reducer sonunda eşitlenir (`syncBurc`).
 * - Koç ve Boğa savaş başında (`burcBaslat`, inisiyatif zarından önce); Başak `data/imza.json` eylemi.
 * - Akrep `hitExtras`, Yay saldırı zarı, Kova Yardım menzili buradan okur. Saf.
 */
import { BURC_KAYNAK, burcById, type Burc } from '../rules/burc';
import { isIncapacitated } from '../rules/conditions';
import { hexToFt } from '../rules/hexScale';
import { adjacent3D, rangeGap } from './adjacency';
import { BURC_VERSION } from './burcSurum';
import { levelIn } from './classLevel';
import type { ActiveEffect, BattleState, Combatant } from './types';

const ON = 'imza:burc/';
/** Gücü işleyen burç: canı 0'ın üstünde, Incapacitated değil, savaş alanında. */
export function burcGucu(c: Combatant | undefined): Burc | undefined {
  return c?.burc && c.hp > 0 && !isIncapacitated(c.conditions) && !c.offFloor ? burcById(c.burc) : undefined;
}
const has = (r: Record<string, number> | undefined) => !!r && BURC_KAYNAK in r;
const drop = (r: Record<string, number>): Record<string, number> => { const { [BURC_KAYNAK]: _b, ...rest } = r; return rest; };

/** Savaş başı, inisiyatif zarından önce. 230 ve altı: burç ve Başak hakkı silinir. */
export function burcBaslat(c: Combatant, surum: number): Combatant {
  if (surum < BURC_VERSION) {
    if (c.burc === undefined) return c;
    const { burc: _b, ...rest } = c;
    return { ...rest, ...(has(c.resources) ? { resources: drop(c.resources) } : {}), ...(c.resourceCaps && has(c.resourceCaps) ? { resourceCaps: drop(c.resourceCaps) } : {}) } as Combatant;
  }
  const g = burcGucu(c)?.id;
  if (g === 'koc') return { ...c, initiativeBonus: c.initiativeBonus + c.proficiency };
  if (g === 'boga') return { ...c, tempHp: Math.max(c.tempHp ?? 0, levelIn(c, 'imza_astrolog')) };
  return c;
}

/** Haritasız savaşta mesafe yok (yakın sayılır). */
const yakin = (state: BattleState, a: Combatant, b: Combatant, ft: number): boolean =>
  !state.map || (!!a.pos && !!b.pos && (ft <= 5 ? adjacent3D(state, a, b) : hexToFt(rangeGap(state, a, b), state) <= ft));
const dostMu = (a: Combatant, b: Combatant): boolean => a.id !== b.id && a.side === b.side && b.hp > 0 && !b.summon?.gone && !b.offFloor;

/** Savaşçıda şu an olması gereken burç etkileri (en çok bir kendi, bir Aslan aurası). */
function olmali(state: BattleState, c: Combatant, auralar: Combatant[]): ActiveEffect[] {
  const fx = (b: Burc, sahip: string): ActiveEffect => ({ ...b.etki, id: `${ON}${b.id}`, name: `Burç Ruhu: ${b.ad.tr}`, sourceId: sahip, icon: b.simge });
  const b = burcGucu(c);
  if (b?.etki && (b.dostFt === undefined || Object.values(state.combatants).some((o) => dostMu(c, o) && yakin(state, c, o, b.dostFt as number)))) return [fx(b, c.id), ...aura()];
  return aura();
  function aura(): ActiveEffect[] {
    if (b?.auraFt || c.hp <= 0) return [];
    const o = auralar.find((x) => dostMu(x, c) && yakin(state, x, c, burcGucu(x)?.auraFt ?? 0));
    return o ? [fx(burcGucu(o) as Burc, o.id)] : [];
  }
}

/** Reducer sonu: burç etkileri ve Balık'ın yüzme hızı duruma göre eşitlenir; değişiklik yoksa aynı durum. */
export function syncBurc(state: BattleState): BattleState {
  const hepsi = Object.values(state.combatants);
  if (!hepsi.some((c) => c.burc)) return state;
  const auralar = hepsi.filter((c) => burcGucu(c)?.auraFt);
  let combatants = state.combatants;
  for (const c of hepsi) {
    const want = olmali(state, c, auralar);
    const cur = (c.effects ?? []).filter((e) => e.id.startsWith(ON));
    let next = c;
    if (want.length !== cur.length || want.some((w, i) => w.id !== cur[i]?.id || w.sourceId !== cur[i]?.sourceId)) next = { ...next, effects: [...(c.effects ?? []).filter((e) => !e.id.startsWith(ON)), ...want] };
    // Balık: yürüme hızı kadar yüzme hızı (biçim değiştirmişken biçimin yüzme hızı geçerli).
    if (c.burc && burcById(c.burc)?.yuzme && !c.shape) {
      const yuz = burcGucu(c) ? c.speed : undefined;
      if (c.swimFt !== yuz) { const { swimFt: _s, ...rest } = next; next = yuz === undefined ? rest as Combatant : { ...rest, swimFt: yuz } as Combatant; }
    }
    if (next !== c) combatants = { ...combatants, [c.id]: next };
  }
  return combatants === state.combatants ? state : { ...state, combatants };
}

/** Yay: menzilli silah ve menzilli büyü saldırısında isabet eki. */
export const burcIsabet = (c: Combatant, ranged: boolean): number => (ranged && c.burc ? burcGucu(c)?.menzilliIsabet ?? 0 : 0);
/** Akrep: turda bir isabete ek zar (işaret `traitTurns`). */
export const BURC_VURUS = 'imza:burc-akrep';
export function burcVurusu(c: Combatant, silahsiz: boolean): { ad: string; zar: string; tur: string } | null {
  const b = c.burc && !silahsiz ? burcGucu(c) : undefined;
  return b?.isabet ? { ad: `Burç Ruhu: ${b.ad.tr}`, zar: b.isabet.zar, tur: b.isabet.tur } : null;
}
/**
 * Büyü saldırısında turda bir kezlik isabet eklerinin işareti (`attack_resolved.traitTurns`): Akrep ve Göksel Uyanış. Sonraki ışın ve
 * saldırı görür. 230 ve altında yazılmaz (Göksel Uyanış orada ışın başına işler).
 */
export const UYANIS_VURUS = 'celestial-strike';
export function buyuIsareti(state: BattleState, t: Record<string, string> | undefined): { traitTurns?: Record<string, string> } {
  const e = (state.kuralSurumu ?? 1) >= BURC_VERSION ? Object.entries(t ?? {}).filter(([k]) => k === BURC_VURUS || k === UYANIS_VURUS) : [];
  return e.length ? { traitTurns: Object.fromEntries(e) } : {};
}
/** İşaretin okunduğu savaşçı: 231+ güncel hâli (`actor` büyünün başındaki hâl olabilir). */
export const isaretSahibi = (state: BattleState, c: Combatant): Combatant => ((state.kuralSurumu ?? 1) >= BURC_VERSION ? state.combatants[c.id] ?? c : c);
/** Kova: Yardım eylemi bu uzaklıktan. */
export function burcYardimi(state: BattleState, a: Combatant, b: Combatant): boolean {
  const ft = a.burc ? burcGucu(a)?.yardimFt : undefined;
  return ft !== undefined && yakin(state, a, b, ft);
}
