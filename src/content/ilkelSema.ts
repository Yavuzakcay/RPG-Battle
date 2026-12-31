/**
 * Görev P0: ek paket etki ilkelleri ve çağrı yaratığı şeması (tek kaynak). Doğrulayıcı (`ilkelErrors`,
 * `yaratikErrors`), savaş yorumlayıcısı (`src/battle/paket/`) ve belge (`harita/belgeler/PAKET-ILKELLER.md`,
 * `npx vite-node scripts/paket-ilkeller-belge.ts` üretir; test eşitliği denetler) bu tabloyu okur. Paket yalnızca JSON
 * veridir: formüller yalnızca belirteç + zar + sabit (kod/ifade değerlendirilmez). Saf; tembel parçada (`content/`).
 */
import { spells } from '../data';
import bolgeler from '../../harita/_ortak/harita-bolgeleri.json';

export const DAMAGE_TYPES = ['acid', 'bludgeoning', 'cold', 'fire', 'force', 'lightning', 'necrotic', 'piercing', 'poison', 'psychic', 'radiant', 'slashing', 'thunder'] as const;
export const CONDITIONS = ['Blinded', 'Charmed', 'Deafened', 'Frightened', 'Grappled', 'Incapacitated', 'Invisible', 'Paralyzed', 'Petrified', 'Poisoned', 'Prone', 'Restrained', 'Stunned', 'Unconscious'] as const;
export const ABILITY_IDS = ['str', 'dex', 'con', 'int', 'wis', 'cha'] as const;
/** Formül belirteçleri: yeterlilik, yarısı (en az 1), karakter seviyesi, iki katı, yetenek değiştiricileri (en az 0), büyü değiştiricisi. */
export const FORMUL_TOKENS = ['$pbYari', '$pb', /** P12: seviyenin yarısı (aşağı, en az 1). */ '$lvlYari', '$lvl2', '$lvl',
  /** YAKINDA-SIFIR (136): yürüme hızı (ft); değiştiricinin en az 1'i (`$cha1`); WIS değiştiricisinin yarısı, en az 1. */ '$hiz', /** Tur 5: en yüksek canın yarısı (aşağı, en az 1). */ '$canYari', '$wisYari1', '$str1', '$dex1', '$con1', '$int1', '$wis1', '$cha1', '$buyu1',
  '$str', '$dex', '$con', '$int', '$wis', '$cha', '$buyu'] as const;
export const SURFACE_KINDS = ['oil', 'water', 'ice', 'fire', 'burningWeb', 'steam', 'slick', 'poison', /** METIN-DUZELT PR H */ 'acid'] as const;
export const BARRIER_KINDS = ['cizili-duvar', 'dost-kalkani', 'enkaz-yigini'] as const;
/** Yaratık türleri (süzgeç alanları). */
export const YARATIK_TURLERI = ['aberration', 'beast', 'celestial', 'construct', 'dragon', 'elemental', 'fey', 'fiend', 'giant', 'humanoid', 'monstrosity', 'ooze', 'plant', 'undead'] as const;
export const SIZES = ['T', 'S', 'M', 'L', 'H', 'G'] as const;
/** Ödünç jeton arketipleri → mevcut canavar görseli (`public/monsters/<id>.webp`). Bilinmeyen/eksik: `yaratik` (yedek). */
export const JETON_ARKETIP: Record<string, string> = {
  ejderha: 'red-dragon-wyrmling', element: 'fire-elemental', ruzgar: 'air-elemental', kurt: 'dire-wolf', kopek: 'mastiff', bocek: 'giant-spider',
  golem: 'animated-armor', melek: 'deva', peri: 'sprite', binek: 'draft-horse', kus: 'hawk', zombi: 'zombie', iskelet: 'skeleton',
  hayalet: 'specter', bitki: 'awakened-tree', dokunac: 'roper', seytan: 'imp', kukla: 'homunculus', yaratik: 'wolf',
};
export const JETON_YEDEK = 'yaratik';

/** Tetik: ilkelin ne zaman çalıştığı. */
export const TETIKLER = ['pasif', 'eylem', 'bonus', 'serbest', 'isabet', 'turBasi', 'turSonu', 'savasBasi', 'oldurunce', 'hasarAlinca', 'sifirCan', 'tepki', /** P7: slotlu büyü yapınca. */ 'buyuYuvasi',
  /** BOSS-ESYA-KANCA (113): menzildeki (koşullu) düşman düşünce ya da kurtulmada doğal 1 atınca (`kaynakYenile`). */ 'dusmanOlayi',
  /** KUCUK-MOTOR 3 (202): işaretlediğin düşman düşünce (`isaret.aktar`; tepkiyle, kaynak harcamadan). */ 'isaretliOlunce',
  /**
   * YAKINDA-SIFIR (kural sürümü 136; `paket/p136.ts`, komut sonu tarayıcısı): komutta bir düşmana hasar verdin (`olayTurleri`,
   * `olayKaynagi`), bir düşmanın kurtulma isteğini geçtin, bir yaratığı iyileştirdin, bir düşmana durum verdin, Dash yaptın,
   * atlayıp indin, 5 ft içinden yakın dövüş isabeti aldın, yakın dövüş saldırısı seni ıskaladı, iyileştirme aldın, turun bitti
   * (`turSonu`), turunu hiçbir düşmana saldırmadan bitirdin. Olaydaki karşı yaratık hedef `vurulan`/`olaydaki`.
   */
  'hasarVerince', 'kurtulunca', 'iyilestirince', 'durumVerince', 'dashYapinca', 'ziplayinca', 'yakinVuruldum', 'iskalandim', 'iyilesince', 'saldirmadanTurSonu', 'kurtulamadi', 'buyuVerince', 'uzaktanIskalandim', 'bicimeGirince', 'flurryYapinca',
  /** METIN-DUZELT PR F (208): bir dosta Bardic Inspiration verdin ya da onu büyüyle iyileştirdin; yakından ya da uzaktan vuruldun. */ 'destekVerince', 'vuruldum',
  /** METIN-DUZELT PR G (212): Dash yaptığın turda 5 ft yakınından geçtin ya da Shove/Grapple'ın tuttu (düşman başına turda bir; `hasar`). */ 'temas',
  /** KATALOG-GUC (218): yay ya da arbalet atışında, zardan önce sahibi seçer (`bicim`; özel ok); menzilli silah saldırın ıskaladı. */ 'atista', 'iska'] as const;
/** YAKINDA-SIFIR (136): komut sonu olay tetikleri (`turSonu` dahil). `uzaktanIskalandim`: 5 ft dışından (menzilli silah ya da büyü) saldırı seni ıskaladı; `bicimeGirince`: Wild Shape/Polymorph biçimine girdin. */
export const OLAY_TETIKLERI = ['hasarVerince', 'kurtulunca', 'iyilestirince', 'durumVerince', 'dashYapinca', 'ziplayinca', 'yakinVuruldum', 'iskalandim', 'iyilesince', 'saldirmadanTurSonu', 'kurtulamadi', 'buyuVerince', 'uzaktanIskalandim', 'bicimeGirince', 'flurryYapinca', 'destekVerince', 'vuruldum', 'turSonu'] as const;
export type Tetik = typeof TETIKLER[number];
/** Düğme üreten tetikler (aynı özellikte aynı tetikli ilkeller tek düğmede, sırayla). */
export const DUGME_TETIKLERI: readonly Tetik[] = ['eylem', 'bonus', 'serbest'];
/** Koşul sözcükleri; `bicim:<id>` ve `isaretli:<id>` önekli. */
export const KOSULLAR = ['ofke', 'yarimCanAlti', 'zirhsiz', 'avantajli', 'dostBitisik', 'konsantrasyon', /** P6. */ 'buyuTurunda', 'seviyeliBuyuTurunda', /** P7: hedef sahibinden büyük. */ 'hedefBuyuk',
  /** P9: bu tur Flurry of Blows sürüyor; savaşın ilk turu. */ 'flurryVurusu', 'ilkTur', /** P11: zar yarışını kazandığın hedef. */ 'zarYarisi',
  /**
   * GECE-KATALOG-KALAN (kural sürümü 110; katalog eşya kancaları `paket.s110`): canın yarısı ya da altı, yaralı (canı tam değil),
   * kalkansız; hedefin canı yarısı ya da altı, hedef tam canda, kritik vuruş, hedef bu savaşın 1. turunda henüz oynamadı.
   * Önekliler: `hedefDurum:<A>/<B>` (hedefte durumlardan biri), `hedefTur:<a>/<b>` (yaratık türü), `hedefBoyut:<T|S|M|L|H|G>` (en az).
   */
  'yariCan', 'yarali', 'kalkansiz', 'hedefYariCan', 'hedefTamCan', 'kritik', 'hedefOynamadi',
  /** KANCA-122 (kural sürümü 122): bir yaratığın midesindesin (Swallow); hedef seni tutuyor (Grappled kaynağı). */
  'yutuldu', 'hedefTutan',
  /**
   * YAKINDA-SIFIR (kural sürümü 136; `paket/p136.ts`): hedef konsantrasyonda; sen gizlisin (Hide); senin / hedefin altıgeni loş ya da
   * karanlık, parlak; hedef / sen su altıgeninde ya da su yüzeyinde; sen hedeften en az 10 ft yüksektesin; hedef havada; hedef yaşayan
   * (Undead/Construct değil); kendi turundasın; diğer elinde silah ya da kalkan yok; kalkan tutuyorsun; hedef metal zırhlı; hedef
   * yanıyor (Burning ya da yanma etkisi); hedef buz/kar altıgeninde; hedef biçim değiştirmiş (Wild Shape/Polymorph, likantrop, Fiend);
   * bineğin üstündesin; bu tur en az 20 ft yürüdün; bu tur Dash yaptın; bu tur atladın; yerdesin (havada değil).
   * Önekliler: `hedefAcEnAz:<n>`, `turEnCok:<n>` (savaşın ilk n turu), `yanEl:<silah>` (yan elinde bu silah), `kendiYuzey:<tür>`,
   * `hedefYuzey:<tür>` (altıgende bu yüzey ya da bu kimlikli büyü alanı: entangle, plant-growth…), `kendiMod:<yetenek>:<n>` (değiştiricin en az n), `hedefBoyutEnCok:<boy>`; `kritikDegil` (isabet kritik değil);
   * `bagliSilah` (paket silah bağıyla bağlı bir silahın var, `silahBagi`); `kendiSekilli` (Wild Shape/Polymorph biçimindesin).
   */
  'hedefKonsantrasyon', 'gizli', 'kendiLos', 'hedefLos', 'kendiParlak', 'hedefParlak', 'hedefSuda', 'kendiSuda', 'yuksekten', 'hedefUcan', 'hedefYasayan',
  'kendiTurunda', 'tekSilah', 'kalkanli', 'hedefMetal', 'hedefYaniyor', 'hedefBuzda', 'hedefSekilli', 'binekte', 'kosu20', 'dashTurunda', 'ziplamaTurunda', 'kendiYerde', 'kritikDegil', 'bagliSilah', /** 218: bu eşyanın silahı sana bağlı. */ 'bagliBuSilah', /** 218: Kozmik Alev Çatlağı açık değil. */ 'catlakYok', 'kendiSekilli',
  /** YAKINDA-SIFIR Tur 4 (136): geçici canın var; canın en yüksek canının çeyreğinin altında (0'dan büyük); olaydaki yaratık sen değilsin; hedefe sen meydan okudun (`meydanOkuma`). Önekli `kendiZemin:<harfler>` (altıgeninin zemin harfi). */
  'gecicCanli', 'canCeyrekAlti', 'hedefBaskasi', 'hedefMeydan',
  /** YAKINDA-SIFIR Tur 5 (136): çılgın değilsin (`zarEtkisi.cilginlik` etkisi sende yok). Önekli `hedefDirenc:<tür>/<tür>` (hedefin bu türlerden birine direnci var). */
  'cilginDegil',
  /** KUCUK-MOTOR 2 (199; `paket/p199.ts`): hedefi (tepkide saldıranı) sen lanetledin: `isaret` `kargis`, Hex ya da Bestow Curse. */
  'lanetledim',
  /** HEX-TAKIM (214; `ikiForm214.ts`): hedef senin zincirinin sarmalında. */
  'sarmalimda',
  /** KATALOG-GUC (218; `paket/p136.ts`): Silence alanında değilsin; Rage ya da savaş duruşu açık. Önekli `veya:a|b`: sözcüklerden biri doğru. */
  'sessizlikteDegil', 'savasDurusu'] as const;
