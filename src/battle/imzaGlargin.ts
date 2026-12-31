/**
 * Görev UC-ALT-SINIF (228+): Glargin (Warlock; `imza_glargin`). Yutma `glarginCore.ts` + `yutma.ts` + `zones.ts`. Burada:
 * - Aç El (3): silahsız vuruş 1d6 + DEX karakter verisinden (`weapons.ts`; kit `acEl`); biçimin doğal silahında DEX, tür aynı, zarlardan
 *   büyüğü (`acElSecenek`). İsabeti `trait_turn` iziyle tutulur; "Aç El: Yuva" Pact yuvasını seviye başına 1d8 Force yapar (turda bir).
 *   Seviyeli büyüler savaş başında ve komutta kapalı (`withGlargin`, `buyuYasak`). Attack eyleminden sonra bonus eylemle bir vuruş daha
 *   (`bonus_strike`; seçenek `acElVurusu`), turdaki ilk isabette yeterlilik bonusu kadar geçici can. Dayanıklılık (3): azami can Warlock
 *   seviyesi başına +2, karakter verisinden (`hpPerLevel`).
 * - Açlık Krizi (10): Aç El vuruşu avantajlı (`features.ts`), verdiği hasarın yarısı kadar iyileşme (komut sonu), tur başı WIS DC 15:
 *   başarısızsa en yakındaki yaratığa saldırır (`effects.ts` `aclik`).
 * - Geri Kusma (14): 30 ft koni, midedeki her 2 doluluk 1d6 Force (en çok 10d6), mide boşalır.
 * Sayılar `data/imza.json`'da. Saf.
 */
import { pickArea, areaSaveEvents, bestAim, type AreaTargetSpec } from './areaAttack';
import { acElBosZar, acElGuc, acElMi, buyuYasak, glarginMi, midede, MIDE, SALDIRI_IZI, zarOrtalamasi as ort } from './glarginCore';
import { mideOn } from './mideSurum';
export { acElMi } from './glarginCore';
import { spellBaseLevel } from './bossSavunma';
import { turnKey } from './economy';
import { damageEffects } from './damage-effects';
import { tekParca } from './elmasKabuk';
import { damageProfile } from './common';
import { applyEvents } from './reduce';
import { registerCommandEnd } from './turnHooks';
import { adjustDamage } from '../rules/damage';
import { rollDice, rollTag, type Rng } from '../rules/dice';
import type { Offset } from '../rules/hex';
import type { AttackOption, BattleEvent, BattleState, Combatant } from './types';

const EL_IZI = 'glargin:ac-el';
const YUVA_IZI = 'glargin:yuva';
const AC_EL_ZAR = '1d6';

/** Doğal silah (biçim saldırısı) Aç El ile: DEX, hasar türü doğal silahınki, zarlardan ortalaması büyük olan. Başka seçenek aynen. */
export function acElSecenek(state: BattleState, c: Combatant, o: AttackOption): AttackOption {
  if (!o.beast || !acElMi(state, c, o)) return o;
  const zar = /^\d+d\d+/.exec(o.damage)?.[0] ?? '';
  const dex = c.modifiers.dex;
  // GLARGIN-MIDE (229+): biçimdeyken eller boş sayılır; tablo Warlock seviyesiyle.
  const el = (mideOn(state) ? acElBosZar(c) : undefined) ?? AC_EL_ZAR;
  return { ...o, attackBonus: c.proficiency + dex, damage: `${ort(zar) >= ort(el) ? zar : el}${dex === 0 ? '' : dex > 0 ? `+${dex}` : dex}`, ability: 'dex', abilityMod: dex };
}

