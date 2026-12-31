/** Karakterin silahından saldırı seçeneği üretir (saldırı bonusu, hasar zarı, hasar türü, etiket). */
import { invocationKit } from '../rules/invocations';
import { armor, getClass, getProgression, getRace, items, weapons, type Weapon } from '../data';
import { kusanmaAdi, type SilahGirdisi } from '../rules/kusanma';
import { kusanili } from '../rules/kusanmaHook';
import { silahKimligi } from '../rules/silahKimlik';
import { classKit, packTraining } from '../rules/classFeatures';
import { findSubclass } from '../rules/subclasses';
import { classesOf } from '../rules/mcHook';
import { deriveStats, type CharacterSheet } from '../rules/stats';
import { featEffects, sheetFeats } from '../rules/advancement';
import { activeMasteries, esyaYetkin, masteryWorks, sheetWeaponProficient, weaponMasteryId } from '../rules/mastery';
import { isMultiSheet, mcImpl } from '../rules/mcHook';
import { offHandProblem, otherHandFree } from '../rules/hands';
import type { AttackOption } from './types';

/** Seçeneğin kullanımı: ana el (yakın dövüş ya da menzilli), fırlatma, yan el (Light ek saldırısı). */
type Use = 'main' | 'thrown' | 'offhand';

/** KUCUK-MOTOR 3 (paket `yetkinlik.yakinSilah`): alt sınıf yakın dövüş silahıyla CHA kullandırıyor mu (özelliğin etkin seviyesinden). */
function yakinCha(classId: string, subclassId: string | undefined, level: number): boolean {
  const f = subclassId ? findSubclass(classId, subclassId)?.features.find((x) => x.ilkeller?.some((q) => q.tur === 'yetkinlik' && q.yakinSilah === 'cha')) : undefined;
  return !!f && Math.max(f.level, getProgression(classId).subclassLevel ?? 3) <= level;
}

