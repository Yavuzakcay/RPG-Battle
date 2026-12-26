/**
 * Görev ALT-SINIF-ESYA: alt sınıfın kendi silahı ve kalkanı (silah biçimli yadigâr, taşınan sıradan silahın adı ve ikonu olur),
 * zırh görünümünün sahibi ve sınıfın silah ailesinden seviyeye göre öneri. Veri `data/alt-sinif-esya.json`. Saf; zar, hasar, AC ve
 * kayıt değişmez: ad ve ikonu `src/ui/esyaGorunumu.ts` çizer, öneriyi oluşturucu (`builderDefaults.ts`, `hazir.ts`) kullanır.
 */
import data from '../../data/alt-sinif-esya.json';
import { items, weapons, type Item, type Weapon } from '../data';
import { subclassLevel } from './classFeatures';
import { itemTier } from './itemCategory';
import { giyilenler, kusanmaEsyasi, kusanmaGorunumu } from './kusanma';
import { sheetWeaponProficient } from './mastery';
import { classesOf } from './mcHook';
import { attunementCount, classLockMet, maxAttuned, sheetArmorProficient, type CharacterSheet } from './stats';

interface YadigarSilahi { sinif: string; altSinif: string; ikon: string; taban: string[]; oner?: boolean }
const D = data as unknown as {
  yadigar: YadigarSilahi[]; aileIkonu: string[]; silahEvresi: Array<[number, number]>; govdeEvresi: Array<[number, number]>;
  aile: Record<string, { kimlik: string; yer: 'ana' | 'taban' | 'ek' }>;
  esyaTablosu: Array<{ enAz: number } & Record<EsyaNadirligi, number>>;
};
export type EsyaNadirligi = 'siradan' | 'olagandisi' | 'nadir' | 'cokNadir';

/**
 * Eşyaları çizerken bakılan sahip (yalnız görünüm): `silah` taban silah kimliği → yadigârın ikonu, `kalkan` yadigâr kalkanın ikonu,
 * `aile` silah ailesi → ikon (Wizard asası); `sinif`/`altSinif`/`seviye` gövde çizimi için. Savaşta `Avatar.esya` içinde taşınır.
 */
export interface EsyaSahibi { sinif: string; altSinif?: string; seviye: number; silah?: Record<string, string>; kalkan?: string; aile?: Record<string, string> }

const evreOf = (tablo: Array<[number, number]>, seviye: number): number => tablo.filter(([n]) => seviye >= n).pop()?.[1] ?? 0;
/** Önerilen sınıf silahının evresi (1. seviyede 0: sıradan silah; 7. evre önerilmez). */
export const silahEvresi = (seviye: number): number => evreOf(D.silahEvresi, seviye);
/** Gövde (zırh, cüppe) çiziminin evresi, 1–7. */
export const govdeEvresi = (seviye: number): number => evreOf(D.govdeEvresi, seviye);
/** SRD 5.2.1 s. 24 "Starting Equipment at Higher Levels": bu seviyede nadirlik başına eşya sayısı. */
export function esyaSayisi(seviye: number): Record<EsyaNadirligi, number> {
  const x = D.esyaTablosu.filter((r) => seviye >= r.enAz).pop();
  return { siradan: x?.siradan ?? 0, olagandisi: x?.olagandisi ?? 0, nadir: x?.nadir ?? 0, cokNadir: x?.cokNadir ?? 0 };
}

type Kimlik = Pick<CharacterSheet, 'classId' | 'level' | 'subclassId' | 'classes'>;
/** Karakterin açılmış alt sınıfları (çoklu sınıfta sınıf başına); alt sınıfın geldiği seviyeden önce boş. */
export function acikAltSiniflar(s: Kimlik): Array<{ classId: string; subclassId: string }> {
  return classesOf(s).flatMap((e) => (e.subclassId && e.level >= (subclassLevel(e.classId) ?? 3) ? [{ classId: e.classId, subclassId: e.subclassId }] : []));
}
/** Karakterin silah ve kalkan biçimli yadigârları (data sırasıyla). */
const yadigarlar = (s: Kimlik): YadigarSilahi[] => acikAltSiniflar(s).flatMap((e) => D.yadigar.filter((y) => y.sinif === e.classId && y.altSinif === e.subclassId));

/** Silah ya da kalkan biçimli yadigârın hangi sıradan eşyada göründüğü (adları); öbür yadigârlarda `null`. */
export function yadigarBicimi(ikon: string): string[] | null {
  const y = D.yadigar.find((x) => x.ikon === ikon);
  return y ? y.taban.map((id) => (id === 'shield' ? 'Shield' : weapons.find((w) => w.id === id)?.name ?? id)) : null;
}