/** Aç El isabetinin izi (yuva harcaması bu vuruşa eklenir); turdaki ilk isabette yeterlilik bonusu kadar geçici can (fazlası varsa kalır). */
export function acElIzi(state: BattleState, actor: Combatant, target: Combatant, critical: boolean): BattleEvent[] {
  const can = acElGuc(actor)?.geciciCan === 'pb' && !sonVurus(state, actor) ? actor.proficiency : 0;
  return [{ type: 'trait_turn', actorId: actor.id, trait: EL_IZI, key: `${turnKey(state)}|${target.id}|${critical ? 1 : 0}` },
    ...(can > (actor.tempHp ?? 0) ? [{ type: 'temp_hp' as const, targetId: actor.id, amount: can, label: 'Aç El' }] : [])];
}
function sonVurus(state: BattleState, c: Combatant): { targetId: string; critical: boolean } | null {
  const [tur, targetId, k] = (c.traitTurns?.[EL_IZI] ?? '').split('|');
  return tur === turnKey(state) && targetId ? { targetId, critical: k === '1' } : null;
}

/** Harcanacak Pact yuvası: çoklu sınıfta ayrı Pact havuzu, tek sınıfta en yüksek dolu yuva. */
function pactYuvasi(c: Combatant): { level: number; ev: BattleEvent } | null {
  if (c.pactSlots) return c.pactSlots.left > 0 ? { level: c.pactSlots.level, ev: { type: 'slot_spent', actorId: c.id, level: c.pactSlots.level, remaining: c.pactSlots.left - 1, pact: true } } : null;
  const level = c.spellSlots.reduce((b, n, i) => (n > 0 ? i + 1 : b), 0);
  return level ? { level, ev: { type: 'slot_spent', actorId: c.id, level, remaining: (c.spellSlots[level - 1] ?? 1) - 1 } } : null;
}

/** "Aç El: Yuva" sorunu (null: yapılabilir). */
export function acElYuvaProblem(state: BattleState, c: Combatant): string | null {
  const v = sonVurus(state, c);
  if (!v) return 'Bu tur Aç El isabetin yok.';
  if (c.traitTurns?.[YUVA_IZI] === turnKey(state)) return 'Aç El: Yuva turda bir kez.';
  if (!pactYuvasi(c)) return 'Pact yuvası kalmadı.';
  return (state.combatants[v.targetId]?.hp ?? 0) > 0 ? null : 'Hedef ayakta değil.';
}

export function acElYuvaEvents(state: BattleState, c: Combatant, p: Record<string, unknown> | undefined, ad: string, rng: Rng): BattleEvent[] {
  const v = sonVurus(state, c), y = pactYuvasi(c);
  const t = v ? state.combatants[v.targetId] : undefined;
  if (!v || !y || !t) return [];
  const tur = String(p?.tur ?? 'force');
  const d = rollDice(`${y.level * (v.critical ? 2 : 1)}${String(p?.zar ?? 'd8')}`, rollTag(rng, { kind: 'damage', by: c.id }));
  const adj = adjustDamage(d.total, tur, damageProfile(t));
  const fx = damageEffects(t, adj.amount, tur, false, rng, undefined, tekParca(d.total, adj.amount, tur));
  return [y.ev, { type: 'extra_damage', actorId: c.id, targetId: t.id, label: ad, rolls: d.rolls, raw: d.total, applied: adj.amount, damageType: tur, damageNote: adj.note,
    targetHpAfter: fx.hpAfter, effects: fx.effects, traitTurns: { [YUVA_IZI]: turnKey(state) } }];
}

/** Geri Kusma'nın konisi (motor ve savaş ekranının önizlemesi). */
export const kusmaKonisi = (p: Record<string, unknown> | undefined): AreaTargetSpec => ({ shape: 'cone', sizeFt: Number(p?.boyFt ?? 30), origin: 'self', targets: 'all' });
/** Midedekinin zar sayısı (her 2 doluluk bir zar, tavanlı). */
export const kusmaZari = (c: Combatant, enCok = 10): number => Math.min(enCok, Math.floor(midede(c) / 2));

