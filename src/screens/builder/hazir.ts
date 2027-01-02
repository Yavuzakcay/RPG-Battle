/**
 * Görev HAZIR-24: hazır karakterler (`data/hazir-karakterler.json` ← `npx vite-node scripts/hazir-karakter-uret.ts`; yalnız tembel ekranda).
 * Karakter başına 20. seviyeye kadar TEK plan: her seçim geldiği seviyeyle yazılır (`[seçim, seviye]`, bırakılan büyüde
 * `[seçim, seviye, bırakıldığı seviye]`); N. seviye hâli plandan süzülür. Kaydedilen karakter bildiğimiz karakterdir, plana bağlı kalmaz.
 */
import veri from '../../../data/hazir-karakterler.json';
import { getClass, items, races, weapons } from '../../data';
import type { Ability } from '../../rules/abilities';
import { subclassLevel } from '../../rules/classFeatures';
import type { Advancement } from '../../rules/advancement';
import type { MagicInitiatePick } from '../../rules/backgrounds';
import { newCharacter, type SavedCharacter } from '../../rules/builder';
import { aileEsyasiMi, aileKalkaniMi, aileTabani, esyaSayisi, onerilenTakim, takimAdlari, yerineGectigi } from '../../rules/altSinifEsya';
import { itemTier } from '../../rules/itemCategory';
import { girdiAdi, kusan, kusanmaEsyasi, silahGirdileri, tabanAdaylari } from '../../rules/kusanma';
import { invocationKit } from '../../rules/invocations';
import type { Skill } from '../../rules/skills';
import type { CharacterSheet } from '../../rules/stats';
import { findSubclass, subclassPlainName } from '../../rules/subclasses';
import { lineageName } from '../../rules/lineage';
import type { Lang } from '../../i18n';
import { suggestedName } from '../builderDefaults';

/** Seçim, geldiği seviye ve (yalnız değişen büyüde) bırakıldığı seviye. */
export type Zamanli<T = string> = [T, number, number?];
type IkiDil = { tr: string; en: string };
export type Nadirlik = 'siradan' | 'olagandisi' | 'nadir' | 'cokNadir';
/** Büyülü eşya; `taban`: türü seçilen eşyanın tabanı (`zirh`: karakterin o seviyedeki zırhı). */
export interface HazirEsya { ad: string; taban?: string; /** ALT-SINIF-ESYA: aile silahının yerini aldığı düz silah (boş: hiçbiri). */ yerine?: string; /** Bu seviyede plandan çıkar (yerine daha iyisi gelir), hakkı sıradaki eşyaya kalır. */ birak?: number }
export interface HazirPlan {
  id: string; baslik: IkiDil; tanitim: IkiDil;
  tur: string; /** Yoksa soysuz: düz Human'da kültür bilerek boş. */ soy?: string; sinif: string; altSinif: string; cinsiyet: 'erkek' | 'kadin'; gecmis: string;
  soyYetenek?: 'int' | 'wis' | 'cha'; turFeat?: string;
  puan: Record<Ability, number>; bonus: Partial<Record<Ability, number>>;
  sinifBeceri: Array<Zamanli<Skill>>; turBeceri: Skill[]; featBeceri: Array<Zamanli<Skill>>; uzmanlik: Array<Zamanli<Skill>>;
  zirh: Zamanli[]; kalkan: boolean; /** Kalkan ana silahtan önce büyür. */ kalkanOnce?: true; silah: string[]; /** Alt sınıf gelince birincinin yerine ikinci (Kılıç Ustası: Longsword yetkinliği alt sınıftan). */ altSilah?: [string, string]; yanEl?: string; ustalik: Zamanli[];
  ilerleme: Advancement[]; secim: Array<[string, string, number]>;
  metamagic: Zamanli[]; invocation: Zamanli[]; bicim: Zamanli[];
  buyu: Zamanli[]; kitap?: Zamanli[]; magicInitiate?: Record<string, MagicInitiatePick>;
  esya: Record<Nadirlik, HazirEsya[]>;
}
export const HAZIRLAR = veri.karakterler as unknown as HazirPlan[];
/** Seviye seçicinin ilk değeri. */
export const HAZIR_SEVIYE: number = veri.seviye;
export const NADIRLIKLER: Nadirlik[] = ['siradan', 'olagandisi', 'nadir', 'cokNadir'];
export { esyaSayisi };

