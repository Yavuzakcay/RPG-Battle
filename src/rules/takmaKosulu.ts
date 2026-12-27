/**
 * Görev METIN-DUZELT PR C (kullanıcı kararı 2026-12-25; sürümsüz): kartında uyum koşulu yazan 27 katalog ve 21 SRD eşyası
 * (`data/takma-kosulu.json`; sınıf, büyücülük ya da tür). Koşul yalnız eşya YENİ takılırken denetlenir: oluşturucunun Donanım
 * adımı (kayıtta zaten olan eşya hariç) ve Akın ödülü. Takılı eşya, hazır karakterler, kâğıt düşmanlar, bosslar ve savaş aynı:
 * `characterIssues` ve `activeItemNames` bu koşulu bilmez. HEX-TAKIM D: sınıf silahı ailelerinin kilidi de (`Item.uyumSinif`,
 * `classLockMet`) aynı kapıdan geçer (`takmaEngeli`): oluşturucu, Akın ödülü, çantadan kuşanma ve oda kopyası (aynı oluşturucu).
 * Çoklu sınıfta sınıflardan biri yeter. Tembel parça (oluşturucu, Akın): ana parçadan içe aktarılmaz.
 */
import data from '../../data/takma-kosulu.json';
import { getClass, getRace, items, type Item } from '../data';
import { magicInitiateSpells } from './backgrounds';
import { CELESTIAL } from './celestialData';
import { classKit } from './classFeatures';
import { lineageSpells } from './lineage';
import { classesOf } from './mcHook';
import { findSubclass } from './subclasses';
import { activeItemNames, classLockMet, type CharacterSheet } from './stats';

/** `sinif`: sınıflardan biri; `buyu`: Spellcasting / Pact Magic özelliği ya da (SRD Spellcaster) herhangi bir büyü; `tur`: tür ya da o eşyaya uyumlu. */
interface Kosul { sinif?: string[]; buyu?: 'ozellik' | 'yapan'; tur?: string; yaDa?: string }
export const TAKMA_KOSULLARI = data.esyalar as Record<string, Kosul>;

/** Koşul karşılanmıyorsa nedeni (metin arayüzde: `wiz.takma`). */
export type TakmaEngeli =
  | { neden: 'sinif'; siniflar: string[]; /** Sınıfın yalnız bu alt sınıfları (aynı sıra). */ altSiniflar?: Array<Array<{ tr: string; en: string }> | null> }
  | { neden: 'pakt' }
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

type KilitliEsya = Pick<Item, 'id' | 'uyumSinif' | 'uyumAltSinif' | 'uyumKosul' | 'yeniAltSinif' | 'aile'>;
const sinifAdlari = (ids: readonly string[]): string[] => ids.map((id) => getClass(id).name);
const altKilit = (it: KilitliEsya) => (it.uyumAltSinif || it.yeniAltSinif ? { ...it.uyumAltSinif, ...it.yeniAltSinif } : undefined);
const aileKilidi = (it: KilitliEsya): Extract<TakmaEngeli, { neden: 'sinif' }> => ({ neden: 'sinif', siniflar: sinifAdlari(it.uyumSinif ?? []),
  ...(altKilit(it) ? { altSiniflar: (it.uyumSinif ?? []).map((id) => altKilit(it)?.[id]?.map((a) => findSubclass(id, a)?.name ?? { tr: a, en: a }) ?? null) } : {}) });

/** Sınıf silahı ailesinin kilidi (pakt kılıcında ayrıca Pact of the Blade); kilitsiz ya da kilidi açık eşyada null. */
export function sinifKilidi(s: CharacterSheet, it: KilitliEsya): TakmaEngeli | null {
  if (classLockMet(it, s)) return null;
  return classLockMet({ ...it, uyumKosul: undefined }, s) ? { neden: 'pakt' } : aileKilidi(it);
}

/** TAS-VE-DORT-YER: eşyanın kilidini açan ilk büyücü sınıfın büyü yeteneği (`silahOzelligi.yetenek: 'sinif'`); kilitsiz ya da büyüsüzde INT. */
export function sinifYetenegi(s: CharacterSheet, it: Pick<Item, 'uyumSinif' | 'uyumAltSinif'> | undefined): 'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha' {
  const acan = classesOf(s).find((e) => getClass(e.classId).casting && classLockMet({ uyumSinif: it?.uyumSinif, uyumAltSinif: it?.uyumAltSinif }, { classId: e.classId, level: e.level, subclassId: e.subclassId }));
  return acan ? getClass(acan.classId).casting?.ability ?? 'int' : 'int';
}

/** Eşya kimin için (kart satırı): kilidi ya da koşulu; koşulsuz eşyada null. */
export function takmaKapsami(it: KilitliEsya): TakmaEngeli | null {
  if (it.uyumKosul === 'pact-of-the-blade') return { neden: 'pakt' };
  if (it.uyumSinif?.length) return aileKilidi(it);
  const k: Kosul | undefined = TAKMA_KOSULLARI[it.id];
  if (!k) return null;
  return k.sinif ? { neden: 'sinif', siniflar: sinifAdlari(k.sinif) } : k.buyu ? { neden: k.buyu } : turKosulu(k);
}
const turKosulu = (k: Kosul): TakmaEngeli => ({ neden: 'tur', tur: getRace(k.tur ?? '').name, esya: items.find((x) => x.id === k.yaDa)?.name ?? '' });

/** Bu karakterin eşyayı takmasını engelleyen sınıf kilidi ya da koşul; engelsiz eşyada null. Tek kapı. */
export function takmaEngeli(s: CharacterSheet, it: KilitliEsya): TakmaEngeli | null {
  const kilit = sinifKilidi(s, it);
  if (kilit) return kilit;
  // TAS-VE-DORT-YER: yalnız yeni eşyada bakılan alt sınıf kilidi; ailesi karakterde olan (eski kayıt) kuşanmaya ve büyütmeye devam eder.
  if (it.yeniAltSinif && !classLockMet({ ...it, uyumAltSinif: altKilit(it) }, s) && ![...s.itemNames, ...(s.canta ?? [])].some((n) => items.find((x) => x.name === n)?.aile === it.aile)) return aileKilidi(it);
  const k = TAKMA_KOSULLARI[it.id];
  if (!k) return null;
  if (k.sinif) return classesOf(s).some((e) => k.sinif?.includes(e.classId)) ? null : { neden: 'sinif', siniflar: sinifAdlari(k.sinif) };
  if (k.buyu === 'ozellik') return buyuOzelligi(s) ? null : { neden: 'ozellik' };
  if (k.buyu === 'yapan') return buyuYapan(s) ? null : { neden: 'yapan' };
  const e = turKosulu(k) as Extract<TakmaEngeli, { neden: 'tur' }>;
  return s.raceId === k.tur || activeItemNames(s).includes(e.esya) ? null : e;
}

/** Kayıttaki eşyalardan (`eski`) sonra eklenmiş, koşulu karşılanmayan eşyalar (ör. eşya eklendikten sonra sınıf değişti). */
export function takmaSorunlari(s: CharacterSheet, eski: readonly string[]): Array<{ ad: string; engel: TakmaEngeli }> {
  return s.itemNames.flatMap((ad) => {
    if (eski.includes(ad)) return [];
    const it = items.find((x) => x.name === ad);
    // Sınıf kilidi `characterIssues`'ta yazar (oluşturucu kilitli silahı ayrıca çantaya koyar: `kilitliyiCantaya`).
    const engel = it && !it.uyumSinif && takmaEngeli(s, it);
    return engel ? [{ ad, engel }] : [];
  });
}
