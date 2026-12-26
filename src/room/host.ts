/**
 * Görev ODA-1 (O1): oda host'u (GM cihazı; ODA-TASARIM.md §1, §3). Saf: React/DOM yok; bağlantı (`RoomTransport`) ve
 * anahtar Rng'si enjekte. Yetkili tek taraf: savaş olaylarını yalnız GM'in oturumu üretir, host bunları `yayinla` ile
 * sıra numarasıyla (`seq` = günlükteki sıra, `battle_started` = 0) yayar. İstemciler yalnız izler (O1: salt izleme;
 * `komut` geri çevrilir, O2'de açılır).
 *
 * - Katılım: sürüm el sıkışması (protokol + build + kural sürümü; Karar 3; içerik özeti ODA-3'te kalktı), oturum anahtarı (ilk girişte üretilir,
 *   yeniden girişte `istemciId` ile birlikte istenir; yanlışsa `red{anahtar}`).
 * - Eşitleme: yeni katılana / yakalayana `anlik` (tam günlük; günlük `anlikEsik` karakteri aşarsa durum tabanı + son
 *   olaylar), boşluk isteyene eksik `olaylar`, her `ozetAraligi` yayında bir `ozet{seq, hash}`.
 * - Lobi: karakter kopyası alma/geri alma (`karakterKabul` kancası doğrular), `oda_durumu`.
 *
 * Host durumu olaylardan kendisi kurar (`replay` + `applyEvents`): istemcilerle aynı reducer yolu, özet bu durumdan.
 */
import { applyEvents, replay } from '../battle/reduce';
import type { BattleEvent, BattleState, Command, CommandContext } from '../battle/types';
import type { DiceRequest, Rng } from '../rules/dice';
import type { ReactionAnswer, ReactionRequest } from '../rules/reactionChoice';
import { komutYetkisi } from './auth';
import type { SavedCharacter } from '../rules/builder';
import { kadroYaz } from '../rules/kadro';
import { dudukKilidi, dudukNormal } from '../rules/duduk';
import { uyelikleriOf, uyelikYaz } from '../rules/odaUyeligi';
import { anahtarUret } from './code';
import { kanonikJson, ozet } from './hash';
import { karakterFarki, ucYonluBirlestir, yamaAlanlari, yamaUygula, type Yama } from './karakter';
import { istemciMesajiMi, mesajMi, OZEL_MESAJ_AZAMI, type Asama, type HostMesaji, type IstemciMesaji, type OdaOzeti, type SurumBilgisi, type UyeKarari, type UyeOzeti } from './protocol';
import { eskiSayfa, surumUyusmazligi, type EskiSayfa } from './surum';
import { gunlugeEkle, ZAR_CANLI_AZAMI, zarGorur, zarHizi, zarKaydiOlustur, type ZarGorunurluk, type ZarKaydi, type ZarRedNedeni } from './masa/zar';
import { haritaAnahtari, haritaBoyutu, sisDegistir, sisGorunumu, sisKaydiMi, yeniSis, type SisKaydi } from './masa/sis';
import { CIZGI_DAKIKADA, ISARET_SANIYEDE, cizgiEkle, cizgiGirdisiMi, cizgiSil, kovaGec, siraAnahtari, type Cizgi, type CizgiGirdisi, type CizimSilHedefi, type Isaret } from './masa/cizim';
import { oyuncuKimligi } from './masa/cihaz';
import type { HostKampanya } from './masa/kampanya';
import { degerKarakteri, kadroIsle, kadroKarakteri, surenUyelikler, uyelikBirlestir, uyelikBitir, uyelikDegeri, UYELIK_KANIT_AZAMI, uyelikKirp, type UyelikKaydi } from './masa/uyelik';
import { notHizi, notSil, notYaz, oyuncuNotlari, type Not, type NotGirdisi, type NotRedNedeni } from './masa/notlar';
import type { BaglantiDurumu, Rol, RoomTransport, Zarf } from './transport';

/** Oda ayarlarının yayına giden kısmı (aşama ve üyeler host'tan). */
export type OdaBilgisi = Omit<OdaOzeti, 'asama' | 'uyeler'>;

export interface HostUye {
  istemciId: string;
  ad: string;
  anahtar: string;
  rol: Rol;
  bagli: boolean;
  /** Gönderilen karakter kopyaları (kimlik → kopya). */
  kopyalar: Map<string, SavedCharacter>;
  /** Son komut istek kimlikleri (çift gönderim; en çok 64). */
  istekler?: string[];
  /** Görev ODA-4: kopukken Game Master kararı (bekle / yapay zekâ / GM oynasın). */
  karar?: UyeKarari;
  /** Görev ODA-8f: kampanyalı odada oyuncu kimliği (kampanya sırrının özeti; sırrın kendisi saklanmaz). */
  oyuncuId?: string;
}

/**
 * Görev ODA-4: host sayfası yeniden açılınca odayı aynı kodla diriltmek için saklanan üye bilgisi (kopyalar oda kaydında).
 * Görev ODA-6a: `revler` kopyaların sürümü (yoksa 0).
 */
export interface KayitliUye { istemciId: string; ad: string; anahtar: string; rol: Rol; kopyalar: SavedCharacter[]; revler?: Record<string, number>; /** Görev ODA-8f. */ oyuncuId?: string }

/** Görev ODA-6b: özel mesaj kaydı (Game Master ↔ tek oyuncu; savaş günlüğüne ve kayda girmez). */
export interface OzelKayit { id: string; yon: 'gm' | 'oyuncu'; metin: string; zaman: string; alindi?: boolean; herkese?: true }

/** Görev ODA-6a: GM düzenlemesinin sonucu. */
export type DuzenlemeSonucu = 'tamam' | 'ayni' | 'yok' | 'kilitli';

/** Görev ODA-6a: kopyanın son kaç sürümü saklanır (bu kadar eski tabandan gelen oyuncu yaması birleştirilir). */
export const KARAKTER_GECMIS = 16;
/** Görev ODA-6b: üye başına saklanan son mesaj; oyuncu yanıtı dakikada en çok. */
export const OZEL_KAYIT_AZAMI = 50, OZEL_YANIT_DAKIKA = 10;

/** Görev ODA-2: yetkisi denetlenmiş uzak komut (GM'in savaş ekranı çalıştırır, sonucu `komutSonucu` ile bildirir). */
export interface UzakKomut { istemciId: string; istekId: string; cmd: Command; ctx: CommandContext; ownerId: string }

/** Görev ODA-2: oyuncunun cihazına giden açık zar/tepki istemi. */
export interface AcikIstem { istekId: string; istemciId: string; tur: 'zar' | 'tepki' }

export type HostOlayi =
  | { tur: 'uyeler' }
  | { tur: 'karakter_geldi'; istemciId: string; kopya: SavedCharacter }
  | { tur: 'karakter_gitti'; istemciId: string; karakterId: string }
  | { tur: 'reddedildi'; istemciId: string; neden: string; /** Görev SAGLAMLIK (`surum`): hangi sayfa eski. */ eski?: EskiSayfa }
  | { tur: 'istemler' }
  | { tur: 'yetkisiz'; istemciId: string; sayi: number }
  /** Görev ODA-4: üyenin bağlantısı ya da kararı değişti. */
  | { tur: 'karar'; istemciId: string }
  /** Görev ODA-5: katılım onayı açıkken yeni biri katılmak istiyor (ya da istek kapandı). */
  | { tur: 'katilim' }
  /** Görev ODA-6a: kopya değişti (GM, oyuncu ya da savaş sonucu); oda kaydına yazılır. */
  | { tur: 'karakter_degisti'; istemciId: string; kopya: SavedCharacter; rev: number; kimden: string }
  /** Görev ODA-7: host'un kendi bağlantısı koptu (`degisti`: aynı kodu başka bir cihaz/sekme GM anahtarıyla aldı). */
  | { tur: 'koptu'; neden: string }
  /** Görev ODA-6b: özel mesaj geldi ya da ulaştı. */
  | { tur: 'mesaj'; istemciId: string }
  /** Görev ODA-8c: masa zarı atıldı (Game Master'ın canlı kaydına da yazılır). */
  | { tur: 'zar'; kayit: ZarKaydi }
  /** Görev ODA-8d: bir haritanın sisi değişti (Game Master'ın canlı kaydına da yazılır). */
  | { tur: 'sis'; haritaAnahtari: string }
  /** Görev ODA-8e: çizgiler ya da "oyuncular çizebilir" değişti. */
  | { tur: 'cizim' }
  /** Görev ODA-8e: işaret (Game Master'ın kendisininki dahil; ekranda kısa süre). */
  | { tur: 'isaret'; isaret: Isaret }
  /**
   * Görev ODA-8f: kampanyalı odada üye kimliğini kanıtladı (`bilinen`: kampanyada zaten vardı; `devraldi`: aynı oyuncunun
   * kopuk eski üyeliğini aldı). Uygulama kampanya kaydını günceller.
   */
  | { tur: 'kampanya_oyuncu'; istemciId: string; oyuncuId: string; bilinen: boolean; devraldi?: string }
  /** Görev ODA-8f-2: kampanya notları değişti (bütün liste; uygulama kampanya kaydına yazar). */
  | { tur: 'not'; notlar: readonly Not[] }
  /** HIZALANMA-DUZENLE: üyelik defteri değişti (uygulama kampanyaya, yoksa oda kaydına yazar). */
  | { tur: 'uyelik'; uyelikler: readonly UyelikKaydi[] };

