/**
 * Görev YAKINDA-SIFIR (kural sürümü 136; DECISIONS.md YAKINDA-SIFIR): katalog eşya güçlerinin (`paket.s136`) motor
 * parçaları. Koşul sözcükleri (`kosul136`), hedefe bağlı saldırı kipi (`saldiriEtkisi`, `attackMods136`), "sonraki isabet"
 * etkisinin harcanması (isabet kancası) ve komut sonu olay taraması (`olayTaramasi`: hasar verdin, kurtuldun, iyileştirdin,
 * durum verdin, Dash, atlama, yakın dövüşte vuruldun / ıskalandın, iyileştin, tur sonu). 135 ve altı savaşta hiçbiri çalışmaz.
 * Saf; zar `rng` ile.
 */
import { silahTabani } from '../../rules/silahKimlik';
import { eldivenUstu } from '../eldiven';
import { iska218, registerAttackMods136, registerKosul136, type AttackMods136 } from './p136hook';
import { registerHitHook } from '../hitHooks';
import { registerAfterAttack } from '../reactionHooks';
import { yakindaOn } from '../yakindaSurum';
import { lightLevelAt } from '../maprules';
import { isWater, surfacesAt } from '../surfaces';
import { mutlakFt } from '../vertical';
import { isAirborne } from '../flight';
import { terrainAt } from '../movement';
import { turnKey } from '../economy';
import { adjustDamage } from '../../rules/damage';
import { rollDice, rollTag } from '../../rules/dice';
import { adjacentFt, hexToFt } from '../../rules/hexScale';
import { gap64 } from '../adjacency';
import { damageProfile } from '../common';
import { featWeaponOk, flatNum, formul, kosulOk, tetikOf, val } from './core';
import { kaplamaUygun } from '../silahIzi220';
import { applyEvents } from '../reduce';
import { herDurumHedefleri } from './p203';
import { metinDuzelt4On } from '../metinDuzelt4Surum';
import type { ModeSource } from '../../rules/modes';
import type { BattleEvent, BattleState, Combatant, Command, ExtraDamage } from '../types';
import { ayak169 } from '../govde169';
import { silencedAt } from '../zones';
import { catlakta, savasDurusu218 } from '../etki218';
import { auraHasarlari } from './p202';

const NOT_LIVING = ['undead', 'construct'];

/** Altıgen loş ya da karanlık (ışık modeli `lightLevelAt`). */
const dimAt = (state: BattleState, c: Combatant | undefined): boolean => !!(state.map && c?.pos) && lightLevelAt(state, c.pos) !== 'bright';
const brightAt = (state: BattleState, c: Combatant | undefined): boolean => !!(state.map && c?.pos) && lightLevelAt(state, c.pos) === 'bright';
const waterAt = (state: BattleState, c: Combatant | undefined): boolean => !!state.map && ayak169(state, c).some((h) => isWater(state, h));
function surfaceIs(state: BattleState, c: Combatant | undefined, kinds: string[]): boolean {
  if (!state.map || !c?.pos) return false;
  // MESAFE-GOVDE-3 (169+ ince ızgara): gövdenin herhangi bir altıgeni (değilse çapa).
  const ayak = ayak169(state, c);
  if (kinds.includes('water') && ayak.some((h) => isWater(state, h))) return true;
  if (ayak.some((h) => surfacesAt(state, h).some((z) => !!z.surface && kinds.includes(z.surface)))) return true;
  // Tur 4: çalılık zemini (`g`).
  if (kinds.includes('calilik') && tileChars(state, c).includes('g')) return true;
  // Büyü alanı (kimliğiyle: entangle, plant-growth, spike-growth…).
  const at = new Set(ayak.map((h) => `${h.col},${h.row}`));
  return (state.map?.zones ?? []).some((z) => kinds.includes(z.spellId) && z.hexes.some((h) => at.has(`${h.col},${h.row}`)));
}
/** Üstünde durduğu altıgenlerin taban zemin harfleri. */
const tileChars = (state: BattleState, c: Combatant | undefined): string[] => ayak169(state, c).map((h) => state.map?.tiles?.[h.row]?.[h.col] ?? '').filter(Boolean);
function iceAt(state: BattleState, c: Combatant | undefined): boolean {
  if (!state.map || !c?.pos) return false;
  if (surfaceIs(state, c, ['ice'])) return true;
  return ayak169(state, c).some((h) => /buz|kar|ice|snow/.test(terrainAt(state, h).name.toLocaleLowerCase('tr')));
}
/** Yanıyor: Burning durumu ya da süren yanma/ateş etkisi. */
export const burning = (c: Combatant): boolean => c.conditions.includes('Burning') || !!c.effects?.some((e) => e.ongoing?.extinguish || e.ongoing?.type === 'fire');

