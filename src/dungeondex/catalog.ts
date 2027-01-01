/**
 * Dungeondex kataloğu (yalnız arayüz; harita/belgeler/DUNGEONDEX-TASARIM.md). Yüklü veriden kategori başına kayıt
 * kartları, süzgeç değerleri ve bağlantılar üretir. Kimlik = mevcut SRD kimliği (yeni kimlik açılmaz). Ad kuralı (SD4):
 * adlar İngilizce (alt sınıf ve Geçmiş adı Türkçe), açıklamalar Türkçe; SRD'nin İngilizce ham metni (`text`, `raw`)
 * hiçbir kartta kullanılmaz. Tembel parça: yalnız `src/screens/Dungeondex.tsx` içe aktarır.
 */
import { egitimliBinek } from '../battle/binekMb2';
import { alisikZeminler } from '../battle/biyom';
import { armor, classes, fuzyonEk, isFusionMonster, isMagicItem, items, loadDescriptions, katalogMonsters, MUHUR_KAYNAK, monsters, obtainable, races, spells, spellDescriptions, trAciklama, weapons, classData, enDescriptions, loadMonsterDescriptions, loadEnMonsterDescriptions, loadClassData } from '../data';
import { lineageName } from '../rules/lineage';
import type { BuyusuzSilah, FazBlock, Item, Lineage, Monster, Spell, SubclassDef, Weapon } from '../data';
import { defenseReason, spellDefenseLine, weaponDefenseLine } from '../ui/reasons';
import { allFeats } from '../rules/advancement';
import { backgrounds } from '../rules/backgrounds';
import { subclassesOf } from '../rules/classFeatures';
import { displayName } from '../rules/subclasses';
import { armorDetail, itemSummary, weaponDetail } from '../ui/equipmentText';
import { ozelTurAdi } from '../rules/turAdi';
import { featInfo, featureSummary, masteryDescription } from '../ui/descriptions';
import { allInvocations } from '../rules/invocations';
import { hexCount } from '../rules/footprint';
import { itemTier } from '../rules/itemCategory';
import { hizNotu, monsterSenses, suzulur } from '../rules/duyu';
import { gemTam3Monster } from '../battle/gemTam3Core';
import { gemHatOf } from '../battle/gemTam2Core';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { spellRitual } from '../rules/spellComponents';
import { actionGlyph, itemGlyphs, spellGlyphs } from '../ui/glyph/glyphs';
import { getLang, t, type Lang } from '../i18n';
import { BURCLAR, BURC_KEY } from '../rules/burc';
import cfg from '../../data/dungeondex.json';
import srdSpecies from '../../data/srd/species.json';
import altSoyMetin from '../../data/alt-soy-metin.json';
import celestial from '../../data/celestial.json';

export type DexCat = 'buyu' | 'esya' | 'canavar' | 'tur' | 'altsoy' | 'sinif' | 'altsinif' | 'invocation' | 'metamagic' | 'feat' | 'gecmis' | 'durum';
export const DEX_CATS = cfg.kategoriler as DexCat[];
export const DEX_PAGE = cfg.sayfa;
/** DUNGEONDEX-CILA K4: listede gösterilecek kayıt sayısı; kalan `sayfaKalanEnCok` ya da azsa hepsi ("Daha fazla göster (1 kaldı)" olmaz). */
export const dexVisibleCount = (total: number, shown: number): number => (total - shown <= cfg.sayfaKalanEnCok ? total : shown);
export const DEX_VISIBLE_FILTERS = cfg.gorunurSuzgec;
export const DEX_SUBCLASS_EXPECTED = cfg.altSinifBeklenen;
export const CONDITION_IDS = cfg.durumlar.map((d) => d.id);
/** FUZYON-KUYRUK 2: canavar kategorisinin sekme süzgeci (`f.grup`); `dexFilters` seçicisine girmez, sekme düğmeleri seçer. */
export const DEX_FUSION = 'fuzyon';
export const DEX_TAB_KEY = 'grup';

/**
 * Açıklama metni dil anahtarlı: `tr` / `en` verideki açıklama (şimdilik yalnız tr; `data/aciklamalar-en.json` aynı
 * kimliklerle eklenince `en` dolar), `ui` arayüzün o dilde ürettiği özet (eşya etki özeti, silah/zırh satırı).
 */
export interface DexText { tr?: string; en?: string; ui?: string }
export interface DexRow { name: string; text?: DexText; tag?: string; level?: number; /** Ortak simge (glif): eylem türü. */ glif?: string; /** Görev ASTROLOG-BURC: özelliğin altındaki seçenek (burç ikonu, `public/` yolu). */ img?: string }
export interface DexLink { cat: DexCat; id?: string; filter?: [string, string]; label: string }
export interface DexEntry {
  cat: DexCat; id: string; name: string; alt?: string; header: string;
  summary?: DexText; desc?: DexText; extra?: DexText;
  facts: Array<[string, string]>; sections: Array<{ title: string; rows: DexRow[] }>;
  links: DexLink[]; tags: string[];
  /** Ortak simgeler (glif; yalnız görünüm): başlıkta adın yanında (büyüde okul + Concentration/Ritual, eşyada Attunement). */
  glif?: string[];
  /** Süzgeç değerleri (anahtar → değer; çok değerli süzgeçte `|` ile). */
  f: Record<string, string>;
  /** Kimlik dışı sıralama anahtarı. */
  sort: string;
  /** Görev BOSS-ADLARI-DEX: canavar vitrininin görseli (`public/` yolu; kâğıt bossun portresi). Yoksa canavar jetonu. */
  img?: string;
  /**
   * Görev KESIM-VE-EKLEME: canavarın vitrin görünümleri (iki görünümlü yeni yaratıklar; `data/canavarlar-yeni.json` `gorunumler`).
   * Birden çoksa vitrinde seçici; `battle` savaşta kullanılan görünüm (varsayılan seçim).
   */
  views?: Array<{ id: string; label: string; img: string; battle?: boolean }>;
  /** Görev UNUTULANLAR-1 PR 2: evrim şeridi, aynı hattın evreleri küçükten büyüğe (kendisi dahil). Yalnız kartı olan evreler. */
  evrim?: Array<{ id: string; name: string; cr: string; img: string }>;
  /** Görev CANAVAR-ESYA: canavarın üstünde taşıdığı eşyalar (kendi eşya sayfasına bağlantı). */
  tasinan?: Array<{ id: string; name: string; nadirlik: string; img: string }>;
  /** Görev KESIM-VE-EKLEME: sayfanın üst bandı (boss giriş kartı görseli; `public/` yolu). */
  banner?: string;
}
export interface DexFilter { key: string; label: string; options: Array<{ value: string; label: string }> }

/** Ek veri (canavar ayrıntıları; `loadDexExtras` doldurur). */
export interface DexExtras {
  srdMonsters: Record<string, { alignment?: string; type?: string; conditionImmunities?: string[]; size?: string[]; tirmanma?: number; suzulme?: boolean; kazma?: number;
    /** GEM-TAM Faz 1: Omega Toprak Bükme (yürüme hızının adı), can zarı ifadesi, diller (`*` işaretli: katalogda yok, varsayılan). */
    toprakBukme?: boolean; hpZar?: string; diller?: string[] }>;
  monsterTypes: Record<string, string>;
  monsterSpells: Record<string, { spellcasting?: { atWill?: Array<{ name: string }>; daily?: Array<{ spells: Array<{ name: string }> }> } }>;
  monsterPlaces: Record<string, { tema?: string; ortam?: string[] }>;
  /** Harita kimliği → görünen ad (gizli haritalar yok). */
  mapNames: Record<string, string>;
  /** İngilizce açıklamalar (`data/aciklamalar-en.json` + `aciklamalar-en-canavar.json`; aynı tür → kimlik yapısı). */
  en: Record<string, Record<string, string>>;
  /** Kuyruk A İş 4: canavar → özellik/eylem listesi (`data/canavar-ozellik.json`; ad İngilizce, tür, sıra). */
  monsterFeatures: Record<string, Array<{ anahtar: string; ad: string; tur: string }>>;
  /** Sınıf → SRD sınıf tablosunun "Primary Ability" değeri (İngilizce yetenek adları; kartta yetenek kısaltmasına çevrilir). */
  classPrimary: Record<string, string>;
  /** KATALOG-F2: Dungeondex'te gösterilen katalog canavarları (`data/canavarlar-kadim.json` `dex`, `dexGizli` varyantları hariç). */
  katalogDex?: string[];
  /** KATALOG-DEX-DENGE-HAZIRLIK: Mühür Ruhu kartı için efsanevi eylemler (`data/efsanevi.json` `monsters`) ve canavar yetenekleri. */
  legendary?: Record<string, { uses?: number; actions: KatAct[] }>;
  abilities?: Record<string, { abilities?: KatAct[] }>;
  /** METIN-DUZELT PR B: Mühür Ruhu kartının kayıttan yazılmayan satırları (`data/muhur-kart-ek.json`). */
  muhurEk?: Record<string, MuhurEk>;
  /**
   * Görev BOSS-ADLARI-DEX: kâğıt bosslar (savaştaki canavar listesinde yok; yalnız Dungeondex). DEX-DUZELT: önce taslak (`DexBossStub`,
   * motorsuz), savaş motoruyla türetilen değerler gelince tam kayıt (`DexBoss`).
   */
  bosslar?: Array<DexBoss | DexBossStub>;
  /**
   * Görev KESIM-VE-EKLEME: yeni yaratıklar ve füzyonların yan tabloları: TR/EN ad (`adlar`), vitrin görünümleri, giriş kartı görseli
   * (sayfanın üst bandı) ve füzyon ebeveynleri (TR/EN ad).
   */
  katalogAdlar?: Record<string, { tr: string; en: string }>;
  katalogViews?: Record<string, Array<{ id: string; ad: { tr: string; en: string }; dosya: string; savas?: boolean }>>;
  katalogBanner?: Record<string, string>;
  fuzyonEbeveyn?: Record<string, Array<{ tr: string; en: string }>>;
  /** Görev UNUTULANLAR-1 PR 2: evrim hatları (kimlikler, küçükten büyüğe; `data/evrim-hatlari.json` + mücevher `hatlar`). Mühür Ruhları kayıttan. */
  evrimHatlari?: string[][];
  /** Görev CANAVAR-ESYA: canavar → taşıdığı eşya kimlikleri (`data/canavar-esya.json`). */
  canavarEsya?: Record<string, string[]>;
  /** ANLATI-VE-MEKANIK 6: yeni yaratık ve füzyonun anlatı metni (TR/EN; kartın açıklaması). */
  katalogAnlati?: Record<string, { tr: string; en: string }>;
}

type IkiDil = { tr: string; en: string };
interface MuhurEkSatir { tur: string; ad: IkiDil; metin: IkiDil }
interface MuhurEk { ozellik?: MuhurEkSatir[]; eylem?: Record<string, IkiDil>; faz2?: MuhurEkSatir[] }
/** METIN-DUZELT PR B: boss profilinin çağırması, süzülmesi ve çekirdek güçleri (`data/katalog-gucler.json`). */
interface BossEk {
  cagirma?: Array<{ birim: string; sayi: number; faz?: number; ilkTur?: number; aralik?: number; ustSinir?: number }>;
  suzulme?: { ft: number; ucusFt?: number }; suret?: number; tepki?: boolean; kabuk?: { dice: string; type: string };
}