export interface HostSecenek {
  transport: RoomTransport;
  kod: string;
  /** Host'un kendi istemciId'si (bağdaştırıcıda üye kimliği). */
  hostId: string;
  surum: SurumBilgisi;
  /** Anahtar üretimi (uygulamada `guvenliRng`, testte tohumlu). */
  rng: Rng;
  oda: OdaBilgisi;
  /** Karakter kopyasını kabul et (null) ya da reddet. Varsayılan: kabul. */
  karakterKabul?: (istemciId: string, kopya: SavedCharacter, asama: Asama) => null | { neden: 'gecersiz' | 'dolu' | 'kilitli'; ayrinti?: string };
  /** Her kaç `olaylar` yayınında bir `ozet` (öneri 20). */
  ozetAraligi?: number;
  /** Tam günlük `anlik` için JSON karakter eşiği; aşılırsa durum tabanı (öneri 2 MB). */
  anlikEsik?: number;
  /** Durum tabanı yeniden çekme aralığı (olay): taban + en çok bu kadar son olay. */
  tabanAraligi?: number;
  olay?: (o: HostOlayi) => void;
  /** Görev ODA-4: dönem sayacının tabanı (diriltilen host farklı dönemle başlasın: eski istemci eksik-olay yoluna girmez). */
  donemTabani?: number;
  /** Görev ODA-4: diriltilen odanın üyeleri (anahtarlarıyla; hepsi kopuk başlar). */
  oncekiUyeler?: readonly KayitliUye[];
  /**
   * Görev ODA-5 (madde 7): yeni üyenin katılımı Game Master'ın onayına bağlı (anahtarıyla dönen eski üye onaysız).
   * Yerel ağda varsayılan kapalı; internet odasında (Supabase) açık olacak.
   */
  katilimOnayi?: boolean;
  /** Görev ODA-4 (madde 8): savaş bitince kopyanın yeni durumu (`applyBattleResult`; ölümün nedeni olay günlüğünden); null: savaşta değil. */
  sonuc?: (kopya: SavedCharacter, state: BattleState, olaylar: readonly BattleEvent[]) => unknown;
  /** Görev YOLDAS-DUDUK: savaş bitince düdüğü ve izni işlenmiş kopya (`dudukSonucu`); değişmediyse aynı nesne. */
  dudukSonucu?: (kopya: SavedCharacter, state: BattleState) => SavedCharacter;
  /** Eski yoldaş kaydı → düdükler (`yoldasGecisi`; canavar verisi yüklüyken). */
  kopyaGecisi?: (kopya: SavedCharacter) => SavedCharacter;
  /** Görev ODA-6a: kopyanın sorunları (`characterProblems`); oyuncunun değişikliği yeni sorun getirirse reddedilir. */
  karakterSorunlari?: (kopya: SavedCharacter) => string[];
  /** Görev ODA-6b: saat (ms; mesaj zamanı ve yanıt sınırı). Varsayılan `Date.now`. */
  simdi?: () => number;
  /** Görev ODA-8c: masa zarının rastgeleliği (uygulamada `guvenliRng`); verilmezse `rng`. */
  zarRng?: Rng;
  /** Görev ODA-8c: diriltilen odanın masa zarları (canlı kayıttan; eskiden yeniye). */
  oncekiZarlar?: readonly ZarKaydi[];
  /** Görev ODA-8d: diriltilen odanın harita sisleri (canlı kayıttan). */
  oncekiSisler?: readonly SisKaydi[];
  /** Görev ODA-8f: odanın bağlı olduğu kampanya (bilinen ve engelli oyuncular, son kopyalar); yoksa kampanyasız. */
  kampanya?: HostKampanya | null;
  /** HIZALANMA-DUZENLE: oda kaydının kimliği (verilmezse üyelik numarası verilmez) ve üyelik defteri. */
  odaId?: string;
  uyelikler?: readonly UyelikKaydi[];
  /** HIZALANMA-DUZENLE: üyenin gönderdiği değişiklikte geçerli hizalanma (kilitli eksenler odadakinden). Yoksa denetlenmez. */
  hizalanmaKilidi?: (once: SavedCharacter, sonra: SavedCharacter) => SavedCharacter['hizalanma'];
}

const asamaOf = (s: BattleState | null): Asama =>
  !s ? 'lobi' : s.status === 'setup' ? 'kurulum' : s.status === 'finished' ? 'bitti' : 'savas';

const ayniOlay = (a: BattleEvent | undefined, b: BattleEvent | undefined): boolean =>
  a === b || (!!a && !!b && kanonikJson(a) === kanonikJson(b));

export class OdaHost {
  readonly kod: string;
  readonly uyeler = new Map<string, HostUye>();
  /** Reddedilen/bozuk mesaj sayısı (test ve tanı). */
  bozuk = 0;
  /** Görev ODA-2: GM'in savaş ekranı (yoksa komut `bekle` ile geri çevrilir). */
  yurutucu: ((k: UzakKomut) => void) | null = null;
  /** "Yapay zekâ oynasın" işaretli karakterler (O4; komutları `bekle`). */
  readonly yzKarakterler = new Set<string>();
  private readonly istemler = new Map<string, AcikIstem & { coz: (x: unknown) => void; zaman?: ReturnType<typeof setTimeout>; istek: DiceRequest | ReactionRequest }>();
  private istemSayaci = 0;
  private readonly yetkisiz = new Map<string, number>();
  private s: HostSecenek;
  private log: BattleEvent[] = [];
  private durumu: BattleState | null = null;
  private donem: number;
  /** Görev ODA-4: gönderilmeyi bekleyen savaş sonuçları (kopuk üye döndüğünde). */
  private readonly sonuclar = new Map<string, Array<{ karakterId: string; durum: unknown; kimlik: string; rev?: number }>>();
  /** Görev ODA-5: onay bekleyen katılımlar (istemciId → istek). */
  private readonly bekleyenKatilim = new Map<string, { ad: string; m: IstemciMesaji & { t: 'katil' }; bag?: string; oyuncuId?: string }>();
  /** Görev ODA-8f: odanın kampanyası (null: kampanyasız). */
  private kampanya: HostKampanya | null;
  /** HIZALANMA-DUZENLE: üyelik defteri. */
  private defter: UyelikKaydi[] = [];
  /** Görev ODA-8f-2: kampanya notları (oturum boyunca host yetkili; uygulama `not` olayıyla kampanyaya yazar). */
  private notlar: Not[] = [];
  private readonly notZamani = new Map<string, number[]>();
  private notSayaci = 0;
  /** Görev ODA-5: katılım onayı açık mı. */
  katilimOnayi: boolean;
  private yayinSayaci = 0;
  private taban: { seq: number; durum: BattleState } | null = null;
  private oda: OdaBilgisi;
  private kapali = false;
  private readonly cozucu: Array<() => void> = [];
  /** Görev ODA-6a: kopya sürümleri ve son sürümleri (karakter kimliği → …). */
  private readonly revler = new Map<string, number>();
  private readonly gecmis = new Map<string, Array<{ rev: number; kopya: SavedCharacter }>>();
  /** Görev ODA-6b: üye başına özel mesajlar, GM'in okumadığı yanıt sayısı, oyuncu yanıt zamanları. */
  private readonly ozel = new Map<string, OzelKayit[]>();
  private readonly okunmadi = new Map<string, number>();
  private readonly yanitZamani = new Map<string, number[]>();
  private ozelSayaci = 0;
  /** Görev ODA-7 (Play kullanıcı içeriği): GM'in susturduğu üyeler (özel yanıtları alınmaz). */
  readonly susturulan = new Set<string>();
  /** Görev ODA-8c: masa zarı günlüğü (son 100; Game Master hepsini görür), üye başına atış zamanları. */
  private zarlar: ZarKaydi[] = [];
  private readonly zarZamani = new Map<string, number[]>();
  private zarSayaci = 0;
  /** Görev ODA-8d: harita anahtarı → sis kaydı (yalnız oynanan haritanınki, yalnız açık altıgenleriyle gönderilir). */
  private readonly sisler = new Map<string, SisKaydi>();
  /** Son gönderilen sis görünümünün anahtarı (null: sis yok). */
  private sonSis: string | null = null;
  /**
   * Görev ODA-8e: odadaki çizgiler (bütün haritalar; en çok 300), oyuncular çizip işaretleyebilir mi, üye başına işaret
   * ve çizgi zamanları (hız kovası), son gönderilen çizim haritası ve sıra anahtarı.
   */
  private cizgiler: Cizgi[] = [];
  private cizimOyuncu = true;
  private readonly isaretZamani = new Map<string, number[]>();
  private readonly cizimZamani = new Map<string, number[]>();
  private cizimSayaci = 0;
  private sonCizimHaritasi: string | null = null;
  private sonSira: string | null = null;

  constructor(s: HostSecenek) {
    this.s = s;
    this.kod = s.kod;
    this.oda = s.oda;
    this.donem = s.donemTabani ?? 0;
    this.katilimOnayi = s.katilimOnayi ?? false;
    this.kampanya = s.kampanya ?? null;
    this.notlar = [...(s.kampanya?.notlar ?? [])];
    this.defter = [...(s.uyelikler ?? [])];
    this.zarlar = [...(s.oncekiZarlar ?? [])];
    for (const k of s.oncekiSisler ?? []) if (sisKaydiMi(k)) this.sisler.set(k.haritaAnahtari, k);
    for (const u of s.oncekiUyeler ?? []) {
      this.uyeler.set(u.istemciId, { istemciId: u.istemciId, ad: u.ad, anahtar: u.anahtar, rol: u.rol, bagli: false, kopyalar: new Map(u.kopyalar.map((k) => [k.id, s.kopyaGecisi?.(k) ?? k])), ...(u.oyuncuId ? { oyuncuId: u.oyuncuId } : {}) });
      for (const k of this.uyeler.get(u.istemciId)!.kopyalar.values()) this.surumBaslat(k, u.revler?.[k.id] ?? 0);
    }
  }

  /** Görev ODA-4: diriltme için üyeler (anahtar + kopyalar). */
  kayitliUyeler(): KayitliUye[] {
    return [...this.uyeler.values()].map((u) => ({
      istemciId: u.istemciId, ad: u.ad, anahtar: u.anahtar, rol: u.rol, kopyalar: [...u.kopyalar.values()],
      revler: Object.fromEntries([...u.kopyalar.keys()].map((id) => [id, this.karakterRev(id)])),
      ...(u.oyuncuId ? { oyuncuId: u.oyuncuId } : {}),
    }));
  }

  /** Görev ODA-4: bu `ownerId`'nin (karakter kopyası) sahibi üye, bağlı olsun olmasın. */
  uyesi(ownerId: string | null | undefined): HostUye | null {
    if (!ownerId) return null;
    for (const u of this.uyeler.values()) if (u.kopyalar.has(ownerId)) return u;
    return null;
  }

  /**
   * Görev ODA-4: kopan üye için Game Master kararı. `yz`: üyenin karakterlerini yapay zekâ oynar (komutları `bekle`);
   * `gm`: GM kendi cihazından oynar; `bekle`: dönmesi beklenir; null: karar kalkar.
   */
  kararVer(istemciId: string, karar: UyeKarari | null): void {
    const u = this.uyeler.get(istemciId);
    if (!u) return;
    if (karar) u.karar = karar; else delete u.karar;
    for (const id of u.kopyalar.keys()) { if (karar === 'yz') this.yzKarakterler.add(id); else this.yzKarakterler.delete(id); }
    this.gonder({ t: 'uye_durumu', istemciId, bagli: u.bagli, ...(u.karar ? { karar: u.karar } : {}) });
    this.s.olay?.({ tur: 'karar', istemciId });
    this.durumYay();
  }

  /**
   * Dönen üyenin kararı: `yz` ise o an oynanan turu yapay zekâ bitirir, sıra başkasına geçince kalkar; öteki kararlar
   * döner dönmez kalkar.
   */
  private kararlariGozden(): void {
    const s = this.durumu;
    const sira = s && s.status === 'active' ? s.combatants[s.order[s.turnIndex] ?? '']?.ownerId : undefined;
    for (const u of this.uyeler.values()) {
      if (!u.bagli || !u.karar) continue;
      if (u.karar === 'yz' && sira && u.kopyalar.has(sira)) continue;
      this.kararVer(u.istemciId, null);
    }
  }

