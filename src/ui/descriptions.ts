/**
 * Görev K18: sihirbazdaki kısa açıklamalar (`data/aciklamalar.json`): sınıf özelliği özeti, Weapon Mastery ve silah
 * özellikleri. Yalnızca oluşturucu (Builder, tembel parça) içe aktarır; ana parçaya girmez.
 */
import { ilkelOzet } from './ilkelOzet';
import data from '../../data/aciklamalar.json';
import srdSpecies from '../../data/srd/species.json';
import { aciklamaOf } from '../data';
import { findSubclass } from '../rules/subclasses';
import type { Weapon } from '../data/types';
import type { Lang } from '../i18n/strings';

type Texts = Record<Lang, Record<string, string>>;
const FEATURES = data.features as Texts;
const MASTERY = data.mastery as Texts;
const PROPS = data.properties as Texts;

const firstSentence = (t: string) => (t.match(/^.+?[.!?](\s|$)/)?.[0] ?? t).trim();

/** Sınıf ya da alt sınıf özelliğinin tek cümlelik özeti (yoksa boş). */
export function featureSummary(f: { key: string; id: string; from: 'class' | 'subclass' }, classId: string, subclassId: string | undefined, lang: Lang): string {
  // Görev SD4 / EN-ACIKLAMA: elle yazılmış açıklama (data/aciklamalar-tr.json; EN arayüzde aciklamalar-en.json) önce.
  const sd4 = aciklamaOf(f.from === 'subclass' ? 'altsinif' : 'yetenek', f.key, lang);
  if (sd4) return sd4;
  if (f.from === 'subclass') {
    const feat = findSubclass(classId, subclassId)?.features.find((x) => x.id === f.id);
    const d = feat?.description;
    // Görev P7: ilkelli (ek paket) özellikte ilkel özeti.
    const oz = ilkelOzet(feat?.ilkeller as Array<{ tur: string }> | undefined);
    return [d ? firstSentence(d[lang] ?? d.tr ?? '') : '', oz ? `[${oz}]` : ''].filter(Boolean).join(' ');
  }
  return FEATURES[lang]?.[f.key] || FEATURES.tr[f.key] || '';
}

/**
 * Görev METIN-DUZELT: alt sınıf özelliğinin kartının tamamı; özet (`featureSummary`, ilk cümle) hepsini gösteriyorsa boş. Güç satırının
 * ⓘ'si: hak, bedel ve menzil gibi kartın devamı yalnız Dungeondex'te kalmasın.
 */
export function featureRest(f: { key: string; id: string; from: 'class' | 'subclass' }, classId: string, subclassId: string | undefined, lang: Lang): string {
  if (f.from !== 'subclass' || aciklamaOf('altsinif', f.key, lang)) return '';
  const d = findSubclass(classId, subclassId)?.features.find((x) => x.id === f.id)?.description;
  const full = (d?.[lang] ?? d?.tr ?? '').trim();
  return full && firstSentence(full) !== full ? full : '';
}

/** Görev K20: feat'in "Ne yapar?" ve "Örnek" metni (yoksa null: çeviri yok). */
export function featInfo(id: string, lang: Lang): { what: string; example: string } | null {
  const F = (data as unknown as { feats: Record<Lang, Record<string, { what: string; example: string }>> }).feats;
  return F[lang]?.[id] ?? null;
}

export const masteryDescription = (id: string, lang: Lang): string => MASTERY[lang]?.[id] ?? MASTERY.tr[id] ?? '';

/** Silahın özellik anahtarları (açıklama sırasıyla). */
export function weaponPropertyKeys(w: Weapon): string[] {
  return [w.finesse && 'finesse', w.light && 'light', w.heavy && 'heavy', w.twoHanded && 'twoHanded', w.reach && 'reach',
    w.versatileDamage && 'versatile', w.thrown && 'thrown', w.ammunition && 'ammunition', w.loading && 'loading'].filter((x): x is string => !!x);
}

export const propertyDescription = (key: string, lang: Lang): string => PROPS[lang]?.[key] ?? PROPS.tr[key] ?? '';

/** Görev SD3: sınıf ve türün tek cümlelik oyun dili tanıtımı (`data/aciklamalar.json` classes/races; yoksa boş). */
export const classBlurb = (id: string, lang: Lang): string => (data as unknown as { classes: Texts }).classes?.[lang]?.[id] ?? '';
export const raceBlurb = (id: string, lang: Lang): string => (data as unknown as { races: Texts }).races?.[lang]?.[id] ?? '';

/**
 * Görev SD4 / EN-ACIKLAMA: türün SRD özelliklerinin açıklamaları ("Breath Weapon: …", ad İngilizce) satır satır (ⓘ metni);
 * dil arayüzün dili (EN'de SRD metni). Açıklaması olmayan özellik atlanır.
 */
export function raceTraitLines(raceId: string, lang: Lang): string[] {
  const race = srdSpecies.species.find((x) => x.id === raceId);
  return (race?.traits ?? []).flatMap((tr) => { const d = aciklamaOf('tur', `${raceId}/${tr.id}`, lang); return d ? [`${tr.name}: ${d}`] : []; });
}
