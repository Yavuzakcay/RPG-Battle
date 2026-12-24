/**
 * Görev ODA-1 (O1): oda mesaj protokolü (harita/belgeler/ODA-TASARIM.md §3). Saf: düz JSON mesaj tipleri, doğrulayıcı
 * (`mesajMi`), boyut sınırı ve parçalama. Bütün mesajlar `{ t: <tür>, ... }`. Bozuk ya da bilinmeyen mesaj sessizce
 * atılır (çağıran sayar). O1'de host salt izleme yayını yapar: `komut`/`zar_*`/`tepki_*` tipleri O2 için tanımlı,
 * host O1'de `komut`'u `komut_red` ile geri çevirir.
 */
import type { BattleEvent, BattleState, Command } from '../battle/types';
import type { SavedCharacter } from '../rules/builder';
import { yamaGecerli, type Yama } from './karakter';
import { ZAR_ETIKET_AZAMI, ZAR_GORUNURLUKLER, ZAR_GUNLUK_AZAMI, ZAR_IFADE_AZAMI, ZAR_REDLER, zarKaydiMi, type ZarGorunurluk, type ZarKaydi, type ZarRedNedeni } from './masa/zar';
import { SIS_ANAHTAR_AZAMI, dizinListesiMi, sisGorunumuMu, type SisGorunumu } from './masa/sis';
import { CIZGI_HOST_AZAMI, CIZIM_KOORD_AZAMI, CIZIM_RENK_SAYISI, cizgiGirdisiMi, cizgiMi, isaretMi, silHedefiMi, type Cizgi, type CizgiGirdisi, type CizimSilHedefi, type Isaret } from './masa/cizim';
import { sirMi } from './masa/cihaz';
import { kampanyaIdMi } from './masa/kampanya';
import { UYELIK_KANIT_AZAMI, uyelikNoMu } from './masa/uyelik';
import { NOT_AZAMI, NOT_REDLER, notGirdisiMi, notIdMi, notMu, type Not, type NotGirdisi, type NotRedNedeni } from './masa/notlar';
import type { Rol } from './transport';

/**
 * Protokol sürümü: mesaj biçimi değişince artar (katılımda eşit olmalı). 2: Görev ODA-6 (canlı karakter kâğıdı
 * `karakter_degistir`/`karakter_degisti`, özel mesaj `ozel_mesaj`/`ozel_yanit`/`ozel_alindi`). 3: Görev ODA-8c (ortak zar
 * günlüğü `zar_at`/`zar_kaydi`/`zar_gecmisi`/`zar_red`). 4: Görev ODA-8d (savaş sisi `sis_durum`/`sis_fark`; yalnız host →
 * oyuncu, yalnız açık altıgenler). 5: Görev ODA-8e (işaret `isaret`/`isaret_goster`, çizim `cizim_ekle`/`cizim_sil`/
 * `cizim_durum`/`cizim_eklendi`/`cizim_silindi`). 6: Görev ODA-8f (kampanya kimliği: host → oyuncu `kampanya_sor`, oyuncu
 * `katil`'i `kampanyaId` + `kampanyaSir` ile yeniden yollar; aktarıcı adaydan yalnız `katil` geçirir). 7: Görev ODA-8f-2
 * (kampanya notları `not_yaz`/`not_sil` → `notlar`/`not_degisti`/`not_silindi`/`not_red`; oyuncuya yalnız `herkes` notu). 8: HIZALANMA-DUZENLE
 * (oda üyeliği: `katil.uyelikler`, `red{atildi, bitenler}`, odadaki kopyada `uyelikler`: yalnız o odanınki).
 */
export const ODA_PROTOKOL = 8;
/** Görev ODA-6b: özel mesajın azami uzunluğu (karakter). */
export const OZEL_MESAJ_AZAMI = 500;
/** Tek mesajın azami boyutu (JSON karakter sayısı); büyük `anlik` parçalanır. */
export const MESAJ_AZAMI = 4_000_000;

