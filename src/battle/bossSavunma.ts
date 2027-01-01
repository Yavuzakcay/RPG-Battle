/**
 * Görev BOSS-ATOLYESI (kural sürümü 124+; DECISIONS.md BOSS-ATOLYESI): iki genel savunma. Kodda canavar ya da boss adıyla koşul yok;
 * alanlar savaşçıda (`Combatant.buyusuzSilah`, `buyuSeviyeBagisik`), canavar kaydı / `bossProfili` / Game Master'ın kayıtlı canavarı
 * kopyalar, faz geçişi açar/kapatır.
 *
 * A1 `buyusuzSilah` (`bagisik` | `direnc`): saldırı zarıyla gelen silah, silahsız vuruş ve doğal saldırı büyülü değilse hasarın
 * B/P/S kısmı 0 (dirençte yarı). Aynı türdeki ek zarlar (Sneak Attack, Rage, saldırı eki) da. Başka türdeki ek hasar kendi kuralıyla.
 * Hasar profili yolunda (`profileIn` sonrası) üç türün bağışıklık/direnç listesine eklenmesiyle (`withGuard`); ikinci hasar yolu yok.
 * Saldırı olmayan hasar (düşme, çarpma, yüzey, alan) bu kuraldan etkilenmez.
 *
 * A2 `buyuSeviyeBagisik` (N): karşı taraftan, yapılış seviyesi (kullanılan slot; slotsuzda o yapımdaki seviye; cantrip 0) N ve altı
 * olan büyünün o yaratığa hiçbir etkisi olmaz. Büyü komutunun olayları tek süzgeçten geçer (`spellImmuneFilter`; komut sonunda,
 * `commands.ts` `executeBase`); kalıcı alanın tetiği alanın `slotLevel`'ıyla (`zones.ts` `affects`); işaret büyüsü ek zarı
 * (`features.ts` `hitExtras`). Saf.
 */
import { silahTabani } from '../rules/silahKimlik';
import data from '../../data/boss-savunma.json';
import { spells } from '../data';
import { bossAtolyeOn } from './bossAtolyeSurum';
import { alanIzi, baygin0, glarginMi, yut, type Yutma } from './glarginCore';
import { eldivenEtkin } from './eldiven';
import { isMagicStriker } from './magicStrike';
import type { AttackOption, BattleEvent, BattleState, Combatant, CombatantAttack, Command, ExtraDamage, Side, SpellZone } from './types';
import { adjustDamage, type DamageProfile } from '../rules/damage';

const BPS: readonly string[] = (data as { bps: string[] }).bps;
const MAGIC_SOURCES = new Set((data as { buyuluKaynaklar: string[] }).buyuluKaynaklar);

export type StrikeGuard = 'bagisik' | 'direnc';

/** Silah seçeneği büyülü mü (A1): büyü saldırısı, +N/eşya bağı, silahı güçlendiren süren etki ya da güçlendirme. */
export function magicalOption(state: BattleState, actor: Combatant, option: AttackOption): boolean {
  if (option.spell || (option.enchant ?? 0) > 0) return true;
  if (isMagicStriker(actor)) return true;
  const wid = option.weaponId;
  if (wid && wid !== 'unarmed-strike' && actor.buyuluSilahlar?.includes(wid)) return true;
  if (wid && (actor.itemHits ?? []).some((h) => !(h.eldiven && !eldivenEtkin(actor)) && (h.bound !== undefined ? h.bound : h.weaponId) === wid)) return true;
  for (const e of actor.effects ?? []) {
    if (wid && e.weaponOverride?.weapons.includes(silahTabani(wid)) && !option.ranged) return true;
    if ((e.weaponPlus ?? 0) > 0 && !option.beast && wid !== 'unarmed-strike') return true;
    if (MAGIC_SOURCES.has(e.name) && !option.beast) return true;
  }
  // Silahı güçlendiren güçlendirme (Magic Weapon, Sacred Weapon…): silah saldırısına uygulanıyorsa (`withBuffs` ile aynı süzgeç).
  if (option.beast || wid === 'unarmed-strike') return false;
  // `divine.ts` `activeBuffs` ile aynı (içe aktarılmaz: features → bossSavunma → divine döngüsü, modül başlatma sırası).
  return (actor.buffs ?? []).filter((b) => b.until >= state.round).some((b) => (!b.meleeOnly || !option.ranged) && (!b.enchantBy || wid === b.enchantBy)
    && ((b.attackBonus ?? 0) > 0 || (b.damageBonus ?? 0) > 0 || !!b.radiant || !!b.enchantBy || MAGIC_SOURCES.has(b.source)));
}

/** Canavar saldırısı büyülü mü: veride `buyulu` ya da saldırganın büyülü vuruşu (paket). */
export const magicalMonsterAttack = (actor: Combatant, atk: Pick<CombatantAttack, 'buyulu'>): boolean => !!atk.buyulu || isMagicStriker(actor);

