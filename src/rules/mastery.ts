/**
 * Silah ustalığı (Weapon Mastery, SRD 5.2.1): hangi silahın hangi ustalığı taşıdığı SRD silah tablosundan
 * (`data/srd/weapons.json`), kaç silah seçilebileceği ve kısıtı sınıf tablosundan (`classKit().weaponMastery`),
 * ustalığın oyunda çalışıp çalışmadığı `data/class-features.json` "masteries"ten. Kodda sınıf adıyla koşul yok.
 * Saf fonksiyonlar; veri `loadClassData()` ile yüklenmiş olmalı.
 */
import { classData, getClass, obtainable, weapons, type MasteryId, type MasteryMechanic, type Item, type SrdMastery, type Weapon } from '../data';
import { classKit, optionTraining, packTraining, paketSilahi } from './classFeatures';
import type { CharacterSheet } from './stats';
import { I } from './issueText';
import { classesOf, isMultiSheet, mcImpl } from './mcHook';

/** Sınıf bu silahta yetkin mi (Simple hep; Martial sınıfa ya da Finesse/Light özelliğine göre). */
export function weaponProficient(classId: string, weapon: Weapon, choices?: Record<string, string>, who?: { subclassId?: string; level?: number; silahEgitimiEski?: true; uc229Eski?: true }): boolean {
  const cls = getClass(classId);
  return weapon.category === 'simple' || cls.weaponProficiency === 'martial'
    || cls.martialWeaponProperties.some((p) => weapon[p]) || optionTraining(classId, choices).martialWeapons
    || (!!who && paketSilahi(packTraining(classId, who), weapon));
}

/**
 * Görev MC2: karakter bu silahta yetkin mi. Tek sınıfta `weaponProficient` aynen. Çoklu sınıfta (SRD 5.2.1 s. 25): ilk
 * sınıfın bütün silah yetkinliği; sonraki sınıflardan yalnız "As a Multiclass Character" kutusundaki Martial silahlar
 * (`data/cok-sinif.json` `ek.silah`) ve o sınıfın kazanılmış özelliklerinden gelenler (seçenekli özellik, paket ilkeli).
 */
export function sheetWeaponProficient(sheet: Pick<CharacterSheet, 'classId' | 'level' | 'subclassId' | 'classes' | 'featureChoices' | 'silahEgitimiEski' | 'uc229Eski'>, weapon: Weapon): boolean {
  return isMultiSheet(sheet) ? mcImpl().weaponProficient(sheet, weapon) : weaponProficient(sheet.classId, weapon, sheet.featureChoices, sheet);
}

/**
 * TAS-VE-DORT-YER (217): eşyanın kendisiyle yetkin mi: silahta yetkin olan ya da eşyanın yetkin saydığı sınıf (`Item.yetkinSinif`, veriden).
 * Sıradan aynı silahta değişmez; 216 ve altında kurulan savaşçıda yalnız silah yetkinliği.
 */
export function esyaYetkin(sheet: Parameters<typeof sheetWeaponProficient>[0] & Pick<CharacterSheet, 'dortYerEski'>, it: Pick<Item, 'yetkinSinif'> | null | undefined, weapon: Weapon): boolean {
  return (!sheet.dortYerEski && !!it?.yetkinSinif && classesOf(sheet).some((e) => it.yetkinSinif!.includes(e.classId))) || sheetWeaponProficient(sheet, weapon);
}

/** Silahın SRD ustalığı (silah kimliği `data/weapons.json` = `data/srd/weapons.json`). */
export function weaponMasteryId(weaponId: string): MasteryId | undefined {
  const m = classData.srdWeapons.find((w) => w.id === weaponId)?.mastery;
  return m ? (m.toLowerCase() as MasteryId) : undefined;
}

/** Ustalığın SRD metni ve oyundaki mekaniği. */
export const masteryText = (id: MasteryId): SrdMastery | undefined => classData.masteries.find((m) => m.id === id);
export const masteryMechanic = (id: MasteryId): MasteryMechanic | undefined => classData.mechanics.masteries[id];
/** Ustalık oyunda çalışıyor mu (missing değil). */
export const masteryWorks = (id: MasteryId): boolean => {
  const m = masteryMechanic(id);
  return !!m && m.status !== 'missing';
};

/**
 * Karakterin ustalık hakkı (sınıf ve seviyeden); yoksa null. Görev MC4 (K5, SRD'de açık değil): çoklu sınıfta tek havuz, hak
 * sınıfların en yükseği; menzilli silah, yakın dövüş kısıtı olmayan bir hak veren sınıf varsa seçilebilir.
 */
export const masteryRight = (sheet: CharacterSheet) => (isMultiSheet(sheet) ? mcImpl().kit(sheet).weaponMastery : classKit(sheet.classId, sheet.level, sheet.subclassId).weaponMastery);

/** Ustalık için seçilebilecek silahlar: yetkin olunan (ve sınıf kısıtı varsa yakın dövüş) silahlar. */
export function masteryOptions(sheet: CharacterSheet): Weapon[] {
  const right = masteryRight(sheet);
  if (!right) return [];
  // Görev KANCA-122 C: edinilemez silah (ateşli) listede yok; eski kayıtta seçili olan kalır.
  return weapons.filter((w) => (obtainable(w) || !!sheet.weaponMasteries?.includes(w.id)) && sheetWeaponProficient(sheet, w) && (!right.melee || !w.ranged) && !!weaponMasteryId(w.id));
}

/** Seçim sorunları: hak yok, fazla seçim, uygun olmayan silah. Boşsa geçerli. */
export function masteryProblems(sheet: CharacterSheet): string[] {
  const chosen = sheet.weaponMasteries ?? [];
  if (chosen.length === 0) return [];
  const right = masteryRight(sheet);
  if (!right) return [I().masteryNone];
  const out: string[] = [];
  if (chosen.length > right.count) out.push(I().masteryMax(right.count));
  if (new Set(chosen).size !== chosen.length) out.push(I().masteryDup);
  const ok = new Set(masteryOptions(sheet).map((w) => w.id));
  for (const id of chosen) if (!ok.has(id)) out.push(I().masteryNotEligible(id));
  return out;
}

/** Savaşta geçerli ustalıklar: geçerli seçimler (sınırı aşan fazlası sayılmaz). */
export function activeMasteries(sheet: CharacterSheet): Set<string> {
  const right = masteryRight(sheet);
  if (!right) return new Set();
  const ok = new Set(masteryOptions(sheet).map((w) => w.id));
  return new Set((sheet.weaponMasteries ?? []).filter((id) => ok.has(id)).slice(0, right.count));
}

/** Uzun dinlenmede kaç seçim değiştirilebilir (Barbarian/Fighter: 1; diğerleri: hepsi). */
export function masterySwapLimit(sheet: CharacterSheet): number {
  const right = masteryRight(sheet);
  if (!right) return 0;
  return right.swap === 'all' ? right.count : right.swap;
}

/** Uzun dinlenmedeki değişiklik kurala uygun mu: eskide olmayan yeni seçim sayısı sınırı aşmamalı. */
export function masterySwapProblem(sheet: CharacterSheet, next: string[]): string | null {
  const before = new Set(sheet.weaponMasteries ?? []);
  const changed = next.filter((id) => !before.has(id)).length;
  const limit = masterySwapLimit(sheet);
  if (changed > limit) return I().masterySwap(limit);
  return masteryProblems({ ...sheet, weaponMasteries: next })[0] ?? null;
}