/**
 * Katılımda karşılaştırılan sürüm bilgisi (Karar 3; Görev SAGLAMLIK: motor özeti + kural sürümü eşit olmalı, `surum.ts`). Görev ODA-3 (madde 4, kullanıcı
 * kararı 2026-11-28): dış içerik özeti kalktı; 108 paket oyuna gömülü, aynı build aynı içeriği taşır.
 */
export interface SurumBilgisi {
  protokol: number;
  /** Build kimliği (Vite `define` `__APP_BUILD__`). */
  uygulama: string;
  /** `defaultRuleVersion()`: yeni savaşın kural sürümü. */
  kuralSurumu: number;
  /** Görev SAGLAMLIK: savaş motorunun ve kural verisinin özeti (eski sayfada yok: isteğe bağlı, protokol sürümü aynı). */
  motor?: string;
  /** Derlenen commit'in zamanı (epoch saniye): hangi sayfa eski. */
  zaman?: number;
}

export type KarakterRedNedeni = 'gecersiz' | 'dolu' | 'kilitli' | 'eski' | 'yetki';

/** Görev ODA-5: `onay` = Game Master katılımı reddetti (katılım onayı açıkken). */
export type RedNedeni = 'surum' | 'anahtar' | 'dolu' | 'kilitli' | 'kapali' | 'onay' | 'atildi';
export type Asama = 'lobi' | 'kurulum' | 'savas' | 'bitti';

/** Görev ODA-4: kopan üye için Game Master kararı (bekle / yapay zekâ oynasın / GM oynasın). */
export type UyeKarari = 'bekle' | 'yz' | 'gm';
/** Görev ODA-6a: oyuncuların gördüğü kopya özeti (kâğıdın kendisi yalnız sahibine ve GM'e). */
export interface KartOzeti { id: string; ad: string; classId: string; level: number; classes?: Array<{ classId: string; level: number }> }
export interface UyeOzeti { istemciId: string; ad: string; rol: Rol; bagli: boolean; karakterler: string[]; karar?: UyeKarari; kartlar?: KartOzeti[] }

/** Oda ayarlarının istemciye giden özeti (`src/oda/model.ts`'ten türetilir). */
export interface OdaOzeti {
  ad: string;
  gmAdi: string;
  asama: Asama;
  uyeler: UyeOzeti[];
  /** `rulesSummary` satırları: [kimlik, değer]. */
  kurallarOzeti: Array<{ id: string; value: boolean | string }>;
  hpGorunurluk: string;
  zarModu: string;
  yzKarakterler: string[];
}

