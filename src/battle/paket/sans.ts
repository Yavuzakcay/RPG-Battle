/**
 * Görev P6: ek paket ikinci şans girişleri (tek zar çözümü girişi `effectDice.ts` `secondChances`):
 * - d20 alt sınırı (`zarEtkisi.d20AltSinir`; sahibin süren etkisi `pkD20Min`),
 * - zar mührü (`zarMuhru`: sahibinde saklı d20'ler `pkMuhur` etkileri; kendisi, menzildeki dost ya da düşman),
 * - zorla sonuç (`tepki` etkisi `zorlaSonuc`: tepki + kaynak; başarı ya da başarısızlık sayılır).
 * Kimin hangi kaynağa menzilde olduğu reducer türetimidir (`syncAuras` → `Combatant.pkSans`; replay aynı). Saf; ağır içe
 * aktarma yok.
 */
import { gap64 } from '../adjacency';
import { isIncapacitated } from '../../rules/conditions';
import type { ExtraDie } from '../../rules/attack';
import type { BattleState, Combatant } from '../types';
import { ruleVersion } from '../ruleVersion';
import { hexToFt } from '../../rules/hexScale';

type On = 'attack' | 'save' | 'check';
const ON: Record<string, On> = { saldiri: 'attack', kurtulma: 'save', kontrol: 'check' };
export interface PkSans {
  holderId: string;
  kind: 'muhur' | 'zorla' | 'yenile';
  /** Görev KUCUK-MOTOR 1 (198 verisi): zorla sonuç yerine düşmanın tutan zarı yeniden atılır. */
  yeniden?: boolean;
  /** P9 yenile: iki zar, iyisi. */
  twice?: boolean;
  /** YAKINDA-SIFIR Tur 4 (zarYenile `mod: arti`): başarısız zara sabit ek (yalnız başarıya çevirecekse) ya da zar. */
  plus?: number;
  plusDie?: string;
  /** Testi atan, sahibin dostu (kendisi dahil) mi düşmanı mı. */
  foe: boolean;
  on: On[];
  label: string;
  /** Mühür: saklı zarlar (etki kimliği, değer). */
  values?: Array<{ effectId: string; v: number }>;
  resource?: string;
  reaction?: boolean;
}

type Paket = NonNullable<Combatant['paket']>;
type PrimRow = { f: Paket['ozellikler'][number]; p: Paket['ozellikler'][number]['ilkeller'][number]; i: number };
/** Paket verisi savaşta değişmez nesne: (paket, tür) başına bir kez süzülür (her olayda sorulur; YZ süresi, MAHSER-YOL-A PR2b). */
const primCache = new WeakMap<Paket, Map<string, PrimRow[]>>();
const prims = (c: Combatant, tur: string): PrimRow[] => {
  if (!c.paket) return [];
  let m = primCache.get(c.paket);
  if (!m) { m = new Map(); primCache.set(c.paket, m); }
  let v = m.get(tur);
  if (!v) { v = (c.paket.ozellikler ?? []).flatMap((f) => f.ilkeller.map((p, i) => ({ f, p, i }))).filter((x) => x.p.tur === tur); m.set(tur, v); }
  return v;
};
const resKey = (c: Combatant, id: string) => c.paket?.kaynaklar?.[id] ?? id;
const ready = (c: Combatant) => c.hp > 0 && c.life !== 'dead' && !c.summon?.gone && !isIncapacitated(c.conditions);

/** Bu savaşta mühür ya da zorla sonuç tutan biri var mı (eşitleme hesabı yoksa atlanır). */
export const anyPaketSans = (state: BattleState): boolean =>
  Object.values(state.combatants).some((c) => c.paket && (prims(c, 'zarMuhru').length > 0 || prims(c, 'tepki').some((x) => x.p.etki === 'zorlaSonuc') || prims(c, 'zarYenile').length > 0));

