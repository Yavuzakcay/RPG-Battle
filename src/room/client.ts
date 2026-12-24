/**
 * Görev ODA-1 (O1): oda istemcisi (oyuncu cihazı; ODA-TASARIM.md §1). Saf: React/DOM yok; bağlantı enjekte. İstemci
 * hiç olay üretmez: host'tan gelen olayları kendi reducer'ıyla uygular, durumu host'unkiyle bire bir aynıdır.
 *
 * - `sonrakiSeq`: `ilkSeq === sonrakiSeq` uygula; küçükse yinelenen kısmı atla; büyükse (boşluk) uygulama, `yakala` iste.
 * - `donem` farklı `olaylar`/`ozet` (host yeni savaş kurmuş, `anlik` kaybolmuş) → tam anlık (`yakala{-1}`).
 * - `ozet`: kendi durumunun özeti tutmazsa tam anlık ister (sayılır; farklı build ya da reducer hatası).
 */
import { applyEvents, replay } from '../battle/reduce';
import type { BattleEvent, BattleState, Command } from '../battle/types';
import type { DiceRequest } from '../rules/dice';
import type { ReactionAnswer, ReactionRequest } from '../rules/reactionChoice';
import type { SavedCharacter } from '../rules/builder';
import { kadroYaz } from '../rules/kadro';
import { uyelikYaz } from '../rules/odaUyeligi';
import { kanonikJson, ozet } from './hash';
import type { OzelKayit } from './host';
import { karakterFarki } from './karakter';
import { mesajMi, OZEL_MESAJ_AZAMI, type HostMesaji, type IstemciMesaji, type OdaOzeti, type RedNedeni, type SurumBilgisi } from './protocol';
import { gunlugeEkle, ZAR_GUNLUK_AZAMI, zarIfadesiCoz, etiketDuz, type ZarGorunurluk, type ZarKaydi, type ZarRedNedeni } from './masa/zar';
import { farkiUygula, type SisGorunumu } from './masa/sis';
import { cizgiGirdisiMi, type Cizgi, type CizgiGirdisi, type CizimSilHedefi, type Isaret } from './masa/cizim';
import { notGirdisiMi, type Not, type NotGirdisi, type NotRedNedeni } from './masa/notlar';
import { UYELIK_KANIT_AZAMI } from './masa/uyelik';
import { dinleyiciler, type BaglantiDurumu, type Rol, type RoomTransport, type Zarf } from './transport';

export type IstemciOlayi =
  | { tur: 'kabul'; anahtar: string; rol: Rol }
  | { tur: 'red'; neden: RedNedeni; ayrinti?: string; eski?: 'host' | 'istemci' | 'belirsiz'; bitenler?: string[] }
  /** Görev ODA-5: Game Master'ın katılım onayı bekleniyor. */
  | { tur: 'onay_bekle' }
  | { tur: 'oda' }
  /** Savaş durumu değişti. `sifirlandi`: anlık kuruldu (yeni oturum); değilse `yeni` olaylar eklendi. `gecmis`: yeniden bağlanınca yakalanan, kopukken olmuş olaylar. */
  | { tur: 'savas'; sifirlandi: boolean; yeni: BattleEvent[]; gecmis?: true }
  | { tur: 'karakter_red'; karakterId: string; neden: string; ayrinti?: string }
  | { tur: 'kapandi'; neden: string }
  /** Görev ODA-2: komut host'ta reddedildi. */
  | { tur: 'komut_red'; istekId: string; neden: string; hata?: string }
  | { tur: 'zar_iste'; istekId: string; istek: DiceRequest }
  | { tur: 'tepki_sor'; istekId: string; istek: ReactionRequest; sureMs: number }
  | { tur: 'istem_iptal'; istekId: string }
  | { tur: 'bekleniyor'; kim: string; neYi: 'zar' | 'tepki' }
  /** Görev ODA-4 (madde 8): savaş sonu karakter durumu. */
  | { tur: 'karakter_sonuc'; karakterId: string; durum: unknown; kimlik: string }
  /**
   * Görev ODA-6a: kopyanın odadaki hâli değişti. `onceki`: bu cihazın bildiği önceki oda hâli (ilk eşitlemede yok);
   * uygulama asıl karakteri `onceki` → `kopya` farkıyla günceller, kendi gönderilmemiş değişikliğini korur.
   */
  | { tur: 'karakter_degisti'; karakterId: string; onceki?: SavedCharacter; kopya: SavedCharacter; rev: number; kimden: string; alanlar: string[]; cakisan?: string[] }
  /** Görev ODA-6b: Game Master'dan özel mesaj geldi. */
  | { tur: 'ozel'; kayit: OzelKayit }
  /** Görev ODA-8c: masa zarı geldi (`yeni`: tek kayıt; geçmiş eşitlemesinde yok), ya da atış reddedildi. */
  | { tur: 'zar'; yeni?: ZarKaydi }
  | { tur: 'zar_red'; istekId: string; neden: ZarRedNedeni }
  /** Görev ODA-8d: oynanan haritanın sisi değişti (`sis` alanında). */
  | { tur: 'sis' }
  /** Görev ODA-8e: çizgiler ya da "oyuncular çizebilir" değişti; işaret geldi. */
  | { tur: 'cizim' }
  | { tur: 'isaret'; isaret: Isaret }
  /**
   * Görev ODA-8f-2: kampanya notları değişti (`notlar` alanında). `istekId`: bu cihazın isteği kabul edildi (`id`: yazılan
   * ya da silinen not); `red`: reddedildi.
   */
  | { tur: 'not'; istekId?: string; id?: string }
  | { tur: 'not_red'; istekId: string; neden: NotRedNedeni }
  | { tur: 'baglanti'; d: BaglantiDurumu };