/** İstemci → host. */
export type IstemciMesaji =
  /** Görev ODA-4: yeniden girişte `sonSeq` + `donem`: host aynı dönemdeyse yalnız eksik olayları yollar. */
  /**
   * Görev ODA-8f: kampanyalı odada `kampanya_sor`'a yanıt olarak aynı `katil` kanıtla yeniden gelir: `kampanyaSir` bu
   * cihazın o kampanyadaki sırrı (32 onaltılık hane; cihaz kimliği yoksa null). Host yalnız özetini (oyuncu kimliği) saklar.
   */
  | ({ t: 'katil'; istemciId: string; ad: string; anahtar?: string; sonSeq?: number; donem?: number; kampanyaId?: string; kampanyaSir?: string | null; /** HIZALANMA-DUZENLE: bu cihazdaki karakterlerin üyelik numaraları. */ uyelikler?: string[] } & SurumBilgisi)
  | { t: 'karakter_gonder'; kopya: SavedCharacter }
  | { t: 'karakter_geri_al'; karakterId: string }
  /** Görev ODA-6a: oyuncu kendi kopyasını değiştirdi (`tabanRev` sürümünden yama; host birleştirir). */
  | { t: 'karakter_degistir'; karakterId: string; tabanRev: number; yama: Yama }
  /** Görev ODA-6b: oyuncunun Game Master'a yanıtı (yalnız GM görür). */
  | { t: 'ozel_yanit'; id: string; metin: string }
  /** Görev ODA-6b: özel mesaj bu cihaza ulaştı. */
  | { t: 'ozel_alindi'; id: string }
  | { t: 'komut'; istekId: string; cmd: Command; tabanSeq: number }
  /** Görev ODA-8c: masa zarı at (host atar; savaşa girmez). */
  | { t: 'zar_at'; istekId: string; ifade: string; gorunurluk: ZarGorunurluk; etiket?: string }
  | { t: 'zar_cevap'; istekId: string; degerler?: number[]; otomatik?: true }
  /** Görev ODA-8e: haritada işaret (dünya koordinatı; kaydedilmez). */
  | { t: 'isaret'; x: number; y: number; renk: number }
  /** Görev ODA-8e: bitmiş çizgi (kimliği ve sahibini host verir). */
  | { t: 'cizim_ekle'; cizgi: CizgiGirdisi }
  /** Görev ODA-8e: çizgi sil (kimlik, `benimkiler`; `hepsi` yalnız Game Master'da, host'un kendi yöntemiyle). */
  | { t: 'cizim_sil'; hedef: CizimSilHedefi }
  /** Görev ODA-8f-2: kampanya notu yaz (kimliksiz: yeni). Oyuncu yalnız `herkes`; düzenlemede `tabanRev` düzenlenen sürüm. */
  | { t: 'not_yaz'; istekId: string; not: NotGirdisi; tabanRev?: number }
  | { t: 'not_sil'; istekId: string; id: string }
  | { t: 'tepki_cevap'; istekId: string; cevap: unknown }
  | { t: 'yakala'; sonSeq: number }
  | { t: 'ayril' }
  | { t: 'nabiz' };

