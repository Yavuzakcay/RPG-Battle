/**
 * Kuyruk K58 G1: oyuncu önizlemesi. Gerçek çözücünün kuru çalıştırması (`battle/ai/preview.ts` `previewCommand`)
 * üzerine arayüz özeti: hedef başına isabet/kritik olasılığı, hasar aralığı, kurtulma DC'si ve başarı olasılığı,
 * avantaj/dezavantaj kaynakları, dost ateşi, zorla hareket/ışınlanma varışı, fırsat saldırısı altıgenleri, tepkimeler.
 * İkinci hesap kodu yok. Keşif modu (G1b): keşfedilmemiş yüzey tepkimesi varsa sayılar tepkimesiz bir kuru
 * çalıştırmadan gelir (`yuzeyEtkilesimi: false`), sonuç hiç gösterilmez, yalnız "?" ipucu. Saf; durum değişmez.
 */
import { previewCommand, type CommandPreview, type Range } from '../../battle/ai/preview';
import { distance, type Offset } from '../../rules/hex';
import { ftToHex, hexToFt } from '../../rules/hexScale';
import type { BattleEvent, BattleState, Command, CommandContext } from '../../battle/types';
import { visibleReactions, type DiscoveryStore, type PreviewSettings } from '../../app/discovery';

import { flySpeed } from '../../battle/flight';
import { lavVarisNotu } from '../../battle/forced';
import { kenarOnizleme } from '../../battle/movement';
import type { DefenseKey } from '../reasons';
import type { HareketIfsasi } from '../../battle/stealth';
import { yuruyusIfsasi } from '../stealthView';
import { walkBudgetHexes } from '../../battle/karar101Surum';
import { HELP_CHECK_PREFIX, helpKeyName } from '../../battle/helpCheck';

export interface TargetLine {
  id: string;
  name: string;
  ally: boolean;
  self: boolean;
  hitP?: number;
  critP?: number;
  saveP?: number;
  dc?: number;
  ability?: string;
  damage: Range;
  healing: Range;
  killP: number;
  conditions: string[];
  movedTo?: Offset;
  /** Görev BIYOM-BINEK (224+): zorla hareketi lavda bitiyorsa sonucu (kıyılı, kıyısız, ateşe bağışık). */
  lav?: string;
  teleportedTo?: Offset;
  /** Avantaj/dezavantaj kaynakları ("yükseklik: avantaj"). */
  reasons: string[];
  /** Hedefe gelen hasar türleri (kuru çalıştırma olaylarının `damageType`'ı; çip, ortak simgeli). */
  dtypes: string[];
  /** Görev BOSS-ATOLYESI (124+): hasarı/etkiyi sıfırlayan ya da yarıya indiren savunma (büyüsüz silah, büyü seviyesi). */
  defense?: Array<{ key: DefenseKey; vars?: Record<string, number> }>;
}

export interface MovePreview {
  ok: boolean;
  error?: string;
  lines: TargetLine[];
  friendlyFire: number;
  selfDamage: number;
  /** Fırsat saldırısı: saldıran ve terk edilen altıgen (kırmızı çentik), beklenen hasar. */
  opportunity: Array<{ attackerId: string; at?: Offset; damage: number }>;
  /** Gösterilebilen tepkime satırları ve keşfedilmemiş tepkime var mı ("?" rozeti). */
  reactions: string[];
  mystery: boolean;
  /** Görev MB6b: binme/inme maliyeti (ft; hızın yarısı), kalan hareket, binek kontrollü olur mu, havadan düşme. */
  mount?: { kind: 'mount' | 'dismount'; costFt: number; leftFt: number; control?: 'kontrollu'; fell?: boolean };
  /** Görev BECERI-SRD (144+): kontrole yardım: bu hamlenin kontrolü yardımla avantajlı (`adv`) ya da yardım verilen dost (`give`). */
  help?: Array<{ kind: 'adv' } | { kind: 'give'; skill: string; targetId: string }>;
  /** Dar kenar (145+): yürüyüşün isteyeceği Acrobatics kontrolü (DC, düşme olasılığı; dikkatli yürünebiliyorsa onunki de). */
  kenar?: NonNullable<ReturnType<typeof kenarOnizleme>>;
  /** Görev SIPER-GIZLEN: gizliyken bu yürüyüş ortaya çıkarır (kim, neden). */
  ifsa?: HareketIfsasi;
  /** Ham önizleme (testler). */
  raw: CommandPreview;
}

