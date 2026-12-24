/**
 * Görev SANCTUARY-MENZIL (kural sürümü 174): Sanctuary türü korumanın (süren etkide `sanctuary`) komut dışı yollarda sorulması.
 * SRD 5.2.1 Sanctuary: "any creature who targets the warded creature with an attack roll or a damaging spell must succeed on a Wisdom
 * saving throw or either choose a new target or lose the attack or spell. This spell doesn't protect the warded creature from areas
 * of effect." Komutla yapılan saldırı ve büyü `wards.ts` `sanctuaryCheck`'te; tepkiyle, efsanevi eylemle, canavar yeteneğiyle ya da
 * büyünün/ustalığın ek saldırısıyla yapılanlar (fırsat saldırısı, Hazırla, karşılık, Cleave, sıçrama…) buradan geçer.
 * Sorulmaz: itme, yakalama, yalnız kurtarma attıran yetenek ve saldırı, alan etkisi. Saf; saldırı modüllerini içe aktarmaz.
 */
import { spells } from '../data';
import type { SpellMechanics } from '../data/types';
import { resolveSave } from '../rules/attack';
import { askChoice } from '../rules/choice';
import { rollTag, type Rng } from '../rules/dice';
import { saveMode } from './durations';
import { saveDice } from './effectDice';
import { sanctuaryMenzilOn } from './sanctuaryMenzilSurum';
import { mechanicsAt } from './spellVersion';
import type { ActiveEffect, BattleEvent, BattleState, Combatant } from './types';

const asilTaraf = (c: Combatant) => c.allegiance?.side ?? c.side;
const DENEME: Rng = () => 0.5;

/** Saldıranın bu hedefte sorulacak koruması (174+; dost hedefte yok). */
export function korumaOf(state: BattleState, attackerId: string, targetId: string): ActiveEffect | undefined {
  if (!sanctuaryMenzilOn(state)) return undefined;
  const a = state.combatants[attackerId];
  const t = state.combatants[targetId];
  return a && t && a.side !== t.side ? t.effects?.find((e) => e.sanctuary) : undefined;
}

/** Korumanın WIS kurtarması (tek yer; `retarget`: komut yolunun tur anahtarı). */
export function korumaKurtarma(attacker: Combatant, target: Combatant, ward: ActiveEffect, rng: Rng, retarget?: string): Extract<BattleEvent, { type: 'sanctuary_save' }> {
  const dc = ward.sanctuary?.dc ?? 10;
  const save = resolveSave({ extra: saveDice(attacker, 'wis'), modifier: attacker.saves.wis, dc, mode: saveMode('normal', attacker, 'wis') },
    rollTag(rng, { by: attacker.id, kind: 'save' }));
  return { type: 'sanctuary_save', actorId: attacker.id, targetId: target.id, label: ward.name, dc,
    d20: save.d20?.rolls ?? [], total: save.total ?? 0, success: save.success, ...(retarget ? { retarget } : {}) };
}

/** Tek hedefli, hasarlı büyü mü (SRD "a damaging spell"; saldırı zarlı büyü dahil, alan büyüsü değil). */
export function hedefliHasarBuyusu(name: string | undefined): boolean {
  const s = spells.find((x) => x.name === name);
  const m = s?.mechanics;
  return !!s && !!m && !s.area && (m.kind === 'attack' || ((m.kind === 'save' || m.kind === 'auto') && !!m.damage));
}

/**
 * Görev SANCTUARY-HASARLI (177+): büyü yaratığa kendisi hasar verebiliyor mu (SRD "a damaging spell"): yukarıdakiler, süren etkisiyle
 * hasar veren (Phantasmal Force) ve Power Word Kill. Yalnız durum, ceza ya da zorlama veren büyü (Hold Person, Command, Bane, Bestow
 * Curse) hasarlı değil. Alan büyüsü sorulmaz.
 */
export function hasarliBuyu(state: BattleState, name: string | undefined): boolean {
  if (hedefliHasarBuyusu(name)) return true;
  const s = spells.find((x) => x.name === name);
  if (!s || s.area) return false;
  const m = mechanicsAt(state, s) as SpellMechanics & { powerWord?: string };
  return m.powerWord === 'kill' || (m.kind === 'effect' && m.effect?.side === 'enemy' && !!m.effect.sourceTurnDamage);
}

/** Komut dışı yolda (Hazırla, canavar yeteneği, efsanevi eylem, Multiattack planı) bu korumanın sorduğu büyü mü. */
export function korumaBuyuyuSorar(state: BattleState, ward: ActiveEffect | undefined, name: string | undefined): boolean {
  return ward?.sanctuary?.yalnizHasarli ? hasarliBuyu(state, name) : hedefliHasarBuyusu(name);
}

/**
 * Komut dışı saldırı ya da hedefli hasarlı büyü. Hedef korunmuyorsa `vur` aynen. Korunuyorsa: önce geçerlilik (`vur` kuru
 * çalıştırılır; boşsa zar atılmadan boş döner), sonra WIS kurtarması; başarısızsa `adaylar`dan yeni hedef (seçim istemi; öneri ilk
 * düşman) ya da saldırı kaybedilir (olaylar boş değildir: çağıranın harcadığı tepki/hak harcanmış kalır). `kurtaran`: hedefi seçen
 * yaratık saldırandan başkaysa (Arcane Hand: büyücü).
 */
export function korumaliVurus(state: BattleState, attackerId: string, targetId: string, rng: Rng, vur: (targetId: string, rng: Rng) => BattleEvent[],
  opts: { adaylar?: string[]; kurtaran?: string; buyu?: string } = {}): BattleEvent[] {
  const ward = korumaOf(state, attackerId, targetId);
  if (!ward) return vur(targetId, rng);
  if (!vur(targetId, DENEME).length) return [];
  const a = state.combatants[opts.kurtaran ?? attackerId] ?? (state.combatants[attackerId] as Combatant);
  const ev = korumaKurtarma(a, state.combatants[targetId] as Combatant, ward, rng);
  if (ev.success) return [ev, ...vur(targetId, rng)];
  const cands = [...new Set(opts.adaylar ?? [])].map((id) => state.combatants[id])
    .filter((c): c is Combatant => !!c && c.id !== targetId && c.id !== attackerId && c.hp > 0 && !c.effects?.some((e) => e.sanctuary) && vur(c.id, DENEME).length > 0);
  const pick = askChoice(rng, { actorId: a.id, sourceId: targetId, label: `${ward.name}: yeni hedef`,
    options: cands.map((c) => ({ id: c.id, label: c.name })), suggested: cands.find((c) => asilTaraf(c) !== asilTaraf(a))?.id ?? null });
  if (pick) return [ev, ...vur(pick, rng)];
  return [ev, opts.buyu ? { type: 'spell_cast', actorId: a.id, targetId: null, label: opts.buyu, slotLevel: null, note: `${ward.name}: büyü boşa gitti` }
    : { type: 'map_note', text: `${a.name}: ${ward.name} — saldırı boşa gitti.` }];
}