/** Sayfanın sahibi. `taban` birden çoksa (tek elli kılıç) yalnız taşınan ilk silah yadigârın adını alır. */
export function esyaSahibi(s: CharacterSheet): EsyaSahibi {
  const ust = classesOf(s).reduce((a, e) => (e.level > a.level ? e : a));
  const alt = acikAltSiniflar(s).find((e) => e.classId === ust.classId)?.subclassId;
  const silah: Record<string, string> = {}, aile: Record<string, string> = {};
  let kalkan: string | undefined;
  for (const y of yadigarlar(s)) {
    if (y.taban[0] === 'shield') { kalkan ??= y.ikon; continue; }
    const id = y.taban.length === 1 ? y.taban[0] : (kusanmaGorunumu(s).weapons ?? []).map((w) => weapons.find((x) => x.name === w.name)?.id).find((x) => x && y.taban.includes(x));
    if (id) silah[id] ??= y.ikon;
    for (const a of D.aileIkonu) if (y.taban.length === 1 && D.aile[y.sinif]?.kimlik === a) aile[a] ??= y.ikon;
  }
  return { sinif: ust.classId, ...(alt ? { altSinif: alt } : {}), seviye: s.level, ...(Object.keys(silah).length ? { silah } : {}), ...(kalkan ? { kalkan } : {}), ...(Object.keys(aile).length ? { aile } : {}) };
}

/** Savaştaki sahip (`Avatar.esya`): giyilen zırh ve düz kalkan da (çekmecede görünür; kendi adı olan büyülüler `Combatant.giyilen`'de). */
export function savasSahibi(s: CharacterSheet): EsyaSahibi & { zirh?: string; duzKalkan?: true } {
  const g = giyilenler(s), v = kusanmaGorunumu(s);
  return { ...esyaSahibi(s), ...(g.zirh ? {} : { zirh: v.armorName }), ...(v.shield && !g.kalkan ? { duzKalkan: true as const } : {}) };
}

// ---------------------------------------------------------------- öneri

/** Önerilen donanıma eklenecek yadigâr silahları (ad) ve kalkanı; yetkin ya da eğitimli değilse yok. */
export function yadigarDonanimi(s: CharacterSheet): { silahlar: string[]; kalkan: boolean } {
  const l = yadigarlar(s).filter((y) => y.oner !== false);
  const sil = l.flatMap((y) => { const w = y.taban.map((id) => weapons.find((x) => x.id === id)).find((x) => x && sheetWeaponProficient(s, x)); return w ? [w.name] : []; });
  return { silahlar: [...new Set(sil)], kalkan: l.some((y) => y.taban[0] === 'shield') && sheetArmorProficient(s, 'shield') };
}

/** Eşya karakterin sınıfının silah ailesinden mi. */
export const sinifSilahiMi = (s: Pick<CharacterSheet, 'classId'>, ad: string): boolean => { const a = D.aile[s.classId]?.kimlik; return !!a && kusanmaEsyasi(ad)?.aile === a; };
/** Sayfada taşınan sınıf silahı (kuşanılan ya da çantada). */
export const sinifSilahlari = (s: Pick<CharacterSheet, 'classId' | 'itemNames' | 'canta'>): string[] => [...s.itemNames, ...(s.canta ?? [])].filter((n) => sinifSilahiMi(s, n));

/** Sınıfın bu seviyedeki silahı (koşul ve sınır denetimi olmadan); 1. seviyede yok. */
export function sinifSilahi(classId: string, seviye: number): { it: Item; taban: Weapon } | null {
  const a = D.aile[classId], evre = silahEvresi(seviye);
  const it = a && evre ? items.find((i) => i.id === `${a.kimlik}-l${evre}`) : undefined;
  const taban = weapons.find((w) => w.id === it?.katalog?.taban);
  return it && taban ? { it, taban } : null;
}

/** Eşya sayı ve uyum sınırını aşmadan eklenebilir mi (sınıfın öbür evreleri sayılmaz: yerine geçer). */
export function sinifSilahiSigar(s: CharacterSheet, it: Item): boolean {
  const oburleri = s.itemNames.filter((n) => !sinifSilahiMi(s, n));
  const tier = itemTier(it) as EsyaNadirligi;
  const ayni = oburleri.filter((n) => { const x = items.find((i) => i.name === n); return !!x && (x.katalog?.nadirlik || x.srd?.startsWith('magic-items')) && itemTier(x) === tier; }).length;
  return ayni < (esyaSayisi(s.level)[tier] ?? 0) && (!it.attunement || attunementCount(oburleri) < maxAttuned(s));
}

/**
 * Önerilen donanım için sınıf silahı: eşya ve yanında kalan düz silahlar. Alt sınıfın dövüş biçimine uymuyorsa (kalkanla iki elli,
 * ana silahı menzilli olana yakın dövüş), sınıf koşulu tutmuyorsa (Pact of the Blade) ya da sınır doluysa `null`: eski öneri kalır.
 */
export function sinifSilahiOnerisi(s: CharacterSheet, kit: { shield: boolean; weapons: readonly string[] }): { ad: string; kalan: string[] } | null {
  const a = D.aile[s.classId], x = sinifSilahi(s.classId, s.level);
  // Pact of the Blade pact silahında yetkinlik verir (koşulu `classLockMet` denetler).
  if (!a || !x || !classLockMet(x.it, s) || !(x.it.uyumKosul || sheetWeaponProficient(s, x.taban)) || (kit.shield && x.taban.twoHanded) || !sinifSilahiSigar(s, x.it)) return null;
  const ana = weapons.find((w) => w.name === kit.weapons[0]);
  if (a.yer === 'ana' && ana?.ranged) return null;
  const cikan = a.yer === 'ana' ? ana?.name : a.yer === 'taban' ? x.taban.name : undefined;
  return { ad: x.it.name, kalan: kit.weapons.filter((n) => n !== cikan) };
}
