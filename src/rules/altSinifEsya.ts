/**
 * Görev ALT-SINIF-ESYA ve TAS-VE-DORT-YER: alt sınıfın kendi silahı ve kalkanı (silah biçimli yadigâr, taşınan sıradan silahın ve
 * ailesinin adı ve ikonu olur), zırh görünümünün sahibi ve alt sınıfın ana silah + yan silah + kalkan önerisi. Veri
 * `data/alt-sinif-esya.json`. Saf; zar, hasar, AC ve kayıt değişmez: ad ve ikonu `src/ui/esyaGorunumu.ts` çizer, öneriyi oluşturucu
 * (`builderDefaults.ts`, `hazir.ts`) kullanır.
 */
import data from '../../data/alt-sinif-esya.json';
import { getClass, items, weapons, type Item, type Weapon } from '../data';
import { subclassLevel } from './classFeatures';
import { itemTier } from './itemCategory';
import { esyaSil, giyilenler, kusan, kusanmaEsyasi, kusanmaGorunumu } from './kusanma';
import { esyaYetkin, sheetWeaponProficient } from './mastery';
import { classesOf } from './mcHook';
import { silahKarti } from './silahKarti';
import { attunementCount, bareScores, maxAttuned, sheetArmorProficient, type CharacterSheet } from './stats';
import { takmaEngeli } from './takmaKosulu';

interface YadigarSilahi { sinif: string; altSinif: string; ikon: string; taban: string[]; oner?: boolean; aile?: string; /** Ailenin her evresi yadigârın adı ve çizimiyle. */ hep?: boolean; aileAdi?: boolean }
/** Önerilen üç yer; dördüncüsü (zırh) setten gelir. */
export type TakimYeri = 'ana' | 'kalkan' | 'yan';
/** Öneri sırası: eşya hakkı önce ana silaha, sonra kalkana, kalırsa yan silaha. */
export const TAKIM_YERLERI: readonly TakimYeri[] = ['ana', 'kalkan', 'yan'];
type Aileler = Record<TakimYeri, string>;
const D = data as unknown as {
  yadigar: YadigarSilahi[]; evre: Record<TakimYeri, Array<[number, number]>>; /** Kalkanı önce büyüyen hazır karakter: yerler sırasıyla. */ kalkanOnce: Record<TakimYeri, Array<[number, number]>>; govdeEvresi: Array<[number, number]>; kalkanCizimi: boolean;
  takim: Record<string, Aileler & { yedek: string; altSinif?: Record<string, Partial<Aileler> & { bosEller?: true }> }>;
  /** DEX'i yüksek karakterde ailenin yerine gelen: sınıf → aile → aile. */ cevikEs: Record<string, Record<string, string>>;
  esyaTablosu: Array<{ enAz: number } & Record<EsyaNadirligi, number>>;
};
export type EsyaNadirligi = 'siradan' | 'olagandisi' | 'nadir' | 'cokNadir';

/**
 * Eşyaları çizerken bakılan sahip (yalnız görünüm): `silah` taban silah kimliği → yadigârın ikonu, `kalkan` yadigâr kalkanın ikonu,
 * `aile` eşya ailesi → ikon (adı ve çizimi her evrede; `aileAdi` olan ailede yadigârın kendisi); `sinif`/`altSinif`/`seviye` gövde çizimi için. Savaşta `Avatar.esya` içinde taşınır.
 */
export interface EsyaSahibi { sinif: string; altSinif?: string; seviye: number; silah?: Record<string, string>; kalkan?: string; aile?: Record<string, string> }

const evreOf = (tablo: Array<[number, number]>, seviye: number): number => tablo.filter(([n]) => seviye >= n).pop()?.[1] ?? 0;
/** Yerin bu seviyede önerilen evresi (7. evre önerilmez). */
export const takimEvresi = (yer: TakimYeri, seviye: number): number => evreOf(D.evre[yer], seviye);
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
/** Ailesinin her evresinde adı ve çizimi görünen yadigârın ailesi, ikon yolundan. */
export const takimYadigari = (ikon: string): string | undefined => D.yadigar.find((x) => x.hep && x.ikon === ikon)?.aile;

/** Silah ya da kalkan biçimli yadigârın hangi sıradan eşyada göründüğü (adları); öbür yadigârlarda ve kendisi bir aile olanda `null`. */
export function yadigarBicimi(ikon: string): string[] | null {
  const y = D.yadigar.find((x) => x.ikon === ikon);
  return y?.taban.length ? y.taban.map((id) => (id === 'shield' ? 'Shield' : weapons.find((w) => w.id === id)?.name ?? id)) : null;
}