/** `girdi`: büyülü silahın görünüm girdisi (Görev KUSANMA): kendi adı ve kimliği; zar, tür, menzil, yetkinlik ve ustalık tabandan. */
function optionFor(sheet: CharacterSheet, weaponName: string, enchant: number, use: Use, girdi?: SilahGirdisi): AttackOption {
  const esya = girdi?.esya ? items.find((i) => i.name === girdi.esya) : undefined;
  const weapon = weapons.find((w) => w.name === weaponName);
  if (!weapon) throw new Error(`Silah bulunamadı: "${weaponName}"`);
  const cls = getClass(sheet.classId);
  const race = getRace(sheet.raceId);
  const d = deriveStats(sheet);
  // Martial Arts (Görev P-Monk): zırhsız ve kalkansızken Monk silahında DEX ya da STR ve Martial Arts zarı (büyükse).
  const ma = use !== 'thrown' ? martialArtsFor(sheet, weapon) : null;
  // Finesse: STR veya DEX'in yükseği. Menzilli: DEX. Diğerleri: STR.
  // Görev WARLOCK: pact silahı (Pact of the Blade; seçilen yakın dövüş silahı): yetkin, saldırı ve hasarda CHA.
  const pact = !weapon.ranged && use !== 'offhand' && sheet.pactWeapon === (esya?.name ?? weapon.name)
    // Görev MC4: çoklu sınıfta Invocation veren sınıfın kendi seviyesiyle.
    && (isMultiSheet(sheet) ? mcImpl().invocations(sheet) : invocationKit(sheet.classId, sheet.level, sheet.invocations)).pactWeapon;
  const mod0 = pact ? d.modifiers.cha : weapon.finesse || ma
    ? Math.max(d.modifiers.str, d.modifiers.dex)
    : weapon.ranged
      ? d.modifiers.dex
      : d.modifiers.str;
  // KUCUK-MOTOR 3 (Kargış Bağı): yakın dövüş silahıyla (fırlatma ve yan el dahil) CHA, yüksekse. Karakter verisi: sürümsüz.
  const cha = !pact && !weapon.ranged && d.modifiers.cha > mod0
    && classesOf(sheet).some((e) => yakinCha(e.classId, e.subclassId, e.level));
  const mod = cha ? d.modifiers.cha : mod0;
  // Görev MC4: çoklu sınıfta MC2 yetkinliği (ilk sınıf + ek sınıf kutuları); tek sınıfta aynı işlev.
  const proficient = pact || esyaYetkin(sheet, esya, weapon);
  const feats = featEffects(sheetFeats(sheet));
  const ranged = weapon.ranged || use === 'thrown';
  // Archery (Fighting Style): menzilli silahla saldırıya +2 (fırlatılan yakın dövüş silahı değil).
  const archery = weapon.ranged ? feats.rangedAttackBonus : 0;
  // Weapon Mastery: seçilen silahın SRD ustalığı (oyunda çalışıyorsa).
  const masteryId = activeMasteries(sheet).has(weapon.id) ? weaponMasteryId(weapon.id) : undefined;
  const mastery = masteryId && masteryWorks(masteryId) ? masteryId : undefined;
  // Versatile: diğer el boşsa (kalkan ve yan el silahı yok) yakın dövüşte iki elle, parantezdeki hasar zarı.
  const versatile = !ranged && use === 'main' && !!weapon.versatileDamage && otherHandFree(sheet);
  const base = versatile ? weapon.versatileDamage as string : weapon.damage;
  const dice = ma && avgDie(ma) > avgDie(base) ? ma : base;
  // Great Weapon Fighting: iki elle tutulan yakın dövüş silahı (Two-Handed ya da iki elle Versatile).
  const twoHands = !ranged && (weapon.twoHanded === true || versatile);
  const minDie = twoHands ? feats.minDamageDie : 0;
  // Yan el (Light ek saldırısı): yetenek değiştiricisi hasara eklenmez (negatifse eklenir); Two-Weapon Fighting ekler.
  const dmgMod = use === 'offhand' && !feats.offhandModifier ? Math.min(0, mod) : mod;
  // SRD 5.2.1 Damage Rolls: "Unless a rule says otherwise, you don't add your ability modifier to a fixed damage amount
  // that doesn't use a roll, such as the damage of a Blowgun." Büyülü silah bonusu ("add any modifiers") eklenir.
  const bonus = (fixedDamage(dice) ? 0 : dmgMod) + enchant;
  const name = esya ? kusanmaAdi(esya, weapon.name) : enchant > 0 ? `${weapon.name} +${enchant}` : weapon.name;
  return {
    label: use === 'thrown' ? `${name} (fırlatma)` : use === 'offhand' ? `${name} (yan el)` : name,
    // Görev B98: fırlatılan Melee silah "Melee weapon" olarak kalır (davranışı yalnız 98+ okur).
    ...(use === 'thrown' && !weapon.ranged ? { meleeWeapon: true } : {}),
    attackBonus: mod + (proficient ? d.proficiency : 0) + enchant + archery,
    damage: withBonus(dice, bonus),
    damageType: weapon.damageType,
    ranged,
    spell: false,
    ...(ranged && weapon.range
      ? { range: weapon.range }
      : { reachFt: weapon.reach ? 10 : 5 }),
    tag: `${race.name} ${cls.name} ${weapon.name} ${weapon.damageType}`.toLowerCase(),
    ...(weapon.finesse ? { finesse: true } : {}),
    weaponId: silahKimligi(weapon.id, esya?.id),
    abilityMod: mod,
    // Saldırının yeteneği (Rage hasarı, Reckless Attack): Finesse'te yüksek olanı, eşitse STR.
    ability: cha ? 'cha' : weapon.finesse || ma ? (d.modifiers.str >= d.modifiers.dex ? 'str' : 'dex') : weapon.ranged ? 'dex' : 'str',
    ...(mastery ? {
      mastery,
      weaponDamage: withBonus(dice, enchant),
      masteryDc: 8 + mod + d.proficiency,
    } : {}),
    ...(minDie > 0 ? { minDie } : {}),
    ...(weapon.light ? { light: true } : {}),
    ...(twoHands ? { twoHands: true } : {}),
    ...(use === 'offhand' ? { offhand: true } : {}),
    ...(ma ? { martialArts: true } : {}),
    ...(enchant !== 0 ? { enchant } : {}),
    ...(pact ? { pact: true, altDamageTypes: ['necrotic', 'psychic', 'radiant'] } : {}),
    // Kuyruk 19 (SRD 5.2.1 Heavy, Loading, Ammunition): motor `srdK19` anahtarıyla uygular.
    ...(weapon.heavy && (weapon.ranged ? d.scores.dex < 13 : d.scores.str < 13) ? { heavyDis: true } : {}),
    // Kuyruk MB1 (SRD Lance "Two-Handed (unless mounted)"): motor 68+ binekte değilken diğer el doluysa reddeder.
    ...(weapon.twoHandedUnlessMounted ? { unlessMounted: true, ...(!otherHandFree(sheet) ? { handBusy: true } : {}) } : {}),
    // Görev TE99 (99+, SRD 5.2.1 s. 90 Two-Handed "requires two hands when you attack with it"): kalkan takılıyken saldırı yok
    // (Lance binekte serbest: yukarıdaki kural). Fırlatılan değil; yan el zaten `offHandProblem` ile engelli.
    ...((weapon.twoHanded || girdi?.ikiEl) && !weapon.twoHandedUnlessMounted && sheet.shield && use !== 'thrown' ? { shieldBusy: true } : {}),
    ...(weapon.loading && use !== 'thrown' ? { loading: true } : {}),
    ...(weapon.ammunition && use !== 'thrown' && weapon.ammo ? { ammo: weapon.ammo } : {}),
  };
}

