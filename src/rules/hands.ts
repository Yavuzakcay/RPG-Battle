/**
 * Eller (Görev P1, SRD 5.2.1 silah özellikleri): kalkan bir eli, yan eldeki Light silah diğer eli tutar.
 * - Yan el silahı (`sheet.offHand`): Light olmalı, kalkan olmamalı, iki elli (Two-Handed) yakın dövüş silahı taşınmamalı
 *   ve ana elde kullanılacak farklı bir Light silah bulunmalı (Light özelliğinin ek saldırısı "farklı bir Light silahla").
 *   İki elli menzilli silah (yay, arbalet) engel değil: SRD'de silah saldırıyla birlikte çekilip kaldırılabilir
 *   (Equipping and Unequipping Weapons); yay atışından sonra yakın dövüşe çift silahla geçilir.
 * - Versatile: diğer el boşsa (kalkan ve yan el silahı yok) iki elle tutulur, parantezdeki hasar zarı kullanılır.
 * Görev KUSANMA: büyülü silah da elde tutulan silahtır (`kusanili`); yan el ve "farklı silah" kendi adıyla.
 * Saf fonksiyonlar.
 */
import { weapons, type Weapon } from '../data';
import type { CharacterSheet } from './stats';
import { I } from './issueText';
import { kusanili } from './kusanmaHook';

type HandsSheet = Pick<CharacterSheet, 'weapons' | 'shield' | 'offHand'>;

/** Elindeki silahlar: `ad` büyülü silahta eşyanın adı (yan el ve ek saldırı bu adla ayrılır). */
const carried = (s: HandsSheet): Array<Weapon & { ad: string }> => (kusanili(s).weapons ?? []).flatMap((w) => {
  const x = weapons.find((y) => y.name === w.name);
  return x ? [{ ...x, ad: w.esya ?? x.name, ...(w.hafif ? { light: true } : {}), ...(w.ikiEl ? { twoHanded: true, light: false } : {}) }] : [];
});

/** Bu silah yan ele alınabilir mi: sorun yoksa null, varsa nedeni. */
export function offHandOptionProblem(s: HandsSheet, weaponName: string): string | null {
  const list = carried(s);
  const w = list.find((x) => x.ad === weaponName);
  if (!w) return I().handNotCarried;
  if (!w.light) return I().handNotLight(w.ad);
  if (kusanili(s).shield) return I().handShield;
  const two = list.find((x) => x.twoHanded && !x.ranged);
  if (two) return I().handTwoHanded(two.ad);
  if (!list.some((x) => x.light && x.ad !== w.ad)) return I().handNeedLight;
  return null;
}

/** Karakterin yan el seçimi geçerli mi (seçim yoksa null). */
export const offHandProblem = (s: HandsSheet): string | null => (s.offHand ? offHandOptionProblem(s, s.offHand) : null);

/** Diğer el boş mu (kalkan ve geçerli yan el silahı yok): Versatile iki elle tutulur. */
export const otherHandFree = (s: HandsSheet): boolean => !kusanili(s).shield && !(s.offHand && offHandProblem(s) === null);