  /** Kodu sahiplenir ve dinlemeye başlar (kod doluysa bağdaştırıcının hatası fırlar). */
  async baslat(): Promise<void> {
    this.cozucu.push(this.s.transport.dinle((z) => this.al(z)), this.s.transport.durum((d) => this.baglanti(d)));
    try {
      await this.s.transport.katil(this.kod, { istemciId: this.s.hostId, rol: 'host' });
    } catch (e) {
      this.cozucu.splice(0).forEach((f) => f());
      throw e;
    }
  }

  /** Görev ODA-8c: host'un kendi istemci kimliği (Game Master'ın masa zarı bununla atılır). */
  get kimlik(): string { return this.s.hostId; }
  get asama(): Asama { return asamaOf(this.durumu); }
  get seq(): number { return this.log.length; }
  get durum(): BattleState | null { return this.durumu; }
  get olaylar(): readonly BattleEvent[] { return this.log; }
  /** Günlüğün JSON boyutu (karakter; ölçüm ve eşik). */
  gunlukBoyutu(): number { return JSON.stringify(this.log).length; }

  /** Bütün karakter kopyaları (istemci → kopya listesi). */
  kopyalar(): Array<{ istemciId: string; kopya: SavedCharacter }> {
    return [...this.uyeler.values()].flatMap((u) => [...u.kopyalar.values()].map((kopya) => ({ istemciId: u.istemciId, kopya })));
  }

  odaOzeti(): OdaOzeti {
    const kart = (k: SavedCharacter) => ({
      id: k.id, ad: k.sheet.name, classId: k.sheet.classId, level: k.sheet.level,
      ...(k.sheet.classes?.length ? { classes: k.sheet.classes.map((e) => ({ classId: e.classId, level: e.level })) } : {}),
    });
    const uyeler: UyeOzeti[] = [...this.uyeler.values()].map((u) => ({
      istemciId: u.istemciId, ad: u.ad, rol: u.rol, bagli: u.bagli, karakterler: [...u.kopyalar.keys()], ...(u.karar ? { karar: u.karar } : {}),
      ...(u.kopyalar.size ? { kartlar: [...u.kopyalar.values()].map(kart) } : {}),
    }));
    return { ...this.oda, asama: this.asama, uyeler, yzKarakterler: [...this.yzKarakterler] };
  }

  /** Oda ayarları değişti (ad, kurallar…): herkese `oda_durumu`. */
  odaAyarla(p: Partial<OdaBilgisi>): void {
    const yeni = { ...this.oda, ...p };
    if (kanonikJson(yeni) === kanonikJson(this.oda)) return;
    this.oda = yeni;
    this.durumYay();
  }

  /**
   * GM oturumunun tam olay günlüğü. Önceki günlüğün devamıysa yalnız yeni olaylar yayılır; değilse (yeni savaş,
   * kayıttan yükleme) dönem artar ve herkese tam `anlik` gider.
   */
  yayinla(events: readonly BattleEvent[]): void {
    if (this.kapali) return;
    const n = this.log.length;
    const devam = n > 0 && events.length >= n && ayniOlay(events[0], this.log[0]) && ayniOlay(events[n - 1], this.log[n - 1]);
    const oncekiAsama = this.asama;
    if (!devam) {
      if (n === 0 && events.length === 0) return;
      this.log = [...events];
      this.donem++;
      this.durumu = this.log.length ? replay(this.log) : null;
      this.taban = this.durumu ? { seq: this.log.length, durum: this.durumu } : null;
      this.yayinSayaci = 0;
      for (const u of this.uyeler.values()) if (u.bagli) this.anlikGonder(u.istemciId);
      this.durumYay();
      this.sisGozden();
      // Görev ODA-8e: yeni savaş (ya da kayıttan yükleme): çizgiler silinir.
      this.cizgiler = [];
      this.sonSira = siraAnahtari(this.durumu);
      this.cizimGozden(true);
      return;
    }
    if (events.length === n) return;
    const yeni = events.slice(n);
    this.log = [...this.log, ...yeni];
    this.durumu = applyEvents(this.durumu as BattleState, yeni);
    this.sisGozden();
    this.cizimGozden();
    if (!this.taban || this.log.length - this.taban.seq >= (this.s.tabanAraligi ?? 200)) this.taban = { seq: this.log.length, durum: this.durumu };
    this.gonder({ t: 'olaylar', donem: this.donem, ilkSeq: n, olaylar: yeni });
    this.yayinSayaci++;
    if (this.yayinSayaci % (this.s.ozetAraligi ?? 20) === 0) this.ozetGonder();
    if (this.asama !== oncekiAsama) this.durumYay();
    if (this.asama === 'bitti' && oncekiAsama !== 'bitti') this.sonuclariGonder();
    this.kararlariGozden();
  }

  /** Görev ODA-4 (madde 8): savaş bitti: her kopyanın yeni durumu sahibine (kopuksa döndüğünde). */
  private sonuclariGonder(): void {
    const st = this.durumu;
    const f = this.s.sonuc;
    if (!st || !f) return;
    for (const u of this.uyeler.values()) {
      const liste = [...u.kopyalar.values()].flatMap((k0) => {
        if (!Object.values(st.combatants).some((c) => c.ownerId === k0.id && c.side === 'party')) return [];
        // Görev YOLDAS-DUDUK: özel düdüğün yaratığının canı ve savaşta değişen izin kopyaya ve `karakter_degisti` ile sahibine (sonuç mesajı yalnız karakterin durumu).
        const k = this.s.dudukSonucu?.(k0, st) ?? k0;
        if (k !== k0) this.surumYaz(u, k, 'oda', []);
        const durum = f(k, st, this.log);
        if (!durum || typeof durum !== 'object') return [];
        // Görev ODA-6a: kopya da sonucu taşır (yeni sürüm); sahibinin asıl karakterine uygulanması Karar 8'deki gibi.
        const yeni: SavedCharacter = { ...k, status: durum as SavedCharacter['status'] };
        const rev = this.surumYaz(u, yeni.status?.dead ? kadroYaz(yeni, true) : yeni, 'sonuc', ['status']);
        return [{ karakterId: k.id, durum, kimlik: `${this.donem}:${this.log.length}:${k.id}`, rev }];
      });
      if (!liste.length) continue;
      this.sonuclar.set(u.istemciId, liste);
      if (u.bagli) this.sonucYolla(u.istemciId);
    }
  }

  private sonucYolla(istemciId: string): void {
    const liste = this.sonuclar.get(istemciId);
    if (!liste) return;
    this.sonuclar.delete(istemciId);
    for (const x of liste) this.gonder({ t: 'karakter_sonuc', ...x }, istemciId);
  }

  /** Herkese durum özeti (istemci kendi durumunu karşılaştırır; geride kalan yakalar). */
  ozetGonder(kime?: string): void {
    if (!this.durumu) return;
    this.gonder({ t: 'ozet', donem: this.donem, seq: this.log.length, hash: ozet(this.durumu) }, kime);
  }

  // ---- Görev ODA-2: komut, zar, tepki ----

  /** Bu `ownerId`'nin bağlı uzak sahibi (istemciId); yoksa null (GM kendi cihazında karar verir). */
  sahibi(ownerId: string | null | undefined): string | null {
    if (!ownerId) return null;
    for (const u of this.uyeler.values()) if (u.bagli && u.kopyalar.has(ownerId)) return u.istemciId;
    return null;
  }

  /** GM'in savaş ekranı uzak komutun sonucunu bildirir (hata: motorun `fail` metni; başarıda olaylar zaten yayılır). */
  komutSonucu(istemciId: string, istekId: string, hata: string | null): void {
    if (hata) this.gonder({ t: 'komut_red', istekId, neden: 'gecersiz', hata }, istemciId);
  }

  acikIstemler(): AcikIstem[] { return [...this.istemler.values()].map(({ istekId, istemciId, tur }) => ({ istekId, istemciId, tur })); }

  /** Oyuncunun cihazından zar ister; `null`: oyuncu "otomatik" dedi ya da istem iptal edildi (GM otomatik atar). */
  zarIste(istemciId: string, istek: DiceRequest): { istekId: string; sonuc: Promise<number[] | null> } {
    const istekId = `z${++this.istemSayaci}`;
    const sonuc = new Promise<number[] | null>((coz) => {
      this.istemler.set(istekId, { istekId, istemciId, tur: 'zar', istek, coz: (x) => coz(x as number[] | null) });
    });
    this.gonder({ t: 'zar_iste', istekId, istek }, istemciId);
    this.gonder({ t: 'bekleniyor', kim: istemciId, tur: 'zar' });
    this.s.olay?.({ tur: 'istemler' });
    return { istekId, sonuc };
  }

  /** Oyuncuya tepki sorar; `sureMs` dolunca motorun önerisi (`suggested`). */
  tepkiSor(istemciId: string, istek: ReactionRequest, sureMs = 20_000): { istekId: string; sonuc: Promise<ReactionAnswer> } {
    const istekId = `t${++this.istemSayaci}`;
    const sonuc = new Promise<ReactionAnswer>((coz) => {
      const zaman = setTimeout(() => this.istemKapat(istekId, istek.suggested), sureMs);
      this.istemler.set(istekId, { istekId, istemciId, tur: 'tepki', istek, coz: (x) => coz(x as ReactionAnswer), zaman });
    });
    this.gonder({ t: 'tepki_sor', istekId, istek, sureMs }, istemciId);
    this.gonder({ t: 'bekleniyor', kim: istemciId, tur: 'tepki' });
    this.s.olay?.({ tur: 'istemler' });
    return { istekId, sonuc };
  }

  /** Açık istemi GM kapatır (zar: `null` = otomatik; tepki: verilen karar ya da öneri); oyuncunun istemi kalkar. */
  istemKapat(istekId: string, deger?: unknown): void {
    const i = this.istemler.get(istekId);
    if (!i) return;
    this.istemler.delete(istekId);
    if (i.zaman) clearTimeout(i.zaman);
    this.gonder({ t: 'istem_iptal', istekId }, i.istemciId);
    i.coz(deger === undefined ? (i.tur === 'zar' ? null : (i.istek as ReactionRequest).suggested) : deger);
    this.s.olay?.({ tur: 'istemler' });
  }

  // ---- Görev ODA-6a: canlı karakter kâğıdı ----

  /** Kopyanın odadaki sürümü (yoksa 0). */
  karakterRev(karakterId: string): number { return this.revler.get(karakterId) ?? 0; }