registerKosul136((state, actor, k, target) => {
  const on = yakindaOn(state);
  // KATALOG-GUC (218 verisi): sözcüklerden biri doğruysa.
  if (k.startsWith('veya:')) return k.slice(5).split('|').some((x) => kosulOk(state, actor, { tur: 'x', kosul: [x] }, target));
  switch (k) {
    case 'catlakYok': return !catlakta(actor);
    case 'sessizlikteDegil': return !silencedAt(state, actor.pos);
    case 'savasDurusu': return !!actor.rage || savasDurusu218(actor);
    case 'hedefKonsantrasyon': return on && !!target?.concentration;
    case 'gizli': return on && (!!actor.hidden || actor.conditions.includes('Invisible'));
    case 'kendiLos': return on && dimAt(state, actor);
    case 'hedefLos': return on && dimAt(state, target);
    case 'kendiParlak': return on && brightAt(state, actor);
    case 'hedefParlak': return on && brightAt(state, target);
    case 'hedefSuda': return on && waterAt(state, target);
    case 'kendiSuda': return on && waterAt(state, actor);
    case 'yuksekten': return on && !!(state.map && actor.pos && target?.pos) && mutlakFt(state, actor) - mutlakFt(state, target) >= 10;
    case 'hedefUcan': return on && !!target && (target.altitudeFt ?? 0) > 0;
    case 'hedefYasayan': return on && !!target && !NOT_LIVING.includes((target.creatureType ?? '').toLowerCase());
    case 'kendiTurunda': return on && state.order[state.turnIndex] === actor.id;
    case 'tekSilah': return on && !(actor.shieldHeld && !actor.shieldOff) && !actor.offHandOption;
    case 'kalkanli': return on && !!actor.shieldHeld && !actor.shieldOff;
    case 'hedefMetal': return on && !!target?.metalArmor;
    case 'hedefYaniyor': return on && !!target && burning(target);
    case 'hedefBuzda': return on && iceAt(state, target);
    case 'hedefSekilli': return on && !!target && (!!target.shape || (target.creatureType ?? '').toLowerCase() === 'fiend' || /^were/.test(target.monsterId ?? ''));
    case 'binekte': return on && !!actor.riding;
    case 'kosu20': return on && hexToFt(actor.movementUsed ?? 0, state) >= 20;
    case 'dashTurunda': return on && (actor.economy.dashes ?? 0) > 0;
    case 'ziplamaTurunda': return on && actor.traitTurns?.['p136:ziplama'] === turnKey(state);
    case 'kendiYerde': return on && (actor.altitudeFt ?? 0) <= 0 && !isAirborne(actor);
    case 'bagliSilah': return on && (actor.bonded?.length ?? 0) > 0;
    case 'kendiSekilli': return on && !!actor.shape;
    // Tur 4: geçici can; canın çeyreğin altında (0 hariç); olaydaki yaratık sen değilsin; hedefe sen meydan okudun.
    case 'gecicCanli': return on && (actor.tempHp ?? 0) > 0;
    case 'canCeyrekAlti': return on && actor.hp > 0 && actor.hp < actor.maxHp / 4;
    case 'hedefBaskasi': return on && !!target && target.id !== actor.id;
    case 'hedefMeydan': return on && !!target?.effects?.some((e) => e.tauntBy === actor.id);
    // Tur 5: çılgın değilsin (Berserker Axe laneti tekrar tetiklenmez).
    case 'cilginDegil': return on && !actor.effects?.some((e) => e.berserk136);
    default: break;
  }
  if (k.startsWith('bagliSilah:')) return on && !!actor.bonded?.includes(k.slice(11));
  if (k.startsWith('hedefAcEnAz:')) return on && !!target && target.ac >= Number(k.slice(12));
  if (k.startsWith('turEnCok:')) return on && state.round <= Number(k.slice(9));
  if (k.startsWith('yanEl:')) return on && silahTabani(actor.offHandOption?.weaponId ?? '') === k.slice(6);
  if (k.startsWith('kendiYuzey:')) return on && surfaceIs(state, actor, k.slice(11).split('/'));
  if (k.startsWith('hedefYuzey:')) return on && surfaceIs(state, target, k.slice(11).split('/'));
  if (k.startsWith('hedefBoyutEnCok:')) return on && !!target && 'TSMLHG'.indexOf(target.size ?? 'M') <= 'TSMLHG'.indexOf(k.slice(16));
  if (k.startsWith('kendiZemin:')) return on && tileChars(state, actor).some((ch) => k.slice(11).includes(ch));
  if (k.startsWith('kendiMod:')) { const [, ab, n] = k.split(':'); return on && ((actor.modifiers as Record<string, number>)[ab as string] ?? 0) >= Number(n); }
  // Tur 5: hedefin bu türe direnci var (Arsonist's Tincture).
  if (k.startsWith('hedefDirenc:')) return on && !!target && k.slice(12).split('/').some((x) => damageProfile(target).resistances.includes(x));
  return undefined;
});