/** Bu seviyede süren seçimler. */
export const suren = <T>(list: ReadonlyArray<Zamanli<T>>, level: number): T[] => list.filter(([, a, b]) => a <= level && (b === undefined || level < b)).map(([x]) => x);
/** O seviyede giyilen (en son gelen) düz zırh. */
export const zirhAt = (p: HazirPlan, level: number): string => suren(p.zirh, level).pop() ?? 'Zırhsız';
/** Bu seviyenin düz silahları. */
export const silahlarAt = (p: HazirPlan, level: number): string[] => (p.altSilah && level >= altSinifSeviyesi(p) ? p.silah.map((n) => (n === p.altSilah![0] ? p.altSilah![1] : n)) : p.silah);
/** Bu seviyenin büyülü eşyaları (taban çözülmüş). */
export function esyalarAt(p: HazirPlan, level: number): HazirEsya[] {
  const n = esyaSayisi(level);
  // TAS-VE-DORT-YER: ana silah, kalkan ve yan silah eşlemeden; kendi nadirliklerinin ilk eşyalarıdır, sayı aynı kalır (1. evre sayılmaz).
  const duz = duzKarakter(p, level).sheet, takim = onerilenTakim(duz, p.kalkanOnce), kol = takim.kalkan?.kolKalkani ? takim.kalkan : undefined, silah = silahlarAt(p, level);
  // Alt sınıf açılmadan da kalkanlı plan kalkanla başlar (Katlanır Kalkan yerine aynı evrenin kalkanı).
  if (kol && duz.shield) takim.kalkan = items.find((i) => i.yer === 'kalkan' && !i.kolKalkani && i.evre === kol.evre) ?? kol;
  const aile = takimAdlari(takim).map((ad) => { const it = kusanmaEsyasi(ad)!; return { it, e: { ad, ...(aileTabani(it) || it.eldiven ? { yerine: yerineGectigi(it, silah) ?? '' } : {}) } as HazirEsya }; });
  const kendi = (t: Nadirlik): HazirEsya[] => aile.filter((x) => x.it.evre !== 1 && itemTier(x.it) === t).map((x) => x.e);
  const plan = (k: Nadirlik): HazirEsya[] => p.esya[k].filter((e) => !e.birak || level < e.birak);
  const l = [...aile.filter((x) => x.it.evre === 1).map((x) => x.e), ...NADIRLIKLER.flatMap((t) => [...kendi(t), ...plan(t)].slice(0, n[t]))];
  return l.map((e) => (e.taban === 'zirh' ? { ...e, taban: zirhAt(p, level) } : e));
}

/** Eşya kuşanılır ya da takılır: büyülü silah aynı türden düz silahın yerine geçer (yan elde de); zırh ve kalkan öncekinin yerine. */
export function esyayiVer(s: CharacterSheet, e: HazirEsya): CharacterSheet {
  const it = kusanmaEsyasi(e.ad);
  const taban = it ? e.taban ?? tabanAdaylari(it)[0] : undefined;
  const out = kusan(s, e.ad, e.taban ? { taban: e.taban } : {});
  const cikan = e.yerine ?? taban;
  if (!it || !(s.weapons ?? []).some((w) => w.name === cikan)) return out;
  return { ...out, weapons: (out.weapons ?? []).filter((w) => w.name !== cikan), ...(s.offHand === cikan ? { offHand: e.ad } : {}) };
}