/** Host → istemci(ler). */
export type HostMesaji =
  | { t: 'kabul'; istemciId: string; anahtar: string; rol: Rol; karakterler: string[] }
  | { t: 'red'; neden: RedNedeni; ayrinti?: string; /** Görev SAGLAMLIK (`surum`): hangi sayfa eski (eski host göndermez). */ eski?: 'host' | 'istemci' | 'belirsiz'; /** HIZALANMA-DUZENLE (`atildi`): biten üyelik numaraları. */ bitenler?: string[] }
  /** Görev ODA-5 (madde 7): katılım onayı açık; Game Master'ın kararı bekleniyor. */
  | { t: 'onay_bekle' }
  /** Görev ODA-8f: oda bir kampanyaya bağlı; yeni üye `katil`'i bu kampanyanın kanıtıyla yeniden yollar (onaydan önce). */
  | { t: 'kampanya_sor'; kampanyaId: string }
  | ({ t: 'oda_durumu' } & OdaOzeti)
  /**
   * Eşitleme tabanı: `durum` yoksa `olaylar` tam günlüktür (seq 0'dan); varsa `durum` ilk `tabanSeq` olayın sonucudur.
   * `donem`: host'un savaş dönemi (yeni savaş ya da kayıttan yükleme günlüğü baştan kurunca artar); dönemi farklı
   * `olaylar`/`ozet` istemcide uygulanmaz, tam anlık istenir.
   */
  | { t: 'anlik'; donem: number; tabanSeq: number; durum?: BattleState; olaylar: BattleEvent[] }
  | { t: 'olaylar'; donem: number; ilkSeq: number; olaylar: BattleEvent[]; istekId?: string; kimden?: string }
  /**
   * Karakter kopyası ya da değişikliği kabul edilmedi (geçersiz, oda dolu, savaş sürüyor). Görev ODA-6a: `eski` (taban
   * sürüm geçmişte yok; ardından güncel kopya gelir), `yetki` (başkasının karakteri).
   */
  | { t: 'karakter_red'; karakterId: string; neden: KarakterRedNedeni; ayrinti?: string }
  /**
   * Görev ODA-6a: kopyanın odadaki güncel hâli (yalnız sahibine). `kimden`: değiştiren (`gm`, oyuncunun istemciId'si ya
   * da `oda`: katılımda eşitleme). `alanlar`: değişen alanlar (bildirim); `cakisan`: oyuncunun GM yüzünden atılan alanları.
   */
  | { t: 'karakter_degisti'; karakterId: string; rev: number; kopya: SavedCharacter; kimden: string; alanlar: string[]; cakisan?: string[] }
  /** Görev ODA-6b: Game Master'ın özel mesajı (yalnız alıcıya; `herkese`: herkese gönderilenin kopyası). */
  | { t: 'ozel_mesaj'; id: string; metin: string; zaman: string; herkese?: true }
  /** Görev ODA-8c: yeni masa zarı (herkese açıksa herkese; `gm` ise yalnız atana, Game Master host'ta). */
  | { t: 'zar_kaydi'; kayit: ZarKaydi }
  /** Görev ODA-8c: katılan/dönen üyeye görebildiği son zarlar (eskiden yeniye). */
  | { t: 'zar_gecmisi'; kayitlar: ZarKaydi[] }
  | { t: 'zar_red'; istekId: string; neden: ZarRedNedeni }
  /** Görev ODA-8d: oynanan haritanın sisi (yalnız açık altıgenler; null: sis yok). Katılımda ve sis/harita değişince. */
  | { t: 'sis_durum'; sis: SisGorunumu | null }
  /** Görev ODA-8d: aynı haritada açılan/kapanan altıgen dizinleri. */
  | { t: 'sis_fark'; haritaAnahtari: string; ac: number[]; kapa: number[] }
  /** Görev ODA-8e: başka bir üyenin (ya da Game Master'ın) işareti. */
  | { t: 'isaret_goster'; isaret: Isaret }
  /**
   * Görev ODA-8e: oynanan haritanın bütün çizgileri ve oyuncuların çizip işaretleyebilmesi (katılımda, harita
   * değişince, ayar değişince; `haritaAnahtari` null: savaş yok).
   */
  | { t: 'cizim_durum'; haritaAnahtari: string | null; cizgiler: Cizgi[]; oyuncular: boolean }
  | { t: 'cizim_eklendi'; cizgi: Cizgi }
  | { t: 'cizim_silindi'; idler: string[] }
  /** Görev ODA-8f-2: katılımda ve kampanya değişince oyuncunun görebildiği notlar (null: odanın kampanyası yok, notlar kapalı). */
  | { t: 'notlar'; notlar: Not[] | null }
  /** Görev ODA-8f-2: `herkes` not yazıldı (`istekId`: yazanın isteği, yalnız ona). */
  | { t: 'not_degisti'; not: Not; istekId?: string }
  | { t: 'not_silindi'; id: string; istekId?: string }
  | { t: 'not_red'; istekId: string; neden: NotRedNedeni }
  | { t: 'komut_red'; istekId: string; neden: 'yetki' | 'gecersiz' | 'bekle' | 'izleyici'; hata?: string }
  | { t: 'zar_iste'; istekId: string; istek: unknown }
  | { t: 'tepki_sor'; istekId: string; istek: unknown; sureMs: number }
  | { t: 'bekleniyor'; kim: string; tur: 'zar' | 'tepki' }
  /** Görev ODA-2: açık zar/tepki istemi kapandı (GM karar verdi, süre doldu ya da cevap alındı). */
  | { t: 'istem_iptal'; istekId: string }
  | { t: 'ozet'; donem: number; seq: number; hash: string }
  | { t: 'uye_durumu'; istemciId: string; bagli: boolean; karar?: UyeKarari }
  /** Görev ODA-4 (madde 8): savaş sonu karakter durumu (HP/kaynak/slot/Exhaustion); `kimlik` aynı sonucu bir kez uygulamak için. */
  | { t: 'karakter_sonuc'; karakterId: string; durum: unknown; kimlik: string; /** Görev ODA-6a: sonuçla kopyanın yeni sürümü. */ rev?: number }
  | { t: 'oda_kapandi'; neden: string };

/** Büyük mesajın parçası (O5 aktarıcısının boyut sınırı için; bellek ve sekmede gerekmez). */
export type ParcaMesaji = { t: 'parca'; kimlik: string; i: number; n: number; veri: string };

