/**
 * Görev KUSANMA (kural sürümü 204): büyülü silah, asa, zırh ve kalkan gerçek silah ve zırh gibi kuşanılır.
 * - Tabanı belli eşya (`katalog.taban`, `data/esya-silah-bagi.json`, `data/kusanma.json`) kendi başına o silah ya da zırhtır; tabanı
 *   seçilen eşyada (Weapon, +1; Armor of Resistance) seçim `esyaTaban` (eşya adı → taban adı).
 * - `itemNames` kuşanılan ve takılan eşyalar; `canta` taşınan ama kuşanılmayanlar (etkisiz, ağırlığı sayılır; düz zırh ve silah adı da
 *   olabilir). `itemNames`'te en çok bir gövde zırhı ve bir kalkan.
 * - Kural kodu sayfayı `kusanili` görünümüyle okur: `armorName` giyilen büyülü zırhın tabanı, `shield` kalkan eşyası varsa açık,
 *   `weapons`'ta büyülü silahlar `esya` ile. Görünüm kaydedilmez.
 * - Eski sayfa (`kusanma` alanı yok) `eskidenKusan` ile çevrilir: kayıtlı karakterde bir kez (App), veri sayfalarında her okumada.
 * Mühür Taşı, efsun, çerçeve ve cephane eski kurallarında (`silahBagi`, `muhurYuva`). Saf; tembel parça (`kusanmaHook.ts`).
 */
import data from '../../data/kusanma.json';
import bagData from '../../data/esya-silah-bagi.json';
import tasima from '../../data/tasima.json';
import { armor, items, obtainable, weapons, type Item, type Weapon } from '../data';
import { esyaYetkin } from './mastery';
import { socketImpl } from './socketHook';
import { activeItemNames, attunementCount, bareScores, deriveStats, finalScores, maxAttuned, requirementMet, sheetArmorProficient, type CharacterSheet } from './stats';
import { sinifKilidi, takmaEngeli } from './takmaKosulu';

type Kural = 'any' | 'melee' | string[];
type ZirhKurali = 'hepsi' | 'orta-agir' | string[];
const D = data as unknown as { silah: Record<string, Kural>; buyusuzSilah: string[]; zirh: Record<string, ZirhKurali>; kalkan: string[]; muaf: Record<string, { egitim?: true; guc?: true }>; tabanGrubu: Record<string, string[]> };
const BAG = (bagData as unknown as { esyalar: Record<string, Kural> }).esyalar;
const ZIRHSIZ = 'Zırhsız';

/** `kol`: kola takılan Katlanır Kalkan (`Item.kolKalkani`): kalkanın yerine geçer ama kalkan sayılmaz, eller boş kalır. */
export type KusanmaTuru = 'silah' | 'zirh' | 'kalkan' | 'kol' | /** TAS-VE-DORT-YER: küçük asa (yan yer; silah değil). */ 'odak' | /** ELDIVEN-AILESI: dövüş eldiveni (ana yer; silah değil, el doldurmaz). */ 'eldiven';
/** `weapons` görünüm girdisi: `esya` büyülü silahın eşya adı (yalnız görünümde). */
export type SilahGirdisi = NonNullable<CharacterSheet['weapons']>[number];

// Ad → eşya dizini (liste sınıf verisiyle uzayınca yenilenir).
let dizin: { n: number; m: Map<string, Item> } = { n: -1, m: new Map() };
const esyaOf = (ad: string): Item | undefined => {
  if (dizin.n !== items.length) { const m = new Map<string, Item>(); for (const i of items) if (!m.has(i.name)) m.set(i.name, i); dizin = { n: items.length, m }; }
  return dizin.m.get(ad);
};

/** Eşya silah, zırh ya da kalkan mı (Mühür Taşı, efsun, cephane ve zırhsız cüppe değil). */
export function kusanmaTuru(it: Item | undefined): KusanmaTuru | null {
  if (!it || it.muhur || it.cerceve) return null;
  if (it.kolKalkani) return 'kol';
  if (it.odak) return 'odak';
  if (it.eldiven) return 'eldiven';
  if (D.zirh[it.id]) return 'zirh';
  if (D.kalkan.includes(it.id) || it.katalog?.tur === 'kalkan') return 'kalkan';
  if (it.katalog?.tur === 'zirh') return it.katalog.taban && it.katalog.taban !== ZIRHSIZ ? 'zirh' : null;
  return D.silah[it.id] || BAG[it.id] ? 'silah' : null;
}
export const kusanmaTuruAd = (ad: string): KusanmaTuru | null => kusanmaTuru(esyaOf(ad));

const sinirsiz = (it: Item): boolean => typeof (D.zirh[it.id] ?? D.silah[it.id] ?? BAG[it.id]) === 'string';

/** Eşyanın olabileceği taban silah ya da zırhların adları (kalkanda boş). */
export function tabanAdaylari(it: Item): string[] {
  const tur = kusanmaTuru(it);
  if (tur === 'zirh') {
    const k = D.zirh[it.id];
    if (!k) return [it.katalog?.taban as string];
    if (Array.isArray(k)) return k;
    return armor.filter((a) => (a.type === 'light' && k === 'hepsi') || ((a.type === 'medium' || a.type === 'heavy') && (k === 'hepsi' || a.name !== 'Hide Armor'))).map((a) => a.name);
  }
  if (tur !== 'silah') return [];
  const k = BAG[it.id] ?? D.silah[it.id] as Kural;
  return (Array.isArray(k) ? k.map((id) => weapons.find((w) => w.id === id)) : weapons.filter((w) => obtainable(w) && (k === 'any' || !w.ranged)))
    .filter((w): w is Weapon => !!w).map((w) => w.name);
}