export interface IstemciSecenek {
  transport: RoomTransport;
  kod: string;
  istemciId: string;
  ad: string;
  surum: SurumBilgisi;
  /** Önceki girişte host'un verdiği oturum anahtarı (yeniden giriş). */
  anahtar?: string;
  /** Tam günlükten durum kurma (varsayılan `replay`). */
  kur?: (events: BattleEvent[]) => BattleState;
  /** Özet tutmazlığı gibi tanı uyarıları. */
  uyar?: (metin: string) => void;
  /** Görev ODA-4: yeniden bağlanmada yeni bağlantı (verilmezse `yenidenBaglan` çalışmaz). */
  yeniBaglanti?: () => RoomTransport;
  /**
   * Görev ODA-8f: bu cihazın kampanya sırrı (`kampanyaSirri(cihazSırrı, kampanyaId)`); verilmezse ya da null dönerse
   * kampanyalı odaya kimliksiz (yeni oyuncu olarak) katılır.
   */
  kampanyaKaniti?: (kampanyaId: string) => string | null;
  /** HIZALANMA-DUZENLE: bu cihazdaki karakterlerin üyelik numaraları (katılımda gösterilir; atılmışsa host söyler). */
  uyelikler?: () => string[];
}

export class OdaIstemci {
  readonly kod: string;
  readonly istemciId: string;
  anahtar: string | undefined;
  rol: Rol | null = null;
  /** Katılımın son yanıtı: aktarıcı çok hızlıysa ekran abone olmadan gelir, ekran abone olunca buradan okur. */
  sonGiris: Extract<IstemciOlayi, { tur: 'kabul' | 'red' | 'onay_bekle' }> | null = null;
  oda: OdaOzeti | null = null;
  /** Görev ODA-8f: oda bir kampanyaya bağlıysa kimliği (host `kampanya_sor` yolladı). */
  kampanyaId: string | null = null;
  /** Savaş durumu (lobide null). */
  durum: BattleState | null = null;
  /** Yerel günlük: `taban` sıradan başlayan olaylar (tam günlükte taban 0). */
  olaylar: BattleEvent[] = [];
  taban = 0;
  donem = -1;
  /** Sayaçlar (test ve tanı). */
  readonly sayac = { bozuk: 0, yinelenen: 0, bosluk: 0, ozetTutmadi: 0, anlik: 0 };
  private bekleyen: number | null = null;
  /** `kabul`den sonraki ilk eşitleme yanıtı (`anlik`/`olaylar`/`ozet`) bekleniyor: `olaylar` ise kopukken olmuş geçmiştir. */
  private donus = false;
  private istekSayaci = 0;
  private s: IstemciSecenek;
  private readonly ol = dinleyiciler<IstemciOlayi>();
  private readonly cozucu: Array<() => void> = [];

  constructor(s: IstemciSecenek) {
    this.s = s;
    this.kod = s.kod;
    this.istemciId = s.istemciId;
    this.anahtar = s.anahtar;
  }