/** `c`'nin d20 testlerine menzildeki mühür/zorla kaynakları. */
export function paketSansOf(state: BattleState, c: Combatant): PkSans[] {
  const out: PkSans[] = [];
  for (const h of Object.values(state.combatants)) {
    if (!h.paket || !ready(h)) continue;
    const foe = h.side !== c.side;
    const near = (ft: number) => h.id === c.id || !state.map || !h.pos || !c.pos || hexToFt(gap64(state, h, c), state) <= ft;
    for (const { f, p } of prims(h, 'zarMuhru')) {
      const kim = (p.kim as string[] | undefined) ?? ['kendi', 'dost', 'dusman'];
      const who = h.id === c.id ? 'kendi' : foe ? 'dusman' : 'dost';
      if (!kim.includes(who) || !near((p.menzilFt as number | undefined) ?? 60)) continue;
      const values = (h.effects ?? []).filter((e) => e.pkMuhur !== undefined && e.sourceId === h.id).map((e) => ({ effectId: e.id, v: e.pkMuhur as number }))
        .sort((a, b) => (foe ? b.v - a.v : a.v - b.v));
      const k = p.kaynak as { id: string } | undefined;
      if (!values.length || (k && (h.resources[resKey(h, k.id)] ?? 0) <= 0)) continue;
      out.push({ holderId: h.id, kind: 'muhur', foe, on: ['attack', 'save', 'check'], label: (p.ad as string | undefined) ?? f.ad, values, ...(k ? { resource: resKey(h, k.id) } : {}) });
    }
    // P9 (sürüm 38+): başarısız d20 testini yeniden attırma (kendi ya da menzildeki dost; isteğe bağlı tepki/kaynak).
    if (ruleVersion(state) >= 38) for (const { f, p } of prims(h, 'zarYenile')) {
      if (foe) continue;
      const kim = (p.kim as string[] | undefined) ?? ['kendi'];
      if (!kim.includes(h.id === c.id ? 'kendi' : 'dost') || !near((p.menzilFt as number | undefined) ?? 30)) continue;
      const tepki = p.tepkiyle === true;
      if (tepki && (h.economy.reaction || h.reactionLocked)) continue;
      const k = p.kaynak as { id: string } | undefined;
      if (k && (h.resources[resKey(h, k.id)] ?? 0) <= 0) continue;
      const on = ((p.testler as string[] | undefined) ?? ['saldiri', 'kurtulma', 'kontrol']).map((x) => ON[x] as On);
      const arti = p.mod === 'arti' ? p.miktar : undefined;
      out.push({ holderId: h.id, kind: 'yenile', foe: false, on, label: (p.ad as string | undefined) ?? f.ad, ...(p.mod === 'ikiAtSec' ? { twice: true } : {}),
        ...(typeof arti === 'number' ? { plus: arti } : typeof arti === 'string' && arti ? { plusDie: arti } : {}),
        ...(tepki ? { reaction: true } : {}), ...(k ? { resource: resKey(h, k.id) } : {}) });
    }
    if (h.economy.reaction || h.reactionLocked) continue;
    for (const { f, p } of prims(h, 'tepki').filter((x) => x.p.etki === 'zorlaSonuc')) {
      const kim = (p.kim as string | undefined) ?? 'dost';
      if ((kim === 'kendi' && h.id !== c.id) || (kim === 'dost' && foe) || (kim === 'dusman' && !foe)) continue;
      if (!near((p.menzilFt as number | undefined) ?? 30)) continue;
      const k = p.kaynak as { id: string } | undefined;
      if (k && (h.resources[resKey(h, k.id)] ?? 0) <= 0) continue;
      const on = ((p.testler as string[] | undefined) ?? ['saldiri', 'kurtulma', 'kontrol']).map((x) => ON[x] as On);
      out.push({ holderId: h.id, kind: 'zorla', foe: kim === 'dusman', on, label: (p.ad as string | undefined) ?? f.ad, reaction: true, ...(p.yenidenAt === true ? { yeniden: true } : {}), ...(k ? { resource: resKey(h, k.id) } : {}) });
    }
  }
  return out;
}

/** İkinci şans girişleri (`effectDice.ts` `secondChances`). */
export function paketChances(c: Combatant, on: On): ExtraDie[] {
  const out: ExtraDie[] = [];
  for (const e of c.effects ?? []) {
    if (e.pkD20Min && e.pkD20Min.on.includes(on)) out.push({ label: e.name, die: `≥${e.pkD20Min.value}`, sign: 1, reroll: 'natFloor', rerollBonus: e.pkD20Min.value, holderId: c.id });
  }
  for (const s of c.pkSans ?? []) {
    if (!s.on.includes(on)) continue;
    if (s.kind === 'yenile' && (s.plus !== undefined || s.plusDie)) {
      // Tur 4: başarısız zara ek (sabit: yalnız başarıya çevirecekse; zar: atılır, tutarsa kaynak harcanır).
      const common = { label: s.label, sign: 1 as const, holderId: s.holderId, ...(s.reaction ? { reaction: true } : {}), ...(s.resource ? { resource: s.resource } : {}) };
      out.push(s.plusDie ? { ...common, die: s.plusDie, reroll: 'onFail' } : { ...common, die: `+${s.plus}`, reroll: 'plus', rerollBonus: s.plus });
      continue;
    }
    if (s.kind === 'yenile') {
      out.push({ label: s.label, die: s.twice ? '2d20↑' : 'd20', sign: 1, reroll: 'd20', ...(s.twice ? { rerollMode: 'advantage' as const } : {}), holderId: s.holderId,
        ...(s.reaction ? { reaction: true } : {}), ...(s.resource ? { resource: s.resource } : {}) });
      continue;
    }
    if (s.kind === 'muhur') {
      for (const v of s.values ?? []) {
        out.push({ label: s.label, die: `d20=${v.v}`, sign: 1, reroll: s.foe ? 'setSpoil' : 'set', rerollBonus: v.v, single: true, effectId: v.effectId, holderId: s.holderId, ...(s.resource ? { resource: s.resource } : {}) });
      }
    } else {
      out.push({ label: s.label, die: s.yeniden ? 'd20' : s.foe ? '✗' : '✓', sign: 1, reroll: s.yeniden ? 'rerollSpoil' : s.foe ? 'forceFail' : 'success', ...(s.yeniden ? { ask: true } : {}), effectId: `pk-zorla:${s.holderId}`, holderId: s.holderId, reaction: true, ...(s.resource ? { resource: s.resource } : {}) });
    }
  }
  return out;
}