/** Eşyanın bu karakterdeki tabanı: tek adayda o, seçilen eşyada `esyaTaban`; seçilmemişse null. */
export function esyaTabani(s: Pick<CharacterSheet, 'esyaTaban'>, it: Item): string | null {
  const ad = tabanAdaylari(it);
  if (ad.length === 1) return ad[0] as string;
  const sec = s.esyaTaban?.[it.name];
  return sec && ad.includes(sec) ? sec : null;
}

/** Eşyanın görünen adı: kendi adı; tabanı seçilende taban da ("Longsword +1", "Flame Tongue (Longsword)"). */
export function kusanmaAdi(it: Item, taban: string | null): string {
  const m = /^(?:Weapon|Armor|Shield), \+(\d)$/.exec(it.name);
  if (m) return kusanmaTuru(it) === 'kalkan' ? `Shield +${m[1]}` : taban ? `${taban} +${m[1]}` : it.name;
  return taban && tabanAdaylari(it).length > 1 ? `${it.name} (${taban})` : it.name;
}

/** Silah gibi kullanılan ama büyülü silah sayılmayan asa (SRD 5.2.1 s. 204 "nonmagical Quarterstaff"). */
export const buyusuzSilah = (ad: string): boolean => D.buyusuzSilah.includes(esyaOf(ad)?.id ?? '');

/** Silahın eşyasından gelen Light / Two-Handed (katalog silahının tabanından farkı; `silahOzelligi` ilkeli). */
function silahFarki(it: Item): Pick<SilahGirdisi, 'hafif' | 'ikiEl'> {
  const p = it.paket as { s136?: { ozellikler?: Array<{ ilkeller?: Array<Record<string, unknown>> }> } } | undefined;
  const q = (p?.s136?.ozellikler ?? []).flatMap((o) => o.ilkeller ?? []).filter((x) => x.tur === 'silahOzelligi');
  return { ...(q.some((x) => x.hafif === true) ? { hafif: true as const } : {}), ...(q.some((x) => x.ikiEl === true) ? { ikiEl: true as const } : {}) };
}

// ---------------------------------------------------------------- eski sayfa

/** Eski sayfa çevrilirken olanlar (kayıtlı karakterde bir kerelik not). */
export interface KusanmaNotu { giyilen?: string; /** Üstünde kalan düz zırh (büyülü olan eğitimsiz ya da AC düşürüyor). */ kalan?: string; canta: string[]; /** Yuvası kalmayan, çantaya dönen Mühür Taşları. */ taslar?: string[] }

/** TAS-VE-DORT-YER: kaldırılan Sv.3 taşlar boss taşına (ya da Uyanmış taşına) döner; yoksa aynı nesne. */
const eskiTas = <T extends CharacterSheet>(s: T): T => socketImpl()?.eskiTasGecisi(s) ?? s;
const kapali = <T extends object>(s: T): T => ({ ...s, kusanmaKapali: true as const });
const acOf = (s: CharacterSheet): number => {
  // Görev HEX-TAKIM: eski sayfa çevrilirken zırhın uyum bedeli AC kıyasını bozmasın (zırh sessizce çantaya gitmesin).
  try { return deriveStats(kapali({ ...s, uyumBedelsiz: true })).ac; } catch { return armor.find((a) => a.name === s.armorName)?.baseAc ?? 10; }
};
const without = (list: readonly string[], drop: readonly string[]): string[] => list.filter((n) => !drop.includes(n));
/** Büyülü zırhı giyebilir mi: tabanın eğitimi ya da eşyanın kendi muafiyeti (Elven Chain). */
const egitimli = (s: CharacterSheet, it: Item, taban: string): boolean => !!D.muaf[it.id]?.egitim || sheetArmorProficient(s, armor.find((a) => a.name === taban)?.type);

/** Zırh adaylarından en yüksek AC'li (eşitlikte ilki). `s` üstünde başka büyülü zırh olmayan sayfa. */
function enIyiZirh(s: CharacterSheet, list: Array<{ it: Item; tabanlar: string[] }>): { it: Item; taban: string; ac: number } | null {
  let best: { it: Item; taban: string; ac: number } | null = null;
  for (const { it, tabanlar } of list) for (const taban of tabanlar) {
    if (!egitimli(s, it, taban)) continue;
    const ac = acOf({ ...s, armorName: taban, itemNames: [...s.itemNames, it.name] });
    if (!best || ac > best.ac) best = { it, taban, ac };
  }
  return best;
}

/** Kalkanla kullanılamayan silahı var mı (Two-Handed; yay da: kalkan takılınca o silahla saldırılamaz). */
const ikiElliVar = (s: Pick<CharacterSheet, 'weapons'>): boolean => (s.weapons ?? []).some((w) => { const x = weapons.find((y) => y.name === w.name); return !!w.ikiEl || (!!x?.twoHanded && !x.twoHandedUnlessMounted); });

/**
 * Eski sayfayı (büyülü zırh = giyilen zırha ek, büyülü silah = taban silaha bağlı bonus) yeni düzene çevirir. Hiçbir eşya silinmez:
 * - Silah: tabanı seçilen eşya bağlı olduğu silahın türünü alır; taban silah da kalır. Pact silahı, yan el ve silah yuvasındaki Mühür
 *   Taşı o taban silahı gösteriyorsa artık büyülü silahı gösterir.
 * - Zırh: en yüksek AC'li büyülü zırh giyilir, üstündeki düz zırh ve öbür büyülü zırhlar çantaya; eğitim yoksa ya da düz zırhın kendi
 *   AC'si daha yüksekse bugünkü zırh üstünde kalır, büyülü olan çantaya.
 * - Kalkan: elinde kalkan varsa (ya da eğitimli ve eli boşsa) en iyisi tutulur, kalanı çantaya.
 */