  get sonrakiSeq(): number { return this.taban + this.olaylar.length; }

  abone(fn: (o: IstemciOlayi) => void): () => void { return this.ol.ekle(fn); }

  /** Odaya bağlanır ve `katil` gönderir (oda yoksa bağdaştırıcının hatası fırlar). */
  async baglan(): Promise<void> {
    this.cozucu.push(this.s.transport.dinle((z) => this.al(z)), this.s.transport.durum((d) => this.ol.yay({ tur: 'baglanti', d })));
    try {
      await this.s.transport.katil(this.kod, { istemciId: this.istemciId, rol: 'oyuncu' });
    } catch (e) {
      this.cozucu.splice(0).forEach((f) => f());
      throw e;
    }
    this.katilGonder();
  }

  /**
   * Aynı bağlantı üstünden yeniden `katil` (anahtarla). Görev ODA-4: elinde savaş varsa `sonSeq` + `donem`: host aynı
   * dönemdeyse yalnız eksik olayları yollar.
   */
  katilGonder(kampanya?: { kampanyaId: string; kampanyaSir: string | null }): void {
    const uyelikler = this.s.uyelikler?.().slice(0, UYELIK_KANIT_AZAMI) ?? [];
    this.gonder({ t: 'katil', istemciId: this.istemciId, ad: this.s.ad, ...(this.anahtar ? { anahtar: this.anahtar } : {}), ...(this.durum ? { sonSeq: this.sonrakiSeq, donem: this.donem } : {}), ...this.s.surum, ...(kampanya ?? {}), ...(uyelikler.length ? { uyelikler } : {}) });
  }

  /**
   * Görev ODA-4: bağlantı koptu (host sayfası yenilendi, Wi-Fi gitti): yeni bağlantıyla aynı kimlik ve anahtarla yeniden
   * katılır; savaş durumu ve günlük elde kalır. Oda yoksa (host henüz dönmedi) false.
   */
  async yenidenBaglan(): Promise<boolean> {
    const yeni = this.s.yeniBaglanti?.();
    if (!yeni) return false;
    this.cozucu.splice(0).forEach((f) => f());
    try { await this.s.transport.ayril(); } catch { /* zaten kapalı */ }
    this.s = { ...this.s, transport: yeni };
    this.bekleyen = null;
    try {
      await this.baglan();
      return true;
    } catch {
      return false;
    }
  }

  /** Görev ODA-4 (madde 8): gönderilen kopyanın kanonik JSON'u (savaş sonucu dönünce asıl karakter değişmiş mi). */
  readonly gonderilen = new Map<string, string>();
  karakterGonder(kopya: SavedCharacter): void { this.gonderilen.set(kopya.id, kanonikJson(kopya)); this.gonder({ t: 'karakter_gonder', kopya: uyelikYaz(kopya, []) }); }

  /** Görev ODA-6a: kopyaların odadaki hâli ve sürümü (host'un son bildirdiği). */
  readonly kopyalar = new Map<string, { rev: number; kopya: SavedCharacter }>();
  /**
   * Görev ODA-6a: asıl karakter değişti: odadaki hâlinden farkı yama olarak gider (yoksa ya da kopya odada değilse
   * false). Odadaki hâl host'un yanıtıyla (`karakter_degisti`) güncellenir.
   */
  karakterDegistir(ch: SavedCharacter): boolean {
    const k = this.kopyalar.get(ch.id);
    if (!k) return false;
    // Üyelikleri ve kadro durumunu yalnız host verir; öbür odaların üyelikleri de bu odaya gitmez.
    const duz = (c: SavedCharacter) => uyelikYaz(kadroYaz(c, false), []);
    const yama = karakterFarki(duz(k.kopya), duz(ch));
    if (!yama.length) return false;
    this.gonderilen.set(ch.id, kanonikJson(ch));
    this.gonder({ t: 'karakter_degistir', karakterId: ch.id, tabanRev: k.rev, yama });
    return true;
  }

