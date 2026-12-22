/**
 * Görev YZ-BAGISIKLIK (kural sürümü 170+; kapı çağıranda, `yzBagisikOn`): yapay zekânın aday süzgeci. Saf, yalnız karar.
 *
 * `bosSaldiri`: komutun düşmanlara attığı bütün saldırı/kurtarma hasarının türüne hedef bağışıksa (hasar profili ya da büyüsüz silah
 * savunması) ve kuru çalıştırma gerçekten 0 hasar ve hiçbir etki (durum, süren etki, itme, ışınlama) göstermiyorsa komut boştur.
 * Ek hasarlar (alevli silah, Sneak Attack…) motorun kendisinden okunur; yaratık adına özel kod yok. Silah ustalığı işareti (Sap,
 * Vex) etki sayılmaz.
 */
import type { Offset } from '../../rules/hex';
import { spells } from '../../data';
import { guardedType, guardFactor } from '../bossSavunma';
import { freeCast } from '../economy';
import { resourceLeft, type AttackOption, type BattleEvent, type BattleState, type Combatant, type Command } from '../types';
import { profileIn } from '../zones';
import { isabetIseYarar } from './preview';

/** Hedef bu hasar türüne bağışık mı (hasarı veren `actor`; büyüsüz silah savunması hariç). */
const tureBagisik = (state: BattleState, actor: Combatant, target: Combatant, type: string | undefined): boolean => {
  const p = profileIn(state, target, false, actor);
  return !!p.immuneAll || (!!type && p.immunities.includes(type.toLowerCase()));
};

/** Silah seçeneğinin ana hasarına hedef bağışık mı (ucuz ön soru: ek hasara bakmaz). */
export const silahaBagisik = (state: BattleState, actor: Combatant, target: Combatant, option: AttackOption): boolean =>
  guardFactor(state, actor, target, option) === 0 || tureBagisik(state, actor, target, option.damageType);

/** Yaratık bağışıklık yüzünden boşa vuruyor mu; `events` komutun denenmiş olayları (ortalama zar). */
export function bosSaldiri(state: BattleState, actor: Combatant, cmd: Command, events: readonly BattleEvent[]): boolean {
  let n = 0;
  for (const e of events) {
    if ((e.type !== 'attack_resolved' && e.type !== 'save_resolved') || e.actorId !== actor.id) continue;
    const t = state.combatants[e.targetId];
    if (!t || t.side === actor.side) continue;
    n++;
    if (!e.damageType) return false;
    const silahsiz = e.type === 'attack_resolved' && t.buyusuzSilah === 'bagisik' && guardedType(e.damageType)
      && (cmd.type !== 'attack' || guardFactor(state, actor, t, cmd.option) === 0);
    if (!silahsiz && !tureBagisik(state, actor, t, e.damageType)) return false;
  }
  if (!n || isabetSonrasi(actor, events)) return false;
  return !isabetIseYarar(state, cmd, actor);
}

/**
 * İsabetin kendisi değerliyse (hasarı ya da etkiyi ayrı bir komut veriyorsa) 0 hasarlı yakın dövüş vuruşu boş değildir: smite büyüsü
 * (bonus eylem boş, slot var), Eldritch Smite, Stunning Strike.
 */
function isabetSonrasi(actor: Combatant, events: readonly BattleEvent[]): boolean {
  if (!events.some((e) => e.type === 'attack_resolved' && e.actorId === actor.id && (e.melee || e.meleeWeapon))) return false;
  const slot = actor.spellSlots.some((x) => x > 0) || (actor.pactSlots?.left ?? 0) > 0;
  if (slot && actor.traits?.includes('eldritch-smite')) return true;
  if (actor.stunning && resourceLeft(actor, actor.stunning.resource) > 0) return true;
  return !actor.economy.bonus && actor.spellNames.some((n) => spells.find((s) => s.name === n)?.mechanics.kind === 'smite' && (slot || freeCast(actor, n)));
}

/** Komut, bu tur bıraktığı bir yere (aynı irtifa) geri mi döndürüyor. */
export function geriDonus(actor: Combatant, cmd: Command): boolean {
  if (cmd.type !== 'move' && cmd.type !== 'jump' && cmd.type !== 'shift_move') return false;
  return izde(actor, cmd.to, cmd.type === 'move' ? cmd.toFt : undefined);
}

/** `to` (irtifa `toFt`, yoksa şimdiki) bu tur bırakılan yerlerden mi. */
export const izde = (actor: Combatant, to: Offset, toFt?: number): boolean =>
  !!actor.turIzi?.some((h) => h.col === to.col && h.row === to.row && h.ft === (toFt ?? actor.altitudeFt ?? 0));
