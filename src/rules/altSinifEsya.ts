/**
 * Görev ALT-SINIF-ESYA: alt sınıfın kendi silahı ve kalkanı (silah biçimli yadigâr, taşınan sıradan silahın adı ve ikonu olur),
 * zırh görünümünün sahibi ve sınıfın silah ailesinden seviyeye göre öneri. Veri `data/alt-sinif-esya.json`. Saf; zar, hasar, AC ve
 * kayıt değişmez: ad ve ikonu `src/ui/esyaGorunumu.ts` çizer, öneriyi oluşturucu (`builderDefaults.ts`, `hazir.ts`) kullanır.
 */
import data from '../../data/alt-sinif-esya.json';
import { getClass, items, weapons, type Item, type Weapon } from '../data';
import { subclassLevel } from './classFeatures';
import { itemTier } from './itemCategory';
import { giyilenler, kusanmaEsyasi, kusanmaGorunumu } from './kusanma';
import { sheetWeaponProficient } from './mastery';
import { classesOf } from './mcHook';
import { attunementCount, bareScores, maxAttuned, sheetArmorProficient, type CharacterSheet } from './stats';
import { takmaEngeli } from './takmaKosulu';

interface YadigarSilahi { sinif: string; altSinif: string; ikon: string; taban: string[]; oner?: boolean; buyur?: boolean; aile?: string; aileAdi?: boolean }
type Yer = 'ana' | 'taban' | 'ek';
/** Kılıç ve kalkan ailesi birlikteyken evre sırası: önce hangisi büyür. */
export type KalkanSirasi = 'silahOnce' | 'kalkanOnce';
const D = data as unknown as {
  yadigar: YadigarSilahi[]; aileIkonu: string[]; silahEvresi: Array<[number, number]>; govdeEvresi: Array<[number, number]>;
  aile: Record<string, { kimlik: string; yer: Yer; altSinifla?: boolean }>;
  kalkanCizimi: boolean;
  kalkanli: { kimlik: string } & Record<KalkanSirasi, Record<'silah' | 'kalkan', Array<[number, number]>>>;
  /** Katlanır Kalkan: kalkansız karakterde evreler. */ kolKalkani: { kimlik: string; evre: Array<[number, number]> };
  /** DEX'i yüksek karakterde ailenin yerine gelen: sınıf → aile → aile. */ cevikEs: Record<string, Record<string, string>>;
  ozel: Record<string, { kimlik?: string; sira?: string[]; kalkan?: true; yer?: Yer; /** Yanında önerilen ikinci aile ve evreleri. */ yaninda?: { kimlik: string; evre: Array<[number, number]> } } | null>;
  esyaTablosu: Array<{ enAz: number } & Record<EsyaNadirligi, number>>;
};
export type EsyaNadirligi = 'siradan' | 'olagandisi' | 'nadir' | 'cokNadir';

/**
 * Eşyaları çizerken bakılan sahip (yalnız görünüm): `silah` taban silah kimliği → yadigârın ikonu, `kalkan` yadigâr kalkanın ikonu,
 * `aile` silah ailesi → ikon (Wizard asası, `aileAdi` olan ailede yadigârın kendisi); `sinif`/`altSinif`/`seviye` gövde çizimi için. Savaşta `Avatar.esya` içinde taşınır.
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

/** Sıradan kalkanın çizimi (kalkan ailesinin ilk evresi) hazır mı. */
export const KALKAN_CIZIMI = D.kalkanCizimi;
/** Çizimi arcane-staff evreleriyle büyüyen yadigâr asa mı (17. seviyede ve 7. evrede kendi çizimi; adı baştan kendi adı). */
export const buyuyenAsa = (ikon: string): boolean => !!D.yadigar.find((x) => x.ikon === ikon)?.buyur;

/** Silah ya da kalkan biçimli yadigârın hangi sıradan eşyada göründüğü (adları); öbür yadigârlarda ve kendisi bir aile olanda `null`. */
export function yadigarBicimi(ikon: string): string[] | null {
  const y = D.yadigar.find((x) => x.ikon === ikon);
  return y?.taban.length ? y.taban.map((id) => (id === 'shield' ? 'Shield' : weapons.find((w) => w.id === id)?.name ?? id)) : null;
}