  /** Görev ODA-6b: Game Master'la yazışma (eskiden yeniye) ve okunmamış mesaj sayısı. */
  readonly ozelMesajlar: OzelKayit[] = [];
  okunmamis = 0;
  /**
   * Görev ODA-7 (Play kullanıcı içeriği): oyuncu Game Master'ın mesajlarını susturdu. Gelen mesaj yine alındı sayılır
   * (GM'e susturulduğu belli olmaz) ama saklanmaz ve bildirilmez.
   */
  susturuldu = false;
  private yanitSayaci = 0;
  /** Game Master'a yanıt (yalnız GM görür). Metin boş ya da uzunsa false. */
  ozelYanit(metin: string): boolean {
    const m = metin.trim();
    if (!m || m.length > OZEL_MESAJ_AZAMI) return false;
    const id = `${this.istemciId}-y${++this.yanitSayaci}-${Date.now().toString(36)}`;
    this.ozelMesajlar.push({ id, yon: 'oyuncu', metin: m, zaman: new Date().toISOString() });
    this.gonder({ t: 'ozel_yanit', id, metin: m });
    return true;
  }
  okundu(): void { this.okunmamis = 0; }

  /** Görev ODA-8d: oynanan haritanın sisi (yalnız açık altıgenler; null: sis yok). */
  sis: SisGorunumu | null = null;

  /** Görev ODA-8e: oynanan haritanın çizgileri, haritası ve oyuncuların çizip işaretleyebilmesi. */
  cizgiler: Cizgi[] = [];
  cizimHaritasi: string | null = null;
  cizimAcik = true;
  /** İşaret koy (dünya koordinatı; kendi işaretin de host'tan döner). */
  isaretKoy(x: number, y: number, renk: number): void { this.gonder({ t: 'isaret', x: Math.round(x), y: Math.round(y), renk }); }
  /** Bitmiş çizgiyi gönder (noktalar `nicemle` ile hazırlanmış olmalı); geçersizse gönderilmez. */
  cizimEkle(cizgi: CizgiGirdisi): boolean {
    if (!cizgiGirdisiMi(cizgi)) return false;
    this.gonder({ t: 'cizim_ekle', cizgi });
    return true;
  }
  /** Kendi çizgini (kimlik) ya da bütün çizgilerini (`benimkiler`) sil. */
  cizimSil(hedef: CizimSilHedefi): void { this.gonder({ t: 'cizim_sil', hedef }); }

  /** Görev ODA-8f-2: bu cihazın görünen adı (kendi notlarında). */
  get ad(): string { return this.s.ad; }

  /** Görev ODA-8f-2: odanın kampanya notları (yalnız `herkes`; null: kampanyasız oda ya da henüz gelmedi). */
  notlar: Not[] | null = null;
  private notSayaci = 0;
  private readonly notIstekleri = new Set<string>();
  /** Not yaz (kimliksiz girdi: yeni). Oyuncu yalnız `herkes` notu gönderir; `kendime` cihazda kalır (çağıran saklar). */
  notYaz(not: NotGirdisi, tabanRev?: number): { istekId: string } | { hata: NotRedNedeni } {
    if (!notGirdisiMi(not) || (!not.baslik.trim() && !not.metin.trim())) return { hata: 'gecersiz' };
    if (not.gorunurluk !== 'herkes') return { hata: 'yetki' };
    const istekId = this.notIstegi();
    this.gonder({ t: 'not_yaz', istekId, not, ...(tabanRev !== undefined ? { tabanRev } : {}) });
    return { istekId };
  }
  notSil(id: string): { istekId: string } {
    const istekId = this.notIstegi();
    this.gonder({ t: 'not_sil', istekId, id });
    return { istekId };
  }
  private notIstegi(): string {
    const id = `n${++this.notSayaci}-${Date.now().toString(36)}-${this.istemciId}`.slice(0, 64);
    this.notIstekleri.add(id);
    return id;
  }
  private notIstegiMi(istekId: string | undefined): string | undefined {
    return istekId && this.notIstekleri.delete(istekId) ? istekId : undefined;
  }

  /** Görev ODA-8c: masa zarı günlüğü (eskiden yeniye; yalnız görebildiklerin). */
  zarGunlugu: ZarKaydi[] = [];
  private zarSayaci = 0;
  /** Masa zarı at (host atar, sonuç `zar` olayıyla gelir). İfade/etiket bu cihazda da denetlenir: hatalıysa gönderilmez. */
  zarAt(ifade: string, gorunurluk: ZarGorunurluk, etiket?: string): { istekId: string } | { hata: ZarRedNedeni } {
    const z = zarIfadesiCoz(ifade);
    if ('hata' in z) return z;
    const e = etiketDuz(etiket);
    if (typeof e === 'object') return e;
    const istekId = `z${++this.zarSayaci}-${Date.now().toString(36)}`;
    this.gonder({ t: 'zar_at', istekId, ifade: z.metin, gorunurluk, ...(e ? { etiket: e } : {}) });
    return { istekId };
  }

