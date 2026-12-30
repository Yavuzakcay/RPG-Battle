import { setSocketImpl } from '../rules/socketHook';
import { setKusanmaImpl } from '../rules/kusanmaHook';
import racesJson from '../../data/races.json';
import classesJson from '../../data/classes.json';
import armorJson from '../../data/armor.json';
import weaponsJson from '../../data/weapons.json';
import itemsJson from '../../data/items.json';
import environmentsJson from '../../data/environments.json';
import spellSlotsJson from '../../data/spell-slots.json';
import conditionsJson from '../../data/conditions.json';
import { betimlemeOf, descriptionShown, type Lang, type SpellDescriptions } from './betimleme';
import { dilEkiAyarla, getLang } from '../i18n/dil';
import { setMcImpl } from '../rules/mcHook';
import type {
  Armor, CharacterClass, ClassMechanics, ClassProgression, ConditionList, Environment, Item, KatalogOzellik, Monster, Race, Spell, SpellSlotTables, SrdFeat, SrdMastery, SrdWeapon, SubclassDef, Weapon,
} from './types';

export * from './types';

export const races = racesJson as Race[];
export const classes = classesJson as CharacterClass[];
/** Zırhlar (kalkan kaydı hariç; Görev TE99: kalkan `data/armor.json`'da `type: shield`, `SHIELD`). */
export const armor = (armorJson as Array<Omit<Armor, 'type'> & { type: string }>).filter((a) => a.type !== 'shield') as Armor[];
/** Görev TE99 (K-Z3): kalkanın verisi (SRD 5.2.1 s. 92 Shield: +2 AC, 6 lb); davranış eskisiyle aynı. */
export const SHIELD = (armorJson as Array<{ type: string; baseAc: number; weight?: number }>).find((a) => a.type === 'shield') ?? { type: 'shield', baseAc: 2, weight: 6 };
export const weapons = weaponsJson as Weapon[];
/** Görev KANCA-122 C: silah edinilebilir mi (`gizli` değil). Seçim listeleri bununla süzer; arama/çizim bütün listeyi kullanır. */
export const obtainable = (w: Pick<Weapon, 'gizli'> | undefined): boolean => !!w && !w.gizli;
/**
 * Büyüler: Kuyruk K57'den beri 0–3. seviye de (`data/spells.json`, ~120 kB) `loadClassData()` ile gelir (ana parça
 * bütçesi); 4.–5. (Kuyruk 40) ve 6.–9. seviye (Kuyruk 19) ardından. Dizi aynı nesnedir, yüklenince içi dolar. Giriş ekranı
 * büyü okumaz; karakter, Game Master ve savaş ekranları sınıf verisini bekler (`App.tsx` `useClassData`).
 */
export const spells: Spell[] = [];
/** Görev YZ-DUVAR-ZAMAN (hız): `spells.find` yerine dizin (ilk eşleşen kayıt; dizi dolunca ya da değişince yeniden kurulur). */
let dizin: { n: number; son: Spell | undefined; ad: Map<string, Spell>; kimlik: Map<string, Spell> } | null = null;
function buyuDizini() {
  const son = spells[spells.length - 1];
  if (dizin && dizin.n === spells.length && dizin.son === son) return dizin;
  const ad = new Map<string, Spell>();
  const kimlik = new Map<string, Spell>();
  for (const s of spells) { if (!ad.has(s.name)) ad.set(s.name, s); if (!kimlik.has(s.id)) kimlik.set(s.id, s); }
  dizin = { n: spells.length, son, ad, kimlik };
  return dizin;
}
export const buyuAdiyla = (name: string | undefined): Spell | undefined => (name === undefined ? undefined : buyuDizini().ad.get(name));
export const buyuKimlikle = (id: string | undefined): Spell | undefined => (id === undefined ? undefined : buyuDizini().kimlik.get(id));
export const items = itemsJson as Item[];
/**
 * Görev KATALOG-1: sihirli eşya mı (SRD büyülü eşya kaydı ya da özgün katalog eşyası). `Item.srd` artık isteğe bağlı;
 * `srd.startsWith('magic-items')` yerine bu sorgu kullanılır.
 */