const AD_AILELERI = new Map(D.yadigar.flatMap((y) => (y.aileAdi && y.aile ? [[y.aile, y.ikon] as const] : [])));
/** Ailenin 7. evresi olan yadigârın (Keskin Ezgi Kılıcı) ailesi, ikon yolundan. */
export const yadigarAilesi = (ikon: string): string | undefined => D.yadigar.find((y) => y.aileAdi && y.ikon === ikon)?.aile;
export const yadigarAilesiMi = (aile: string): boolean => AD_AILELERI.has(aile);
/** Yadigârın adını taşıyan aile eşyaları bu sahipte: 17. seviyede her evre, öncesinde yalnız 7. evre. */
export const yadigarOlan = (s: EsyaSahibi | undefined, it: Pick<Item, 'aile' | 'evre'> | undefined): string | undefined =>
  (s && it?.aile && AD_AILELERI.has(it.aile) && s.aile?.[it.aile] && (it.evre === 7 || govdeEvresi(s.seviye) === 7) ? s.aile[it.aile] : undefined);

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
    if (y.aileAdi && y.aile) aile[y.aile] ??= y.ikon;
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

/** Önerilen donanıma eklenecek yadigâr silahları (ad) ve kalkanı; yetkin ya da eğitimli değilse yok. `aileler`: önerilen sınıf silahlarınınki (yadigârın kendisi sayılan düz silah yinelenmez). */
export function yadigarDonanimi(s: CharacterSheet, aileler: readonly string[] = []): { silahlar: string[]; kalkan: boolean } {
  const l = yadigarlar(s).filter((y) => y.oner !== false && !aileler.some((aile) => y.aile === aile || (D.aileIkonu.includes(aile) && y.taban[0] === 'quarterstaff')));
  const sil = l.flatMap((y) => { const w = y.taban.map((id) => weapons.find((x) => x.id === id)).find((x) => x && sheetWeaponProficient(s, x)); return w ? [w.name] : []; });
  return { silahlar: [...new Set(sil)], kalkan: l.some((y) => y.taban[0] === 'shield') && sheetArmorProficient(s, 'shield') };
}

/** Sınıfın önerebildiği bütün silahlar: kendi ailesi, alt sınıflarının aileleri ve sıralı eşyaları. */
const SINIF_SILAHLARI = new Map(Object.entries(D.aile).map(([c, a]) => { const l = Object.entries(D.ozel).filter(([k]) => k.startsWith(`${c}/`)).map(([, x]) => x); return [c, { aile: new Set([a.kimlik, ...l.flatMap((x) => [x?.kimlik ?? [], x?.yaninda?.kimlik ?? []].flat()), ...Object.values(D.cevikEs[c] ?? {})]), esya: new Set(l.flatMap((x) => x?.sira ?? [])) }]; }));
/** Eşya karakterin sınıfının önerilen silahlarından mı. */
export const sinifSilahiMi = (s: Pick<CharacterSheet, 'classId'>, ad: string): boolean => { const a = SINIF_SILAHLARI.get(s.classId), it = kusanmaEsyasi(ad); return !!a && !!it && (a.aile.has(it.aile ?? '') || a.esya.has(it.id)); };
/** Sayfada taşınan sınıf silahı (kuşanılan ya da çantada). */
export const sinifSilahlari = (s: Pick<CharacterSheet, 'classId' | 'itemNames' | 'canta'>): string[] => [...s.itemNames, ...(s.canta ?? [])].filter((n) => sinifSilahiMi(s, n));

/** Sayfada taşınan önerilebilir eşyalar: sınıf silahı, kalkan ailesi ve Katlanır Kalkan. */
export const oneriEsyalari = (s: Pick<CharacterSheet, 'classId' | 'itemNames' | 'canta'>): string[] => [...sinifSilahlari(s), ...kalkanlari(s)];
/** Taşınan kalkan ailesi ve Katlanır Kalkan eşyaları. */
export const kalkanlari = (s: Pick<CharacterSheet, 'itemNames' | 'canta'>): string[] => [...s.itemNames, ...(s.canta ?? [])].filter((n) => sinifKalkaniMi(n) || kolKalkaniMi(n));