  /** Görev ODA-2: kendi karakterinin komutu (host yetkiyi denetler, olaylar yayınla gelir). İstek kimliği döner. */
  komutGonder(cmd: Command): string {
    const istekId = `${this.istemciId}-${++this.istekSayaci}`;
    this.gonder({ t: 'komut', istekId, cmd, tabanSeq: this.sonrakiSeq });
    return istekId;
  }
  /** Zar istemine cevap (`null`: otomatik at). */
  zarCevap(istekId: string, degerler: number[] | null): void {
    this.gonder(degerler ? { t: 'zar_cevap', istekId, degerler } : { t: 'zar_cevap', istekId, otomatik: true });
  }
  tepkiCevap(istekId: string, cevap: ReactionAnswer): void { this.gonder({ t: 'tepki_cevap', istekId, cevap }); }
  karakterGeriAl(karakterId: string): void { this.kopyalar.delete(karakterId); this.gonder({ t: 'karakter_geri_al', karakterId }); }

  async ayril(): Promise<void> {
    this.gonder({ t: 'ayril' });
    this.cozucu.splice(0).forEach((f) => f());
    await this.s.transport.ayril();
  }

  /** Tanı: elle tam anlık iste. */
  yakala(sonSeq = -1): void { this.bekleyen = sonSeq; this.gonder({ t: 'yakala', sonSeq }); }

  // ---- iç ----

  private gonder(m: IstemciMesaji): void { this.s.transport.gonder(m); }
  private girisYaniti(o: NonNullable<OdaIstemci['sonGiris']>): void { this.sonGiris = o; this.ol.yay(o); }

  private yakalaBir(sonSeq: number): void {
    if (this.bekleyen === sonSeq) return;
    this.yakala(sonSeq);
  }