export const isMagicItem = (i: Pick<Item, 'srd' | 'kaynak' | 'katalog'>): boolean => !!i.srd?.startsWith('magic-items') || (i.kaynak === 'katalog-1' && i.katalog?.tur !== 'calgi');
export const environments = environmentsJson as Environment[];
/**
 * Canavarlar (330 kayıt, ~480 KB) açılışta yüklenmez: `loadMonsters()` dinamik import ile doldurur.
 * Liste aynı dizi nesnesidir (yüklenince içi dolar); yüklenmeden `getMonster` "yüklenmedi" hatası verir.
 */
export const monsters: Monster[] = [];
/** KATALOG-1 F: özgün katalog canavarları (Mühür Ruhu bossları ve evrimleri; `data/bosslar-muhur.json`), `loadMonsters` doldurur. */
export const katalogMonsters: Monster[] = [];
/** KATALOG-F2: Kadim Yaratıklar ve mücevher ejderhaları (`data/canavarlar-kadim.json`), `katalogMonsters` içinde `kaynak: katalog-f2`. */
export const KADIM_KAYNAK = 'katalog-f2';
export const kadimMonsters = (): Monster[] => katalogMonsters.filter((m) => m.kaynak === KADIM_KAYNAK);
/** KATALOG-1 F: Mühür Ruhu kayıtlarının `kaynak` değeri (`data/bosslar-muhur.json`); Dungeondex'te görünür (KATALOG-DEX-DENGE-HAZIRLIK). */
export const MUHUR_KAYNAK = 'katalog-1';
export const muhurMonsters = (): Monster[] => katalogMonsters.filter((m) => m.kaynak === MUHUR_KAYNAK);
/** Görev KESIM-VE-EKLEME: yeni yaratıklar (`data/canavarlar-yeni.json`, `scripts/yeni-canavarlar.mjs`) ve füzyon hayvanlar (`data/canavarlar-fuzyon.json`). */
export const YENI_KAYNAK = 'yeni-1';
export const FUZYON_KAYNAK = 'fuzyon';
/** Görev CUGGUL-KAYIT: 9 kabile × 4 hâl (`data/canavarlar-cuggul.json`, `scripts/cuggul-canavarlar.mjs`). */
export const CUGGUL_KAYNAK = 'cuggul';
/** Görev MALEK-CAGIRMA: çekirdekten doğan yaratıklar (`data/canavarlar-cekirdek.json`); yalnız boss çağırmasıyla savaşa girer, seçicide yok. */
export const CEKIRDEK_KAYNAK = 'cekirdek';
/**
 * Görev FUZYON-EK-4: füzyon sayılan yeni yaratıklar (`data/canavarlar-yeni.json` `ebeveyn`; `loadMonsters` doldurur). Yalnız görünüm:
 * kaydın `kaynak`ı, türü ve statları aynı; motor ve biçim havuzu (`battle/fuzyonBicim.ts`) `FUZYON_KAYNAK`'a bakar, bunu okumaz.
 */
export const fuzyonEk = new Set<string>();
/** Füzyon hayvanların TR/EN adı (`data/canavarlar-fuzyon.json` `adlar`); biçim seçicide arama ve Türkçe ad. `loadMonsters` doldurur. */
export const fuzyonAdlari = new Map<string, { tr: string; en: string }>();
/** Aynı yaratığın yaş evreleri (`data/canavarlar-fuzyon.json` `aile`): kimlik → ailenin adı, evre sırası ve evre adı; düdük penceresi yan yana gösterir. */
export const canavarAileleri = new Map<string, { id: string; tr: string; en: string; sira: number; evre: { tr: string; en: string } }>();
/** Game Master seçicisinin "Füzyon" katı ve Dungeondex'in Füzyon sekmesi için tek işaret: füzyon hayvanlar + `fuzyonEk`. */
export const isFusionMonster = (m: Monster): boolean => m.kaynak === FUZYON_KAYNAK || fuzyonEk.has(m.id);
export const yeniMonsters = (): Monster[] => katalogMonsters.filter((m) => m.kaynak === YENI_KAYNAK);
export const fuzyonMonsters = (): Monster[] => katalogMonsters.filter((m) => m.kaynak === FUZYON_KAYNAK);
export const cuggulMonsters = (): Monster[] => katalogMonsters.filter((m) => m.kaynak === CUGGUL_KAYNAK);
/** SECICI-BOSS-GORUNUR: Mühür Ruhu, taş ejderhası ve Kadim kayıtları (59); seçicide kendi katında, ortamı olmadığı için her haritada. */
export const isBossKatalogMonster = (m: Monster): boolean => m.kaynak === MUHUR_KAYNAK || m.kaynak === KADIM_KAYNAK;
/** Game Master düşman seçicisinde SRD listesinin yanında görünen katalog canavarları (yeni yaratıklar, füzyonlar, Mühür/taş ejderhası/Kadim). */
export const selectableKatalogMonsters = (): Monster[] => katalogMonsters.filter((m) => m.kaynak === YENI_KAYNAK || m.kaynak === FUZYON_KAYNAK || m.kaynak === CUGGUL_KAYNAK || isBossKatalogMonster(m));
/**
 * Görev KESIM-VE-EKLEME: seçilebilir katalog canavarlarının grubu (tema) ve ortamı (harita kimlikleri); `data/monster-ortamlari.json`
 * ile aynı biçim. `loadMonsters` doldurur; `data/monsterEnv.ts` `monsterEnv`/`fitsMap` SRD tablosunda olmayan kimliği buradan okur.
 */
