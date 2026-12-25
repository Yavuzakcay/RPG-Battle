/**
 * Görev METIN-DUZELT PR C (kullanıcı kararı 2026-12-25; sürümsüz): kartında uyum koşulu yazan 27 katalog ve 21 SRD eşyası
 * (`data/takma-kosulu.json`; sınıf, büyücülük ya da tür). Koşul yalnız eşya YENİ takılırken denetlenir: oluşturucunun Donanım
 * adımı (kayıtta zaten olan eşya hariç) ve Akın ödülü. Takılı eşya, hazır karakterler, kâğıt düşmanlar, bosslar ve savaş aynı:
 * `characterIssues` ve `activeItemNames` bu koşulu bilmez. Sınıf silahı ailelerinin kilidi ayrı (`Item.uyumSinif`, `classLockMet`).
 * Çoklu sınıfta sınıflardan biri yeter. Tembel parça (oluşturucu, Akın): ana parçadan içe aktarılmaz.
 */
import data from '../../data/takma-kosulu.json';
import { getClass, getRace, items, type Item } from '../data';
import { magicInitiateSpells } from './backgrounds';
import { CELESTIAL } from './celestialData';
import { classKit } from './classFeatures';
import { lineageSpells } from './lineage';
import { classesOf } from './mcHook';
import { activeItemNames, type CharacterSheet } from './stats';

/** `sinif`: sınıflardan biri; `buyu`: Spellcasting / Pact Magic özelliği ya da (SRD Spellcaster) herhangi bir büyü; `tur`: tür ya da o eşyaya uyumlu. */
interface Kosul { sinif?: string[]; buyu?: 'ozellik' | 'yapan'; tur?: string; yaDa?: string }
export const TAKMA_KOSULLARI = data.esyalar as Record<string, Kosul>;

/** Koşul karşılanmıyorsa nedeni (metin arayüzde: `wiz.takma`). */
export type TakmaEngeli =
  | { neden: 'sinif'; siniflar: string[] }
  | { neden: 'ozellik' }
  | { neden: 'yapan' }
  | { neden: 'tur'; tur: string; esya: string };

const buyuOzelligi = (s: CharacterSheet): boolean => classesOf(s).some((e) => getClass(e.classId).casting !== null);

/**
 * SRD 5.2.1 s. 204: "a creature … qualifies if it can cast at least one spell using its traits or features, not by using a
 * magic item": sınıfın Spellcasting'i, soy büyüsü, Magic Initiate, Celestial'ın Light'ı ya da alt sınıfın verdiği büyü.
 */
function buyuYapan(s: CharacterSheet): boolean {
  return buyuOzelligi(s) || lineageSpells(s).length > 0 || magicInitiateSpells(s).length > 0 || (s.raceId === 'celestial' && !!CELESTIAL.lightSpell)
    || classesOf(s).some((e) => classKit(e.classId, e.level, e.subclassId, s.featureChoices).alwaysPrepared.length > 0);
}

/** Bu karakterin eşyayı takmasını engelleyen koşul; koşulsuz ya da koşulu karşılanan eşyada null. */
export function takmaEngeli(s: CharacterSheet, it: Pick<Item, 'id'>): TakmaEngeli | null {
  const k = TAKMA_KOSULLARI[it.id];
  if (!k) return null;
  if (k.sinif) return classesOf(s).some((e) => k.sinif?.includes(e.classId)) ? null : { neden: 'sinif', siniflar: k.sinif.map((id) => getClass(id).name) };
  if (k.buyu === 'ozellik') return buyuOzelligi(s) ? null : { neden: 'ozellik' };
  if (k.buyu === 'yapan') return buyuYapan(s) ? null : { neden: 'yapan' };
  const esya = items.find((x) => x.id === k.yaDa)?.name ?? '';
  return s.raceId === k.tur || activeItemNames(s).includes(esya) ? null : { neden: 'tur', tur: getRace(k.tur ?? '').name, esya };
}

/** Kayıttaki eşyalardan (`eski`) sonra eklenmiş, koşulu karşılanmayan eşyalar (ör. eşya eklendikten sonra sınıf değişti). */
export function takmaSorunlari(s: CharacterSheet, eski: readonly string[]): Array<{ ad: string; engel: TakmaEngeli }> {
  return s.itemNames.flatMap((ad) => {
    if (eski.includes(ad)) return [];
    const it = items.find((x) => x.name === ad);
    const engel = it && takmaEngeli(s, it);
    return engel ? [{ ad, engel }] : [];
  });
}