/** STR ve DEX'in yükseği (eşitlikte sınıfın yetenek önceliğinde önce gelen); puanı olmayan sayfada `null`. */
export function gucluYetenek(s: Pick<CharacterSheet, 'classId'> & Partial<CharacterSheet>): 'str' | 'dex' | null {
  if (!s.baseScores) return null;
  let x = s.baseScores;
  try { x = bareScores(s as CharacterSheet); } catch { /* taban puanlar */ }
  if (x.dex !== x.str) return x.dex > x.str ? 'dex' : 'str';
  const order = getClass(s.classId).abilityPriority;
  return order.indexOf('dex') < order.indexOf('str') ? 'dex' : 'str';
}
/** DEX'i yüksek karakterde ailenin Finesse eşi (`cevikEs`). */
const aileOf = (s: Kimlik & Partial<CharacterSheet>, aile: string): string => { const es = D.cevikEs[s.classId]?.[aile]; return es && gucluYetenek(s) === 'dex' ? es : aile; };
/** Silahın kendisi ya da tabanı Finesse mi (yatağan: tabanı Longsword). */
const cevikMi = (x: SinifSilahi): boolean => !!x.taban.finesse || !!x.it.katalog?.silahOzellikleri?.includes('Finesse');
export interface SinifSilahi { it: Item; taban: Weapon; yer: Yer }
const ozelOf = (s: Kimlik) => { const alt = acikAltSiniflar(s).find((e) => e.classId === s.classId)?.subclassId; return { alt, ozel: alt ? D.ozel[`${s.classId}/${alt}`] : undefined }; };
/** Alt sınıfın önerilen donanımında kalkan ailesi varsa evre sırası. */
export const kalkanSirasi = (s: Kimlik): KalkanSirasi | null => (ozelOf(s).ozel?.kalkan ? 'silahOnce' : null);
/** Karakterin bu seviyedeki kalkanı (kalkan ailesi; eğitim ve sınır denetimi olmadan); önerilmeyende ve 5. seviyenin altında yok. */
export function sinifKalkani(s: Kimlik, sira = kalkanSirasi(s)): Item | null {
  const evre = sira ? evreOf(D.kalkanli[sira].kalkan, s.level) : 0;
  return (evre && items.find((i) => i.id === `${D.kalkanli.kimlik}-l${evre}`)) || null;
}
/** Kalkansız karakterin bu seviyedeki Katlanır Kalkan'ı (sınır denetimi olmadan); 11. seviyenin altında yok. */
export const kolKalkani = (s: Pick<Kimlik, 'level'>): Item | null => { const evre = evreOf(D.kolKalkani.evre, s.level); return (evre && items.find((i) => i.id === `${D.kolKalkani.kimlik}-l${evre}`)) || null; };
export const kolKalkaniMi = (ad: string): boolean => kusanmaEsyasi(ad)?.aile === D.kolKalkani.kimlik;
/** Eşya kalkan ailesinden mi. */
export const sinifKalkaniMi = (ad: string): boolean => kusanmaEsyasi(ad)?.aile === D.kalkanli.kimlik;

/** Karakterin bu seviyedeki silahı (yetkinlik ve sınır denetimi olmadan): alt sınıfınınki (`ozel`), yoksa sınıf ailesinin evresi; 1. seviyede yok. */
export function sinifSilahi(s: Kimlik & Partial<CharacterSheet>, sira = kalkanSirasi(s)): SinifSilahi | null {
  const a = D.aile[s.classId], { alt, ozel } = ozelOf(s);
  if (!a || ozel === null || (a.altSinifla && !alt)) return null;
  const evre = sira ? evreOf(D.kalkanli[sira].silah, s.level) : silahEvresi(s.level), hak = esyaSayisi(s.level);
  const id = ozel?.sira ? ozel.sira.filter((x) => { const it = items.find((i) => i.id === x); return !!it && hak[itemTier(it) as EsyaNadirligi] > 0; }).pop() : evre ? `${aileOf(s, ozel?.kimlik ?? a.kimlik)}-l${evre}` : undefined;
  const it = items.find((i) => i.id === id), taban = weapons.find((w) => w.id === it?.katalog?.taban);
  return it && taban ? { it, taban, yer: ozel ? ozel.yer ?? 'ana' : a.yer } : null;
}
/** Sınıf silahının yanında önerilen ikincisi (Uçan Kılıç'ın yanında asa; sınır denetimi olmadan); evresi gelmeden sıradan silah kalır. */
export function yanSilah(s: Kimlik): SinifSilahi | null {
  const y = ozelOf(s).ozel?.yaninda, evre = y ? evreOf(y.evre, s.level) : 0;
  const it = y && evre ? items.find((i) => i.id === `${y.kimlik}-l${evre}`) : undefined, taban = weapons.find((w) => w.id === it?.katalog?.taban);
  return it && taban ? { it, taban, yer: 'taban' } : null;
}