/** Görev BECERI-SRD: kuru çalıştırmada kontrole yardım: hamle sahibinin tükenen yardımı (avantaj) ya da verilen yardım. */
export function helpNotes(events: BattleEvent[], actorId: string | undefined): NonNullable<MovePreview['help']> {
  const out: NonNullable<MovePreview['help']> = [];
  for (const e of events) {
    if (e.type === 'effect_ended' && e.targetId === actorId && e.effectId.startsWith(HELP_CHECK_PREFIX) && e.reason === 'used' && !out.some((x) => x.kind === 'adv')) out.push({ kind: 'adv' });
    if (e.type === 'effect_added' && e.effect.helpCheck) out.push({ kind: 'give', skill: helpKeyName(e.effect.helpCheck), targetId: e.targetId });
  }
  return out;
}

/** Görev MB6b: binme/inme satırı (motorun `mounted`/`dismounted` olayından; kural yok). */
function mountLine(state: BattleState, cmd: Command, p: CommandPreview): MovePreview['mount'] {
  if (cmd.type !== 'mount' && cmd.type !== 'dismount') return undefined;
  const e = p.events.find((x) => (x.type === 'mounted' || x.type === 'dismounted') && x.actorId === cmd.actorId) as Extract<BattleEvent, { type: 'mounted' | 'dismounted' }> | undefined;
  const a = state.combatants[cmd.actorId];
  if (!e || !a) return undefined;
  const budget = walkBudgetHexes(a, state);
  const left = hexToFt(Math.max(0, budget - a.movementUsed - e.cost), state);
  // Uçamayan binici havadaki binekten inince komut sonunda düşer (MB3).
  const fell = (e.type === 'dismounted' && (e.toFt ?? a.altitudeFt ?? 0) > 0 && flySpeed(a) <= 0) || undefined;
  return { kind: e.type === 'mounted' ? 'mount' : 'dismount', costFt: hexToFt(e.cost, state), leftFt: left,
    ...(e.type === 'mounted' && e.control === 'kontrollu' ? { control: 'kontrollu' as const } : {}), ...(fell ? { fell } : {}) };
}

/** Hedefe gelen hasar türleri, olay sırasıyla (saldırı, alan/kurtarma, ek hasar, süregelen hasar; ikinci tür dahil). */
export function damageTypesOf(events: BattleEvent[], targetId: string): string[] {
  const out = new Set<string>();
  for (const e of events) {
    const x = e as { targetId?: string; damageType?: unknown; secondary?: { type?: unknown } };
    if (x.targetId !== targetId) continue;
    for (const d of [x.damageType, x.secondary?.type]) if (typeof d === 'string' && d && d !== 'none') out.add(d.toLowerCase());
  }
  return [...out];
}

const reasonsOf = (events: BattleEvent[], targetId: string): string[] => {
  const out = new Set<string>();
  for (const e of events) {
    if (e.type === 'attack_resolved' && e.targetId === targetId && e.mode !== 'normal') for (const r of e.reasons ?? []) out.add(`${r}: ${e.mode}`);
    if (e.type === 'save_resolved' && e.targetId === targetId && e.mode !== 'normal') for (const r of e.reasons ?? []) out.add(`${r}: ${e.mode}`);
  }
  return [...out];
};