const AD_AILELERI = new Map(D.yadigar.flatMap((y) => (y.aileAdi && y.aile ? [[y.aile, y.ikon] as const] : [])));
/** Ailenin 7. evresi olan yadigârın (Keskin Ezgi Kılıcı) ailesi, ikon yolundan. */
export const yadigarAilesi = (ikon: string): string | undefined => D.yadigar.find((y) => y.aileAdi && y.ikon === ikon)?.aile;
export const yadigarAilesiMi = (aile: string): boolean => AD_AILELERI.has(aile);
/** Aile eşyasının bu sahipteki yadigârı: her evrede; yadigârın kendisi aile olanda (`aileAdi`) 17. seviyede her evre, öncesinde yalnız 7. evre. */
export const yadigarOlan = (s: EsyaSahibi | undefined, it: Pick<Item, 'aile' | 'evre'> | undefined): string | undefined => {
  const y = it?.aile ? s?.aile?.[it.aile] : undefined;
  return s && y && it?.aile && (!AD_AILELERI.has(it.aile) || it.evre === 7 || govdeEvresi(s.seviye) === 7) ? y : undefined;
};

/** Sayfanın sahibi. `taban` birden çoksa (tek elli kılıç) yalnız taşınan ilk silah yadigârın adını alır. */
export function esyaSahibi(s: CharacterSheet): EsyaSahibi {
  const ust = classesOf(s).reduce((a, e) => (e.level > a.level ? e : a));
  const alt = acikAltSiniflar(s).find((e) => e.classId === ust.classId)?.subclassId;
  const silah: Record<string, string> = {}, aile: Record<string, string> = {};
  let kalkan: string | undefined;
  for (const y of yadigarlar(s)) {
    if (y.aile && (y.aileAdi || y.hep)) aile[y.aile] ??= y.ikon;
    if (y.taban[0] === 'shield') { kalkan ??= y.ikon; continue; }
    const id = y.taban.length === 1 ? y.taban[0] : (kusanmaGorunumu(s).weapons ?? []).map((w) => weapons.find((x) => x.name === w.name)?.id).find((x) => x && y.taban.includes(x));
    if (id) silah[id] ??= y.ikon;
  }
  return { sinif: ust.classId, ...(alt ? { altSinif: alt } : {}), seviye: s.level, ...(Object.keys(silah).length ? { silah } : {}), ...(kalkan ? { kalkan } : {}), ...(Object.keys(aile).length ? { aile } : {}) };
}

/** Savaştaki sahip (`Avatar.esya`): giyilen zırh ve düz kalkan da (çekmecede görünür; kendi adı olan büyülüler `Combatant.giyilen`'de). */
export function savasSahibi(s: CharacterSheet): EsyaSahibi & { zirh?: string; duzKalkan?: true } {
  const g = giyilenler(s), v = kusanmaGorunumu(s);
  return { ...esyaSahibi(s), ...(g.zirh ? {} : { zirh: v.armorName }), ...(v.shield && !g.kalkan ? { duzKalkan: true as const } : {}) };
}

// ---------------------------------------------------------------- öneri

/** Önerilen donanıma eklenecek yadigâr silahları (ad) ve kalkanı; yetkin ya da eğitimli değilse yok. `aileler`: önerilen aileler (yadigârın kendisi sayılan düz silah yinelenmez). */
export function yadigarDonanimi(s: CharacterSheet, aileler: readonly string[] = []): { silahlar: string[]; kalkan: boolean } {
  const l = yadigarlar(s).filter((y) => y.oner !== false && !(y.aile && aileler.includes(y.aile)));
  const sil = l.flatMap((y) => { const w = y.taban.map((id) => weapons.find((x) => x.id === id)).find((x) => x && sheetWeaponProficient(s, x)); return w ? [w.name] : []; });
  return { silahlar: [...new Set(sil)], kalkan: l.some((y) => y.taban[0] === 'shield') && sheetArmorProficient(s, 'shield') };
}

