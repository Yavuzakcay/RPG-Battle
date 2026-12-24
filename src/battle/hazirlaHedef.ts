/**
 * Görev HAZIRLA-HEDEF (kural sürümü 186): tutulan büyü (Hazırla) salınırken hedef seçeneklerinin sırası ve motorun önerisi. Saf.
 *
 * - Zararlı büyü: tetikleyen düşman, öbür düşmanlar, en sonda dostlar ve büyücü; aynı kademede kendi tarafına en az değen önce.
 *   Öneri yalnız bir düşman ve yalnız büyü kendi tarafından kimseye (masumlar dahil) değmiyorsa; yoksa boş.
 * - Yararlı büyü: önce dostlar ve büyücü (iyileştirmede 0 HP'deki, sonra canı en çok eksilen), sonra düşmanlar.
 */
import type { Spell, SpellMechanics, ZoneSpec } from '../data/types';
import type { Rng } from '../rules/dice';
import type { ReactionOption, ReactionRequest } from '../rules/reactionChoice';
import { isTargetable } from './common';
import { checkReach, spellHarms, spellReach } from './range';
import { mechanicsAt } from './spellVersion';
import type { BattleEvent, BattleState, Combatant } from './types';
import { affects, bodyInZone, zoneSpecOf } from './zones';

export type Secim = NonNullable<ReactionOption['choices']>[number];

/** Ölçüm zarı: sabit; tepkiler (Counterspell…) kullanılmaz, yoksa durdurulan büyü kimseye değmiyor görünür. Büyünün seçimleri öneriyle. */
export const OLCUM: Rng = Object.assign(() => 0.5, { react: (q: ReactionRequest) => (q.trigger === 'choice' ? q.suggested : null) });

const kendi = (t: Combatant, c: Combatant): boolean => t.side === c.side || !!t.civilian;

const sozu = (sp: Spell): 'stun' | 'kill' | 'heal' | undefined => (sp.mechanics as { powerWord?: 'stun' | 'kill' | 'heal' }).powerWord;

/** Hedefine can veren büyü mü (Cure Wounds, Mass Cure Wounds, Heal, Power Word Heal). */
export const iyilestiren = (state: BattleState, sp: Spell): boolean => mechanicsAt(state, sp).kind === 'heal' || sozu(sp) === 'heal';
/** 0 HP'deki dosta yapılabilen büyü mü: iyileştirme ve Spare the Dying. */
export const dusendeIsler = (state: BattleState, sp: Spell): boolean => iyilestiren(state, sp) || mechanicsAt(state, sp).revive === 'stabilize';
/** Hedefsiz yapımı da geçerli sayılan ama hedefsiz boşa giden büyü mü (Power Word Stun, Kill, Heal): hep hedef sorulur. */
export const hedefIster = (sp: Spell): boolean => !!sozu(sp);
/**
 * Power Word hedefi geçerli mi: büyünün yapımı menzil, görüş ve can denetlemiyor, burada denetlenir (SRD "one creature you can see
 * within range"). Stun ve Kill büyücünün kendisine sorulmaz (öteki hedefli zararlı büyüler gibi). Başka büyüde hep doğru.
 */
export function sozHedefi(state: BattleState, c: Combatant, t: Combatant, sp: Spell): boolean {
  const soz = sozu(sp);
  if (!soz) return true;
  if (!isTargetable(t) || t.life === 'dead') return false;
  if (t.id === c.id) return soz === 'heal';
  return checkReach(state, c, t.hp > 0 ? t : { ...t, hp: 1 }, { ...spellReach(sp, c), harmless: soz !== 'kill' } as ReturnType<typeof spellReach>).ok;
}
/** 0 HP'deki, ölmemiş dost: `dusendeIsler` büyülerin adayı (ölü ya da haritada hedef alınamayan değil). */
export const dusenDost = (t: Combatant, c: Combatant): boolean => t.hp <= 0 && t.life !== 'dead' && kendi(t, c) && isTargetable(t);

/** Alan içindekini zorluyor mu (hasar, kurtarma, durum, zorlu arazi, sessizlik, örtü, duvar); yalnız ışık ya da koruma değil. */
const alanZorlar = (z: ZoneSpec): boolean => !!(z.save || z.damage || z.conditions || z.difficult || z.silence || z.obscured || z.solid || z.cage);