/** Saldırı türü süzgeci (`saldiri`). */
function kindOk(s: string | undefined, o: { spell?: boolean; ranged?: boolean }): boolean {
  if (!s || s === 'hepsi') return true;
  if (s === 'buyu') return !!o.spell;
  if (o.spell) return false;
  return s === 'silah' || (s === 'yakin' && !o.ranged) || (s === 'menzilli' && !!o.ranged);
}

registerAttackMods136((state, actor, target, option, opportunity): AttackMods136 => {
  const out: AttackMods136 = { sources: [], bonus: 0 };
  if (!yakindaOn(state)) return out;
  const push = (etki: string, reason: string, n: number) => {
    if (etki === 'avantaj') out.sources.push({ effect: 'advantage', reason } as ModeSource);
    else if (etki === 'dezavantaj') out.sources.push({ effect: 'disadvantage', reason } as ModeSource);
    else if (etki === 'bonus') out.bonus += n;
  };
  for (const feat of actor.paket?.ozellikler ?? []) for (const p of feat.ilkeller) {
    if (p.tur !== 'saldiriEtkisi' || tetikOf(p) !== 'pasif' || val<string>(p, 'yon') === 'bana') continue;
    // Tur 5: `digerSilahlar` yalnız eşyanın bağlı silahı dışındaki silahlarla (Berserker Axe laneti); silahsız vuruş ve büyü değil.
    if (p.digerSilahlar === true) { if (option.spell || !option.weaponId || option.weaponId === 'unarmed-strike' || option.weaponId === feat.silah) continue; }
    else if (!featWeaponOk(state, feat, option.weaponId) || !kaplamaUygun(actor, p, option.weaponId)) continue;
    if (!kindOk(val<string>(p, 'saldiri'), option) || (p.firsat === true && !opportunity)) continue;
    if (!kosulOk(state, actor, p, target)) continue;
    // Siperi yok say (yarım: 2, üç çeyrek: 5) ve hedefin kalkan AC'sini yok say (kalkan +2 karşılığı saldırı zarına).
    if (p.etki === 'siperYok') { out.coverIgnore = Math.max(out.coverIgnore ?? 0, p.miktar !== undefined ? flatNum(p.miktar, actor) : 2); continue; }
    if (p.etki === 'kalkanYok') { if (target.shieldHeld && !target.shieldOff) out.bonus += 2; continue; }
    if (p.etki === 'konsDc') { out.konsDc = Math.max(out.konsDc ?? 0, flatNum(p.miktar, actor)); continue; }
    const miktar = p.miktar !== undefined ? flatNum(p.miktar, actor) : 0;
    push(p.etki as string, (p.ad as string | undefined) ?? feat.ad, feat.key.startsWith('esya:') ? eldivenUstu(actor, option.weaponId, miktar) : miktar);
  }
  // Sana yapılan saldırılar (`yon: bana`): koşul savunanın gözünden (hedef = saldıran).
  for (const feat of target.paket?.ozellikler ?? []) for (const p of feat.ilkeller) {
    if (p.tur !== 'saldiriEtkisi' || tetikOf(p) !== 'pasif' || val<string>(p, 'yon') !== 'bana') continue;
    if (!kindOk(val<string>(p, 'saldiri'), option) || (p.firsat === true && !opportunity) || !kosulOk(state, target, p, actor)) continue;
    push(p.etki as string, (p.ad as string | undefined) ?? feat.ad, p.miktar !== undefined ? -flatNum(p.miktar, target) : 0);
  }
  for (const e of actor.effects ?? []) {
    if (e.attackBonus136) { out.bonus += e.attackBonus136; }
    if (e.p136Next?.adv && (!e.p136Next.targetId || e.p136Next.targetId === target.id)) out.sources.push({ effect: 'advantage', reason: e.name });
  }
  return out;
});