/** Görev BOSS-ATOLYESI: kuru çalıştırmada hedefin savunma nedenleri (`attack_resolved.guard`, `spell_immune`). */
export function defenseOf(events: BattleEvent[], targetId: string): NonNullable<TargetLine['defense']> {
  const out = new Map<string, { key: DefenseKey; vars?: Record<string, number> }>();
  for (const e of events) {
    if (e.type === 'attack_resolved' && e.targetId === targetId && e.guard) out.set(e.guard, { key: e.guard === 'bagisik' ? 'silahBagisik' : 'silahDirenc' });
    if (e.type === 'spell_immune' && e.targetId === targetId) out.set('buyu', { key: 'buyuBagisik', vars: { seviye: e.level, n: e.immuneTo } });
  }
  return [...out.values()];
}

/** Fırsat saldırılarının terk edilen altıgeni: yürüyüş yolunda saldıranın erişiminden çıkılan son altıgen. */
function oaHexes(state: BattleState, cmd: Command, events: BattleEvent[]): Array<{ attackerId: string; at?: Offset }> {
  const mover = 'actorId' in cmd ? cmd.actorId : undefined;
  const start = mover ? state.combatants[mover]?.pos ?? undefined : undefined;
  const path = [...(start ? [start] : []), ...events.flatMap((e) => (e.type === 'moved' && e.actorId === mover ? e.path : []))];
  const out: Array<{ attackerId: string; at?: Offset }> = [];
  for (const e of events) {
    if (!(e.type === 'attack_resolved' && e.opportunity && e.targetId === mover)) continue;
    const ap = state.combatants[e.actorId]?.pos;
    const reach = Math.max(1, Math.round(ftToHex((e as { reachFt?: number }).reachFt ?? 5, state)));
    const i = ap ? path.findIndex((h, k) => k < path.length - 1 && distance(h, ap) <= reach && distance(path[k + 1] as Offset, ap) > reach) : -1;
    out.push({ attackerId: e.actorId, ...(i >= 0 ? { at: path[i] } : {}) });
  }
  return out;
}

/** Görev BOSS-ATOLYESI: büyüden hiç etkilenmeyen (yalnız `spell_immune` olayı olan) hedefin satırı. */
function immuneOnly(state: BattleState, p: CommandPreview): TargetLine[] {
  const zero = { min: 0, avg: 0, max: 0 };
  const seen = new Set(p.targets.map((t) => t.id));
  const actor = state.combatants[(p.events.find((e) => e.type === 'spell_immune') as { actorId?: string } | undefined)?.actorId ?? ''];
  return p.events.filter((e): e is Extract<BattleEvent, { type: 'spell_immune' }> => e.type === 'spell_immune' && !seen.has(e.targetId))
    .filter((e, i, xs) => xs.findIndex((x) => x.targetId === e.targetId) === i)
    .map((e) => ({ id: e.targetId, name: state.combatants[e.targetId]?.name ?? e.targetId, ally: !!actor && state.combatants[e.targetId]?.side === actor.side, self: false,
      damage: zero, healing: zero, killP: 0, conditions: [], reasons: [], dtypes: [], defense: defenseOf(p.events, e.targetId) }));
}

/** Tepkimesiz durum (keşfedilmemiş tepkimenin sonucu sızmasın). */
const noReactions = (s: BattleState): BattleState => ({ ...s, yuzeyEtkilesimi: false });