export function eskidenKusan(s0: CharacterSheet): { sheet: CharacterSheet; not: KusanmaNotu | null } {
  const s = eskiTas(s0);
  if (s.kusanma) return { sheet: s, not: null };
  const own = s.itemNames.map(esyaOf).filter((i): i is Item => !!i);
  const of = (t: KusanmaTuru) => own.filter((i) => kusanmaTuru(i) === t);
  const sil = of('silah'), zirh = of('zirh'), kalkan = of('kalkan');
  if (!sil.length && !zirh.length && !kalkan.length) return { sheet: s, not: null };
  const out: CharacterSheet = { ...s, kusanma: 1 };
  const taban: Record<string, string> = { ...s.esyaTaban };

  // Silahlar: eski bağ (`silahBagi`, yoksa taşınan ilk uygun silah).
  const etkin = new Set(activeItemNames(kapali(s)));
  const eskiBag = new Map<string, Item>();
  const elde: string[] = [];
  for (const it of sil) {
    const ok = tabanAdaylari(it);
    const tasinan = (s.weapons ?? []).map((w) => w.name).filter((n) => ok.includes(n));
    const sec = s.silahBagi?.[it.name];
    const bag = sec && tasinan.includes(sec) ? sec : tasinan[0];
    if (!bag) {
      // Taban silahı taşınmadığı için kullanılamayan iki elli silah, yan elde silah tutanın elini doldurmasın.
      if (s.offHand && ok.every((n) => weapons.find((w) => w.name === n && w.twoHanded && !w.ranged))) elde.push(it.name);
      continue;
    }
    if (ok.length > 1) taban[it.name] = bag;
    if (etkin.has(it.name) && !eskiBag.has(bag)) eskiBag.set(bag, it);
  }
  const yeniAd = (n: string | undefined): string | undefined => (n ? eskiBag.get(n)?.name : undefined);
  const pact = yeniAd(s.pactWeapon), yan = yeniAd(s.offHand);
  if (pact) out.pactWeapon = pact;
  if (yan) out.offHand = yan;
  for (const it of own) if (it.muhur && s.muhurYuva?.[it.name] === 'silah') {
    const ad = yeniAd(s.silahBagi?.[it.name] ?? s.weapons?.[0]?.name);
    if (ad) out.silahBagi = { ...out.silahBagi, [it.name]: ad };
  }

  // Zırh.
  const not: KusanmaNotu = { canta: [] };
  const canta = [...(s.canta ?? [])];
  const at = (n: string) => { canta.push(n); not.canta.push(n); };
  if (elde.length) { out.itemNames = without(out.itemNames, elde); elde.forEach(at); }
  if (zirh.length) {
    const duz: CharacterSheet = { ...out, itemNames: without(out.itemNames, zirh.map((i) => i.name)) };
    const best = enIyiZirh(duz, zirh.map((it) => {
      const ad = tabanAdaylari(it), sec = esyaTabani(s, it);
      // Tabanı seçilen zırh üstündeki zırhın türünü alır; sınırsız listede (Armor, +1) zırhsız karaktere tür uydurulmaz.
      return { it, tabanlar: sec ? [sec] : ad.includes(s.armorName) ? [s.armorName] : sinirsiz(it) ? [] : ad };
    }));
    const giy = best && best.ac >= acOf(duz) ? best : null;
    out.itemNames = giy ? without(out.itemNames, zirh.filter((i) => i !== giy.it).map((i) => i.name)) : duz.itemNames;
    if (giy) {
      not.giyilen = giy.it.name;
      if (tabanAdaylari(giy.it).length > 1) taban[giy.it.name] = giy.taban;
      if (s.armorName !== giy.taban && s.armorName !== ZIRHSIZ) at(s.armorName);
      out.armorName = giy.taban;
    } else not.kalan = s.armorName;
    for (const it of zirh) if (it !== giy?.it) { if (!taban[it.name] && tabanAdaylari(it).length > 1 && tabanAdaylari(it).includes(s.armorName)) taban[it.name] = s.armorName; at(it.name); }
  }

  // Kalkan.
  if (kalkan.length) {
    const tut = !!s.shield || (sheetArmorProficient(s, 'shield') && !s.offHand && !ikiElliVar(s));
    const kalkansiz: CharacterSheet = { ...out, shield: true, itemNames: without(out.itemNames, kalkan.map((i) => i.name)) };
    const best = tut ? kalkan.map((it) => ({ it, ac: acOf({ ...kalkansiz, itemNames: [...kalkansiz.itemNames, it.name] }) })).reduce((a, b) => (b.ac > a.ac ? b : a)).it : null;
    out.itemNames = without(out.itemNames, kalkan.filter((i) => i !== best).map((i) => i.name));
    if (best) out.shield = true;
    for (const it of kalkan) if (it !== best) at(it.name);
  }
  if (canta.length) out.canta = canta;
  if (Object.keys(taban).length) out.esyaTaban = taban;
  return { sheet: out, not: not.canta.length || (not.giyilen && s.armorName !== out.armorName) ? not : null };
}

/** Kayıtlı karakterlerin bir kerelik geçişi; hiçbiri değişmediyse aynı liste. */
export function kusanmaGecisi<T extends { sheet: CharacterSheet }>(list: T[]): { list: T[]; notlar: Array<{ ad: string; not: KusanmaNotu }> } {
  const notlar: Array<{ ad: string; not: KusanmaNotu }> = [];
  let degisti = false;
  const out = list.map((c) => {
    const { sheet: s0, not } = eskidenKusan(c.sheet), { sheet, taslar } = yuvaDuzelt(s0);
    if (sheet === c.sheet) return c;
    degisti = true;
    if (not || taslar.length) notlar.push({ ad: sheet.name, not: { ...(not ?? { canta: [] }), ...(taslar.length ? { taslar } : {}) } });
    return { ...c, sheet };
  });
  return { list: degisti ? out : list, notlar };
}

// ---------------------------------------------------------------- görünüm

const onbellek = new WeakMap<object, object>();