/** Tur 5 (136): `bicim.saldiridaBiter` etkisi sahibinin uygun ilk saldırısından sonra biter (isabet ya da ıska; özel ok). */
registerAfterAttack((state, attackerId, targetId, info, rng) => {
  if (!yakindaOn(state)) return [];
  // KATALOG-GUC (218 verisi): ıskalayan okun bıraktığı (ok harcanmadan önce).
  const out: BattleEvent[] = info.hit || info.melee ? [] : iska218(state, attackerId, targetId, rng);
  for (const e of state.combatants[attackerId]?.effects ?? []) {
    const k = e.endsOnAttack136;
    if (!k || (k === 'menzilli' && info.melee)) continue;
    out.push({ type: 'effect_ended', targetId: attackerId, effectId: e.id, name: e.name, reason: 'used' });
  }
  return out;
});

/** "Sonraki isabet" etkisi: ilk uygun isabette ek hasar, sonra etki biter. */
registerHitHook((state, actor, target, ctx, rng) => {
  if (!yakindaOn(state)) return null;
  const extras: ExtraDamage[] = [];
  const ended: BattleEvent[] = [];
  for (const e of actor.effects ?? []) {
    const n = e.p136Next;
    if (!n?.dice || (n.targetId && n.targetId !== target.id) || !kindOk(n.attack, { spell: ctx.spell, ranged: ctx.ranged })) continue;
    const roll = rollDice(n.dice, rollTag(rng, { kind: 'damage', by: actor.id }), ctx.critical);
    const type = n.type && n.type !== 'silah' ? n.type : ctx.weaponType;
    const adj = adjustDamage(roll.total, type, damageProfile(target));
    extras.push({ label: e.name, rolls: roll.rolls, raw: roll.total, applied: adj.amount, type, note: adj.note });
    ended.push({ type: 'effect_ended', targetId: actor.id, effectId: e.id, name: e.name, reason: 'used' });
  }
  if (!extras.length) return null;
  return { extras, after: [() => ended] };
});

// ------------------------------------------------------------------ komut sonu olay taraması

export interface Olay136 {
  /** Paket sahibi (tetiklenen). */
  ownerId: string;
  tetik: string;
  /** 218 `saldirmadanTurSonu`: o tur saldırdı / hiçbir düşmana hasar vermedi. */
  saldirdi?: boolean; hasarsiz?: boolean;
  /** 220 `yakinVuruldum`/`iskalandim`: saldıran 5 ft'ten uzaktaydı (erişimli silah); yalnız `besFt` yazan ilkel bakar. */
  uzaktan?: boolean;
  /** 222 `yakinVuruldum`/`iskalandim`: bitişikten menzilli saldırı; yalnız `yakinDovus` yazan ilkel bakar. */
  menzilli?: boolean;
  /** Karşı yaratık (hasar verilen düşman, kurtulduğun büyücü, iyileştirilen, saldıran). */
  otherId?: string;
  /** 203 `durumVerince`: geniş sayımın bulduğu durum (`paket/p203.ts`); yalnız `herDurum` yazan ilkelde. 205 `vex`: yalnız Vex işareti (`vexDahil`). */
  herDurum?: true | 'vex';
  /** `buyuVerince`: dosta verilen büyü etkisinin adı (Bless). */
  buyu?: string;
  /** Hasar türü (hasar olaylarında; ilk/ana tür). */
  hasarTuru?: string;
  /** Aynı hedefe bu komutta verilen bütün hasar türleri (silah + ek hasarlar). */
  hasarTurleri?: string[];
  /** Olayın kaynağı: büyü, cantrip, silah, silahsız. */
  kaynak?: 'buyu' | 'cantrip' | 'silah' | 'silahsiz' | /** Tur 4: büyü dışı alan (nefes, özellik/yetenek alanı; `area_used`) */ 'alan' | /** 202: paketin kendi aurası */ 'aura' | /** 205: tutan Shove (devirme / itme) */ 'shove' | 'shoveItme';
}

