/**
 * Görev ELDIVEN-AILESI (234+): dövüş eldiveni (`Item.eldiven`). Silah satırı açmaz: bonusu (`bonus.unarmed`) kurulumda silahsız vuruş
 * seçeneğine ve bonus eylem vuruşuna yazılır (`enchant`: büyülü sayılır), taşı `unarmed-strike`'a bağlı isabet eki olur. El doldurmaz
 * (`weaponOptions`'ta eşya satırı yok: `glarginCore.ts` `ellerBos`, `forced.ts` `freeHands` görmez).
 *
 * Toplanmama: başka eşyanın silahsız vuruşa da işleyen sabit saldırı/hasar bonusu eldiveninkiyle toplanmaz (büyük olan kalır); aynı
 * türden ek zar ve başka taş da öyle. Wild Shape ve Polymorph'ta eldiven yok sayılır (ele geçirilen beden kendi ellerindedir).
 * Savaşçıda `eldiven` yoksa bütün işlevler girdiyi aynen döner.
 */
import { averageDamage } from '../rules/crEstimate';
import type { AttackOption, Combatant } from './types';

const YUMRUK = 'unarmed-strike';
type Ek = NonNullable<Combatant['itemHits']>[number];
const bagi = (h: Ek) => (h.bound !== undefined ? h.bound : h.weaponId);

/** Eldiven şu an işliyor mu (Wild Shape, Polymorph ve benzeri biçimde hayır). */
export const eldivenEtkin = (c: Combatant): boolean => !!c.eldiven && (!c.shape || !!c.shape.possession);

/** Kurulum: etkin eldivenin bonusu ve taşı. `taslar`: bütün silah taşlarının etiketleri (başka eşyanın silahsız vuruşa bağlı taşı için). */
export function eldivenKur(c: Combatant, bonus: number, taslar: ReadonlySet<string>, ekle: (o: AttackOption, n: number) => AttackOption): Combatant {
  const vurus = c.weaponOptions.find((o) => o.weaponId === YUMRUK);
  if (!bonus && !c.itemHits?.some((h) => h.eldiven)) return c;
  return {
    ...c, eldiven: { bonus, ...(vurus ? { yalinVurus: vurus } : {}), ...(c.bonusStrike ? { yalinBonus: c.bonusStrike } : {}) },
    weaponOptions: c.weaponOptions.map((o) => (o.weaponId === YUMRUK ? ekle(o, bonus) : o)),
    ...(c.bonusStrike ? { bonusStrike: ekle(c.bonusStrike, bonus) } : {}),
    ...(c.itemHits ? { itemHits: c.itemHits.map((h) => (!h.eldiven && h.bound === YUMRUK && taslar.has(h.label) ? { ...h, tas: true as const } : h)) } : {}),
  };
}

/** 233 ve altı savaş: eldiven hiç yokmuş gibi. */
export function eldivensiz(c: Combatant): Combatant {
  if (!c.eldiven) return c;
  const { eldiven: e, itemHits, ...rest } = c;
  const kalan = itemHits?.filter((h) => !h.eldiven).map(({ tas: _t, ...h }) => h);
  return { ...rest, weaponOptions: c.weaponOptions.map((o) => (o.weaponId === YUMRUK && e.yalinVurus ? e.yalinVurus : o)),
    ...(e.yalinBonus ? { bonusStrike: e.yalinBonus } : {}), ...(kalan?.length ? { itemHits: kalan } : {}) };
}

/** İsabet ekleri: biçimde eldivenin taşı yok; silahsız vuruşta aynı türden ek zarların ve taşların büyüğü kalır. */
export function eldivenEkleri(c: Combatant, option: AttackOption, list: Ek[]): Ek[] {
  if (!c.eldiven) return list;
  if (!eldivenEtkin(c)) return list.filter((h) => !h.eldiven);
  const tas = option.weaponId === YUMRUK ? list.find((h) => h.eldiven) : undefined;
  if (!tas) return list;
  const rakip = list.filter((h) => h === tas || h.tas || (bagi(h) === YUMRUK && h.type === tas.type));
  const kalan = rakip.reduce((a, b) => (averageDamage(b.dice) > averageDamage(a.dice) ? b : a), tas);
  return list.filter((h) => h === kalan || !rakip.includes(h));
}

/** Başka eşyanın silahsız vuruşa sabit bonusundan, eldiveninkinin üstünde kalan (eldiven yoksa aynen). */
export const eldivenUstu = (c: Combatant, weaponId: string | undefined, n: number): number =>
  (n > 0 && weaponId === YUMRUK && c.eldiven && eldivenEtkin(c) ? Math.max(0, n - c.eldiven.bonus) : n);

/**
 * Eşya gücünün (`ekHasar`) silahsız vuruştaki ek zarı: silahın türünde sabit sayı eldivenin bonusuyla, taşın türünde zar taşla toplanmaz.
 * İşlemeyecekse null.
 */
export function eldivenEkZari(c: Combatant, ozellik: string, weaponId: string | undefined, tur: string | undefined, zar: string): string | null {
  if (!c.eldiven || weaponId !== YUMRUK || !ozellik.startsWith('esya:') || !eldivenEtkin(c)) return zar;
  if (tur === 'silah') { if (!/^\d+$/.test(zar)) return zar; const n = eldivenUstu(c, weaponId, Number(zar)); return n > 0 ? String(n) : null; }
  const tas = c.itemHits?.find((h) => h.eldiven);
  return tas && tas.type === tur && averageDamage(tas.dice) >= averageDamage(zar) ? null : zar;
}

/** Yapay zekânın puanı: eldivenli savaşçıda bu saldırının isabet eklerinin (taşların) ortalaması; eldivensizde 0. */
export const eldivenPuani = (c: Combatant, ekler: () => Ek[]): number => (c.eldiven ? ekler().reduce((n, h) => n + averageDamage(h.dice), 0) : 0);