  /**
   * Game Master kopyayı değiştirdi (seviye, ilham, Alignment, dinlenme, sihirbaz): yeni sürüm, sahibine anında. Savaş ve
   * kurulumda kâğıt kilitli (HP ve durum savaş olaylarıyla akar).
   */
  karakterDuzenle(karakterId: string, yeni: SavedCharacter): DuzenlemeSonucu {
    const u = this.uyesi(karakterId);
    const k = u?.kopyalar.get(karakterId);
    if (!u || !k || yeni.id !== karakterId) return 'yok';
    if (this.kilitli()) return 'kilitli';
    const yama = karakterFarki(k, uyelikYaz(yeni, uyelikleriOf(k)));
    if (!yama.length) return 'ayni';
    this.surumYaz(u, yamaUygula(k, yama), 'gm', yamaAlanlari(yama));
    return 'tamam';
  }

  // ---- Görev ODA-6b: özel mesaj ----

  /** Üyeyle yazışma (eskiden yeniye). */
  mesajlar(istemciId: string): readonly OzelKayit[] { return this.ozel.get(istemciId) ?? []; }
  /** GM'in okumadığı yanıt sayısı; `okundu` sıfırlar. */
  okunmamis(istemciId: string): number { return this.okunmadi.get(istemciId) ?? 0; }
  okundu(istemciId: string): void { if (this.okunmadi.delete(istemciId)) this.s.olay?.({ tur: 'mesaj', istemciId }); }

  /** GM'den tek üyeye özel mesaj (kopuksa döndüğünde gider). Metin boş ya da uzunsa null. */
  ozelGonder(istemciId: string, metin: string, herkese?: true): OzelKayit | null {
    const u = this.uyeler.get(istemciId);
    const m = metin.trim();
    if (!u || !m || m.length > OZEL_MESAJ_AZAMI) return null;
    const k: OzelKayit = { id: `m${++this.ozelSayaci}-${this.donem}`, yon: 'gm', metin: m, zaman: this.saat(), ...(herkese ? { herkese } : {}) };
    this.ozelEkle(istemciId, k);
    if (u.bagli) this.ozelYolla(istemciId, k);
    this.s.olay?.({ tur: 'mesaj', istemciId });
    return k;
  }

  // ---- Görev ODA-8c: ortak zar günlüğü ----

  /** Masa zarları (eskiden yeniye; Game Master hepsini görür). */
  zarGunlugu(): readonly ZarKaydi[] { return this.zarlar; }
  /** Diriltme için son {@link ZAR_CANLI_AZAMI} kayıt. */
  zarKayitlari(): ZarKaydi[] { return this.zarlar.slice(-ZAR_CANLI_AZAMI); }

  /** Game Master'ın kendi masa zarı (`gm`: yalnız kendisi görür). Hata nedeni ya da kayıt. */
  zarAt(ifade: string, gorunurluk: ZarGorunurluk, etiket?: string): ZarKaydi | { hata: ZarRedNedeni } {
    return this.zarKaydet({ istemciId: this.s.hostId, ad: this.oda.gmAdi }, `gm${++this.zarSayaci}`, ifade, gorunurluk, etiket);
  }

  private zarKaydet(kimden: { istemciId: string; ad: string }, istekId: string, ifade: string, gorunurluk: ZarGorunurluk, etiket?: string): ZarKaydi | { hata: ZarRedNedeni } {
    const simdi = (this.s.simdi ?? Date.now)();
    const id = `${kimden.istemciId}/${istekId}/${this.donem}`;
    const eski = this.zarlar.find((x) => x.id === id);
    if (eski) return eski; // çift gönderim: bir kez atılır
    const kova = zarHizi(this.zarZamani.get(kimden.istemciId) ?? [], simdi);
    if (!kova) return { hata: 'hiz' };
    const k = zarKaydiOlustur({ id, zaman: new Date(simdi).toISOString(), kimden, ifade, gorunurluk, ...(etiket !== undefined ? { etiket } : {}) }, this.s.zarRng ?? this.s.rng);
    if ('hata' in k) return k;
    this.zarZamani.set(kimden.istemciId, kova);
    this.zarlar = gunlugeEkle(this.zarlar, k);
    if (k.gorunurluk === 'herkes') this.gonder({ t: 'zar_kaydi', kayit: k });
    else if (k.kimden.istemciId !== this.s.hostId) this.gonder({ t: 'zar_kaydi', kayit: k }, k.kimden.istemciId);
    this.s.olay?.({ tur: 'zar', kayit: k });
    return k;
  }

  /** Üyenin görebildiği zarlar (katılımda `zar_gecmisi`). */
  private zarGecmisiYolla(istemciId: string): void {
    const kayitlar = this.zarlar.filter((k) => zarGorur(k, istemciId, false));
    if (kayitlar.length) this.gonder({ t: 'zar_gecmisi', kayitlar }, istemciId);
  }

  /** Görev ODA-8d: oynanan haritanın anahtarı (savaş yoksa null). */
  get haritaAnahtari(): string | null { return haritaAnahtari(this.durumu); }

  /** Görev ODA-8d: bir haritanın sis kaydı. */
  sisOf(anahtar: string): SisKaydi | null { return this.sisler.get(anahtar) ?? null; }

  /** Görev ODA-8d: bütün sis kayıtları (canlı kayıt). */
  sisKayitlari(): SisKaydi[] { return [...this.sisler.values()]; }

  /**
   * Görev ODA-8d: oynanan haritada sisi aç/kapat. İlk açılışta her yer kapalı başlar; kapatınca kayıt (açılan yerler)
   * kalır, oyunculara `sis_durum null` gider.
   */
  sisEtkin(etkin: boolean): SisKaydi | null {
    const anahtar = haritaAnahtari(this.durumu), boyut = haritaBoyutu(this.durumu);
    if (!anahtar || !boyut) return null;
    const eski = this.sisler.get(anahtar);
    const k = eski && eski.sutun === boyut.sutun && eski.satir === boyut.satir ? { ...eski, etkin } : yeniSis(anahtar, boyut.sutun, boyut.satir, etkin);
    this.sisler.set(anahtar, k);
    this.sisGozden(true);
    this.s.olay?.({ tur: 'sis', haritaAnahtari: anahtar });
    return k;
  }

  /** Görev ODA-8d: oynanan haritada altıgen aç/kapat (dizinler). Değişen varsa oyunculara yalnız fark gider. */
  sisAltigen(ac: readonly number[], kapa: readonly number[]): SisKaydi | null {
    const anahtar = haritaAnahtari(this.durumu);
    const k = anahtar ? this.sisler.get(anahtar) : undefined;
    if (!anahtar || !k) return null;
    const r = sisDegistir(k, ac, kapa);
    if (!r.ac.length && !r.kapa.length) return k;
    this.sisler.set(anahtar, r.kayit);
    if (r.kayit.etkin && this.sonSis === anahtar) this.gonder({ t: 'sis_fark', haritaAnahtari: anahtar, ac: r.ac, kapa: r.kapa });
    this.s.olay?.({ tur: 'sis', haritaAnahtari: anahtar });
    return r.kayit;
  }

  /** Görev ODA-8d: oynanan haritada her yeri aç (true) ya da kapat. */
  sisHepsi(acik: boolean): SisKaydi | null {
    const anahtar = haritaAnahtari(this.durumu);
    const k = anahtar ? this.sisler.get(anahtar) : undefined;
    if (!anahtar || !k) return null;
    const yeni = { ...yeniSis(anahtar, k.sutun, k.satir, k.etkin, acik) };
    this.sisler.set(anahtar, yeni);
    this.sisGozden(true);
    this.s.olay?.({ tur: 'sis', haritaAnahtari: anahtar });
    return yeni;
  }

  /** Oynanan haritanın sis görünümü değiştiyse (harita, aç/kapat ya da `zorla`) herkese `sis_durum`. */
  private sisGozden(zorla = false): void {
    const anahtar = haritaAnahtari(this.durumu);
    const g = sisGorunumu(anahtar ? this.sisler.get(anahtar) : null);
    const yeni = g ? g.haritaAnahtari : null;
    if (!zorla && yeni === this.sonSis) return;
    if (yeni === null && this.sonSis === null) return;
    this.sonSis = yeni;
    this.gonder({ t: 'sis_durum', sis: g });
  }

  /** Katılan/dönen üyeye oynanan haritanın sisi (yalnız açık altıgenler; sis yoksa hiçbir şey). */
  private sisYolla(istemciId: string): void {
    const anahtar = haritaAnahtari(this.durumu);
    const g = sisGorunumu(anahtar ? this.sisler.get(anahtar) : null);
    if (g) this.gonder({ t: 'sis_durum', sis: g }, istemciId);
  }

  /** Herkese (her üyeye ayrı kayıt; okundu bilgisi kişi başına). */
  ozelHerkese(metin: string): number {
    let n = 0;
    for (const id of this.uyeler.keys()) if (this.ozelGonder(id, metin, true)) n++;
    return n;
  }

  async kapat(neden = 'kapandi'): Promise<void> {
    if (this.kapali) return;
    for (const id of [...this.istemler.keys()]) this.istemKapat(id);
    this.gonder({ t: 'oda_kapandi', neden });
    this.kapali = true;
    this.cozucu.splice(0).forEach((f) => f());
    await this.s.transport.ayril();
  }

  /**
   * Görev ODA-7: host'un bağlantısı koptu (ağ değişti): aynı kod, üyeler, savaş ve mesajlarla yeni bağlantı üstünden kodu
   * yeniden sahiplenir (internette GM anahtarıyla). Üyeler kopuk sayılır; anahtarlarıyla dönüp eksik olayları alırlar.
   */
  async yenidenBaglan(transport: RoomTransport): Promise<void> {
    if (this.kapali) return;
    this.cozucu.splice(0).forEach((f) => f());
    this.s = { ...this.s, transport };
    for (const u of this.uyeler.values()) u.bagli = false;
    await this.baslat();
    this.durumYay();
  }

  /**
   * Görev ODA-7: üyeyi sustur (yanıtları alınmaz, okunmamışa sayılmaz) ya da susturmayı kaldır. Görev ODA-8e: susturulan
   * üyenin çizgileri silinir, susturma sürdükçe işaret ve çizgisi alınmaz.
   */
  sustur(istemciId: string, acik: boolean): void {
    if (acik) { this.susturulan.add(istemciId); this.okunmadi.delete(istemciId); } else this.susturulan.delete(istemciId);
    if (acik) this.cizimSilKaydet(istemciId, 'benimkiler', false);
    this.s.olay?.({ tur: 'mesaj', istemciId });
  }

  // ---- Görev ODA-8e: işaret ve çizim ----

  /** Oynanan haritanın çizgileri (eskiden yeniye). */
  cizimler(): readonly Cizgi[] {
    const a = this.haritaAnahtari;
    return a ? this.cizgiler.filter((c) => c.haritaAnahtari === a) : [];
  }

  /** Oyuncular çizip işaretleyebilir mi (Game Master her zaman). */
  get oyuncularCizebilir(): boolean { return this.cizimOyuncu; }

