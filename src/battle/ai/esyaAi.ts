/**
 * Görev HARIS-ESYA (kural sürümü 180+; DECISIONS.md HARIS-ESYA): eşyasıyla ışınlanabilen, canavar tabanlı boss (Haris: Helm of
 * Teleportation'ın Misty Step'i, Shadowstep Cloak'ın Gölge Adımı). Yalnız böyle bir eşyası olan tabanlı kâğıtta; saf.
 * - Vuruş yeri: silahla vuracakken uzun menzilin ya da bitişik düşmanın dezavantajı saldırı avantajını (Gambler's Edge Ring) ve Sneak
 *   Attack'ı söndürüyorsa vuruşun iyi olduğu yere geçer: yürüyüş yetiyorsa yürür (yük harcanmaz), yetmiyorsa ya da kıstırılmışsa ışınlanır.
 * - Kaçış: eylemi bitmiş, kıstırılmışsa ışınlanıp uzaklaşır; ağır yaralıysa düşmanların görüşünden çıkan yere geçer. Görünmezken (Ölüm Perdesi) büyü yapmaz: büyü görünmezliği bitirir.
 * Pelerinin gücü (kısa dinlenmede dolar, büyü değildir) miğferden önce; ikisi de motorun kendi kuralıyla (Gölge Adımı yalnız loştan loşa).
 */
import data from '../../../data/yapay-zeka.json';
import { adjacentFt, hexToFt } from '../../rules/hexScale';
import type { Offset } from '../../rules/hex';
import { buyuAdiyla } from '../../data';
import { isIncapacitated } from '../../rules/conditions';
import { sightBlockedBetween } from '../cover';
import { esya180On } from '../esya180Surum';
import { canSneak } from '../features';
import { speedHexes } from '../movement';
import { dugmeOf, flatNum } from '../paket/core';
import { teleportHexes, type TeleportSpec } from '../teleport';
import type { AttackOption, BattleEvent, BattleState, Combatant, Command } from '../types';

const E = data.esya180;
type Yer = { to: Offset; cost: number; kind: 'move' | 'jump'; toFt?: number };
/** `ai.ts`'in ortak yardımcıları (döngüsel içe aktarma yok). */
export interface EsyaAraclari {
  dene: (s: BattleState, a: Combatant, c: Command) => { ok: boolean; events?: BattleEvent[] };
  konumda: (s: BattleState, a: Combatant, to: Offset) => BattleState;
  yerler: (s: BattleState, a: Combatant) => Yer[];
  yuru: (s: BattleState, a: Combatant, sira: Yer[]) => Command | null;
  aralik: (s: BattleState, a: Combatant, at: Offset, f: Combatant) => number;
  risk: (s: BattleState, a: Combatant, at: Offset) => number;
  ort: (o: AttackOption) => number;
  /** Öncelik sırasıyla düşmanlar. */
  dusmanlar: (s: BattleState, a: Combatant) => Combatant[];
}
interface Isinlanma { spec: TeleportSpec; kalan: number; buyu: boolean; komut: (to: Offset) => Command }

/** Bossun eşyayla bonus eylemli ışınlanmaları (yükü bitmiş olanlar da: `kalan` 0). */
export function esyaIsinlanmalari(a: Combatant): Isinlanma[] {
  const out: Isinlanma[] = [];
  for (const f of a.features ?? []) {
    const d = f.effect.kind === 'paket' ? dugmeOf(a, f.key) : undefined;
    const p = d?.tetik === 'bonus' && d.feat.key.startsWith('esya:') ? d.prims.find((x) => x.p.tur === 'isinlan')?.p : undefined;
    if (p) out.push({ spec: { rangeFt: flatNum(p.mesafeFt, a), sight: p.gorus !== false, dim: p.varisLos === true }, kalan: f.resource ? a.resources[f.resource] ?? 0 : 1, buyu: false,
      komut: (to) => ({ type: 'use_feature', actorId: a.id, feature: f.key, to }) });
  }
  for (const [ad, r] of Object.entries(a.freeSpells ?? {})) {
    const sp = r.startsWith('item:') ? buyuAdiyla(ad) : undefined;
    if (sp?.mechanics.teleport && sp.castingTime === 'bonus') out.push({ spec: sp.mechanics.teleport, kalan: a.resources[r] ?? 0, buyu: true,
      komut: (to) => ({ type: 'cast_spell', actorId: a.id, spellName: sp.name, targetHex: to }) });
  }
  return out;
}

