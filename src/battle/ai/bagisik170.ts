/**
 * Görev YZ-BAGISIKLIK (kural sürümü 170+; kapı çağıranda, `yzBagisikOn`): yapay zekânın aday süzgeci. Saf, yalnız karar.
 *
 * `bosSaldiri`: komutun düşmanlara attığı bütün saldırı/kurtarma hasarının türüne hedef bağışıksa (hasar profili ya da büyüsüz silah
 * savunması) ve kuru çalıştırma gerçekten 0 hasar ve hiçbir etki (durum, süren etki, itme, ışınlama) göstermiyorsa komut boştur.
 * Ek hasarlar (alevli silah, Sneak Attack…) motorun kendisinden okunur; yaratık adına özel kod yok. Silah ustalığı işareti (Sap,
 * Vex) etki sayılmaz.
 */
import type { Offset } from '../../rules/hex';
import { buyuAdiyla } from '../../data';
import { guardedType, guardFactor } from '../bossSavunma';
import { freeCast } from '../economy';
import { resourceLeft, type AttackOption, type BattleEvent, type BattleState, type Combatant, type Command } from '../types';
import { profileIn } from '../zones';
import { canavarKimligi } from '../shapeMonsterCore';
import { sightSenseFt } from '../sight';
import { isabetIseYarar } from './preview';

/** Hedef bu hasar türüne bağışık mı (hasarı veren `actor`; büyüsüz silah savunması hariç). */
export const tureBagisik = (state: BattleState, actor: Combatant, target: Combatant, type: string | undefined): boolean => {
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
 * Görev YZ-HIZ: boş çıkan silah saldırısının boşluğu saldıranın yerinden bağımsız mı (yer taraması onu başka yerden yeniden denemez).
 * Yalnız saldıranın yerine bakabilecek hiçbir kural yoksa evet: saldıranda ek paket, imza, biçim, canavar kökü, güçlendirme ve aura
 * yok; ustalık itme, düşürme ve yanındakine vurma değil; hiçbir karşı taraf yaratığı hasarsız saldırıya yere bağlı tepki veremez
 * (`hasarsizaTepkisiz`); özel duyulu saldırana karşı hedefte kopya (Mirror Image) yok; saldırı otomatik ıska değil. Bilinmeyen durumda hayır (tam denenir).
 */
export function yerdenBagimsizBos(state: BattleState, actor: Combatant, cmd: Command, events: readonly BattleEvent[]): boolean {
  if (cmd.type !== 'attack' || cmd.cunning?.length || cmd.brutal || cmd.mastery || cmd.grab) return false;
  const o = cmd.option;
  if (o.spell || o.beast || o.pact || o.bumerang || (o.mastery && !YERSIZ_USTALIK.has(o.mastery))) return false;
  if (actor.paket || actor.imza || actor.shape || canavarKimligi(actor) || actor.buffs?.length || actor.riding) return false;
  if (actor.effects?.some((e) => e.aura || e.auras?.length || e.inspireUses?.length)) return false;
  // Kopyaları yalnız özel duyulu saldıran yakından ayırt eder (`mirrorImageHit`).
  if ((sightSenseFt(state, actor) > 0 || actor.effects?.some((e) => e.tremorsense)) && state.combatants[cmd.targetId]?.effects?.some((e) => e.images)) return false;
  if (events.some((e) => e.type === 'attack_resolved' && e.autoMiss)) return false;
  return Object.values(state.combatants).every((c) => c.side === actor.side || hasarsizaTepkisiz(c, c.id === cmd.targetId && o.ranged));
}
const YERSIZ_USTALIK = new Set<string>(['sap', 'slow', 'vex', 'graze', 'nick']);
/** Hasar almayan yaratığın saldırandan uzaklığa bakmayan ya da hasar isteyen tepkileri. */
const HASAR_TEPKISI = new Set<string>(['counterspell', 'rebuke', 'retaliate', 'shield', 'parry']);
/** Kendi eylemiyle, turuyla ya da verdiği hasarla işleyen ilkel tetikleri (saldırıya uğrayınca işlemez). */
const KENDI_TETIGI = new Set<string>(['pasif', 'eylem', 'bonus', 'serbest', 'isabet', 'oldurunce', 'hasarVerince', 'hasarAlinca', 'buyuYuvasi', 'turBasi', 'turSonu', 'savasBasi']);
/**
 * Yaratık, hasarsız silah saldırısına saldıranın yerine göre değişen bir yanıt veremez mi. İmza alt sınıfı yalnız uzaktan vurulan
 * hedefin kendisindeyse güvenli (tepkileri yakın dövüşe, hasara ya da dostunun vurulmasına bağlı); ek paket ilkelinde koşul yok.
 */
function hasarsizaTepkisiz(c: Combatant, uzaktanHedef: boolean): boolean {
  if (c.readied || (c.imza && !uzaktanHedef) || c.reactions?.some((r) => !HASAR_TEPKISI.has(r.kind))) return false;
  return !c.paket?.ozellikler.some((z) => z.ilkeller.some((i) => {
    if (i.kosul || i.tur === 'aura' || i.tur === 'isinlan') return true;
    if (i.tur === 'tepki') return !((i.olay === 'banaIsabet' && i.etki === 'iskalat') || (i.olay === 'dostaIsabet' && i.etki === 'hasarAzalt') || (i.olay === 'hasarAldim' && i.etki === 'karsiVurus'));
    return i.tetik !== undefined && !KENDI_TETIGI.has(String(i.tetik));
  }));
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
  return !actor.economy.bonus && actor.spellNames.some((n) => buyuAdiyla(n)?.mechanics.kind === 'smite' && (slot || freeCast(actor, n)));
}

/** Komut, bu tur bıraktığı bir yere (aynı irtifa) geri mi döndürüyor. */
export function geriDonus(actor: Combatant, cmd: Command): boolean {
  if (cmd.type !== 'move' && cmd.type !== 'jump' && cmd.type !== 'shift_move') return false;
  return izde(actor, cmd.to, cmd.type === 'move' ? cmd.toFt : undefined);
}

/** `to` (irtifa `toFt`, yoksa şimdiki) bu tur bırakılan yerlerden mi. */
export const izde = (actor: Combatant, to: Offset, toFt?: number): boolean =>
  !!actor.turIzi?.some((h) => h.col === to.col && h.row === to.row && h.ft === (toFt ?? actor.altitudeFt ?? 0));