/** `gm`: Game Master görünümü (her şeyi görür; varsayılan: bağlam Game Master'sa). */
export function movePreview(state: BattleState, cmd: Command, ctx: CommandContext | undefined, disc: DiscoveryStore, set: PreviewSettings, gm = !!ctx?.isGm): MovePreview {
  const full = previewCommand(state, cmd, ctx);
  const rows = [...new Set(full.triggers.filter((x) => !x.startsWith('zone:')))];
  const vis = visibleReactions(rows, disc, set, gm);
  const p = vis.hidden.length ? previewCommand(noReactions(state), cmd, ctx) : full;
  const oa = oaHexes(state, cmd, p.events);
  const kenar = cmd.type === 'move' && cmd.toFt === undefined ? kenarOnizleme(state, cmd.actorId, cmd.to) : null;
  const ifsa = p.ok ? yuruyusIfsasi(state, cmd, p.events) : null;
  return {
    ...(kenar ? { kenar } : {}), ...(ifsa ? { ifsa } : {}),
    ok: p.ok, ...(p.error ? { error: p.error } : {}),
    lines: p.targets.map((t): TargetLine => {
      const hedef = state.combatants[t.id], lav = t.movedTo && hedef ? lavVarisNotu(state, hedef, t.movedTo) : null;
      const sv = p.events.find((e): e is Extract<BattleEvent, { type: 'save_resolved' }> => e.type === 'save_resolved' && e.targetId === t.id);
      return {
        id: t.id, name: state.combatants[t.id]?.name ?? t.id, ally: t.ally, self: t.self,
        ...(t.hitP !== undefined ? { hitP: t.hitP } : {}), ...(t.critP !== undefined ? { critP: t.critP } : {}),
        ...(t.saveP !== undefined ? { saveP: t.saveP } : {}), ...(sv ? { dc: sv.dc, ability: sv.ability } : {}),
        damage: t.damage, healing: t.healing, killP: t.killP,
        conditions: Object.entries(t.conditions).filter(([, v]) => v > 0.01).map(([k]) => k),
        ...(t.movedTo ? { movedTo: t.movedTo } : {}), ...(lav ? { lav } : {}), ...(t.teleportedTo ? { teleportedTo: t.teleportedTo } : {}),
        reasons: reasonsOf(p.events, t.id),
        dtypes: t.damage.max > 0 ? damageTypesOf(p.events, t.id) : [],
        ...(defenseOf(p.events, t.id).length ? { defense: defenseOf(p.events, t.id) } : {}),
      };
    }).concat(immuneOnly(state, p)),
    friendlyFire: p.friendlyFire, selfDamage: p.selfDamage,
    opportunity: p.opportunity.map((o, i) => ({ ...o, ...(oa[i]?.at ? { at: oa[i]?.at } : {}) })),
    reactions: vis.shown, mystery: vis.hidden.length > 0 && set.hints,
    ...(mountLine(state, cmd, p) ? { mount: mountLine(state, cmd, p) } : {}),
    ...(helpNotes(p.events, 'actorId' in cmd ? cmd.actorId : undefined).length ? { help: helpNotes(p.events, 'actorId' in cmd ? cmd.actorId : undefined) } : {}),
    raw: p,
  };
}

/**
 * K59: yürüyüş dokunuşunun kararı (dokun-önizle / dokun-onayla; arayüz `MapBattle` bunu çağırır). Önizleme açık ve
 * fırsat saldırısı (ya da gizliyken ortaya çıkma) varsa ilk dokunuş önizleme (çentik), aynı altıgene ikinci dokunuş yürür; başka altıgene dokunmak
 * yeni önizleme; fırsat saldırısı yoksa ya da önizleme kapalı/keşif modunda doğrudan yürür.
 */
export function moveTap(aim: { to: Offset } | null, to: Offset, on: boolean, preview: () => MovePreview): { kind: 'aim'; pv: MovePreview } | { kind: 'run' } {
  if (!on || (aim && aim.to.col === to.col && aim.to.row === to.row)) return { kind: 'run' };
  const pv = preview();
  return pv.ok && (pv.opportunity.length || pv.kenar || pv.ifsa) ? { kind: 'aim', pv } : { kind: 'run' };
}

export const pct = (p: number | undefined): string => (p === undefined ? '–' : `%${Math.round(p * 100)}`);
export const rangeText = (r: Range): string => (r.max <= 0 ? '0' : r.min === r.max ? String(r.max) : `${r.min}–${Math.round(r.avg)}–${r.max}`);