  /** "Oyuncular çizebilir" anahtarı (kapalıyken oyuncunun işareti ve çizgisi alınmaz; var olanlar kalır). */
  cizimOyuncularAyarla(acik: boolean): void {
    if (this.cizimOyuncu === acik) return;
    this.cizimOyuncu = acik;
    this.cizimGozden(true);
    this.s.olay?.({ tur: 'cizim' });
  }

  /** Game Master'ın işareti. */
  isaretKoy(x: number, y: number, renk: number): Isaret | null {
    return this.isaretKaydet({ istemciId: this.s.hostId, ad: this.oda.gmAdi }, x, y, renk, true);
  }

  /** Game Master'ın çizgisi (hız sınırı yok). */
  cizimEkle(girdi: CizgiGirdisi): Cizgi | null { return this.cizimKaydet(this.s.hostId, girdi, true); }

  /** Game Master'ın silmesi (her çizgi, `benimkiler`: kendi çizgileri, `hepsi`). */
  cizimSil(hedef: CizimSilHedefi): string[] { return this.cizimSilKaydet(this.s.hostId, hedef, true); }

  private isaretKaydet(kimden: { istemciId: string; ad: string }, x: number, y: number, renk: number, gm: boolean): Isaret | null {
    if (!this.haritaAnahtari) return null;
    if (!gm) {
      const kova = kovaGec(this.isaretZamani.get(kimden.istemciId) ?? [], (this.s.simdi ?? Date.now)(), 1000, ISARET_SANIYEDE);
      if (!kova) return null;
      this.isaretZamani.set(kimden.istemciId, kova);
    }
    const isaret: Isaret = { kimden: kimden.istemciId, ad: kimden.ad, x, y, renk };
    this.gonder({ t: 'isaret_goster', isaret });
    this.s.olay?.({ tur: 'isaret', isaret });
    return isaret;
  }

  private cizimKaydet(kimden: string, girdi: CizgiGirdisi, gm: boolean): Cizgi | null {
    const anahtar = this.haritaAnahtari;
    if (!anahtar || this.asama === 'bitti' || !cizgiGirdisiMi(girdi)) return null;
    if (!gm) {
      const kova = kovaGec(this.cizimZamani.get(kimden) ?? [], (this.s.simdi ?? Date.now)(), 60_000, CIZGI_DAKIKADA);
      if (!kova) return null;
      this.cizimZamani.set(kimden, kova);
    }
    const c: Cizgi = { id: `c${++this.cizimSayaci}`, kimden, haritaAnahtari: anahtar, noktalar: [...girdi.noktalar], renk: girdi.renk, kalinlik: girdi.kalinlik, omur: girdi.omur };
    const r = cizgiEkle(this.cizgiler, c);
    this.cizgiler = r.liste;
    if (r.dusen.length) this.gonder({ t: 'cizim_silindi', idler: r.dusen });
    this.gonder({ t: 'cizim_eklendi', cizgi: c });
    this.s.olay?.({ tur: 'cizim' });
    return c;
  }

  private cizimSilKaydet(kimden: string, hedef: CizimSilHedefi, gm: boolean): string[] {
    const r = cizgiSil(this.cizgiler, hedef, kimden, gm);
    if (!r.silinen.length) return [];
    this.cizgiler = r.liste;
    this.gonder({ t: 'cizim_silindi', idler: r.silinen });
    this.s.olay?.({ tur: 'cizim' });
    return r.silinen;
  }

  /**
   * Savaş ilerledi: sıra değiştiyse `tur` ömürlü çizgiler, savaş bittiyse hepsi silinir; oynanan harita değiştiyse
   * (ya da `zorla`) herkese o haritanın çizgileri.
   */
  private cizimGozden(zorla = false): void {
    const sira = siraAnahtari(this.durumu);
    if (this.asama === 'bitti' && this.cizgiler.length) this.cizimSilKaydet(this.s.hostId, 'hepsi', true);
    else if (sira !== this.sonSira) {
      const tur = this.cizgiler.filter((c) => c.omur === 'tur').map((c) => c.id);
      if (tur.length) {
        this.cizgiler = this.cizgiler.filter((c) => c.omur !== 'tur');
        this.gonder({ t: 'cizim_silindi', idler: tur });
        this.s.olay?.({ tur: 'cizim' });
      }
    }
    this.sonSira = sira;
    const anahtar = this.haritaAnahtari;
    if (!zorla && anahtar === this.sonCizimHaritasi) return;
    this.sonCizimHaritasi = anahtar;
    this.gonder({ t: 'cizim_durum', haritaAnahtari: anahtar, cizgiler: [...this.cizimler()], oyuncular: this.cizimOyuncu });
    this.s.olay?.({ tur: 'cizim' });
  }

  /** Katılan/dönen üyeye oynanan haritanın çizgileri. */
  private cizimYolla(istemciId: string): void {
    const anahtar = this.haritaAnahtari;
    if (anahtar || !this.cizimOyuncu) this.gonder({ t: 'cizim_durum', haritaAnahtari: anahtar, cizgiler: [...this.cizimler()], oyuncular: this.cizimOyuncu }, istemciId);
  }

  /** Üyenin işaret ve çizgisi alınır mı (izleyici, susturulan ve anahtar kapalıyken değil). */
  private cizebilir(u: HostUye): boolean {
    return this.cizimOyuncu && u.rol !== 'izleyici' && !this.susturulan.has(u.istemciId);
  }

  /** Görev ODA-5: onay bekleyen katılımlar. */
  katilimIstekleri(): Array<{ istemciId: string; ad: string }> {
    return [...this.bekleyenKatilim.entries()].map(([istemciId, x]) => ({ istemciId, ad: x.ad }));
  }

  /** Görev ODA-5: Game Master bekleyen katılımı kabul eder ya da reddeder (`red{onay}`). */
  katilimKarar(istemciId: string, kabul: boolean): void {
    const x = this.bekleyenKatilim.get(istemciId);
    if (!x) return;
    this.bekleyenKatilim.delete(istemciId);
    if (kabul) this.katilim(istemciId, x.m, x.bag, true, x.oyuncuId ?? null);
    else this.reddet(istemciId, { t: 'red', neden: 'onay' }, x.bag);
    this.s.olay?.({ tur: 'katilim' });
  }

  /** Katılım onayını aç/kapa; kapatınca bekleyenler kabul edilir. */
  katilimOnayiAyarla(acik: boolean): void {
    this.katilimOnayi = acik;
    if (!acik) for (const id of [...this.bekleyenKatilim.keys()]) this.katilimKarar(id, true);
    this.s.olay?.({ tur: 'katilim' });
  }

  /** Görev ODA-8f: odanın kampanyası (Game Master değiştirdi: oyuncu engellendi, kampanya bağlandı/kaldırıldı). */
  get kampanyaId(): string | null { return this.kampanya?.id ?? null; }
  kampanyaAyarla(k: HostKampanya | null): void {
    const degisti = (this.kampanya?.id ?? null) !== (k?.id ?? null);
    this.kampanya = k;
    // Görev ODA-8f-2: başka kampanya (ya da kampanyasız): notlar o kampanyanınki, herkese yeniden.
    if (degisti) {
      this.notlar = [...(k?.notlar ?? [])];
      this.gonder({ t: 'notlar', notlar: k ? oyuncuNotlari(this.notlar) : null });
      this.s.olay?.({ tur: 'not', notlar: this.notlar });
    }
    // Onay bekleyen engelli oyuncu reddedilir.
    for (const [id, x] of [...this.bekleyenKatilim]) if (x.oyuncuId && this.engelli(x.oyuncuId)) this.katilimKarar(id, false);
  }

  // ---- HIZALANMA-DUZENLE: oda üyeliği ----

  uyelikler(): readonly UyelikKaydi[] { return this.defter; }
  /** Kampanya bağlandı ya da içe aktarıldı: defteri birleştir. */
  uyelikEkle(d: readonly UyelikKaydi[]): void { this.defterYaz(uyelikBirlestir(this.defter, d)); }

  /** "Odadan at": üye çıkar, karakterlerinin üyeliği biter. Bağlıysa hemen, kopuksa sonraki bağlantısında öğrenir. */
  at(istemciId: string): boolean {
    const u = this.uyeler.get(istemciId);
    if (!u) return false;
    const nolar = this.defter.filter((x) => !x.atildi && (x.uyeId === istemciId || u.kopyalar.has(x.karakterId)
      || (!!u.oyuncuId && x.oyuncuId === u.oyuncuId && !this.uyeler.has(x.uyeId)))).map((x) => x.no);
    if (u.bagli) this.gonder({ t: 'red', neden: 'atildi', ...(nolar.length ? { bitenler: nolar.slice(0, UYELIK_KANIT_AZAMI) } : {}) }, istemciId);
    for (const i of this.acikIstemler()) if (i.istemciId === istemciId) this.istemKapat(i.istekId);
    this.uyeler.delete(istemciId);
    for (const m of [this.ozel, this.okunmadi, this.yanitZamani, this.sonuclar, this.yetkisiz, this.notZamani]) m.delete(istemciId);
    this.susturulan.delete(istemciId);
    this.defterYaz(uyelikBitir(this.defter, new Set(nolar), this.saat(), u.bagli));
    for (const id of u.kopyalar.keys()) { this.yzKarakterler.delete(id); this.s.olay?.({ tur: 'karakter_gitti', istemciId, karakterId: id }); }
    this.durumYay();
    return true;
  }

  /** Verilen üyelikleri bitirir (odada üyesi varsa üye de çıkar). */
  uyelikleriBitir(nolar: readonly string[]): void {
    const n = new Set(nolar);
    for (const u of [...this.uyeler.values()]) if (this.defter.some((x) => n.has(x.no) && !x.atildi && (x.uyeId === u.istemciId || u.kopyalar.has(x.karakterId)))) this.at(u.istemciId);
    this.defterYaz(uyelikBitir(this.defter, n, this.saat()));
  }

  /** "Kampanyayı bitir": bütün üyeler atılır. */
  hepsiniAt(): void {
    for (const id of [...this.uyeler.keys()]) this.at(id);
    this.uyelikleriBitir(surenUyelikler(this.defter).map((x) => x.no));
  }

  private defterYaz(d: UyelikKaydi[]): void {
    if (kanonikJson(d) === kanonikJson(this.defter)) return;
    this.defter = uyelikKirp(d);
    this.s.olay?.({ tur: 'uyelik', uyelikler: this.defter });
  }

  /** Karakterin bu odadaki süren üyeliği (yoksa yenisi); kopyaya yalnız bu odanınki yazılır, `karakter_degisti` ile oyuncunun kaydına gider. */
  private gecis(k: SavedCharacter): SavedCharacter { return this.s.kopyaGecisi?.(k) ?? k; }

