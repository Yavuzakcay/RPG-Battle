/**
 * Işınlanma (Görev S1): büyü ya da yetenekle konum değiştirme. Komut → `teleported` olayı → reducer (yalnızca `pos`);
 * yürüme olmadığı için fırsat saldırısı ve zemin girişi tetiklenmez, sıra, konsantrasyon ve eylem ekonomisi korunur.
 * Hedef altıgen: harita içi, geçilebilir, boş, menzil içinde; görüş gerekiyorsa görüş hattı açık ve (karanlıkta)
 * görülebilir. Saf.
 */
import { moverBand } from './cells';
import { distance, neighbors, type Offset } from '../rules/hex';
import { sightBlockedBetween } from './cover';
import { canSee, lightLevelAt } from './maprules';
import { arrivalOccupant, bodyFitProblem, hexLabel, placeProblem, stackFitProblem } from './movement';
import { biyom224On } from './biyom224Surum';
import { lavaGirer } from './lavCore';
import { reachToHex } from './body';
import { govde165 } from './mesafe165';
import type { BattleEvent, BattleState, Combatant } from './types';
import { hexToFt } from '../rules/hexScale';

/** Kuyruk 18 H2: `trees` (Tree Stride): başlangıç ve varış altıgeninin yanında ağaç (zemin `a` ya da ağaç nesnesi). */
/** Kuyruk 19: `companion` 5 ft içindeki istekli bir dostu da götürür (Dimension Door); `reuse` büyü sürdükçe her tur bir kez, 5 ft hareketle (Tree Stride). */
export interface TeleportSpec { rangeFt: number; sight: boolean; trees?: boolean; companion?: boolean; reuse?: boolean;
  /** Görev HARIS-ESYA (180+; Shadowstep Cloak "başka bir loş/karanlık boş altıgene"): varış parlak ışıkta olamaz. */ dim?: boolean }

/** Hedef altıgen sorunu (yoksa null). */
export function teleportProblem(state: BattleState, actor: Combatant, to: Offset, spec: TeleportSpec): string | null {
  if (!state.map || !actor.pos) return 'Işınlanma yalnızca haritalı savaşta.';
  const why = biyom224On(state) && lavaGirer(state, actor) ? placeProblem(state, to, { ...actor, swimFt: undefined }) : placeProblem(state, to);
  if (why) return why;
  if (to.col === actor.pos.col && to.row === actor.pos.row) return 'Zaten oradasın.';
  // Görev GEM-TAM Faz 1 (132+, `syncAuras`): Gamma Attribute 20 aurasındaki düşman ışınlanamaz.
  if (actor.auraNoTeleport) return 'Işınlanma engelli (Gamma aurası).';
  // Kuyruk K69 (sürüm 53, çok altıgen): menzil gövdenin en yakın altıgeninden, varışta gövde sığmalı.
  const d = reachToHex(state, actor, to);
  if (hexToFt(d, state) > spec.rangeFt) return `${hexLabel(to)} menzil dışında (en çok ${spec.rangeFt} ft).`;
  // Kuyruk K71c (sürüm 58+): ışınlananın kendi düzeyleri (havadaki yerdekinin üstüne gelir).
  // Görev KARAR104-KALAN A8 (104+): sürü paylaşımı varışta da (`arrivalOccupant`).
  const other = arrivalOccupant(state, actor, to, moverBand(state, actor));
  if (other) return `${hexLabel(to)} dolu (${other.name}).`;
  const fit = bodyFitProblem(state, actor, to);
  if (fit) return fit;
  // Kuyruk MB3 (69+, B11): binicisini taşıyan bineğin (Fey Step) varışında yığın tavana ve döşemeye sığmalı.
  const stack = stackFitProblem(state, actor, to);
  if (stack) return stack;
  if (spec.trees && (!bodyByTree(state, actor, actor.pos) || !bodyByTree(state, actor, to))) return 'Tree Stride: başlangıç ve varış yerinin yanında ağaç olmalı.';
  if (spec.dim && lightLevelAt(state, to) === 'bright') return `${hexLabel(to)} loş ya da karanlık değil.`;
  if (spec.sight) {
    const wall = sightBlockedBetween(state, actor.pos, to, { from: actor });
    if (wall) return `${hexLabel(to)} görülmüyor (${wall}).`;
    if (!canSee(state, actor, { ...actor, pos: to })) return `${hexLabel(to)} karanlıkta, görülmüyor.`;
  }
  return null;
}

/** Işınlanılabilecek altıgenler (arayüz önizlemesi ve yapay zekâ). */
export function teleportHexes(state: BattleState, actor: Combatant, spec: TeleportSpec): Offset[] {
  if (!state.map || !actor.pos) return [];
  const out: Offset[] = [];
  const rows = state.map.tiles.length, cols = state.map.tiles[0]?.length ?? 0;
  for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
    if (teleportProblem(state, actor, { col, row }, spec) === null) out.push({ col, row });
  }
  return out;
}

export const teleportEvent = (actor: Combatant, to: Offset, label: string): BattleEvent =>
  ({ type: 'teleported', actorId: actor.id, from: actor.pos as Offset, to, label });

/** Tree Stride "ağacın 5 ft yanı": gövdenin herhangi bir altıgeni ağaca bitişik (165+ ince ızgara); değilse çapa. */
const bodyByTree = (state: BattleState, c: Combatant, at: Offset): boolean => govde165(state, c, at).some((h) => byTree(state, h));

/** Kuyruk 18 H2: altıgenin kendisi ya da bir komşusu ağaç mı (zemin `a`, ya da ağaç nesnesi). */
function byTree(state: BattleState, h: Offset): boolean {
  const size = { cols: state.map?.tiles[0]?.length ?? 0, rows: state.map?.tiles.length ?? 0 };
  return [h, ...neighbors(h, size)].some((x) => state.map?.tiles[x.row]?.[x.col] === 'a'
    || (state.map?.objects ?? []).some((o) => o.kind === 'tree' && !o.state && o.at.col === x.col && o.at.row === x.row));
}