export function kusmaProblem(state: BattleState, c: Combatant, p: Record<string, unknown> | undefined, to?: Offset): string | null {
  if (kusmaZari(c, Number(p?.enCokZar ?? 10)) < 1) return `Midende en az 2 doluluk olmalı (şu an ${midede(c)}).`;
  if (!to) return 'Koninin yönünü seç.';
  const pick = pickArea(state, c, kusmaKonisi(p), 0, to);
  return 'ok' in pick ? pick.error : null;
}

export function kusmaEvents(state: BattleState, c: Combatant, p: Record<string, unknown> | undefined, ad: string, dc: number, tur: string, to: Offset, rng: Rng): BattleEvent[] {
  const spec = kusmaKonisi(p);
  const pick = pickArea(state, c, spec, 0, to);
  if ('ok' in pick) return [];
  const bosalt: BattleEvent = { type: 'feature_used', actorId: c.id, feature: MIDE, remaining: c.mideEnCok ?? 0 };
  return [bosalt, ...areaSaveEvents(applyEvents(state, [bosalt]), c, pick, spec, { label: ad, ability: 'dex', dc, damageDice: `${kusmaZari(c, Number(p?.enCokZar ?? 10))}d6`, damageType: tur, halfOnSave: true }, rng, to)];
}
/** Yapay zekâ: en çok düşmanı (dost vurmadan) kapsayan yön. */
export const kusmaYonu = (state: BattleState, c: Combatant, p: Record<string, unknown> | undefined): { aim: Offset | null; foes: number; allies: number } | null => bestAim(state, c, kusmaKonisi(p), 0);

/** Savaş başı: seviyeli büyüler, onların tepkileri ve savaştan önce yapılmış sayılanları kalkar (cantrip'ler kalır). */
export function withGlargin(state: BattleState, c: Combatant): Combatant {
  if (!glarginMi(state, c)) return c;
  const seviyeli = (n: string | undefined) => buyuYasak(state, c, spellBaseLevel(n));
  return { ...c, spellNames: c.spellNames.filter((n) => !seviyeli(n)),
    ...(c.reactions ? { reactions: c.reactions.filter((r) => !(r.spell && seviyeli(r.name)) && !(r.id.startsWith('spells:') && seviyeli(r.name))) } : {}),
    ...(c.effects ? { effects: c.effects.filter((e) => !(e.id.startsWith('invocation:') && seviyeli(e.name))) } : {}) };
}

// Attack eylemi yapıldı: bu tur bonus eylemle bir Aç El vuruşu açılır (`economy.ts`).
registerCommandEnd((_before, next, events) => events.flatMap((e): BattleEvent[] => {
  if (e.type !== 'action_used' || e.kind !== 'action' || e.what !== 'Attack') return [];
  const c = next.combatants[e.actorId];
  return glarginMi(next, c) && acElGuc(c)?.bonusVurus ? [{ type: 'trait_turn', actorId: c.id, trait: SALDIRI_IZI, key: turnKey(next) }] : [];
}));

// Açlık Krizi: komutta (kendi turu, fırsat saldırısı, tur başı saldırısı) başkasına verdiği hasarın yarısı kadar can.
registerCommandEnd((before, next, events) => {
  const out: BattleEvent[] = [];
  for (const c of Object.values(next.combatants)) {
    const e = c.effects?.find((x) => x.aclik);
    if (!e || c.hp <= 0 || c.hp >= c.maxHp || !before.combatants[c.id]?.effects?.some((x) => x.aclik)) continue;
    let n = 0;
    for (const v of events) {
      if (!('actorId' in v) || v.actorId !== c.id || !('targetId' in v) || v.targetId === c.id) continue;
      if (v.type === 'attack_resolved' || v.type === 'save_resolved') n += v.appliedDamage;
      else if (v.type === 'extra_damage') n += v.applied;
    }
    const can = Math.min(Math.floor(n / 2), c.maxHp - c.hp);
    if (can > 0) out.push({ type: 'healed', actorId: c.id, targetId: c.id, label: e.name, amount: can, targetHpAfter: c.hp + can });
  }
  return out;
});