/** Kural kodunun okuduğu görünüm (bkz. dosya başı). Büyülü silah, zırh ve kalkanı olmayan sayfa aynı nesne. */
export function kusanmaGorunumu<T extends object>(raw: T): T {
  const r = raw as unknown as CharacterSheet;
  if (r.kusanmaKapali || !r.itemNames?.length || !r.baseScores) return raw;
  const var0 = onbellek.get(raw);
  if (var0) return var0 as T;
  const out = gorunumKur(r);
  onbellek.set(raw, out);
  onbellek.set(out, out);
  return out as unknown as T;
}

function gorunumKur(raw0: CharacterSheet): CharacterSheet {
  const raw = eskiTas(raw0);
  if (!raw.itemNames.some(kusanmaTuruAd)) return raw;
  const s = eskidenKusan(raw).sheet;
  const zirh: Item[] = [], kalkan: Item[] = [], sil: Item[] = [], kol: Item[] = [];
  const kalkanli = s.shield || s.itemNames.some((n) => kusanmaTuruAd(n) === 'kalkan');
  const itemNames = s.itemNames.filter((n) => {
    const it = esyaOf(n), t = kusanmaTuru(it);
    if (t === 'silah') sil.push(it as Item);
    // Aynı anda tek gövde zırhı ve tek kalkan; tabanı seçilmemiş zırh giyilmiş sayılmaz.
    if (t === 'zirh') { if (zirh.length || !esyaTabani(s, it as Item)) return false; zirh.push(it as Item); }
    if (t === 'kalkan') { if (kalkan.length) return false; kalkan.push(it as Item); }
    // Kol kalkanı kalkanla birlikte olmaz ve tektir.
    if (t === 'kol') { if (kalkanli || kol.length) return false; kol.push(it as Item); }
    return true;
  });
  const out: CharacterSheet = { ...s, kusanma: 1, itemNames: itemNames.length === s.itemNames.length ? s.itemNames : itemNames };
  if (zirh[0]) {
    out.armorName = esyaTabani(s, zirh[0]) as string;
    const m = D.muaf[zirh[0].id];
    if (m && activeItemNames(kapali(out)).includes(zirh[0].name)) out.zirhMuaf = m;
  }
  if (kalkan[0]) out.shield = true;
  const list: SilahGirdisi[] = (s.weapons ?? []).filter((w) => !w.esya);
  const sona: SilahGirdisi[] = [];
  for (const it of [...sil].reverse()) {
    const taban = esyaTabani(s, it);
    if (!taban) continue;
    const g: SilahGirdisi = { name: taban, esya: it.name, ...silahFarki(it) };
    // Aynı tabandan düz silahın önüne (varsayılan silah seçimleri büyülü olanı bulur), yoksa sona.
    const i = list.findIndex((w) => w.name === taban && !w.esya);
    if (i < 0) sona.unshift(g); else list.splice(i, 0, g);
  }
  list.push(...sona);
  out.weapons = list;
  return out;
}

/** Girdinin adı (yan el, pact silahı ve Mühür Taşı bağı bu adla). */
export const girdiAdi = (w: SilahGirdisi): string => w.esya ?? w.name;
/** Karakterin elindeki silahlar: düz ve büyülü (görünümden). */
export const silahGirdileri = (s: CharacterSheet): SilahGirdisi[] => kusanmaGorunumu(s).weapons ?? [];
/** Giyilen büyülü zırh ve tutulan büyülü kalkan. */
export function giyilenler(s: CharacterSheet): { zirh?: Item; kalkan?: Item; kol?: Item } {
  const v = kusanmaGorunumu(s);
  const bul = (t: KusanmaTuru) => v.itemNames.map(esyaOf).find((i) => kusanmaTuru(i) === t);
  const zirh = bul('zirh'), kalkan = bul('kalkan'), kol = bul('kol');
  return { ...(zirh ? { zirh } : {}), ...(kalkan ? { kalkan } : {}), ...(kol ? { kol } : {}) };
}

/** Kart satırları: giyilen zırh, düz kalkan, eldeki silahlar (görünen adlarıyla), kalan eşyalar ve çanta. */
export function kusanilanlar(s: CharacterSheet): { armor: string; shield: boolean; weapons: string[]; items: string[] } {
  const v = kusanmaGorunumu(s), g = giyilenler(s);
  return {
    armor: g.zirh ? kusanmaAdi(g.zirh, v.armorName) : v.armorName, shield: v.shield && !g.kalkan,
    weapons: (v.weapons ?? []).map((w) => { const it = w.esya ? esyaOf(w.esya) : undefined; return it ? kusanmaAdi(it, w.name) : w.enchant ? `${w.name} +${w.enchant}` : w.name; }),
    items: [...v.itemNames.filter((n) => n !== g.zirh?.name && !v.weapons?.some((w) => w.esya === n)), ...(v.canta ?? [])],
  };
}

// ---------------------------------------------------------------- ağırlık

const agirlikOf = (ad: string, s: Pick<CharacterSheet, 'esyaTaban'>): number => {
  const it = esyaOf(ad), t = kusanmaTuru(it);
  if (it && !t) return it.weight ?? 0;
  if (it?.weight) return it.weight;
  if (it && t === 'kalkan') return tasima.shieldLb;
  const n = it ? esyaTabani(s, it) : ad;
  return armor.find((a) => a.name === n)?.weight ?? weapons.find((w) => w.name === n)?.weight ?? 0;
};