/** Efsanevi eylem ya da canavar yeteneği (kartta gösterilen alanlar). */
interface KatAct {
  id: string; tr?: string; en?: string; kind?: string; cost?: string; save?: string; dc?: number; damage?: string; damageType?: string; dice?: string;
  half?: boolean; conditions?: string[]; push?: number; area?: { shape: string; sizeFt: number; widthFt?: number }; count?: number; rangeFt?: number;
  bonus?: number; attack?: string; uses?: number; pullFt?: number;
  /** Görev BOSS-ADLARI-DEX (kâğıt boss profili): ışınlanma mesafesi, kendine geçici can, save'li çekme. */
  ft?: number; tempHp?: string; pull?: number;
  /** METIN-DUZELT PR B: ışınlanmanın varış patlaması ve yönü; yalnız bu durumdaki hedefi çeken yetenek. */
  burst?: { radiusFt: number; dice: string; type: string; at?: string }; away?: boolean; needsCondition?: string;
}

/**
 * Görev BOSS-ADLARI-DEX: Dungeondex'teki kâğıt boss (`data/dungeondex-bosslar.json`). Değerler `data/kagit-dusmanlar.json`
 * kâğıdından savaştaki kâğıt düşmanla aynı yoldan (`sheetFoeCombatant`) türetilir; burada yalnız çizime hazır düz veri.
 */
export interface DexBoss {
  id: string; name: string; cr: string; seviye?: number; grup: string; size: string; type: string; ac: number; hp: number; speed: number; fly: number; darkvision: number;
  scores: Record<string, number>; classLabel: string; raceId: string; lineageId?: string;
  attacks: Array<{ label: string; attackBonus: number; damage: string; damageType?: string; ranged: boolean; reachFt?: number; rangeFt?: number;
    /** İmza silahının ek hasarı. */
    ek?: Array<{ dice: string; type: string }> }>;
  items: string[]; spells: string[]; lr: number; legendary?: { uses?: number; actions: KatAct[] };
  faz2?: { not?: { tr: string; en: string }; geciciCan?: string; hasar?: string; hasarTuru?: string; efsaneviEk?: number }; ek?: BossEk; resist: string[]; immune: string[]; img?: string;
  ozet: { tr: string; en: string };
  /** Görev BOSS-ATOLYESI: profildeki savunmalar ve faz listesi. */
  buyusuzSilah?: BuyusuzSilah; buyuSeviyeBagisik?: number; fazlar?: FazBlock[];
  /** FUZYON-KUYRUK 3: zihin atlama (Zihin Bükücü; `bossProfili.zihinAtlama`), kartta özellik satırı. */
  zihin?: { ad?: { tr: string; en: string }; dc: number; yetenek: string; kacinma?: { yetenek: string; dc: number }; acilis?: boolean };
}
/** `data/dungeondex-bosslar.json` satırı; `crTahmini`: profilinde CR olmayan kâğıdın tahmini CR'si. */
interface DexBossSatiri { kagit: string; crTahmini?: string; ad?: { tr: string; en: string }; ozet: { tr: string; en: string } }
/** DEX-DUZELT: boss değerleri gelmeden önceki taslak (yalnız veri dosyalarından: ad, CR, portre, özet). */
export interface DexBossStub { id: string; name: string; cr: string; seviye?: number; grup: string; img?: string; ozet: { tr: string; en: string }; pending: true }

/**
 * DEX-DUZELT: kâğıt bossların taslakları; savaş motoru yüklenmez (liste hemen açılır). Ad ve CR kâğıttan (kayıttaki `cr` profildekini
 * ezer: `kayitSheet` kuralı), portre boss profilinin `gorsel` anahtarıyla `data/boss-gorsel.json`'dan (`bossGorsel` bölüm sırası, `ortak`).
 */
export async function loadDexBossStubs(): Promise<DexBossStub[]> {
  const [list, kagit, gorsel] = await Promise.all([import('../../data/dungeondex-bosslar.json'), import('../../data/kagit-dusmanlar.json'), import('../../data/boss-gorsel.json')]);
  type Kayit = { sheet: { name: string; level: number; bossProfili?: { cr?: string; gorsel?: string } }; cr?: string; grup: string };
  type Gorsel = { dosya?: string | null; ortak?: string };
  const K = (kagit.default as unknown as { kagitlar: Record<string, Kayit> }).kagitlar;
  const G = gorsel.default as unknown as Record<string, Record<string, Gorsel> | undefined>;
  const pic = (key: string, depth = 0): string | undefined => {
    for (const s of ['ana', 'mahser', 'gorseller', 'kadim', 'mucevher']) {
      const e = G[s]?.[key];
      if (e) return e.ortak && e.ortak !== key && depth < 1 ? pic(e.ortak, depth + 1) ?? e.dosya ?? undefined : e.dosya ?? undefined;
    }
    return undefined;
  };
  return (list.default as unknown as { bosslar: DexBossSatiri[] }).bosslar.flatMap((b): DexBossStub[] => {
    const k = K[b.kagit];
    if (!k) return [];
    const img = k.sheet.bossProfili?.gorsel ? pic(k.sheet.bossProfili.gorsel) : undefined;
    const cr = k.cr ?? k.sheet.bossProfili?.cr;
    return [{ id: b.kagit, name: b.ad?.[getLang()] ?? k.sheet.name, cr: cr ?? b.crTahmini ?? '0', ...(cr ? {} : { seviye: k.sheet.level }), grup: k.grup,
      ...(img ? { img } : {}), ozet: b.ozet, pending: true }];
  });
}


/** Canavar verisini ve ek tabloları yükler (hepsi uygulamaya gömülü; ağ yok). */
export async function loadDexExtras(): Promise<Omit<DexExtras, 'mapNames'>> {
  const [srd, types, sp, places, en, srdClasses] = await Promise.all([
    import('../../data/srd/monsters.json'), import('../../data/canavar-turleri.json'), import('../../data/canavar-buyuleri.json'),
    import('../../data/monster-ortamlari.json'),
    // Görev EN-ACIKLAMA: kartlar iki dilin metnini taşır; seçili olmayan dil yalnız burada iner (`loadDescriptions`) + canavar özellikleri.
    Promise.all([loadEnMonsterDescriptions(), loadDescriptions('tr'), loadDescriptions('en')]).then(() => enDescriptions as unknown as Record<string, Record<string, string>>),
    import('../../data/srd/classes.json'),
  ]);
  const [feats, kadimJson, yeniJson, fuzyonJson, cuggulJson, cekirdekJson, evrimJson, esyaJson] = await Promise.all([import('../../data/canavar-ozellik.json'), import('../../data/canavarlar-kadim.json'),
    import('../../data/canavarlar-yeni.json'), import('../../data/canavarlar-fuzyon.json'), import('../../data/canavarlar-cuggul.json'), import('../../data/canavarlar-cekirdek.json'), import('../../data/evrim-hatlari.json'), import('../../data/canavar-esya.json'),
    loadMonsterDescriptions()]);
  const placeList = places.default as unknown as Array<{ id: string; tema?: string; ortam?: string[] }>;
  // KATALOG-F2: kadim yaratıkların yan tabloları (tür/hizalanma/durum bağışıklığı, tema, özellik listesi) SRD tablolarıyla aynı biçimde.
  const kadim = kadimJson.default as unknown as { dex: DexExtras['srdMonsters']; yer: DexExtras['monsterPlaces']; ozellikler: DexExtras['monsterFeatures']; dexGizli: string[]; hatlar: Record<string, { kimlikler: string[] }> };
  // Görev KESIM-VE-EKLEME: yeni yaratıklar ve füzyonlar aynı biçimde (tema/ortam, tür, özellikler) + ad, görünüm, giriş kartı ve ebeveyn tabloları.
  type KatalogJson = { dex: DexExtras['srdMonsters']; yer: DexExtras['monsterPlaces']; ozellikler: DexExtras['monsterFeatures']; adlar: NonNullable<DexExtras['katalogAdlar']>;
    gorunumler?: DexExtras['katalogViews']; giris?: DexExtras['katalogBanner']; ebeveyn?: DexExtras['fuzyonEbeveyn']; anlati?: DexExtras['katalogAnlati'] };
  // Görev MALEK-CAGIRMA: Çekirdek Kulu tek kayıt; vitrindeki altı görünüm stat bloğunun `gorunumler`inden.
  const cekirdek = cekirdekJson.default as unknown as KatalogJson & { canavarlar: Monster[] };
  const cekirdekEk: KatalogJson = { ...cekirdek, gorunumler: Object.fromEntries(cekirdek.canavarlar.filter((m) => cekirdek.dex[m.id])
    .map((m) => [m.id, Object.entries(m.gorunumler ?? {}).map(([id, g]) => ({ id, ad: g.ad, dosya: g.avatar }))])) };
  const ekler = [yeniJson.default as unknown as KatalogJson, fuzyonJson.default as unknown as KatalogJson, cuggulJson.default as unknown as KatalogJson, cekirdekEk];
  return {
    srdMonsters: { ...(srd.default as unknown as { monsters: DexExtras['srdMonsters'] }).monsters, ...kadim.dex, ...Object.assign({}, ...ekler.map((e) => e.dex)) },
    monsterTypes: (types.default as unknown as { types: Record<string, string> }).types,
    monsterSpells: sp.default as unknown as DexExtras['monsterSpells'],
    monsterPlaces: { ...Object.fromEntries(placeList.map((p) => [p.id, p])), ...kadim.yer, ...Object.assign({}, ...ekler.map((e) => e.yer)) },
    en,
    monsterFeatures: { ...(feats.default as unknown as { canavarlar: DexExtras['monsterFeatures'] }).canavarlar, ...kadim.ozellikler, ...Object.assign({}, ...ekler.map((e) => e.ozellikler)) },
    classPrimary: Object.fromEntries((srdClasses.default as unknown as { classes: Array<{ id: string; core: Record<string, string> }> }).classes
      .map((c) => [c.id, c.core['Primary Ability'] ?? ''])),
    katalogDex: [...Object.keys(kadim.dex).filter((id) => !kadim.dexGizli.includes(id)), ...ekler.flatMap((e) => Object.keys(e.dex))],
    katalogAdlar: Object.assign({}, ...ekler.map((e) => e.adlar)),
    katalogViews: Object.assign({}, ...ekler.map((e) => e.gorunumler ?? {})),
    katalogBanner: Object.assign({}, ...ekler.map((e) => e.giris ?? {})),
    fuzyonEbeveyn: Object.assign({}, ...ekler.map((e) => e.ebeveyn ?? {})),
    canavarEsya: esyaJson.default.canavarlar as Record<string, string[]>,
    evrimHatlari: [...Object.values(kadim.hatlar).map((h) => h.kimlikler), ...evrimJson.default.hatlar],
    katalogAnlati: Object.assign({}, ...ekler.map((e) => e.anlati ?? {})),
    ...(await loadKatalogExtras()),
  };
}

/**
 * Görev BOSS-ADLARI-DEX: Dungeondex'teki kâğıt bosslar. Liste ve özet `data/dungeondex-bosslar.json`; değerler `data/kagit-dusmanlar.json`
 * kâğıdından savaştaki kâğıt düşmanla aynı yoldan (`sheetFoeCombatant`, boss profili dahil) türetilir, iki yerde ayrışmaz. Tembel;
 * kâğıt kurulamazsa (eksik içerik) o boss atlanır. Savaş motorunu yüklediği için `loadDexExtras`ten ayrı. DEX-DUZELT: Dungeondex ekranı
 * listeyi taslaklarla (`loadDexBossStubs`) açar, bunu liste hazır olduktan sonra arka planda yükler.
 */