const SPELL_CMDS = new Set(['cast_spell', 'spell_followup']);
const WEAPON_CMDS = new Set(['attack', 'offhand_attack', 'bonus_strike', 'haste_action', 'multiattack', 'monster_attack']);
type Dmg = { dealer?: string; targetId: string; amount: number; type: string; unarmed?: boolean };

/** Olaylardaki hasarlar (saldırı, kurtulmalı hasar, süregelen hasar, ek hasar, ustalık). */
function damagesOf(events: BattleEvent[]): Dmg[] {
  const out: Dmg[] = [];
  for (const e of events) {
    const x = e as unknown as { type: string; actorId?: string; sourceId?: string; targetId?: string; appliedDamage?: number; damageType?: string; unarmed?: boolean;
      extra?: Array<{ applied: number; type: string }>; damage?: { applied?: number; type?: string } | number };
    if (!x.targetId) continue;
    if (x.type === 'attack_resolved' && (x.appliedDamage ?? 0) > 0) {
      const extraSum = (x.extra ?? []).reduce((n, q) => n + q.applied, 0);
      const u = x.unarmed ? { unarmed: true } : {};
      if (x.appliedDamage! - extraSum > 0) out.push({ dealer: x.actorId, targetId: x.targetId, amount: x.appliedDamage! - extraSum, type: x.damageType ?? '', ...u });
      for (const q of x.extra ?? []) if (q.applied > 0) out.push({ dealer: x.actorId, targetId: x.targetId, amount: q.applied, type: q.type, ...u });
      continue;
    }
    if ((x.type === 'save_resolved' || x.type === 'zone_dealt') && (x.appliedDamage ?? 0) > 0) out.push({ dealer: x.actorId, targetId: x.targetId, amount: x.appliedDamage!, type: x.damageType ?? '' });
    if (x.type === 'mastery_applied' && typeof x.damage === 'object' && (x.damage.applied ?? 0) > 0) out.push({ dealer: x.actorId, targetId: x.targetId, amount: x.damage.applied!, type: x.damage.type ?? '' });
  }
  return out;
}

/** HASAR-YUZEY (220 verisi): saldırı anında saldıran 5 ft'ten uzakta mıydı (sonraki itme ve yürüme sayılmaz); `besFt` ilkeli olmayan sahipte sorulmaz. */
function besFtDisi(before: BattleState, events: BattleEvent[], e: Extract<BattleEvent, { type: 'attack_resolved' }>): boolean {
  if (!before.combatants[e.targetId]?.paket?.ozellikler.some((f) => f.ilkeller.some((p) => p.besFt === true))) return false;
  const s = applyEvents(before, events.slice(0, events.indexOf(e)));
  const a = s.combatants[e.actorId], t = s.combatants[e.targetId];
  return !!s.map && !!a?.pos && !!t?.pos && !adjacentFt(gap64(s, a, t), s);
}