export const katalogEnvs = new Map<string, { id: string; ad: string; cr: string; crSayi: number; tema: string; ortam: string[] }>();
/** Aynı yaratığın yalnız çizimi farklı ikiz kaydı (`data/canavarlar-kadim.json` `dexGizli`): listelerde gösterilmez, kaydı ve eski savaşları çalışır. */
export const gizliIkizler = new Set<string>();
/** Görev KESIM-VE-EKLEME D: boss giriş kartı görseli (canavar kimliği → `public/` yolu; ek canavar dosyalarının `giris` alanı), `loadMonsters` doldurur. */
export const bossGiris = new Map<string, string>();
/**
 * Canavar saldırı ek etkileri (`data/attack-riders.json`, battle/riders.ts okur). Yalnızca canavarlarla
 * birlikte gerekir; aynı tembel yüklemede doldurulur.
 */
export const attackRiders: Record<string, unknown> = {};
/** Kuyruk 19: SRD canavar büyüleri (`data/canavar-buyuleri.json`, betik üretir); canavarlarla birlikte yüklenir. */
export const monsterSpells: Record<string, unknown> = {};
/** Görev MONSTER-BOSS-DENGE: değişen katalog bosslarının 119 ve altındaki kaydı ve efsanevi eylemleri (`data/boss-denge-eski.json`; `battle/bossDenge.ts`). */
export const bossDengeEski: { canavarlar: Record<string, Monster>; efsanevi: Record<string, unknown> } = { canavarlar: {}, efsanevi: {} };
/** Görev GEM-TAM Faz 1: 20 taş ejderhanın 131 ve altındaki kaydı ve efsanevi eylemleri (`data/gem-tam-eski.json`; `battle/gemTamEski.ts`). */
export const gemTamEski: { canavarlar: Record<string, Monster>; efsanevi: Record<string, unknown> } = { canavarlar: {}, efsanevi: {} };
let monstersLoading: Promise<Monster[]> | null = null;
export const monstersLoaded = () => monsters.length > 0;
export function loadMonsters(): Promise<Monster[]> {
  monstersLoading ??= Promise.all([import('../../data/monsters.json'), import('../../data/attack-riders.json'), import('../../data/canavar-buyuleri.json'), import('../../data/bosslar-muhur.json'),
    import('../../data/canavarlar-kadim.json'), import('../../data/boss-denge-eski.json'), import('../../data/canavarlar-yeni.json'),
    import('../../data/canavarlar-fuzyon.json'), import('../../data/gem-tam-eski.json'), import('../../data/canavarlar-cuggul.json'), import('../../data/canavarlar-cekirdek.json')]).then(([m, r, sp, k, kd, be, yn, fz, ge, cg, ck]) => {
    Object.assign(gemTamEski, { canavarlar: (ge.default as unknown as typeof gemTamEski).canavarlar, efsanevi: (ge.default as unknown as typeof gemTamEski).efsanevi });
    Object.assign(bossDengeEski, { canavarlar: (be.default as unknown as typeof bossDengeEski).canavarlar, efsanevi: (be.default as unknown as typeof bossDengeEski).efsanevi });
    if (monsters.length === 0) monsters.push(...(m.default as Monster[]));
    Object.assign(monsterSpells, sp.default);
    Object.assign(attackRiders, (r.default as { attacks: Record<string, unknown> }).attacks);
    // KATALOG-1 F: Mühür Ruhu katalog canavarları ayrı dizide (SRD listesi 330 kalır); saldırı ekleri ortak tabloya.
    // KATALOG-F2: Kadim Yaratıklar ve mücevher ejderhaları da aynı dizide (`data/canavarlar-kadim.json`, `kaynak: katalog-f2`).
    if (katalogMonsters.length === 0) {
      // Görev KESIM-VE-EKLEME: yeni yaratıklar (`kaynak: yeni-1`) da aynı dizide; grup ve ortamları `katalogEnvs`'e.
      // Füzyon hayvanlar (`kaynak: fuzyon`, `data/canavarlar-fuzyon.json`) da; grupları "Füzyon".
      type Ek = { canavarlar: Monster[]; yer: Record<string, { tema: string; ortam: string[] }>; giris?: Record<string, string>; ebeveyn?: Record<string, unknown> };
      const ekler = [yn.default as unknown as Ek, fz.default as unknown as Ek, cg.default as unknown as Ek, ck.default as unknown as Ek];
      for (const id of Object.keys(ekler[0]!.ebeveyn ?? {})) fuzyonEk.add(id);
      for (const [id, ad] of Object.entries((fz.default as unknown as { adlar: Record<string, { tr: string; en: string }> }).adlar)) fuzyonAdlari.set(id, ad);
      // Görev BIYOM-BINEK: evreli aileler yeni yaratıklarda da (Lav Ejderi).
      type Aile = { aile?: Array<{ id: string; tr: string; en: string; uyeler: string[]; evre: Array<{ tr: string; en: string }> }> };
      for (const a of [fz.default, yn.default].flatMap((d) => (d as unknown as Aile).aile ?? []))
        a.uyeler.forEach((u, i) => canavarAileleri.set(u, { id: a.id, tr: a.tr, en: a.en, sira: i, evre: a.evre[i]! }));
      for (const id of (kd.default as unknown as { dexGizli: string[] }).dexGizli) gizliIkizler.add(id);
      const list = [...(k.default as unknown as { canavarlar: Monster[] }).canavarlar, ...(kd.default as unknown as { canavarlar: Monster[] }).canavarlar,
        ...ekler.flatMap((e) => e.canavarlar)];
      katalogMonsters.push(...list);
      const crSayi = (cr: string) => { const [a, b] = cr.split('/').map(Number); return b ? (a ?? 0) / b : (a ?? 0); };
      for (const e of ekler) {
        for (const [id, img] of Object.entries(e.giris ?? {})) bossGiris.set(id, img);
        for (const c of e.canavarlar) {
          const y = e.yer[c.id];
          if (y) katalogEnvs.set(c.id, { id: c.id, ad: c.name, cr: c.cr, crSayi: crSayi(c.cr), tema: y.tema, ortam: y.ortam });
        }
      }
      for (const c of list) for (const [atk, spec] of Object.entries(c.riders ?? {})) attackRiders[`${c.id}:${atk}`] = spec;
      // Görev BOSS-ADLARI-DEX: eski saldırı adıyla da (yarım kalmış kayıtlı savaştaki savaşçı eski adı taşır).
      for (const c of list) {
        for (const [eski, yeni] of Object.entries(c.eskiAdlar ?? {})) if (c.riders?.[yeni]) attackRiders[`${c.id}:${eski}`] = c.riders[yeni];
      }
    }
    return monsters;
  });
  return monstersLoading;
}
/**
 * Sınıf ilerlemesi (SRD tablosu, ~55 KB), özellik mekaniği ve feat'ler açılışta yüklenmez: `loadClassData()`
 * dinamik import ile doldurur (ana parça 500 kB altında kalır). Uygulama karakter ekranlarından önce yükler;
 * testler `test-setup.ts`, simülasyon `await loadClassData()` ile.
 */