export interface HazirSecenek { seviye?: number; /** Büyülü eşyalarla (varsayılan). */ esyali?: boolean; id?: string; takenNames?: readonly string[] }
/** Planın bu seviyedeki eşyasız hâli. */
function duzKarakter(p: HazirPlan, level: number, id = p.id): SavedCharacter {
  const c = newCharacter(id);
  const alt = level >= (subclassLevel(p.sinif) ?? 3);
  let s: CharacterSheet = {
    ...c.sheet, raceId: p.tur, classId: p.sinif, gender: p.cinsiyet, level, baseScores: { ...p.puan }, backgroundId: p.gecmis, backgroundBonuses: { ...p.bonus },
    armorName: zirhAt(p, level), shield: p.kalkan, weapons: silahlarAt(p, level).map((name) => ({ name })),
    advancements: p.ilerleme.filter((a) => a.level <= level), spellNames: suren(p.buyu, level), expertise: suren(p.uzmanlik, level),
  };
  if (alt) s.subclassId = p.altSinif;
  if (p.yanEl) s.offHand = p.yanEl;
  if (p.turFeat) s.speciesFeat = p.turFeat;
  if (p.soyYetenek) s.lineageAbility = p.soyYetenek;
  if (p.magicInitiate) s.magicInitiate = p.magicInitiate;
  if (p.kitap) s.spellbook = suren(p.kitap, level);
  const secim = p.secim.filter(([, , a]) => a <= level);
  if (secim.length) s.featureChoices = Object.fromEntries(secim.map(([k, v]) => [k, v]));
  for (const [alan, list] of [['weaponMasteries', p.ustalik], ['metamagic', p.metamagic], ['invocations', p.invocation], ['wildShapeForms', p.bicim]] as const) {
    const x = suren(list, level);
    if (x.length) s[alan] = x;
  }
  if (p.soy) s.lineageId = p.soy;
  return { ...c, sheet: s };
}

/** Planın bu seviyedeki hâli: kaydetmeye hazır karakter (`hazirIz` yalnız oluşturucuda; kayda yazılmaz). */
export function hazirKarakter(p: HazirPlan, o: HazirSecenek = {}): SavedCharacter {
  const level = o.seviye ?? HAZIR_SEVIYE, c = duzKarakter(p, level, o.id);
  const s = o.esyali === false ? { ...c.sheet } : esyalarAt(p, level).reduce(esyayiVer, c.sheet.shield && !esyalarAt(p, level).some((e) => aileKalkaniMi(e.ad)) ? { ...c.sheet, shield: false } : c.sheet);
  // Pact of the Blade: pact silahı alt sınıfın ana silahı, yoksa planın ilk yakın dövüş silahı.
  if (invocationKit(s.classId, level, s.invocations).pactWeapon) {
    const yakin = silahGirdileri(s).filter((w) => !weapons.find((x) => x.name === w.name)?.ranged).map(girdiAdi), ana = yakin.find(aileEsyasiMi) ?? yakin[0];
    if (ana) s.pactWeapon = ana;
  }
  s.name = suggestedName(c.id, s, o.takenNames);
  const feat = suren(p.featBeceri, level);
  return { ...c, hazirIz: { id: p.id, esyali: o.esyali !== false }, classSkills: suren(p.sinifBeceri, level), otherSkills: [...p.turBeceri], ...(feat.length ? { featSkills: feat } : {}), sheet: s };
}

/** Kartın tür ve sınıf satırları; alt sınıf açılmamış seviyede de adı gösterilir (kart "3. seviyede gelir" der). */
export function kartSatirlari(p: HazirPlan, lang: Lang): { tur: string; sinif: string } {
  const r = races.find((x) => x.id === p.tur);
  const l = r?.lineages?.find((x) => x.id === p.soy);
  const sub = findSubclass(p.sinif, p.altSinif);
  return { tur: [r?.name ?? p.tur, l ? lineageName(l, lang) : ''].filter(Boolean).join(' · '), sinif: [getClass(p.sinif).name, sub ? subclassPlainName(sub.name, lang, p.sinif) : ''].filter(Boolean).join(' · ') };
}
export const altSinifSeviyesi = (p: HazirPlan): number => subclassLevel(p.sinif) ?? 3;