/** GECE-KATALOG-KALAN (110): önekli hedef koşulları; KANCA-122 (122): `kendiDurum:<A>/<B>` (kendinde durumlardan biri). */
export const KOSUL_ONEKLERI = /^(hedefDurum:[A-Z][A-Za-z]+(\/[A-Z][A-Za-z]+)*|kendiDurum:[A-Z][A-Za-z]+(\/[A-Z][A-Za-z]+)*|hedefTur:[a-z]+(\/[a-z]+)*|hedefBoyut:[TSMLHG]|hedefAcEnAz:\d+|turEnCok:\d+|yanEl:[a-z-]+|kendiYuzey:[a-zA-Z-]+(\/[a-zA-Z-]+)*|hedefYuzey:[a-zA-Z-]+(\/[a-zA-Z-]+)*|kendiMod:(str|dex|con|int|wis|cha):-?\d+|hedefBoyutEnCok:[TSMLHG]|kendiZemin:[a-zA-Z.~#]+|hedefDirenc:[a-z]+(\/[a-z]+)*|veya:[a-zA-Z0-9:/-]+(\|[a-zA-Z0-9:/-]+)+)$/;
/** P6: `harita:<bölge>` koşulunun bölgeleri (`harita/_ortak/harita-bolgeleri.json`). */
export const HARITA_TEMALARI: readonly string[] = ((bolgeler as { bolgeler?: Array<{ id: string }> }).bolgeler ?? []).map((b) => b.id);
export const HEDEFLER = ['kendi', 'dost', 'dostVeyaKendi', 'dostlar', 'dusman', 'dusmanlar', 'bitisikDusmanlar', 'alan', 'vurulan',
  /** YAKINDA-SIFIR (136): olay tetiğindeki karşı yaratık, tarafı ne olursa olsun (iyileştirilen dost, hasar verilen düşman); vurulanın `yaricapFt` çevresindeki düşmanlar (vurulan dahil, `vurulanHaric` değilse). */ 'olaydaki', 'vurulanCevresi',
  /** BOYUT-GERCEK-2 (190): sahibin bu paketten çağırdığı yaratık(lar). */ 'cagri'] as const;
export type Hedef = typeof HEDEFLER[number];

export type AlanTip = 'tamsayi' | 'sayi' | 'bool' | 'metin' | 'enum' | 'formul' | 'hasarTuru' | 'hasarTurleri' | 'durum' | 'durumlar'
  | 'yetenek' | 'yetenekler' | 'kaynakRef' | 'save' | 'yaratikRef' | 'buyular' | 'kosullar' | 'sure' | 'kimlik' | 'enumListe' | 'yaratikRefler'
  /** P12: `{ "sayi": 8 }` (oyuncunun seçtiği büyü listesi), vertigo tablosu (satır listesi). */
  | 'rastgeleListe' | 'vertigoTablo'
  /** U1a: `ucus.kullanim` (`{ "sayi", "yenilenme" }`) ve `ucus.esikSonrasi` (uçuş parametrelerinin alt kümesi). */
  | 'kullanim' | 'ucusEsik'
  /** Görev BOSS-ESYA-KANCA (113): iç içe nesne/liste; denetim alanın `dogrula` işlevinde. */
  | 'nesne';
export interface AlanSpec {
  tip: AlanTip;
  zorunlu?: boolean;
  varsayilan?: unknown;
  degerler?: readonly string[];
  /** Belge: kısa açıklama. */
  not: string;
  /** Yorumlayıcı bu alanı yaklaşık uygular (alan kullanılırsa ilkel "kısmi"). */
  kismi?: string;
  /** BOSS-ESYA-KANCA: `nesne` alanının denetimi (true: hatalı). */
  dogrula?: (v: unknown) => boolean;
}
export interface IlkelSpec {
  /** Belge: ne yapar. */
  not: string;
  /** İzin verilen tetikler (ilki varsayılan). */
  tetikler: readonly Tetik[];
  /** İzin verilen hedefler (ilki varsayılan; yoksa hedef alanı yok). */
  hedefler?: readonly Hedef[];
  alanlar: Record<string, AlanSpec>;
  /** Hangi mevcut sistemi kullanır, hangi kancaya bağlanır (belge). */
  sistem: string;
  /** SRD tarzı KURGUSAL örnek (belge; test doğrular). */
  ornek: Record<string, unknown>;
  /** Bu tetik/hedef birleşimleri yaklaşık (belge + kısmi tespiti). */
  kismiTetik?: readonly Tetik[];
}

const F = (not: string, extra: Partial<AlanSpec> = {}): AlanSpec => ({ tip: 'formul', not, ...extra });
const N = (not: string, extra: Partial<AlanSpec> = {}): AlanSpec => ({ tip: 'tamsayi', not, ...extra });
const B = (not: string, varsayilan = false, extra: Partial<AlanSpec> = {}): AlanSpec => ({ tip: 'bool', not, varsayilan, ...extra });
const E = (degerler: readonly string[], not: string, extra: Partial<AlanSpec> = {}): AlanSpec => ({ tip: 'enum', degerler, varsayilan: degerler[0], not, ...extra });
const SURE: AlanSpec = { tip: 'sure', varsayilan: 10, not: 'Süre: tur sayısı (1 tur = 6 sn), "kalici" (savaş boyu) ya da KANCA-122 (122+): "tur" (yalnız bu tur: sahibinin bu turunun sonunda biter; `isaret`, `zarEtkisi`), "hedefTurBasi" / "hedefTurSonu" (etkiyi taşıyanın bir sonraki turunun başına / sonuna dek; `durumUygula`, `zarEtkisi`, `isaret`, `iyilesmeYok`; 121 ve altı yalnız bu tur); 198: "hedefSonrakiTurSonu" (taşıyanın SONRAKİ turunun sonu: kendi turunda konduysa o tur sayılmaz; `durumUygula`, `surekliHasar`, `alanKurtulma.durumlar`).' };
const MENZIL: AlanSpec = N('Hedef menzili (ft).', { varsayilan: 30 });
const YARICAP: AlanSpec = N('Alan/çoklu hedef yarıçapı (ft; `dostlar`, `dusmanlar`, `alan` hedefinde).', { varsayilan: 10 });
const SAVE: AlanSpec = { tip: 'save', not: 'Kurtulma: `{ "yetenek": "wis", "dc": "buyu" | 14 | ["wis","cha"], "yari": false }`. dc: "buyu" büyü DC\'si (yoksa 8 + PB + en iyi INT/WIS/CHA), sayı sabit, liste 8 + PB + listedeki en iyi değiştirici. `yari`: başarıda yarım hasar.' };

// ---------------------------------------------------------------- BOSS-ESYA-KANCA (113): iç içe alan denetimleri
const isObj0 = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const sureOk = (v: unknown) => v === 'kalici' || v === 'hedefSonrakiTurSonu' || (Number.isInteger(v) && (v as number) >= 1 && (v as number) <= 100);
const intOk = (v: unknown) => Number.isInteger(v) && (v as number) >= 0 && (v as number) <= 1000;
const onlyKeys = (v: Record<string, unknown>, keys: string[]) => Object.keys(v).every((k) => keys.includes(k));
const dmgOk = (v: unknown) => typeof v === 'string' && (DAMAGE_TYPES as readonly string[]).includes(v);
const condOk = (v: unknown) => typeof v === 'string' && (CONDITIONS as readonly string[]).includes(v);
const hasarListesiHata = (v: unknown) => !Array.isArray(v) || v.length === 0 || v.length > 4
  || v.some((x) => !isObj0(x) || !onlyKeys(x, ['zar', 'hasarTuru']) || !formulOk(x.zar) || !dmgOk(x.hasarTuru));
const durumListesiHata = (v: unknown) => !Array.isArray(v) || v.length === 0 || v.length > 4
  || v.some((x) => !isObj0(x) || !onlyKeys(x, ['durum', 'sure']) || !condOk(x.durum) || (x.sure !== undefined && !sureOk(x.sure)));
const zarEsikHata = (v: unknown) => !isObj0(v) || !onlyKeys(v, ['zar', 'enAz']) || !formulOk(v.zar) || !intOk(v.enAz);
const kontrolEkiHata = (v: unknown) => !isObj0(v) || !onlyKeys(v, ['yetenek', 'ek']) || [v.yetenek, v.ek].some((x) => !(ABILITY_IDS as readonly string[]).includes(x as string));
const saveHata = (v: unknown) => !isObj0(v) || !(ABILITY_IDS as readonly string[]).includes(v.yetenek as string) || !onlyKeys(v, ['yetenek', 'dc', 'yari'])
  || !(v.dc === undefined || v.dc === 'buyu' || (Number.isInteger(v.dc) && (v.dc as number) >= 1 && (v.dc as number) <= 30)) || (v.yari !== undefined && typeof v.yari !== 'boolean');
const bicimlerHata = (v: unknown) => !Array.isArray(v) || v.length === 0 || v.length > 12 || v.some((x) => typeof x !== 'string');
const itmeHata = (v: unknown) => !isObj0(v) || !onlyKeys(v, ['yon', 'mesafeFt', 'merkezden']) || (v.merkezden !== undefined && typeof v.merkezden !== 'boolean') || !['it', 'cek'].includes(v.yon as string) || !intOk(v.mesafeFt);
const uykuHata = (v: unknown) => !isObj0(v) || !onlyKeys(v, ['sure', 'turBasiZar', 'turBasiHasarTuru', 'uyandiranTurler'])
  || (v.sure !== undefined && !sureOk(v.sure)) || (v.turBasiZar !== undefined && !formulOk(v.turBasiZar)) || (v.turBasiHasarTuru !== undefined && !dmgOk(v.turBasiHasarTuru))
  || (v.uyandiranTurler !== undefined && (!Array.isArray(v.uyandiranTurler) || v.uyandiranTurler.some((t) => !dmgOk(t))));
const durumluHata = (v: unknown) => !isObj0(v) || !onlyKeys(v, ['durum', 'hasarlar', 'durumlar', 'uyku']) || !condOk(v.durum)
  || (v.hasarlar !== undefined && hasarListesiHata(v.hasarlar)) || (v.durumlar !== undefined && durumListesiHata(v.durumlar)) || (v.uyku !== undefined && uykuHata(v.uyku));
const zeminHata = (v: unknown) => !isObj0(v) || !onlyKeys(v, ['sure', 'kurtulmaZari', 'zorluArazi']) || !sureOk(v.sure) || (v.zorluArazi !== undefined && typeof v.zorluArazi !== 'boolean')
  || (v.kurtulmaZari !== undefined && (!isObj0(v.kurtulmaZari) || !(ABILITY_IDS as readonly string[]).includes(v.kurtulmaZari.yetenek as string)
    || typeof v.kurtulmaZari.zar !== 'string' || !/^[+-]?\d+d\d+$/.test(v.kurtulmaZari.zar)));
const suretHata = (v: unknown) => !isObj0(v) || !onlyKeys(v, ['save', 'zar', 'hasarTuru', 'durum', 'sure']) || saveHata(v.save) || !formulOk(v.zar) || !dmgOk(v.hasarTuru)
  || (v.durum !== undefined && !condOk(v.durum)) || (v.sure !== undefined && !sureOk(v.sure));
/** `olumdenDon.patlama`: kendinden çıkan `alanKurtulma` alanları (tur ve tetik yok). */
const patlamaHata = (v: unknown) => !isObj0(v) || ilkelErrors([{ ...v, tur: 'alanKurtulma', tetik: 'eylem' }], 'patlama', { kaynaklar: new Set(), sinifKaynaklari: new Set(), yaratiklar: new Set() }).length > 0;
/** YAKINDA-SIFIR (136): `alanKurtulma` ekleri. */
/** KATALOG-GUC (218): kurtulmayı geçemeyenin altındaki yüzey; düğmenin beceri kontrolü. */
const basarisizYuzeyHata = (v: unknown) => !isObj0(v) || !onlyKeys(v, ['yuzey', 'sure', 'suda']) || !(SURFACE_KINDS as readonly string[]).includes(v.yuzey as string)
  || (v.sure !== undefined && !tamSayi(v.sure, 1, 20)) || (v.suda !== undefined && typeof v.suda !== 'boolean');
const kontrolHata = (v: unknown) => !isObj0(v) || !onlyKeys(v, ['beceri', 'dc']) || typeof v.beceri !== 'string' || !tamSayi(v.dc, 1, 30);
const surekliHata = (v: unknown) => !isObj0(v) || !onlyKeys(v, ['zar', 'hasarTuru', 'sure', 'iyilesinceBiter', 'yanma']) || !formulOk(v.zar) || !dmgOk(v.hasarTuru)
  || (v.sure !== undefined && /** 218: sönene dek */ v.sure !== 'kalici' && !(Number.isInteger(v.sure) && (v.sure as number) >= 1 && (v.sure as number) <= 20));
const basarisizEtkiHata = (v: unknown) => !isObj0(v) || !onlyKeys(v, ['tepkiYok', 'konsDez', 'acBonusu', 'hizFt', 'sure', 'iyilesmeYok', 'konsKir']) || Object.keys(v).length === 0
  || (v.acBonusu !== undefined && !formulOk(v.acBonusu)) || (v.hizFt !== undefined && !formulOk(v.hizFt)) || (v.sure !== undefined && !sureOk(v.sure));
/** METIN-DUZELT PR G (212): `tepki.sonra`, `hucum.yuzey`, `sicrayisSaldirisi.isabette`. */
const sonraHata = (v: unknown) => !isObj0(v) || !onlyKeys(v, ['isin', 'yuzey', 'isabetEk']) || Object.keys(v).length === 0
  || (v.isin !== undefined && (!isObj0(v.isin) || !onlyKeys(v.isin, ['zar', 'hasarTuru', 'save']) || !formulOk(v.isin.zar) || !dmgOk(v.isin.hasarTuru) || saveHata(v.isin.save)))
  || (v.yuzey !== undefined && (!isObj0(v.yuzey) || !onlyKeys(v.yuzey, ['yuzey', 'yaricapFt', 'sure']) || v.yuzey.yuzey !== 'steam' || !tamSayi(v.yuzey.yaricapFt, 5, 30) || !tamSayi(v.yuzey.sure, 1, 10)))
  || (v.isabetEk !== undefined && !formulOk(v.isabetEk));
const izYuzeyHata = (v: unknown) => !isObj0(v) || !onlyKeys(v, ['yuzey', 'sure']) || v.yuzey !== 'fire' || !tamSayi(v.sure, 1, 10);
const isabetteHata = (v: unknown) => !isObj0(v) || v.tur !== 'surekliHasar' || ilkelErrors([{ ...v, tetik: 'isabet' }], 'isabette', { kaynaklar: new Set(), sinifKaynaklari: new Set(), yaratiklar: new Set() }).length > 0;
/** METIN-DUZELT PR H (211). */
const tamSayi = (v: unknown, enAz: number, enCok: number) => Number.isInteger(v) && (v as number) >= enAz && (v as number) <= enCok;
const durumDcHata = (v: unknown) => !isObj0(v) || !onlyKeys(v, ['durumlar', 'ek']) || !Array.isArray(v.durumlar) || !v.durumlar.length || !v.durumlar.every(condOk) || !tamSayi(v.ek, 1, 5);
const turDcHata = (v: unknown) => !isObj0(v) || !onlyKeys(v, ['tur', 'ek']) || !dmgOk(v.tur) || !tamSayi(v.ek, 1, 5);
const atesPatlarHata = (v: unknown) => !isObj0(v) || !onlyKeys(v, ['zar', 'dc', 'yaricapFt']) || !formulOk(v.zar) || !tamSayi(v.dc, 1, 30) || !tamSayi(v.yaricapFt, 5, 60);
const zayifNoktaHata = (v: unknown) => !isObj0(v) || !onlyKeys(v, ['yaricapFt', 'zar', 'tur']) || !formulOk(v.zar) || !dmgOk(v.tur) || !tamSayi(v.yaricapFt, 5, 60);
/** METIN-DUZELT PR H (211): `alanKurtulma.basariliEtki`. */
const basariliEtkiHata = (v: unknown) => basarisizEtkiHata(v) || !onlyKeys(v as Record<string, unknown>, ['acBonusu', 'hizFt', 'sure']);
const yuzeyHata = (v: unknown) => !isObj0(v) || !onlyKeys(v, ['yuzey', 'sure']) || !(SURFACE_KINDS as readonly string[]).includes(v.yuzey as string)
  || (v.sure !== undefined && !(Number.isInteger(v.sure) && (v.sure as number) >= 1 && (v.sure as number) <= 20));
/** Görev TEMIZLIK-DND D (137): `alanKurtulma.turEk`. */
const turEkHata = (v: unknown) => !isObj0(v) || !onlyKeys(v, ['tur', 'hasarlar', 'durumlar']) || typeof v.tur !== 'string'
  || (v.hasarlar !== undefined && hasarListesiHata(v.hasarlar)) || (v.durumlar !== undefined && durumListesiHata(v.durumlar));
const OBJ = (not: string, dogrula: (v: unknown) => boolean, extra: Partial<AlanSpec> = {}): AlanSpec => ({ tip: 'nesne', not, dogrula, ...extra });
/** Kilit turu: silah hasar zarı ("1d8"). */
const zarHata = (v: unknown) => typeof v !== 'string' || !/^\d{1,2}d(4|6|8|10|12)$/.test(v);
/** KANCA-122 `ekSaldiri.silah`: zar zorunlu, menzil iki sayı, yetenek str/dex. */
const silahHata = (v: unknown): boolean => {
  if (!isObj0(v)) return true;
  const o = v as Record<string, unknown>;
  if (typeof o.zar !== 'string' || !/^\d+d\d+$/.test(o.zar)) return true;
  if (o.menzil !== undefined && !(Array.isArray(o.menzil) && o.menzil.length === 2 && o.menzil.every((x) => typeof x === 'number' && x > 0))) return true;
  if (o.bonus !== undefined && !(Number.isInteger(o.bonus) && (o.bonus as number) >= 0 && (o.bonus as number) <= 5)) return true;
  if (o.yetenekHasarYok !== undefined && typeof o.yetenekHasarYok !== 'boolean') return true;
  return o.yetenek !== undefined && o.yetenek !== 'str' && o.yetenek !== 'dex' && o.yetenek !== 'strInt';
};

/** Bütün ilkellerde ortak alanlar (`tur` dışında hepsi isteğe bağlı). */
export const ORTAK_ALANLAR: Record<string, AlanSpec> = {
  tur: { tip: 'metin', zorunlu: true, not: 'İlkelin adı (aşağıdaki listeden).' },
  id: { tip: 'kimlik', not: 'Bu ilkelin kimliği (özellik içinde benzersiz; `bicim:<id>`, `isaretli:<id>` koşulları ve `kaynak` tanımı buna başvurur).' },
  tetik: { tip: 'enum', degerler: TETIKLER, not: 'Ne zaman çalışır (ilkelin izin verdikleri; yazılmazsa ilki).' },
  hedef: { tip: 'enum', degerler: HEDEFLER, not: 'Kime (ilkelin izin verdikleri; yazılmazsa ilki).' },
  kaynak: { tip: 'kaynakRef', not: 'Harcanan kaynak: `{ "id": "<kaynak ilkeli id ya da sınıf kaynağı (rage, focus, channelDivinity…)>", "maliyet": 1 }`. Düğmede yalnızca ilk kaynaklı ilkel harcar (düğme başına bir kez).' },
  kosul: { tip: 'kosullar', not: 'Hepsi doğruysa çalışır: ofke, yarimCanAlti, zirhsiz, avantajli (isabet), dostBitisik (hedefe bitişik dost), konsantrasyon, buyuTurunda (bu tur büyü yaptın), seviyeliBuyuTurunda (bu tur slotlu büyü), hedefBuyuk (hedef senden büyük), bicim:<id>, isaretli:<id> (hedef bu işaretle işaretli), harita:<bölge> (savaş haritasının bölgesi); P9: flurryVurusu (bu tur Flurry of Blows kullanıldı), ilkTur (savaşın 1. turu); P11: zarYarisi (hedefe karşı `zarYarisi` kazanıldı); 110: yariCan (canın yarısı ya da altı), yarali, kalkansiz, hedefYariCan, hedefTamCan, kritik (isabet kritik), hedefOynamadi (savaşın 1. turunda hedef henüz oynamadı), hedefDurum:<A>/<B>, hedefTur:<a>/<b>, hedefBoyut:<boy> (en az); 122: kendiDurum:<A>/<B> (kendinde durumlardan biri), yutuldu (bir yaratığın midesindesin), hedefTutan (hedef seni tutuyor), hedefsiz bağlamda (pasif, düğme) dostBitisik = senin 5 ft içinde bilinci açık bir dost.' },
  turdaBir: B('Turda en çok bir kez (her savaşçının kendi turu sayılır).'),
  /** PAKET-DUZELT-155 */
  s155: { tip: 'nesne', not: 'Sürüm katmanı: 155+ savaşta savaş başında ilkelin üstüne yazılan alanlar (aynı ilkelin alanları; `tur` ve iç içe katman yok); 154 ve altında atılır (`paket/paket155.ts`).' },
  /** PAKET-DUZELT-156 */
  s156: { tip: 'nesne', not: 'Sürüm katmanı: 156+ savaşta savaş başında ilkelin üstüne yazılan alanlar (aynı ilkelin alanları; `tur` ve iç içe katman yok); `"kapali": true` ilkeli 156+ savaştan çıkarır (yerine `surumMin` ilkeli gelir); 155 ve altında atılır (`paket/paket155.ts`).' },
  /** ALT-SINIF-VERI-1 */
  s195: { tip: 'nesne', not: 'Sürüm katmanı: `s156` ile aynı biçimde, 195+ savaşta (`"kapali": true` ilkeli 195+ savaştan çıkarır); 194 ve altında atılır (`paket/paket155.ts`).' },
  s196: { tip: 'nesne', not: 'Sürüm katmanı: `s156` ile aynı biçimde, 196+ savaşta (`"kapali": true` ilkeli 196+ savaştan çıkarır); 195 ve altında atılır (`paket/paket155.ts`).' },
  s197: { tip: 'nesne', not: 'Sürüm katmanı: `s156` ile aynı biçimde, 197+ savaşta (`"kapali": true` ilkeli 197+ savaştan çıkarır); 196 ve altında atılır (`paket/paket155.ts`).' },
  /** KUCUK-MOTOR (198) */
  s198: { tip: 'nesne', not: 'Sürüm katmanı: `s156` ile aynı biçimde, 198+ savaşta (`"kapali": true` ilkeli 198+ savaştan çıkarır); 197 ve altında atılır (`paket/paket155.ts`).' },
  s199: { tip: 'nesne', not: 'Sürüm katmanı: `s156` ile aynı biçimde, 199+ savaşta (`"kapali": true` ilkeli 199+ savaştan çıkarır); 198 ve altında atılır (`paket/paket155.ts`).' },
  gorus: B('202 `hedef: dusman` düğmesi: hedefi görmen gerekir (menzil, engel, gizlenme, görünmezlik; `range.ts` `checkReach`).'),
  s202: { tip: 'nesne', not: 'Sürüm katmanı: `s156` ile aynı biçimde, 202+ savaşta (`"kapali": true` ilkeli 202+ savaştan çıkarır); 201 ve altında atılır (`paket/paket155.ts`).' },
  /** METIN-DUZELT PR H */
  s211: { tip: 'nesne', not: 'Sürüm katmanı: `s156` ile aynı biçimde, 211+ savaşta (`"kapali": true` ilkeli 211+ savaştan çıkarır); 210 ve altında atılır (`paket/paket155.ts`).' },
  /** KATALOG-GUC */
  s218: { tip: 'nesne', not: 'Sürüm katmanı: `s156` ile aynı biçimde, 218+ savaşta (`"kapali": true` ilkeli 218+ savaştan çıkarır); 217 ve altında atılır (`paket/paket155.ts`).' },
  s219: { tip: 'nesne', not: 'Sürüm katmanı: `s156` ile aynı biçimde, 219+ savaşta; 218 ve altında atılır (`paket/paket155.ts`).' },
  s220: { tip: 'nesne', not: 'Sürüm katmanı: `s156` ile aynı biçimde, 220+ savaşta; 219 ve altında atılır (`paket/paket155.ts`).' },
  s222: { tip: 'nesne', not: 'Sürüm katmanı: `s156` ile aynı biçimde, 222+ savaşta; 221 ve altında atılır (`paket/paket155.ts`).' },
  s228: { tip: 'nesne', not: 'Sürüm katmanı: `s156` ile aynı biçimde, 228+ savaşta; 227 ve altında atılır (`paket/paket155.ts`).' },
  catlakKapatir: B('218: ateş ve ışıltı hasarını birlikte taşıyan bir vuruş ya da büyü bu gücü o turun sonuna dek kapatır (Kozmik Alev Çatlağı; tepki, ölümden dönüş, konsantrasyon eki, görünmezlik).'),
  dugme: { tip: 'kimlik', not: '198: düğme tetiğinde ayrı düğme (aynı özelliğin aynı tetikli, aynı `dugme` adlı ilkelleri bir düğme; adsızlar öbür düğme).' },
  buyuSaldirisi: B('198 isabet tetikli ilkel: büyü saldırısı isabetinde de (hangi sınıfın büyüsü olursa olsun; Hazırla, sürdürülen ve yinelenen büyü dahil). `turdaBir` silahla ortaktır.'),
  surumMin: N('156: ilkel yalnız bu kural sürümü ve üstündeki savaşta var (altında savaş başında çıkar; `s156.kapali` ilkelin yeni hâli).'),
  /** BOYUT-ALT-SINIF */
  surumMax: N('193: ilkel yalnız bu kural sürümü ve altındaki savaşta var (üstünde savaş başında çıkar; yerini `surumMin`li yeni ilkel alır).'),
  /** YAKINDA-SIFIR (136). */
  buSilahla: B('220 `oldurunce` ve `tepki` `firsatSaldirisi`: yalnız eşyanın kendi silahının vuruşuyla (büyü, başka silah, süren hasar değil).'),
  besFt: B('220 `yakinVuruldum`/`iskalandim`: yalnız saldıran 5 ft içindeyse (erişimli silahla uzaktan vuran değil).'),
  yakinDovus: B('222 `yakinVuruldum`/`iskalandim`: yalnız yakın dövüş saldırısında (bitişikten atılan ok, büyü ışını ve Magic Missile değil).'),
  saldiriAdi: { tip: 'metin', not: '222 isabet tetikli ilkel (ek hasar dışı): yalnız adı bu olan saldırının isabetinde (aynı özelliğin `ekSaldiri.silah.ad` atışı).' },
  kaplama: B('220: silaha sürülen kaplamanın gücü (`kosul: bicim:<id>`): sürüldükten sonra ilk saldırılan silaha bağlanır, yalnız onunla işler; Unarmed Strike değil.'),
  bagli: B('136: aynı özelliğin bu tetikteki kaynaklı ilkeli bu olayda çalıştıysa çalışır; kendisi kaynak harcamaz (bir yükle birden çok etki).'),
  tepkiyle: B('136 otomatik tetiklerde: tepki hakkı harcanır (yoksa çalışmaz; oyuncuya tepki sorusu). Aynı özelliğin `bagli` ilkelleri onunla çalışır.'),
  olayTurleri: { tip: 'hasarTurleri', not: '136 `hasarVerince`/`yakinVuruldum`: yalnız bu hasar türleri.' },
  herDurum: B('203 `durumVerince`: kendi komutunla düşmanın üstünde beliren her durum sayılır (büyü, Topple, Shove, Grapple, sınıf özelliği, itilince düşme; Exhaustion, Slow ve Sap dahil). Yazılmazsa ve 202 ve altında yalnız kaynağı yazılı durumlar (eşya, alt sınıf, süren etki).'),
  vexDahil: B('205 `herDurum` ile: verdiğin Vex işareti de sayılır (yalnız kartı Vex\'i de yazan eşyada).'),
  vurulanHaric: B('136 `vurulanCevresi`: vurulanın kendisi hariç.'),
  olayBuyu: { tip: 'metin', not: '136 `buyuVerince`: yalnız bu büyünün etkisi (ad, ör. Bless); Tur 5 `hasarVerince`: yalnız bu büyünün hasarı (Magic Missile).' },
  saldiriTuru: { tip: 'enum', degerler: ['silah', 'yakin', 'menzilli', 'buyu', 'hepsi'], not: '136 isabet tetikli ilkel (ek hasar dışı): yalnız bu saldırı türünün isabetinde.' },
  olayKaynagi: { tip: 'enum', degerler: ['hepsi', 'buyu', 'silah', 'cantrip', 'silahsiz', /** Tur 4 */ 'alan', /** 202 */ 'aura', /** 205 */ 'shove', 'shoveItme'], not: '205 `durumVerince`: shove = tutan Shove hamlen (itme ya da devirme), shoveItme = yalnız itmesi (ikisi de yalnız bunu yazan ilkelde sayılır). 202: aura (paketinin aurasının verdiği hasar; yalnız bunu yazan ilkelde sayılır). 136 olay tetikleri: büyü (büyü komutu), cantrip, silah (silah saldırısı), silahsız (Unarmed Strike), alan (büyü olmayan alan: nefes, sınıf/tür yeteneği alanı) ya da hepsi.' },
  /** KATALOG-GUC (218) */
  konsantrasyon: B('218 `hiz` / `zarEtkisi`: etki konsantrasyon ister (önceki konsantrasyon biter; bozulunca etki de biter).'),
  secimli: B('218 otomatik tetik: aynı özelliğin `secimli` ilkellerinden yalnız biri çalışır; hangisi olduğunu sahibi seçer (adı `ad`).'),
  kontrol: OBJ('218 düğme: önce beceri kontrolü atılır `{ "beceri": "performance", "dc": 15 }`; tutmazsa kaynak harcanır, güç açılmaz.', kontrolHata),
  buyuBasina: B('218 `turdaBir` ile: hak bir büyünün bütün hedeflerine birden işler (alan büyüsünde her hedefe).'),
  hasarsiz: B('218 `saldirmadanTurSonu`: turunda hiçbir düşmana hasar vermediysen (ıskalayan saldırı sayılmaz).'),
  ad: { tip: 'metin', not: 'Düğme/günlük adı (yoksa özelliğin TR adı).' },
  /** Görev TEMIZLIK-DND D (137). */
  saldiriYerine: B('137 eylem düğmesi: Attack eyleminin bir saldırısının yerine (kalan saldırılar sürer; eylem harcanmadıysa Attack eylemini başlatır; fırlatılan bomba).'),
};

/** 156 ve sonrasının sürüm katmanları (`paket/paket155.ts` `KATMANLAR` ile aynı liste). */
const KATMAN_ADLARI = new Set(['s156', 's195', 's196', 's197', 's198', 's199', 's202', 's211', 's218', 's219', 's220', 's222', 's228']);

export const ILKELLER: Record<string, IlkelSpec> = {
  ekHasar: {
    not: 'Saldırı isabetinde ek hasar zarı.', tetikler: ['isabet'],
    alanlar: {
      /** KATALOG-GUC (218) */ tekZar: B('218: kritikte zar iki kat atılmaz (yalnız kritikte gelen ek zar).'), enCok: N('218: sabit ek hasarın üst sınırı.'), silahsizHaric: B('218: Unarmed Strike\'a eklenmez (yalnız silah saldırısı).'),
      zar: F('Ek hasar (`"1d8"`, `"2d6+$wis"`, seviye tablosu `{ "3": "1d6", "11": "2d6" }`); kritikte zarlar iki kat.', { zorunlu: true }),
      hasarTuru: { tip: 'hasarTuru', varsayilan: 'silah', not: 'Hasar türü; "silah" saldırının türü.' },
      saldiri: E(['silah', 'yakin', 'menzilli', 'buyu', 'hepsi', /** 136 Tur 4 */ 'firlatma'], 'Hangi saldırılar: silah (yakın+menzilli silah), yakin, menzilli, buyu (büyü saldırısı), hepsi; 136 firlatma: fırlatılan silah (Thrown) ya da Sling gibi atış silahı.'),
      nesneye: B('211: aynı ek zar nesneye ve büyü duvarı paneline isabette de (koşullara bakılmaz).'),
      yanHedef: B('P10: ek hasar vurulan yerine ona bitişik başka bir düşmana (yoksa vurulana).'),
    },
    sistem: 'Saldırı çözümü (`features.ts` `weaponAttackEvents`) → isabet kanca kaydı (`hitHooks.ts`); `ExtraDamage` (direnç/bağışıklık hedefe göre).',
    ornek: { tur: 'ekHasar', zar: { 3: '1d6', 11: '2d6' }, hasarTuru: 'radiant', saldiri: 'silah', turdaBir: true },
  },
  direnc: {
    not: 'Hasar direnci, bağışıklığı ya da zaafı (koşula bağlı olabilir).', tetikler: ['pasif'],
    alanlar: {
      /** KATALOG-GUC (218) */ tepkime: B('218 bagisiklik: yalnız yüzey tepkimesinin (suda yayılan yıldırım) hasarına ve durumlarına karşı.'),
      turler: { tip: 'hasarTurleri', not: 'Hasar türleri (`hasarKaynagi: buyu` yoksa gerekli).' },
      tip: E(['direnc', 'bagisiklik', 'zaaf', /** BOSS-ESYA-KANCA */ 'azalt', /** YAKINDA-SIFIR */ 'del'], 'Direnç (yarı), bağışıklık (sıfır), zaaf (iki kat); 113: azalt = türlerden gelen hasar direnç sonrası `miktar` azalır (en az 0); 136: del = sahibinin verdiği bu türlerdeki hasar hedefin direncini yok sayar (bağışıklık sürer).'),
      miktar: F('113 azalt: sabit azaltma (hasar başına); 136: eksi değer alınan hasara eklenir (eşya bedeli).'),
      /** P11 */ hasarKaynagi: E(['hepsi', 'buyu'], 'P11: buyu = yalnız büyülerden gelen hasara (her türüne) direnç; sürüm 42+.'),
    },
    sistem: 'Süren etki `resist` / `immune` / `vulnerable` (`damageProfile`); koşullu olanlar komut sonu eşitlemesiyle eklenir/kalkar.',
    ornek: { tur: 'direnc', turler: ['cold', 'necrotic'], kosul: ['ofke'] },
  },
  aura: {
    not: 'Sahibiyle yürüyen aura (dost ya da düşmanlara etki).', tetikler: ['pasif', 'eylem', 'bonus'],
    alanlar: {
      yaricapFt: N('Yarıçap (ft).', { zorunlu: true }),
      suzgec: E(['dostlar', 'dusmanlar', 'hepsi', 'digerleri'], 'Kimleri etkiler (dostlar sahibini de kapsar; digerleri sahibi hariç herkes).'),
      zaman: E(['pasif', 'turBasi', 'turSonu', 'girince'], 'Etki ne zaman işler (pasif: aura içindeyken sürekli).'),
      etki: E(['kurtulmaBonusu', 'hasar', 'durum', 'durumBagisikligi', 'gecicCan', 'iyilestirmeYok', 'olumKurtulmaAvantaji', 'olumKurtulmaDezavantaji', 'moral', /** P7 */ 'direnc', 'kurtulmaDezavantaji', /** 199: auradakinin hızı 0 (pasif) */ 'hizSifir'], 'Etki türü (P7: direnc = auradakilere `turler` direnci; kurtulmaDezavantaji = auradakilerin kurtulmaları dezavantajlı; ikisi de pasif).', { zorunlu: true, varsayilan: undefined }),
      turler: { tip: 'hasarTurleri', not: 'direnc etkisinin türleri (P7).' },
      hasarKaynagi: E(['hepsi', 'buyu'], 'P11 direnc: buyu = auradakiler büyü hasarına (her türüne) dirençli; sürüm 42+.'),
      miktar: F('kurtulmaBonusu / gecicCan / moral miktarı (en az 1).'),
      zar: F('hasar etkisinin zarı.'),
      hasarTuru: { tip: 'hasarTuru', not: 'hasar etkisinin türü.' },
      durum: { tip: 'durum', not: 'durum etkisinin durumu.' },
      durumlar: { tip: 'durumlar', not: 'durumBagisikligi listesi.' },
      save: SAVE,
      cesaret: N('Kurtulmayı başaran bu auraya N tur bağışık (Cesaret sayacı).'),
      /** YAKINDA-SIFIR (136). */
      yaratikTurleri: { tip: 'enumListe', degerler: ['aberration', 'beast', 'celestial', 'construct', 'dragon', 'elemental', 'fey', 'fiend', 'giant', 'humanoid', 'monstrosity', 'ooze', 'plant', 'undead'], not: '136: yalnız bu yaratık türlerine işler.' },
      sure: { ...SURE, not: 'Eylem/bonus ile açılan auranın süresi.' },
      hedefDurum: { tip: 'durum', not: 'MORA-GUC-BAGLA (119): yalnız bu durumdaki yaratıklar (K54b `requires`; Korku Beslemesi: Frightened).' },
      korkan: B('199: yalnız SENDEN korkanlar (Frightened durumunu sen verdin).'),
      duyma: B('KANCA-122 (122+): duyulan aura; Deafened ya da sessizlikteki (Silence) yaratığa işlemez.'),
      dcKademe: N('KANCA-122 (122+): sahibi canının her 1/N kadarını yitirdikçe kurtulma DC değeri 1 düşer (ör. 4: %75 altı −1, %50 −2, %25 −3).'),
    },
    sistem: 'K53 aura altyapısı (`auraCore.ts`; süren etkide `auras`, en güçlüsü uygulanır, turda bir). GM anahtarı `auraCore` kapalıysa sessiz etkisiz.',
    ornek: { tur: 'aura', yaricapFt: 10, suzgec: 'dostlar', etki: 'kurtulmaBonusu', miktar: '$cha' },
  },
  tepki: {
    not: 'Tepkiyle çalışan koruma ya da karşılık.', tetikler: ['tepki'],
    alanlar: {
      /** KATALOG-GUC (218) */ varisSec: B('218 `sonraIsinlanFt`: varış altıgenini sahibi seçer (öneri düşmanlardan en uzak yer).'),
      olay: E(['banaIsabet', 'dostaIsabet', 'hasarAldim', 'zarTesti', /** P7 */ 'dostaVuruldu',
        /** P9 */ 'firsatSaldirisi', 'dusmanBuyuAtiyor', 'isaretliVurdu', 'komsuHedefVuruldu', 'kurtulmaAttirildi',
        /** P10 */ 'hedefAlindi', 'dusmanYaklasti', 'buyuBasardi', /** BOSS-ESYA-KANCA (113) */ 'hasarAlinca'],
      'Tetikleyen olay: sana isabet, menzildeki dosta isabet, yakın dövüşte hasar aldın, menzildeki bir yaratığın d20 testi (yalnız zorlaSonuc), menzildeki dosta saldırı isabet edip hasar verdi (P7; saldırgana karşılık); P9: firsatSaldirisi (senin fırsat saldırın isabet etti; tepki zaten harcandı, ek tepki harcanmaz), dusmanBuyuAtiyor (menzildeki düşman büyü yapmaya başlıyor; Counterspell anı), isaretliVurdu (senin `isaret`inle işaretli düşman sana ya da dostuna isabet etti), komsuHedefVuruldu (sana bitişik düşmana bir dostun isabet etti), kurtulmaAttirildi (senin etkinle bir düşman kurtulma attı; `sonuc` ile süzülür); P10: hedefAlindi (menzildeki dosta ya da sana saldırı zarı atılmak üzere), dusmanYaklasti (düşman yürüyüşte sana bitişik oldu), buyuBasardi (büyün isabet etti ya da hedef kurtulmayı geçemedi).'),
      etki: E(['acBonusu', 'hasarAzalt', 'yariya', 'direnc', 'karsiVurus', 'iskalat', 'yonlendir', 'kritikIptal', 'zorlaSonuc', /** P7 */ 'saldiriYap', 'yansit',
        /** P9 */ 'hizSifir', 'hareketEt', 'buyuIptal', 'hasarEkle', /** P10 */ 'avantajSifirla', /** 198 */ 'dezavantaj', /** 199 */ 'yenidenAttir', 'yuvaKalkani', /** 202 */ 'ertele'], '202: ertele (banaIsabet: vuruş o an işlemez; hasarı senin sonraki turunun sonunda vurulduğun altıgende durana gelir, boşsa kaybolur; ek etkileri gelmez). 199: yenidenAttir (dostaIsabet: düşmanın isabet zarı yeniden atılır, yeni zar geçerli), yuvaKalkani (hasarAlinca: bir büyü yuvası harcanır, hasar yuva seviyesi × `yuvaBasina` azalır). Tepkinin etkisi: AC, hasar azaltma, yarıya, direnç (yarıya), karşı vuruş, ıskalatma, başka hedefe saptırma, kritiği normal vuruşa çevirme, d20 testini başarı/başarısızlık sayma; P7: saldiriYap (saldırgana silah saldırısı, erişimdeyse), yansit (alınan hasarın `oran` katı saldırgana; kurtulma verilirse yarıya); P9: hizSifir (olaydaki düşmanın hızı turunun sonuna dek 0; kurtulma verilirse başarısızlıkta), hareketEt (yarı hızın kadar fırsat saldırısı tetiklemeden uzaklaş; banaIsabet), buyuIptal (büyü boşa gider; kurtulma verilirse başarısızlıkta; eylem harcanır, yuva harcanmaz), hasarEkle (olaydaki düşmana `miktar` hasar, tür `hasarTuru`); P10: avantajSifirla (hedefAlindi: bu saldırıda avantaj ve dezavantaj sıfırlanır, zar normal); 198: dezavantaj (hedefAlindi: zar atılmadan önce, yalnız o saldırı dezavantajlı; `kim: kendi` yalnız sana, yoksa `menzilFt` içindeki dostuna da).', { zorunlu: true, varsayilan: undefined }),
      yon: E(['uzak', 'yakin'], 'P10 hareketEt: olaydaki yaratıktan uzaklaş ya da ona yaklaş (bitişiğe).'),
      geriTepme: F('P10 buyuIptal: büyü boşa gidince büyücüye bu hasar (tür `hasarTuru`).'),
      hasarTuru: { tip: 'hasarTuru', varsayilan: 'force', not: 'P9 hasarEkle: hasar türü. 156 yansit: yazılıysa geri yansıyan hasarın türü (yoksa gelen hasarınki).' },
      iptal: B('P9 dusmanBuyuAtiyor + saldiriYap: saldırı isabet ederse büyü boşa gider.'),
      calar: B('P11 buyuIptal: boşa giden büyü çalınır (süren etki `grantSpell`; slotsuz bir kez yapılır). Sürüm 42+.'),
      oran: { tip: 'sayi', varsayilan: 1, not: 'yansit: hasarın oranı (0,5 = yarısı; P7).' },
      save: SAVE,
      miktar: F('acBonusu (sayı) ya da hasarAzalt zarı (`"1d10+$wis"`).'),
      saldiri: E(['hepsi', 'yakin', 'menzilli'], 'Yalnız bu saldırılarda.'),
      turler: { tip: 'hasarTurleri', not: 'hasarAzalt/direnc yalnız bu türlerde.' },
      menzilFt: N('dostaIsabet / zarTesti: yaratığa uzaklık; yonlendir: yeni hedefin asıl hedefe uzaklığı (ft).', { varsayilan: 30 }),
      sonuc: E(['basari', 'basarisiz'], 'zorlaSonuc: test başarı (dost/kendi) ya da başarısızlık (düşman) sayılır.'),
      kim: E(['dost', 'kendi', 'dusman'], 'zorlaSonuc: kimin testi (dost kendini de kapsar). 198 dezavantaj: kime yapılan saldırı.'),
      /** Görev KUCUK-MOTOR 1 (198) */
      /** Görev KUCUK-MOTOR 2 (199) */
      tepkisiz: B('199 yansit: tepki harcanmaz ve sorulmaz (kendiliğinden, her isabette).'),
      zarEsik: OBJ('199 iskalat: tepkiden sonra zar atılır, toplam `enAz` ya da üstüyse saldırı ıskalar, değilse sürer: `{ "zar": "1d6", "enAz": 4 }`.', zarEsikHata),
      yuvaBasina: N('199 yuvaKalkani: yuva seviyesi başına azalan hasar.', { varsayilan: 5 }),
      iskalayincaAvantaj: B('198 dezavantaj: o saldırı ıskalarsa senin sonraki saldırın (silah ya da büyü) avantajlı.'),
      yenidenAt: B('198 zorlaSonuc + `kim: dusman`: düşmanın tutan zarı başarısız sayılmaz, yeniden atılır; yeni zar geçerlidir (sana sorulur).'),
      testler: { tip: 'enumListe', degerler: ['saldiri', 'kurtulma', 'kontrol'], varsayilan: ['saldiri', 'kurtulma', 'kontrol'], not: 'zorlaSonuc: hangi d20 testleri.' },
      /** BOSS-ESYA-KANCA (113) */
      sonraKayFt: N('113 banaIsabet + iskalat ya da dusmanBuyuAtiyor + buyuIptal: etki tutunca (kurtulmayı geçemedi) saldırgandan/büyücüden bu kadar ft fırsat saldırısız uzaklaşırsın (zorla hareket girişi).'),
      tekHedef: B('113 dusmanBuyuAtiyor: yalnız seni tek hedef alan büyüde (komutun hedefi sensin, alan yok).'),
      /** Görev YAKINDA-SIFIR Tur 5 (136) */
      depoyaEkle: { tip: 'kaynakRef', not: '136 dusmanBuyuAtiyor + buyuIptal + tekHedef: büyü emilince büyünün seviyesi kadar bu kaynağa eklenir (Rod of Absorption; cantrip 0).' },
      sonraIsinlanFt: N('113 hasarAlinca + yariya: hasarı yarıladıktan sonra görüş hattındaki bu kadar ft içindeki boş altıgene ışınlanırsın (düşmanlardan en uzak; fırsat saldırısı yok).'),
      suret: OBJ('113 hasarAlinca: bıraktığın altıgende kâbus sureti; sonraki turunun başında patlar: bitişik düşmanlar `save`; başarısızlıkta `zar` `hasarTuru` hasar ve `durum` (`sure` tur). `{ "save": {…}, "zar": "2d8", "hasarTuru": "psychic", "durum": "Frightened", "sure": 1 }`.', suretHata),
      /** METIN-DUZELT PR G (212) */
      buyuyeKarsi: B('212 banaIsabet + acBonusu: yalnız `menzilFt` içinden gelen büyü saldırısında.'), yariyaDa: B('212 banaIsabet + acBonusu: AC yetmezse hasar yarıya iner.'),
      buyudan: B('212 hasarAlinca: yalnız `menzilFt` içindeki düşmanın büyüsünün hasarında.'),
      sonra: OBJ('212: tepkinin ardından (komut sonunda) saldırgana ışın `{ "isin": { "zar", "hasarTuru", "save" } }`, çevrene yüzey `{ "yuzey": { "yuzey": "steam", "yaricapFt": 5, "sure": 2 } }`, sonraki turunun sonuna dek ilk isabetine azalan hasarın türünde ek zar `{ "isabetEk": "1d6" }`.', sonraHata),
    },
    sistem: 'P10: hedefAlindi hedef alınma kancasında (`registerTargeted`, zardan önce; avantajSifirla = hedefe bu komutluk `attackedAdv` + `attackedDis`), dusmanYaklasti yürüyüş adımı kancasında (`registerAfterStep`), buyuBasardi komut sonunda. P9: firsatSaldirisi/kurtulmaAttirildi komut sonu kancası (fırsat saldırısı `attack_resolved.opportunity`, `save_resolved.actorId`), isaretliVurdu/komsuHedefVuruldu saldırı sonrası kancası (`registerAfterAttack`), dusmanBuyuAtiyor büyü kancası (`registerCastHook`, Counterspell ile aynı an); hizSifir süren etki `speedZero` + `untilOwnTurnEnd` (yürüyüş fırsat saldırısından sonra durur, sürüm 38), hareketEt ışınlanma girişiyle yarı hız (`teleportEvent`; yol bulmaz, kısmi). Tepki sistemi (`reactions.ts`): banaIsabet → `ReactionSpec` (parry/reduce/halve/resist), hasarAldim+karsiVurus → retaliate; dostaIsabet etkileri ve iskalat/yonlendir/kritikIptal isabet tepki kancasında (`registerAllyHit`, hasar değiştirebilir); zorlaSonuc ikinci şans girişinde (`effectDice.ts` `secondChances`, `ExtraDie.reroll` success/forceFail). Karar `askReaction` (oyuncuya sorulur).',
    ornek: { tur: 'tepki', olay: 'dostaIsabet', etki: 'acBonusu', miktar: 2, menzilFt: 30, kaynak: { id: 'kalkan-sozu', maliyet: 1 } },
    kismiTetik: [],
  },
  gecicCan: {
    not: 'Geçici can.', tetikler: ['eylem', 'bonus', 'serbest', 'savasBasi', 'turBasi', 'oldurunce', 'isabet', 'hasarAlinca', ...OLAY_TETIKLERI, /** PAKET-DUZELT-156 */ 'buyuYuvasi'],
    hedefler: ['kendi', 'dost', 'dostVeyaKendi', 'dostlar', 'olaydaki'],
    alanlar: { miktar: F('Geçici can (`"1d8+$lvl"`).', { zorunlu: true }), menzilFt: MENZIL, yaricapFt: YARICAP,
      /** PAKET-DUZELT-156 */ okul: { tip: 'metin', not: '156 (`buyuYuvasi`): yalnız bu okulun (Abjuration…) slotlu büyüsünde.' },
      tavan: N('209: geçici can birikir, en çok bu kadar olur.') },
    sistem: '`temp_hp` olayı (fazlası birikmez; yükseği kalır).',
    ornek: { tur: 'gecicCan', tetik: 'oldurunce', miktar: '$lvl' },
  },
  iyilestirme: {
    not: 'İyileştirme (ve isteğe bağlı durum kaldırma).', tetikler: ['eylem', 'bonus', 'serbest', 'turBasi', 'oldurunce', 'isabet', ...OLAY_TETIKLERI],
    hedefler: ['dostVeyaKendi', 'kendi', 'dost', 'dostlar', 'olaydaki'],
    alanlar: {
      /** KATALOG-GUC (218) */ tavanYuzde: N('218: can, en yüksek canın bu yüzdesini aşacak kadar yenilenmez.'), sec: B('218 dostlar: hedefleri (en çok `enCok`) sen seçersin; öneri canı en az olanlar.'), haricTur: { tip: 'enumListe', degerler: YARATIK_TURLERI, not: '218: bu yaratık türlerine işlemez.' }, yuvaBasina: B('193 düğmede: bir büyü yuvası harcanır, `miktar` zarı yuva seviyesiyle çarpılır (`1d8` → 3. seviye yuvada `3d8`).'), miktar: F('İyileşen can.', { zorunlu: true }), durumKaldir: { tip: 'durumlar', not: 'Varsa bu durumlar da kalkar.' }, menzilFt: MENZIL, yaricapFt: YARICAP,
      /** YAKINDA-SIFIR Tur 4 (136) */ haricKendi: B('136 dostlar: sen hariç.'), yalnizYarali: B('136 dostlar: yalnız yaralı ve en az 1 canı olan.'),
      enCok: N('205 dostlar: en çok bu kadar hedef, sana en yakından başlayarak (`haricKendi` ile de sen bir sayılırsın).') },
    sistem: '`healed` / `condition_ended` olayları (en çok HP aşılmaz; ölüyü kaldırmaz).',
    ornek: { tur: 'iyilestirme', tetik: 'bonus', hedef: 'dostVeyaKendi', miktar: '2d4+$wis', menzilFt: 30, kaynak: { id: 'sifa', maliyet: 1 } },
  },
  hasar: {
    not: 'Doğrudan hasar (kurtulmalı ya da kurtulmasız).', tetikler: ['eylem', 'bonus', 'serbest', 'turBasi', 'oldurunce', /** 136 */ 'isabet', ...OLAY_TETIKLERI, /** 212 */ 'temas'],
    hedefler: ['dusman', 'dusmanlar', 'bitisikDusmanlar', 'alan', /** 136 */ 'vurulan', 'olaydaki', 'vurulanCevresi', 'kendi'],
    alanlar: {
      /** KATALOG-GUC (218) */ hedefSec: B('218: hedefi sahibi seçer (`menzilFt` içinde gördüğü düşmanlar; öneri olaydaki).'), zar: F('Hasar.', { zorunlu: true }), hasarTuru: { tip: 'hasarTuru', zorunlu: true, not: 'Hasar türü.' }, save: SAVE, menzilFt: MENZIL, yaricapFt: YARICAP,
      enCok: N('En çok hedef (dusmanlar/alan).'),
      /** YAKINDA-SIFIR (136): kurtulmayı geçemeyene (kurtulmasızda her hedefe) ekler. */
      basarisizDurum: { tip: 'durum', not: '136: kurtulmayı geçemeyene durum.' }, basarisizSure: { ...SURE, varsayilan: 1, not: '136: başarısızlık eklerinin süresi.' },
      basarisizHizFt: F('136: hız değişimi (eksi yavaşlatır).'), basarisizAc: F('136: AC değişimi (eksi düşürür).'),
      basarisizKonsDez: B('136: konsantrasyon kurtulmaları dezavantajlı.'), basarisizItFt: N('136: bu kadar ft itilir (merkez sahibi; vurulanCevresi\'nde vurulan).'),
      basarisizCekFt: N('136: sahibine doğru bu kadar ft çekilir.'), basarisizSaldiriDez: B('136: saldırı zarları dezavantajlı.'),
      basarisizHizCarpan: { tip: 'sayi', not: '136 Tur 4: hız çarpanı (0,5 yarı, 0 durur; `speedMult`).' },
      basarisizSurekli: OBJ('136: başarısızlıkta süregelen hasar `{ "zar": "1d6", "hasarTuru": "fire", "sure": 2, "yanma": true }` (tur başında; yanma söndürülebilir, iyilesinceBiter).', surekliHata),
      /** Görev TEMIZLIK-DND D (137) */
      herkes: B('137 `vurulanCevresi`/`alan`: bütün yaratıklar (dostlar ve sen dahil; "tüm yaratıklar").'),
      /** METIN-DUZELT PR H */ yuzeye: B('211: hasar, isabet gibi, değdiği altıgendeki yüzeyi de etkiler (yıldırım bağlı suda yayılır, ateş yağı tutuşturur).') },
    sistem: '`save_resolved` olayı (imza eylemleriyle aynı yol: `resolveSave`, `saveDamage` Evasion, `adjustDamage`, `damageEffects`).',
    ornek: { tur: 'hasar', tetik: 'eylem', hedef: 'alan', menzilFt: 60, yaricapFt: 10, zar: { 3: '2d8', 11: '3d8' }, hasarTuru: 'thunder', save: { yetenek: 'con', dc: 'buyu', yari: true } },
  },
  durumUygula: {
    not: 'Durum uygular (kurtulmalı, süreli, tekrar kurtulmalı).', tetikler: ['eylem', 'bonus', 'isabet', 'oldurunce', ...OLAY_TETIKLERI],
    hedefler: ['dusman', 'dusmanlar', 'bitisikDusmanlar', 'alan', 'vurulan', 'kendi', /** 136 */ 'olaydaki', 'vurulanCevresi'],
    alanlar: { durum: { tip: 'durum', zorunlu: true, not: 'SRD durumu.' }, save: SAVE, sure: { ...SURE, varsayilan: 1 },
      tekrarKurtulma: B('Hedef her tur sonunda yeniden kurtulma atar (başarıda biter).'),
      cesaret: N('Kurtulmayı başaran N tur bağışık (K53 Cesaret sayacı).'), menzilFt: MENZIL, yaricapFt: YARICAP, enCok: N('En çok hedef.'),
      hasarlaBiter: B('136: sahibinin tarafından gelen hasarla biter (`breakOnDamage: casterSide`).'),
      buyuleyen: B('198 (`durum: Charmed`): gerçek Charmed: hedef sana saldıramaz (`charm`).'),
      ekDurumlar: OBJ('136: başarısızlıkta ek durumlar `[{ "durum": "Blinded", "sure": 1 }]` (Prone durum olarak).', durumListesiHata),
      yaratikTurleri: { tip: 'enumListe', degerler: YARATIK_TURLERI, not: '199: yalnız bu yaratık türleri (alanda başkası etkilenmez; uygun yaratık yoksa hak harcanmaz).' },
      itFt: N('136: başarısızlıkta itme (ft).'), cekFt: N('136: başarısızlıkta sahibine çekme (ft).'), boyutSiniri: E(['S', 'M', 'L', 'H'], '136: en çok bu boyuttaki hedef.') },
    sistem: 'Süren etki `grants` + `repeatSave` (`effects.ts`), Cesaret `resistImmunityEvent` (`auraCore.ts`).',
    ornek: { tur: 'durumUygula', tetik: 'isabet', hedef: 'vurulan', durum: 'Frightened', save: { yetenek: 'wis', dc: ['cha'] }, sure: 1, turdaBir: true, cesaret: 10 },
  },
  isaret: {
    not: 'Hedefi işaretler; işaretliye avantaj ve diğer ilkellerin `isaretli:<id>` koşulu.', tetikler: ['bonus', 'eylem', 'isabet', ...OLAY_TETIKLERI, /** 202 */ 'isaretliOlunce'],
    hedefler: ['dusman', 'vurulan'],
    alanlar: { sure: { ...SURE, varsayilan: 10 }, tek: B('Aynı anda tek işaret (yenisi eskisini kaldırır).', true),
      avantaj: E(['yok', 'isaretleyen', 'herkes'], 'İşaretliye saldırı avantajı: yok, yalnız işaretleyen, herkes.'), menzilFt: MENZIL,
      aktar: B('P9: işaretli 0 cana düşünce işaret `menzilFt` içindeki en yakın düşmana geçer (lanet aktarımı; kalan süreyle). 202 `tetik: isaretliOlunce`: düğmesiz; işaretli düşünce tepkiyle, seçtiğin düşmana (`gorus`: yalnız gördüğün).'),
      kurtulmaAvantaji: B('P10: işaretlinin etkilerine karşı kurtulmaların avantajlı (kaynağı bilinen kurtulmalarda).', false, { kismi: 'Kaynağı taşımayan kurtulmalarda (bazı canavar yetenekleri, harita kuralları) uygulanmaz.' }) },
    sistem: 'Hedefte süren etki (`attackedAdvBy` işaretleyene, `attackedAdv` herkese; `wardSources`).',
    ornek: { tur: 'isaret', id: 'av', tetik: 'bonus', menzilFt: 60, sure: 10, avantaj: 'isaretleyen' },
  },
  cagir: {
    not: 'Paketin `yaratiklar` tanımından yaratık çağırır.', tetikler: ['eylem', 'bonus', 'savasBasi', /** P7 */ 'sifirCan', 'oldurunce'],
    alanlar: { yaratik: { tip: 'yaratikRef', zorunlu: true, not: 'Paket `yaratiklar` kimliği.' }, sayi: F('Kaç tane.', { varsayilan: 1 }), sure: SURE,
      konsantrasyon: B('Konsantrasyon: çağıran konsantre olur (`concentration_started`; başka konsantrasyon ya da bozulma yaratığı kaldırır).'),
      lanetli: B('202 olenden: yalnız sen lanetlemişken ölen yaratık (`lanetledim`: Kargış Bağı/Sonsuz Lanet işareti, Hex, Bestow Curse).'),
      mod: E(['normal', 'olenden'], 'olenden: bu savaşta ölen yaratıkların karesinde diriltir (ceset başına bir kez).'),
      taraf: E(['hepsi', 'dusman', 'dost'], 'olenden: hangi tarafın ölüleri.'),
      boyutSiniri: E(['L', 'T', 'S', 'M', 'H', 'G'], 'olenden: bu boyut ve küçükleri (varsayılan L).'),
      inisiyatif: E(['sahip', 'ayri'], 'sahip: sahibinin hemen ardından oynar; ayri: kendi inisiyatifi.'), menzilFt: { ...MENZIL, varsayilan: 30 },
      tekrar: E(['degistir', 'ekle'], 'Yeniden çağırınca: öncekiler kaybolur (degistir) ya da eklenir.'),
      rastgele: { tip: 'yaratikRefler', not: 'P7: her çağırmada bu listeden zarla bir yaratık (`yaratik` yerine; eşit olasılık).' },
      sahipOlunceKaybolur: B('Sahibi ölünce kaybolur.', true), komut: E(['serbest', 'bonus'], 'serbest: kendi turunda kendisi oynar; bonus: sahibi bonus eylemle emretmezse yalnız Kaçın.') },
    sistem: 'R3 çağırma (`summons.ts`): `summoned` olayı (yaratık olayın içinde, replay aynı), `summonCleanup` (0 HP, süre, sahip ölümü).',
    ornek: { tur: 'cagir', tetik: 'eylem', yaratik: 'kul-kurdu', sayi: 2, sure: 10, inisiyatif: 'sahip', kaynak: { id: 'cagri', maliyet: 1 } },
  },
  boyut: {
    not: 'Büyüme: L asıl boyuttan bir, H iki kademe (190+ gerçek boyut); ek hasar zarı, erişim.', tetikler: ['bonus', 'eylem', 'pasif'], hedefler: ['kendi', 'cagri'],
    alanlar: { boyut: E(['L', 'H', 'K'], 'Büyüme: `L` bir kademe, `H` iki kademe; 193: `K` bir kademe küçülme (`surumMin: 193` ile) (hedef boyut değil, asıl boyuttan; 189 ve altında yalnız etiket).'), sure: SURE,
      yaratik: { tip: 'yaratikRef', not: '190, `hedef: cagri`: büyüyen paket yaratığı (yoksa bu paketten çağrılan hepsi). 189 ve altında etki sahibinde.' }, ekHasar: F('Silah isabetinde ek zar (`"1d4"`).'),
      erisimFt: N('Yakın dövüş erişimine eklenen (ft; saldırı ve fırsat saldırısı).') },
    sistem: '190+: süren etki `size` + kademe `k109.sizeStep` (`boyut.ts` `boyutluEtki`): yer darsa sığan kademe, toplam en çok +2, aynı alt sınıfın kademeleri toplanmaz; yalnız büyüten düğme yer yoksa kullanılamaz. Pasif tetikte yalnız etiket. 189 ve altı: `size` etiketi. `hitDie`, `reachPlus` aynen.',
    ornek: { tur: 'boyut', tetik: 'bonus', boyut: 'L', sure: 10, ekHasar: '1d4', kaynak: { id: 'dev-ofkesi', maliyet: 1 } },
  },
  ucus: {
    not: 'Uçuş hızı. Kuyruk U1a (sürüm 61+) kademeleri: kalıcı (pasif), kısa süreli (bonus + `sureDakika` + `kullanim`), süzülme (`azamiIrtifaFt: 5` + `yeredegmez`), zorunlu inişli (`zorunluInis`); seviye eşiğinde parametre değişimi (`seviyeEsigi` + `esikSonrasi`). Sürüm 60 ve altında yalnız `hizFt` ve `sure`.',
    tetikler: ['pasif', 'bonus', 'eylem', 'savasBasi'],
    alanlar: { hizFt: F('Uçuş hızı (ft; "yurume" yürüme hızı kadar). `hizCarpani` ile birlikte yazılmaz.', { varsayilan: 'yurume' }), sure: SURE,
      hizCarpani: { tip: 'sayi', not: 'U1a: uçuş hızı = yürüme hızı × çarpan (5\'in katına aşağı; 0 < çarpan ≤ 4; varsayılan 1). `hizFt` ile birlikte yazılmaz.' },
      azamiIrtifaFt: N('U1a: bu uçuşla çıkılabilecek en yüksek irtifa (ft, 5\'in katı; yoksa haritanın uçuş sınırı). Süzülme 5. Tırmanırken ve duruş yüzeyinde (sur tepesi, kat) uygulanmaz; başka uçuş kaynağı (kendi uçuş hızı, sınırsız uçuş etkisi, Levitate) varsa sınır yok.'),
      sureDakika: { tip: 'sayi', not: 'U1a: süre (dakika; 1 dk = 10 tur; 0 < süre ≤ 600). `sure` ile birlikte yazılmaz.' },
      kullanim: { tip: 'kullanim', not: 'U1a: dinlenme başına kullanım `{ "sayi": 1, "yenilenme": "uzun" | "kisa" }` (`sayi`: `kaynak` ilkelinin `sayi` biçimi, varsayılan 1; `yenilenme` varsayılan `uzun`). İlkelde `id` gerekir; örtük kaynak `kullanim-<id>` (alt sınıfta benzersiz). Yalnız düğme tetiğiyle (`bonus`, `eylem`); `kaynak` ile birlikte yazılmaz.' },
      yeredegmez: B('U1a: süzülme: zorlu zemin, çamur, tuzak plakası, sığ su, çukur işlemez; lav (gönüllü girilmez), derin su ve zemin alanı büyüleri/yüzeyler işler; yüksek zemin (K8) verilmez.'),
      zorunluInis: B('U1a: uçuş yalnız kendi turunda (tur başında açılır, tur sonunda biter; havadaysa düşer). Celestial Kırık Kanat kipi.'),
      seviyeEsigi: N('U1a: bu karakter seviyesinden itibaren `esikSonrasi` parametreleri geçerli (2–20).'),
      esikSonrasi: { tip: 'ucusEsik', not: 'U1a: eşikten sonra üste yazılan parametreler (`hizFt`, `hizCarpani`, `azamiIrtifaFt`, `sureDakika`, `sure`, `yeredegmez`, `zorunluInis`).' } },
    sistem: 'Süren etki `fly` (`flight.ts` `flySpeed`, `isAirborne`); U1a: `flightPrim.ts` `ucusAt`/`ucusBody` (etkide `flyCapFt`, `hover`, `pkGlide`), sınır `altitude.ts` `altitudeCapFt`, süzülme `flight.ts` `hovers`/`groundBound`, zorunlu iniş tur kancaları `glideTurnStartEvents`/`glideTurnEndEvents`, kullanım `content/paket.ts` örtük kaynak.',
    ornek: { tur: 'ucus', id: 'suzul', tetik: 'bonus', hizCarpani: 1, sureDakika: 1, kullanim: { sayi: 1, yenilenme: 'uzun' }, azamiIrtifaFt: 5, yeredegmez: true },
  },
  isinlan: {
    not: 'Kendini görülen boş altıgene ışınlar. 156 `hasarAlinca` (`tepkiyle`): varış, menzilde görülen ve düşmanlardan en uzak boş altıgen.', tetikler: ['bonus', 'eylem', 'serbest', /** PAKET-DUZELT-156 */ 'hasarAlinca', /** 211 */ 'isabet'],
    alanlar: { mesafeFt: N('En çok uzaklık (ft).', { zorunlu: true }), baskasi: B('212: `menzilFt` içindeki seçilen yaratığı ışınlar (düşman `save` atar; varışı sen görmelisin).'), menzilFt: N('212 `baskasi`: yaratığa uzaklık (ft).'), save: SAVE, hedefYani: B('211 `isabet`: `mesafeFt` içindeki vurulanın yanındaki boş yere (altı yandan biri; seçim).'), gorus: B('Varış görülmeli.', true), varisLos: B('180: varış altıgeni loş ya da karanlık olmalı (Shadowstep Cloak).') },
    sistem: 'K53 tek ışınlanma girişi (`teleport.ts` `teleportEvent`, `motion.ts` `withArrival`).',
    ornek: { tur: 'isinlan', tetik: 'bonus', mesafeFt: 30, kaynak: { id: 'golge-adimi', maliyet: 1 } },
  },
  /** Görev METIN-DUZELT PR G (212): koşu, sıçrayış, kritiğe çevirme, ilk darbe. */
  hucum: {
    not: '212: düz hatta `mesafeFt` koşu; yoldaki ilk düşman (en çok `boyutSiniri`) kurtulamazsa öne katılıp son altıgene sürüklenir, `hasarlar`ı alır; geçilen altıgenler yüzey olur.', tetikler: ['eylem', 'bonus'],
    alanlar: { mesafeFt: N('Koşu (ft).', { zorunlu: true }), boyutSiniri: E(['L', 'M', 'H', 'G'], 'Sürüklenebilen en büyük boyut.'), save: SAVE,
      hasarlar: OBJ('Sürüklenenin hasarları `[{ "zar": "3d6", "hasarTuru": "bludgeoning" }]`.', hasarListesiHata, { zorunlu: true }), yereSer: B('Sürüklenen Prone olur.'),
      yuzey: OBJ('Geçilen altıgenler `{ "yuzey": "fire", "sure": 2 }`.', izYuzeyHata) },
    sistem: '`paket/p212.ts` `hucumEvents` (`executeMove` serbest hareketle, `forcedMove`, `surfaceEvent`). Sürüm 212+.',
    ornek: { tur: 'hucum', tetik: 'eylem', mesafeFt: 20, boyutSiniri: 'L', save: { yetenek: 'str', dc: 15 }, hasarlar: [{ zar: '3d6', hasarTuru: 'bludgeoning' }], yereSer: true },
  },
  sicrayisSaldirisi: {
    not: '212: fırsat saldırısı tetiklemeden boş altıgene sıçrar, yolunun `menzilFt` yakınındaki düşmanlara toplam `enCok` silah saldırısı yapar.', tetikler: ['eylem', 'bonus'],
    alanlar: { mesafeFt: N('Sıçrama (ft).', { zorunlu: true }), menzilFt: N('Yolun iki yanı (ft).', { varsayilan: 5 }), enCok: N('En çok saldırı.', { varsayilan: 4 }), hedefBasi: N('Aynı hedefe en çok.', { varsayilan: 2 }),
      isabette: OBJ('İsabet edene uygulanan `surekliHasar` ilkeli.', isabetteHata) },
    sistem: '`paket/p212.ts` `sicrayisEvents` (`teleportEvent`, `strikeApi`). Sürüm 212+.',
    ornek: { tur: 'sicrayisSaldirisi', tetik: 'eylem', mesafeFt: 20, enCok: 4, hedefBasi: 2 },
  },
  kritikYap: {
    not: '212: tutan ve kritik olmayan saldırın yük harcayarak kritiğe döner (sahibine sorulur).', tetikler: ['pasif'],
    alanlar: { saldiri: E(['silah', 'hepsi'], 'silah: yalnız eşyanın kendi silahı; hepsi: büyü saldırıları da.'), ekZar: F('Çevrilen vuruşa ek zar (iki kat atılmaz, dirençleri yok sayar).'), ekTur: { tip: 'hasarTuru', not: 'Ek zarın türü.' },
      kirar: B('Vuruştan sonra silah kırılır; yükü bitmiş silah sonraki savaşlara kırık gelir.') },
    sistem: 'Saldırı zarının eki (`reactionHooks.ts` `hedefEkZarlari`, `rules/attack.ts` `kritik`); kırılan silah reducer ve `core.ts` `kirikSilahsiz`. Sürüm 212+.',
    ornek: { tur: 'kritikYap', saldiri: 'silah', ekZar: '6d8', ekTur: 'force', kaynak: { id: 'golge-adimi', maliyet: 1 } },
  },
  ilkDarbe: {
    not: '212: silah sayılan kalkanınla (`kalkan` eşya kimliği) Attack eyleminde saldırınca (tutsun tutmasın) sonraki turunun başına dek aldığın ilk silah darbesi `miktar` azalır.', tetikler: ['pasif'],
    alanlar: { kalkan: { tip: 'metin', zorunlu: true, not: 'Kalkanın eşya kimliği.' }, miktar: N('Azalma.', { zorunlu: true }), turler: { tip: 'hasarTurleri', zorunlu: true, not: 'Azalan türler.' } },
    sistem: '`paket/p212.ts` komut sonu kancası, süren etki `k109.flatReduce` + `e212.ilkDarbe` (reducer ilk silah isabetinde bitirir). Sürüm 212+.',
    ornek: { tur: 'ilkDarbe', kalkan: 'ornek-kalkan', miktar: 4, turler: ['bludgeoning', 'piercing', 'slashing'] },
  },
  /** Görev HEX-TAKIM (214): iki formlu silah (`Item.ikiForm`). */
  silahFormu: {
    not: '214: iki formlu silah (`Item.ikiForm`) bu forma geçer; kılıca dönünce sarmal çözülür.', tetikler: ['bonus', 'serbest'],
    alanlar: { form: E(['kilic', 'zincir'], 'Form.', { zorunlu: true }) },
    sistem: '`paket/p214.ts` `formDugmesi` (süren etki `ikiForm`; saldırı satırını seçmek de aynı geçişi yapar). Sürüm 214+.',
    ornek: { tur: 'silahFormu', tetik: 'bonus', form: 'zincir' },
  },
  kiskac: {
    not: '214: zincir formuyla silah saldırısı; isabette `save` (`digerYetenek` varsa hedefin iyisi). Geçemeyen sarmalanır: Restrained, her tur başında saldırıda seçilen türden `zar`, o türe Vulnerability (direnci sayılmaz), altındaki altıgen `yuzey` karşılığına döner. Kaçış eylemle aynı DC (Athletics ya da Acrobatics).', tetikler: ['eylem'], hedefler: ['dusman'],
    alanlar: { menzilFt: MENZIL, save: SAVE, digerYetenek: E(['dex', 'str', 'con', 'int', 'wis', 'cha'], 'İkinci kurtulma yeteneği (hedefin iyisi).'), zar: F('Tur başı hasarı.', { zorunlu: true }), tasZar: F('Tür zırhtaki Seviye 3 taşla eşleşince.', { zorunlu: true }),
      yuzey: OBJ('Hasar türü → yüzey (`{ "fire": "fire" }`); yazılmayan türde zemin değişmez.', (v) => !isObj0(v) || !Object.entries(v).every(([k, y]) => dmgOk(k) && (SURFACE_KINDS as readonly string[]).includes(y as string))) },
    sistem: '`paket/p214.ts` `kiskacEvents` (`strikeApi`, süren etki `sarmal214` + `ongoing` + `direncKirar`, `surfaceEvent`). Sürüm 214+.',
    ornek: { tur: 'kiskac', tetik: 'eylem', hedef: 'dusman', menzilFt: 15, save: { yetenek: 'str', dc: 15 }, digerYetenek: 'dex', zar: '2d6', tasZar: '3d6', yuzey: { fire: 'fire' }, kaynak: { id: 'golge-adimi', maliyet: 1 } },
  },
  buyuKaldir: {
    not: '211: vurulanın üstündeki bir büyü etkisini kontrol zarı atmadan kaldırır (Dispel Magic\'in baktığı etkiler; birden çoksa ya da yalnız senin tarafının etkisi varsa seçim). 218: düğmeyle, `menzilFt` içindeki bir yaratığın ya da (`alan`) altıgenin büyü etkisi.', tetikler: ['isabet', /** 218 */ 'eylem', 'bonus'], hedefler: ['vurulan'],
    alanlar: { /** KATALOG-GUC (218) */ alan: B('218 düğme: seçilen altıgendeki büyü alanı ya da nesnedeki büyü ışığı.'), menzilFt: N('218 düğme: menzil (ft).', { varsayilan: 30 }),
       enCokSeviye: N('Kaldırılabilen en yüksek büyü seviyesi (1 ve üstü; cantrip değil).', { zorunlu: true }) },
    sistem: '`paket/p211.ts` `buyuKaldirEvents` (`effect_ended`, `buff_removed`, `summon_vanished`, nedeni `dispelled`). Sürüm 211+.',
    ornek: { tur: 'buyuKaldir', enCokSeviye: 3, saldiriTuru: 'menzilli' },
  },
  zorlaHareket: {
    not: 'İtme/çekme/yana kaydırma (isabette ya da eylemle).', tetikler: ['isabet', 'eylem', 'bonus', ...OLAY_TETIKLERI], hedefler: ['vurulan', 'dusman', /** 136 */ 'olaydaki', 'vurulanCevresi', 'dusmanlar'],
    alanlar: {
      /** KATALOG-GUC (218) */ herkes: B('218 `vurulanCevresi`: bütün yaratıklar (dostlar ve sen dahil).'), yaricapFt: { tip: 'sayi', not: '218 `vurulanCevresi`: yarıçap (yoksa 5 ft).' }, merkezden: B('218 `vurulanCevresi`: vurulanın yerinden uzağa iter (vurulanın kendisi senden uzağa).'), yon: E(['it', 'cek', 'yana'], 'Yön (sahibine göre).'), mesafeFt: N('Uzaklık (ft).', { zorunlu: true }), save: SAVE,
      sonrasi: E(['yok', 'yereSer'], 'P7: itmeden sonra (kurtulmayı geçemediyse) Prone.'),
      boyutSiniri: E(['L', 'M', 'H', 'G'], 'Bu boyut ve küçükleri.'), menzilFt: MENZIL },
    sistem: 'K53 tek zorla hareket girişi (`motion.ts` `forcedMove`: çarpma, düşme, zemin tetikleri).',
    ornek: { tur: 'zorlaHareket', tetik: 'isabet', yon: 'it', mesafeFt: 10, boyutSiniri: 'L', turdaBir: true },
  },
  olumdenDon: {
    not: '0 HP\'ye düşecekken ayakta kalır.', tetikler: ['sifirCan'],
    alanlar: { hp: F('Kalan can ("1", "yari" = en çok canın yarısı, ya da formül).', { varsayilan: '1' }),
      /** BOSS-ESYA-KANCA (113) */
      gecicCan: F('113: ayakta kalınca bu kadar geçici can.'),
      patlama: OBJ('113: ayakta kalınca kendinden çıkan alan (`alanKurtulma` alanları: `sekil`, `boyFt`, `save`, `hasarlar`, `durumlar`, `itme`…).', patlamaHata),
      ekKaynak: { tip: 'kaynakRef', not: '113: ikinci harcanan kaynak (ör. "uzun dinlenmede bir": `kaynak` yükü + bu kullanım hakkı); ikisi de olmalı.' },
      /** KANCA-122 */
      savastaBir: B('198: `kaynak` harcayan dönüş de savaşta bir kez.'),
      avantajTur: N('KANCA-122 (122+): ayakta kalınca bir sonraki turunun sonuna dek saldırıları avantajlı (`attackAdv`; değer tur güvencesi, 1 = sonraki turun sonu).') },
    sistem: 'Death Ward yolu (`damage-effects.ts` `deathWard` etkisi; kullanılınca kaynak harcanır, gerekirse `healed`).',
    ornek: { tur: 'olumdenDon', hp: 'yari', kaynak: { id: 'son-nefes', maliyet: 1 } },
  },
  ekSaldiri: {
    not: 'Ek silah saldırısı: kendin (bonus/öldürünce) ya da bir dostun (tepkisiyle); pasifte Saldırı eylemindeki saldırı sayısı.', tetikler: ['bonus', 'oldurunce', 'eylem', 'pasif', /** 136 Tur 4 */ ...OLAY_TETIKLERI],
    hedefler: ['dusman', 'dost', /** 136: erişimdeki bütün düşmanlara birer saldırı */ 'dusmanlar', /** 136 Tur 4: olaydaki yaratığa (ıskalayan saldırgana karşı vuruş; özellik `bag: silahsiz` ise Unarmed Strike) */ 'olaydaki'],
    alanlar: { menzilFt: { ...MENZIL, varsayilan: 60 }, saldiriSayisi: N('Pasif: Saldırı eylemindeki saldırı sayısı (en az; ör. 2 = ikinci saldırı).'),
      /** KANCA-122 */
      silah: OBJ('KANCA-122 (122+): kendi saldırı seçeneği (silah envanterden değil): `{ "ad": "Tek Atım", "zar": "1d10", "hasarTuru": "piercing", "menzil": [30, 90], "yetenek": "dex", "yakinDezavantajYok": true }`; yetkin, hasara yetenek değiştiricisi eklenir; menzil yoksa yakın dövüş (5 ft).', silahHata),
      avantajTakasi: B('KANCA-122 (122+, pasif, `turdaBir` ile): Saldırı eyleminin avantajlı (dezavantajsız) bir saldırısında avantajdan vazgeçilir (oyuncuya sorulur), aynı eylemde bir ek saldırı.') },
    sistem: 'Kayıtlı saldırı yolu (`reactions.ts` `strikeApi`); dost: dostun tepkisi harcanır (`reactionUsed`), en zayıf düşmana.',
    ornek: { tur: 'ekSaldiri', tetik: 'bonus', hedef: 'dusman', kaynak: { id: 'ofke-hamlesi', maliyet: 1 } },
  },
  zarEtkisi: {
    not: 'Zar ve savunma eklentileri: AC, kurtulma, avantaj/dezavantaj, bonus zar, inisiyatif.', tetikler: ['pasif', 'bonus', 'eylem', 'isabet', 'savasBasi', /** 136 */ 'oldurunce', /** Tur 5 */ 'serbest', 'hasarAlinca', ...OLAY_TETIKLERI],
    hedefler: ['kendi', 'dost', 'dostVeyaKendi', 'dostlar', 'dusman', 'vurulan', /** 136 */ 'olaydaki', 'vurulanCevresi', 'dusmanlar'],
    alanlar: {
      /** KATALOG-GUC (218) */ yalnizBuyuSaldirisi: B('218: bonus zar saldırıda yalnız büyü saldırısı zarına.'), buyuyeBagli: B('218 `olayBuyu` ile: etki o büyünün konsantrasyonu bitince biter.'),
      buyuOkulu: { tip: 'metin', not: '218: hedef, bu okuldan ilk büyüne karşı kurtarmalarını dezavantajlı atar (Necromancy…); büyü yapılınca etki biter.' },
      /** KATALOG-GUC (218) */ basarisizYuzey: OBJ('218 `save` ile: kurtulmayı geçemeyenin altıgeninde yüzey (`hiz` ile aynı).', basarisizYuzeyHata), olumDez: B('218: ölüm kurtarma zarları da dezavantajlı.'),
      /** METIN-DUZELT PR H (211) */ buyuDc: { tip: 'sayi', not: '211: yaptığı büyülerin kurtarma DC\'sine eklenen (eksi: ceza).' }, buyuSaldiri: { tip: 'sayi', not: '211: büyü saldırı zarına eklenen (eksi: ceza).' },
      atesPatlar: OBJ('211: taşıyan ateş hasarı alınca çevresindeki herkese (kendisi dahil) DEX kurtarmalı ateş hasarı (geçene yarısı), işaret biter: `{ "zar": "2d6", "dc": 14, "yaricapFt": 5 }`.', atesPatlarHata),
      zayifNokta: OBJ('211 pasif: bu kadar yakınındaki düşmana senin ve dostlarının bu türden silah isabetleri direnci yok sayar, hedef başına turda bir ek zar: `{ "yaricapFt": 5, "zar": "1d6", "tur": "piercing" }`.', zayifNoktaHata),
      acBonusu: F('AC eklentisi.'), kurtulmaBonusu: F('Kurtulma eklentisi.'), kurtulmalar: { tip: 'yetenekler', not: 'kurtulmaBonusu/avantaj hangi yeteneklerde (yoksa hepsi).' },
      avantaj: { tip: 'enumListe', degerler: ['saldiri', 'kurtulma', 'kontrol'], not: 'Avantaj (kurtulma/kontrol `kurtulmalar` yetenekleriyle).' },
      dezavantaj: { tip: 'enumListe', degerler: ['saldiri', 'kurtulma'], not: 'Hedefe dezavantaj (saldırıları / kurtulmaları).' },
      zar: F('Bonus zar (`"1d4"`; Bless gibi), `zarYonu` ile çıkarılabilir.'), zarYonu: E(['arti', 'eksi'], 'Bonus zarın yönü.'),
      zarIcin: { tip: 'enumListe', degerler: ['saldiri', 'kurtulma', 'kontrol'], varsayilan: ['saldiri', 'kurtulma'], not: 'Bonus zar hangi d20 testlerine.' },
      inisiyatifBonusu: F('İnisiyatif eklentisi (yalnız pasif).'),
      inisiyatifAvantaji: B('P9: inisiyatif avantajlı (yalnız koşulsuz pasif; savaş başında atılır).'),
      d20AltSinir: N('d20 alt sınırı: doğal zar bundan küçükse bu sayılır (başarıya çevirecekse uygulanır).'),
      d20Icin: { tip: 'enumListe', degerler: ['saldiri', 'kurtulma', 'kontrol'], varsayilan: ['saldiri', 'kurtulma', 'kontrol'], not: 'd20AltSinir hangi testlerde.' },
      kritikAralik: N('Saldırıda doğal zar bu değer ve üstüyse kritik (ör. 19).'),
      tepkiYok: B('KANCA-122 (122+): hedef bir sonraki turunun başına kadar tepki kullanamaz (`noReactions`; `sure` yok sayılır).'),
      /** YAKINDA-SIFIR (136) */ save: { tip: 'save', not: '136: düşman hedef kurtulmayı geçerse etki yok.' },
      konsantrasyonDez: B('136: hedefin konsantrasyon kurtulmaları dezavantajlı (`concDis`).'),
      susturur: B('136: hedef sözlü (V) bileşenli büyü yapamaz (`muted`).'),
      /** Tur 4 (136) */ isik: N('136: hedef bu kadar ft parlak ışık yayar (süre boyunca; `light`).'),
      direncler: { tip: 'hasarTurleri', not: '136: süre boyunca bu hasar türlerine direnç (`resist`).' },
      iyilestirmeEki: N('136 pasif: verdiğin her iyileştirmeye (büyü, özellik) eklenen sabit can.'),
      yanElDegistirici: B('136 pasif: yan el (Light) saldırısının hasarına yetenek değiştiricisi eklenir (Two-Weapon Fighting gibi; eksi değiştirici eklenmez).'),
      hasarCezasi: F('136 pasif: silah ve silahsız vuruşunun hasarından düşülen sabit değer (en az 1 hasar kalır; `damagePenalty`).'),
      /** Tur 5 (136) */ zaaflar: { tip: 'hasarTurleri', not: '136: süre boyunca bu hasar türlerine zayıflık (2× hasar; `vulnerable`).' },
      saldiranaDez: B('136: süre boyunca bu yaratığa yapılan saldırılar dezavantajlı (`attackedDis`).'),
      cilginlik: B('136: çılgınlık (Berserker Axe laneti): tur başında en yakın yaratığa yürür ve saldırır; çevresinde 60 ft içinde yaratık kalmayınca tur başında biter (`berserk136`, `effects.ts`).'),
      sure: SURE, menzilFt: MENZIL, yaricapFt: YARICAP,
    },
    sistem: 'Süren etki alanları `ac`, `saveMod`, `saveAdv`, `attackAdv`, `checkAdv`, `attackDis`, `saveDis`, `dice` (`effectDice.ts`); inisiyatif `initiativeBonus`.',
    ornek: { tur: 'zarEtkisi', tetik: 'pasif', kurtulmaBonusu: '$cha', kurtulmalar: ['wis'], kosul: ['yarimCanAlti'] },
  },
  kaynak: {
    not: 'Kullanım havuzu tanımı (diğer ilkeller `kaynak.id` ile harcar).', tetikler: ['pasif'],
    alanlar: { id: { tip: 'kimlik', zorunlu: true, not: 'Kaynak kimliği (alt sınıf içinde).' },
      sayi: { tip: 'formul', zorunlu: true, not: 'Kullanım: sayı, "$pb", "$str"…"$cha" (en az 1) ya da seviye tablosu `{ "3": 2, "11": 3 }`.' },
      yenilenme: E(['uzun', 'kisa', 'tur', /** P12 */ 'depo'], 'Yenilenme: uzun dinlenme, kısa (ve uzun) dinlenme, her tur başı; P12 `depo`: sayaç (güç deposu): yeni karakter ve uzun dinlenme 1, kısa dinlenme yalnız 0\'daysa 1; `sayi` üst sınır.'),
      /** YAKINDA-SIFIR (136) */ uzunZar: F('136 (eşya yükü): uzun dinlenmede yenilenen yük zarı ("1d2", "1d3"); yoksa hepsi dolar.') },
    sistem: 'Sınıf kaynakları (`data/class-features.json` `resources` biçimi; `classResources`, `rechargeResources`, savaş sonu karaktere yazılır).',
    ornek: { tur: 'kaynak', id: 'cagri', sayi: '$pb', yenilenme: 'uzun' },
  },
  vahsiSekil: {
    not: '193: Wild Shape\'i değiştirir (Druid): en yüksek CR, geçici can, Beast dışı ek biçimler. Biçime giriş, çıkış ve kurallar Wild Shape\'in kendi yolundan.', tetikler: ['pasif'],
    alanlar: { crBolen: N('En yüksek CR = Druid seviyesi / N (aşağı; Wild Shape\'in kendi sınırından düşük olamaz).'), gecicCanKat: N('Biçime girince geçici can = Druid seviyesi × N.'),
      bicimler: OBJ('Beast olmasa da girilebilen biçimler (canavar kimlikleri; bilinen biçimlerden sayılmaz).', bicimlerHata), maliyet: N('Ek biçimin harcadığı Wild Shape kullanımı.', { varsayilan: 1 }),
      gecis: B('202: Wild Shape biçimindeyken bilinen başka bir Beast biçimine hak harcamadan geçilir (bonus eylem; yeni geçici can yok).') },
    sistem: '`druid.ts` `sekilEki`: `wild_shape` komutu (`shapeLimits`, `wildShapeProblem`, `executeWildShape`), oluşturucunun biçim seçicisi.',
    ornek: { tur: 'vahsiSekil', crBolen: 3, gecicCanKat: 2 },
  },
  bicim: {
    not: 'Süreli biçim (dönüşüm): geçici can, AC, hız, direnç, ek hasar, uçuş, avantaj.', tetikler: [/** 218 */ 'atista', 'bonus', 'eylem', /** 136 */ 'isabet', 'oldurunce', /** Tur 5 */ 'serbest', ...OLAY_TETIKLERI],
    alanlar: {
      /** KATALOG-GUC (218) */ gurultuFt: { tip: 'sayi', not: '218: bu biçimdeyken isabet eden saldırı vurulanın yerinde bu yarıçapta (ft) gürültü yapar.' },
      /** KATALOG-GUC (218) */ grup: { tip: 'kimlik', not: '218: aynı gruptaki biçimlerden yalnız sonuncusu sürer.' }, id: { tip: 'kimlik', zorunlu: true, not: 'Biçim kimliği (`bicim:<id>` koşulu).' }, sure: SURE, suSolur: B('202: biçim süresince su altında soluk alır (`waterBreathing`).'), gecicCan: F('Girişte geçici can.'), acBonusu: F('AC eklentisi.'),
      boyCarpani: { tip: 'sayi', not: '190: uzayan kılık: jetonun boyu ırk ölçeğinin bu katı; dikey boy 5 ft × ırk ölçeği × bu (en yakın 5 ft; göz yüksekliği, siper, görüş, uçanların geçişi; tavan alçaksa ona dek). Boyut sınıfı değişmez.' },
      enCarpani: { tip: 'sayi', not: '190: uzayan kılıkta jetonun eni (ırk ölçeğinin katı; yoksa 1).' },
      /** BOYUT-ALT-SINIF */ boyut: E(['T', 'S', 'M', 'L', 'H'], '193: biçimin gerçek boyutu: asıl boydan büyükse kademe olarak eklenir (yer darsa sığdığı kadar), küçükse sabittir (başka büyüme işlemez).'),
      hareketsiz: B('193: biçimdeyken hız 0.'), eylemsiz: B('193: biçimdeyken saldırı, büyü ve tepki yok.'), saldirilanDezavantaj: B('193: biçimdekine saldırılar dezavantajlı.'),
      hizFt: F('Hız eklentisi (ft).'), ucusFt: F('Uçuş hızı (ft).'), direncler: { tip: 'hasarTurleri', not: 'Direnç türleri.' },
      ekHasar: F('Silah isabetinde ek zar.'), hasarTuru: { tip: 'hasarTuru', not: 'ekHasar türü (yoksa silahın).' }, saldiriAvantaji: B('Saldırılar avantajlı.'),
      /** YAKINDA-SIFIR Tur 4 */ erisimFt: N('136: biçim süresince yakın dövüş erişimine eklenen ft (`reachPlus`; aynı kimlikli biçim öncekinin yerini alır).'),
      /** Tur 5 */ saldiridaBiter: E(['menzilli', 'silah', 'hepsi'], '136: sahibinin bu türden ilk saldırısından sonra biter (isabet ya da ıska; özel ok, silah kaplaması tek vuruşluk).'),
      eliksir: B('136: eliksir: uzun dinlenmeye dek sürer (savaş sonunda karakterde kalır, sonraki savaşlara taşınır; kısa dinlenme silmez); aynı anda tek eliksir (yenisi öncekini bitirir).'),
      kritikEsik: N('136: saldırı zarında bu ve üstü kritik (silah ve büyü saldırısı); zaten bu kadar ya da daha geniş kritik aralığın varsa bir düşer (`kritikEnAz` altına inmez).'),
      kritikEnAz: N('136: `kritikEsik` düşüşünün alt sınırı (varsayılan 18).'),
      buyuDc: N('136: biçim süresince büyü kurtarma DC eklentisi.'), buyuSaldiri: N('136: biçim süresince büyü saldırısı eklentisi.'), ilkBuyu: B('209: yapacağın ilk büyüden sonra biter.'),
      konsantrasyonAvantaji: B('136: konsantrasyon kurtarmasında avantaj.'), durumAvantaji: { tip: 'durumlar', not: '136: bu durumlara karşı kurtarmalarda avantaj.' },
      inisiyatif: N('136 (eliksir): sonraki savaşların inisiyatif eklentisi (içildiği savaşın sırası değişmez).'), baskinYok: B('136 (eliksir): sonraki savaşlarda baskına uğramaz (Incapacitated başlasa da inisiyatif dezavantajı yok).') },
    sistem: 'Wild Shape/Karadul biçim yolu yerine tek süren etki (`tempHpNow`, `ac`, `speedFt`, `fly`, `resist`, `hitDie`, `attackAdv`); jeton değişmez.',
    ornek: { tur: 'bicim', id: 'gece', tetik: 'bonus', sure: 10, gecicCan: '$lvl', acBonusu: 1, direncler: ['necrotic'], ekHasar: '1d6', hasarTuru: 'necrotic', kaynak: { id: 'gece-bicimi', maliyet: 1 } },
  },
  yuzeyOlustur: {
    not: 'Altıgenlere yüzey (yağ, buz, alev…) ya da geçici engel koyar.', tetikler: [/** 218 */ 'iska', 'eylem', 'bonus', /** P7: merkez öldürülen/vurulan ya da kendi altıgeni */ 'oldurunce', 'isabet', 'buyuYuvasi', 'turBasi', ...OLAY_TETIKLERI],
    alanlar: {
      /** KATALOG-GUC (218) */ yuzeyDc: N('218: yüzeyin kurtulma DC değeri.'), yuzeyDurum: { tip: 'durum', not: '218: yüzeyin verdiği tek durum (yüzey verisindekilerin yerine; zamanı ve süresi yüzeyinki).' }, ortusuz: B('218: yüzey görüşü kesmez.'), yuzey: { tip: 'enum', zorunlu: true, degerler: [...SURFACE_KINDS, ...BARRIER_KINDS.map((k) => `engel:${k}`), 'alan'], not: 'Yüzey türü (`data/yuzeyler.json`), `engel:<tür>` (`data/engeller.json`) ya da `alan` (yalnız zemin etkisi).' },
      yaricapFt: N('Yarıçap (ft; 0 tek altıgen).', { varsayilan: 5 }), menzilFt: { ...MENZIL, varsayilan: 30 }, sure: { ...SURE, varsayilan: undefined, not: 'Süre (yoksa verideki).' },
      zaman: { tip: 'enumListe', degerler: ['turBasi', 'turSonu', 'girince'], not: 'Zemin etkisi ne zaman işler (yuzey "alan" ya da yüzeye ek).' },
      hasar: F('Zemin hasarı.'), hasarTuru: { tip: 'hasarTuru', not: 'Zemin hasarının türü.' }, save: SAVE, durum: { tip: 'durum', not: 'Başarısız kurtulmada durum.' },
      zorluArazi: B('Zorlu arazi (hız düşürme: altıgen başına 2 hareket).'), hedefler: E(['hepsi', 'dusmanlar', 'dostlar'], 'Kimleri etkiler (P7: dostlar).'), iyilestir: F('P7: zaman tetiğinde alandaki (hedefler) yaratıkları iyileştirir (hasar yerine).'),
      /** YAKINDA-SIFIR Tur 4 */ karanlik: B('136 alan: büyülü karanlık (Darkness gibi; ışıkları kapatır, konsantrasyonsuz).'),
      direncYokSay: B('209: zemin hasarı kendi türünün direncini yok sayar.'),
      /** METIN-DUZELT PR H */ zemin: E(['ice', 'web'], '211 `alan`: bu zemin gerçek buz yüzeyi (ateşle erir) ya da Web ağıdır (yanar; tutulan eylemle Athletics\'le kurtulur). DC, süre ve hedefler ilkelden.', { varsayilan: undefined }),
      hemen: B('211 `alan`: açılınca içindekiler kurtulmayı hemen atar.') },
    sistem: 'Yüzey olayı (`surfaces.ts` `surfaceEvent`; K55 çözücüsü komut sonunda tepkimeleri işler), K53 geçici engel (`barriers.ts` `barrierEvents`) ya da satır içi kurallı alan (`SpellZone.spec`: tur başı/sonu/giriş tetikleri, kurtulma, hasar, durum, zorlu arazi; `zones.ts`).',
    ornek: { tur: 'yuzeyOlustur', tetik: 'eylem', yuzey: 'ice', yaricapFt: 5, menzilFt: 30 },
  },
  buyuVer: {
    not: 'Her an hazır büyüler; isteğe bağlı kaynakla slotsuz.', tetikler: ['pasif'],
    alanlar: { buyular: { tip: 'buyular', not: 'Büyü adları (SRD adı, `data/spells*.json`; `kopyaEnCokSeviye` yoksa gerekli).' }, bedava: { tip: 'kaynakRef', not: 'Bu kaynak kaldıkça slotsuz (`{ "id": "<kaynak>" }`).' },
      /** P11 */ yalnizKendine: B('P11: bedava (kaynakla) yapım yalnız kendine; başkasına slotla.'),
      konsantrasyonsuz: B('P11: listedeki büyüler konsantrasyonsuz (süreleri kadar).'),
      kopyaEnCokSeviye: N('P11: bu seviyeye dek (1+) herhangi bir büyü, bilmeden, slotsuz (kaynakla; Wish benzeri kopya).'),
      /** P12 */ rastgeleListe: { tip: 'rastgeleListe', not: 'P12: `{ "sayi": 8 }`: oyuncu oluşturucuda bildiği/hazırladığı N büyüyü seçer; düğmeyle (eylem, kaynakla) dN zarı listeden birini seçer, büyü slotsuz bir kez yapılır (hedefi oyuncu seçer). Geçerli hedefi olmayan büyü yeniden atılır; hiçbiri geçerli değilse kullanım harcanmaz.' } },
    sistem: 'Sınıf kiti `alwaysPrepared` ve kaynak `freeSpellList` (Favored Enemy yolu). P11 (sürüm 42+): `paket/p11cast.ts` (yalnız kendine, konsantrasyonsuz, kopya). P12 (sürüm 45+): `paket/p12.ts` rastgele liste (düğme `pk12:dilek:<özellik>`, seçimler `featureChoices["<özellik>/dilek<n>"]`, süren etki `grantSpell`).',
    ornek: { tur: 'buyuVer', buyular: ['Misty Step', 'Shield'], bedava: { id: 'sis-adimi' } },
  },
  buyuDegisimi: {
    not: 'Büyü hasarına eklenti (türe/okula göre).', tetikler: ['pasif'],
    alanlar: { hasarEki: F('Büyü hasarına eklenti (bir kez).'), hasarTurleri: { tip: 'hasarTurleri', not: 'Yalnız bu türlerde.' },
      okul: { tip: 'metin', not: 'Yalnız bu okul (Evocation…).' },
      kurtulmaDezavantaji: B('Büyülerine ve alan etkilerine karşı kurtulmalar dezavantajlı.'), turIlkBuyu: B('199 kurtulmaDezavantaji: yalnız turun ilk büyüsünde (cantrip dahil; büyünün yapımında atılan kurtulmalar).'), menzilEkiFt: N('Menzilli (5 ft üstü) büyülerin menziline eklenen.'),
      yeniTur: { tip: 'hasarTuru', not: 'Hasar türünü değiştir (`hasarTurleri` verilirse yalnız onlardan).' },
      /** P11 */ ikiz: B('P11: Twinned Spell (yukarı slotta ek hedef alan büyü ikinci hedefe; kaynak verilirse onunla).'),
      konsantrasyonsuz: B('P11: konsantrasyonlu büyü konsantrasyonsuz yapılır (kaynakla; `okul`/`enCokSeviye` süzer).'),
      enCokSeviye: N('P11 konsantrasyonsuz: en çok bu seviyedeki büyüler.'),
      /** YAKINDA-SIFIR Tur 4 (136) */ ceviklik: B('136: Quickened Spell gibi: eylem süreli büyü bonus eylemle (kaynakla; Metamagic `quickened`). Yalnız cantrip; `seviyeli` ile slotlu büyü de.'),
      seviyeli: B('136 ceviklik: slotlu büyüler de (yalnız cantrip değil).'), saldiriSonrasi: B('136 ceviklik: yalnız bu tur bir saldırı yaptıktan sonra.'),
      cikisCagri: B('P11: büyü senin çağrının (paket `cagir`) altıgeninden çıkabilir (`cast_spell.originId`).'),
      yetenekEki: { tip: 'yetenek', not: 'P11: menzili en çok `menzilEnCokFt` (varsayılan 5) olan büyünün hasarına bu yetenek değiştiricisi.' },
      menzilEnCokFt: N('P11 yetenekEki: en çok bu menzil (ft).', { varsayilan: 5 }),
      /** P12 */ ikizOkul: { tip: 'metin', not: 'P12: bu okulun (Enchantment…) tek hedefli büyüsü menzildeki ikinci bir hedefe de (kaynaksız; eylem, slot, Counterspell ve konsantrasyon bir kez). `ikiz`ten ayrı.' },
      kitapCikis: B('P12: büyü kitabı savaş başında senin altıgeninde taşınan nesne (`spellbook`); büyü kitabın altıgeninden çıkabilir (`cast_spell.originId` = kitap; menzil ve görüş oradan). Bırak (`object_use put`) / al (`take`).') },
    sistem: 'Büyü hasar ifadesi (`spells.ts` `damageExpr`; Empowered Evocation / Elemental Affinity yolu), yapım öncesi büyü dönüşümü (menzil, tür; Eldritch Spear/Transmuted yolu), kurtulma kipi (`durations.ts` `saveMode`).',
    ornek: { tur: 'buyuDegisimi', hasarEki: '$buyu', hasarTurleri: ['fire', 'cold'] },
  },
  gorunmezlik: {
    not: 'Invisible durumu (saldırınca/büyü yapınca biter).', tetikler: ['bonus', 'eylem', 'oldurunce', 'hasarAlinca', ...OLAY_TETIKLERI], hedefler: ['kendi', 'dost'],
    alanlar: { sure: { ...SURE, varsayilan: 1 }, saldirincaBiter: B('Saldırı/büyüyle biter.', true), menzilFt: MENZIL,
      /** BOSS-ESYA-KANCA (113) */ hasarlaAcilir: B('113: kontrol/korku büyüleri bozmaz; hasar veren saldırı ya da büyüden sonra o turun sonunda biter (`saldirincaBiter: false` ile).') },
    sistem: 'Süren etki `grants: ["Invisible"]` + `breakOnAct` (Invisibility yolu).',
    ornek: { tur: 'gorunmezlik', tetik: 'hasarAlinca', sure: 1, turdaBir: true, kaynak: { id: 'sis-perde', maliyet: 1 } },
  },
  moralEtkisi: {
    not: 'Moral havuzuna ekleme/çıkarma (K48; Moral kapalıyken sessiz yok sayılır).', tetikler: ['bonus', 'eylem', 'turBasi', 'oldurunce', 'isabet'],
    hedefler: ['kendi', 'dost', 'dostVeyaKendi', 'dostlar', 'dusman', 'vurulan'],
    alanlar: { miktar: F('Moral değişimi (eksi olabilir).', { zorunlu: true }), menzilFt: MENZIL, yaricapFt: YARICAP },
    sistem: '`moral_changed` olayı (`morale.ts` `moraleOn`).',
    ornek: { tur: 'moralEtkisi', tetik: 'oldurunce', hedef: 'dostlar', yaricapFt: 30, miktar: 1 },
  },
  zarMuhru: {
    not: 'Savaş başında N adet d20 atılıp saklanır; bir d20 testinin doğal zarı saklı zarla değiştirilir (sonucu çevirecekse).', tetikler: ['pasif'],
    alanlar: { sayi: F('Saklanan zar sayısı (kaynak verilirse kalan kullanım kadar, en çok bu).', { zorunlu: true }),
      kim: { tip: 'enumListe', degerler: ['kendi', 'dost', 'dusman'], varsayilan: ['kendi', 'dost', 'dusman'], not: 'Kimin testinde: kendi, dost (başarısızı başarıya), düşman (başarılıyı başarısıza).' },
      menzilFt: { ...MENZIL, varsayilan: 60 } },
    sistem: 'Savaş başında saklı zarlar sahibinde süren etki (`pkMuhur`, her zar ayrı etki); ikinci şans girişi (`effectDice.ts` `secondChances`, `ExtraDie.reroll` set/setSpoil); menzil reducer türetimi (`syncAuras` → `pkSans`). Harcanan zarın etkisi biter, kaynak düşer.',
    ornek: { tur: 'zarMuhru', sayi: 2, kim: ['kendi', 'dost', 'dusman'], kaynak: { id: 'kehanet', maliyet: 1 } },
  },
  engeldenGec: {
    not: 'Duvar, engel ve yaratıkların içinden geçer; fırsat saldırısı tetiklemez.', tetikler: ['bonus', 'eylem', 'pasif'],
    alanlar: { sure: { ...SURE, varsayilan: 1 }, firsatYok: B('Fırsat saldırısı tetiklemez.', true), zorluArazi: B('Engel içi zorlu arazi.', true) },
    sistem: 'Engelden geçme (`phase.ts`: süren etki `phase`) ve `noProvoke`.',
    ornek: { tur: 'engeldenGec', tetik: 'bonus', sure: 1, kaynak: { id: 'golge-adimi', maliyet: 1 } },
  },
  hiz: {
    not: 'Hız artışı (pasif ya da süreli); P10: dosta ya da düşmana (eksi değerle yavaşlatma).', tetikler: ['pasif', 'bonus', 'eylem', 'savasBasi', /** 136 */ 'isabet', 'oldurunce', ...OLAY_TETIKLERI],
    hedefler: ['kendi', 'dost', 'dusman', /** 136 */ 'vurulan', 'olaydaki', 'vurulanCevresi', /** Tur 4 */ 'dostlar'],
    alanlar: {
      /** KATALOG-GUC (218) */ basarisizYuzey: OBJ('218 `save` ile: kurtulmayı geçemeyenin altıgeninde yüzey: `{ "yuzey": "ice", "sure": 2, "suda": true }` (`suda`: yalnız sudaysa).', basarisizYuzeyHata), artiFt: F('Hıza eklenen (ft; eksi olabilir).', { zorunlu: true }), sure: SURE, menzilFt: MENZIL, save: SAVE, yaricapFt: YARICAP,
      firsatYok: B('136 (kendi): süre boyunca hareketin fırsat saldırısı tetiklemez (`noProvoke`).'),
      bedavaDisengage: B('199 (kendi): eylemsiz Disengage de verir (bu tur).'),
      carpan: { tip: 'sayi', not: '136 (kendi): hız çarpanı (Haste gibi 2; 137 verisi 0,5: yarıya iner, 0: durur).' }, ziplamaFt: N('136 (kendi, pasif): uzun ve yüksek atlamaya eklenen ft.'), ekEylem: B('136 (kendi): Haste ek eylemi (tek saldırı, Dash, Disengage, Hide).') },
    sistem: 'Süren etki `speedFt` (136: `speedMult`, `extraAction`).',
    ornek: { tur: 'hiz', artiFt: 10, kosul: ['zirhsiz'] },
  },
  // ---------------------------------------------------------------- P7: ilkel genişletme 2
  buyuluVurus: {
    not: 'Saldırılar büyülü sayılır: büyüsüz saldırıya direnç/bağışıklık (`buyusuzDirencler`) aşılır.', tetikler: ['pasif'],
    alanlar: { kapsam: { tip: 'enumListe', degerler: ['kendi', 'cagrilanlar'], varsayilan: ['kendi'], not: 'kendi saldırıları; cagrilanlar: çağırdığı yaratıkların saldırıları.' } },
    sistem: 'Süren etki `pkMagic`; hasar profili (`magicStrike.ts` `nonmagicalProfile`: silah ve canavar saldırısı). SRD 5.2.1 canavarlarında büyüsüz direnç yok; paket yaratıkları `buyusuzDirencler` ile tanımlar.',
    ornek: { tur: 'buyuluVurus', kapsam: ['kendi', 'cagrilanlar'] },
  },
  zarDegistir: {
    not: 'İsabette hasar zarlarını değiştirir: en yükseğe çek, düşükleri yeniden at, ikiye katla ya da büyüt. P11: `kapsam: iyilestirme` (tetik pasif) büyü iyileştirmesinin zarlarına.', tetikler: ['isabet', 'pasif'],
    alanlar: {
      /** KATALOG-GUC (218) */ yalnizTaban: B('218 yenidenAt: yalnız silahın temel hasar zarı (kritiğin ek zarı değil); yeni sonuç düşük olsa da geçerli.'), mod: E(['maks', 'yenidenAt', 'carpan', 'zarBuyut', /** P10 */ 'ikiAtSec'], 'maks: zarlar en yüksek; yenidenAt: `esik` ve altı bir kez yeniden; carpan: zarlar bir kez daha eklenir; zarBuyut: her zar bir boy büyük (d6→d8); P10 ikiAtSec: bütün hasar zarları bir kez daha atılır, büyük toplam seçilir.', { zorunlu: true, varsayilan: undefined }),
      esik: N('yenidenAt: bu değer ve altındaki zarlar (varsayılan 2).', { varsayilan: 2 }),
      saldiri: E(['silah', 'yakin', 'menzilli', 'buyu', 'hepsi'], 'Hangi saldırılar.'), hasarTurleri: { tip: 'hasarTurleri', not: 'Yalnız bu hasar türlerinde.' },
      /** P11 */ kapsam: E(['saldiri', 'iyilestirme'], 'P11: saldiri (isabet hasarı) ya da iyilestirme (büyü iyileştirmesi; tetik pasif, `healed.rolls`). Sürüm 42+.') },
    sistem: 'İsabet kancası (`hitHooks.ts`; bağlam artık saldırının zarlarını taşır): fark ek hasar olarak (`ExtraDamage`, direnç hedefe göre). Kurtulmalı büyü hasarı kapsam dışı (kısmi).',
    ornek: { tur: 'zarDegistir', mod: 'maks', hasarTurleri: ['lightning', 'thunder'], kaynak: { id: 'focus', maliyet: 1 } },
  },
  koruma: {
    not: 'Pasif koruma: kritik vuruş bağışıklığı, konsantrasyon kurtulmasında avantaj, durumlara karşı kurtulma avantajı.', tetikler: ['pasif', 'bonus', 'eylem'],
    alanlar: {
      /** KATALOG-GUC (218) */ itmeEnCokFt: N('218: `itmeDirenci` ve `itmeAzaltFt` yalnız bu mesafeye kadar olan itme ve çekmelere karşı.'), kritikBagisikligi: B('Kritik vuruş normal vuruş sayılır.'), konsantrasyonAvantaji: B('Konsantrasyon kurtulması avantajlı.'),
      durumAvantaji: { tip: 'durumlar', not: 'Bu durumlara karşı kurtulmalar avantajlı.' }, buyulereAvantaj: B('Büyülere karşı kurtulmalar avantajlı.'), sure: SURE,
      /** YZ-DUZELT (114) */ konsantrasyonBonusu: N('114: konsantrasyon kurtulmasına sabit ek (en büyüğü; ör. Kör Nokta Cübbesi +3).'),
      /** P11 */ itmeDirenci: B('P11: bir yaratığın zorla hareketine (itme/çekme/kaydırma) avantajlı STR kurtulması; başarıda kımıldamaz (`motion.ts` `forcedMove`); sürüm 42+.'),
      /** YAKINDA-SIFIR */ agYurur: B('136: ağ (Web) zorlu arazi sayılmaz, seni tutmaz (`webWalker`).'), bitkiYurur: B('136: bitkisel zorlu arazi hızını kesmez (`plantWalker`).'),
      /** YAKINDA-SIFIR Tur 4 (136) */ durumBagisikligi: { tip: 'durumlar', not: '136: bu durumlara bağışıklık (`immune`).' }, itmeBagisikligi: B('136: zorla harekete (itme/çekme/kaydırma) bağışıklık.'),
      itmeAzaltFt: N('136: zorla hareket mesafesi bu kadar kısalır.'), kolayZemin: { tip: 'metin', not: '136: bu zemin harfleri (ör. "nb": sığ su/çamur, batak) zorlu arazi değil (`normalTiles`).' },
      suUstu: B('136: Water Walk (sıvı zeminde yürür).'), carpmaEk: F('136: senin ittiğin yaratık bir engele/yaratığa çarpınca ek ezici hasar ve ikisi de Prone.'),
      /** METIN-DUZELT PR F (209; `etki209.ts`) */ zeminYok: { tip: 'metin', not: '209: bu yüzeyler ve büyü alanları (virgülle: `ice`, `oil`, `slick`, `grease`, `web`, `entangle`) seni yavaşlatmaz, kaydırmaz, tutmaz; `ice` haritanın buzunu da kapsar.' },
      yanmaz: B('209: Burning\'e bağışıklık.'), canTavani: B('209: en yüksek canını düşüren ve iyileşmeni engelleyen etkiler işlemez.'), acInmez: B('209: AC\'ni düşüren aşındırma etkileri işlemez.'),
      sesItmez: B('209: ses dalgası (gürültü hasarı veren gücün itmesi) yerinden oynatmaz.'), isinlanmaz: B('209: isteğin dışında ışınlanmazsın.'), uzunAtlamaz: B('209 (bedel): uzun atlama yapamazsın.') },
    sistem: 'Süren etki `noCrit` (`rules/attack.ts`), `concAdv` (`damage-effects.ts` konsantrasyon), `saveAdvAgainst` (`effectDice.ts`).',
    ornek: { tur: 'koruma', kritikBagisikligi: true, konsantrasyonAvantaji: true },
  },
  algi: {
    not: 'Algı: karanlık görüş, gerçek görüş (Truesight), görünmezi görme.', tetikler: ['pasif', 'bonus', 'eylem'],
    alanlar: {
      /** KATALOG-GUC (218) */ buharGozuFt: N('218: bu mesafedeki buhar yüzeyi görüşünü kesmez.'), karanlikGorusFt: N('Karanlık görüş (ft; büyüğü geçerli).'), karanlikEkFt: N('209: kendi karanlık görüşüne eklenen (ft; hiç yoksa menzil bu).'), gercekGorusFt: N('Gerçek görüş (ft; görünmez ve büyülü karanlık).'), gorunmezGor: B('Görünmezi görür.'), sure: SURE,
      isikFt: N('136: taşıyan parlak ışık yayar (ft).'), losFt: N('136: parlak ışığın ötesinde ek loş ışık (ft).'),
      /** Tur 5 */ titresimFt: N('136 pasif: Tremorsense (ft; savaşçının duyusu `senses.tremorsense`: kazan/gizli yaratığı yerden sezer).') },
    sistem: 'Süren etki `darkvision` (`darkvisionOf`), `pkTruesight` (`sight.ts` `senseSees`), `seeInvisible`.',
    ornek: { tur: 'algi', karanlikGorusFt: 120, gercekGorusFt: 30 },
  },
  cagirGuclendir: {
    not: 'Sahibin çağırdığı her yaratık (büyü ya da paket) geçici can, AC ve isabette ek zar kazanır.', tetikler: ['pasif'],
    alanlar: { gecicCan: F('Çağrılınca geçici can.'), acBonusu: F('AC eklentisi.'), ekHasar: F('İsabette ek zar (silah ve canavar saldırısı).'), buyuluVurus: B('Saldırıları büyülü.'),
      turBasiCan: F('P9: çağrılan her yaratık kendi tur başında bu kadar geçici can alır (yükseği kalır).'),
      komutSaldiri: F('P11: komut verdiğin turda (`command_summons`) komutlu çağrı bu kadar ek saldırı yapar (eylemi harcanmışken); sürüm 42+.'),
      kaliciBuyume: N('193: bu paketten çağırdığın yaratık kalıcı bu kadar kademe büyür (süre ve hak yok; sığmadığı yerde kendi boyunda).') },
    sistem: 'Komut sonu: bu komutta çağrılan (`summoned` olayı) ve sahibi bu ilkeli taşıyan yaratığa süren etki (`ac`, `hitDie`, `pkMagic`) ve `temp_hp`.',
    ornek: { tur: 'cagirGuclendir', gecicCan: '$lvl', acBonusu: 2, ekHasar: '1d6' },
  },
  ortakCan: {
    not: 'Dostları ortak can havuzuna bağlar (hasar havuzdan düşer).', tetikler: ['eylem', 'bonus'], hedefler: ['dostlar'],
    alanlar: { yaricapFt: { ...YARICAP, varsayilan: 30 }, enCok: N('En çok üye (sahip dahil).', { varsayilan: 4 }),
      direncler: { tip: 'hasarTurleri', not: 'P10: havuz üyelerine bu türlere direnç (havuz sürdükçe; havuza düşen hasar yarıya).' } },
    sistem: 'Ortak can havuzu (`hpPool.ts`, `hp_pool_created`; A1).',
    ornek: { tur: 'ortakCan', tetik: 'eylem', yaricapFt: 30, enCok: 3, kaynak: { id: 'cagri', maliyet: 1 } },
  },
  yuvaGeriKazan: {
    not: 'Bir büyü yuvası geri kazanılır (en çok `enCokSeviye`; büyücünün en yüksek uygun seviyesinde).', tetikler: ['bonus', 'eylem', 'oldurunce', 'turBasi', 'buyuYuvasi'],
    alanlar: {
      /** KATALOG-GUC (218) */ pactDahil: B('218: çoklu sınıfta ayrı Pact Magic yuvası da (daha yüksek harcanmış yuva yoksa).'), enCokSeviye: N('Yuva seviyesi sınırı.', { varsayilan: 3 }),
      /** PAKET-DUZELT-155 */ okul: { tip: 'metin', not: '155 (`buyuYuvasi`): yalnız bu okulun (Divination…) slotlu büyüsünde.' },
      dusukSeviye: B('155 (`buyuYuvasi`): geri gelen yuva harcanandan en az bir seviye düşük (1. seviye slotla hiç yok); `enCokSeviye` yine sınır.') },
    sistem: '`slot_created` olayı (Flexible Casting yolu). Eşyada 208+ yalnız harcanmış yuva (en yüksek uygun seviye; yoksa güç kullanılmaz, hak harcanmaz); alt sınıfta ve 207 ve altında harcanmış mı bakılmaz: uygun en yüksek seviye. 155+ `buyuYuvasi` tetiğinde `okul` ve `dusukSeviye` harcanan slotun büyüsüne ve seviyesine bakar.',
    ornek: { tur: 'yuvaGeriKazan', tetik: 'bonus', enCokSeviye: 2, kaynak: { id: 'kehanet', maliyet: 1 } },
  },
  meydanOkuma: {
    not: 'Hedef senden başkasına saldırırken dezavantajlı.', tetikler: ['bonus', 'eylem', 'isabet'], hedefler: ['dusman', 'vurulan'],
    alanlar: { sure: { ...SURE, varsayilan: 1 }, menzilFt: MENZIL, save: SAVE },
    sistem: 'Hedefte süren etki `tauntBy` (`divine.ts` `wardSources`).',
    ornek: { tur: 'meydanOkuma', tetik: 'isabet', hedef: 'vurulan', sure: 1, save: { yetenek: 'wis', dc: 'buyu' } },
  },
  saldirmadanSave: {
    not: 'Sana saldırmak isteyen önce kurtulma atar; başarısızsa başka hedef seçer ya da saldırı boşa gider.', tetikler: ['pasif', 'bonus', 'eylem'],
    alanlar: { save: { ...SAVE, zorunlu: true }, sure: SURE },
    sistem: 'Sanctuary yolu (süren etki `sanctuary`, olay `sanctuary_save`). Hasarsız hedefli büyü de sorulur (SRD Sanctuary büyüsünde 177+ yalnız hasarlı olan).',
    ornek: { tur: 'saldirmadanSave', save: { yetenek: 'wis', dc: 'buyu' } },
  },
  kaynakYenile: {
    not: 'Bir kaynaktan kullanım geri kazanılır.', tetikler: ['savasBasi', 'turBasi', 'oldurunce', 'isabet', 'bonus', /** 113 */ 'dusmanOlayi'],
    alanlar: { yenile: { tip: 'kaynakRef', zorunlu: true, not: 'Geri kazanılan kaynak `{ "id": "<kaynak>", "maliyet": <miktar> }` (maliyet = kazanılan, varsayılan 1).' },
      enCok: F('Üst sınır (yoksa savaş başındaki değer).'),
      /** BOSS-ESYA-KANCA (113): `dusmanOlayi` tetiği. */
      olaylar: { tip: 'enumListe', degerler: ['olum', 'kritikKurtulma'], varsayilan: ['olum', 'kritikKurtulma'], not: '113 dusmanOlayi: menzildeki düşman 0 cana düştü (herhangi bir nedenle) ya da kurtulmada doğal 1 attı; her olay bir kez.' },
      menzilFt: N('113 dusmanOlayi: olay olan düşmana uzaklık (ft).', { varsayilan: 30 }),
      hedefDurum: { tip: 'durum', not: '113 dusmanOlayi: düşman bu durumdaydı (komuttan önce ya da kurtulma anında).' } },
    sistem: '`feature_used` olayı (kalan artar); üst sınır savaşçıdaki `paket.kaynakBas`.',
    ornek: { tur: 'kaynakYenile', tetik: 'savasBasi', yenile: { id: 'focus', maliyet: 1 } },
  },
  // ---------------------------------------------------------------- P9: ilkel genişletme 3 (kural sürümü 38)
  tepkiHakki: {
    not: 'Ek tepki hakkı: her yaratığın turunda bir tepki (tur başına bir değil).', tetikler: ['pasif'],
    alanlar: { herTur: B('Her yaratığın turunda tepki yenilenir (Marilith Reactive yolu).', true) },
    sistem: 'Süren etki `pkReactive` (reducer `turn_ended`: `reactive` özelliğiyle aynı yenilenme). Sürüm 38+.',
    ornek: { tur: 'tepkiHakki', herTur: true },
  },
  zarYenile: {
    not: 'Başarısız d20 testini yeniden attırır (kendin ya da menzildeki dost); ikiAtSec: iki zar atılır, iyisi seçilir.', tetikler: ['pasif'],
    alanlar: { kim: { tip: 'enumListe', degerler: ['kendi', 'dost'], varsayilan: ['kendi'], not: 'Kimin testinde (dost kendini kapsamaz).' },
      testler: { tip: 'enumListe', degerler: ['saldiri', 'kurtulma', 'kontrol'], varsayilan: ['saldiri', 'kurtulma', 'kontrol'], not: 'Hangi d20 testleri.' },
      mod: E(['yenidenAt', 'ikiAtSec', /** 136 */ 'arti'], 'yenidenAt: bir zar yeniden; ikiAtSec: iki zar, yüksek olan (avantajla yeniden atış); 136 arti: başarısız zara `miktar` eklenir (tutarsa harcanır).'),
      miktar: F('136 arti: eklenen (sabit ya da zar).'),
      tepkiyle: B('Tepki harcar (verilmezse yalnız kaynak; kaynak da yoksa sınırsız: turdaBir ile sınırla).'), menzilFt: { ...MENZIL, varsayilan: 30 } },
    sistem: 'İkinci şans girişi (`effectDice.ts` `secondChances`, `ExtraDie.reroll: d20` + `rerollMode: advantage`); menzil reducer türetimi (`syncAuras` → `pkSans`, tür `yenile`). Sürüm 38+.',
    ornek: { tur: 'zarYenile', kim: ['kendi', 'dost'], testler: ['saldiri', 'kurtulma'], mod: 'ikiAtSec', kaynak: { id: 'kehanet', maliyet: 1 } },
  },
  buyuPaylas: {
    not: 'Kendine yaptığın büyünün süren etkisi menzildeki bir dosta da uygulanır (aynı süre ve konsantrasyon).', tetikler: ['pasif'],
    alanlar: { menzilFt: { ...MENZIL, varsayilan: 30 }, enCokSeviye: N('Yalnız bu seviye ve altı büyüler.', { varsayilan: 9 }) },
    sistem: 'Komut sonu: `cast_spell` ile büyücüye eklenen etki (`effect_added`, kaynak büyücü) en zayıf dosta kopyalanır (`…:pk-paylas`). Sürüm 38+.',
    ornek: { tur: 'buyuPaylas', menzilFt: 30, enCokSeviye: 3, kaynak: { id: 'cagri', maliyet: 1 } },
  },
  kontrolEt: {
    not: 'Düşmanı yönetir: kurtulmayı geçemezse süre boyunca senin tarafında savaşır.', tetikler: ['eylem', 'bonus', 'isabet', 'oldurunce'], hedefler: ['dusman', 'vurulan'],
    alanlar: { save: { ...SAVE, zorunlu: true }, sure: { ...SURE, varsayilan: 10 }, menzilFt: MENZIL, turler: { tip: 'metin', not: 'Yalnız bu yaratık türleri (virgüllü: "undead,beast").' },
      tekrarKurtulma: B('Her tur sonunda yeniden kurtulma (başarıda biter).'),
      kurtulmasiz: B('P10: hedef Incapacitated (ve onu içeren durumlar) ise kurtulma atılmaz.'),
      crAltinda: F('199: hedefin CR değeri bundan düşük olmalı (`$lvl`: sınıf seviyen).'), bossHaric: B('199: efsanevi yaratık ve boss yönetilemez.'), tek: B('199: aynı anda en çok bir yaratık (yenisi tutunca öncekini bırakır).') },
    sistem: 'Taraf değiştirme (`allegiance.ts`: süren etki `dominate`; Game Master anahtarı `allegianceSwap`). Sürüm 38+.',
    ornek: { tur: 'kontrolEt', tetik: 'eylem', hedef: 'dusman', save: { yetenek: 'wis', dc: 'buyu' }, sure: 10, turler: 'undead', kaynak: { id: 'cagri', maliyet: 1 } },
  },
  zamanDurdur: {
    not: 'Zamanı durdurur: art arda N tur oynarsın (Time Stop yolu; başkasını etkileyince biter).', tetikler: ['eylem', 'bonus'],
    alanlar: { sayi: F('Ek tur sayısı (zar olabilir: "1d4+1").', { zorunlu: true }) },
    sistem: '`time_stop` olayı (`spells69.ts` Time Stop ile aynı: art arda tur, başkasına etki edince biter). Sürüm 38+.',
    ornek: { tur: 'zamanDurdur', tetik: 'eylem', sayi: 2, kaynak: { id: 'kehanet', maliyet: 1 } },
  },
  flurryEk: {
    not: 'Flurry of Blows ek vuruş sayısı (vuruşlar farklı hedeflere dağıtılabilir; hedef her vuruşta seçilir).', tetikler: ['pasif'],
    alanlar: { ekVurus: N('Ek vuruş.', { zorunlu: true }) },
    sistem: 'Süren etki `pkFlurry` (`economy.ts` Flurry kalanı). Flurry vuruşuna bağlı etkiler `kosul: ["flurryVurusu"]` ile (ör. isabette `iyilestirme`). Sürüm 38+.',
    ornek: { tur: 'flurryEk', ekVurus: 2 },
  },
  olumZari: {
    not: 'Ölüm kurtulmasında başarı atınca can kazanırsın (ayağa kalkarsın).', tetikler: ['pasif'],
    alanlar: { iyilestir: F('Kazanılan can.', { zorunlu: true }) },
    sistem: 'Komut sonu: `death_save` (başarı) → `healed` (0 HP\'den kalkış). Sürüm 38+.',
    ornek: { tur: 'olumZari', iyilestir: '1d4+$con', kaynak: { id: 'son-nefes', maliyet: 1 } },
  },
  canArtisi: {
    not: 'Savaş başında en çok can artar (ve can).', tetikler: ['pasif'],
    alanlar: { miktar: F('Artış (formül; ör. "$lvl").', { zorunlu: true }) },
    sistem: 'Savaş kuruluşunda (`withPaket`) en çok can ve can artar (başlangıç olayı taşır; Aid yolu). Sürüm 38+.',
    ornek: { tur: 'canArtisi', miktar: '$lvl' },
  },
  yetkinlik: {
    not: 'Alt sınıfın verdiği zırh/kalkan ve silah eğitimi (oluşturucu ve savaş: AC, yetkin saldırı, eğitimsiz zırh cezası yok).', tetikler: ['pasif'],
    alanlar: { zirhlar: { tip: 'enumListe', degerler: ['hafif', 'orta', 'agir', 'kalkan'], not: 'Zırh eğitimi.' },
      silahlar: { tip: 'enumListe', degerler: ['basit', 'harp', 'cevikHarp'], not: 'Silah yetkinliği (harp: bütün harp silahları; cevikHarp, 216+: Finesse özellikli yakın dövüş harp silahları).' },
      silahKimlikleri: OBJ('ALT-SINIF-ESYA (216+ savaşta): adıyla yetkin olunan silahlar (`data/weapons.json` kimlikleri; o tabandan büyülü silahlar da): `["longsword"]`.', (v) => !Array.isArray(v) || !v.length || v.some((x) => typeof x !== 'string' || !/^[a-z][a-z-]*$/.test(x))),
      monkSilahi: B('ALT-SINIF-ESYA (216+ savaşta): `silahKimlikleri` Monk silahı da sayılır (Martial Arts: DEX ve zarı).'),
      yakinSilah: E(['cha'], 'KUCUK-MOTOR 3: yakın dövüş silahıyla (fırlatma ve yan el dahil) saldırı ve hasarda bu yetenek, yüksekse (karakter kâğıdı ve savaş).', { varsayilan: undefined }),
      kontrolEki: OBJ('KUCUK-MOTOR 2: bir yeteneğin bütün beceri kontrollerine başka bir yetenek değiştiricisi (en az 0) eklenir: `{ "yetenek": "cha", "ek": "wis" }` (karakter kâğıdı ve savaş).', kontrolEkiHata) },
    sistem: '`rules/classFeatures.ts` `packTraining` → `armorProficient` / `weaponProficient` (karakter sayfasının alt sınıf ve seviyesiyle). Oluşturucu ve savaş kuruluşu; kural sürümünden bağımsız (karakter verisi).',
    ornek: { tur: 'yetkinlik', zirhlar: ['orta', 'kalkan'], silahlar: ['harp'] },
  },
  ilham: {
    not: 'Bardic Inspiration yolunu değiştirir: başarısız kalan zar kalır ya da Bard\'a döner, kaynak bitince küçük zarla bedava ilham, ilham zarı silah hasarına ya da isabet alınca AC\'ye.', tetikler: ['pasif'],
    alanlar: {
      iade: E(['yok', 'hedefte', 'kaynaga'], 'Zar başarıyı getirmezse: yok (harcanır), hedefte (dostta kalır), kaynaga (Bard kullanımı geri gelir).'),
      kaynaksiz: B('Kullanım (ve Font of Inspiration) bitince ilham yine verilir (zar `zarBoyu`).'),
      zarBoyu: E(['d6', 'd4', 'd8', 'd10', 'd12'], 'Kaynaksız ilhamın zarı.'),
      hedefler: { tip: 'enumListe', degerler: ['hasar', 'ac'], not: 'İlhamlı dost zarı silah hasarına ekleyebilir (seçim) ya da vurulunca tepkisiyle AC\'ye (ıskaya dönebilir).' },
    },
    sistem: '`bard.ts` `ilhamOf` (ödeme ve etki alanları `inspireKeep`/`inspireRes`/`inspireUses`), `rules/attack.ts` ikinci şans `keepOnFail` → reducer iadesi (`refund`), `paket/p11hooks.ts` isabet kancası (hasar) ve dosta isabet kancası (AC). Sürüm 42+.',
    ornek: { tur: 'ilham', iade: 'kaynaga', hedefler: ['hasar', 'ac'] },
  },
  buyuSakla: {
    not: 'Büyüyü yapar ama saklarsın (slot ve eylem harcanır); sonra ateşlersin (bekleyen büyü).', tetikler: ['pasif'],
    alanlar: { ateslemeEylemi: E(['bonus', 'eylem', 'tepki', 'serbest'], 'Ateşleme maliyeti.'), enCokSeviye: N('En çok bu seviyedeki büyü.'), sure: { ...SURE, varsayilan: undefined },
      /** P12 */ dostTetikler: B('P12: saklı büyüyü bir dost da tetikleyebilir (`spell_followup` `choice: "sakli"`, `sourceId`: saklayan); dostun eylem ekonomisi harcanmaz, büyüyü saklayan yapar (menzil ve görüş saklayandan).') },
    sistem: '`cast_spell.store` → süren etki `storedSpell`; ateşleme `spell_followup` `choice: "sakli"` (`paket/p11cast.ts`; slot yeniden harcanmaz). Sürüm 42+; dost tetiği sürüm 45+.',
    ornek: { tur: 'buyuSakla', ateslemeEylemi: 'bonus', enCokSeviye: 3, kaynak: { id: 'kehanet', maliyet: 1 } },
  },
  gucDeposu: {
    not: 'Olay oldukça güç biriktirirsin; silah isabetinde biriken güç × zar ek hasar olarak boşalır.', tetikler: ['pasif'],
    alanlar: { olay: E(['buyuYuvasi', 'hasarAlinca', 'iskalandi', /** P12 */ 'karsiBuyu'], 'Sayaç ne zaman artar: slotlu büyü yaptın, hasar aldın, sana saldırı ıskaladı; P12 `karsiBuyu`: düşman büyüsünü Counterspell ile durdurdun ya da Dispel Magic ile kırdın (komut başına +1; `depo`suz sayaçta 156+).'),
      zar: F('Güç başına ek hasar (`harca: isabet`te gerekli).'), enCok: N('Sayaç üst sınırı (P12 `depo` verilirse kaynağın üst sınırı geçerli).'), hasarTuru: { tip: 'hasarTuru', not: 'Ek hasar türü (yoksa silahınki; `buyuHasari`nda varsayılan force).' },
      /** P12 */ depo: { tip: 'kaynakRef', not: 'P12: sayaç bir kaynakta (`kaynak` ilkeli, `yenilenme: "depo"`, `sayi` üst sınır ör. "$int"): savaşlar arası taşınır, dinlenmeyle döner.' },
      harca: E(['isabet', 'buyuHasari'], 'Nasıl boşalır: isabet = silah isabetinde sayaç × zar (P11); P12 buyuHasari = büyün bir yaratığa/nesneye hasar verince turda bir kez 1 güç harcayıp `harcaHasar` ek hasar (çok hedefli/çok oklu büyüde tek hedefe bir kez; seçim).'),
      harcaHasar: F('P12 buyuHasari: ek hasar (ör. "$lvlYari": seviyenin yarısı).'), buyuListesi: { tip: 'metin', not: 'P12 buyuHasari: yalnız bu sınıf listesinin büyüleri (Wiz, Sor…; `data/spells*.json` `classes`).' } },
    sistem: 'Komut sonu sayaç (`pkCharge` süren etki; P12 `depo` kaynağı), isabet kancası boşaltır (seçim; `paket/p11hooks.ts`); P12 büyü hasarı ve karşı büyü `paket/p12.ts` (komut sonu). Sürüm 42+; P12 alanları 45+.',
    ornek: { tur: 'gucDeposu', olay: 'buyuYuvasi', zar: '1d6', enCok: 4 },
  },
  zarYarisi: {
    not: 'Hedefle karşılıklı zar yarışı (d20 + beceri/yetenek); kazanırsan hedef işaretlenir (`kosul: zarYarisi`, avantajsız Sneak Attack).', tetikler: ['bonus', 'eylem'], hedefler: ['dusman'],
    alanlar: { beceri: { tip: 'metin', not: 'Senin becerin: beceri kimliği (insight, investigation, sleightOfHand…; 144+ SRD adı "Insight" da olur), yoksa `yetenek`.' }, yetenek: { tip: 'yetenek', varsayilan: 'int', not: 'Senin yeteneğin.' },
      hedefBeceri: { tip: 'metin', not: 'Hedefin becerisi (deception…).' }, hedefYetenek: { tip: 'yetenek', varsayilan: 'cha', not: 'Hedefin yeteneği.' }, menzilFt: MENZIL, sure: { ...SURE, varsayilan: 'kalici' } },
    sistem: 'Düğme (`use_feature`): iki d20 zar defterinden (elle zar dahil); kazanınca hedefte süren etki `pk-yaris:<sen>` + `sneakFor` (`features.ts` `canSneak`). Sürüm 42+.',
    ornek: { tur: 'zarYarisi', tetik: 'bonus', hedef: 'dusman', beceri: 'insight', hedefBeceri: 'deception', menzilFt: 30 },
  },
  zarHavuzu: {
    not: 'Kaynakla sayılan kendi zarların: başarısız saldırıya/kurtulmaya ekle, silah isabetinde hasara ekle ya da vurulunca tepkiyle AC\'ye.', tetikler: ['pasif'],
    alanlar: { zar: F('Havuz zarı (seviye tablosu olabilir: `{ "3": "1d8", "10": "1d10" }`).', { zorunlu: true }),
      kullanim: { tip: 'enumListe', degerler: ['saldiri', 'kurtulma', 'kontrol', 'hasar', 'ac'], varsayilan: ['saldiri', 'hasar'], not: 'Nerede kullanılır.' },
      savasBasiEnAz: F('Savaş başında havuz en az bu kadar (yenilenir).'),
      /** P12 */ patlar: B('P12: havuz zarı patlar: en yüksek yüz gelirse bir zar daha atılır ve eklenir (zincir en çok 10; her ek zar zar defterinde).'),
      havuz: F('P12: havuz büyüklüğü seviye tablosu (`{ "3": 4, "7": 5, "15": 6 }`); `kaynak` ilkelinin `sayi`sının yerine geçer.') },
    sistem: 'Ortak `kaynak` alanı havuzu sayar (`kaynak` ilkeli). İkinci şans (`effectDice.ts`, `onFail`: başarıya çevirince harcanır), isabet kancası (seçim) ve dosta isabet kancası (tepki) `paket/p11hooks.ts`. Sürüm 42+.',
    ornek: { tur: 'zarHavuzu', zar: { 3: '1d8', 10: '1d10' }, kullanim: ['saldiri', 'hasar', 'ac'], savasBasiEnAz: 1, kaynak: { id: 'kehanet', maliyet: 1 } },
  },
  vertigo: {
    not: 'P12: öfkeye girince vertigo zarı (dN) atılır; tablodaki satırın etkisi öfke sürdükçe geçerli (patlama, ışınlanma, kör edici ışık, AC). Tablo sırası zar yüzüne eşit dağılır (4 satır d8: 1–2, 3–4, 5–6, 7–8) ya da satırda `yuzler`.', tetikler: ['pasif'],
    alanlar: { zar: N('Zar yüzü (d8 → 8).', { varsayilan: 8 }), tablo: { tip: 'vertigoTablo', zorunlu: true, not: 'Satırlar (1–20): `{ "etki": "patlama" | "isinlan" | "isik" | "acBonusu", "ad"?, "yuzler"?: [1,2], "zar"?: "1d12", "hasarTuru"?, "yaricapFt"?: 10, "save"?, "durum"?: "Blinded", "sure"?: 1, "miktar"?: 1, "mesafeFt"?: 30, "tekrar"?: true, "hemen"?: true, "suzgec"?: "dusmanlar" | "hepsi" }`. patlama: alandakilere hasar (save varsa kurtulma, `yari`); isik: alandakilere kurtulma ya da `durum` (varsayılan Blinded) `sure` tur; acBonusu: öfke boyunca AC +miktar; isinlan: `mesafeFt` ışınlanma düğmesi (bonus eylem, öfke boyunca her tur; `hemen`: ilki bedava). `tekrar`: patlama/ışığı öfke boyunca bonus eylemle yinele.' } },
    sistem: 'Komut sonu (`paket/p12.ts`): öfke başlayınca zar (zar defteri), süren etki `pkVertigo` (öfke bitince biter); düğmeler `pk12:vertigo:<özellik>:isinlan|hemen|tekrar` (`use_feature`). Sürüm 45+.',
    ornek: { tur: 'vertigo', zar: 8, tablo: [{ etki: 'patlama', zar: '1d12', hasarTuru: 'force', yaricapFt: 10, save: { yetenek: 'con', dc: ['con'] } }, { etki: 'isinlan', mesafeFt: 30, hemen: true }, { etki: 'isik', yaricapFt: 10, save: { yetenek: 'con', dc: ['con'] }, sure: 1 }, { etki: 'acBonusu', miktar: 1 }] },
  },
  vertigoKontrol: {
    not: 'P12: vertigo zarını yönet (aynı alt sınıfın `vertigo` ilkeline uygulanır). hasardaYenile: öfkedeyken hasar alınca tepkiyle zar yeniden atılır (yeni satır eskisinin yerine). ikiAtSec: vertigo zarı iki kez atılır, satırı sen seçersin.', tetikler: ['pasif'],
    alanlar: { mod: E(['hasardaYenile', 'ikiAtSec'], 'Kip.', { zorunlu: true, varsayilan: undefined }), tepkiyle: B('hasardaYenile: tepki harcar.', true) },
    sistem: '`paket/p12.ts`: hasar sonrası tepki istemi (`askReaction`, tetik `damaged`), iki zar için seçim istemi (`askChoice`). Sürüm 45+.',
    ornek: { tur: 'vertigoKontrol', mod: 'hasardaYenile' },
  },
  silahFirlat: {
    not: 'Yakın dövüş silahın fırlatılabilir olur ve saldırıdan sonra eline döner (Thrown özelliği + dönüş).', tetikler: ['pasif'],
    alanlar: {
      normalFt: N('Normal menzil (ft).', { varsayilan: 20 }), uzunFt: N('Uzun menzil (ft).', { varsayilan: 60 }),
      silah: { tip: 'metin', not: 'Yalnız bu silah kimliği (yoksa eldeki bütün yakın dövüş silahları).' },
    },
    sistem: 'Savaş kuruluşunda (`withPaket`) Thrown özelliği olmayan her yakın dövüş silahına fırlatma seçeneği (`returns`; SRD Thrown: STR, tek el). Fırlatılan silah elden çıkmaz (döner). Sürüm 41+ (Kuyruk S2 el modeli).',
    ornek: { tur: 'silahFirlat', normalFt: 20, uzunFt: 60 },
  },
  silahBagi: {
    not: 'Silahla bağ: zorla elinden alınamaz (Incapacitated değilken) ve yere düşmüşse düğmeyle eline çağrılır (aynı savaş alanında, uzaklık yok).', tetikler: ['bonus', 'eylem', 'serbest', /** 218 */ 'pasif'],
    alanlar: {
      /** KATALOG-GUC (218) */ yalnizPakt: B('218: yalnız silah Pact of the Blade silahınsa bağlıdır.'), silah: { tip: 'metin', not: 'Yalnız bu silah kimliği (yoksa eldeki bütün silahlar).' } },
    sistem: 'Savaşçıda `bonded` (savaş kuruluşu); zorlamayla bırakma (`dropEvents` `forced`, ör. Command "Drop") bağlı silahı düşürmez. Düğme: yerdeki bağlı silah `item_picked` (`bond`, nesne etkileşimi harcamaz). Sürüm 41+ (Kuyruk S2 el modeli).',
    ornek: { tur: 'silahBagi', tetik: 'bonus' },
  },
  // ---------------------------------------------------------------- BOSS-ESYA-KANCA (kural sürümü 113)
  alanKurtulma: {
    not: '113: alan kurtulması (koni, çizgi, yayılım, küre): hasar bir kez atılır, her hedef ayrı kurtulur; başarısızlıkta hasar(lar), durumlar, itme/çekme, yere serme; hedef verilen durumdaysa ayrı dal (ör. uyku); alan geride kurtulma zarı cezalı zemin bırakabilir.',
    tetikler: ['eylem', 'bonus'],
    alanlar: {
      /** KATALOG-GUC (218) */ nisanaKadar: B('218 çizgi: seçilen altıgende biter (en çok `boyFt`; altıgen daha uzaktaysa olmaz).'),
      sekil: E(['koni', 'cizgi', 'yayilim', 'kure'], 'Alan: koni/çizgi senden (yön seçilen altıgen), yayılım senin çevren, küre `menzilFt` içindeki noktada.', { zorunlu: true }),
      boyFt: F('Koni/çizgi uzunluğu, yayılım/küre yarıçapı (ft); 199: seviye tablosu da (`{ "3": 20, "11": 30 }`).', { zorunlu: true }),
      elementler: { tip: 'hasarTurleri', not: '199: hasar türü bunlardan seçilir (sahibine sorulur; `elementSec` ile bu tur seçilmişse o). Seçim o turun silahsız ve Monk silahı vuruşlarına da geçer.' },
      genislikFt: N('Çizgi genişliği (ft).', { varsayilan: 5 }),
      menzilFt: N('Küre merkezinin en çok uzaklığı (ft).', { varsayilan: 60 }),
      save: { ...SAVE, zorunlu: true },
      hasarlar: OBJ('Hasarlar: `[{ "zar": "4d8", "hasarTuru": "bludgeoning" }, …]` (her biri bir kez atılır; `save.yari` başarıda yarısı).', hasarListesiHata),
      durumlar: OBJ('Başarısızlıkta durumlar: `[{ "durum": "Frightened", "sure": 10 }]` (süre tur, varsayılan 1).', durumListesiHata),
      itme: OBJ('Başarısızlıkta zorla hareket: `{ "yon": "it" | "cek", "mesafeFt": 15 }` (senden; zorla hareket girişi; 136 `merkezden: true`: küre merkezinden/merkezine).', itmeHata),
      yereSer: B('Başarısızlıkta Prone.'),
      direncYokSay: B('209: ilk hasar kendi türünün direncini yok sayar (bağışıklık kalır).'),
      durumluysa: OBJ('Komuttan önce `durum`daki hedefin dalı (`hasarlar`, `durumlar`, `uyku`: `{ "sure", "turBasiZar", "turBasiHasarTuru", "uyandiranTurler" }`; uyku: Unconscious, tur başı hasar uyandırmaz, yalnız `uyandiranTurler` hasarı ya da dost sarsması uyandırır).', durumluHata),
      zemin: OBJ('Alan `sure` tur kalır; içindekilerin `kurtulmaZari` (`{ "yetenek": "wis", "zar": "-1d4" }`) kurtarmalarına eklenir.', zeminHata),
      secilenCek: N('Seçilen (komutun hedefi) alandaki düşman kurtulmadan bağımsız sana doğru bu kadar ft çekilir.'),
      dezavantajTur: { tip: 'enumListe', degerler: ['aberration', 'beast', 'celestial', 'construct', 'dragon', 'elemental', 'fey', 'fiend', 'giant', 'humanoid', 'monstrosity', 'ooze', 'plant', 'undead'],
        not: 'KANCA-122 (122+): bu yaratık türleri kurtulmayı dezavantajlı atar (ör. `["undead", "fiend"]`).' },
      /** YAKINDA-SIFIR (136) */
      surekli: OBJ('136: başarısızlıkta süregelen hasar `{ "zar": "1d6", "hasarTuru": "slashing", "sure": 2, "iyilesinceBiter": true, "yanma": false }` (tur başında).', surekliHata),
      basarisizEtki: OBJ('136: başarısızlıkta süren etki `{ "tepkiYok": true, "konsDez": true, "acBonusu": -2, "hizFt": -10, "sure": 1 }`; Tur 5: `iyilesmeYok` (süre boyunca can kazanamaz), `konsKir` (konsantrasyonu hemen biter).', basarisizEtkiHata),
      /** Tur 5 */ herkes: B('136: alandaki bütün yaratıklar (dostlar ve sen dahil değilsen dostların da; fırlatılan bomba).'),
      iyilestirHer: F('136: hasar alan her düşman başına kendine iyileşme zarı.'),
      /** METIN-DUZELT PR H */ basariliEtki: OBJ('211: kurtulmayı geçende süren etki `{ "acBonusu": -1, "hizFt": -10, "sure": 3 }`.', basariliEtkiHata),
      yuzey: OBJ('136: alanın altıgenlerine yüzey `{ "yuzey": "fire", "sure": 2 }`.', yuzeyHata),
      /** Görev TEMIZLIK-DND D (137) */
      siperYok: B('137: yarım ve üç çeyrek siper DEX kurtulmasına eklenmez (yüksek yaylı atış).'),
      duvarAsar: B('137: duvar ve siper aşılır: alan altıgenlerindeki her hedef (görüş denetimi yok).'),
      yerde: B('137: yalnız yerdeki (uçmayan, irtifası 0) yaratıklar.'),
      yukseklikFt: N('137: alanın tepesi (ft; ışık sütunu): daha yüksekte uçan etkilenmez (yoksa her irtifa).'),
      dostGecici: F('137: alandaki dostlara (sen hariç) geçici can (bir kez atılır).'),
      dagit: { tip: 'enumListe', degerler: ['karanlik', 'gaz'], not: '137: alandaki büyülü karanlık (`karanlik`) ve sis/buhar/zehir bulutları (`gaz`) dağılır.' },
      turEk: OBJ('137: bu yaratık türüne ek `{ "tur": "construct", "hasarlar": [...], "durumlar": [...] }` (ek hasar aynı kurtulmayla, durumlar başarısızlıkta).', turEkHata),
      tekrarKurtulma: B('137: başarısızlık durumları hedefin her tur sonunda aynı kurtulmayla yenilenir (başarıda biter).'),
      tekKurtulma: B('198 (`tekrarKurtulma` ile): bütün durumlar tek kurtulmayla biter (tur sonunda tek zar; süre ilk durumunki).'),
      nesneHasari: B('137: alanda yaratık olmasa da nesneler ve duvar panelleri tam hasar alır.'),
    },
    sistem: '`rules/area.ts` alan altıgenleri (`areaAttack.ts` `pickArea`, `bestAim`), kurtulma `resolveSave` + `saveDice`, hasar `adjustDamage` + `damageEffects`, ikinci tür `map_effect`; durum süren etki `grants`; itme `motion.ts` `forcedMove`; zemin `SpellZone.p113` (komut sonu ve tur başında eşitlenir). Yorumlayıcı `src/battle/paket/p113.ts`.',
    ornek: { tur: 'alanKurtulma', tetik: 'eylem', sekil: 'yayilim', boyFt: 15, save: { yetenek: 'str', dc: 15, yari: true }, hasarlar: [{ zar: '3d8', hasarTuru: 'bludgeoning' }], itme: { yon: 'it', mesafeFt: 10 }, yereSer: true },
  },
  tasYankisi: {
    not: "113: tepkiyle hasar azaltan özelliğin (Stone's Endurance) zarına `ekZar` eklenir; azaltılan hasarın `oran` katı (aşağı) `menzilFt` içindeki saldırgana `hasarTuru` hasarı olarak döner.",
    tetikler: ['pasif'],
    alanlar: {
      ekZar: F('Azaltma zarına ek.', { zorunlu: true }),
      oran: { tip: 'sayi', varsayilan: 0.5, not: 'Azaltılan hasarın geri dönen oranı.' },
      hasarTuru: { tip: 'hasarTuru', varsayilan: 'thunder', not: 'Geri dönen hasarın türü.' },
      menzilFt: N('Saldırgana en çok uzaklık (ft).', { varsayilan: 5 }),
    },
    sistem: 'KARAR101 her hasarda tepki (`karar101.ts` `stoneEnduranceFx`, kayıt `registerDamageReduceHook`) + komut sonu (`paket/p113.ts`; geri dönen hasar `map_effect`).',
    ornek: { tur: 'tasYankisi', ekZar: '1d8', oran: 0.5, hasarTuru: 'thunder' },
  },
  iyilesmeYok: {
    not: '122: isabet edilen hedef, kullananın bir sonraki turunun sonuna kadar (ya da `sure` ile hedefin bir sonraki turunun başına / sonuna kadar) can kazanamaz.', tetikler: ['isabet'], hedefler: ['vurulan'],
    alanlar: { sure: { tip: 'sure', not: 'KANCA-122 D: "hedefTurBasi" ya da "hedefTurSonu" (yoksa kullananın bir sonraki turunun sonu).' } },
    sistem: 'Hedefte süren etki `noHeal` + `endAfterSourceTurn` (reducer `healed` olayını yok sayar; `effects.ts` kaynağın tur sonu). 121 ve altı savaşta çalışmaz.',
    ornek: { tur: 'iyilesmeYok', tetik: 'isabet', hedef: 'vurulan' },
  },
  canCal: {
    not: '122: o isabette hedefe UYGULANAN (direnç sonrası) `hasarTuru` hasarının `oran` katı (aşağı) kadar can kazanırsın. (Görevdeki `canCal: { tur, oran, turdaBir }`: `tur` ilkel adıyla çakıştığı için alan adı `hasarTuru`; turda bir ortak `turdaBir` alanı.)',
    tetikler: ['isabet'],
    alanlar: {
      hasarTuru: { tip: 'hasarTuru', zorunlu: true, not: 'Sayılan hasar türü (silahın kendi payı ve aynı türdeki ekler).' },
      oran: { tip: 'sayi', varsayilan: 0.5, not: 'Uygulanan hasarın kazanılan oranı (0–1).' },
    },
    sistem: 'İsabet kancasının `after` dökümü (`hitHooks.ts` `dealtOf`: silahın payı = uygulanan toplam − ekler; tür başına), `healed` olayı. 121 ve altı savaşta çalışmaz.',
    ornek: { tur: 'canCal', tetik: 'isabet', hasarTuru: 'necrotic', oran: 0.5, turdaBir: true },
  },
  // ---------------------------------------------------------------- YAKINDA-SIFIR (kural sürümü 136; `paket/p136.ts`)
  surekliHasar: {
    not: '136: süreli tur başı hasarı (kanama, çürük, yanma); kurtulmalıysa geçemeyene.', tetikler: ['isabet', 'eylem', 'bonus', 'oldurunce', ...OLAY_TETIKLERI],
    hedefler: ['vurulan', 'dusman', 'dusmanlar', 'bitisikDusmanlar', 'alan', 'olaydaki', 'vurulanCevresi'],
    alanlar: { zar: F('Tur başı hasarı.', { zorunlu: true }), hasarTuru: { tip: 'hasarTuru', zorunlu: true, not: 'Hasar türü.' }, sure: { ...SURE, varsayilan: 2 }, save: SAVE,
      hizCarpan: { tip: 'sayi', not: '198: hasarın patladığı turda hız çarpanı (0,5 yarı).' }, tek: B('198: bir hedefte bu özellikten tek etki; yeniden konan eskisinin yerine geçer.'),
      iyilesinceBiter: B('Hedef iyileşince biter (kanama).'), yanma: B('Yanma: eylemle Prone olup söndürülür (SRD Burning; `escape`).'), menzilFt: MENZIL, yaricapFt: YARICAP, enCok: N('En çok hedef.') },
    sistem: 'Süren etki `ongoing` (`noSave`, tur başı `effect_tick`), `endsOnHeal`, yanmada `extinguish`.',
    ornek: { tur: 'surekliHasar', tetik: 'isabet', hedef: 'vurulan', zar: '1d4', hasarTuru: 'slashing', sure: 2, save: { yetenek: 'con', dc: 15 }, iyilesinceBiter: true, turdaBir: true },
  },
  saldiriEtkisi: {
    not: '136: hedefe göre saldırı zarı kipi ya da bonusu (koşullar hedefle değerlendirilir); `yon: bana` sana yapılan saldırılara.', tetikler: ['pasif'],
    alanlar: { etki: E(['avantaj', 'dezavantaj', 'bonus', 'siperYok', 'kalkanYok', /** 209 */ 'konsDc'], '209: konsDc: bu saldırının hasarının konsantrasyon kurtarmasında DC `miktar` artar. Avantaj, dezavantaj, saldırı zarına `miktar`; siperYok: `miktar` (2 yarım, 5 üç çeyrek; varsayılan 2) siperi yok sayar; kalkanYok: hedefin kalkanı sayılmaz (+2).'), miktar: F('Bonus (etki bonus).'),
      saldiri: E(['silah', 'yakin', 'menzilli', 'hepsi'], 'Hangi saldırılar.'), firsat: B('Yalnız fırsat saldırısı.'), yon: E(['benim', 'bana'], 'Senin saldırıların ya da sana yapılanlar.'),
      /** Tur 5 */ digerSilahlar: B('136: yalnız eşyanın bağlı silahı DIŞINDAKİ silahlarla yapılan saldırılar (Berserker Axe laneti).') },
    sistem: 'Silah saldırısı kip kaynakları (`features.ts` `weaponAttackEvents`, kanca `p136hook.ts` `attackMods136`); silaha bağlı eşyada yalnız o silahla.',
    ornek: { tur: 'saldiriEtkisi', etki: 'avantaj', kosul: ['hedefKonsantrasyon'] },
  },
  buyuGucu: {
    not: '136: büyü kurtarma DC\'si ve büyü saldırısı eklentisi (koşulsuz pasif).', tetikler: ['pasif'],
    alanlar: {
      /** KATALOG-GUC (218) */ yalnizMenzilli: B('218: `saldiriBonusu` yalnız menzilli büyü saldırısına.'), dcBonusu: N('Büyü kurtarma DC\'sine.'), saldiriBonusu: N('Büyü saldırı zarına.'), alanHasar: N('209: alan büyülerinin hasarına hedef başına eklenen.'),
      durumDc: OBJ('211: hedef bu durumlardan birindeyken büyülerinin DC\'sine eklenen: `{ "durumlar": ["Frightened"], "ek": 1 }`.', durumDcHata), turDc: OBJ('211: bu türde hasar veren büyülerinin DC\'sine eklenen: `{ "tur": "cold", "ek": 1 }`.', turDcHata),
      /** Tur 4 */ yakinDezYok: B('136: yanında düşman varken menzilli büyü saldırısı dezavantajsız.') },
    sistem: 'Savaşçı kurulurken `spellSaveDc`/`spellAttack` (136+ savaş).',
    ornek: { tur: 'buyuGucu', dcBonusu: 1, saldiriBonusu: 1 },
  },
  beceriBonusu: {
    not: '136: beceri kontrollerine sabit eklenti (eksi olabilir) ya da avantaj (pasif; koşullu da).', tetikler: ['pasif'],
    alanlar: { beceriler: { tip: 'metin', not: 'Virgüllü beceri kimlikleri (stealth, perception, performance…).' }, miktar: { tip: 'sayi', not: 'Eklenti (tam sayı; eksi olabilir: eşya bedeli).' }, avantaj: B('Avantaj.') },
    sistem: 'Süren etki `skillPlus136` (`rules/skills.ts` `skillBonus`; koşullu da) ve avantaj `checkAdvSkill` (136+ savaş).',
    ornek: { tur: 'beceriBonusu', beceriler: 'stealth', miktar: 1 },
  },
  elementSec: {
    not: '199: bu tur silahsız ve Monk silahı vuruşlarının hasar türünü seçersin (eylemsiz; aynı turdaki `alanKurtulma.elementler` de onu kullanır).', tetikler: ['serbest'],
    alanlar: { elementler: { tip: 'hasarTurleri', zorunlu: true, not: 'Seçilebilen türler (ilki varsayılan).' } },
    sistem: 'Süren etki `pkElement` (tur sonunda biter; `paket/p199.ts`), silah saldırısının hasar türü `features.ts` `weaponAttackEvents`. Sürüm 199+.',
    ornek: { tur: 'elementSec', tetik: 'serbest', elementler: ['fire', 'cold'] },
  },
  silahOzelligi: {
    not: '136: eşya silahının özelliği (bağlı silah): saldırı/hasar yeteneği seçimi, hasar türü, Heavy yok, erişim; hasar zarı, ustalık, Light, Two-Handed, menzil (katalog silahının taban silahtan farkı).', tetikler: ['pasif'],
    alanlar: {
      /** KATALOG-GUC (218) */ ustalikSec: { tip: 'enumListe', degerler: ['topple', 'push'], not: '218: karakter bu silahta ustalık seçtiyse, her isabette bunlardan biri seçilir (seçim istemi).' }, yetenek: E(['strDex', 'strInt', 'buyu', 'sinif', 'str', 'dex', 'int', 'wis', 'cha'], 'Saldırı ve hasar yeteneği: strDex (Finesse gibi yüksek olanı), strInt, buyu (INT/WIS/CHA yüksek olanı), sinif (aile eşyasının kilidini açan sınıfın büyü yeteneği; yalnız eşyada) ya da sabit.'),
      hasarTuru: { tip: 'hasarTuru', not: 'Silahın hasar türü.' }, agirYok: B('Heavy özelliği yok (düşük STR/DEX dezavantajı kalkar).'), erisimFt: N('Yakın dövüş erişimi (ft).'),
      zar: OBJ('YAKINDA-SIFIR kilit turu: hasar zarı ("1d8"; değiştirici aynı kalır).', zarHata), zarIkiEl: OBJ('İki elle tutulan seçenekte hasar zarı (Versatile ya da `ikiEl`).', zarHata),
      ustalik: E(['cleave', 'graze', 'nick', 'push', 'sap', 'slow', 'topple', 'vex'], 'Silahın ustalığı (karakter bu silahta ustalık seçtiyse onun yerine).'),
      hafif: B('Light (saldırı seçeneği; yan el kuralı taban silahınki).', false, { kismi: 'Yan el (Light ek saldırısı) uygunluğu taban silahın verisinden.' }),
      ikiEl: B('Two-Handed: iki elle tutulur (Great Weapon Fighting zarı).', false, { kismi: 'Kalkan ve yan el engeli taban silahın verisinden.' }),
      menzil: OBJ('Menzilli/fırlatılan seçeneğin normal ve uzun menzili `[15, 45]` (ft).', (v) => !Array.isArray(v) || v.length !== 2 || v.some((x) => !Number.isInteger(x) || (x as number) < 5 || (x as number) > 600) || (v[0] as number) > (v[1] as number)) },
    sistem: 'Savaşçı kurulurken bağlı silahın saldırı seçenekleri (`create.ts`; 136+ savaş).',
    ornek: { tur: 'silahOzelligi', yetenek: 'strDex', agirYok: true },
  },
  bumerang: {
    not: '147 (Görev BUMERANG): bağlı silahın atış seçeneği bumerang olur: tur N atılır, N + 1 uçuşta, N + 1 + bekleme hazır (savaş turu sayacı); aynı turda ikinci atış yok, hiç yere düşmez, sahibi bayılınca elinde kalır.', tetikler: ['pasif'],
    alanlar: { bekleme: N('Uçuşta geçen tur sayısı (1: tur N atılır, N + 2 hazır).', { varsayilan: 1, dogrula: (v) => !Number.isInteger(v) || (v as number) < 1 || (v as number) > 3 }) },
    sistem: 'Savaşçı kurulurken bağlı silahın menzilli seçeneğine `bumerang` (`create.ts`); kapı `battle/bumerang.ts` `bumerangProblem`, kayıt olayı `boomerang_thrown` (147+ savaş).',
    ornek: { tur: 'bumerang', bekleme: 1 },
  },
  aniOlum: {
    not: '136 (Tur 5): anında ölüm (Nine Lives Stealer, Vorpal Sword, Talisman of Pure Good). Kurtulmalı: geçemeyen ölür (Death Ward bir kez boşa çıkarır), geçen `basariZar` hasarı alır. `kafa`: kurtulmasız kafa kesme; kesilemeyen (kesme hasarına bağışık, başsız tür: ooze, elemental, plant; Gargantuan) ya da Legendary Resistance harcayan `yerineZar` alır.',
    tetikler: ['isabet', 'eylem'], hedefler: ['vurulan', 'dusman'],
    alanlar: { save: SAVE, menzilFt: MENZIL,
      dogal20: B('Yalnız doğal 20 atılan saldırıda (kritik aralığı genişlese de).'),
      canEnCok: N('Hedefin canı bundan az olmalı (ör. 100).'),
      muafTurler: { tip: 'enumListe', degerler: ['aberration', 'beast', 'celestial', 'construct', 'dragon', 'elemental', 'fey', 'fiend', 'giant', 'humanoid', 'monstrosity', 'ooze', 'plant', 'undead'], not: 'Bu türler kurtulmayı kendiliğinden geçer.' },
      dezavantajTur: { tip: 'enumListe', degerler: ['aberration', 'beast', 'celestial', 'construct', 'dragon', 'elemental', 'fey', 'fiend', 'giant', 'humanoid', 'monstrosity', 'ooze', 'plant', 'undead'], not: 'Bu türler kurtulmayı dezavantajla atar.' },
      kafa: B('Kafa kesme (kurtulmasız).'), yerineZar: F('Kafa kesilemezse ya da Legendary Resistance harcanırsa ek hasar.'), yerineTur: { tip: 'hasarTuru', varsayilan: 'slashing', not: 'yerineZar türü.' },
      basariZar: F('Kurtulmayı geçen hedefe hasar.'), basariTur: { tip: 'hasarTuru', varsayilan: 'psychic', not: 'basariZar türü.' },
      yerde: B('Hedef yerde olmalı (uçan/havada değil).'),
      olunceHarca: B('Kaynak yalnız hedef ölürse harcanır (geçen kurtulma yük harcamaz).') },
    sistem: 'Ölüm `damageEffect` (can + azami can: `instant_death`; Power Word Kill yolu, `spells69.ts`); kurtulma `resolveSave` + `saveMode`; `paket/p136.ts` `aniOlumRun`.',
    ornek: { tur: 'aniOlum', tetik: 'isabet', hedef: 'vurulan', dogal20: true, canEnCok: 100, save: { yetenek: 'con', dc: 15 }, muafTurler: ['construct', 'undead'], olunceHarca: true },
  },
  bedel: {
    not: '136: kendine direnç dışı hasar (güç bedeli).', tetikler: ['eylem', 'bonus'],
    alanlar: { zar: F('Hasar.', { zorunlu: true }), hasarTuru: { tip: 'hasarTuru', varsayilan: 'necrotic', not: 'Tür (yalnız günlük).' } },
    sistem: '`effect_tick` (direnç uygulanmaz).',
    ornek: { tur: 'bedel', tetik: 'bonus', zar: '1d8', hasarTuru: 'necrotic' },
  },
  sonrakiIsabet: {
    not: '136: sonraki isabetli saldırına ek hasar (bir kez); istenirse o turdaki saldırılara avantaj ya da bonus.', tetikler: ['bonus', 'eylem', 'isabet', 'oldurunce', /** Tur 4 */ 'turBasi', ...OLAY_TETIKLERI],
    alanlar: {
      /** KATALOG-GUC (218) */ enCok: N('218: sabit ek hasarın üst sınırı.'), zar: F('Ek hasar.'), hasarTuru: { tip: 'hasarTuru', varsayilan: 'silah', not: 'Tür ("silah": saldırının türü).' }, olayTuru: B('Tür olaydaki hasarın türü.'),
      saldiri: E(['silah', 'yakin', 'menzilli', 'buyu', 'hepsi'], 'Hangi saldırı.'), avantaj: B('Süre boyunca saldırıların avantajlı.'), bonus: F('Süre boyunca saldırı zarına.'),
      hedefe: B('Yalnız olaydaki yaratığa.'), herkes: B('209 (`hedefe` ile): bu yaratığa yapılan ilk saldırı, kim yaparsa yapsın, avantajlı; sonra biter.'), sure: { ...SURE, varsayilan: 'hedefTurSonu' } },
    sistem: 'Sahibinde süren etki `p136Next` (isabet kancası harcar), `attackAdv`/`attackBonus136`.',
    ornek: { tur: 'sonrakiIsabet', tetik: 'hasarVerince', olayTurleri: ['fire'], zar: '1d4', olayTuru: true, turdaBir: true },
  },
  gizliKal: {
    not: '136: saldırı gizliliği (Hide) bozmaz: tetiklendiği tur (isabet/düğme) ya da pasif `iskalarsa` ile yalnız bütün saldırılar ıskalayınca.', tetikler: ['pasif', 'isabet', 'bonus'],
    alanlar: { iskalarsa: B('Pasif: komuttaki bütün saldırılar ıskaladıysa.') },
    sistem: 'Tetiklenince `trait_turn` `p136:gizliKal`; `stealth.ts` `attackRevealEvents` atlar.',
    ornek: { tur: 'gizliKal', iskalarsa: true },
  },
};
export const ILKEL_ADLARI = Object.keys(ILKELLER);

// ------------------------------------------------------------------ çağrı yaratığı

export const YARATIK_ALANLARI: Record<string, AlanSpec> = {
  id: { tip: 'kimlik', zorunlu: true, not: 'Paket içinde benzersiz kimlik (`cagir.yaratik`).' },
  ad: { tip: 'metin', zorunlu: true, not: '`{ "tr": "...", "en": "..." }`.' },
  boyut: { tip: 'enum', degerler: SIZES, varsayilan: 'M', not: 'Boyut (T, S, M, L, H, G).' },
  boyutSeviye: { tip: 'save', not: '190: sahibinin sınıf seviyesine göre asıl boyut (`{ "7": "M" }`; 189 ve altında `boyut`).' },
  tur: { tip: 'metin', varsayilan: 'beast', not: 'Yaratık türü (beast, fey, undead, construct, elemental, celestial, fiend, dragon, plant, aberration…).' },
  ac: F('Zırh sınıfı (sayı ya da formül: `"13+$pb"`).', { zorunlu: true }),
  hp: F('Can (sayı, formül `"5+$lvl2"` ya da seviye tablosu `{ "3": 20, "11": 45 }`; çarpma yok).', { zorunlu: true }),
  hiz: { tip: 'save', not: '`{ "yurume": 30, "ucma": 0, "yuzme": 0, "tirmanma": 0 }` (ft).' },
  yetenekler: { tip: 'save', zorunlu: true, not: '`{ "str": 12, "dex": 14, "con": 12, "int": 6, "wis": 12, "cha": 6 }`.' },
  saldirilar: { tip: 'save', not: 'Saldırılar (aşağıda).' },
  cokluSaldiri: N('Saldırı eylemiyle kaç saldırı (Multiattack; 1 yok).', { varsayilan: 1 }),
  direncler: { tip: 'hasarTurleri', not: 'Direnç.' }, bagisikliklar: { tip: 'hasarTurleri', not: 'Bağışıklık.' },
  durumBagisikliklari: { tip: 'durumlar', not: 'Durum bağışıklıkları.' },
  buyusuzDirencler: { tip: 'hasarTurleri', not: 'P7: büyüsüz saldırılara direnç (büyülü vuruş aşar).' },
  canavar: { tip: 'metin', not: 'P7: SRD canavar kimliği (`data/monsters.json`); verilirse stat bloğu oradan (ac/hp/yetenekler/saldırılar gerekmez).' },
  karanlikGorus: N('Karanlık görüş (ft).'),
  ozellikler: { tip: 'enumListe', degerler: ['tirmanici', 'surudeTaktik'], not: 'Motorun bildiği özellikler: tirmanici (Spider Climb), surudeTaktik (Pack Tactics).' },
  eylemler: { tip: 'enumListe', degerler: ['saldiri', 'kacin', 'yardim'], varsayilan: ['saldiri', 'kacin', 'yardim'], not: 'Eylem seçenekleri; `saldiri` yoksa saldıramaz (familiar gibi).' },
  jeton: { tip: 'save', not: 'Jeton: `{ "gorsel": "<canavar kimliği ya da arketip>", "ton": 0–359 (renk tonu kaydırma, derece), "halka": "#rrggbb" }`.' },
  binek: { tip: 'save', not: 'MB7 (kural sürümü 70+): binek olabilen çağrı yaratığı: `{ "kural": "sahip" | "dost", "enBuyukBinici": "T"–"G", "biniciSayisi": 1, "minSeviye": 1–20, "kontrol": "kontrollu" | "bagimsiz" }`. MB2 (kural sürümü 74+): `kontrol`: kontrollu = binek binicinin turunda hareket eder, kendi turu yok, eylemi yalnız Dash/Disengage/Dodge; bagimsiz (varsayılan) = kendi turunda oynar. `kural`: sahip = yalnız çağıran biner, dost = her dost (varsayılan dost). `enBuyukBinici`: binicinin en büyük boyutu (motor ayrıca bineğin binicide en az bir boy büyük olmasını ister). `biniciSayisi`: şimdilik yalnız 1. `minSeviye`: çağıranın seviyesi bu eşiğin altındaysa binilmez. Alan yoksa çağrıya binilmez (70+); binme/inme, düşme ve uçan binek kuralları çekirdek binek sisteminden (MB1/MB3).' },
};
export const SALDIRI_ALANLARI: Record<string, AlanSpec> = {
  ad: { tip: 'metin', zorunlu: true, not: 'Saldırı adı (TR).' },
  tur: E(['yakin', 'menzilli'], 'Yakın dövüş ya da menzilli.'),
  bonus: { tip: 'formul', varsayilan: 'sahip', not: 'İsabet bonusu: sayı, formül ya da "sahip" (sahibinin büyü saldırı bonusu).' },
  hasar: F('Hasar (`"1d8+$pb"`).', { zorunlu: true }),
  hasarTuru: { tip: 'hasarTuru', zorunlu: true, not: 'Hasar türü.' },
  erisimFt: N('Erişim (ft).', { varsayilan: 5 }),
  menzil: { tip: 'save', not: '`[normal, uzun]` (ft; menzilli).' },
  save: SAVE,
  ek: { tip: 'save', not: 'Saldırı eki (`data/attack-riders.json` biçimi: `prone`, `grapple`, `conditions`, `extra`…).' },
};

// ------------------------------------------------------------------ doğrulama

export interface IlkelHata { path: string; kod: 'ilkelTur' | 'ilkelAlan' | 'ilkelDeger' | 'ilkelEksik' | 'yaratikRef' | 'kaynakRef'; alan: string }
const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);

/** Formül sözdizimi: belirteçler, tek zar terimi, sabitler, + / −. Seviye tablosu nesnesi de olur. */
export function formulOk(v: unknown): boolean {
  if (typeof v === 'number') return Number.isFinite(v);
  if (isObj(v)) return Object.keys(v).length > 0 && Object.entries(v).every(([l, x]) => /^\d+$/.test(l) && Number(l) >= 1 && Number(l) <= 20 && formulOk(x));
  if (typeof v !== 'string' || v.length > 60) return false;
  let s = v.replace(/\s+/g, '');
  for (const t of FORMUL_TOKENS) s = s.split(t).join('1');
  if (/\$/.test(s)) return false;
  if (!/^[+-]?(\d+(d\d+)?)([+-]\d+(d\d+)?)*$/.test(s)) return false;
  return (s.match(/d/g) ?? []).length <= 1;
}

/** Kaynak kullanım sayısı: tamsayı, "$pb", "$str"…"$cha" ya da seviye → tamsayı tablosu. */
export function kaynakSayiOk(v: unknown): boolean {
  if (Number.isInteger(v)) return (v as number) >= 1 && (v as number) <= 50;
  if (typeof v === 'string') return v === '$pb' || ABILITY_IDS.some((a) => v === `$${a}`);
  return isObj(v) && Object.keys(v).length > 0 && Object.entries(v).every(([l, x]) => /^\d+$/.test(l) && Number(l) <= 20 && Number.isInteger(x) && (x as number) >= 0 && (x as number) <= 50);
}
/** Paket kaynağının sınıf kaynakları tablosundaki anahtarı (alt sınıf kimliğiyle; çakışmaz). */
export const paketKaynakId = (subId: string, id: string): string => `pk-${subId}-${id}`;

/** Kuyruk U1a: `ucus.kullanim` örtük kaynağı (kimlik `kullanim-<ilkel id>`, kullanım sayısı, yenilenme); yoksa null. */
export function kullanimKaynak(p: Record<string, unknown>): { id: string; sayi: unknown; yenilenme: string } | null {
  if (p.tur !== 'ucus' || !isObj(p.kullanim) || typeof p.id !== 'string') return null;
  return { id: `kullanim-${p.id}`, sayi: p.kullanim.sayi ?? 1, yenilenme: typeof p.kullanim.yenilenme === 'string' ? p.kullanim.yenilenme : 'uzun' };
}
/** İlkelin harcadığı kaynak: `kaynak` alanı, yoksa (U1a) örtük `kullanim` kaynağı (maliyet 1). */
export function kaynakRefOf(p: Record<string, unknown>): { id: string; maliyet?: number } | undefined {
  if (p.kaynak) return p.kaynak as { id: string; maliyet?: number };
  const k = kullanimKaynak(p);
  return k ? { id: k.id, maliyet: 1 } : undefined;
}
/** U1a: `esikSonrasi` nesnesinde yazılabilen uçuş parametreleri. */
export const UCUS_ESIK_ALANLARI = ['hizFt', 'hizCarpani', 'azamiIrtifaFt', 'sureDakika', 'sure', 'yeredegmez', 'zorunluInis'] as const;

interface Ctx { kaynaklar: Set<string>; sinifKaynaklari: Set<string>; yaratiklar: Set<string>; ilkelIdleri: Set<string> }

/** P12: vertigo tablo satırının alan denetimi. */
export const VERTIGO_ETKILERI = ['patlama', 'isinlan', 'isik', 'acBonusu'] as const;
const VERTIGO_ALANLARI: Record<string, AlanSpec> = {
  etki: { tip: 'enum', degerler: VERTIGO_ETKILERI, zorunlu: true, not: '' }, ad: { tip: 'metin', not: '' }, zar: { tip: 'formul', not: '' }, hasarTuru: { tip: 'hasarTuru', not: '' },
  yaricapFt: { tip: 'tamsayi', not: '' }, save: { tip: 'save', not: '' }, durum: { tip: 'durum', not: '' }, sure: { tip: 'sure', not: '' }, miktar: { tip: 'formul', not: '' },
  mesafeFt: { tip: 'tamsayi', not: '' }, tekrar: { tip: 'bool', not: '' }, hemen: { tip: 'bool', not: '' }, suzgec: { tip: 'enum', degerler: ['dusmanlar', 'hepsi'], not: '' },
};
function vertigoSatirHatasi(x: unknown, ctx: Ctx): boolean {
  if (!isObj(x) || typeof x.etki !== 'string' || !(VERTIGO_ETKILERI as readonly string[]).includes(x.etki)) return true;
  if (x.yuzler !== undefined && (!Array.isArray(x.yuzler) || x.yuzler.length === 0 || x.yuzler.some((n) => !Number.isInteger(n) || (n as number) < 1 || (n as number) > 20))) return true;
  if (x.etki === 'patlama' && (x.zar === undefined || x.hasarTuru === undefined)) return true;
  return Object.entries(x).some(([k, v]) => k !== 'yuzler' && (!VERTIGO_ALANLARI[k] || alanHatasi(VERTIGO_ALANLARI[k] as AlanSpec, v, ctx)));
}

/** U1a: uçuş parametrelerinin değer aralıkları (tip denetiminin ötesi). */
function ucusDegerHatasi(k: string, v: unknown): boolean {
  if (k === 'hizCarpani') return typeof v !== 'number' || !(v > 0 && v <= 4);
  if (k === 'sureDakika') return typeof v !== 'number' || !(v > 0 && v <= 600);
  if (k === 'azamiIrtifaFt') return !Number.isInteger(v) || (v as number) % 5 !== 0;
  if (k === 'seviyeEsigi') return !Number.isInteger(v) || (v as number) < 2 || (v as number) > 20;
  return false;
}

function alanHatasi(spec: AlanSpec, v: unknown, ctx: Ctx): boolean {
  switch (spec.tip) {
    case 'nesne': return spec.dogrula ? spec.dogrula(v) : !isObj(v);
    case 'tamsayi': return !Number.isInteger(v) || (v as number) < 0 || (v as number) > 1000;
    case 'sayi': return typeof v !== 'number' || !Number.isFinite(v);
    case 'bool': return typeof v !== 'boolean';
    case 'metin': return typeof v !== 'string' || v.length > 200;
    case 'kimlik': return typeof v !== 'string' || !/^[a-z0-9][a-z0-9-]{0,47}$/.test(v);
    case 'enum': return typeof v !== 'string' || !spec.degerler?.includes(v);
    case 'enumListe': return !Array.isArray(v) || v.length === 0 || v.some((x) => typeof x !== 'string' || !spec.degerler?.includes(x));
    case 'formul': return !(formulOk(v) || (v === 'yurume' || v === 'yari'));
    case 'hasarTuru': return typeof v !== 'string' || !(DAMAGE_TYPES as readonly string[]).includes(v) && v !== 'silah';
    case 'hasarTurleri': return !Array.isArray(v) || v.length === 0 || v.some((x) => !(DAMAGE_TYPES as readonly string[]).includes(x as string));
    case 'durum': return typeof v !== 'string' || !(CONDITIONS as readonly string[]).includes(v);
    case 'durumlar': return !Array.isArray(v) || v.length === 0 || v.some((x) => !(CONDITIONS as readonly string[]).includes(x as string));
    case 'yetenek': return typeof v !== 'string' || !(ABILITY_IDS as readonly string[]).includes(v);
    case 'yetenekler': return !Array.isArray(v) || v.length === 0 || v.some((x) => !(ABILITY_IDS as readonly string[]).includes(x as string));
    case 'sure': return !(v === 'kalici' || v === 'tur' || v === 'hedefTurBasi' || v === 'hedefTurSonu' || v === 'hedefSonrakiTurSonu' || (Number.isInteger(v) && (v as number) >= 1 && (v as number) <= 100));
    case 'yaratikRef': return typeof v !== 'string' || !ctx.yaratiklar.has(v);
    case 'yaratikRefler': return !Array.isArray(v) || v.length === 0 || v.length > 12 || v.some((x) => typeof x !== 'string' || !ctx.yaratiklar.has(x));
    case 'buyular': return !Array.isArray(v) || v.length === 0 || v.some((n) => typeof n !== 'string' || !spells.some((s) => s.name === n));
    case 'kosullar': return !Array.isArray(v) || v.some((x) => typeof x !== 'string' || !((KOSULLAR as readonly string[]).includes(x)
      || (/^bicim:[a-z0-9-]+$/.test(x) && ctx.ilkelIdleri.has(x.slice(6))) || /^isaretli:[a-z0-9-]+$/.test(x) || (x.startsWith('harita:') && HARITA_TEMALARI.includes(x.slice(7))) || KOSUL_ONEKLERI.test(x)));
    case 'kaynakRef': return !isObj(v) || typeof v.id !== 'string' || !(ctx.kaynaklar.has(v.id) || ctx.sinifKaynaklari.has(v.id))
      || (v.maliyet !== undefined && (!Number.isInteger(v.maliyet) || (v.maliyet as number) < 0)) || Object.keys(v).some((k) => k !== 'id' && k !== 'maliyet');
    case 'rastgeleListe': return !isObj(v) || !Number.isInteger(v.sayi) || (v.sayi as number) < 2 || (v.sayi as number) > 20 || Object.keys(v).some((k) => k !== 'sayi');
    case 'vertigoTablo': return !Array.isArray(v) || v.length === 0 || v.length > 20 || v.some((x) => vertigoSatirHatasi(x, ctx));
    case 'kullanim': return !isObj(v) || Object.keys(v).some((k) => k !== 'sayi' && k !== 'yenilenme')
      || (v.sayi !== undefined && !kaynakSayiOk(v.sayi)) || (v.yenilenme !== undefined && v.yenilenme !== 'uzun' && v.yenilenme !== 'kisa');
    case 'ucusEsik': return !isObj(v) || Object.keys(v).length === 0 || Object.entries(v).some(([k, x]) => !(UCUS_ESIK_ALANLARI as readonly string[]).includes(k)
      || alanHatasi((ILKELLER.ucus as IlkelSpec).alanlar[k] as AlanSpec, x, ctx) || ucusDegerHatasi(k, x));
    case 'save': return !isObj(v) || !(ABILITY_IDS as readonly string[]).includes(v.yetenek as string)
      || !(v.dc === undefined || v.dc === 'buyu' || (Number.isInteger(v.dc) && (v.dc as number) >= 1 && (v.dc as number) <= 30)
        || (Array.isArray(v.dc) && v.dc.length > 0 && v.dc.every((a) => (ABILITY_IDS as readonly string[]).includes(a as string))))
      || (v.yari !== undefined && typeof v.yari !== 'boolean') || Object.keys(v).some((k) => !['yetenek', 'dc', 'yari'].includes(k));
  }
}

/**
 * Bir özelliğin ilkel listesinin hataları (yalnız kimlik ve alan adı; metin yok). `kaynaklar`: alt sınıfın `kaynak`
 * ilkel kimlikleri; `yaratiklar`: paketin yaratık kimlikleri; sınıf kaynakları `sinifKaynaklari`.
 */
export function ilkelErrors(list: unknown, path: string, ctx: { kaynaklar: Set<string>; sinifKaynaklari: Set<string>; yaratiklar: Set<string> }): IlkelHata[] {
  const out: IlkelHata[] = [];
  if (!Array.isArray(list) || list.length === 0 || list.length > 12) return [{ path, kod: 'ilkelDeger', alan: 'ilkeller' }];
  const ilkelIdleri = new Set(list.filter(isObj).map((x) => x.id).filter((x): x is string => typeof x === 'string'));
  const c: Ctx = { ...ctx, ilkelIdleri };
  list.forEach((raw, i) => {
    const p = `${path}[${i}]`;
    if (!isObj(raw)) { out.push({ path: p, kod: 'ilkelDeger', alan: 'ilkel' }); return; }
    const spec = typeof raw.tur === 'string' ? ILKELLER[raw.tur] : undefined;
    if (!spec) { out.push({ path: `${p}.tur`, kod: 'ilkelTur', alan: String(raw.tur) }); return; }
    const alanlar = (obj: Record<string, unknown>, at: string, katman: boolean) => { for (const [k, v] of Object.entries(obj)) {
      if (k === 'tur' && !katman) continue;
      // PAKET-DUZELT-155: sürüm katmanı aynı ilkelin alanlarıyla doğrulanır (iç içe katman ve `tur` yok).
      if (k === 's155' && !katman) { if (isObj(v)) alanlar(v, `${at}.s155`, true); else out.push({ path: `${at}.${k}`, kod: 'ilkelDeger', alan: k }); continue; }
      // PAKET-DUZELT-156 (`s156`) ve sonrasının katmanları: aynı biçimde; katmanda yalnız `kapali: true` ek alanı.
      if (KATMAN_ADLARI.has(k) && !katman) {
        if (!isObj(v) || (v.kapali !== undefined && v.kapali !== true)) { out.push({ path: `${at}.${k}`, kod: 'ilkelDeger', alan: k }); continue; }
        const { kapali: _k, ...rest } = v;
        alanlar(rest, `${at}.${k}`, true);
        continue;
      }
      if (katman && (KATMAN_ADLARI.has(k) || k === 'surumMin' || k === 'surumMax')) { out.push({ path: `${at}.${k}`, kod: 'ilkelAlan', alan: k }); continue; }
      const a = k === 'tur' || k === 's155' ? undefined : spec.alanlar[k] ?? ORTAK_ALANLAR[k];
      if (!a || (k === 'hedef' && !spec.hedefler)) { out.push({ path: `${at}.${k}`, kod: 'ilkelAlan', alan: k }); continue; }
      if (k === 'tetik') { if (!spec.tetikler.includes(v as Tetik)) out.push({ path: `${at}.${k}`, kod: 'ilkelDeger', alan: k }); continue; }
      if (k === 'hedef') { if (!spec.hedefler?.includes(v as Hedef)) out.push({ path: `${at}.${k}`, kod: 'ilkelDeger', alan: k }); continue; }
      if (alanHatasi(a, v, c)) out.push({ path: `${at}.${k}`, kod: a.tip === 'yaratikRef' ? 'yaratikRef' : a.tip === 'kaynakRef' ? 'kaynakRef' : 'ilkelDeger', alan: k });
    } };
    alanlar(raw, p, false);
    for (const [k, a] of Object.entries(spec.alanlar)) if (a.zorunlu && raw[k] === undefined) out.push({ path: `${p}.${k}`, kod: 'ilkelEksik', alan: k });
    // Etkiye göre gerekenler.
    if (raw.tur === 'aura') {
      const need: Record<string, string> = { kurtulmaBonusu: 'miktar', gecicCan: 'miktar', moral: 'miktar', hasar: 'zar', durum: 'durum', durumBagisikligi: 'durumlar', direnc: 'turler' };
      const f = need[raw.etki as string];
      if (f && raw[f] === undefined && !(f === 'turler' && raw.hasarKaynagi === 'buyu')) out.push({ path: `${p}.${f}`, kod: 'ilkelEksik', alan: f });
      if (raw.etki === 'hasar' && raw.hasarTuru === undefined) out.push({ path: `${p}.hasarTuru`, kod: 'ilkelEksik', alan: 'hasarTuru' });
    }
    // P11: direnc türsüz yalnız büyü kaynaklıysa; buyuVer büyüsüz yalnız kopyaysa.
    if (raw.tur === 'direnc' && raw.turler === undefined && raw.hasarKaynagi !== 'buyu') out.push({ path: `${p}.turler`, kod: 'ilkelEksik', alan: 'turler' });
    if (raw.tur === 'buyuVer' && raw.buyular === undefined && raw.kopyaEnCokSeviye === undefined && raw.rastgeleListe === undefined) out.push({ path: `${p}.buyular`, kod: 'ilkelEksik', alan: 'buyular' });
    // P12: güç deposu: isabette boşalan zar ister, büyü hasarında harcaHasar.
    if (raw.tur === 'gucDeposu' && raw.harca !== 'buyuHasari' && raw.zar === undefined) out.push({ path: `${p}.zar`, kod: 'ilkelEksik', alan: 'zar' });
    if (raw.tur === 'gucDeposu' && raw.harca === 'buyuHasari' && raw.harcaHasar === undefined) out.push({ path: `${p}.harcaHasar`, kod: 'ilkelEksik', alan: 'harcaHasar' });
    // P12: vertigo tablosunun yüzleri zarı aşmaz.
    if (raw.tur === 'vertigo' && Array.isArray(raw.tablo) && raw.tablo.some((x) => isObj(x) && Array.isArray(x.yuzler) && x.yuzler.some((n) => (n as number) > (Number.isInteger(raw.zar) ? raw.zar as number : 8)))) out.push({ path: `${p}.tablo`, kod: 'ilkelDeger', alan: 'tablo' });
    if (raw.tur === 'tepki' && (raw.etki === 'acBonusu' || raw.etki === 'hasarAzalt') && raw.miktar === undefined) out.push({ path: `${p}.miktar`, kod: 'ilkelEksik', alan: 'miktar' });
    if (raw.tur === 'kaynak' && raw.sayi !== undefined && !kaynakSayiOk(raw.sayi)) out.push({ path: `${p}.sayi`, kod: 'ilkelDeger', alan: 'sayi' });
    // P6: etki/tetik birlikteliği.
    const bad = (alan: string) => out.push({ path: `${p}.${alan}`, kod: 'ilkelDeger', alan });
    if (raw.tur === 'tepki' && (raw.olay === 'zarTesti') !== (raw.etki === 'zorlaSonuc')) bad(raw.olay === 'zarTesti' ? 'etki' : 'olay');
    // P7: dostaVuruldu yalnız saldiriYap/yansit; yansit dostaVuruldu/banaIsabet/hasarAldim; saldiriYap dostaVuruldu/banaIsabet.
    if (raw.tur === 'tepki' && raw.olay === 'dostaVuruldu' && raw.etki !== 'saldiriYap' && raw.etki !== 'yansit') bad('etki');
    if (raw.tur === 'tepki' && raw.etki === 'yansit' && !['dostaVuruldu', 'banaIsabet', 'hasarAldim'].includes(raw.olay as string)) bad('olay');
    if (raw.tur === 'tepki' && raw.etki === 'saldiriYap' && !['dostaVuruldu', 'banaIsabet', 'isaretliVurdu', 'komsuHedefVuruldu', 'dusmanBuyuAtiyor', 'kurtulmaAttirildi'].includes(raw.olay as string)) bad('olay');
    // P9: yeni olay/etki birliktelikleri.
    if (raw.tur === 'tepki') {
      const P9: Record<string, string[]> = { firsatSaldirisi: ['hizSifir', 'hasarEkle', 'hareketEt'], isaretliVurdu: ['saldiriYap', 'hasarEkle', 'hizSifir'],
        komsuHedefVuruldu: ['saldiriYap', 'hasarEkle'], dusmanBuyuAtiyor: ['buyuIptal', 'saldiriYap'], kurtulmaAttirildi: ['hasarEkle', 'hizSifir', 'saldiriYap'],
        /** P10 */ hedefAlindi: ['avantajSifirla', 'dezavantaj'], dusmanYaklasti: ['hareketEt', 'hizSifir'], buyuBasardi: ['hasarEkle'], /** 113 */ hasarAlinca: ['yariya', /** 199 */ 'yuvaKalkani'] };
      const allowed = P9[raw.olay as string];
      const newEtki = ['hizSifir', 'buyuIptal', 'hasarEkle', 'avantajSifirla', 'dezavantaj', 'yuvaKalkani'].includes(raw.etki as string);
      if (allowed && !allowed.includes(raw.etki as string)) bad('etki');
      else if (!allowed && newEtki) bad('olay');
      if (raw.etki === 'hareketEt' && !['banaIsabet', 'dusmanYaklasti', 'firsatSaldirisi'].includes(raw.olay as string)) bad('olay');
      // KUCUK-MOTOR 2 (199).
      // KUCUK-MOTOR 3 (202).
      if (raw.etki === 'ertele' && raw.olay !== 'banaIsabet') bad('olay');
      if (raw.etki === 'yenidenAttir' && raw.olay !== 'dostaIsabet') bad('olay');
      if (raw.tepkisiz !== undefined && raw.etki !== 'yansit') bad('tepkisiz');
      if (raw.zarEsik !== undefined && raw.etki !== 'iskalat') bad('zarEsik');
      if (raw.geriTepme !== undefined && raw.etki !== 'buyuIptal') bad('geriTepme');
      if (raw.yon !== undefined && raw.etki !== 'hareketEt') bad('yon');
      if (raw.etki === 'hasarEkle' && raw.miktar === undefined) out.push({ path: `${p}.miktar`, kod: 'ilkelEksik', alan: 'miktar' });
      if (raw.iptal !== undefined && raw.olay !== 'dusmanBuyuAtiyor') bad('iptal');
    }
    // P10: hız başkasına yalnız düğme/otomatik tetikle (pasif kendine).
    if (raw.tur === 'hiz' && raw.hedef !== undefined && raw.hedef !== 'kendi' && (raw.tetik === undefined || raw.tetik === 'pasif')) bad('tetik');
    if (raw.tur === 'koruma' && !raw.kritikBagisikligi && !raw.konsantrasyonAvantaji && !raw.durumAvantaji && !raw.buyulereAvantaj && !raw.itmeDirenci && raw.konsantrasyonBonusu === undefined && !raw.agYurur && !raw.bitkiYurur
      && !raw.durumBagisikligi && !raw.itmeBagisikligi && raw.itmeAzaltFt === undefined && !raw.kolayZemin && !raw.suUstu && raw.carpmaEk === undefined
      && !raw.zeminYok && !raw.yanmaz && !raw.canTavani && !raw.acInmez && !raw.sesItmez && !raw.isinlanmaz && !raw.uzunAtlamaz) out.push({ path: `${p}.kritikBagisikligi`, kod: 'ilkelEksik', alan: 'kritikBagisikligi' });
    if (raw.tur === 'algi' && raw.karanlikGorusFt === undefined && raw.karanlikEkFt === undefined && raw.gercekGorusFt === undefined && !raw.gorunmezGor && raw.isikFt === undefined && raw.losFt === undefined && raw.titresimFt === undefined && raw.buharGozuFt === undefined) out.push({ path: `${p}.karanlikGorusFt`, kod: 'ilkelEksik', alan: 'karanlikGorusFt' });
    // 136: düğmeli ekSaldiri kendi saldırı seçeneğiyle (`silah`) aynı hedefe `saldiriSayisi` kez saldırabilir.
    if (raw.tur === 'ekSaldiri' && (raw.tetik === 'pasif') !== (raw.saldiriSayisi !== undefined || raw.avantajTakasi === true)
      && !(raw.tetik !== 'pasif' && raw.silah !== undefined && raw.avantajTakasi !== true)) bad(raw.tetik === 'pasif' ? 'saldiriSayisi' : 'tetik');
    if (raw.tur === 'yuzeyOlustur' && raw.yuzey === 'alan' && raw.hasar === undefined && !raw.zorluArazi && raw.durum === undefined && raw.iyilestir === undefined && !raw.karanlik) out.push({ path: `${p}.hasar`, kod: 'ilkelEksik', alan: 'hasar' });
    if (raw.tur === 'yuzeyOlustur' && raw.hasar !== undefined && raw.hasarTuru === undefined) out.push({ path: `${p}.hasarTuru`, kod: 'ilkelEksik', alan: 'hasarTuru' });
    if (raw.tur === 'durumUygula' && raw.durum === 'Invisible') out.push({ path: `${p}.durum`, kod: 'ilkelDeger', alan: 'durum' });
    // U1a: uçuş kademeleri.
    if (raw.tur === 'ucus') {
      for (const k of ['hizCarpani', 'sureDakika', 'azamiIrtifaFt', 'seviyeEsigi']) if (raw[k] !== undefined && ucusDegerHatasi(k, raw[k])) bad(k);
      if (raw.hizFt !== undefined && raw.hizCarpani !== undefined) bad('hizCarpani');
      if (raw.sure !== undefined && raw.sureDakika !== undefined) bad('sureDakika');
      if ((raw.seviyeEsigi === undefined) !== (raw.esikSonrasi === undefined)) out.push({ path: `${p}.${raw.seviyeEsigi === undefined ? 'seviyeEsigi' : 'esikSonrasi'}`, kod: 'ilkelEksik', alan: raw.seviyeEsigi === undefined ? 'seviyeEsigi' : 'esikSonrasi' });
      if (isObj(raw.esikSonrasi) && ((raw.esikSonrasi.hizFt !== undefined && (raw.hizCarpani !== undefined || raw.esikSonrasi.hizCarpani !== undefined))
        || (raw.esikSonrasi.sure !== undefined && (raw.sureDakika !== undefined || raw.esikSonrasi.sureDakika !== undefined)))) bad('esikSonrasi');
      if (raw.kullanim !== undefined) {
        if (typeof raw.id !== 'string') out.push({ path: `${p}.id`, kod: 'ilkelEksik', alan: 'id' });
        else if (c.kaynaklar.has(`kullanim-${raw.id}`)) bad('id');
        if (raw.kaynak !== undefined) bad('kullanim');
        if (raw.tetik !== 'bonus' && raw.tetik !== 'eylem') bad('kullanim');
      }
    }
  });
  return out;
}

/** İlkelin yorumlayıcıda kısmi kalan alanları (check:icerik uyarısı; boşsa tam). */
export function ilkelKismi(raw: Record<string, unknown>): string[] {
  const spec = ILKELLER[raw.tur as string];
  if (!spec) return ['tur'];
  const out = Object.keys(raw).filter((k) => spec.alanlar[k]?.kismi);
  if (raw.tur === 'tepki' && raw.olay === 'hasarAldim' && raw.etki !== 'karsiVurus') out.push('etki');
  if (raw.tur === 'tepki' && raw.olay !== 'hasarAldim' && raw.etki === 'karsiVurus') out.push('olay');
  // P9: hareketEt yol bulmaz (ışınlanma girişiyle yarı hız; arada engel/zemin tetikleri yok).
  if (raw.tur === 'tepki' && raw.etki === 'hareketEt') out.push('etki');
  return out;
}

/** Yaratık tanımının hataları; `uyarilar`: eksik jeton (yedek arketiple dolar). */
export function yaratikErrors(raw: unknown, path: string, monsterIds?: Set<string>): { hatalar: IlkelHata[]; uyarilar: IlkelHata[] } {
  const hatalar: IlkelHata[] = [];
  const uyarilar: IlkelHata[] = [];
  const bad = (alan: string, kod: IlkelHata['kod'] = 'ilkelDeger') => hatalar.push({ path: `${path}.${alan}`, kod, alan });
  if (!isObj(raw)) return { hatalar: [{ path, kod: 'ilkelDeger', alan: 'yaratik' }], uyarilar };
  const c: Ctx = { kaynaklar: new Set(), sinifKaynaklari: new Set(), yaratiklar: new Set(), ilkelIdleri: new Set() };
  for (const [k, v] of Object.entries(raw)) {
    const a = YARATIK_ALANLARI[k];
    if (!a) { bad(k, 'ilkelAlan'); continue; }
    if (k === 'ad') { if (!isObj(v) || typeof v.tr !== 'string' || typeof v.en !== 'string' || !v.tr.trim() || v.tr.length > 60 || v.en.length > 60) bad(k); continue; }
    if (k === 'hiz') { if (!isObj(v) || Object.entries(v).some(([h, x]) => !['yurume', 'ucma', 'yuzme', 'tirmanma'].includes(h) || !Number.isInteger(x) || (x as number) < 0 || (x as number) > 200)) bad(k); continue; }
    if (k === 'binek') {
      if (!isObj(v) || Object.keys(v).some((x) => !['kural', 'enBuyukBinici', 'biniciSayisi', 'minSeviye', 'kontrol'].includes(x))
        || (v.kural !== undefined && v.kural !== 'sahip' && v.kural !== 'dost')
        || (v.enBuyukBinici !== undefined && !(SIZES as readonly unknown[]).includes(v.enBuyukBinici))
        || (v.biniciSayisi !== undefined && v.biniciSayisi !== 1)
        || (v.kontrol !== undefined && v.kontrol !== 'kontrollu' && v.kontrol !== 'bagimsiz')
        || (v.minSeviye !== undefined && (!Number.isInteger(v.minSeviye) || (v.minSeviye as number) < 1 || (v.minSeviye as number) > 20))) bad(k);
      continue;
    }
    if (k === 'yetenekler') { if (!isObj(v) || ABILITY_IDS.some((ab) => !Number.isInteger(v[ab]) || (v[ab] as number) < 1 || (v[ab] as number) > 30) || Object.keys(v).length !== 6) bad(k); continue; }
    if (k === 'boyutSeviye') { if (!isObj(v) || !Object.keys(v).length || Object.entries(v).some(([l, b]) => !/^\d+$/.test(l) || Number(l) < 1 || Number(l) > 20 || !(SIZES as readonly unknown[]).includes(b))) bad(k); continue; }
    if (k === 'jeton') {
      if (!isObj(v) || Object.keys(v).some((x) => !['gorsel', 'ton', 'halka'].includes(x))
        || (v.ton !== undefined && (!Number.isInteger(v.ton) || (v.ton as number) < 0 || (v.ton as number) > 359))
        || (v.halka !== undefined && (typeof v.halka !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(v.halka)))
        || (v.gorsel !== undefined && (typeof v.gorsel !== 'string' || !/^[a-z0-9-]{1,48}$/.test(v.gorsel)))) { bad(k); continue; }
      const g = v.gorsel as string | undefined;
      if (!g || (!JETON_ARKETIP[g] && monsterIds && !monsterIds.has(g))) uyarilar.push({ path: `${path}.jeton.gorsel`, kod: 'ilkelDeger', alan: 'jeton.gorsel' });
      continue;
    }
    if (k === 'saldirilar') {
      if (!Array.isArray(v) || v.length > 6) { bad(k); continue; }
      v.forEach((s, i) => {
        const sp = `${path}.saldirilar[${i}]`;
        if (!isObj(s)) { hatalar.push({ path: sp, kod: 'ilkelDeger', alan: 'saldiri' }); return; }
        for (const [sk, sv] of Object.entries(s)) {
          const sa = SALDIRI_ALANLARI[sk];
          if (!sa) { hatalar.push({ path: `${sp}.${sk}`, kod: 'ilkelAlan', alan: sk }); continue; }
          if (sk === 'menzil') { if (!Array.isArray(sv) || sv.length !== 2 || sv.some((x) => !Number.isInteger(x) || x < 5)) hatalar.push({ path: `${sp}.${sk}`, kod: 'ilkelDeger', alan: sk }); continue; }
          if (sk === 'ek') { if (!isObj(sv)) hatalar.push({ path: `${sp}.${sk}`, kod: 'ilkelDeger', alan: sk }); continue; }
          if (sk === 'bonus' && sv === 'sahip') continue;
          if (alanHatasi(sa, sv, c)) hatalar.push({ path: `${sp}.${sk}`, kod: 'ilkelDeger', alan: sk });
        }
        for (const [sk, sa] of Object.entries(SALDIRI_ALANLARI)) if (sa.zorunlu && s[sk] === undefined) hatalar.push({ path: `${sp}.${sk}`, kod: 'ilkelEksik', alan: sk });
      });
      continue;
    }
    if (alanHatasi(a, v, c)) bad(k);
  }
  // P7: `canavar` verilirse stat bloğu SRD canavarından (ac/hp/yetenekler gerekmez); kimlik bilinmeli.
  const ref = typeof raw.canavar === 'string';
  if (ref && monsterIds && !monsterIds.has(raw.canavar as string)) bad('canavar');
  for (const [k, a] of Object.entries(YARATIK_ALANLARI)) if (a.zorunlu && raw[k] === undefined && !(ref && ['ac', 'hp', 'yetenekler'].includes(k))) hatalar.push({ path: `${path}.${k}`, kod: 'ilkelEksik', alan: k });
  if (raw.jeton === undefined) uyarilar.push({ path: `${path}.jeton.gorsel`, kod: 'ilkelDeger', alan: 'jeton.gorsel' });
  return { hatalar, uyarilar };
}