/** Zarsız sabit hasar mı (SRD Blowgun "1"). */
const fixedDamage = (dice: string): boolean => /^\s*-?\d+\s*$/.test(dice);

/**
 * Hasar zarına sabit ekler. Sabit hasarlı silahta (SRD Blowgun "1") toplam tek sabit olur: eskiden "1+2" yazılıyordu,
 * `parseDice` reddedip her isabette istisna fırlatıyordu (mekanik matris Ç01; çökme düzeltmesi, eski kayıtta bu saldırı
 * hiç olay üretmemişti). Yetenek değiştiricisi sabite eklenmez, çağıran ayıklar (SRD 5.2.1 Damage Rolls).
 */
function withBonus(dice: string, bonus: number): string {
  if (bonus === 0) return dice;
  if (fixedDamage(dice)) return String(Math.max(0, Number(dice) + bonus));
  return `${dice}${bonus > 0 ? '+' : ''}${bonus}`;
}

const avgDie = (dice: string): number => {
  const m = /^(\d+)d(\d+)/.exec(dice);
  return m ? Number(m[1]) * (Number(m[2]) + 1) / 2 : 0;
};

/** Martial Arts geçerli mi (zırh ve kalkan yok, özellik var): zarı; değilse null. */
function martialArtsDie(sheet: CharacterSheet): { die: string; simpleMelee: boolean; martialLight: boolean; bonusStrike: boolean } | null {
  // Görev MC4: çoklu sınıfta Martial Arts zarı Monk seviyesiyle (birleşik kit).
  const ma = (isMultiSheet(sheet) ? mcImpl().kit(sheet) : classKit(sheet.classId, sheet.level, sheet.subclassId)).martialArts;
  const unarmored = armor.find((a) => a.name === sheet.armorName)?.type === 'none' && !sheet.shield;
  return ma && unarmored ? ma : null;
}

/** Silah Monk silahıysa (basit yakın dövüş, Light martial yakın dövüş ya da alt sınıfın saydırdığı) Martial Arts zarı; değilse null. */
function martialArtsFor(sheet: CharacterSheet, weapon: Weapon): string | null {
  const ma = martialArtsDie(sheet);
  if (!ma || weapon.ranged) return null;
  const monk = (weapon.category === 'simple' && ma.simpleMelee) || (weapon.category === 'martial' && weapon.light && ma.martialLight)
    // ALT-SINIF-ESYA (216, Keskinlik Disiplini): alt sınıfın Monk silahı saydırdığı silahlar.
    || classesOf(sheet).some((e) => packTraining(e.classId, { subclassId: e.subclassId, level: e.level, ...(sheet.silahEgitimiEski ? { silahEgitimiEski: true } : {}) }).monkSilahlari.includes(weapon.id));
  return monk ? ma.die : null;
}

/**
 * Unarmed Strike (SRD 5.2.1): herkes STR + yetkinlikle vurur, hasar 1 + STR bludgeoning (Görev F; en az 0). Martial
 * Arts geçerliyken (Görev P-Monk) zarı Martial Arts zarı, DEX ya da STR.
 */
export function unarmedStrikeOption(sheet: CharacterSheet): AttackOption | null {
  const ma = martialArtsDie(sheet);
  const d = deriveStats(sheet);
  // Görev UC-ALT-SINIF (Glargin Aç El): silahsız vuruş DEX ile, 1d6 (Martial Arts zarı büyükse o).
  // GLARGIN-MIDE (229+): kit zarı elde silah/kalkan varkenki; eller boşken büyüğü savaşta (`glarginCore.acElGuncel`).
  const el = isMultiSheet(sheet) ? mcImpl().kit(sheet).acEl : classKit(sheet.classId, sheet.level, sheet.subclassId, {}, !!sheet.uc229Eski).acEl;
  if (el && !(ma && Number(ma.die.split('d')[1]) > Number(el.zar.split('d')[1]))) {
    const dex = d.modifiers.dex;
    return {
      label: 'Unarmed Strike', attackBonus: dex + d.proficiency, damage: withBonus(el.zar, dex), damageType: 'bludgeoning', ranged: false, spell: false, reachFt: 5,
      tag: `${getRace(sheet.raceId).name} ${getClass(sheet.classId).name} unarmed bludgeoning`.toLowerCase(), weaponId: 'unarmed-strike', abilityMod: dex, ability: 'dex',
      ...(ma ? { martialArts: true as const } : {}),
    };
  }
  if (!ma) {
    const str = d.modifiers.str;
    return {
      label: 'Unarmed Strike', attackBonus: str + d.proficiency, damage: String(Math.max(0, 1 + str)), damageType: 'bludgeoning',
      ranged: false, spell: false, reachFt: 5, tag: `${getRace(sheet.raceId).name} ${getClass(sheet.classId).name} unarmed bludgeoning`.toLowerCase(),
      weaponId: 'unarmed-strike', abilityMod: str, ability: 'str',
    };
  }
  const mod = Math.max(d.modifiers.str, d.modifiers.dex);
  const cls = getClass(sheet.classId);
  const race = getRace(sheet.raceId);
  return {
    label: 'Unarmed Strike', attackBonus: mod + d.proficiency, damage: mod === 0 ? ma.die : `${ma.die}${mod > 0 ? '+' : ''}${mod}`,
    damageType: 'bludgeoning', ranged: false, spell: false, reachFt: 5, tag: `${race.name} ${cls.name} unarmed bludgeoning`.toLowerCase(),
    weaponId: 'unarmed-strike', abilityMod: mod, ability: d.modifiers.str >= d.modifiers.dex ? 'str' : 'dex', martialArts: true,
  };
}