export type OdaMesaji = IstemciMesaji | HostMesaji | ParcaMesaji;

const str = (v: unknown): v is string => typeof v === 'string';
const num = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const int = (v: unknown): v is number => Number.isInteger(v);
const arr = (v: unknown): v is unknown[] => Array.isArray(v);
const obj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const opt = <T>(v: unknown, f: (x: unknown) => x is T): boolean => v === undefined || f(v);
const ROLLER: readonly string[] = ['host', 'oyuncu', 'izleyici'];
const REDLER: readonly string[] = ['surum', 'anahtar', 'dolu', 'kilitli', 'kapali', 'onay', 'atildi'];
const ASAMALAR: readonly string[] = ['lobi', 'kurulum', 'savas', 'bitti'];
const KARARLAR: readonly string[] = ['bekle', 'yz', 'gm'];
const strArr = (v: unknown): v is string[] => arr(v) && v.every(str);
const metin = (v: unknown): v is string => str(v) && v.trim().length > 0 && v.length <= OZEL_MESAJ_AZAMI;
const KARAKTER_REDLER: readonly string[] = ['gecersiz', 'dolu', 'kilitli', 'eski', 'yetki'];

const uyelikNolari = (v: unknown): boolean => v === undefined || (arr(v) && v.length <= UYELIK_KANIT_AZAMI && v.every(uyelikNoMu));