/** Bu isabete A1 savunması işler mi (124+; hedefte alan var, saldırı büyüsüz). */
export function strikeGuard(state: BattleState, target: Combatant, magical: boolean): StrikeGuard | null {
  if (!bossAtolyeOn(state) || magical) return null;
  return target.buyusuzSilah ?? null;
}

/** Hasar profiline A1 savunması: B/P/S bağışıklık ya da direnç listesine. */
export function withGuard<P extends DamageProfile & { resistances: string[]; immunities: string[] }>(prof: P, guard: StrikeGuard | null): P {
  if (!guard) return prof;
  if (guard === 'bagisik') return { ...prof, immunities: [...new Set([...prof.immunities, ...BPS])] };
  return { ...prof, resistances: [...new Set([...prof.resistances, ...BPS])] };
}

/** Bir hasar türü A1 kapsamında mı (B/P/S). */
export const guardedType = (type: string | undefined): boolean => BPS.includes((type ?? '').toLowerCase());

/** İsabetin ek hasarları: B/P/S türündekiler A1 profiliyle yeniden ayarlanır (`prof`: savunmasız temel profil). */
export function guardExtras(extras: ExtraDamage[], guard: StrikeGuard | null, prof: DamageProfile & { resistances: string[]; immunities: string[] }): ExtraDamage[] {
  if (!guard || !extras.some((x) => guardedType(x.type))) return extras;
  const p = withGuard(prof, guard);
  return extras.map((x) => {
    if (!guardedType(x.type)) return x;
    const a = adjustDamage(x.raw, x.type, p);
    return { ...x, applied: a.amount, note: a.note };
  });
}

/** Yapay zekâ (yalnız karar): silah seçeneğinin bu hedefe hasar çarpanı (bağışık 0, dirençli 0,5; 123 ve altı hep 1). */
export function guardFactor(state: BattleState, actor: Combatant, target: Combatant, option: AttackOption): number {
  if (!target.buyusuzSilah || !guardedType(option.damageType)) return 1;
  const g = strikeGuard(state, target, magicalOption(state, actor, option));
  return g === 'bagisik' ? 0 : g === 'direnc' ? 0.5 : 1;
}

// ---- A2: büyü seviyesi bağışıklığı ----

/** Hedef bu seviyedeki (karşı taraftan) büyüye bağışık mı (124+). Aynı taraftan gelen büyü takılmaz. */
export function spellImmuneTo(state: BattleState, target: Combatant | undefined, casterSide: Side | undefined, level: number): boolean {
  if (!target || !bossAtolyeOn(state)) return false;
  const n = target.buyuSeviyeBagisik;
  if (n === undefined || n === null || n < 0) return false;
  if (casterSide !== undefined && target.side === casterSide) return false;
  return level <= n;
}

/** Büyü alanının tetiği bu yaratığa işlemez mi (alanı yaratan büyünün yapım seviyesi; yüzey ve büyü olmayan alan hariç). */
export function zoneSpellImmune(state: BattleState, z: SpellZone, c: Combatant): boolean {
  // Görev UC-ALT-SINIF (228+, Glargin): yutulan (ya da ilk değişte yutulacak) alan işlemez.
  if (alanYutulur(state, z, c)) return true;
  if (!bossAtolyeOn(state) || c.buyuSeviyeBagisik === undefined || z.surface || z.esya || !spells.some((s) => s.id === z.spellId)) return false;
  return spellImmuneTo(state, c, z.side, z.slotLevel ?? 0);
}

/** Görev UC-ALT-SINIF (228+): alanın tetiği bu Glargin'e gelince (büyü alanı, yapan başkası); kural işlemiyorsa null, daha önce yutulmuşsa boş yutma. */
export function alanYut(state: BattleState, z: SpellZone, c: Combatant): Yutma | null {
  if (!glarginMi(state, c) || baygin0(state, c) || z.casterId === c.id || z.surface || z.esya || !spells.some((s) => s.id === z.spellId)) return null;
  if (c.traitTurns?.[alanIzi(z.id)]) return { tasti: false, events: [] };
  return yut(state, c, z.casterId, z.slotLevel ?? 0, z.name, alanIzi(z.id), { id: z.spellId, ad: z.name });
}
const alanYutulur = (state: BattleState, z: SpellZone, c: Combatant): boolean => { const r = alanYut(state, z, c); return !!r && !r.tasti; };

/** Büyünün temel seviyesi (adıyla; bulunmazsa 0). */
export const spellBaseLevel = (name: string | undefined): number => spells.find((s) => s.name === name)?.level ?? 0;

/** Olayın hedefi (süzgeç için): yaratığı doğrudan değiştiren olaylar. */
export function touches(e: BattleEvent, id: string, casterId: string): boolean {
  if (id === casterId) return false;
  const r = e as { targetId?: unknown; actorId?: unknown; ids?: unknown };
  if (e.type === 'retreated') return Array.isArray(r.ids) && (r.ids as string[]).includes(id);
  if (e.type === 'teleported' || e.type === 'concentration_ended') return r.actorId === id;
  return r.targetId === id;
}