  private uyelikVer(u: HostUye, gelen0: SavedCharacter): SavedCharacter {
    const gelen = this.gecis(gelen0);
    const oda = this.s.odaId;
    if (!oda) return gelen;
    const eski = this.defter.find((x) => !x.atildi && x.karakterId === gelen.id && (uyelikleriOf(gelen).some((y) => y.no === x.no) || x.uyeId === u.istemciId || (!!u.oyuncuId && x.oyuncuId === u.oyuncuId)));
    // Çekilmiş ya da oda kapanınca silinmiş kopya yeniden geliyor: Alignment odadaki son değerden (başka odada değiştirilmiş olabilir).
    const hizalanma = eski?.deger && this.s.hizalanmaKilidi?.(degerKarakteri(gelen, eski.deger), gelen);
    const kopya = kadroKarakteri(hizalanma ? { ...gelen, hizalanma } : gelen, eski, this.saat()), deger = uyelikDegeri(kopya);
    const kayit: UyelikKaydi = kadroIsle({
      ...(eski ?? { no: anahtarUret(this.s.rng), karakterId: kopya.id, zaman: this.saat() }), karakterAd: kopya.sheet.name, uyeId: u.istemciId, uyeAd: u.ad, ...(u.oyuncuId ? { oyuncuId: u.oyuncuId } : {}),
      ...(deger ? { deger } : {}),
    }, kopya);
    this.defterYaz([...this.defter.filter((x) => x.no !== kayit.no), kayit]);
    return uyelikYaz(kopya, [{ oda, no: kayit.no, ad: this.oda.ad }]);
  }

  /** Üyenin gönderdiği kâğıtta üyelik, kadro durumu, yoldaş izni, düdükler ve kilitli hizalanma odadakinden (yalnız Game Master değiştirir); ölü kâğıt salt okunur. */
  private uyeKilidi(simdiki: SavedCharacter, gelen0: SavedCharacter): SavedCharacter {
    if (simdiki.status?.dead) return simdiki;
    const gelen = kadroYaz(dudukKilidi(simdiki, gelen0), simdiki.kadro === 'yedek' || !!gelen0.status?.dead);
    const { uyelikler: _u, hizalanma: _h, ...r } = gelen;
    const uyelikler = uyelikleriOf(simdiki);
    const hizalanma = uyelikler.length && this.s.hizalanmaKilidi ? this.s.hizalanmaKilidi(simdiki, gelen) : gelen.hizalanma;
    return uyelikYaz<SavedCharacter>({ ...r, ...(hizalanma ? { hizalanma } : {}) }, uyelikler);
  }

  // ---- Görev ODA-8f-2: kampanya notları ----

  /** Bütün notlar (Game Master görür; eskiden yeniye). */
  notListesi(): readonly Not[] { return this.notlar; }

  /** Game Master notu yazar (her notu düzenler; eski sürüm denetimi yok: Game Master kazanır). Kampanyasız odada yok. */
  notYaz(girdi: NotGirdisi): Not | { hata: NotRedNedeni } {
    return this.notKaydet({ oyuncuId: null, ad: this.oda.gmAdi, gm: true }, girdi);
  }

  notSil(id: string): NotRedNedeni | null {
    return this.notSilKaydet({ oyuncuId: null, ad: this.oda.gmAdi, gm: true }, id);
  }

  private notKaydet(yazan: { oyuncuId: string | null; ad: string; gm: boolean }, girdi: NotGirdisi, tabanRev?: number, istekId?: string): Not | { hata: NotRedNedeni } {
    if (!this.kampanya) return { hata: 'yetki' };
    const simdi = (this.s.simdi ?? Date.now)();
    const r = notYaz(this.notlar, girdi, yazan, new Date(simdi).toISOString(), `n${simdi.toString(36)}-${(++this.notSayaci).toString(36)}`, tabanRev);
    if ('hata' in r) return r;
    this.notlar = r.notlar;
    if (r.not.gorunurluk === 'herkes') this.gonder({ t: 'not_degisti', not: r.not, ...(istekId ? { istekId } : {}) });
    else if (r.eski?.gorunurluk === 'herkes') this.gonder({ t: 'not_silindi', id: r.not.id });
    this.s.olay?.({ tur: 'not', notlar: this.notlar });
    return r.not;
  }

  private notSilKaydet(yazan: { oyuncuId: string | null; ad: string; gm: boolean }, id: string, istekId?: string): NotRedNedeni | null {
    if (!this.kampanya) return 'yetki';
    const r = notSil(this.notlar, id, yazan);
    if ('hata' in r) return r.hata;
    this.notlar = r.notlar;
    if (r.not.gorunurluk === 'herkes') this.gonder({ t: 'not_silindi', id, ...(istekId ? { istekId } : {}) });
    this.s.olay?.({ tur: 'not', notlar: this.notlar });
    return null;
  }

  /** Oyuncunun not isteği: kampanya kimliği olmalı, susturulmuş olmamalı, dakikada en çok `NOT_DAKIKADA`. */
  private notAl(u: HostUye, istekId: string, is: () => NotRedNedeni | null): void {
    let neden: NotRedNedeni | null;
    if (!u.oyuncuId || this.susturulan.has(u.istemciId) || !this.kampanya) neden = 'yetki';
    else {
      const kova = notHizi(this.notZamani.get(u.istemciId) ?? [], (this.s.simdi ?? Date.now)());
      if (!kova) neden = 'hiz';
      else { this.notZamani.set(u.istemciId, kova); neden = is(); }
    }
    if (neden) this.gonder({ t: 'not_red', istekId, neden }, u.istemciId);
  }

  private engelli(oyuncuId: string): boolean { return !!this.kampanya?.oyuncular.some((o) => o.oyuncuId === oyuncuId && o.engelli); }
  private bilinen(oyuncuId: string): boolean { return !!this.kampanya?.oyuncular.some((o) => o.oyuncuId === oyuncuId && !o.engelli); }

  // ---- iç ----

  private kilitli(): boolean { return this.asama === 'savas' || this.asama === 'kurulum'; }
  private saat(): string { return new Date((this.s.simdi ?? Date.now)()).toISOString(); }

  private surumBaslat(k: SavedCharacter, rev: number): void {
    this.revler.set(k.id, rev);
    this.gecmis.set(k.id, [{ rev, kopya: k }]);
  }

  /** Kopyanın yeni sürümü: geçmişe, üyeye, sahibine (`sonuc` hariç: o `karakter_sonuc` ile gider) ve GM'e. */
  private surumYaz(u: HostUye, kopya: SavedCharacter, kimden: string, alanlar: string[], cakisan?: string[]): number {
    const rev = this.karakterRev(kopya.id) + 1;
    this.revler.set(kopya.id, rev);
    const g = [...(this.gecmis.get(kopya.id) ?? []), { rev, kopya }];
    this.gecmis.set(kopya.id, g.slice(-KARAKTER_GECMIS));
    u.kopyalar.set(kopya.id, kopya);
    // HIZALANMA-DUZENLE, KADRO-YEDEK: odadaki son Alignment ve kadro durumu deftere (`defterYaz` aynıysa yazmaz).
    const deger = uyelikDegeri(kopya);
    this.defterYaz(this.defter.map((x) => (!x.atildi && uyelikleriOf(kopya).some((y) => y.no === x.no) ? kadroIsle({ ...x, ...(deger ? { deger } : {}) }, kopya) : x)));
    if (kimden !== 'sonuc') this.kopyaYolla(u, kopya.id, kimden, alanlar, cakisan);
    this.s.olay?.({ tur: 'karakter_degisti', istemciId: u.istemciId, kopya, rev, kimden });
    if (alanlar.some((x) => x === 'sheet.name' || x === 'sheet.level' || x === 'sheet.classId' || x === 'sheet.classes' || x === 'sheet')) this.durumYay();
    return rev;
  }

  private kopyaYolla(u: HostUye, karakterId: string, kimden: string, alanlar: string[], cakisan?: string[]): void {
    const kopya = u.kopyalar.get(karakterId);
    if (!kopya || !u.bagli) return;
    this.gonder({ t: 'karakter_degisti', karakterId, rev: this.karakterRev(karakterId), kopya, kimden, alanlar, ...(cakisan?.length ? { cakisan } : {}) }, u.istemciId);
  }

  /** Oyuncunun yaması: taban sürüm güncelse doğrudan, eskiyse üç yönlü birleştirme (çakışan alanda oda/GM kazanır). */
  private karakterDegistirAl(u: HostUye, karakterId: string, tabanRev: number, yama: Yama): void {
    const red = (neden: 'gecersiz' | 'kilitli' | 'eski' | 'yetki', ayrinti?: string) =>
      this.gonder({ t: 'karakter_red', karakterId, neden, ...(ayrinti ? { ayrinti } : {}) }, u.istemciId);
    const simdiki = u.kopyalar.get(karakterId);
    if (!simdiki) { red('yetki'); return; }
    if (this.kilitli()) { red('kilitli'); return; }
    const taban = this.gecmis.get(karakterId)?.find((x) => x.rev === tabanRev)?.kopya;
    // Taban artık geçmişte yok: güncel kopya gider, istemci onun üstüne yeniden kurar.
    if (!taban) { red('eski'); this.kopyaYolla(u, karakterId, 'oda', []); return; }
    const oyuncu = { ...yamaUygula(taban, yama), id: karakterId };
    const b = tabanRev === this.karakterRev(karakterId) ? { sonuc: oyuncu, cakisan: [] } : ucYonluBirlestir(taban, simdiki, oyuncu);
    b.sonuc = this.uyeKilidi(simdiki, b.sonuc);
    const fark = karakterFarki(simdiki, b.sonuc);
    if (!fark.length) { this.kopyaYolla(u, karakterId, u.istemciId, [], b.cakisan); return; }
    const sorun = this.s.karakterSorunlari;
    if (sorun) {
      const once = new Set(sorun(simdiki));
      const yeni = sorun(b.sonuc).filter((x) => !once.has(x));
      if (yeni.length) { red('gecersiz', yeni[0]); return; }
    }
    this.surumYaz(u, b.sonuc, u.istemciId, yamaAlanlari(fark), b.cakisan);
  }

  private ozelEkle(istemciId: string, k: OzelKayit): void {
    const l = [...(this.ozel.get(istemciId) ?? []), k];
    this.ozel.set(istemciId, l.slice(-OZEL_KAYIT_AZAMI));
  }

  private ozelYolla(istemciId: string, k: OzelKayit): void {
    this.gonder({ t: 'ozel_mesaj', id: k.id, metin: k.metin, zaman: k.zaman, ...(k.herkese ? { herkese: k.herkese } : {}) }, istemciId);
  }