/** Taşınan ağırlık: her zırh, silah ve eşya bir kez (büyülünün kendi ağırlığı, yoksa tabanınki) ve çanta. */
export function kusanmaAgirlik(raw: object): number | null {
  const r = raw as CharacterSheet;
  if (r.kusanmaKapali || !r.baseScores || !r.itemNames || (!r.canta?.length && !r.itemNames.some(kusanmaTuruAd))) return null;
  const s = kusanmaGorunumu(r), g = giyilenler(r);
  const ads = [...s.itemNames, ...(s.canta ?? []), ...(g.zirh ? [] : [s.armorName]), ...(s.weapons ?? []).filter((w) => !w.esya).map((w) => w.name)];
  return ads.reduce((n, ad) => n + agirlikOf(ad, s), s.shield && !g.kalkan ? tasima.shieldLb : 0);
}

// ---------------------------------------------------------------- Mühür Taşı yuvası

/**
 * PR 2 (kullanıcı kararı): yuvası artık giyilmeyen Mühür Taşı silinmez, çantaya döner (eşya adıyla). Taş zaten taşınıyorsa ya da
 * başka yuvada takılıysa ikinci kopya olmaz. Değişiklik yoksa aynı nesne.
 */
export function yuvaDuzelt(s: CharacterSheet): { sheet: CharacterSheet; taslar: string[] } {
  const acikta = s.yuvalar ? socketImpl()?.orphanStones(s) ?? [] : [];
  if (!acikta.length) return { sheet: s, taslar: [] };
  const yuvalar = Object.fromEntries(Object.entries(s.yuvalar ?? {}).filter(([k]) => !acikta.some((x) => x.key === k)));
  const takili = new Set(Object.values(yuvalar).flat());
  const taslar = [...new Set(acikta.flatMap((x) => x.stones))].filter((id) => !takili.has(id)).map((id) => items.find((i) => i.id === id)?.name).filter((n): n is string => !!n);
  const yeni = taslar.filter((n) => !s.itemNames.includes(n) && !s.canta?.includes(n));
  const { yuvalar: _y, ...rest } = s;
  return { sheet: { ...rest, ...(Object.keys(yuvalar).length ? { yuvalar } : {}), ...(yeni.length ? { canta: [...(s.canta ?? []), ...yeni] } : {}) }, taslar };
}
const oturt = (s: CharacterSheet): CharacterSheet => yuvaDuzelt(s).sheet;

// ---------------------------------------------------------------- kuşan, çıkar, ekle, sil

/** Oluşturucu yaması: kuşanma işlemlerinin değiştirdiği alanlar (kalkan alan da `undefined` olarak gider). */
export const kusanmaYamasi = (s: CharacterSheet): Partial<CharacterSheet> => ({ itemNames: s.itemNames, armorName: s.armorName, shield: s.shield, weapons: s.weapons,
  offHand: s.offHand, pactWeapon: s.pactWeapon, silahBagi: s.silahBagi, canta: s.canta, esyaTaban: s.esyaTaban, kusanma: s.kusanma, yuvalar: s.yuvalar });

/** Çantadan bir tane çıkarır. */
const cantadan = (s: CharacterSheet, ad: string): CharacterSheet => {
  const i = s.canta?.indexOf(ad) ?? -1;
  if (i < 0) return s;
  const canta = (s.canta ?? []).filter((_, k) => k !== i);
  const { canta: _c, ...rest } = s;
  return canta.length ? { ...rest, canta } : rest;
};
const cantaya = (s: CharacterSheet, ad: string): CharacterSheet => ({ ...s, canta: [...(s.canta ?? []), ad] });

/** Silahın bu karakterdeki beklenen hasarı (öneri sırası): zar ortalaması + yetenek; ustalığı seçili silah önde. */
function silahPuani(s: CharacterSheet, w: Weapon): number {
  const sc = finalScores(s), m = (a: 'str' | 'dex') => Math.floor((sc[a] - 10) / 2);
  const z = /^(\d+)d(\d+)/.exec(w.damage);
  return (z ? Number(z[1]) * (Number(z[2]) + 1) / 2 : 1) + (w.finesse ? Math.max(m('str'), m('dex')) : w.ranged ? m('dex') : m('str')) + (s.weaponMasteries?.includes(w.id) ? 100 : 0);
}

/** Tabanı seçilen eşya için öneri: elindeki uygun düz silah ya da üstündeki zırh; yoksa yetkin olunanların en iyisi. */
export function onerilenTaban(raw: CharacterSheet, it: Item): string | null {
  const s = eskidenKusan(raw).sheet, ad = tabanAdaylari(it), sec = esyaTabani(s, it);
  if (sec || !ad.length) return sec;
  if (kusanmaTuru(it) === 'zirh') {
    if (ad.includes(s.armorName)) return s.armorName;
    return enIyiZirh({ ...s, itemNames: s.itemNames.filter((n) => kusanmaTuruAd(n) !== 'zirh') }, [{ it, tabanlar: ad }])?.taban ?? ad[0] ?? null;
  }
  const elde = (s.weapons ?? []).find((w) => ad.includes(w.name));
  if (elde) return elde.name;
  const list = ad.map((n) => weapons.find((w) => w.name === n) as Weapon);
  const ok = list.filter((w) => esyaYetkin(s, it, w) && !(s.shield && w.twoHanded));
  return (ok.length ? ok : list).reduce((a, b) => (silahPuani(s, b) > silahPuani(s, a) ? b : a)).name;
}

/**
 * Eşyayı kuşanır (çantadaysa oradan alır): silah ele, zırh ve kalkan öncekinin yerine. Yerinden çıkan büyülü zırh ya da kalkan çantaya;
 * `duzSakla` verilirse düz zırh da. Zırh, silah ve kalkan olmayan eşya yalnız takılır.
 */