/** Komutun olaylarından sahiplere 136 olay tetikleri (paketli canlı savaşçılar için). */
export function olayTaramasi(before: BattleState, next: BattleState, events: BattleEvent[], cmd: Command): Olay136[] {
  if (!yakindaOn(next)) return [];
  const owners = Object.values(next.combatants).filter((c) => c.paket?.ozellikler.some((f) => f.ilkeller.some((p) => !['pasif', 'eylem', 'bonus', 'serbest', 'isabet'].includes(tetikOf(p)))));
  if (!owners.length) return [];
  const out: Olay136[] = [];
  const actorId = 'actorId' in cmd ? (cmd as { actorId: string }).actorId : undefined;
  const spellCmd = SPELL_CMDS.has(cmd.type);
  const cantrip = spellCmd && cmd.type === 'cast_spell' && ((cmd as { slotLevel?: number }).slotLevel ?? 0) === 0;
  const kaynak: Olay136['kaynak'] = spellCmd ? (cantrip ? 'cantrip' : 'buyu') : WEAPON_CMDS.has(cmd.type) ? 'silah' : undefined;
  const ids = new Set(owners.map((o) => o.id));
  const sideOf = (id: string | undefined) => (id ? next.combatants[id]?.side ?? before.combatants[id]?.side : undefined);
  // Hasar verdin (hedef başına bir olay; türler birleşir).
  const byPair = new Map<string, Olay136>();
  for (const d of damagesOf(events)) {
    if (!d.dealer || !ids.has(d.dealer) || sideOf(d.targetId) === sideOf(d.dealer)) continue;
    // Tur 4: büyü olmayan komutta sahibinin alanı (nefes, özellik alanı) `alan` kaynağıdır.
    const k = d.unarmed ? 'silahsiz' as const : !spellCmd && events.some((e) => e.type === 'area_used' && e.actorId === d.dealer && e.targetIds.includes(d.targetId)) ? 'alan' as const : kaynak;
    const key = `${d.dealer}>${d.targetId}`;
    const o = byPair.get(key);
    if (o) { if (d.type && !o.hasarTurleri?.includes(d.type)) o.hasarTurleri = [...(o.hasarTurleri ?? []), d.type]; continue; }
    // Tur 5: büyü komutunda büyünün adı (`olayBuyu`: Magic Missile ek oku).
    const spellName = cmd.type === 'cast_spell' ? cmd.spellName : undefined;
    byPair.set(key, { ownerId: d.dealer, tetik: 'hasarVerince', otherId: d.targetId, hasarTuru: d.type, hasarTurleri: d.type ? [d.type] : [], ...(k ? { kaynak: k } : {}), ...(spellName ? { buyu: spellName } : {}) });
  }
  out.push(...byPair.values());
  for (const e of events) {
    // Kurtuldun (düşman kaynaklı kurtulma).
    if (e.type === 'save_resolved' && e.success && ids.has(e.targetId) && sideOf(e.actorId) !== sideOf(e.targetId)) out.push({ ownerId: e.targetId, tetik: 'kurtulunca', otherId: e.actorId, ...(spellCmd ? { kaynak: 'buyu' as const } : {}) });
    // Dosta büyü etkisi verdin (Bless): büyü komutunda sahibinin kaynaklandığı etki.
    if (e.type === 'effect_added' && spellCmd && e.effect.sourceId && ids.has(e.effect.sourceId) && sideOf(e.targetId) === sideOf(e.effect.sourceId)) out.push({ ownerId: e.effect.sourceId, tetik: 'buyuVerince', otherId: e.targetId, buyu: e.effect.name });
    // Düşman senin kurtulmanı geçemedi.
    if (e.type === 'save_resolved' && !e.success && ids.has(e.actorId) && sideOf(e.actorId) !== sideOf(e.targetId)) out.push({ ownerId: e.actorId, tetik: 'kurtulamadi', otherId: e.targetId, ...(spellCmd ? { kaynak: 'buyu' as const } : {}) });
    // İyileştirdin / iyileştin.
    if (e.type === 'healed' && e.amount > 0) {
      if (ids.has(e.actorId)) out.push({ ownerId: e.actorId, tetik: 'iyilestirince', otherId: e.targetId });
      if (ids.has(e.targetId)) out.push({ ownerId: e.targetId, tetik: 'iyilesince', otherId: e.actorId });
      // METIN-DUZELT PR F (209 verisi): dostu büyüyle iyileştirdin.
      if (spellCmd && ids.has(e.actorId) && e.actorId !== e.targetId && sideOf(e.actorId) === sideOf(e.targetId)) out.push({ ownerId: e.actorId, tetik: 'destekVerince', otherId: e.targetId, kaynak: 'buyu' });
    }
    // METIN-DUZELT PR F (209 verisi): dosta Bardic Inspiration verdin.
    if (e.type === 'effect_added' && e.effect.inspire && ids.has(e.effect.sourceId) && e.effect.sourceId !== e.targetId && sideOf(e.effect.sourceId) === sideOf(e.targetId)) out.push({ ownerId: e.effect.sourceId, tetik: 'destekVerince', otherId: e.targetId });
    // Düşmana durum verdin (süren etki ya da durum değişimi).
    if (e.type === 'condition_changed' && e.present && e.sourceId && ids.has(e.sourceId) && sideOf(e.targetId) !== sideOf(e.sourceId)) out.push({ ownerId: e.sourceId, tetik: 'durumVerince', otherId: e.targetId });
    if (e.type === 'effect_added' && e.effect.sourceId && ids.has(e.effect.sourceId) && (e.effect.grants?.length ?? 0) > 0 && sideOf(e.targetId) !== sideOf(e.effect.sourceId)) out.push({ ownerId: e.effect.sourceId, tetik: 'durumVerince', otherId: e.targetId });
    // KUCUK-MOTOR 2 (199 verisi): Flurry of Blows başladı.
    if (e.type === 'action_used' && e.kind === 'bonus' && e.flurryLeft !== undefined && ids.has(e.actorId)) out.push({ ownerId: e.actorId, tetik: 'flurryYapinca' });
    if (e.type === 'dashed' && ids.has(e.actorId)) out.push({ ownerId: e.actorId, tetik: 'dashYapinca' });
    if (e.type === 'jumped' && ids.has(e.actorId)) out.push({ ownerId: e.actorId, tetik: 'ziplayinca' });
    // Yakın dövüşte vuruldun / ıskalandın (5 ft içinden).
    if (e.type === 'attack_resolved' && ids.has(e.targetId) && sideOf(e.actorId) !== sideOf(e.targetId)) {
      const a = next.combatants[e.actorId] ?? before.combatants[e.actorId];
      const t = next.combatants[e.targetId];
      // Yakın dövüş: silahta `melee`, canavar saldırısında 5 ft bitişiklik (haritasız savaşta her saldırı).
      const close = e.melee === true || (!!a && !!t && (!next.map || !a.pos || !t.pos || adjacentFt(gap64(next, a, t), next)));
      // METIN-DUZELT PR F (209 verisi): yakından ya da uzaktan vuruldun.
      if (e.hit) out.push({ ownerId: e.targetId, tetik: 'vuruldum', otherId: e.actorId, hasarTuru: e.damageType });
      if (close) out.push({ ownerId: e.targetId, tetik: e.hit ? 'yakinVuruldum' : 'iskalandim', otherId: e.actorId, ...(e.hit ? { hasarTuru: e.damageType } : {}), ...(besFtDisi(before, events, e) ? { uzaktan: true } : {}), ...(e.menzilli ? { menzilli: true } : {}) });
      // 5 ft dışından (menzilli silah ya da büyü saldırısı) ıskalandın.
      else if (!e.hit) out.push({ ownerId: e.targetId, tetik: 'uzaktanIskalandim', otherId: e.actorId, ...(spellCmd ? { kaynak: 'buyu' as const } : {}) });
    }
    // Wild Shape/Polymorph biçimine girdin.
    if (e.type === 'shape_changed' && ids.has(e.actorId) && !!e.stats && !!(next.combatants[e.actorId]?.shape) && !before.combatants[e.actorId]?.shape) {
      out.push({ ownerId: e.actorId, tetik: 'bicimeGirince' });
    }
  }
  // KUCUK-MOTOR 3 (202 verisi): kendi auranın verdiği hasar.
  for (const d of auraHasarlari(next, events)) if (ids.has(d.ownerId) && sideOf(d.targetId) !== sideOf(d.ownerId)) out.push({ ownerId: d.ownerId, tetik: 'hasarVerince', otherId: d.targetId, hasarTuru: d.type, kaynak: 'aura' });
  // Saldırmadan tur sonu (`turSonu` ilkelleri `paket/index.ts` komut sonunda zaten çalışır).
  if (cmd.type === 'end_turn' && actorId && ids.has(actorId)) {
    const b = before.combatants[actorId];
    const saldirdi = !!b && (!!b.economy.attackedIds?.length || !!b.economy.lastTargetId);
    // KATALOG-GUC (218 verisi) `hasarsiz`: turunda hiçbir düşmana hasar vermedin.
    const hasarsiz = b?.traitTurns?.['k218:hasar'] !== turnKey(before);
    if (b && (!saldirdi || hasarsiz)) out.push({ ownerId: actorId, tetik: 'saldirmadanTurSonu', ...(saldirdi ? { saldirdi } : {}), ...(hasarsiz ? { hasarsiz } : {}) });
  }
  // METIN-DUZELT PR C (203+): Sarsan Yankı'nın sayımı.
  const g = herDurumHedefleri(before, next, events, cmd);
  for (const id of g?.hedefler ?? []) out.push({ ownerId: g!.ownerId, tetik: 'durumVerince', otherId: id, herDurum: true });
  // METIN-DUZELT PR D (205+): Vex işareti (Kutsama Tacı) ve tutan Shove (Dikenli Parmak İzi Kalkanı).
  for (const id of g?.vex ?? []) out.push({ ownerId: g!.ownerId, tetik: 'durumVerince', otherId: id, herDurum: 'vex' });
  if (metinDuzelt4On(next)) for (const e of events) {
    if (e.type === 'shove_resolved' && !e.success && ids.has(e.actorId) && sideOf(e.actorId) !== sideOf(e.targetId)) out.push({ ownerId: e.actorId, tetik: 'durumVerince', otherId: e.targetId, kaynak: e.effect === 'push' ? 'shoveItme' : 'shove' });
  }
  return out;
}