  private ozelYanitAl(u: HostUye, id: string, metin: string): void {
    if (this.susturulan.has(u.istemciId)) return;
    const simdi = (this.s.simdi ?? Date.now)();
    const z = (this.yanitZamani.get(u.istemciId) ?? []).filter((x) => simdi - x < 60_000);
    if (z.length >= OZEL_YANIT_DAKIKA || this.mesajlar(u.istemciId).some((x) => x.id === id)) { this.bozuk++; return; }
    z.push(simdi);
    this.yanitZamani.set(u.istemciId, z);
    this.ozelEkle(u.istemciId, { id, yon: 'oyuncu', metin: metin.trim(), zaman: this.saat() });
    this.okunmadi.set(u.istemciId, this.okunmamis(u.istemciId) + 1);
    this.s.olay?.({ tur: 'mesaj', istemciId: u.istemciId });
  }

  private gonder(m: HostMesaji, kime?: string, bag?: string): void {
    if (!this.kapali) this.s.transport.gonder(m, kime, bag);
  }

  private durumYay(): void {
    this.gonder({ t: 'oda_durumu', ...this.odaOzeti() });
    this.s.olay?.({ tur: 'uyeler' });
  }

  private anlikGonder(kime: string): void {
    if (!this.log.length) { this.gonder({ t: 'anlik', donem: this.donem, tabanSeq: 0, olaylar: [] }, kime); return; }
    if (this.taban && this.gunlukBoyutu() > (this.s.anlikEsik ?? 2_000_000)) {
      this.gonder({ t: 'anlik', donem: this.donem, tabanSeq: this.taban.seq, durum: this.taban.durum, olaylar: this.log.slice(this.taban.seq) }, kime);
      return;
    }
    this.gonder({ t: 'anlik', donem: this.donem, tabanSeq: 0, olaylar: [...this.log] }, kime);
  }

  private baglanti(d: BaglantiDurumu): void {
    if (d.tur === 'koptu' && !this.kapali) { this.s.olay?.({ tur: 'koptu', neden: d.neden }); return; }
    if (d.tur !== 'uye_gitti') return;
    const u = this.uyeler.get(d.istemciId);
    if (!u || !u.bagli) return;
    u.bagli = false;
    this.gonder({ t: 'uye_durumu', istemciId: u.istemciId, bagli: false, ...(u.karar ? { karar: u.karar } : {}) });
    this.s.olay?.({ tur: 'karar', istemciId: u.istemciId });
    this.durumYay();
  }

  private reddet(kime: string, m: HostMesaji & { t: 'red' }, bag?: string): void {
    this.gonder(m, kime, bag);
    this.s.olay?.({ tur: 'reddedildi', istemciId: kime, neden: m.neden, ...(m.eski ? { eski: m.eski } : {}) });
  }

  private al(z: Zarf): void {
    if (this.kapali || z.kimden === this.s.hostId) return;
    if (!mesajMi(z.m) || !istemciMesajiMi(z.m)) { this.bozuk++; return; }
    const m: IstemciMesaji = z.m;
    if (m.t === 'katil') { this.katilim(z.kimden, m, z.bag); return; }
    const u = this.uyeler.get(z.kimden);
    if (!u) { this.bozuk++; return; }
    if (!u.bagli) { u.bagli = true; this.s.olay?.({ tur: 'karar', istemciId: u.istemciId }); this.durumYay(); this.kararlariGozden(); }
    switch (m.t) {
      case 'karakter_gonder': this.karakterAl(u, m.kopya); return;
      case 'karakter_geri_al':
        if (u.kopyalar.delete(m.karakterId)) { this.s.olay?.({ tur: 'karakter_gitti', istemciId: u.istemciId, karakterId: m.karakterId }); this.durumYay(); }
        return;
      case 'yakala':
        if (m.sonSeq < 0 || m.sonSeq > this.log.length) this.anlikGonder(u.istemciId);
        else if (m.sonSeq < this.log.length) this.gonder({ t: 'olaylar', donem: this.donem, ilkSeq: m.sonSeq, olaylar: this.log.slice(m.sonSeq) }, u.istemciId);
        else this.ozetGonder(u.istemciId);
        return;
      case 'ayril':
        // HIZALANMA-DUZENLE: karakteri üye olan oyuncu odadan ayrılamaz; yalnız bağlantısı kopar.
        if (surenUyelikler(this.defter).some((x) => x.uyeId === u.istemciId)) { this.baglanti({ tur: 'uye_gitti', istemciId: u.istemciId }); return; }
        this.uyeler.delete(u.istemciId);
        for (const id of u.kopyalar.keys()) this.s.olay?.({ tur: 'karakter_gitti', istemciId: u.istemciId, karakterId: id });
        this.durumYay();
        return;
      case 'komut': this.komutAl(u, m.istekId, m.cmd); return;
      case 'karakter_degistir': this.karakterDegistirAl(u, m.karakterId, m.tabanRev, m.yama); return;
      case 'ozel_yanit': this.ozelYanitAl(u, m.id, m.metin); return;
      case 'zar_at': {
        const r = this.zarKaydet({ istemciId: u.istemciId, ad: u.ad }, m.istekId, m.ifade, m.gorunurluk, m.etiket);
        if ('hata' in r) this.gonder({ t: 'zar_red', istekId: m.istekId, neden: r.hata }, u.istemciId);
        return;
      }
      case 'not_yaz': {
        const yazan = { oyuncuId: u.oyuncuId ?? null, ad: u.ad, gm: false };
        this.notAl(u, m.istekId, () => { const r = this.notKaydet(yazan, m.not, m.tabanRev, m.istekId); return 'hata' in r ? r.hata : null; });
        return;
      }
      case 'not_sil':
        this.notAl(u, m.istekId, () => this.notSilKaydet({ oyuncuId: u.oyuncuId ?? null, ad: u.ad, gm: false }, m.id, m.istekId));
        return;
      case 'isaret':
        if (!this.cizebilir(u) || !this.isaretKaydet({ istemciId: u.istemciId, ad: u.ad }, m.x, m.y, m.renk, false)) this.bozuk++;
        return;
      case 'cizim_ekle':
        if (!this.cizebilir(u) || !this.cizimKaydet(u.istemciId, m.cizgi, false)) this.bozuk++;
        return;
      case 'cizim_sil':
        // Oyuncu kendi çizgilerini anahtar kapalıyken de siler; `hepsi` yalnız Game Master'da.
        if (u.rol === 'izleyici' || m.hedef === 'hepsi') { this.bozuk++; return; }
        this.cizimSilKaydet(u.istemciId, m.hedef, false);
        return;
      case 'ozel_alindi': {
        const k = this.mesajlar(u.istemciId).find((x) => x.id === m.id && x.yon === 'gm');
        if (k && !k.alindi) { k.alindi = true; this.s.olay?.({ tur: 'mesaj', istemciId: u.istemciId }); }
        return;
      }
      case 'zar_cevap': {
        const i = this.istemler.get(m.istekId);
        if (!i || i.istemciId !== u.istemciId || i.tur !== 'zar') { this.bozuk++; return; }
        const req = i.istek as DiceRequest;
        const ok = m.degerler && m.degerler.length === req.count && m.degerler.every((v) => Number.isInteger(v) && v >= 1 && v <= req.sides);
        this.istemKapat(m.istekId, m.otomatik || !ok ? null : m.degerler);
        return;
      }
      case 'tepki_cevap': {
        const i = this.istemler.get(m.istekId);
        if (!i || i.istemciId !== u.istemciId || i.tur !== 'tepki') { this.bozuk++; return; }
        const c = m.cevap as { option?: unknown; choice?: unknown } | null;
        const gecerli = c === null || (typeof c === 'object' && typeof c.option === 'string' && (c.choice === undefined || typeof c.choice === 'string'));
        this.istemKapat(m.istekId, gecerli ? (c === null ? null : { option: c.option as string, ...(typeof c.choice === 'string' ? { choice: c.choice } : {}) }) : undefined);
        return;
      }
      default:
        return; // nabız
    }
  }

  private komutAl(u: HostUye, istekId: string, cmd: Command): void {
    const son = (u.istekler ??= []);
    if (son.includes(istekId)) return; // çift gönderim: bir kez çalışır
    son.push(istekId);
    if (son.length > 64) son.shift();
    const red = (neden: 'yetki' | 'gecersiz' | 'bekle' | 'izleyici', hata: string) => this.gonder({ t: 'komut_red', istekId, neden, hata }, u.istemciId);
    const y = komutYetkisi(this.durumu, cmd, { rol: u.rol, karakterler: new Set(u.kopyalar.keys()) }, this.yzKarakterler);
    if (!y.ok) {
      if (y.neden === 'yetki') {
        const n = (this.yetkisiz.get(u.istemciId) ?? 0) + 1;
        this.yetkisiz.set(u.istemciId, n);
        if (n === 20) this.s.olay?.({ tur: 'yetkisiz', istemciId: u.istemciId, sayi: n });
      }
      red(y.neden, y.hata);
      return;
    }
    if (!this.yurutucu) { red('bekle', 'savaş ekranı açık değil'); return; }
    this.yurutucu({ istemciId: u.istemciId, istekId, cmd, ctx: y.ctx, ownerId: y.ownerId });
  }