export const classData: {
  progression: ClassProgression[]; mechanics: ClassMechanics; feats: SrdFeat[]; srdWeapons: SrdWeapon[]; masteries: SrdMastery[];
  /** SRD alt sınıfları jenerik şemada (data/subclasses.json; Görev E1). */
  subclasses: SubclassDef[];
} = {
  progression: [], mechanics: { resources: {}, features: {}, feats: {}, masteries: {} }, feats: [], srdWeapons: [], masteries: [], subclasses: [],
};
/** Kuyruk B2: büyü kimliği → dil → betimleme (`loadDescriptions` doldurur; inmeyen dil yok). */
export const spellDescriptions: SpellDescriptions = {};
/** Betimleme verisi erişimi (istenen dil, yoksa tr). Arayüz için `spellDescriptionShown`. */
export const spellDescriptionOf = (id: string, lang: Lang): string | undefined => betimlemeOf(spellDescriptions, id, lang);
/** Arayüz erişimi: yalnız o dilin kendi metni; EN modunda `en` yoksa gizli. */
export const spellDescriptionShown = (id: string, lang: Lang): string | undefined => descriptionShown(spellDescriptions, id, lang);
/**
 * Görev SD4: Türkçe açıklamalar (`data/aciklamalar-tr.json`; ad İngilizce kalır, açıklama Türkçe). Tür → kimlik → metin;
 * `loadClassData` doldurur, yüklenene dek boş. EN arayüzde İngilizce karşılığı gösterilir (`enAciklama`).
 */