/** Eşya sayı ve uyum sınırını aşmadan eklenebilir mi (sınıfın öbür evreleri ve kalkan ailesi sayılmaz: yerine geçer); `yaninda`: onunla birlikte önerilen. */
export function sinifSilahiSigar(s: CharacterSheet, it: Item, yaninda: readonly string[] = []): boolean {
  const oburleri = [...s.itemNames.filter((n) => !sinifSilahiMi(s, n) && !sinifKalkaniMi(n) && !kolKalkaniMi(n)), ...yaninda];
  const tier = itemTier(it) as EsyaNadirligi;
  const ayni = oburleri.filter((n) => { const x = items.find((i) => i.name === n); return !!x && (x.katalog?.nadirlik || x.srd?.startsWith('magic-items')) && itemTier(x) === tier; }).length;
  return ayni < (esyaSayisi(s.level)[tier] ?? 0) && (!it.attunement || attunementCount(oburleri) < maxAttuned(s));
}

/**
 * Önerilen donanım için sınıf silahı: eşya ve yanında kalan düz silahlar. Kapıya (`takmaEngeli`: sınıf kilidi, Pact of the Blade)
 * takılıyorsa, yetkin değilse, kalkanla iki elliyse, sınır doluysa ya da çevik karaktere (`dex`) Finesse olmayan silahsa `null`: düz silah kalır.
 */
export function sinifSilahiOnerisi(s: CharacterSheet, kit: { shield: boolean; weapons: readonly string[]; dex?: boolean }): { ad: string; /** Yanında önerilen ikinci aile silahı. */ yan?: string; aileler: string[]; kalan: string[] } | null {
  const x = sinifSilahi(s);
  // Pact of the Blade pact silahında yetkinlik verir (koşulu kapı denetler).
  if (!x || takmaEngeli(s, x.it) || !(x.it.uyumKosul || sheetWeaponProficient(s, x.taban)) || (kit.shield && x.taban.twoHanded) || (kit.dex && !cevikMi(x) && !x.taban.ranged) || !sinifSilahiSigar(s, x.it)) return null;
  const ana = weapons.find((w) => w.name === kit.weapons[0]);
  if (x.yer === 'ana' && ana?.ranged && !x.taban.ranged) return null;
  const cikan = x.yer === 'ana' ? ana?.name : x.yer === 'taban' ? x.taban.name : undefined;
  const y = yanSilah(s), yan = y && !takmaEngeli(s, y.it) && sinifSilahiSigar(s, y.it, [x.it.name]) ? y : null;
  return { ad: x.it.name, ...(yan ? { yan: yan.it.name } : {}), aileler: [x.it.aile, yan?.it.aile].flatMap((a) => a ?? []), kalan: kit.weapons.filter((n) => n !== cikan && n !== yan?.taban.name) };
}

/** Önerilen donanımın kalkanı: kalkansız sette Katlanır Kalkan; kalkanlıda kalkan ailesinin evresi (`silahlar`: birlikte önerilen sınıf silahları); kalkansız sette, sınır doluysa ya da öneri yoksa null (sıradan Shield kalır). */
export function sinifKalkaniOnerisi(s: CharacterSheet, kit: { shield: boolean }, silahlar: readonly string[] = []): string | null {
  const it = kit.shield ? sinifKalkani(s) : kolKalkani(s);
  return it && sinifSilahiSigar(s, it, silahlar) ? it.name : null;
}