  private katilim(kimden: string, m: IstemciMesaji & { t: 'katil' }, bag?: string, onaylandi = false, kanitli?: string | null): void {
    if (m.istemciId !== kimden) { this.bozuk++; return; }
    const fark = surumUyusmazligi(this.s.surum, m);
    if (fark) { this.reddet(kimden, { t: 'red', neden: 'surum', ayrinti: fark, eski: eskiSayfa(this.s.surum, m) }, bag); return; }
    // HIZALANMA-DUZENLE: kopukken atılmış oyuncu önce bunu öğrenir (kilit açılır); isterse yeniden katılır.
    const nolar = new Set(m.uyelikler ?? []);
    const bitenler = this.defter.filter((x) => x.atildi && nolar.has(x.no)).map((x) => x.no);
    if (bitenler.length) {
      this.reddet(kimden, { t: 'red', neden: 'atildi', bitenler }, bag);
      this.defterYaz(uyelikBitir(this.defter, new Set(bitenler), this.saat(), true));
      return;
    }
    const uyeligi = surenUyelikler(this.defter).filter((x) => nolar.has(x.no));
    let eski = this.uyeler.get(kimden);
    if (eski && m.anahtar !== eski.anahtar) { this.reddet(kimden, { t: 'red', neden: 'anahtar' }, bag); return; }
    // Görev ODA-8f: kampanyalı odada yeni üye önce kimliğini kanıtlar (onaydan önce): host `kampanya_sor` yollar, oyuncu
    // `katil`'i kanıtla yeniden yollar. Kanıt yoksa ya da başka kampanyanınsa kimliksiz (yeni) sayılır.
    let oyuncuId: string | null = kanitli ?? null;
    if (!eski && this.kampanya && kanitli === undefined) {
      if (m.kampanyaId === undefined) { this.gonder({ t: 'kampanya_sor', kampanyaId: this.kampanya.id }, kimden, bag); return; }
      oyuncuId = m.kampanyaId === this.kampanya.id && m.kampanyaSir ? oyuncuKimligi(m.kampanyaSir) : null;
    }
    if (!eski && oyuncuId && this.engelli(oyuncuId)) { this.reddet(kimden, { t: 'red', neden: 'onay' }, bag); return; }
    // Görev ODA-5 (madde 7): yeni üye onay bekler (aynı kimliğin yeni denemesi eskisinin yerini alır). Görev ODA-8f: kampanyanın
    // bilinen oyuncusu onaysız girer.
    if (!eski && this.katilimOnayi && !onaylandi && !uyeligi.length && !(oyuncuId && this.bilinen(oyuncuId))) {
      this.bekleyenKatilim.set(kimden, { ad: m.ad.trim().slice(0, 40) || '?', m, ...(bag ? { bag } : {}), ...(oyuncuId ? { oyuncuId } : {}) });
      this.gonder({ t: 'onay_bekle' }, kimden, bag);
      this.s.olay?.({ tur: 'katilim' });
      return;
    }
    // Görev ODA-8f: aynı oyuncunun kopuk eski üyeliği (sekme kapandı, anahtar kayboldu) yeni bağlantıya geçer: kopyalar,
    // rol, karar, mesajlar ve açık istemler onunla gelir (savaşta karakterin sahibi `ownerId`, üye kimliği değil).
    // HIZALANMA-DUZENLE: üyelik numarası da kimliktir (kampanyasız oda, uygulama kapanıp açıldı).
    const devraldi = !eski ? (oyuncuId ? this.devral((x) => x.oyuncuId === oyuncuId, kimden) : null)
      ?? (uyeligi.length ? this.devral((x) => uyeligi.some((k) => k.uyeId === x.istemciId || x.kopyalar.has(k.karakterId)), kimden) : null) : null;
    if (devraldi) eski = this.uyeler.get(kimden);
    const ad = m.ad.trim().slice(0, 40) || '?';
    const u: HostUye = eski
      ? { ...eski, ad, bagli: true, ...(devraldi ? { anahtar: anahtarUret(this.s.rng) } : {}) }
      : { istemciId: kimden, ad, anahtar: anahtarUret(this.s.rng), rol: this.asama === 'savas' ? 'izleyici' : 'oyuncu', bagli: true, kopyalar: new Map(), ...(oyuncuId ? { oyuncuId } : {}) };
    if (eski && eski.rol === 'izleyici' && u.kopyalar.size === 0 && this.asama !== 'savas') u.rol = 'oyuncu';
    this.uyeler.set(kimden, u);
    if (uyeligi.length) this.defterYaz(this.defter.map((x) => (uyeligi.some((k) => k.no === x.no) && !this.uyeler.get(x.uyeId)?.bagli ? { ...x, uyeId: kimden, uyeAd: ad, ...(u.oyuncuId ? { oyuncuId: u.oyuncuId } : {}) } : x)));
    // Görev ODA-8f: bilinen oyuncunun son oturumdaki kopyaları (lobide; savaş ve kurulumda değil) kaldığı yerden sürer.
    const sureler = !eski && oyuncuId && this.bilinen(oyuncuId) ? this.kampanyaKopyalari(u, oyuncuId) : [];
    if (oyuncuId && (!eski || devraldi)) this.s.olay?.({ tur: 'kampanya_oyuncu', istemciId: kimden, oyuncuId, bilinen: !!devraldi || this.bilinen(oyuncuId), ...(devraldi ? { devraldi } : {}) });
    this.gonder({ t: 'kabul', istemciId: kimden, anahtar: u.anahtar, rol: u.rol, karakterler: [...u.kopyalar.keys()] }, kimden, bag);
    // Yeniden bağlanana açık istemleri yeniden gönder.
    for (const i of this.istemler.values()) {
      if (i.istemciId !== kimden) continue;
      if (i.tur === 'zar') this.gonder({ t: 'zar_iste', istekId: i.istekId, istek: i.istek }, kimden);
      else this.gonder({ t: 'tepki_sor', istekId: i.istekId, istek: i.istek, sureMs: 20_000 }, kimden);
    }
    this.durumYay();
    if (eski) { this.s.olay?.({ tur: 'karar', istemciId: kimden }); this.kararlariGozden(); }
    // Görev ODA-4: yeniden bağlanan aynı dönemin öneki elindeyse yalnız eksik olaylar; değilse tam anlık.
    const son = m.sonSeq;
    if (eski && m.donem === this.donem && son !== undefined && son >= 0 && son <= this.log.length && this.log.length) {
      if (son < this.log.length) this.gonder({ t: 'olaylar', donem: this.donem, ilkSeq: son, olaylar: this.log.slice(son) }, kimden);
      else this.ozetGonder(kimden);
    } else if (this.log.length || eski) this.anlikGonder(kimden);
    this.sonucYolla(kimden);
    // Görev ODA-6a: dönen üyeye kopyalarının güncel hâli (kopukken GM değiştirmiş olabilir; istemci kendi değişikliğini birleştirir).
    // Görev ODA-8f: kampanyadan süren kopyalar da (oyuncunun cihazında asıl karaktere yazılır).
    if (eski) for (const [id, k] of [...u.kopyalar]) {
      // HIZALANMA-DUZENLE: üyelik numarası olmayan (eski) kopya numarasını alır.
      if (this.s.odaId && !uyelikleriOf(k).length) this.surumYaz(u, this.uyelikVer(u, k), 'oda', []);
      else this.kopyaYolla(u, id, 'oda', []);
    }
    for (const id of sureler) this.kopyaYolla(u, id, 'oda', []);
    // Görev ODA-6b: ulaşmamış özel mesajlar.
    for (const k of this.mesajlar(kimden)) if (k.yon === 'gm' && !k.alindi) this.ozelYolla(kimden, k);
    // Görev ODA-8c: görebildiği masa zarları.
    this.zarGecmisiYolla(kimden);
    // Görev ODA-8d: oynanan haritanın sisi.
    this.sisYolla(kimden);
    // Görev ODA-8e: oynanan haritanın çizgileri.
    this.cizimYolla(kimden);
    // Görev ODA-8f-2: kampanya notları (yalnız `herkes`; kampanyasız odada null).
    this.gonder({ t: 'notlar', notlar: this.kampanya ? oyuncuNotlari(this.notlar) : null }, kimden);
  }

  /**
   * Görev ODA-8f: aynı oyuncu kimliğinin kopuk eski üyeliğini `yeniId`'ye taşır (bağlı eski üye varsa taşımaz: iki sekme
   * iki üye). Taşındıysa eski istemci kimliği döner.
   */
  private devral(mi: (x: HostUye) => boolean, yeniId: string): string | null {
    const eski = [...this.uyeler.values()].find((x) => x.istemciId !== yeniId && mi(x));
    if (!eski || eski.bagli) return null;
    const id = eski.istemciId;
    this.uyeler.delete(id);
    this.uyeler.set(yeniId, { ...eski, istemciId: yeniId });
    const tasi = <V>(m: Map<string, V>) => { const v = m.get(id); if (v !== undefined) { m.delete(id); m.set(yeniId, v); } };
    tasi(this.ozel); tasi(this.okunmadi); tasi(this.yanitZamani); tasi(this.sonuclar); tasi(this.yetkisiz); tasi(this.notZamani);
    if (this.susturulan.delete(id)) this.susturulan.add(yeniId);
    for (const i of this.istemler.values()) if (i.istemciId === id) i.istemciId = yeniId;
    this.defterYaz(this.defter.map((x) => (x.uyeId === id ? { ...x, uyeId: yeniId } : x)));
    this.cizgiler = this.cizgiler.map((c) => (c.kimden === id ? { ...c, kimden: yeniId } : c));
    return id;
  }

  /** Görev ODA-8f: bilinen oyuncunun kampanyadaki son kopyaları üyeye (lobide; kabul kancası ve kimlik çakışması denetlenir). */
  private kampanyaKopyalari(u: HostUye, oyuncuId: string): string[] {
    if (this.kilitli()) return [];
    const kayit = this.kampanya?.oyuncular.find((o) => o.oyuncuId === oyuncuId);
    const out: string[] = [];
    for (const kopya0 of kayit?.kopyalar ?? []) {
      if (uyelikleriOf(kopya0).some((u) => this.defter.some((x) => x.no === u.no && x.atildi))) continue;
      if ([...this.uyeler.values()].some((x) => x.kopyalar.has(kopya0.id))) continue;
      if (this.s.karakterKabul?.(u.istemciId, kopya0, this.asama)) continue;
      const kopya = this.uyelikVer(u, kopya0);
      u.kopyalar.set(kopya.id, kopya);
      this.surumBaslat(kopya, 0);
      this.s.olay?.({ tur: 'karakter_geldi', istemciId: u.istemciId, kopya });
      out.push(kopya.id);
    }
    return out;
  }

  private karakterAl(u: HostUye, gelen: SavedCharacter): void {
    let kopya = this.gecis(dudukNormal(gelen));
    const asama = this.asama;
    const red = asama === 'savas' || asama === 'kurulum' ? { neden: 'kilitli' as const } : this.s.karakterKabul?.(u.istemciId, kopya, asama) ?? null;
    if (red) { this.gonder({ t: 'karakter_red', karakterId: kopya.id, ...red }, u.istemciId); return; }
    // Başka üyenin aynı kimlikli kopyası varsa reddedilir (kimlik savaşta `ownerId`).
    if ([...this.uyeler.values()].some((x) => x !== u && x.kopyalar.has(kopya.id))) {
      this.gonder({ t: 'karakter_red', karakterId: kopya.id, neden: 'gecersiz', ayrinti: 'kimlik' }, u.istemciId);
      return;
    }
    if (u.rol === 'izleyici') u.rol = 'oyuncu';
    // Görev ODA-6a: ilk gönderim sürüm 0; aynı kopyanın yeniden gönderimi tam değişiklik (yeni sürüm).
    const eski = u.kopyalar.get(kopya.id);
    if (eski) {
      kopya = this.uyeKilidi(eski, kopya);
      const fark = karakterFarki(eski, kopya);
      if (fark.length) this.surumYaz(u, kopya, u.istemciId, yamaAlanlari(fark)); else this.kopyaYolla(u, kopya.id, u.istemciId, []);
      this.durumYay();
      return;
    }
    kopya = this.uyelikVer(u, kopya);
    u.kopyalar.set(kopya.id, kopya);
    this.surumBaslat(kopya, 0);
    this.kopyaYolla(u, kopya.id, u.istemciId, []);
    this.s.olay?.({ tur: 'karakter_geldi', istemciId: u.istemciId, kopya });
    this.durumYay();
  }
}