  private al(z: Zarf): void {
    if (!mesajMi(z.m)) { this.sayac.bozuk++; return; }
    const m = z.m as HostMesaji;
    switch (m.t) {
      case 'kabul':
        this.anahtar = m.anahtar; this.rol = m.rol; this.donus = true;
        // Görev ODA-8d: sis host'tan yeniden gelir (kopukken kaldırılmış olabilir).
        if (this.sis) { this.sis = null; this.ol.yay({ tur: 'sis' }); }
        // Görev ODA-8e: çizgiler de (kopukken silinmiş olabilir).
        if (this.cizgiler.length) { this.cizgiler = []; this.ol.yay({ tur: 'cizim' }); }
        this.girisYaniti({ tur: 'kabul', anahtar: m.anahtar, rol: m.rol });
        return;
      case 'red': this.girisYaniti({ tur: 'red', neden: m.neden, ...(m.ayrinti ? { ayrinti: m.ayrinti } : {}), ...(m.eski ? { eski: m.eski } : {}), ...(m.bitenler ? { bitenler: m.bitenler } : {}) }); return;
      case 'onay_bekle': this.girisYaniti({ tur: 'onay_bekle' }); return;
      case 'kampanya_sor': {
        // Görev ODA-8f: aynı `katil` bu kampanyanın kanıtıyla yeniden (sırrın kendisi değil: cihaz sırrından türetilen kampanya sırrı).
        this.kampanyaId = m.kampanyaId;
        let sir: string | null = null;
        try { sir = this.s.kampanyaKaniti?.(m.kampanyaId) ?? null; } catch { sir = null; }
        this.katilGonder({ kampanyaId: m.kampanyaId, kampanyaSir: sir });
        return;
      }
      case 'oda_durumu': {
        const { t: _t, ...oda } = m;
        this.oda = oda;
        const ben = oda.uyeler.find((u) => u.istemciId === this.istemciId);
        if (ben) this.rol = ben.rol;
        this.ol.yay({ tur: 'oda' });
        return;
      }
      case 'anlik': this.anlik(m); return;
      case 'olaylar': this.olaylarAl(m); return;
      case 'ozet': this.ozetAl(m); return;
      case 'karakter_red': this.ol.yay({ tur: 'karakter_red', karakterId: m.karakterId, neden: m.neden, ...(m.ayrinti ? { ayrinti: m.ayrinti } : {}) }); return;
      case 'oda_kapandi': this.ol.yay({ tur: 'kapandi', neden: m.neden }); return;
      case 'komut_red': this.ol.yay({ tur: 'komut_red', istekId: m.istekId, neden: m.neden, ...(m.hata ? { hata: m.hata } : {}) }); return;
      case 'zar_iste': this.ol.yay({ tur: 'zar_iste', istekId: m.istekId, istek: m.istek as DiceRequest }); return;
      case 'tepki_sor': this.ol.yay({ tur: 'tepki_sor', istekId: m.istekId, istek: m.istek as ReactionRequest, sureMs: m.sureMs }); return;
      case 'istem_iptal': this.ol.yay({ tur: 'istem_iptal', istekId: m.istekId }); return;
      case 'bekleniyor': this.ol.yay({ tur: 'bekleniyor', kim: m.kim, neYi: m.tur }); return;
      case 'karakter_sonuc': {
        const k = this.kopyalar.get(m.karakterId);
        if (k && m.rev !== undefined && m.rev > k.rev) this.kopyalar.set(m.karakterId, { rev: m.rev, kopya: { ...k.kopya, status: m.durum as SavedCharacter['status'] } });
        this.ol.yay({ tur: 'karakter_sonuc', karakterId: m.karakterId, durum: m.durum, kimlik: m.kimlik });
        return;
      }
      case 'karakter_degisti': {
        const k = this.kopyalar.get(m.karakterId);
        // Eski ya da yinelenen sürüm atlanır (aynı sürümün yeniden gönderimi yalnız katılım eşitlemesi).
        if (k && m.rev < k.rev) { this.sayac.yinelenen++; return; }
        this.kopyalar.set(m.karakterId, { rev: m.rev, kopya: m.kopya });
        this.ol.yay({ tur: 'karakter_degisti', karakterId: m.karakterId, ...(k ? { onceki: k.kopya } : {}), kopya: m.kopya, rev: m.rev, kimden: m.kimden, alanlar: m.alanlar, ...(m.cakisan ? { cakisan: m.cakisan } : {}) });
        return;
      }
      case 'ozel_mesaj': {
        this.gonder({ t: 'ozel_alindi', id: m.id });
        if (this.susturuldu || this.ozelMesajlar.some((x) => x.id === m.id)) return;
        const kayit: OzelKayit = { id: m.id, yon: 'gm', metin: m.metin, zaman: m.zaman, ...(m.herkese ? { herkese: m.herkese } : {}) };
        this.ozelMesajlar.push(kayit);
        if (this.ozelMesajlar.length > 50) this.ozelMesajlar.shift();
        this.okunmamis++;
        this.ol.yay({ tur: 'ozel', kayit });
        return;
      }
      case 'zar_kaydi': {
        if (this.zarGunlugu.some((x) => x.id === m.kayit.id)) { this.sayac.yinelenen++; return; }
        this.zarGunlugu = gunlugeEkle(this.zarGunlugu, m.kayit);
        this.ol.yay({ tur: 'zar', yeni: m.kayit });
        return;
      }
      case 'zar_gecmisi':
        this.zarGunlugu = m.kayitlar.slice(-ZAR_GUNLUK_AZAMI);
        this.ol.yay({ tur: 'zar' });
        return;
      case 'zar_red': this.ol.yay({ tur: 'zar_red', istekId: m.istekId, neden: m.neden }); return;
      case 'notlar':
        this.notlar = m.notlar ? [...m.notlar] : null;
        this.ol.yay({ tur: 'not' });
        return;
      case 'not_degisti': {
        const liste = this.notlar ?? [];
        const i = liste.findIndex((n) => n.id === m.not.id);
        if (i >= 0 && liste[i]!.rev >= m.not.rev) { this.sayac.yinelenen++; return; }
        this.notlar = i >= 0 ? liste.map((n, j) => (j === i ? m.not : n)) : [...liste, m.not];
        const istekId = this.notIstegiMi(m.istekId);
        this.ol.yay({ tur: 'not', ...(istekId ? { istekId } : {}), id: m.not.id });
        return;
      }
      case 'not_silindi': {
        if (this.notlar) this.notlar = this.notlar.filter((n) => n.id !== m.id);
        const istekId = this.notIstegiMi(m.istekId);
        this.ol.yay({ tur: 'not', ...(istekId ? { istekId } : {}), id: m.id });
        return;
      }
      case 'not_red':
        if (this.notIstegiMi(m.istekId)) this.ol.yay({ tur: 'not_red', istekId: m.istekId, neden: m.neden });
        return;
      case 'cizim_durum':
        this.cizimHaritasi = m.haritaAnahtari; this.cizgiler = [...m.cizgiler]; this.cizimAcik = m.oyuncular;
        this.ol.yay({ tur: 'cizim' });
        return;
      case 'cizim_eklendi':
        if (m.cizgi.haritaAnahtari !== this.cizimHaritasi || this.cizgiler.some((c) => c.id === m.cizgi.id)) return;
        this.cizgiler = [...this.cizgiler, m.cizgi];
        this.ol.yay({ tur: 'cizim' });
        return;
      case 'cizim_silindi': {
        const sil = new Set(m.idler);
        const kalan = this.cizgiler.filter((c) => !sil.has(c.id));
        if (kalan.length !== this.cizgiler.length) { this.cizgiler = kalan; this.ol.yay({ tur: 'cizim' }); }
        return;
      }
      case 'isaret_goster': this.ol.yay({ tur: 'isaret', isaret: m.isaret }); return;
      case 'sis_durum': this.sis = m.sis; this.ol.yay({ tur: 'sis' }); return;
      case 'sis_fark': {
        const yeni = farkiUygula(this.sis, m.haritaAnahtari, m.ac, m.kapa);
        if (yeni !== this.sis) { this.sis = yeni; this.ol.yay({ tur: 'sis' }); }
        return;
      }
      case 'uye_durumu': {
        // oda_durumu da gelir; burada yalnız üyenin bağlantısı/kararı anında güncellenir.
        const u = this.oda?.uyeler.find((x) => x.istemciId === m.istemciId);
        if (u) { u.bagli = m.bagli; if (m.karar) u.karar = m.karar; else delete u.karar; this.ol.yay({ tur: 'oda' }); }
        return;
      }
      default: return;
    }
  }