/**
 * Büyü değdiğine zararlı mı: hasar verenler (`spellHarms`) ve hasarsız ama düşmana yapılanlar (kurtarma attıran, durum veren, engel
 * alanı kuran, büyü bozan: Hold Person, Web, Fog Cloud, Dispel Magic, Power Word Stun ve Kill).
 */
export function zararliBuyu(state: BattleState, sp: Spell): boolean {
  const m: SpellMechanics = mechanicsAt(state, sp);
  // İyileştirme zarı da `damage` alanında: `spellHarms` onu zararlı sayar.
  if (iyilestiren(state, sp)) return false;
  if (hedefIster(sp)) return true;
  return spellHarms(m) || m.kind === 'save' || m.effect?.side === 'enemy' || (m.kind === 'dispel' && !m.curseOnly)
    || (!!sp.area && !!m.save) || (!!m.zone && alanZorlar(m.zone));
}

/**
 * Büyünün (kuru çalıştırma) değdiği kendi tarafındakiler: hedefler, alandakiler, kurulan zararlı alanın içindekiler. `son`:
 * zincirleme etkilerle birlikte (tutuşan yağ, patlayan fıçı); `buyu`: yalnız büyünün kendi olayları.
 */
export function kendiTarafaDegen(state: BattleState, c: Combatant, buyu: readonly BattleEvent[], son: { state: BattleState; events: readonly BattleEvent[] }): number {
  const ids = new Set<string>();
  for (const [i, e] of son.events.entries()) {
    const zincir = i >= buyu.length;
    if (e.type === 'spell_cast' && e.actorId === c.id) { if (e.targetId) ids.add(e.targetId); for (const id of e.area?.targetIds ?? []) ids.add(id); }
    else if ((e.type === 'save_resolved' || e.type === 'attack_resolved') && (zincir || e.actorId === c.id)) ids.add(e.targetId);
    else if (e.type === 'zone_created' && (zincir || e.zone.casterId === c.id) && !e.zone.cloud) {
      const spec = zoneSpecOf(e.zone);
      if (!spec || spec.healAllies || (spec.difficultFor === 'enemies' && !spec.save && !spec.damage && !spec.conditions)) continue;
      for (const t of Object.values(state.combatants)) if (t.pos && affects(state, e.zone, spec, t) && bodyInZone(son.state, e.zone, t, t.pos)) ids.add(t.id);
    }
  }
  // Canı azalan da sayılır (kurtarmasız patlama ve tepkime hasarı).
  for (const t of Object.values(state.combatants)) if (kendi(t, c) && (son.state.combatants[t.id]?.hp ?? t.hp) < t.hp) ids.add(t.id);
  return [...ids].filter((id) => { const t = state.combatants[id]; return !!t && kendi(t, c); }).length;
}

/** Sıralı seçenekler ve öneri (`null`: güvenli hedef yok; oyuncuya sorulur). `-`: hedefsiz büyü. */
export function hedefSec(state: BattleState, c: Combatant, kaynakId: string, sp: Spell, adaylar: Array<Secim & { degen: number }>): { choices: Secim[]; oneri: string | null } {
  const zararli = zararliBuyu(state, sp);
  const iyilestirme = iyilestiren(state, sp);
  const puan = (x: Secim & { degen: number }): number[] => {
    const t = state.combatants[x.id];
    if (!t) return [0, x.degen];
    if (!zararli) return !kendi(t, c) ? [1, 0, 0] : iyilestirme ? [0, t.hp <= 0 ? 0 : 1, t.hp - t.maxHp] : [0, 0, 0];
    return [x.id === kaynakId ? 0 : kendi(t, c) ? 2 : 1, x.degen, x.id === c.id ? 1 : 0];
  };
  const sirali = adaylar.map((x) => ({ x, p: puan(x) }))
    .sort((a, b) => a.p.map((v, i) => v - (b.p[i] ?? 0)).find((d) => d !== 0) ?? 0);
  const uygun = sirali.find(({ x, p }) => x.bagisik === undefined && (!zararli || ((p[0] as number) < 2 && x.degen === 0)));
  return { choices: sirali.map(({ x: { degen: _d, ...s } }) => s), oneri: uygun?.x.id ?? null };
}