export async function loadDexBosses(): Promise<DexBoss[]> {
  const [list, foe, stats, bp, lbl, itemName, imzaJson, guc] = await Promise.all([import('../../data/dungeondex-bosslar.json'), import('../app/sheetFoe'), import('../rules/stats'),
    import('../battle/bossProfil'), import('../ui/classLabel'), import('../rules/itemRename'), import('../../data/imza-silahlari.json'), import('../battle/katalog109Data'), loadClassData()]);
  // İmza silahının adı ve ek hasarı (motorda silah kimliği `imza-silah:<kimlik>`, etiket Türkçe).
  const imza = (imzaJson.default as unknown as { silahlar: Record<string, { ad: { tr: string; en: string }; ek?: Array<{ dice: string; type: string }> }> }).silahlar;
  const imzaAdi = (tr: string): string => Object.values(imza).find((s) => s.ad.tr === tr)?.ad[getLang()] ?? tr;
  const out: DexBoss[] = [];
  for (const b of (list.default as unknown as { bosslar: DexBossSatiri[] }).bosslar) {
    const sheet = foe.kagitSheet(`${foe.KAGIT_PREFIX}${b.kagit}`);
    if (!sheet) continue;
    try {
      const c = foe.sheetFoeCombatant(sheet, { id: b.kagit });
      const p = sheet.bossProfili;
      // Saldırılar: silah başına bir satır (fırlatma kopyası ve silahlıyken Unarmed Strike yazılmaz).
      const seen = new Set<string>();
      const attacks = c.weaponOptions.filter((o) => {
        const k = o.weaponId ?? o.label;
        if (o.spell || seen.has(k) || (k === 'unarmed-strike' && c.weaponOptions.some((x) => !x.spell && x.weaponId && x.weaponId !== 'unarmed-strike'))) return false;
        seen.add(k);
        return true;
      }).map((o) => { const s = imza[o.weaponId?.replace(/^imza-silah:/, '') ?? '']; return { label: s?.ad[getLang()] ?? o.label, attackBonus: o.attackBonus, damage: o.damage, ...(s?.ek ? { ek: s.ek } : {}), ...(o.damageType ? { damageType: o.damageType } : {}), ranged: o.ranged,
        ...(o.reachFt ? { reachFt: o.reachFt } : {}), ...(o.range ? { rangeFt: o.range[0] } : {}) }; });
      const g = guc.gucOf({ kuralSurumu: CURRENT_RULES }, p?.katalog);
      const suret = Math.max(0, ...(g?.baslangic ?? []).map((x) => Number(x.etki.images ?? 0))), kabuk = g?.pasif?.k109?.meleeRetaliate;
      const ek: BossEk = { ...(p?.cagirma ? { cagirma: p.cagirma } : {}), ...(p?.suzulme ? { suzulme: p.suzulme } : {}), ...(suret ? { suret } : {}),
        ...(g?.pasif?.pkReactive ? { tepki: true } : {}), ...(kabuk ? { kabuk } : {}) };
      const gorsel = p?.gorsel ? bp.bossGorsel(p.gorsel)?.dosya ?? undefined : undefined;
      out.push({
        id: b.kagit, name: b.ad?.[getLang()] ?? c.name, cr: p?.cr ?? b.crTahmini ?? foe.sheetFoeCr(sheet).cr, ...(p?.cr ? {} : { seviye: sheet.level }),
        grup: foe.kagitKaydi(`${foe.KAGIT_PREFIX}${b.kagit}`)?.grup ?? 'ana', size: c.size ?? 'M', type: c.creatureType ?? 'humanoid',
        ac: c.ac, hp: c.maxHp, speed: c.speed, fly: c.fly ?? 0, darkvision: c.darkvision ?? 0,
        scores: stats.deriveStats(sheet).scores as unknown as Record<string, number>, classLabel: lbl.sheetClassLevel(sheet),
        raceId: sheet.raceId, ...(sheet.lineageId ? { lineageId: sheet.lineageId } : {}),
        attacks, items: (sheet.itemNames ?? []).flatMap((n) => { const it = items.find((i) => i.name === itemName.currentItemName(n)); return it ? [it.id] : []; }),
        spells: [...(c.spellNames ?? [])], lr: c.resources.legendaryResistance ?? 0,
        ...(p?.efsanevi ? { legendary: { ...p.efsanevi, actions: (p.efsanevi.actions as unknown as KatAct[]).map((a) => (a.attack ? { ...a, attack: imzaAdi(a.attack) } : a)) } } : {}),
        ...(p?.faz2 ? { faz2: { ...(p.faz2.not ? { not: p.faz2.not } : {}), ...(p.faz2.geciciCan ? { geciciCan: String(p.faz2.geciciCan) } : {}),
          ...(p.faz2.hasar ? { hasar: String(p.faz2.hasar), ...(p.faz2.hasarTuru ? { hasarTuru: p.faz2.hasarTuru } : {}) } : {}), ...(p.faz2.efsaneviEk ? { efsaneviEk: p.faz2.efsaneviEk } : {}) } } : {}),
        ...(Object.keys(ek).length ? { ek } : {}),
        ...(p?.buyusuzSilah ? { buyusuzSilah: p.buyusuzSilah } : {}), ...(typeof p?.buyuSeviyeBagisik === 'number' ? { buyuSeviyeBagisik: p.buyuSeviyeBagisik } : {}),
        ...(p?.fazlar?.length ? { fazlar: p.fazlar } : {}),
        ...(p?.zihinAtlama ? { zihin: { ...(p.zihinAtlama.ad ? { ad: p.zihinAtlama.ad } : {}), dc: p.zihinAtlama.dc, yetenek: p.zihinAtlama.yetenek,
          ...(p.zihinAtlama.bos?.kacinma ? { kacinma: { yetenek: p.zihinAtlama.bos.kacinma.yetenek, dc: p.zihinAtlama.bos.kacinma.dc } } : {}),
          ...(p.zihinAtlama.acilis ? { acilis: true } : {}) } } : {}),
        resist: [...c.resistances], immune: [...c.immunities], ...(gorsel ? { img: gorsel } : {}), ozet: b.ozet,
      });
    } catch { /* içerik eksik: boss Dungeondex'te gösterilmez */ }
  }
  return out;
}

/** KATALOG-DEX-DENGE-HAZIRLIK: katalog canavarı kartının efsanevi eylem ve yetenek tabloları (tembel). */
async function loadKatalogExtras(): Promise<Pick<DexExtras, 'legendary' | 'abilities' | 'muhurEk'>> {
  const [ef, ab, mk] = await Promise.all([import('../../data/efsanevi.json'), import('../../data/canavar-yetenekleri.json'), import('../../data/muhur-kart-ek.json')]);
  return {
    legendary: (ef.default as unknown as { monsters: DexExtras['legendary'] }).monsters,
    abilities: ab.default as unknown as DexExtras['abilities'],
    muhurEk: (mk.default as unknown as { canavarlar: DexExtras['muhurEk'] }).canavarlar,
  };
}

/** Türkçe aksan ve büyük/küçük harf duyarsız arama anahtarı. */
export const fold = (s: string): string => s.toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/[̀-ͯ]/g, '');

/** Gösterilecek açıklama: EN arayüzde `en` yoksa Türkçe metin + "yalnız Türkçe" notu. */
export function shownText(d: DexText | undefined, lang: Lang): { text: string; trOnly: boolean } | null {
  if (!d) return null;
  if (lang === 'en') {
    if (d.en) return { text: d.en, trOnly: false };
    if (d.tr) return { text: d.tr, trOnly: true };
    return d.ui ? { text: d.ui, trOnly: false } : null;
  }
  const text = d.tr ?? d.ui;
  return text ? { text, trOnly: false } : null;
}

const crNum = (cr: string): number => (cr.includes('/') ? Number(cr.split('/')[0]) / Number(cr.split('/')[1]) : Number(cr));
const crBand = (cr: string): string => {
  const n = crNum(cr);
  return cfg.crKademeleri.find((b) => n >= b.min && n <= b.max)?.id ?? cfg.crKademeleri[0]!.id;
};
const cap = (s: string) => (s ? s[0]!.toUpperCase() + s.slice(1) : s);
const className = (id: string) => classes.find((c) => c.id === id)?.name ?? cap(id);
const spellClassIds = (s: Spell): string[] => s.classes.map((c) => (cfg.buyuSiniflari as Record<string, string>)[c] ?? c.toLowerCase());
const spellKey = (name: string) => fold(name).replace(/[^a-z0-9]/g, '');

/**
 * Katalog kartlarının ortak metinleri (Mühür Ruhu ve Görev BOSS-ADLARI-DEX kâğıt bossları): hasar türü, yetenek, durum ve alan
 * adları arayüz dilinde; efsanevi eylem ve yetenek satırı `actText`.
 */
function katFmt(condName: (id: string) => string, lang: Lang) {
  const L = t().dex;
  const K = L.kat;
  const dmg = (type?: string) => (type ? L.pro.dmg[type] ?? type : '');
  const ab = (a?: string) => (a ? L.pro.ab[a] ?? a.toUpperCase() : '');
  const conds = (list?: string[]) => (list?.length ? K.conds(list.map((c) => condName(fold(c))).join(', ')) : '');
  const area = (a?: { shape: string; sizeFt: number; widthFt?: number }) => (a ? (K.area[a.shape]?.(a.sizeFt, a.widthFt ?? 5) ?? `${a.shape} ${a.sizeFt} ft`) : '');
  const actName = (a: KatAct) => (lang === 'en' ? a.en : a.tr) ?? a.en ?? a.id;
  const actText = (a: KatAct): string => {
    if (a.kind === 'strike') return K.strike(a.attack ?? actName(a));
    if (a.kind === 'pull') return `${K.pull(a.rangeFt ?? 0, a.pullFt ?? 0)}${a.needsCondition ? K.needs(condName(fold(a.needsCondition))) : ''}`;
    if (a.kind === 'rays') return `${K.rays(a.count ?? 1, a.rangeFt ?? 0)}: +${a.bonus ?? 0}. ${K.hit}: ${a.dice ?? ''} ${dmg(a.damageType)}.`;
    // Görev BOSS-ADLARI-DEX: kâğıt boss efsanevi eylemleri (ışınlanma, kendine geçici can).
    if (a.kind === 'teleport') return `${K.teleport(a.ft ?? 0)}${a.burst ? `${K.burst(a.burst.radiusFt, a.burst.dice, dmg(a.burst.type))}${a.away ? '' : K.toward}` : ''}`;
    if (a.kind === 'buff') return K.buff(a.tempHp ?? '');
    const base = `${K.save(ab(a.save), a.dc ?? 0)}${a.area ? `, ${area(a.area)}` : ''}${a.damage ? `: ${a.damage} ${dmg(a.damageType)}.` : '.'}`;
    return `${base}${a.half ? K.half : ''}${conds(a.conditions)}${a.push ? K.push(a.push) : ''}${a.pull ? K.pulled(a.pull) : ''}${a.uses ? K.uses(a.uses) : ''}`;
  };
  return { L, K, dmg, ab, conds, area, actName, actText };
}

/**
 * Görev BOSS-ADLARI-DEX: kâğıt boss kartı (sınıf/seviye, tür, AC, HP, hız, yetenekler, Legendary Resistance, saldırılar, efsanevi
 * eylemler, Faz 2; eşyalar ve büyüler kendi kayıtlarına bağlı). Metin arayüz dilinde; özet TR/EN veride.
 */