  private anlik(m: HostMesaji & { t: 'anlik' }): void {
    try {
      const durum = m.durum ? applyEvents(m.durum, m.olaylar) : m.olaylar.length ? (this.s.kur ?? replay)(m.olaylar) : null;
      this.durum = durum;
      this.olaylar = [...m.olaylar];
      this.taban = m.durum ? m.tabanSeq : 0;
      this.donus = false;
      this.donem = m.donem;
      this.bekleyen = null;
      this.sayac.anlik++;
      this.ol.yay({ tur: 'savas', sifirlandi: true, yeni: [] });
    } catch {
      this.sayac.bozuk++;
    }
  }

  private olaylarAl(m: HostMesaji & { t: 'olaylar' }): void {
    if (m.donem !== this.donem || !this.durum) { this.yakalaBir(-1); return; }
    const n = this.sonrakiSeq;
    if (m.ilkSeq > n) { this.sayac.bosluk++; this.yakalaBir(n); return; }
    const yeni = m.olaylar.slice(n - m.ilkSeq);
    if (!yeni.length) { this.sayac.yinelenen++; return; }
    if (m.ilkSeq < n) this.sayac.yinelenen++;
    this.durum = applyEvents(this.durum, yeni);
    this.olaylar = [...this.olaylar, ...yeni];
    this.bekleyen = null;
    const gecmis = this.donus;
    this.donus = false;
    this.ol.yay({ tur: 'savas', sifirlandi: false, yeni, ...(gecmis ? { gecmis } : {}) });
  }

  private ozetAl(m: HostMesaji & { t: 'ozet' }): void {
    if (m.donem !== this.donem || !this.durum) { this.yakalaBir(-1); return; }
    const n = this.sonrakiSeq;
    if (m.seq > n) { this.yakala(n); return; }
    this.donus = false; // eksik olay yok: sonrakiler canlı
    if (m.seq < n) return;
    if (ozet(this.durum) === m.hash) return;
    this.sayac.ozetTutmadi++;
    this.s.uyar?.(`oda: durum özeti tutmadı (seq ${m.seq})`);
    this.yakala(-1);
  }
}