/** Eşya önerilen ailelerden mi (dört taş yerinden birinin gelişen eşyası). */
export const aileEsyasiMi = (ad: string): boolean => !!kusanmaEsyasi(ad)?.yer;
/** Sayfada taşınan aile eşyaları (kuşanılan ya da çantada). */
export const oneriEsyalari = (s: Pick<CharacterSheet, 'itemNames' | 'canta'>): string[] => [...s.itemNames, ...(s.canta ?? [])].filter(aileEsyasiMi);
/** Eşya kalkan ailesinden mi (Katlanır Kalkan değil). */
export const aileKalkaniMi = (ad: string): boolean => { const it = kusanmaEsyasi(ad); return it?.yer === 'kalkan' && !it.kolKalkani; };
/** Yerin sayfada kuşanılan aile eşyası. */
export const yerdeki = (s: Pick<CharacterSheet, 'itemNames'>, yer: TakimYeri): string | undefined => s.itemNames.find((n) => kusanmaEsyasi(n)?.yer === yer);

/** STR ve DEX'in yükseği (eşitlikte sınıfın yetenek önceliğinde önce gelen); puanı olmayan sayfada `null`. */
export function gucluYetenek(s: Pick<CharacterSheet, 'classId'> & Partial<CharacterSheet>): 'str' | 'dex' | null {
  if (!s.baseScores) return null;
  let x = s.baseScores;
  try { x = bareScores(s as CharacterSheet); } catch { /* taban puanlar */ }
  if (x.dex !== x.str) return x.dex > x.str ? 'dex' : 'str';
  const order = getClass(s.classId).abilityPriority;
  return order.indexOf('dex') < order.indexOf('str') ? 'dex' : 'str';
}
/** Karakterin eşlemesi: sınıfın üç ailesi, açılmış alt sınıfın ayrıldıklarıyla (yetkinlik ve kilit denetimi olmadan). */
export function takimAileleri(s: Kimlik & Partial<CharacterSheet>): (Omit<Aileler, 'ana'> & { ana?: string }) | null {
  const t = D.takim[s.classId], alt = acikAltSiniflar(s).find((e) => e.classId === s.classId)?.subclassId;
  if (!t) return null;
  const l = { ana: t.ana, yan: t.yan, kalkan: t.kalkan, ...(alt ? t.altSinif?.[alt] : {}) };
  // GLARGIN-MIDE: elleri boş dövüşen alt sınıfta ana silah boş kalır (küçük asa ve Katlanır Kalkan el doldurmaz).
  if (alt && t.altSinif?.[alt]?.bosEller) return { yan: l.yan, kalkan: l.kalkan };
  const es = D.cevikEs[s.classId]?.[l.ana];
  return es && gucluYetenek(s) === 'dex' ? { ...l, ana: es } : l;
}
export const evreEsyasi = (aile: string, evre: number): Item | undefined => items.find((i) => i.aile === aile && i.evre === evre);
/** Aile silahının tabanı (küçük asada ve kalkanda yok). */
export const aileTabani = (it: Item | null | undefined): Weapon | undefined => weapons.find((w) => w.id === it?.katalog?.taban);
/** Silahın kendisi ya da tabanı Finesse mi (yatağan: tabanı Longsword). */
const cevikMi = (it: Item, w: Weapon): boolean => !!w.finesse || !!it.katalog?.silahOzellikleri?.includes('Finesse');
/** Kapı (`takmaEngeli`: sınıf kilidi, Pact of the Blade), yetkinlik ve STR'si düşük karaktere Finesse şartı. */
function uygun(s: CharacterSheet, aile: string, dex: boolean): boolean {
  const it = evreEsyasi(aile, 1), w = aileTabani(it);
  if (!it || takmaEngeli(s, it)) return false;
  // Pact of the Blade pact silahında yetkinlik verir (koşulu kapı denetler); kendi yeteneğiyle vuran silahta (asa) Finesse aranmaz.
  if (!w) return it.kolKalkani || it.odak ? true : sheetArmorProficient(s, 'shield');
  return (!!it.uyumKosul || esyaYetkin(s, it, w)) && !(dex && !cevikMi(it, w) && !w.ranged && !silahKarti(it, w.name)?.yetenek);
}

/** Karakterin kullanabildiği ana silah ailesi: eşlemedeki, olmazsa sınıfın `yedek` ailesi (Pact of the Blade'i olmayan Warlock'ta). */
const anaAilesi = (s: CharacterSheet): string | undefined => {
  const a = takimAileleri(s), dex = !!D.cevikEs[s.classId] && gucluYetenek(s) === 'dex';
  return a?.ana ? [a.ana, D.takim[s.classId]!.yedek].find((x) => uygun(s, x, dex)) : undefined;
};