/** Kartın etiketi (kâğıt kaydının `grup`undan: iblis, melek; öbürleri ana boss) ve CR yazısı; profilinde CR olmayan kâğıtta (`seviye`) CR yerine seviye yazar, tahmini CR yalnız süzgeç ve sıralamada. */
const bossTag = (b: { grup: string }): string => t().dex.boss.groupTag[b.grup] ?? t().dex.boss.tag;
const bossCr = (b: { cr: string; seviye?: number }): string => (b.seviye ? t().dex.boss.level(b.seviye) : `CR ${b.cr}`);
/** DEX-DUZELT: boss değerleri yüklenene dek kart: ad, CR, portre, özet ve kısa "yükleniyor" (süzgeç ve arama aynı çalışır). */
function bossStubCard(b: DexBossStub): DexEntry {
  const L = t().dex;
  return {
    cat: 'canavar', id: b.id, name: b.name, header: bossCr(b), summary: { ui: L.boss.loading }, desc: { tr: b.ozet.tr, en: b.ozet.en },
    facts: [], sections: [], links: [], tags: [bossTag(b)], f: { cr: crBand(b.cr), type: 'humanoid' },
    sort: `${String(crNum(b.cr)).padStart(6, '0')}${b.name}`, ...(b.img ? { img: b.img } : {}),
  };
}

/** Görev BOSS-ATOLYESI: iki savunmanın özellik satırı (canavar kaydı ya da boss profili). */
function defenseFacts(src: { buyusuzSilah?: BuyusuzSilah; buyuSeviyeBagisik?: number }, label: string, lang: Lang): Array<[string, string]> {
  const parts = [src.buyusuzSilah ? weaponDefenseLine(src.buyusuzSilah, lang) : '', typeof src.buyuSeviyeBagisik === 'number' ? spellDefenseLine(src.buyuSeviyeBagisik, lang) : ''].filter(Boolean);
  return parts.length ? [[label, parts.join(' · ')]] : [];
}

/** Görev BOSS-ATOLYESI: çok fazlı bossun faz bölümü (faz başına eşik, not, açılan/kapanan savunmalar, AC/hız farkı). */
function phaseSections(list: FazBlock[] | undefined, title: string, lang: Lang): Array<{ title: string; rows: DexRow[] }> {
  if (!list?.length) return [];
  const rows = list.map((f, i): DexRow => {
    const bits = [
      `≤ %${Math.round((f.esik ?? 0.5) * 100)} HP`,
      f.not?.[lang] ?? '',
      f.ac ? `AC ${f.ac > 0 ? '+' : ''}${f.ac}` : '',
      f.hiz ? `${f.hiz > 0 ? '+' : ''}${f.hiz} ft` : '',
      f.geciciCan || f.efsaneviEk ? t().dex.kat.phaseBits(String(f.geciciCan ?? ''), '', '', f.efsaneviEk ?? 0) : '',
      f.buyusuzSilah && f.buyusuzSilah !== 'yok' ? weaponDefenseLine(f.buyusuzSilah, lang) : '',
      typeof f.buyuSeviyeBagisik === 'number' ? spellDefenseLine(f.buyuSeviyeBagisik, lang) : '',
    ].filter(Boolean);
    return { name: defenseReason('faz', lang, { n: i + 2, toplam: list.length + 1 }), text: { ui: bits.join(' · ') } };
  });
  return [{ title, rows }];
}

/** Görev SEHIR-ADI: Human kültürleri yer adıdır; başlıkta yalnız arayüz dilindeki adı (TR Saf Kent, EN Marble City). Öbür soylar İngilizce adıyla (SD4). */
const dexLineageName = (raceId: string, l: Lineage): string => (raceId === 'human' ? lineageName(l, getLang()) : l.name);

/** METIN-DUZELT PR B: boss profilinde olup kartta yazmayan güçler (çağırma, süzülme, başlangıç suretleri, art arda tepki, geri tepen kabuk). */
function bossEkRows(ek: BossEk | undefined, dmg: (type?: string) => string, lang: Lang, adlar: Record<string, IkiDil>): DexRow[] {
  if (!ek) return [];
  const L = t().dex, E = L.boss.ek;
  const ad = (id: string) => adlar[id]?.[lang === 'en' ? 'en' : 'tr'] ?? id;
  const satir = (name: string, ui: string): DexRow => ({ name, tag: L.monsterKind.trait, glif: actionGlyph('trait'), text: { ui } });
  return [
    ...(ek.cagirma ?? []).map((c) => satir(E.cagir, c.faz ? E.faz(c.sayi, ad(c.birim)) : E.dalga(c.sayi, ad(c.birim), c.ilkTur ?? 1, c.aralik ?? 1, c.ustSinir ?? c.sayi))),
    ...(ek.suzulme ? [satir(E.suzul, E.suzulme(ek.suzulme.ft, ek.suzulme.ucusFt ?? 0))] : []),
    ...(ek.suret ? [satir(E.suret, E.suretler(ek.suret))] : []),
    ...(ek.tepki ? [satir(E.tepki, E.tepkiler)] : []),
    ...(ek.kabuk ? [satir(E.kabuk, E.kabukMetin(ek.kabuk.dice, dmg(ek.kabuk.type)))] : []),
  ];
}

function bossCard(b: DexBoss, condName: (id: string) => string, typeName: (type: string) => string, spellsByName: Map<string, Spell>, adlar: Record<string, IkiDil> = {}): DexEntry {
  const { L, K, dmg, ab, actName, actText } = katFmt(condName, getLang());
  const B = L.boss;
  const lang = getLang();
  const z = b.zihin;
  const size = L.size[b.size] ?? b.size;
  const race = races.find((r) => r.id === b.raceId);
  const lin = race?.lineages?.find((l) => l.id === b.lineageId);
  const lineage = race && lin ? dexLineageName(race.id, lin) : undefined;
  const dmgList = (l: string[]) => l.map((d) => L.pro.dmg[d] ?? d).join(', ');
  const itemList = b.items.flatMap((id) => { const it = items.find((i) => i.id === id); return it ? [it] : []; });
  const spellList = [...new Map(b.spells.flatMap((n) => { const s = spellsByName.get(spellKey(n)); return s ? [[s.id, s] as const] : []; })).values()];
  const rows: DexRow[] = [
    ...b.attacks.map((a): DexRow => ({ name: a.label, tag: L.monsterKind.action, glif: actionGlyph('action'),
      text: { ui: `${a.ranged ? K.ranged : K.melee}: +${a.attackBonus}, ${a.ranged ? K.range(a.rangeFt ?? 0) : K.reach(a.reachFt ?? 5)}. ${K.hit}: ${a.damage} ${dmg(a.damageType)}${(a.ek ?? []).map((e) => `${K.plus}${e.dice} ${dmg(e.type)}`).join('')}.` } })),
    ...(b.legendary?.actions ?? []).map((a): DexRow => ({ name: actName(a), tag: K.legendary(b.legendary?.uses ?? 3), glif: actionGlyph('legendary'), text: { ui: actText(a) } })),
    // FUZYON-KUYRUK 3: Zihin Bükücü (adı ve değerleri profilden; metin arayüz dilinde).
    ...(z ? [{ name: z.ad?.[lang] ?? B.mind.name, tag: L.monsterKind.trait, glif: actionGlyph('trait'),
      text: { ui: B.mind.text(ab(z.yetenek), z.dc, z.kacinma ? ab(z.kacinma.yetenek) : '', z.kacinma?.dc ?? 0, !!z.acilis) } } as DexRow] : []),
    ...bossEkRows(b.ek, dmg, lang, adlar),
  ];
  const f2rows: DexRow[] = b.faz2 ? [
    ...(b.faz2.not ? [{ name: K.phase2, text: { tr: b.faz2.not.tr, en: b.faz2.not.en } }] : []),
    ...(b.faz2.geciciCan || b.faz2.hasar || b.faz2.efsaneviEk ? [{ name: '—', text: { ui: K.phaseBits(b.faz2.geciciCan ?? '', b.faz2.hasar ?? '', b.faz2.hasarTuru ? dmg(b.faz2.hasarTuru) : '', b.faz2.efsaneviEk ?? 0) } }] : []),
  ] : [];
  return {
    cat: 'canavar', id: b.id, name: b.name, header: `${size} ${typeName(b.type)} · ${bossCr(b)}`,
    summary: { ui: b.seviye ? B.summaryLv(size, typeName(b.type), b.seviye, b.ac, b.hp) : L.monsterSummary(size, typeName(b.type), b.cr, b.ac, b.hp) },
    desc: { tr: b.ozet.tr, en: b.ozet.en },
    facts: [
      [B.cls, b.classLabel],
      [B.species, [race?.name ?? cap(b.raceId), lineage].filter(Boolean).join(' · ')],
      [L.fact.ac, String(b.ac)], [L.fact.hp, String(b.hp)],
      [L.fact.speed, [L.ft(b.speed), ...(b.fly ? [`${L.speedKind.fly} ${L.ft(b.fly)}`] : [])].join(' · ')],
      ...(b.immune.length ? [[K.immune, dmgList(b.immune)] as [string, string]] : []),
      ...(b.resist.length ? [[L.fact.resist, dmgList(b.resist)] as [string, string]] : []),
      ...(b.lr ? [[B.lr, B.lrN(b.lr)] as [string, string]] : []),
      ...defenseFacts(b, K.defense, getLang()),
      [L.fact.abilities, ['str', 'dex', 'con', 'int', 'wis', 'cha'].map((k) => `${k.toUpperCase()} ${b.scores[k] ?? '—'}`).join(' · ')],
      ...(b.darkvision ? [[L.fact.darkvision, L.ft(b.darkvision)] as [string, string]] : []),
      ...(b.attacks.length ? [[L.fact.attacks, b.attacks.map((a) => a.label).join(', ')] as [string, string]] : []),
      ...(itemList.length ? [[B.items, itemList.map((i) => i.name).join(', ')] as [string, string]] : []),
      ...(spellList.length ? [[L.fact.spellcasting, B.spells(spellList.length)] as [string, string]] : []),
    ],
    sections: [{ title: L.sec.monsterFeatures, rows }, ...(b.fazlar?.length ? phaseSections(b.fazlar, K.phases, getLang()) : f2rows.length ? [{ title: K.phase2, rows: f2rows }] : [])],
    links: [
      ...itemList.map((i): DexLink => ({ cat: 'esya', id: i.id, label: i.name })),
      ...spellList.map((s): DexLink => ({ cat: 'buyu', id: s.id, label: s.name })),
    ],
    tags: [bossTag(b)], f: { cr: crBand(b.cr), type: b.type }, sort: `${String(crNum(b.cr)).padStart(6, '0')}${b.name}`,
    ...(b.img ? { img: b.img } : {}),
  };
}