/** KATALOG-GUC (218 verisi): bu komutta düşmanına hasar veren, `hasarsiz` güçlü yaratıklar. */
export function hasarVerenler(next: BattleState, events: BattleEvent[]): string[] {
  const sahip = Object.values(next.combatants).filter((c) => c.paket?.ozellikler.some((f) => f.ilkeller.some((p) => p.hasarsiz === true)));
  if (!sahip.length) return [];
  const d = damagesOf(events);
  return sahip.filter((c) => d.some((x) => x.dealer === c.id && next.combatants[x.targetId]?.side !== c.side)).map((c) => c.id);
}

/** Olayın kaynak/tür süzgeci (`olayKaynagi`, `olayTurleri`). */
export function olayUygun(p: Record<string, unknown>, o: Olay136): boolean {
  if ((p.besFt === true && o.uzaktan) || (p.yakinDovus === true && o.menzilli)) return false;
  if (o.tetik === 'saldirmadanTurSonu') return p.hasarsiz === true ? !!o.hasarsiz : !o.saldirdi;
  const k = val<string>(p as never, 'olayKaynagi');
  if ((k === 'aura') !== (o.kaynak === 'aura')) return false;
  const shove = k === 'shove' || k === 'shoveItme';
  if (shove !== (o.kaynak === 'shove' || o.kaynak === 'shoveItme') || (k === 'shoveItme' && o.kaynak !== 'shoveItme')) return false;
  if (k && k !== 'hepsi') {
    if (k === 'buyu' && o.kaynak !== 'buyu' && o.kaynak !== 'cantrip') return false;
    if (k === 'cantrip' && o.kaynak !== 'cantrip') return false;
    if (k === 'silah' && o.kaynak !== 'silah') return false;
    if (k === 'silahsiz' && o.kaynak !== 'silahsiz' && o.kaynak !== 'silah') return false;
    if (k === 'alan' && o.kaynak !== 'alan') return false;
  }
  const t = p.olayTurleri as string[] | undefined;
  const have = o.hasarTurleri ?? (o.hasarTuru ? [o.hasarTuru] : []);
  if (t?.length && !have.some((x) => t.includes(x))) return false;
  if (typeof p.olayBuyu === 'string' && o.buyu !== p.olayBuyu) return false;
  if (o.herDurum && (p.herDurum !== true || (o.herDurum === 'vex' && p.vexDahil !== true))) return false;
  return true;
}

/** Olayın, ilkelin tür süzgecine uyan ilk hasar türü (yoksa ana tür). */
export function olayTuruOf(p: Record<string, unknown>, o: Olay136 | undefined): string | undefined {
  if (!o) return undefined;
  const t = p.olayTurleri as string[] | undefined;
  return (t?.length ? (o.hasarTurleri ?? []).find((x) => t.includes(x)) : undefined) ?? o.hasarTuru;
}

export { formul };