/** Tür başına alan denetimi (boyut ayrı). */
const DENETIM: Record<string, (m: Record<string, unknown>) => boolean> = {
  katil: (m) => str(m.istemciId) && !!m.istemciId && str(m.ad) && opt(m.anahtar, str) && opt(m.sonSeq, int) && opt(m.donem, int)
    && int(m.protokol) && str(m.uygulama) && num(m.kuralSurumu) && opt(m.motor, str) && opt(m.zaman, int)
    && opt(m.kampanyaId, kampanyaIdMi) && (m.kampanyaSir === undefined || m.kampanyaSir === null || sirMi(m.kampanyaSir)) && uyelikNolari(m.uyelikler),
  kampanya_sor: (m) => kampanyaIdMi(m.kampanyaId),
  karakter_gonder: (m) => obj(m.kopya) && str(m.kopya.id) && obj(m.kopya.sheet),
  karakter_geri_al: (m) => str(m.karakterId),
  karakter_degistir: (m) => str(m.karakterId) && int(m.tabanRev) && (m.tabanRev as number) >= 0 && yamaGecerli(m.yama),
  ozel_yanit: (m) => str(m.id) && metin(m.metin),
  ozel_alindi: (m) => str(m.id),
  komut: (m) => str(m.istekId) && obj(m.cmd) && str(m.cmd.type) && int(m.tabanSeq),
  zar_at: (m) => str(m.istekId) && m.istekId.length <= 64 && str(m.ifade) && m.ifade.length <= ZAR_IFADE_AZAMI
    && ZAR_GORUNURLUKLER.includes(m.gorunurluk as ZarGorunurluk) && opt(m.etiket, (e): e is string => str(e) && e.length <= ZAR_ETIKET_AZAMI),
  zar_kaydi: (m) => zarKaydiMi(m.kayit),
  zar_gecmisi: (m) => arr(m.kayitlar) && m.kayitlar.length <= ZAR_GUNLUK_AZAMI && m.kayitlar.every(zarKaydiMi),
  sis_durum: (m) => m.sis === null || sisGorunumuMu(m.sis),
  sis_fark: (m) => str(m.haritaAnahtari) && (m.haritaAnahtari as string).length <= SIS_ANAHTAR_AZAMI && dizinListesiMi(m.ac) && dizinListesiMi(m.kapa),
  isaret: (m) => int(m.x) && int(m.y) && Math.abs(m.x as number) <= CIZIM_KOORD_AZAMI && Math.abs(m.y as number) <= CIZIM_KOORD_AZAMI
    && int(m.renk) && (m.renk as number) >= 0 && (m.renk as number) < CIZIM_RENK_SAYISI,
  cizim_ekle: (m) => cizgiGirdisiMi(m.cizgi),
  cizim_sil: (m) => silHedefiMi(m.hedef),
  not_yaz: (m) => str(m.istekId) && m.istekId.length <= 64 && notGirdisiMi(m.not) && (m.tabanRev === undefined || (int(m.tabanRev) && (m.tabanRev as number) >= 1)),
  not_sil: (m) => str(m.istekId) && m.istekId.length <= 64 && notIdMi(m.id),
  notlar: (m) => m.notlar === null || (arr(m.notlar) && m.notlar.length <= NOT_AZAMI && m.notlar.every(notMu)),
  not_degisti: (m) => notMu(m.not) && opt(m.istekId, str),
  not_silindi: (m) => notIdMi(m.id) && opt(m.istekId, str),
  not_red: (m) => str(m.istekId) && NOT_REDLER.includes(m.neden as NotRedNedeni),
  isaret_goster: (m) => isaretMi(m.isaret),
  cizim_durum: (m) => (m.haritaAnahtari === null || (str(m.haritaAnahtari) && m.haritaAnahtari.length <= SIS_ANAHTAR_AZAMI))
    && arr(m.cizgiler) && m.cizgiler.length <= CIZGI_HOST_AZAMI && m.cizgiler.every(cizgiMi) && typeof m.oyuncular === 'boolean',
  cizim_eklendi: (m) => cizgiMi(m.cizgi),
  cizim_silindi: (m) => strArr(m.idler) && m.idler.length <= CIZGI_HOST_AZAMI,
  zar_red: (m) => str(m.istekId) && ZAR_REDLER.includes(m.neden as ZarRedNedeni),
  zar_cevap: (m) => str(m.istekId) && (m.otomatik === true || (arr(m.degerler) && m.degerler.every(num))),
  tepki_cevap: (m) => str(m.istekId),
  yakala: (m) => int(m.sonSeq) && (m.sonSeq as number) >= -1,
  ayril: () => true,
  nabiz: () => true,
  kabul: (m) => str(m.istemciId) && str(m.anahtar) && ROLLER.includes(m.rol as string) && strArr(m.karakterler),
  red: (m) => REDLER.includes(m.neden as string) && opt(m.ayrinti, str) && opt(m.eski, str) && uyelikNolari(m.bitenler),
  onay_bekle: () => true,
  oda_durumu: (m) => str(m.ad) && str(m.gmAdi) && ASAMALAR.includes(m.asama as string)
    && arr(m.uyeler) && m.uyeler.every((u) => obj(u) && str(u.istemciId) && str(u.ad) && ROLLER.includes(u.rol as string) && typeof u.bagli === 'boolean' && strArr(u.karakterler))
    && arr(m.kurallarOzeti) && str(m.hpGorunurluk) && str(m.zarModu) && strArr(m.yzKarakterler),
  anlik: (m) => int(m.donem) && int(m.tabanSeq) && (m.tabanSeq as number) >= 0 && arr(m.olaylar) && m.olaylar.every(obj) && opt(m.durum, obj)
    && (m.durum !== undefined || m.tabanSeq === 0),
  olaylar: (m) => int(m.donem) && int(m.ilkSeq) && (m.ilkSeq as number) >= 0 && arr(m.olaylar) && m.olaylar.every((e) => obj(e) && str(e.type)) && opt(m.istekId, str) && opt(m.kimden, str),
  komut_red: (m) => str(m.istekId) && ['yetki', 'gecersiz', 'bekle', 'izleyici'].includes(m.neden as string) && opt(m.hata, str),
  zar_iste: (m) => str(m.istekId) && obj(m.istek) && int(m.istek.sides) && int(m.istek.count),
  tepki_sor: (m) => str(m.istekId) && num(m.sureMs) && obj(m.istek) && str(m.istek.reactorId) && arr(m.istek.options),
  bekleniyor: (m) => str(m.kim) && (m.tur === 'zar' || m.tur === 'tepki'),
  istem_iptal: (m) => str(m.istekId),
  ozet: (m) => int(m.donem) && int(m.seq) && str(m.hash),
  karakter_red: (m) => str(m.karakterId) && KARAKTER_REDLER.includes(m.neden as string) && opt(m.ayrinti, str),
  karakter_degisti: (m) => str(m.karakterId) && int(m.rev) && obj(m.kopya) && m.kopya.id === m.karakterId && obj(m.kopya.sheet) && str(m.kimden)
    && strArr(m.alanlar) && opt(m.cakisan, strArr),
  ozel_mesaj: (m) => str(m.id) && metin(m.metin) && str(m.zaman) && (m.herkese === undefined || m.herkese === true),
  uye_durumu: (m) => str(m.istemciId) && typeof m.bagli === 'boolean' && (m.karar === undefined || KARARLAR.includes(m.karar as string)),
  karakter_sonuc: (m) => str(m.karakterId) && obj(m.durum) && str(m.kimlik) && opt(m.rev, int),
  oda_kapandi: (m) => str(m.neden),
  parca: (m) => str(m.kimlik) && int(m.i) && int(m.n) && (m.n as number) > 0 && (m.i as number) >= 0 && (m.i as number) < (m.n as number) && str(m.veri),
};