/** KATALOG-DEX-DENGE-HAZIRLIK: Mühür Ruhu kartı (evrim çizgisi, eylemler, efsanevi eylemler, yetenekler, Faz 2). Metin arayüz dilinde (`ui`). */
function muhurCard(m: Monster, x: DexExtras, condName: (id: string) => string, lang: Lang): Pick<DexEntry, 'sections' | 'facts'> & { condImmune: string[] } {
  const { L, K, dmg, ab, conds, area, actName, actText } = katFmt(condName, lang);
  type Kurtarma = { ability: string; dc: number };
  const riders = (m.riders ?? {}) as Record<string, { extra?: Array<{ dice: string; type: string }>; conditions?: Array<{ condition: string }>; prone?: { save?: Kurtarma };
    charge?: { feet: number; prone?: boolean; save?: Kurtarma }; grapple?: { escapeDc: number }; drainMax?: { type: string } }>;
  const ek = x.muhurEk?.[m.id];
  const dil = (d?: IkiDil): string => (d ? ` ${lang === 'en' ? d.en : d.tr}` : '');
  const ekSatir = (e: MuhurEkSatir): DexRow => ({ name: e.ad[lang === 'en' ? 'en' : 'tr'], tag: L.monsterKind[e.tur] ?? e.tur, glif: actionGlyph(e.tur), text: { tr: e.metin.tr, en: e.metin.en } });
  const atkRow = (a: NonNullable<Monster['attacks']>[number]): DexRow => {
    const r = riders[a.name];
    const extra = (r?.extra ?? []).map((e) => `${K.plus}${e.dice} ${dmg(e.type)}`).join('');
    const text = a.save
      ? `${K.save(ab(a.save.ability), a.save.dc)}${a.area ? `, ${area(a.area)}` : ''}: ${a.damageDice ?? ''} ${dmg(a.damageType)}.${a.save.halfOnSave ? K.half : ''}${conds(r?.conditions?.map((c) => c.condition))}${r?.prone?.save ? K.proneSave(ab(r.prone.save.ability), r.prone.save.dc) : ''}${a.recharge ? K.recharge(a.recharge) : ''}`
      : `${a.ranged ? K.ranged : K.melee}: +${a.bonus}, ${a.ranged ? K.range(a.range?.[0] ?? 0) : K.reach(a.reachFt ?? 5)}. ${K.hit}: ${a.damageDice ?? ''} ${dmg(a.damageType)}${extra}.${(a.repeat ?? 1) > 1 ? K.times(a.repeat!) : ''}${conds(r?.conditions?.map((c) => c.condition))}${r?.grapple ? K.grapple(r.grapple.escapeDc) : ''}${r?.charge?.prone && r.charge.save ? K.charge(r.charge.feet, ab(r.charge.save.ability), r.charge.save.dc) : ''}${r?.drainMax ? K.drain(dmg(r.drainMax.type)) : ''}`;
    return { name: a.name, tag: L.monsterKind.action, glif: actionGlyph('action'), text: { ui: `${text}${dil(ek?.eylem?.[a.name])}` } };
  };
  const leg = x.legendary?.[m.id];
  const abil = x.abilities?.[m.id]?.abilities ?? [];
  const lr = Number(/Legendary Resistance \((\d+)\/Day/.exec(m.traits ?? '')?.[1] ?? 0);
  const ozellik = (name: string, ui: string): DexRow => ({ name, tag: L.monsterKind.trait, glif: actionGlyph('trait'), text: { ui } });
  const rows: DexRow[] = [
    ...(lr ? [ozellik(`Legendary Resistance (${lr}/Day)`, K.lr(lr))] : []),
    ...(m.regeneration ? [ozellik('Regeneration', K.regen(m.regeneration))] : []),
    ...(ek?.ozellik ?? []).map(ekSatir),
    ...(m.attacks ?? []).map(atkRow),
    ...(m.bonusActions?.length ? [{ name: m.bonusActions.map(cap).join(', '), tag: L.monsterKind.bonus, glif: actionGlyph('bonus'), text: { ui: K.bonusActs } } as DexRow] : []),
    ...abil.map((a): DexRow => ({ name: actName(a), tag: L.monsterKind[a.cost === 'bonus' ? 'bonus' : 'action'], glif: actionGlyph(a.cost === 'bonus' ? 'bonus' : 'action'), text: { ui: `${actText(a)}${dil(ek?.eylem?.[a.id])}` } })),
    ...(leg?.actions ?? []).map((a): DexRow => ({ name: actName(a), tag: K.legendary(leg?.uses ?? 3), glif: actionGlyph('legendary'), text: { ui: actText(a) } })),
  ];
  const f2 = m.faz2;
  const f2mech = f2 ? [f2.geciciCan ? K.phaseBits(String(f2.geciciCan), '', '', 0) : '', f2.zayiflikKaldir?.length ? K.weakLoss(f2.zayiflikKaldir.map(dmg).join(', ')) : '', f2.nefesDoldur ? K.breathRefill : '', f2.nefesAlan ? K.areaMul(f2.nefesAlan) : ''].filter(Boolean).join(' ') : '';
  const f2rows: DexRow[] = f2 ? [
    ...(f2.not ? [{ name: K.phase2, text: { tr: f2.not.tr, en: f2.not.en } }] : []),
    ...(f2mech ? [{ name: '—', text: { ui: f2mech } }] : []),
    ...(ek?.faz2 ?? []).map(ekSatir),
  ] : [];
  const mx = m as MuhurMonster;
  const condImmune = (m.unsupported ?? []).flatMap((u) => /^Durum bağışıklığı: (.+)$/.exec(u)?.[1]?.split(',').map((c) => fold(c.trim())) ?? []).filter((c) => CONDITION_IDS.includes(c));
  return {
    facts: [[K.evo, `${K.sv(mx.kademe ?? 0)} · ${cap(K.line(dmg(mx.element)))}`]],
    sections: [{ title: L.sec.monsterFeatures, rows }, ...(f2rows.length ? [{ title: K.phase2, rows: f2rows }] : [])],
    condImmune,
  };
}

type MuhurMonster = Monster & { kademe?: number; cizgi?: string; element?: string };
/** Görev UNUTULANLAR-1 PR 2: kartlara evrim şeridi. Mühür Ruhları `cizgi`/`kademe`den, öbür hatlar `x.evrimHatlari`dan; kartı olmayan evre atlanır. */
function evrimSeridi(kartlar: DexEntry[], x: Omit<DexExtras, 'mapNames'>): void {
  const kayit = new Map([...monsters, ...katalogMonsters].map((m) => [m.id, m]));
  const cizgiler = new Map<string, MuhurMonster[]>();
  for (const m of katalogMonsters as MuhurMonster[]) if (m.kaynak === MUHUR_KAYNAK && m.cizgi) cizgiler.set(m.cizgi, [...(cizgiler.get(m.cizgi) ?? []), m]);
  const muhur = [...cizgiler.values()].map((l) => l.sort((a, b) => (a.kademe ?? 0) - (b.kademe ?? 0)).map((m) => m.id));
  for (const hat of [...muhur, ...(x.evrimHatlari ?? [])]) {
    const evre = hat.flatMap((id) => { const e = kartlar.find((k) => k.id === id), m = kayit.get(id); return e && m ? [{ e, m }] : []; });
    if (evre.length < 2) continue;
    const serit = evre.map(({ e, m }) => ({ id: e.id, name: e.name, cr: String(m.cr), img: e.img ?? m.avatar ?? `monsters/${m.id}.webp` }));
    for (const { e } of evre) e.evrim = serit;
  }
}

/** Görev CANAVAR-ESYA: canavar kartına "Üstünde taşıdığı" (yalnız Dungeondex'te sayfası olan eşyalar). */
function tasinanEsya(kartlar: DexEntry[], esyalar: readonly DexEntry[], tablo: Record<string, string[]>): void {
  const sayfa = new Map(esyalar.map((e) => [e.id, e]));
  const kayit = new Map(items.map((i) => [i.id, i]));
  const ad = t().dex.pro.katNadirlik;
  for (const k of kartlar) {
    const l = (tablo[k.id] ?? []).flatMap((id) => { const e = sayfa.get(id), it = kayit.get(id); return e ? [{ id, name: e.name, nadirlik: ad[it ? itemTier(it) : 'siradan'] ?? '', img: `esya/kucuk/${id}.webp` }] : []; });
    if (l.length) k.tasinan = l;
  }
}

/** Faz 2 bölümünün başlığı: eşiği yarı canın altında olan (Cosmic Phoenix, 0 HP) "yarı can" yazmaz. */
const fazBaslik = (m: Monster): string => ((m.faz2?.esik ?? 0.5) < 0.5 ? t().dex.kat.phaseOnly : t().dex.kat.phase2);

/** Bütün kategorilerin kayıtları (dil değişince yeniden üretilir; ucuz). */
export function buildDex(x: DexExtras): Record<DexCat, DexEntry[]> {
  const L = t().dex;
  const en = (kind: string, id: string): string | undefined => x.en[kind]?.[id];
  const typeName = (type: string): string => L.creatureType[type.toLowerCase()] ?? cap(type);
  const condName = (id: string) => cfg.durumlar.find((d) => d.id === id)?.ad ?? cap(id);
  const condText = new Map(CONDITION_IDS.map((id) => [id, fold(condName(id))]));
  const spellsByName = new Map(spells.map((s) => [spellKey(s.name), s]));

  // Büyüler.
  const spellConds = (s: Spell): string[] => {
    const m = fold(JSON.stringify(s.mechanics ?? {}));
    return CONDITION_IDS.filter((id) => id !== 'exhaustion' && m.includes(`"${condText.get(id)}"`));
  };
  const buyu: DexEntry[] = spells.map((s) => {
    const cls = spellClassIds(s);
    const conds = spellConds(s);
    return {
      cat: 'buyu', id: s.id, name: s.name,
      header: `${s.level === 0 ? L.cantrip : L.level(s.level)} · ${s.school ?? ''}`.replace(/ · $/, ''),
      desc: { tr: trAciklama('buyu', s.id), en: en('buyu', s.id) },
      extra: spellDescriptions[s.id]?.tr ? { tr: spellDescriptions[s.id]?.tr, en: spellDescriptions[s.id]?.en } : undefined,
      facts: [
        [L.fact.casting, L.casting[s.castingTime] ?? s.castingTime],
        [L.fact.range, s.rangeFt === 0 ? L.self : s.rangeFt === 5 ? L.touch : L.ft(s.rangeFt)],
        ...(s.concentration ? [[L.fact.conc, L.yes] as [string, string]] : []),
        ...(s.area ? [[L.fact.area, `${L.shape[s.area.shape] ?? s.area.shape} ${L.ft(s.area.sizeFt)}`] as [string, string]] : []),
      ],
      sections: [],
      links: [
        ...cls.map((c): DexLink => ({ cat: 'buyu', filter: ['cls', c], label: L.spellsOf(className(c)) })),
        ...conds.map((c): DexLink => ({ cat: 'durum', id: c, label: condName(c) })),
      ],
      tags: [], f: { level: String(s.level), school: s.school ?? '', cls: cls.join('|') }, sort: `${s.level}${s.name}`,
      glif: spellGlyphs(s, spellRitual(s)),
    };
  });

  // Eşyalar: sihirli eşya, donanım, silah, zırh.
  const itemKind = (i: Item) => (isMagicItem(i) ? 'magic' : 'gear');
  const masteryOf = (w: Weapon) => classData.srdWeapons.find((s) => s.id === w.id)?.mastery;
  const esya: DexEntry[] = [
    ...items.map((i): DexEntry => ({
      cat: 'esya', id: i.id, name: i.name, header: [L.itemKind[itemKind(i)], ozelTurAdi(i)].filter(Boolean).join(' · '),
      // Görev KATALOG-1, METIN-DUZELT PR I: özgün eşyada açıklama yoksa tanıtım yazısı (iki dilde).
      desc: { tr: trAciklama('esya', i.id) ?? i.katalog?.ozet, en: en('esya', i.id) ?? i.katalog?.ozetEn, ui: trAciklama('esya', i.id) ?? i.katalog?.ozet ? undefined : itemSummary(i) },
      facts: [
        ...(i.attunement ? [[L.fact.attune, L.yes] as [string, string]] : []),
        ...(i.weight !== undefined ? [[L.fact.weight, L.lb(i.weight)] as [string, string]] : []),
        ...(i.charges ? [[L.fact.charges, String(i.charges)] as [string, string]] : []),
      ],
      sections: [],
      links: (i.spells ?? []).flatMap((s) => { const sp = spellsByName.get(spellKey(s.name)); return sp ? [{ cat: 'buyu' as const, id: sp.id, label: sp.name }] : []; }),
      tags: [], f: { kind: itemKind(i) }, sort: i.name, glif: itemGlyphs(i),
    })),
    // Görev KANCA-122 C: edinilemez silahlar (ateşli) Dungeondex'te yok.
    ...weapons.filter(obtainable).map((w): DexEntry => {
      const m = masteryOf(w);
      return {
        cat: 'esya', id: w.id, name: w.name, header: `${L.itemKind.weapon} · ${L.weaponCat[w.category] ?? w.category}`,
        desc: { ui: weaponDetail(w) },
        extra: m ? { tr: `${cap(m)}: ${masteryDescription(m, 'tr')}`, en: masteryDescription(m, 'en') ? `${cap(m)}: ${masteryDescription(m, 'en')}` : undefined } : undefined,
        facts: [[L.fact.damage, `${w.damage} ${w.damageType}`], ...(m ? [[L.fact.mastery, cap(m)] as [string, string]] : []),
          ...(w.weight !== undefined ? [[L.fact.weight, L.lb(w.weight)] as [string, string]] : [])],
        sections: [], links: [], tags: [], f: { kind: 'weapon' }, sort: w.name,
      };
    }),
    ...(armor as Array<(typeof armor)[number] & { srd?: string }>).filter((a) => a.srd).map((a): DexEntry => {
      const id = String(a.srd).split(':')[1]!;
      return {
        cat: 'esya', id, name: a.name, header: `${L.itemKind.armor} · ${L.armorType[a.type] ?? a.type}`,
        desc: { ui: armorDetail(a) },
        facts: [[L.fact.ac, String(a.baseAc)], ...(a.strength ? [[L.fact.strength, String(a.strength)] as [string, string]] : []),
          ...(a.stealthDisadvantage ? [[L.fact.stealth, L.disadvantage] as [string, string]] : []),
          ...(a.weight !== undefined ? [[L.fact.weight, L.lb(a.weight)] as [string, string]] : [])],
        sections: [], links: [], tags: [], f: { kind: 'armor' }, sort: a.name,
      };
    }),
  ];

  // Canavarlar.
  const monsterSpellIds = (id: string): Spell[] => {
    const sc = x.monsterSpells[id]?.spellcasting;
    const names = [...(sc?.atWill ?? []), ...(sc?.daily ?? []).flatMap((d) => d.spells)].map((s) => s.name);
    return [...new Map(names.flatMap((n) => { const s = spellsByName.get(spellKey(n)); return s ? [[s.id, s] as const] : []; })).values()];
  };
  // KATALOG-F2: katalog canavarlarından Dungeondex'e alınanlar (kadim yaratıklar; gizli varyantlar hariç).
  // KATALOG-DEX-DENGE-HAZIRLIK: Mühür Ruhu da (30 kayıt; kart `muhurCard`).
  const katalogDex = new Set(x.katalogDex ?? []);
  const muhur = katalogMonsters.filter((m) => m.kaynak === MUHUR_KAYNAK);
  const canavar: DexEntry[] = [...monsters, ...muhur, ...katalogMonsters.filter((m) => katalogDex.has(m.id))].map((m0: Monster) => {
    // GEM-IMZA-DOGRULA: taş ejderhada CA, can ve saldırılar savaştaki gibi (135 denge kolları + 138 `s138`; kayıt baz kalır).
    const m = gemHatOf(m0.id) ? gemTam3Monster(m0, CURRENT_RULES) : m0;
    const srd = x.srdMonsters[m.id];
    const type = x.monsterTypes[m.id] ?? srd?.type ?? m.creatureType ?? '';
    const isMuhur = m.kaynak === MUHUR_KAYNAK;
    const mc = isMuhur ? muhurCard(m, x, condName, getLang()) : null;
    const size = L.size[m.size ?? 'M'] ?? m.size ?? '';
    const place = x.monsterPlaces[m.id];
    const immune = mc ? mc.condImmune : (srd?.conditionImmunities ?? []).map((c) => fold(c)).filter((c) => CONDITION_IDS.includes(c));
    const ab = m.abilities as unknown as Record<string, number>;
    const kat = katalogDex.has(m.id) || isMuhur;
    const dmgList = (l?: string[]) => (l ?? []).map((d) => L.pro.dmg[d] ?? d).join(', ');
    // GEM-TAM Faz 1: Omega'nın yürüme hızı Toprak Bükme (toprağı bükerek kayma).
    const speed0 = typeof m.speed === 'number' ? (srd?.toprakBukme ? `${L.speedKind.earthBend} ${L.ft(m.speed)}` : L.ft(m.speed)) : String(m.speed);
    // KATALOG-F2: katalog canavarında uçuş, yüzme, tırmanma ve süzülme de yazılır (METIN-DUZELT PR B: `dex` alanında yoksa savaşın okuduğu "Hız:" notundan).
    const tirmanma = srd?.tirmanma ?? hizNotu(m, 'Climb'), kazma = srd?.kazma ?? hizNotu(m, 'Burrow');
    const speed = !kat ? speed0 : [...(m.suzulme ? [] : [speed0]), ...(m.fly ? [`${L.speedKind.fly} ${L.ft(m.fly)}`] : []), ...(m.swim ? [`${L.speedKind.swim} ${L.ft(m.swim)}`] : []),
      ...(tirmanma ? [`${L.speedKind.climb} ${L.ft(tirmanma)}`] : []), ...(kazma ? [`${L.speedKind.burrow} ${L.ft(kazma)}`] : []),
      ...(srd?.suzulme || suzulur(m) ? [L.speedKind.hover] : [])].join(' · ');
    const duyu = Object.entries(monsterSenses(m) ?? {}).map(([k, ft]) => `${cap(k)} ${L.ft(ft)}`);
    // Görev KESIM-VE-EKLEME: yeni yaratık ve füzyonun TR adı (TR arayüzde ikinci satır), vitrin görünümleri, giriş kartı bandı, ebeveynler.
    const lang = getLang();
    const adlar = x.katalogAdlar?.[m.id];
    const views = (x.katalogViews?.[m.id] ?? []).map((v) => ({ id: v.id, label: lang === 'en' ? v.ad.en : v.ad.tr, img: v.dosya, ...(v.savas ? { battle: true } : {}) }));
    const ebeveyn = x.fuzyonEbeveyn?.[m.id];
    return {
      // DUNGEONDEX-CILA K1: boyut ve tür etiketi arayüz dilinde ("Orta İnsansı" / "Medium Humanoid"); canavar adı İngilizce.
      cat: 'canavar', id: m.id, name: m.name, ...(lang === 'tr' && adlar && adlar.tr !== m.name ? { alt: adlar.tr } : {}), header: `${size} ${typeName(type)} · CR ${m.cr}`,
      ...(views.length ? { views, img: (views.find((v) => v.battle) ?? views[0])!.img } : {}),
      ...(x.katalogBanner?.[m.id] ? { banner: x.katalogBanner[m.id] } : {}),
      summary: { ui: L.monsterSummary(size, typeName(type), m.cr, m.ac, m.hp) },
      ...(x.katalogAnlati?.[m.id] ? { desc: { tr: x.katalogAnlati[m.id]!.tr, en: x.katalogAnlati[m.id]!.en } } : {}),
      facts: [
        ...(srd?.alignment ? [[L.fact.alignment, srd.alignment] as [string, string]] : []),
        ...(ebeveyn?.length ? [[L.yeni.ebeveyn, ebeveyn.map((e) => (lang === 'en' ? e.en : e.tr)).join(' + ')] as [string, string]] : []),
        [L.fact.ac, String(m.ac)], [L.fact.hp, srd?.hpZar ? `${m.hp} (${srd.hpZar})` : String(m.hp)], [L.fact.speed, speed],
        ...(srd?.diller?.length ? [[L.fact.languages, srd.diller.join(', ')] as [string, string]] : []),
        ...(kat ? [[L.footprint, L.hexes(hexCount(m.size ?? 'M'))] as [string, string]] : []),
        // KATALOG-DEX-DENGE-HAZIRLIK: katalog canavarında hasar bağışıklığı, direnç ve zayıflık; Mühür Ruhu'nda evrim basamağı.
        ...(kat && m.immunities?.length ? [[L.kat.immune, dmgList(m.immunities)] as [string, string]] : []),
        ...(kat && m.resistances?.length ? [[L.fact.resist, dmgList(m.resistances)] as [string, string]] : []),
        ...(kat && m.vulnerabilities?.length ? [[L.kat.vuln, dmgList(m.vulnerabilities)] as [string, string]] : []),
        ...(mc ? mc.facts : []),
        ...defenseFacts(m, L.kat.defense, getLang()),
        [L.fact.abilities, ['str', 'dex', 'con', 'int', 'wis', 'cha'].map((k) => `${k.toUpperCase()} ${ab[k] ?? '—'}`).join(' · ')],
        ...(m.darkvision ? [[L.fact.darkvision, L.ft(m.darkvision)] as [string, string]] : []),
        ...(duyu.length ? [[L.kat.senses, duyu.join(' · ')] as [string, string]] : []),
        // Görev BIYOM-BINEK: zorlu arazi sayılmayan zeminler.
        ...(((z) => (z.length ? [[L.kat.biome, z.map((a) => a[lang === 'en' ? 'en' : 'tr']).join(', ')] as [string, string]] : []))(alisikZeminler(m.id))),
        ...(m.attacks?.length ? [[L.fact.attacks, m.attacks.map((a) => a.name).join(', ')] as [string, string]] : []),
      ],
      // Kuyruk A İş 4: özellik ve eylemler (ad İngilizce, açıklama Türkçe `aciklamalar-tr-canavar.json`, `loadMonsterDescriptions`); eksikte "henüz yok".
      sections: [...(mc ? mc.sections : (x.monsterFeatures[m.id] ?? []).length ? [{ title: L.sec.monsterFeatures, rows: (x.monsterFeatures[m.id] ?? []).map((ft): DexRow => {
        const tr = trAciklama('canavar', ft.anahtar);
        return { name: ft.ad, tag: L.monsterKind[ft.tur] ?? ft.tur, glif: actionGlyph(ft.tur), text: tr ? { tr, en: en('canavar', ft.anahtar) } : { ui: L.noDesc } };
      }) }] : []), ...phaseSections(m.fazlar, L.kat.phases, getLang()),
      // FUZYON-KUYRUK 4: Mühür Ruhu dışındaki `faz2` bloğu da kartta (önceden yalnız `muhurCard` yazıyordu; Zincirli Heykel (Chained Colossus), Gonca-i Bükrek, Cosmic Phoenix (Kozmik Anka), Titan of Nightmare).
      // Notun kendisi geçici canı da yazar (Kozmik Anka), ayrı sayı satırı yok.
      ...(!mc && !m.fazlar?.length && m.faz2?.not ? [{ title: fazBaslik(m), rows: [{ name: fazBaslik(m), text: { tr: m.faz2.not.tr, en: m.faz2.not.en } }] }] : [])],
      links: [
        ...immune.map((c): DexLink => ({ cat: 'durum', id: c, label: L.immuneTo(condName(c)) })),
        ...monsterSpellIds(m.id).map((s): DexLink => ({ cat: 'buyu', id: s.id, label: s.name })),
      ],
      tags: isMuhur
        ? [L.monsterThemes['Mühür Ruhu'] ?? 'Mühür Ruhu', ...((m as Monster & { ortam?: string[] }).ortam ?? []).flatMap((o) => (x.mapNames[o] ? [x.mapNames[o]!] : []))]
        : [...(fuzyonEk.has(m.id) ? [L.monsterThemes['Füzyon'] ?? 'Füzyon'] : []), ...(place?.tema ? [L.monsterThemes[place.tema] ?? place.tema] : []), ...(egitimliBinek(m) ? [L.trainedMount] : []), ...(place?.ortam ?? []).flatMap((o) => (x.mapNames[o] ? [x.mapNames[o]!] : []))],
      // FUZYON-KUYRUK 2: füzyon sekmesi tek işaretten (`isFusionMonster`; ad kalıbına bakılmaz), `dexSearch` süzgeci gibi.
      f: { cr: crBand(m.cr), type, ...(isFusionMonster(m) ? { grup: DEX_FUSION } : {}) }, sort: `${String(crNum(m.cr)).padStart(6, '0')}${m.name}`,
    };
  });
  evrimSeridi(canavar, x);
  tasinanEsya(canavar, esya, x.canavarEsya ?? {});
  // Görev BOSS-ADLARI-DEX: kâğıt bosslar (Hex, Tarvok, Mora; yalnız Dungeondex, savaştaki canavar listesinde yok).
  canavar.push(...(x.bosslar ?? []).map((b) => ('pending' in b ? bossStubCard(b) : bossCard(b, condName, typeName, spellsByName, x.katalogAdlar))));

  // Türler.
  const cel = celestial as unknown as { ad: { tr: string; en: string }; hikaye: { tr: string; en?: string }; ozellikler: Array<{ id: string; en: string; tr: string; metin: { tr: string; en?: string } }>;
    awakening: { minLevel: number; secenekler: Record<string, { tr: string; en: string; metin: { tr: string; en?: string }; debuff?: { tr: string; en?: string } }> } };
  const tur: DexEntry[] = races.map((r) => {
    const sp = srdSpecies.species.find((s) => s.id === r.id);
    const isCel = r.id === 'celestial';
    const rows: DexRow[] = isCel
      ? cel.ozellikler.map((o) => ({ name: o.en, text: { tr: o.metin.tr, en: en('tur', `celestial/${o.id}`) ?? o.metin.en } }))
      : (sp?.traits ?? []).map((tr) => ({ name: tr.name, text: { tr: trAciklama('tur', `${r.id}/${tr.id}`), en: en('tur', `${r.id}/${tr.id}`) } }));
    const lineages = (r.lineages ?? []).map((l) => ({ id: `${r.id}/${l.id}`, name: dexLineageName(r.id, l) }));
    // DUNGEONDEX-CILA K3: Celestial'ın soyu yok; Göksel Uyanış seçenekleri alt soy listesinde değil, tür kartında bölüm (eksisi metnin sonunda).
    const awakening: DexRow[] = isCel ? Object.values(cel.awakening.secenekler).map((o) => {
      const with_ = (m: string, d: string | undefined) => (d ? `${m} ${L.sec.debuff}: ${d}` : m);
      return { name: o.en, ...(getLang() === 'tr' && o.tr !== o.en ? { tag: o.tr } : {}),
        text: { tr: with_(o.metin.tr, o.debuff?.tr), en: o.metin.en && (!o.debuff || o.debuff.en) ? with_(o.metin.en, o.debuff?.en) : undefined } };
    }) : [];
    return {
      cat: 'tur', id: r.id, name: r.name, header: L.species,
      desc: isCel ? { tr: cel.hikaye.tr, en: cel.hikaye.en } : undefined,
      facts: [[L.fact.size, (r.sizes ?? []).map((s) => L.size[s] ?? s).join(' / ')], [L.fact.speed, L.ft(r.speed)],
        ...(r.darkvision ? [[L.fact.darkvision, L.ft(r.darkvision)] as [string, string]] : []),
        ...(r.resistances?.length ? [[L.fact.resist, r.resistances.join(', ')] as [string, string]] : [])],
      sections: [{ title: L.sec.traits, rows }, ...(awakening.length ? [{ title: L.awakeningSec(cel.awakening.minLevel), rows: awakening }] : [])],
      links: lineages.map((l): DexLink => ({ cat: 'altsoy', id: l.id, label: l.name })),
      tags: isCel ? [L.story] : [], f: {}, sort: r.name,
    };
  });

  // Alt soylar (38 tür soyu; Celestial Göksel Uyanış DUNGEONDEX-CILA K3'ten beri Celestial tür kartında).
  const soyMetin = (altSoyMetin as unknown as { soylar: Record<string, { buff?: Array<{ tr: string; en?: string }>; debuff?: Array<{ tr: string; en?: string }> }> }).soylar;
  const altsoy: DexEntry[] = [
    ...races.flatMap((r) => (r.lineages ?? []).map((l): DexEntry => {
      const key = `${r.id}/${l.id}`;
      const lx = l as unknown as { ad?: { tr: string; en: string }; summary?: { tr: string; en?: string }; durum?: string };
      const m = soyMetin[key];
      return {
        cat: 'altsoy', id: key, name: dexLineageName(r.id, l), ...(lx.ad?.tr && r.id !== 'human' && lx.ad.tr !== l.name ? { alt: lx.ad.tr } : {}), header: `${L.lineageOf(r.name)}`,
        desc: lx.summary ? { tr: lx.summary.tr, en: lx.summary.en } : undefined,
        facts: [...(l.resistances?.length ? [[L.fact.resist, l.resistances.join(', ')] as [string, string]] : [])],
        sections: [
          ...(m?.buff?.length ? [{ title: L.sec.buff, rows: m.buff.map((b) => ({ name: '+', text: { tr: b.tr, en: b.en } })) }] : []),
          ...(m?.debuff?.length ? [{ title: L.sec.debuff, rows: m.debuff.map((b) => ({ name: '−', text: { tr: b.tr, en: b.en } })) }] : []),
        ],
        links: [{ cat: 'tur', id: r.id, label: r.name }], tags: lx.durum ? [L.status[lx.durum] ?? lx.durum] : [], f: { species: r.id }, sort: `${r.name}${dexLineageName(r.id, l)}`,
      };
    })),
  ];

  // Sınıflar (Görev DX-S): 12 sınıf kartı; sınıf seçenekleri (Eldritch Invocation, Metamagic) DUNGEONDEX-DUZEN'den beri kendi kategorilerinde.
  const { sinif, invocation, metamagic } = buildClasses(x, en);

  // Alt sınıflar (yüklü olanların hepsi: oyunun kendi + dış paket).
  const altsinif: DexEntry[] = classes.flatMap((c) => subclassesOf(c.id).map((s: SubclassDef): DexEntry => {
    const nm = displayName(s.name, c.id);
    return {
      cat: 'altsinif', id: s.id, name: nm.tr || nm.en || s.id, ...(nm.en && nm.en !== nm.tr ? { alt: nm.en } : {}),
      // DUNGEONDEX-DUZEN: rol satırı arayüz dilinde (EN arayüzde Türkçe rol yazıyordu; EN yoksa Türkçe).
      header: `${c.name} · ${(getLang() === 'en' ? s.role?.en : undefined) ?? s.role?.tr ?? ''}`.replace(/ · $/, ''),
      summary: s.role ? { tr: s.role.tr, en: s.role.en } : undefined,
      facts: [],
      sections: [{ title: L.sec.features, rows: s.features.flatMap((f): DexRow[] => [{
        name: f.name.en || f.name.tr, level: f.level, tag: L.status[f.status] ?? f.status, glif: actionGlyph(f.effect?.type),
        text: { tr: trAciklama('altsinif', `${c.id}/${s.id}:${f.id}`) ?? f.description?.tr, en: en('altsinif', `${c.id}/${s.id}:${f.id}`) ?? f.description?.en },
      }, ...(`${c.id}/${s.id}:${f.id}` === BURC_KEY ? BURCLAR.map((b): DexRow => ({ name: getLang() === 'en' ? b.ad.en : `${b.ad.tr} (${b.ad.en})`, text: b.kisa, img: `burc/kucuk/${b.id}.webp` })) : [])]) }],
      links: [{ cat: 'altsinif', filter: ['cls', c.id], label: L.subclassesOf(c.name) }, { cat: 'buyu', filter: ['cls', c.id], label: L.spellsOf(c.name) }]
        .filter((l) => l.cat !== 'buyu' || spells.some((sp) => spellClassIds(sp).includes(c.id))) as DexLink[],
      tags: [...(s.ev ? [L.houseRule] : []), ...(s.cinsiyet === 'kadin' ? [L.women] : s.cinsiyet === 'erkek' ? [L.men] : []),
        ...(s.features.some((f) => f.status === 'hikaye' || f.effect?.story) ? [L.story] : [])],
      f: { cls: c.id }, sort: `${c.name}${nm.tr}`,
    };
  }));

  // Feat'ler.
  const feat: DexEntry[] = allFeats().map((f) => {
    const tr = featInfo(f.id, 'tr');
    const enf = featInfo(f.id, 'en');
    return {
      cat: 'feat', id: f.id, name: f.name, header: L.featCat[f.category] ?? f.category,
      desc: tr ? { tr: `${tr.what} ${tr.example}`.trim(), en: enf ? `${enf.what} ${enf.example}`.trim() : en('feat', f.id) } : undefined,
      facts: [...(f.repeatable ? [[L.fact.repeatable, L.yes] as [string, string]] : [])],
      sections: [],
      links: backgrounds.filter((b) => b.feat === f.id).map((b): DexLink => ({ cat: 'gecmis', id: b.id, label: b.name.tr })),
      tags: [], f: { category: f.category }, sort: f.name,
    };
  });

  // Geçmişler.
  const gecmis: DexEntry[] = backgrounds.map((b) => {
    const bx = b as unknown as { ozgun?: boolean; skills?: string[]; abilities?: string[]; tool?: { tr: string; en: string }; summary?: { tr: string; en?: string } };
    const ft = allFeats().find((f) => f.id === b.feat);
    return {
      cat: 'gecmis', id: b.id, name: b.name.tr, ...(b.name.en && b.name.en !== b.name.tr ? { alt: b.name.en } : {}),
      header: bx.ozgun ? `${L.background} · ${L.original}` : L.background,
      desc: bx.summary ? { tr: bx.summary.tr, en: bx.summary.en } : undefined,
      facts: [
        ...(bx.abilities?.length ? [[L.fact.abilityBonus, bx.abilities.map((a) => a.toUpperCase()).join(', ')] as [string, string]] : []),
        ...(bx.skills?.length ? [[L.fact.skills, bx.skills.map(cap).join(', ')] as [string, string]] : []),
        ...(bx.tool ? [[L.fact.tool, bx.tool.tr] as [string, string]] : []),
      ],
      sections: [], links: ft ? [{ cat: 'feat', id: ft.id, label: ft.name }] : [], tags: [], f: {}, sort: b.name.tr,
    };
  });

  // Durumlar.
  const durum: DexEntry[] = cfg.durumlar.map((d) => ({
    cat: 'durum', id: d.id, name: d.ad, alt: (cfg.durumTr as Record<string, string>)[d.id], header: L.condition,
    desc: { tr: trAciklama('durum', d.id), en: en('durum', d.id) }, facts: [], sections: [],
    links: buyu.filter((s) => s.links.some((l) => l.cat === 'durum' && l.id === d.id)).map((s): DexLink => ({ cat: 'buyu', id: s.id, label: s.name })),
    tags: [], f: {}, sort: d.ad,
  }));

  const sortAll = (l: DexEntry[]) => l.sort((a, b) => a.sort.localeCompare(b.sort, 'en'));
  return { buyu: sortAll(buyu), esya: sortAll(esya), canavar: sortAll(canavar), tur: sortAll(tur), altsoy: sortAll(altsoy),
    sinif: sortAll(sinif), altsinif: sortAll(altsinif), invocation: sortAll(invocation), metamagic: sortAll(metamagic),
    feat: sortAll(feat), gecmis: sortAll(gecmis), durum: sortAll(durum) };
}

/** Kategorinin süzgeçleri (yalnız veride değeri olanlar). */
export function dexFilters(cat: DexCat, list: DexEntry[]): DexFilter[] {
  const L = t().dex;
  const vals = (key: string) => [...new Set(list.flatMap((e) => (e.f[key] ?? '').split('|').filter(Boolean)))];
  const mk = (key: string, label: string, opt: (v: string) => string, order?: (a: string, b: string) => number): DexFilter => {
    const v = vals(key);
    return { key, label, options: v.sort(order ?? ((a, b) => opt(a).localeCompare(opt(b), 'tr'))).map((value) => ({ value, label: opt(value) })) };
  };
  const num = (a: string, b: string) => Number(a) - Number(b);
  const out: DexFilter[] = [];
  if (cat === 'buyu') out.push(mk('level', L.filter.level, (v) => (v === '0' ? L.cantrip : L.level(Number(v))), num), mk('school', L.filter.school, (v) => v), mk('cls', L.filter.cls, className));
  if (cat === 'canavar') out.push(mk('cr', L.filter.cr, (v) => `CR ${v}`, (a, b) => cfg.crKademeleri.findIndex((k) => k.id === a) - cfg.crKademeleri.findIndex((k) => k.id === b)), mk('type', L.filter.type, (v) => L.creatureType[v.toLowerCase()] ?? cap(v)));
  if (cat === 'esya') out.push(mk('kind', L.filter.kind, (v) => L.itemKind[v] ?? v));
  if (cat === 'altsinif') out.push(mk('cls', L.filter.cls, className));
  if (cat === 'altsoy') out.push(mk('species', L.filter.species, (v) => races.find((r) => r.id === v)?.name ?? v));
  if (cat === 'feat') out.push(mk('category', L.filter.category, (v) => L.featCat[v] ?? v));
  return out.filter((f) => f.options.length > 1);
}

/** Arama + süzgeç. */
export function dexSearch(list: DexEntry[], query: string, sel: Record<string, string>): DexEntry[] {
  const q = fold(query.trim());
  return list.filter((e) => {
    for (const [k, v] of Object.entries(sel)) if (v && !(e.f[k] ?? '').split('|').includes(v)) return false;
    return !q || fold(e.name).includes(q) || (!!e.alt && fold(e.alt).includes(q));
  });
}

const ABILITY_IDS: Record<string, string> = { strength: 'str', dexterity: 'dex', constitution: 'con', intelligence: 'int', wisdom: 'wis', charisma: 'cha' };

/**
 * Görev DX-S: sınıf kartları ve sınıf seçenekleri (DUNGEONDEX-DUZEN: üç ayrı kategori; Invocation ve Metamagic sınıf değil). Kimlik = sınıf kimliği / Invocation kimliği / Metamagic kimliği
 * (`data/class-features.json`). Özellik adı İngilizce (SRD tablosu `data/srd/progression.json`), Türkçe açıklama
 * oluşturucuyla aynı zincirden (`featureSummary`: `aciklamalar-tr.json` `yetenek`, yoksa `aciklamalar.json` `features.tr`);
 * yoksa "açıklama yok". SRD'nin İngilizce özellik metni kullanılmaz.
 */
function buildClasses(x: DexExtras, en: (kind: string, id: string) => string | undefined): { sinif: DexEntry[]; invocation: DexEntry[]; metamagic: DexEntry[] } {
  const L = t().dex;
  const B = t().builder;
  const A = t().abilities;
  const ab = (id: string) => A[id] ?? id.toUpperCase();
  const primary = (raw: string): string => {
    const ids = raw.split(/ or | and /).map((w) => ABILITY_IDS[w.trim().toLowerCase()]).filter((v): v is string => !!v);
    return ids.map(ab).join(/ or /.test(raw) ? L.or : L.and);
  };
  const isCaster = (id: string) => spells.some((sp) => spellClassIds(sp).includes(id));
  const out: DexEntry[] = classes.map((c) => {
    const prog = classData.progression.find((p) => p.id === c.id);
    const cx = c as unknown as { hitDie: number; saves: string[]; armorTraining: string[]; weaponProficiency: string; martialWeaponProperties: string[];
      casting: { type: string; ability: string } | null; skillChoices?: { count: number; from: string[] | 'any' } };
    const rows: DexRow[] = (prog?.rows ?? []).flatMap((r) => r.features.map((f): DexRow => {
      const key = `${c.id}:${f.id}`;
      const tr = featureSummary({ key, id: f.id, from: 'class' }, c.id, undefined, 'tr') || undefined;
      return { name: f.name, level: r.level, glif: actionGlyph(classData.mechanics.features[key]?.type), text: tr ? { tr, en: en('yetenek', key) ?? (featureSummary({ key, id: f.id, from: 'class' }, c.id, undefined, 'en') || undefined) } : { ui: L.noFeatureDesc } };
    }));
    const options: DexRow[] = Object.entries(classData.mechanics.features).filter(([k, m]) => k.startsWith(`${c.id}:`) && m.options?.length)
      .flatMap(([k, m]) => (m.options ?? []).map((o): DexRow => ({
        name: prog?.rows.flatMap((r) => r.features).find((f) => `${c.id}:${f.id}` === k)?.name ?? k, text: { ui: B.featureOption[o.id] ?? o.id },
      })));
    const weapons = cx.weaponProficiency === 'martial' ? L.weaponProf.martial
      : cx.martialWeaponProperties.length ? L.weaponProf.simplePlus(cx.martialWeaponProperties.map(cap).join(L.or)) : L.weaponProf.simple;
    const progFeatures = new Set((prog?.rows ?? []).flatMap((r) => r.features.map((f) => f.id)));
    const links: DexLink[] = [
      { cat: 'altsinif', filter: ['cls', c.id], label: L.subclassesOf(c.name) },
      ...(isCaster(c.id) ? [{ cat: 'buyu', filter: ['cls', c.id], label: L.spellsOf(c.name) } as DexLink] : []),
      ...(progFeatures.has('fighting-style') ? [{ cat: 'feat', filter: ['category', 'Fighting Style'], label: L.fightingStyles } as DexLink] : []),
      ...(progFeatures.has('eldritch-invocations') ? [{ cat: 'invocation', label: L.cat.invocation ?? '' } as DexLink] : []),
      ...(progFeatures.has('metamagic') ? [{ cat: 'metamagic', label: L.cat.metamagic ?? '' } as DexLink] : []),
      ...(progFeatures.has('epic-boon') ? [{ cat: 'feat', filter: ['category', 'Epic Boon'], label: L.featCat['Epic Boon'] ?? 'Epic Boon' } as DexLink] : []),
    ];
    return {
      cat: 'sinif', id: c.id, name: c.name, header: L.classKind.class ?? '',
      summary: { ui: L.classSummary(cx.hitDie, primary(x.classPrimary[c.id] ?? '')) },
      facts: [
        [L.fact.hitDie, `d${cx.hitDie}`],
        ...(x.classPrimary[c.id] ? [[L.fact.primary, primary(x.classPrimary[c.id]!)] as [string, string]] : []),
        [L.fact.saves, cx.saves.map(ab).join(', ')],
        [L.fact.armorTraining, cx.armorTraining.length ? cx.armorTraining.map((a) => L.armorType[a] ?? a).join(', ') : L.none],
        [L.fact.weaponProf, weapons],
        ...(cx.skillChoices ? [[L.fact.skills, L.skillChoice(cx.skillChoices.count, Array.isArray(cx.skillChoices.from) ? cx.skillChoices.from.map((k) => t().skillNames[k] ?? k).join(', ') : L.anySkill)] as [string, string]] : []),
        ...(cx.casting ? [[L.fact.spellcasting, `${L.castingType[cx.casting.type] ?? cx.casting.type} · ${ab(cx.casting.ability)}`] as [string, string]] : []),
      ],
      sections: [{ title: L.sec.classFeatures, rows }, ...(options.length ? [{ title: L.sec.classOptions, rows: options }] : [])],
      links, tags: [], f: { kind: 'class' }, sort: c.name,
    };
  });
  const warlock = classes.find((c) => c.id === 'warlock');
  const invocation: DexEntry[] = [];
  for (const inv of allInvocations()) {
    const note = (inv as unknown as { note?: string }).note;
    const req = inv.requires ? allInvocations().find((v) => v.id === inv.requires) : undefined;
    invocation.push({
      cat: 'invocation', id: inv.id, name: inv.name, header: `${warlock?.name ?? 'Warlock'} · ${L.fromLevel(inv.minLevel)}`,
      desc: trAciklama('invocation', inv.id) ?? note ? { tr: trAciklama('invocation', inv.id) ?? note, en: en('invocation', inv.id) } : undefined,
      facts: [[L.fact.minLevel, L.level(inv.minLevel)], ...(inv.repeatable ? [[L.fact.repeatable, L.yes] as [string, string]] : [])],
      sections: [], links: [{ cat: 'sinif', id: 'warlock', label: warlock?.name ?? 'Warlock' }, ...(req ? [{ cat: 'invocation', id: req.id, label: req.name } as DexLink] : [])],
      tags: inv.status && inv.status !== 'ok' ? [B.legend[inv.status] ?? inv.status] : [], f: { kind: 'invocation' }, sort: inv.name,
    });
  }
  const sorcerer = classes.find((c) => c.id === 'sorcerer');
  const mm = Object.values(classData.mechanics.features).find((m) => m.metamagic)?.metamagic;
  const metamagic: DexEntry[] = [];
  for (const [id, cost] of Object.entries(mm?.costs ?? {})) {
    metamagic.push({
      cat: 'metamagic', id, name: B.metamagicName[id] ?? id, header: `${sorcerer?.name ?? 'Sorcerer'} · ${B.metamagicCost(cost)}`,
      desc: B.metamagicInfo[id] ? { ui: B.metamagicInfo[id] } : undefined,
      facts: [[L.fact.cost, B.metamagicCost(cost)]], sections: [],
      links: [{ cat: 'sinif', id: 'sorcerer', label: sorcerer?.name ?? 'Sorcerer' }], tags: [], f: { kind: 'metamagic' }, sort: B.metamagicName[id] ?? id,
    });
  }
  return { sinif: out, invocation, metamagic };
}