/** Eşya, taşınan öbür eşyalarla sayı ve uyum sınırını aşmadan eklenebilir mi; 1. evre sıradan hâlidir, hak harcamaz. */
export function esyaSigar(s: CharacterSheet, it: Item, oburleri: readonly string[]): boolean {
  if (it.evre === 1) return true;
  const tier = itemTier(it) as EsyaNadirligi;
  const ayni = oburleri.filter((n) => { const x = items.find((i) => i.name === n); return !!x && x.evre !== 1 && (x.katalog?.nadirlik || x.srd?.startsWith('magic-items')) && itemTier(x) === tier; }).length;
  return ayni < (esyaSayisi(s.level)[tier] ?? 0) && (!it.attunement || attunementCount([...oburleri], s) < maxAttuned(s));
}

export type Takim = Partial<Record<TakimYeri, Item>>;
/**
 * Karakterin bu seviyede önerilen ana silahı, kalkanı ve yan silahı. Kullanamadığı ana silahın yerine `yedek` aile; eğitimi yoksa
 * kalkanın yerine Katlanır Kalkan.
 * Eşya hakkı yetmezse sıradan hâli (1. evre). `kalkanOnce`: hak önce kalkana (hazır karakterin tipinden).
 */
export function onerilenTakim(s: CharacterSheet, kalkanOnce = false): Takim {
  const a = takimAileleri(s);
  if (!a) return {};
  const ana = anaAilesi(s), evre = kalkanOnce ? D.kalkanOnce : D.evre;
  const kalkan = uygun(s, a.kalkan, false) ? a.kalkan : items.find((i) => i.kolKalkani)?.aile;
  const aile: Partial<Aileler> = { ...(ana ? { ana } : {}), ...(kalkan ? { kalkan } : {}), ...(uygun(s, a.yan, false) ? { yan: a.yan } : {}) };
  const alinan = s.itemNames.filter((n) => !aileEsyasiMi(n)), out: Takim = {};
  for (const yer of kalkanOnce ? (Object.keys(evre) as TakimYeri[]) : TAKIM_YERLERI) {
    const f = aile[yer], it = f && evreEsyasi(f, evreOf(evre[yer], s.level));
    if (!f || !it) continue;
    const x = esyaSigar(s, it, alinan) ? it : evreEsyasi(f, 1);
    if (x) { out[yer] = x; alinan.push(x.name); }
  }
  return out;
}
/**
 * Ana silahın koşulu değişti (Pact of the Blade seçildi ya da bırakıldı): önceki seçimlerin (`once`) ana ailesi kuşanılıysa yerini aynı
 * evrede (`evre` verilirse onda) şimdikine bırakır, taşı çantaya döner. Oyuncunun kuşandığı başka ana silaha dokunulmaz.
 */
export function anaAilesiniOturt(once: Pick<CharacterSheet, 'invocations'>, s: CharacterSheet, evre?: number): CharacterSheet {
  const eski = yerdeki(s, 'ana'), it = eski ? kusanmaEsyasi(eski) : null, ana = anaAilesi(s);
  if (!eski || !it || !ana || it.aile !== anaAilesi({ ...s, invocations: once.invocations })) return s;
  const yeni = evreEsyasi(ana, evre ?? it.evre ?? 1);
  if (!yeni || yeni.name === eski) return s;
  const out = kusan(esyaSil(s, eski), yeni.name);
  return yeni.uyumKosul ? { ...out, pactWeapon: yeni.name } : out;
}
/** Takımın eşya adları, kuşanma sırasıyla: önce yan silah (ana silah elde kalsın), sonra ana silah ve kalkan. */
export const takimAdlari = (t: Takim): string[] => [t.yan, t.ana, t.kalkan].flatMap((it) => (it ? [it.name] : []));

/** Ana silahın yerini aldığı düz silah: aynı tabandan, yoksa aynı türden (yakın dövüş / menzilli) ilk silah. */
export function yerineGectigi(it: Item | undefined, duz: readonly string[]): string | undefined {
  const w = aileTabani(it), ilk = weapons.find((x) => x.name === duz[0]);
  return !w ? undefined : duz.includes(w.name) ? w.name : it?.yer === 'ana' && ilk && ilk.ranged === w.ranged ? ilk.name : undefined;
}