/** `buyuSecenek`: büyü seçeneğinin Game Master notu (anahtar `<büyü kimliği>/<seçenek>`; Control Water, sürüm 84). */
/** `canavar`: Kuyruk A İş 4, canavar özellik/eylemi (anahtar `<canavar>/<tür>:<ad-slug>`, liste `data/canavar-ozellik.json`). */
/** `muhurTasi`: Görev MUHUR-TASI-PROSPEKTUS, Mühür taşının Dungeondex bilgi paragrafı (kimlik = eşya kimliği; yalnız Dungeondex prospektüsü). */
export type AciklamaTuru = 'buyu' | 'esya' | 'tur' | 'yetenek' | 'altsinif' | 'invocation' | 'buyuSecenek' | 'durum' | 'canavar' | 'muhurTasi';
export const trDescriptions: Record<AciklamaTuru, Record<string, string>> = { buyu: {}, esya: {}, tur: {}, yetenek: {}, altsinif: {}, invocation: {}, buyuSecenek: {}, durum: {}, canavar: {}, muhurTasi: {} };
export const trAciklama = (tur: AciklamaTuru, id: string): string | undefined => trDescriptions[tur][id];
/**
 * Paket (Serüven öncesi): canavar açıklamaları (≈215 kB) `data/aciklamalar-tr-canavar.json` ayrı tembel parçada; yalnız Dungeondex
 * yükler (`loadDexExtras`). Erişim aynı (`trAciklama('canavar', …)`); yüklenene dek boş.
 */
let monsterDescLoading: Promise<void> | null = null;
export function loadMonsterDescriptions(): Promise<void> {
  monsterDescLoading ??= import('../../data/aciklamalar-tr-canavar.json').then((m) => {
    Object.assign(trDescriptions.canavar, (m.default as unknown as { canavar: Record<string, string> }).canavar);
  });
  return monsterDescLoading;
}
/**
 * Görev EN-ACIKLAMA: İngilizce açıklamalar (`data/aciklamalar-en.json`, aynı tür ve kimlikler; SRD 5.2.1 metni ya da çeviri,
 * `node scripts/en-aciklama-uret.mjs`). `loadClassData` tembel parçayla doldurur; canavar özellikleri ayrı dosyada
 * (`data/aciklamalar-en-canavar.json`), yalnız Dungeondex `loadEnMonsterDescriptions` ile yükler. Kayıt yoksa undefined.
 */