/** Mesajın JSON boyutu (karakter). */
export const mesajBoyutu = (m: unknown): number => { try { return JSON.stringify(m).length; } catch { return Infinity; } };

/** Geçerli bir oda mesajı mı: bilinen tür, gerekli alanlar, boyut sınırı. */
export function mesajMi(x: unknown, azami = MESAJ_AZAMI): x is OdaMesaji {
  if (!obj(x) || !str(x.t)) return false;
  const f = DENETIM[x.t];
  if (!f) return false;
  try { if (!f(x)) return false; } catch { return false; }
  return mesajBoyutu(x) <= azami;
}

/** İstemciden host'a gidebilecek tür mü (host yalnız bunları işler). */
export const istemciMesajiMi = (m: OdaMesaji): m is IstemciMesaji =>
  ['katil', 'karakter_gonder', 'karakter_geri_al', 'karakter_degistir', 'ozel_yanit', 'ozel_alindi', 'komut', 'zar_at', 'isaret', 'cizim_ekle', 'cizim_sil', 'not_yaz', 'not_sil', 'zar_cevap', 'tepki_cevap', 'yakala', 'ayril', 'nabiz'].includes(m.t);

/** Büyük mesajı `azami` karakterlik parçalara böler (sığıyorsa tek öğe: mesajın kendisi). */
export function parcala(m: OdaMesaji, kimlik: string, azami = MESAJ_AZAMI): OdaMesaji[] {
  const s = JSON.stringify(m);
  if (s.length <= azami) return [m];
  const boy = Math.max(1, azami - 200);
  const n = Math.ceil(s.length / boy);
  return Array.from({ length: n }, (_, i) => ({ t: 'parca', kimlik, i, n, veri: s.slice(i * boy, (i + 1) * boy) }));
}

/** Parçaları birleştirir; tamamlanınca asıl mesajı döner (bozuksa null). */
export function birlestirici(): (p: ParcaMesaji) => OdaMesaji | null | undefined {
  const acik = new Map<string, { n: number; parcalar: string[]; gelen: number }>();
  return (p) => {
    const k = acik.get(p.kimlik) ?? { n: p.n, parcalar: new Array<string>(p.n), gelen: 0 };
    if (k.n !== p.n) { acik.delete(p.kimlik); return null; }
    if (k.parcalar[p.i] === undefined) { k.parcalar[p.i] = p.veri; k.gelen++; }
    acik.set(p.kimlik, k);
    if (k.gelen < k.n) return undefined;
    acik.delete(p.kimlik);
    try {
      const m: unknown = JSON.parse(k.parcalar.join(''));
      return mesajMi(m, Infinity) && m.t !== 'parca' ? m : null;
    } catch { return null; }
  };
}
