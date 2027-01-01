/**
 * Görev EMMARE-KAMILE (kural sürümü 233): sekiz gücün açık/kapalı hesabı ve süren etkisi. Sayılar, adlar ve metin veride
 * (`YeniOzel.nefs` ← `scripts/lib/yeni-imza.mjs`). Kancalar `nefs.ts`. Saf; döngüsüz yaprak.
 *
 * Emmare hepsiyle başlar, geçilen her eşik sıradakini kapatır; kabul edilen her Teklif son kapananı açar. Kâmile ilkiyle başlar, her eşik
 * sıradakini açar; çıplak ruh olunca hepsi durur, kabul edilen her Teklif son kazandığından geriye doğru birini açar.
 */
import { hexesWithin } from '../rules/hexScale';
import type { AuraSpec } from './auraCore';
import { nefsEtkiId, nefsEtkisi, nefsOn, type NefsDurum } from './nefsSurum';
import type { ActiveEffect, BattleState, Combatant } from './types';
import { yeniOzel } from './yeniImzaCore';

export interface NefsGuc {
  id: string; tr: string; en: string; not: { tr: string; en: string };
  ft?: number; pay?: number; dice?: string; type?: string; azalt?: number; atk?: number; ac?: number; can?: number; efsanevi?: number;
}
export interface NefsVeri { tip: 'emmare' | 'kamile'; /** Eşik aralığı (can). */ adim: number; /** Kabulden sonraki can. */ donus: number; dc: number; /** Candan'ı aşma ve varlığın tarafından kendine gelme DC'si (yoksa `dc`). */ bagDc?: number; /** Reddin bedeli. */ ret?: { dice: string; type: string }; gucler: NefsGuc[] }

/** Bu savaşçının varlık verisi (233+; yoksa undefined). */
export const nefsVeri = (s: BattleState, c: Combatant | undefined): NefsVeri | undefined => (c && nefsOn(s) ? yeniOzel(s, c)?.nefs : undefined);
export const nefsDurum = (c: Combatant): NefsDurum => nefsEtkisi(c)?.nefs ?? { gecen: 0, kabul: 0 };

/** Gücün (0 tabanlı sıra) açık olup olmadığı. */
export function nefsAcik(v: Pick<NefsVeri, 'tip' | 'gucler'>, d: NefsDurum, i: number): boolean {
  if (d.ruh) return false;
  if (v.tip === 'emmare') return i >= d.gecen - d.kabul;
  return d.kabul > 0 ? i >= v.gucler.length - d.kabul : i <= d.gecen;
}
/** Kart ve hedef bilgisi: sekiz güç, sırayla; `acik` şu anki hâli. */
export const nefsGucleri = (s: BattleState, c: Combatant): Array<NefsGuc & { acik: boolean }> => {
  const v = nefsVeri(s, c);
  return v ? v.gucler.map((g, i) => ({ ...g, acik: nefsAcik(v, nefsDurum(c), i) })) : [];
};
/** Açık güç (kapalıysa ya da yoksa undefined). */
export function nefsGuc(s: BattleState, c: Combatant | undefined, id: string): NefsGuc | undefined {
  const v = nefsVeri(s, c);
  const i = v ? v.gucler.findIndex((g) => g.id === id) : -1;
  return v && i >= 0 && nefsAcik(v, nefsDurum(c as Combatant), i) ? v.gucler[i] : undefined;
}

const HASAR_TURLERI = ['acid', 'bludgeoning', 'cold', 'fire', 'force', 'lightning', 'necrotic', 'piercing', 'poison', 'psychic', 'radiant', 'slashing', 'thunder'];

/** Durumun süren etkisi: kaydı ve açık güçlerin var olan motor alanları (aura, saldırı zarı, AC, Sanctuary, kritik bağışıklığı). */
export function nefsEtki(s: BattleState, c: Combatant, v: NefsVeri, d: NefsDurum): ActiveEffect {
  const taban = { id: nefsEtkiId(c.id), name: v.tip === 'emmare' ? 'Nefs-i Emmare' : 'Nefs-i Kâmile', sourceId: c.id, nefs: d };
  if (d.ruh) return { ...taban, grants: ['Incapacitated'], immuneDamage: HASAR_TURLERI, noHeal: true };
  const acik = new Map(v.gucler.filter((_, i) => nefsAcik(v, d, i)).map((g) => [g.id, g]));
  const aura = (g: NefsGuc, ek: string, kalan: Pick<AuraSpec, 'trigger' | 'effect'> & Partial<AuraSpec>): AuraSpec =>
    ({ id: `nefs-${g.id}${ek}`, name: g.tr, radius: hexesWithin(g.ft ?? 0, s), filter: 'enemies', ...kalan });
  const auras: AuraSpec[] = [];
  const atalet = acik.get('atalet'), hodbin = acik.get('hodbin'), mutedil = acik.get('mutedil');
  if (atalet) auras.push(aura(atalet, '', { trigger: 'passive', effect: { kind: 'noReactions' } }), aura(atalet, '-hiz', { trigger: 'passive', effect: { kind: 'speedHalf' } }));
  if (mutedil) auras.push(aura(mutedil, '', { trigger: 'passive', effect: { kind: 'healMult', mult: mutedil.pay ?? 0.5 } }));
  if (hodbin) auras.push(aura(hodbin, '', { trigger: 'turnStart', save: { ability: 'wis', dc: v.dc }, cesaret: 0,
    effect: { kind: 'effect', rounds: 1, effect: { name: hodbin.tr, grants: ['Frightened'], icon: '👁' } } }));
  const atk = acik.get('gazab')?.atk ?? acik.get('yavuz')?.atk;
  const mahir = acik.get('mahir');
  return {
    ...taban,
    ...(auras.length ? { auras } : {}),
    ...(atk ? { dice: { die: String(atk), sign: 1 as const, on: ['attack' as const] } } : {}),
    ...(mahir?.ac ? { ac: mahir.ac } : {}),
    ...(acik.has('candan') ? { sanctuary: { dc: v.bagDc ?? v.dc } } : {}),
    ...(acik.has('yalin') ? { noCrit: true } : {}),
  };
}

/** Savaş kurulumu (savaşta eklenen dahil): başlangıç etkisi; `jeton` birinci biçimin görseli. */
export function nefsKur(s: BattleState, c: Combatant): void {
  const v = nefsVeri(s, c);
  if (!v || nefsEtkisi(c)) return;
  c.effects = [...(c.effects ?? []), nefsEtki(s, c, v, { gecen: 0, kabul: 0, ...(c.avatar?.src ? { jeton: c.avatar.src } : {}) })];
}

/** İsabetin ek zarları (Hasid: yalnız işaretliye; Gazab, Mahir). */
export function nefsEkZarlari(s: BattleState, actor: Combatant, target: Combatant): Array<{ ad: string; dice: string; type: string }> {
  if (!nefsEtkisi(actor)) return [];
  return ['hasid', 'gazab', 'mahir'].flatMap((id) => {
    const g = nefsGuc(s, actor, id);
    if (!g?.dice || !g.type || (id === 'hasid' && !target.effects?.some((e) => e.id === `nefs:hasid:${actor.id}`))) return [];
    return [{ ad: g.tr, dice: g.dice, type: g.type }];
  });
}