export const enDescriptions: Record<AciklamaTuru, Record<string, string>> = { buyu: {}, esya: {}, tur: {}, yetenek: {}, altsinif: {}, invocation: {}, buyuSecenek: {}, durum: {}, canavar: {}, muhurTasi: {} };
export const enAciklama = (tur: AciklamaTuru, id: string): string | undefined => enDescriptions[tur][id];
/** Dile göre açıklama: tr → Türkçe, en → İngilizce (yoksa undefined; "yalnız Türkçe" notu arayüzün işi). */
export const aciklamaOf = (tur: AciklamaTuru, id: string, lang: Lang): string | undefined => (lang === 'en' ? enAciklama(tur, id) : trAciklama(tur, id));
let enMonsterLoading: Promise<void> | null = null;
export function loadEnMonsterDescriptions(): Promise<void> {
  enMonsterLoading ??= import('../../data/aciklamalar-en-canavar.json').then((m) => {
    Object.assign(enDescriptions.canavar, (m.default as unknown as { canavar: Record<string, string> }).canavar);
  });
  return enMonsterLoading;
}
/**
 * Görev METIN-DUZELT PR I: katalog eşyalarının İngilizcesi (`data/katalog-en.json`; tanıtım yazısı, güçler, kısa alanlar, risk paragrafları). Yalnız ekran metni:
 * ayrı parça, yalnız İngilizcede iner (`loadDescriptions`). Eşyalar ile metin hangi sırayla gelirse gelsin bağlanır.
 */
let katalogEn: Record<string, { ozet?: string; gucler: Record<string, NonNullable<KatalogOzellik['en']>> }> | null = null;
/** Görev METIN-SON: kartın kısa alanları (uyum koşulu, yuva, bonus, hasar, menzil, taban farkı): Türkçesi → İngilizcesi. */
export const katalogKisaEn: Record<string, string> = {};
/** Görev KATALOG-RISK-EN: "Riskler" ve "Kimler kullanamaz" paragrafları: Türkçesi → İngilizcesi (aynı metin bir kez). */
export const katalogParagrafEn: Record<string, string> = {};
function katalogEnBagla(): void {
  if (!katalogEn) return;
  for (const { id, katalog: k } of items) {
    const e = k && katalogEn[id];
    if (!k || !e) continue;
    if (e.ozet) k.ozetEn = e.ozet;
    for (const o of k.ozellikler) if (e.gucler[o.ad]) o.en = e.gucler[o.ad];
  }
}
const loadKatalogEn = (): Promise<void> => import('../../data/katalog-en.json').then((m) => { katalogEn = m.default.esyalar as unknown as typeof katalogEn; Object.assign(katalogKisaEn, m.default.kisa); Object.assign(katalogParagrafEn, m.default.paragraf); katalogEnBagla(); });
/**
 * Görev HAFIF-ACILIS: bir dilin açıklamaları ve büyü betimlemeleri (canavar hariç). `loadClassData` seçili dilinkini yükler; dil
 * değişince `setLang` ötekini burada bekler, iki dili birden gösteren Dungeondex ikisini de ister.
 */