/** Bu durumda silahla en iyi vuruşun beklenen hasarı (Sneak Attack dahil; kuru çalıştırmanın kipi ve AC'siyle). */
function vurus(s: BattleState, a: Combatant, hedefler: Combatant[], x: EsyaAraclari): number {
  let en = 0;
  for (const t of hedefler) for (const option of a.weaponOptions) {
    if (option.spell) continue;
    const r = x.dene(s, a, { type: 'attack', actorId: a.id, targetId: t.id, option });
    const e = r.ok ? r.events?.find((q) => q.type === 'attack_resolved') : undefined;
    if (e?.type !== 'attack_resolved' || e.autoMiss) continue;
    const p = Math.min(0.95, Math.max(0.05, (21 + e.total - e.natural - e.targetAc) / 20));
    const isabet = e.mode === 'advantage' ? 1 - (1 - p) ** 2 : e.mode === 'disadvantage' ? p * p : p;
    en = Math.max(en, isabet * (x.ort(option) + (canSneak(s, a, t, option, e.mode) ? a.sneakAttackDice * 3.5 : 0)));
  }
  return en;
}

/** Eşyayla ışınlanan bossun yer kararı (yoksa null). `now`: bu yerden seçilmiş eylem. */
export function esyaYerKarari(state: BattleState, actor: Combatant, now: Command | null, canAct: boolean, x: EsyaAraclari): Command | null {
  if (!esya180On(state) || !actor.tabanId || actor.summon || !state.map || !actor.pos) return null;
  const hepsi = esyaIsinlanmalari(actor);
  if (!hepsi.length) return null;
  const gorunmez = !!actor.effects?.some((e) => e.breakOnAct && e.grants?.includes('Invisible'));
  const yollar = actor.economy.bonus ? [] : hepsi.filter((q) => q.kalan > 0);
  const foes = x.dusmanlar(state, actor).filter((f) => f.pos);
  if (!foes.length) return null;
  const temas = (s: BattleState, a: Combatant, h: Offset) => foes.filter((f) => adjacentFt(x.aralik(s, a, h, f), s)).length;
  const yakin = (h: Offset) => Math.min(...foes.map((f) => x.aralik(state, actor, h, f)));
  const kistirilmis = temas(state, actor, actor.pos);
  const git = (c: Command): Command | null => (x.dene(state, actor, c).ok ? c : null);

  if (!canAct) {
    // Kaçış: kıstırılmışken en uzak yer; ağır yaralıyken onu en az düşmanın görebildiği yer (eşitlikte en uzağı). Fırsat saldırısı doğurmaz.
    const kisti = kistirilmis > 0 && (actor.hp <= actor.maxHp * E.kacisCan || kistirilmis >= E.kusatma);
    const goren = (h: Offset) => foes.filter((f) => !isIncapacitated(f.conditions) && sightBlockedBetween(state, f.pos as Offset, h) === null).length;
    const simdi = !kisti && actor.hp <= actor.maxHp * E.siperCan ? goren(actor.pos) : 0;
    if (!kisti && !simdi) return null;
    for (const y of yollar) {
      if (y.buyu && gorunmez) continue;
      const uzak = teleportHexes(state, actor, y.spec).filter((h) => !temas(state, actor, h) && x.risk(state, actor, h) < 50)
        .map((h) => ({ h, d: yakin(h), g: 0 })).sort((p, q) => q.d - p.d || p.h.row - q.h.row || p.h.col - q.h.col);
      const aday = kisti ? uzak : uzak.map((q) => ({ ...q, g: goren(q.h) })).filter((q) => q.g < simdi).sort((p, q) => p.g - q.g || q.d - p.d || p.h.row - q.h.row || p.h.col - q.h.col);
      for (const { h } of aday.slice(0, 3)) { const c = git(y.komut(h)); if (c) return c; }
    }
    return null;
  }

  // Vuruş yeri: yalnız Attack eylemi başlamamışken ve bu yerin en iyi eylemi silah vuruşuyken (ya da hiç eylem yokken).
  if (actor.economy.action || (now && now.type !== 'attack')) return null;
  const hedefler = foes.slice(0, E.hedefAday);
  const menzilFt = Math.max(5, ...actor.weaponOptions.filter((o) => !o.spell).map((o) => (o.ranged ? o.range?.[0] ?? 0 : o.reachFt ?? 5)));
  const esik = vurus(state, actor, hedefler, x) * E.oran;
  // Üst sınır: avantajlı (en çok %99,75 isabet) ve Sneak Attack'lı en güçlü silah da eşiği geçemiyorsa hiçbir yer geçemez; aranmaz.
  if (esik > 0.9975 * (Math.max(0, ...actor.weaponOptions.filter((o) => !o.spell).map(x.ort)) + actor.sneakAttackDice * 3.5)) return null;
  /** Yürünebilen yerlerden vuruşun iyi olduğu en ucuz yer. */
  const yuruyus = (s: BattleState, a: Combatant, kime: Combatant[]): { v: number; yer: Yer } | null => {
    let en: { v: number; yer: Yer } | null = null;
    const uygun = x.yerler(s, a).filter((q) => q.kind === 'move' && !temas(s, a, q.to)).sort((p, q) => p.cost - q.cost || p.to.row - q.to.row || p.to.col - q.to.col);
    for (const t of kime) {
      const aday = uygun.filter((q) => hexToFt(x.aralik(s, a, q.to, t), s) <= menzilFt && x.risk(s, a, q.to) < 50).slice(0, E.yerAday);
      for (const yer of aday) {
        const orada = x.konumda(s, a, yer.to);
        const v = vurus(orada, orada.combatants[a.id] as Combatant, [t], x);
        if (v > 0 && v >= esik && (!en || v > en.v)) en = { v, yer };
      }
    }
    return en;
  };
  // Kıstırılmamışsa yürüyüş yeter: yük harcanmaz.
  if (!kistirilmis) {
    const y = yuruyus(state, actor, hedefler);
    const c = y ? x.yuru(state, actor, [y.yer]) : null;
    if (c) return c;
  }
  const kalanFt = hexToFt(Math.max(0, speedHexes(actor, state) - actor.movementUsed), state);
  for (const y of yollar) {
    const yerler = teleportHexes(state, actor, y.spec).filter((h) => !temas(state, actor, h) && x.risk(state, actor, h) < 50);
    for (const t of hedefler) {
      // Hedefe normal menzilde en uzak yer; menzile girilemiyorsa hedefe en çok yaklaştıran yer (kalan hareketle tamamlanır).
      const aday = yerler.map((h) => ({ h, ft: hexToFt(x.aralik(state, actor, h, t), state) }))
        .sort((p, q) => Number(q.ft <= menzilFt) - Number(p.ft <= menzilFt) || (p.ft <= menzilFt ? q.ft - p.ft : p.ft - q.ft) || p.h.row - q.h.row || p.h.col - q.h.col).slice(0, E.yerAday)
        .filter((q, i) => q.ft <= menzilFt || (i === 0 && q.ft - menzilFt <= kalanFt));
      for (const { h, ft } of aday) {
        const orada = x.konumda(state, actor, h); const ben = orada.combatants[actor.id] as Combatant;
        const v = ft <= menzilFt ? vurus(orada, ben, [t], x) : yuruyus(orada, ben, [t])?.v ?? 0;
        const c = v > 0 && v >= esik ? git(y.komut(h)) : null;
        if (c) return c;
      }
    }
  }
  return null;
}