export const kusan = (raw: CharacterSheet, ad: string, sec: { taban?: string; duzSakla?: boolean } = {}): CharacterSheet => oturt(kusan0(raw, ad, sec));
function kusan0(raw: CharacterSheet, ad: string, sec: { taban?: string; duzSakla?: boolean }): CharacterSheet {
  let s = cantadan(eskidenKusan(raw).sheet, ad);
  const it = esyaOf(ad);
  if (!it) {
    // Çantadaki düz zırh, silah ya da kalkan.
    if (ad === 'Shield') return { ...(({ offHand: _o, ...r }) => r)(cikarTur(cikarTur(s, 'kol'), 'kalkan')), shield: true };
    if (armor.some((a) => a.name === ad)) { s = cikarTur(s, 'zirh'); return { ...(s.armorName !== ZIRHSIZ && sec.duzSakla ? cantaya(s, s.armorName) : s), armorName: ad }; }
    return (s.weapons ?? []).some((w) => w.name === ad) ? s : { ...s, weapons: [...(s.weapons ?? []), { name: ad }] };
  }
  const t = kusanmaTuru(it);
  if (s.itemNames.includes(ad) && !sec.taban) return s;
  if (t) s = { ...s, kusanma: 1 };
  const taban = t ? (sec.taban && tabanAdaylari(it).includes(sec.taban) ? sec.taban : onerilenTaban(s, it)) : null;
  if (taban && tabanAdaylari(it).length > 1) s = { ...s, esyaTaban: { ...s.esyaTaban, [ad]: taban } };
  if (t === 'zirh') {
    if (!s.itemNames.includes(ad)) {
      const eskiBuyulu = !!giyilenler(s).zirh;
      s = cikarTur(s, 'zirh');
      if (!eskiBuyulu && sec.duzSakla && s.armorName !== ZIRHSIZ) s = cantaya(s, s.armorName);
    }
    s = { ...s, armorName: taban ?? s.armorName };
  }
  if (t === 'kalkan') {
    const duz = !!s.shield && !giyilenler(s).kalkan && sec.duzSakla;
    const { offHand: _o, ...rest } = cikarTur(cikarTur(s, 'kol'), 'kalkan');
    s = { ...(duz ? cantaya(rest, 'Shield') : rest), shield: true };
  }
  if (t === 'kol') {
    const duz = !!s.shield && !giyilenler(s).kalkan && sec.duzSakla, bos = cikarTur(cikarTur(s, 'kalkan'), 'kol');
    s = duz ? cantaya(bos, 'Shield') : bos;
  }
  // TAS-VE-DORT-YER: ana ve yan silah yerinde tek aile eşyası: öncekisi (başka aile ya da evre) çantaya.
  if (it.yer && it.yer !== 'kalkan') s = s.itemNames.filter((n) => n !== ad && esyaOf(n)?.yer === it.yer).reduce(cikar0, s);
  if (t === 'silah' && s.offHand && s.offHand !== ad) {
    const w = weapons.find((x) => x.name === taban);
    if ((w?.twoHanded && !w.ranged) || silahFarki(it).ikiEl) { const { offHand: _o, ...rest } = s; s = rest; }
  }
  return s.itemNames.includes(ad) ? s : { ...s, itemNames: [...s.itemNames, ad] };
}

/** Giyilen büyülü zırhı, tutulan büyülü kalkanı ya da kol kalkanını çantaya koyar (zırhsız / kalkansız kalır). */
function cikarTur(s: CharacterSheet, t: 'zirh' | 'kalkan' | 'kol'): CharacterSheet {
  const ads = s.itemNames.filter((n) => kusanmaTuruAd(n) === t);
  const out = ads.reduce(cantaya, { ...s, itemNames: without(s.itemNames, ads) });
  if (t === 'kol') return ads.length ? out : s;
  return t === 'zirh' ? (ads.length ? { ...out, armorName: ZIRHSIZ } : out) : { ...out, shield: false };
}

const birak = (s: CharacterSheet, ad: string): CharacterSheet => {
  const out = { ...s, itemNames: s.itemNames.filter((n) => n !== ad) };
  if (out.offHand === ad) delete out.offHand;
  if (out.pactWeapon === ad) delete out.pactWeapon;
  return out;
};

/** Kalkan tutarken kullanılamayan (Two-Handed) eldeki silahlar; Lance binekte tek elle olduğundan sayılmaz. */
export const ikiElliler = (s: CharacterSheet): string[] => silahGirdileri(s)
  .filter((x) => { const w = weapons.find((y) => y.name === x.name); return !!(w?.twoHanded || x.ikiEl) && !w?.twoHandedUnlessMounted; }).map(girdiAdi);
/** Görev ALT-SINIF-ESYA: `eski` hâlden `yeni`ye geçerken kalkan alındıysa iki elli silahlar çantaya konur (kullanıcı kararı: tek dokunuş). */
export function kalkanaYerAc(eski: CharacterSheet, yeni0: CharacterSheet): { sheet: CharacterSheet; birakilan: string[] } {
  // Kalkan düğmesiyle alınan düz kalkan da kol kalkanını çantaya yollar.
  const yeni = yeni0.shield ? cikarTur(yeni0, 'kol') : yeni0;
  const birakilan = !kusanmaGorunumu(eski).shield && kusanmaGorunumu(yeni).shield ? ikiElliler(yeni) : [];
  return { sheet: birakilan.reduce(cikar, yeni), birakilan };
}
/** Karakter kartında ve Akın'da kuşan / çıkar: düz zırh da çantada saklanır, kalkan alınca iki elli silah bırakılır. */
export const kusanmaIsle = (s: CharacterSheet, ad: string, giy: boolean): CharacterSheet => (giy ? kalkanaYerAc(s, kusan(s, ad, { duzSakla: true })).sheet : cikar(s, ad));