const aciklamaYuk: Partial<Record<Lang, Promise<void>>> = {};
/** HEX-TAKIM C: SRD eşyasının İngilizce metni (`<dosya>:<kimlik>`), `aciklamalar-en.json`'da karşılığı olmayan kartlar için; İngilizce arayüzde yüklenir. */
export const srdEsyaEn: Record<string, string> = {};
const loadSrdEsyaEn = (): Promise<void> => Promise.all([import('../../data/srd/magic-items.json'), import('../../data/srd/gear.json')]).then(([m, g]) => {
  for (const [dosya, liste] of [['magic-items', m.default.items], ['gear', g.default.gear]] as const) for (const x of liste as Array<{ id: string; text?: string }>) if (x.text) srdEsyaEn[`${dosya}:${x.id}`] = x.text;
});
const aciklamaHazir = new Set<Lang>();
export function loadDescriptions(lang: Lang): Promise<void> {
  const p = (aciklamaYuk[lang] ??= Promise.all([lang === 'en' ? Promise.all([loadKatalogEn(), loadSrdEsyaEn()]) : null, Promise.all(lang === 'tr'
    ? [import('../../data/aciklamalar-tr.json'), import('../../data/buyu-betimleme.json')]
    : [import('../../data/aciklamalar-en.json'), import('../../data/buyu-betimleme-en.json')])]).then(([, [a, b]]) => {
    const hedef = lang === 'tr' ? trDescriptions : enDescriptions;
    const turler = a.default as unknown as Record<string, Record<string, string>>;
    // Canavar özellikleri ayrı dosyada (yalnız Dungeondex).
    for (const k of Object.keys(hedef) as AciklamaTuru[]) if (k !== 'canavar') Object.assign(hedef[k], turler[k] ?? {});
    const { _aciklama, ...metin } = b.default as unknown as SpellDescriptions & { _aciklama?: unknown };
    for (const [id, d] of Object.entries(metin)) spellDescriptions[id] = { ...spellDescriptions[id], ...d };
    aciklamaHazir.add(lang);
  }));
  p.catch(() => { delete aciklamaYuk[lang]; });
  return p;
}
/** Açıklamalar bu oturumda istendi mi (yapay zekâ işçisi istemez): istendiyse dil değişimi onları da bekler. */
let aciklamaIstendi = false;
dilEkiAyarla((lang) => (aciklamaIstendi && !aciklamaHazir.has(lang) ? loadDescriptions(lang) : null));
let classLoading: Promise<void> | null = null;
export const classDataLoaded = () => classData.progression.length > 0;
/** `aciklamalar: false` (Görev YZ-ARKA-PLAN, yapay zekâ işçisi): yalnız ekranda gösterilen açıklama metinleri indirilmez. */
export function loadClassData({ aciklamalar = true }: { aciklamalar?: boolean } = {}): Promise<void> {
  if (aciklamalar) aciklamaIstendi = true;
  classLoading ??= Promise.all([
    import('../../data/srd/progression.json'), import('../../data/class-features.json'), import('../../data/srd/feats.json'),
    import('../../data/srd/weapons.json'), import('../../data/subclasses.json'), import('../../data/spells-45.json'),
    import('../../data/items-srd.json'), import('../../data/spells-69.json'), import('../../data/karadul.json'), import('../../data/imza.json'),
    import('../../data/spells.json'), import('../../data/aciklamalar-tr-secenek.json'), aciklamalar ? loadDescriptions(getLang()) : null, import('../../data/items-katalog.json'),
    // Görev MC3: çoklu sınıf hesapları ve `data/cok-sinif.json` tembel parçada (ana parça sınırı); tek sınıflı yol çağırmaz.
    import('../rules/mcImpl'),
    // Görev KATALOG-GUC-TAM D: mühür taşı yuva kuralı (tembel parça).
    import('../rules/sockets'),
    // Görev KUSANMA: büyülü silah ve zırhın kuşanılması (tembel parça).
    import('../rules/kusanma'),
  ]).then(([p, m, f, w, sc, s45, isrd, s69, kd, imza, s03, secenek, , ikat, mci, sock, kus]) => {
    setMcImpl(mci.MC_IMPL);
    setSocketImpl({ isStone: sock.isStone, socketItemNames: sock.socketItemNames, socketPowerNames: sock.socketPowerNames, orphanStones: sock.orphanStones, uyumBedeli: sock.uyumBedeli, eskiTasGecisi: sock.eskiTasGecisi, eskiTasAdi: sock.eskiTasAdi, yukAdi: sock.yukAdi });
    if (classDataLoaded()) return;
    // Büyü seçeneği notu motor olayına Türkçe yazılır: dilden bağımsız (odadaki cihazlar aynı olayı üretir).
    Object.assign(trDescriptions.buyuSecenek, secenek.default.buyuSecenek);
    // Kuyruk 19 (görev 7): SRD'nin geri kalan eşyaları (ana parça sınırı; oluşturucu ve savaştan önce yüklenir).
    const moreItems = (isrd.default as unknown as Item[]).filter((x) => !items.some((y) => y.id === x.id));
    items.push(...moreItems);
    // Görev KATALOG-1: Dice & Hex özgün eşya kataloğu (SRD dışı; `kaynak: 'katalog-1'`, PDF birebir; tembel, ana parçaya girmez).
    const katalog = ((ikat.default as unknown as { esyalar: Item[] }).esyalar ?? []).filter((x) => !items.some((y) => y.id === x.id));
    items.push(...katalog);
    katalogEnBagla();
    // Kuyruk 40: 4.–5. seviye büyüler (yalnızca 7+ seviye karakterler; ana parça sınırı) sınıf verisiyle gelir.
    // Kuyruk 19 (görev 3): 6.–9. seviye büyüler (`data/spells-69.json`, scripts/k19-buyu-69.py).
    // Kuyruk K57: 0–3. seviye büyüler önce (sıra eskisi gibi: 0–3, 4–5, 6–9).
    if (spells.length === 0) spells.push(...(s03.default as unknown as Spell[]));
    const more = [...(s45.default as unknown as Spell[]), ...(s69.default as unknown as Spell[])].filter((s) => !spells.some((x) => x.id === s.id));
    spells.push(...more);
    // Kuyruk K48: ev kuralı alt sınıfı Karadul Çemberi (data/karadul.json) SRD alt sınıflarının ardından.
    // Kuyruk K50: imza alt sınıflar (data/imza.json; ev kuralı) ve kaynakları (dinlenme yenilemesi sınıf kaynaklarıyla aynı yoldan).
    const im = imza.default as unknown as { altSiniflar: SubclassDef[]; kaynaklar: ClassMechanics['resources']; eylemler: Record<string, { sinif: string; ozellik: string; tur: string }> };
    bindImzaMechanics(im.altSiniflar, im.eylemler);
    classData.subclasses =[...(sc.default as unknown as { subclasses: SubclassDef[] }).subclasses, (kd.default as unknown as { subclass: SubclassDef }).subclass, ...im.altSiniflar];
    const mech = m.default as unknown as ClassMechanics;
    classData.mechanics = { ...mech, resources: { ...mech.resources, ...im.kaynaklar } };
    classData.feats = (f.default as unknown as { feats: SrdFeat[] }).feats;
    const sw = w.default as unknown as { weapons: SrdWeapon[]; masteries: SrdMastery[] };
    classData.srdWeapons = sw.weapons;
    classData.masteries = sw.masteries;
    classData.progression = (p.default as unknown as { classes: ClassProgression[] }).classes;
    setKusanmaImpl({ gorunum: kus.kusanmaGorunumu, agirlik: kus.kusanmaAgirlik, tabansizlar: kus.tabansizlar as never, gecis: kus.kusanmaGecisi });
  });
  return classLoading;
}
/**
 * Görev YAKINDA-SIFIR: imza alt sınıf özellikleri motorda (`src/battle/imza.ts`: `eylemler`, `pasifler`, beceri ekleri)
 * çalışır ama veride ilkel/etki taşımadığı için oluşturucu "yakında" diyordu. Çalışan (`calisir`/`kismi`) özelliğe eylem
 * türü (`eylemler` kaydından; yoksa pasif) ve durumla bir oluşturucu mekaniği eklenir. Yalnız gösterim ve kaynak
 * listesi (`resourceUsable`); savaş kuralı değişmez. İdempotent.
 */