/** Süzgeçte kalan (hedefe dokunsa da) olaylar: yapımın kendisi ve yalnız günlük olanlar. */
export const KEEP = new Set<BattleEvent['type']>(['spell_cast', 'slot_spent', 'action_used', 'dice_rolled', 'map_note', 'concentration_started', 'reaction_used', 'spell_immune']);

/** Büyü komutunun yapanı, yapım olayı, seviyesi ve adı (süzgeçler ortak: `spellImmuneFilter`, `yutma.ts`); durdurulan büyüde null. */
export function buyuBilgisi(before: BattleState, cmd: Extract<Command, { type: 'cast_spell' | 'spell_followup' }>, events: readonly BattleEvent[]):
  { caster: Combatant; cast: Extract<BattleEvent, { type: 'spell_cast' }> | undefined; level: number; label: string } | null {
  const caster = before.combatants[cmd.actorId];
  if (!caster) return null;
  const castIdx = events.findIndex((e) => e.type === 'spell_cast' && e.actorId === caster.id);
  const cast = castIdx >= 0 ? (events[castIdx] as Extract<BattleEvent, { type: 'spell_cast' }>) : undefined;
  if (cast?.countered) return null;
  // Saldırı büyülerinde (Fire Bolt, Magic Missile…) `spell_cast` olayı yok: seviye harcanan slottan, yoksa komuttan / temel seviyeden.
  const slot = events.find((e): e is Extract<BattleEvent, { type: 'slot_spent' }> => e.type === 'slot_spent' && e.actorId === caster.id);
  const conc = cmd.type === 'spell_followup' ? caster.concentration : null;
  const level = cast?.slotLevel ?? slot?.level
    ?? (cmd.type === 'cast_spell' ? cmd.slotLevel ?? spellBaseLevel(cmd.spellName) : conc?.slotLevel ?? (cast ? spellBaseLevel(cast.label) : null));
  if (level === null) return null;
  const label = cast?.label ?? (cmd.type === 'cast_spell' ? cmd.spellName : conc?.spell ?? '');
  return { caster, cast, level, label };
}

/**
 * Büyü komutunun olayları (A2): karşı taraftaki bağışık yaratığa dokunan olaylar düşer (büyü saldırısı ıskaya çevrilir: hasar ve
 * etki yok), her bağışık hedef için `spell_immune` günlük olayı eklenir. Bağışık hedef yoksa `null` (olaylar aynen).
 */
export function spellImmuneFilter(before: BattleState, cmd: Command, events: readonly BattleEvent[]): BattleEvent[] | null {
  if (!bossAtolyeOn(before) || (cmd.type !== 'cast_spell' && cmd.type !== 'spell_followup')) return null;
  const b = buyuBilgisi(before, cmd, events);
  if (!b) return null;
  const { caster, cast, level, label } = b;
  const immune = Object.values(before.combatants).filter((c) => spellImmuneTo(before, c, caster.side, level) && events.some((e) => touches(e, c.id, caster.id)));
  if (!immune.length) return null;
  const ids = new Set(immune.map((c) => c.id));
  const out: BattleEvent[] = [];
  for (const e of events) {
    if (e.type === 'retreated' && e.ids.some((x) => ids.has(x))) {
      const rest = e.ids.filter((x) => !ids.has(x));
      if (rest.length) out.push({ ...e, ids: rest });
      continue;
    }
    const hit = [...ids].find((id) => touches(e, id, caster.id));
    if (!hit || KEEP.has(e.type)) { out.push(e); continue; }
    if (e.type === 'attack_resolved' && e.actorId === caster.id) {
      const hp = before.combatants[hit]?.hp ?? 0;
      out.push({ ...e, hit: false, critical: false, damageRolls: [], rawDamage: 0, appliedDamage: 0, damageNote: 'immune', targetHpAfter: hp, effects: [], extra: undefined });
    }
  }
  const notes: BattleEvent[] = immune.map((c) => ({ type: 'spell_immune', actorId: caster.id, targetId: c.id, label, level, immuneTo: c.buyuSeviyeBagisik as number }));
  const at = cast ? out.findIndex((e) => e === cast) : -1;
  return [...out.slice(0, at + 1), ...notes, ...out.slice(at + 1)];
}

/**
 * Yapay zekâ (yalnız karar, 124+): bağışıklığı olan hedefe büyünün yetecek en düşük slotu (bağışıklığın bir üstündeki en ucuz
 * dolu yuva; yoksa `null`). `targets`: büyünün hedef(ler)i; en yüksek bağışıklık belirler.
 */
export function sufficientSlot(state: BattleState, actor: Combatant, spellLevel: number, targets: Combatant[]): number | null {
  if (!bossAtolyeOn(state) || spellLevel < 1) return null;
  const n = Math.max(-1, ...targets.filter((t) => t.side !== actor.side && typeof t.buyuSeviyeBagisik === 'number').map((t) => t.buyuSeviyeBagisik as number));
  if (n < spellLevel) return null;
  for (let l = n + 1; l <= 9; l++) if ((actor.spellSlots[l - 1] ?? 0) > 0) return l;
  return null;
}