/** Kuşanılan silahı, zırhı ya da kalkanı çantaya koyar. Düz zırh ve silah da ad ile. */
export const cikar = (raw: CharacterSheet, ad: string): CharacterSheet => oturt(cikar0(raw, ad));
function cikar0(raw: CharacterSheet, ad: string): CharacterSheet {
  const s = eskidenKusan(raw).sheet, t = kusanmaTuruAd(ad);
  if (t === 'zirh' || t === 'kalkan' || t === 'kol') return s.itemNames.includes(ad) ? cikarTur(s, t) : s;
  if (t === 'silah' || t === 'odak' || t === 'eldiven') return s.itemNames.includes(ad) ? cantaya(birak(s, ad), ad) : s;
  if (ad === s.armorName && ad !== ZIRHSIZ) return cantaya({ ...s, armorName: ZIRHSIZ }, ad);
  if (ad === 'Shield' && s.shield) return cantaya({ ...s, shield: false }, ad);
  if ((s.weapons ?? []).some((w) => w.name === ad)) return cantaya({ ...birak(s, ad), weapons: (s.weapons ?? []).filter((w) => w.name !== ad) }, ad);
  return s;
}

/** Eşyayı karakterden bütünüyle çıkarır (kuşanılan ya da çantadaki). */
export const esyaSil = (raw: CharacterSheet, ad: string): CharacterSheet => oturt(esyaSil0(raw, ad));
function esyaSil0(raw: CharacterSheet, ad: string): CharacterSheet {
  let s = eskidenKusan(raw).sheet;
  if (s.itemNames.includes(ad)) {
    const t = kusanmaTuruAd(ad);
    s = birak(s, ad);
    // Çantada düz zırh ya da kalkan varsa yeniden kuşanılır.
    if (t === 'zirh') { s = { ...s, armorName: ZIRHSIZ }; const duz = s.canta?.find((n) => armor.some((a) => a.name === n)); if (duz) s = kusan0(s, duz, {}); }
    if (t === 'kalkan') s = s.canta?.includes('Shield') ? kusan0({ ...s, shield: false }, 'Shield', {}) : { ...s, shield: false };
  } else s = cantadan(s, ad);
  const { [ad]: _t, ...taban } = s.esyaTaban ?? {};
  if (s.esyaTaban && ad in s.esyaTaban) { const { esyaTaban: _e, ...rest } = s; s = Object.keys(taban).length ? { ...rest, esyaTaban: taban } : rest; }
  return s;
}

/** Kuşanınca işe yarar mı: silahta yetkinlik, zırhta eğitim ve AC düşmemesi, kalkanda eğitim ve boş el. */
export function kusanmaUygun(raw: CharacterSheet, it: Item): boolean {
  const s = eskidenKusan(raw).sheet, t = kusanmaTuru(it);
  // Koşullu eşyanın (Pakt Kılıcı) koşulu tutuyorsa yetkinliği de verir (Pact of the Blade).
  const kosullu = !!it.uyumKosul && !takmaEngeli(s, it);
  if (t === 'silah') return tabanAdaylari(it).some((n) => { const w = weapons.find((x) => x.name === n) as Weapon; return (kosullu || esyaYetkin(s, it, w)) && !(kusanmaGorunumu(s).shield && w.twoHanded && !w.twoHandedUnlessMounted); });
  if (t === 'kalkan') return sheetArmorProficient(s, 'shield') && (!!s.shield || (!s.offHand && !ikiElliVar(kusanmaGorunumu(s))));
  if (t === 'kol') return !kusanmaGorunumu(s).shield;
  if (t === 'odak' || t === 'eldiven') return true;
  if (t !== 'zirh') return true;
  const best = enIyiZirh({ ...s, itemNames: s.itemNames.filter((n) => kusanmaTuruAd(n) !== 'zirh') }, [{ it, tabanlar: tabanAdaylari(it) }]);
  return !!best && best.ac >= deriveStats(s).ac;
}

/** Kazanılan eşya (Akın ödülü): işe yarıyorsa kuşanılır (üstündeki düz zırh da saklanır), yoksa çantaya. */
export function esyaKazan(raw: CharacterSheet, ad: string, taban?: string): CharacterSheet {
  const it = esyaOf(ad);
  if (!it || !kusanmaTuru(it)) return { ...raw, itemNames: [...raw.itemNames, ad] };
  // TAS-VE-DORT-YER: aynı taş yerinde daha yüksek evreli aile eşyası varsa yeni gelen çantaya.
  const yerinde = it.yer ? eskidenKusan(raw).sheet.itemNames.some((n) => { const x = esyaOf(n); return x?.yer === it.yer && (x?.evre ?? 0) > (it.evre ?? 0); }) : false;
  if (!yerinde && !takmaEngeli(raw, it) && kusanmaUygun(raw, it)) return kusan(raw, ad, { duzSakla: true, ...(taban ? { taban } : {}) });
  const s = eskidenKusan(raw).sheet;
  return cantaya({ ...s, kusanma: 1, ...(taban ? { esyaTaban: { ...s.esyaTaban, [ad]: taban } } : {}) }, ad);
}

/** HEX-TAKIM D: kuşanılan ama sınıf kilidi tutmayan aile silahı çantaya döner (oluşturucu; silinmez). Değişiklik yoksa aynı nesne. */
export const kilitliyiCantaya = (s: CharacterSheet): CharacterSheet => {
  const kilitli = s.itemNames.filter((n) => { const it = esyaOf(n); return !!it?.uyumSinif && !!sinifKilidi(s, it); });
  return kilitli.reduce(cikar, s);
};

/** Karakterde bu eşya var mı (kuşanılan ya da çantada). */
export const esyasiVar = (s: Pick<CharacterSheet, 'itemNames' | 'canta'>, ad: string): boolean => s.itemNames.includes(ad) || !!s.canta?.includes(ad);

/** Tabanı seçilmemiş kuşanılan eşyalar (oluşturucu sorunu). */
export const tabansizlar = (s: CharacterSheet): Item[] => eskidenKusan(s).sheet.itemNames.map(esyaOf)
  .filter((i): i is Item => { const t = kusanmaTuru(i); return (t === 'silah' || t === 'zirh') && !esyaTabani(s, i as Item); });