/**
 * Görev METIN-DUZELT PR G (212+): silah sayılan kalkan (`Item.kalkanSilah`; Delici Şövalye Kalkanı): tek elli savaş silahı, STR ya da DEX
 * (yüksek olan), hasara sabit ek. Kalkan tutuluyor ve eşya etkinken. Taban silahı olmadığından ustalık ve eşya bağı yok.
 */
export function kalkanSilahlari(sheet: CharacterSheet, etkin: readonly string[]): AttackOption[] {
  if (!sheet.shield) return [];
  return items.filter((i) => i.kalkanSilah && etkin.includes(i.name)).map((i) => {
    const k = i.kalkanSilah as NonNullable<typeof i.kalkanSilah>;
    const d = deriveStats(sheet);
    const mod = Math.max(d.modifiers.str, d.modifiers.dex);
    const proficient = sheetWeaponProficient(sheet, { id: 'shield', name: i.name, category: 'martial', ranged: false } as Weapon);
    return { label: i.name, attackBonus: mod + (proficient ? d.proficiency : 0), damage: withBonus(k.zar, mod + k.ek), damageType: k.tur, ranged: false, spell: false, reachFt: 5,
      tag: `${getRace(sheet.raceId).name} ${getClass(sheet.classId).name} shield ${k.tur}`.toLowerCase(), weaponId: silahKimligi('shield', i.id), abilityMod: mod,
      ability: d.modifiers.str >= d.modifiers.dex ? 'str' as const : 'dex' as const };
  });
}

/** Martial Arts'ın bonus eylemle Unarmed Strike'ı var mı. */
export const hasBonusUnarmed = (sheet: CharacterSheet): boolean => martialArtsDie(sheet)?.bonusStrike === true;

export function weaponAttackOption(sheet: CharacterSheet, weaponName: string, enchant = 0): AttackOption {
  return optionFor(sheet, weaponName, enchant, 'main');
}

/**
 * Silahın bütün saldırı seçenekleri: kendisi ve fırlatılabiliyorsa fırlatma (aynı yetenek
 * modifier'ı, menzilli saldırı, silahın menzili; SRD 5.2.1 Thrown; tek elle, Versatile zarı değil).
 */
export function weaponAttackOptions(sheet: CharacterSheet, weaponName: string, enchant = 0, girdi?: SilahGirdisi): AttackOption[] {
  const base = optionFor(sheet, weaponName, enchant, 'main', girdi);
  const weapon = weapons.find((w) => w.name === weaponName);
  if (!weapon?.thrown || !weapon.range) return [base];
  return [base, optionFor(sheet, weaponName, enchant, 'thrown', girdi)];
}

/** Karakter kartındaki saldırı satırları: eşya bonusu ve özellikleri işlenmiş seçenekler (savaş başındaki seçim: `k104Alt`, `te99Alt`). */
export const kartSecenekleri = (list: readonly AttackOption[]): AttackOption[] => list.map((o) => o.k104Alt ?? o.te99Alt ?? o);

/** Yan el saldırısı (Light ek saldırısı; Görev P1): geçerli yan el seçimi yoksa null. */
export function offHandAttackOption(sheet: CharacterSheet): AttackOption | null {
  if (!sheet.offHand || offHandProblem(sheet) !== null) return null;
  const w = (kusanili(sheet).weapons ?? []).find((x) => (x.esya ?? x.name) === sheet.offHand);
  return optionFor(sheet, w?.name ?? sheet.offHand, w?.enchant ?? 0, 'offhand', w);
}