export function bindImzaMechanics(subs: SubclassDef[], eylemler: Record<string, { sinif: string; ozellik: string; tur: string }>): void {
  const tur = new Map<string, string>();
  for (const e of Object.values(eylemler)) if (!tur.has(`${e.sinif}/${e.ozellik}`)) tur.set(`${e.sinif}/${e.ozellik}`, e.tur);
  for (const s of subs) for (const f of s.features) {
    if (f.effect || f.ilkeller?.length || (f.status !== 'calisir' && f.status !== 'kismi')) continue;
    const t = tur.get(`${s.id}/${f.id}`);
    f.effect = { type: t === 'action' || t === 'bonus' || t === 'reaction' || t === 'free' ? t : 'passive', status: f.status === 'calisir' ? 'ok' : 'partial' };
  }
}

/** Sınıfın SRD ilerleme tablosu; veri yüklenmediyse anlaşılır hata. */
export function getProgression(classId: string): ClassProgression {
  if (!classDataLoaded()) throw new Error('Sınıf verisi henüz yüklenmedi (önce loadClassData).');
  return byId(classData.progression, classId, 'Sınıf ilerlemesi');
}
export const spellSlots = spellSlotsJson as SpellSlotTables;
export const conditions = conditionsJson as ConditionList;

/** id'ye göre kayıt bulur, yoksa anlaşılır bir hata verir. */
function byId<T extends { id: string }>(list: T[], id: string, what: string): T {
  const found = list.find((x) => x.id === id);
  if (!found) throw new Error(`${what} bulunamadı: "${id}"`);
  return found;
}

export const getRace = (id: string) => byId(races, id, 'Irk');
export const getClass = (id: string) => byId(classes, id, 'Sınıf');
export const getEnvironment = (id: string) => byId(environments, id, 'Ortam');
export const getMonster = (id: string) => {
  if (!monstersLoaded()) throw new Error('Canavar verisi henüz yüklenmedi (önce loadMonsters).');
  return katalogMonsters.find((m) => m.id === id) ?? byId(monsters, id, 'Canavar');
};