// ---------------------------------------------------------------- arayüz okumaları (saf)

/** Ada göre eşya (kart, liste ve ikonlar için). */
export const kusanmaEsyasi = (ad: string): Item | undefined => { const i = esyaOf(ad); return kusanmaTuru(i) ? i : undefined; };
/** Büyülü silah süzgecinin taban türleri (kılıç, balta, yay…). */
export const TABAN_GRUPLARI = Object.keys(D.tabanGrubu);
/** Eşya bu taban türünden olabilir mi (tabanı seçilen eşya her uygun türde). */
export const tabanGrubunda = (it: Item, grup: string): boolean => tabanAdaylari(it).some((n) => D.tabanGrubu[grup]?.includes(weapons.find((w) => w.name === n)?.id ?? ''));

/** Büyülü zırhın kartı: tabanın satırı, AC'si eşyanın bonusuyla. */
export function zirhKarti(it: Item, taban: string): (typeof armor)[number] | null {
  const a = armor.find((x) => x.name === taban);
  if (!a) return null;
  const { strength: _g, ...gucsuz } = a;
  return { ...(D.muaf[it.id]?.guc ? gucsuz : a), baseAc: a.baseAc + (it.effects.armorAcBonus ?? 0) + (it.effects.acBonus ?? 0) };
}
/** Büyülü kalkanın toplam AC'si (kalkanın +2'si dahil). */
export const kalkanAc = (it: Item): number => 2 + (it.effects.shieldAcBonus ?? 0) + (it.effects.acBonus ?? 0);
/** Bu zırh eğitim istemez mi (kart satırı). */
export const egitimIstemez = (it: Item): boolean => !!D.muaf[it.id]?.egitim;
/** HEX-TAKIM D, "Kullanabildiklerim": engeli yok, yetkinliği ve giyme şartı tutuyor (uyum hakkı ayrı). `engel` verilirse o sayılır. */
export const kullanabilir = (s: CharacterSheet, it: Item, engelli = !!takmaEngeli(s, it)): boolean => !engelli && kusanmaYetkin(s, it) && (!it.requires || requirementMet(it, bareScores(s)));
/** Eşyanın eğitimi ya da yetkinliği var mı (tabanlarından biri yeter; liste süzgeci). */
export function kusanmaYetkin(s: CharacterSheet, it: Item): boolean {
  const t = kusanmaTuru(it);
  if (t === 'kol' || t === 'odak' || t === 'eldiven') return true;
  if (t === 'kalkan') return sheetArmorProficient(s, 'shield');
  if (t === 'zirh') return tabanAdaylari(it).some((n) => egitimli(s, it, n));
  return tabanAdaylari(it).some((n) => { const w = weapons.find((x) => x.name === n); return !!w && esyaYetkin(s, it, w); });
}
/** Kuşanınca uyum sınırı aşılır mı (yerinden çıkanın uyumu boşalır). */
export function uyumDolu(raw: CharacterSheet, ad: string): boolean {
  if (!esyaOf(ad)?.attunement) return false;
  const s = eskidenKusan(raw).sheet;
  const yeni = kusan(s, ad);
  return !s.itemNames.includes(ad) && attunementCount(yeni.itemNames, yeni) > maxAttuned(s);
}

/** Kart satırı: kuşanılan ya da çantadaki tek parça. `id` ikon kimliği (`public/esya/kucuk/<id>.webp`). */
export interface KusanmaSatiri { ad: string; gorunen: string; id: string; tur: KusanmaTuru | 'tas'; taban: string | null; it?: Item; /** Katlanır Kalkan çantada: kapalı çizim. */ kapali?: true }
const kimlik = (ad: string): string => weapons.find((w) => w.name === ad)?.id ?? ad.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const satir = (ad: string, s: Pick<CharacterSheet, 'esyaTaban'>): KusanmaSatiri | null => {
  const it = kusanmaEsyasi(ad);
  if (it) { const taban = esyaTabani(s, it); return { ad, gorunen: kusanmaAdi(it, taban), id: it.id, tur: kusanmaTuru(it) as KusanmaTuru, taban, it }; }
  // Yuvasından dönen Mühür Taşı (kuşanılmaz; oluşturucunun "Yuvalar" katından takılır).
  const tas = esyaOf(ad);
  if (tas && socketImpl()?.isStone(tas.id)) return { ad, gorunen: ad, id: tas.id, tur: 'tas', taban: null };
  if (ad === 'Shield') return { ad, gorunen: ad, id: 'shield', tur: 'kalkan', taban: null };
  if (armor.some((a) => a.name === ad)) return { ad, gorunen: ad, id: kimlik(ad), tur: 'zirh', taban: ad };
  return weapons.some((w) => w.name === ad) ? { ad, gorunen: ad, id: kimlik(ad), tur: 'silah', taban: ad } : null;
};
/** Karakterin kuşandıkları (zırh, kalkan, silahlar) ve çantadakiler; kart, Akın ve oluşturucu bunu çizer. */
export function kusanmaSatirlari(raw: CharacterSheet): { ustunde: KusanmaSatiri[]; canta: KusanmaSatiri[] } {
  const s = kusanmaGorunumu(raw), g = giyilenler(raw);
  const ads = [g.zirh?.name ?? (s.armorName === ZIRHSIZ ? null : s.armorName), g.kalkan?.name ?? g.kol?.name ?? (s.shield ? 'Shield' : null), ...(s.weapons ?? []).map(girdiAdi), ...s.itemNames.filter((n) => { const it = esyaOf(n); return it?.odak || it?.eldiven; })];
  const f = (l: Array<string | null>) => l.flatMap((n) => { const x = n ? satir(n, s) : null; return x ? [x] : []; });
  return { ustunde: f(ads), canta: f(s.canta ?? []).map((x) => (x.tur === 'kol' ? { ...x, kapali: true as const } : x)) };
}
