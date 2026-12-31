/**
 * Görev V2-HARITA A (Aşama 1): v2 ızgara modeli. Izgara verisinden (`harita/<bolge>/izgara/<kimlik>.json`) altıgen ↔
 * ekran dönüşümü, ters vuruş testi (ekran noktası → altıgen) ve altıgen sınıflandırması (maske içi/dışı, engel, yarı
 * engel, rampa, yükseklik, çıkış). Saf; savaş motoru bu modülü kullanmaz (Aşama 2+).
 *
 * Kurallar:
 * - Bütün poligonlar ve köşeler kaynak görselin pikselindedir (gündüz/gece aynı kamerayla, aynı boyutta).
 * - Zemin altıgeni dört köşe homografisiyle ekrana gider.
 * - Yükseltilmiş altıgen (yükseklik bölgesi): ekran konumu = zemin izdüşümü + seviye × `seviyeKayma` (izometrik/eğik
 *   kamerada düz bir yüzeyin yukarı kayması). Bölge poligonu yüzeyin görseldeki üst yüzüne çizilir; altıgen, kendi
 *   seviyesindeki konumu o poligonun içindeyse o seviyededir (yüksekten alçağa denenir).
 * - Rampa: ızgaranın bir dikdörtgen parçası (`alan`); `kose` verilirse bu parça zemin homografisi yerine kendi dört
 *   köşesine eşlenir (duvar boyunca yükselen merdivenin altıgenleri perspektifle uzar). Seviye `alt` → `ust` arası
 *   `eksen` boyunca doğrusal.
 * - Yükseltilmiş yüzeyin ya da merdivenin görseldeki alanında kalan alçak altıgen o yüzeyin altındadır: oyun dışı.
 * - Maske: zemin izdüşümü maskenin içindeyse altıgen oyun alanındadır (maske yoksa hepsi). Rampa altıgeni her zaman
 *   içeridedir. Engel/yarı engel/çıkış altıgenin ekrandaki merkeziyle (seviye ve rampa dahil) denenir.
 * - Zemin bölgesinin harfi geçilmez bir zeminse (uçurum `u`, nehir `R`) altıgen engeldir; üstündeki köprü listede önce yazılır.
 * - Engel ve yarı engel altıgen merkeziyle denenir; hiçbir altıgen merkezini tutmayan küçük poligon (ince sütun, fıçı)
 *   kaybolmaz: en çok kapladığı oyun alanı altıgenini tutar (en az `kucukEngelPay`; yoksa `tutmayan`). Alan payı eşiği (%10 sütun / %20 zemin)
 *   kullanıcı kararı bekliyor; ölçüm için `kaplama` hazır.
 */
import ayar from '../../../data/v2-izgara.json';
import darKenar from '../../../data/dar-kenar.json';
import { distance, neighbors, type Offset } from '../../rules/hex';
import { isStandable, TERRAIN } from '../terrain';
import type { ZeminAdlari } from '../maps';
import {
  dikdortgenDortgen, duzlemBoyutu, duzlemdenHex, hexKoseleri, hexMerkezi, kaplamaOrani, poligonIcinde, ters, uygula,
  type Dortgen, type Homografi, type Nokta, type Poligon,
} from './geometri';

export interface IzgaraTanimi {
  sutun: number;
  satir: number;
  /** Izgara dikdörtgeninin görseldeki dört köşesi: sol üst, sağ üst, sağ alt, sol alt (piksel). */
  kose: Dortgen;
  /** Izgaranın durduğu düzlem: `zemin` (yer) ya da `tavan` (ör. su yüzeyine alttan bakış). Bilgi; geometri aynı. */
  duzlem: 'zemin' | 'tavan';
  /** Kameranın yere göre yükselişi (derece, gözle; bilgi). */
  aci?: number;
  /** Bir seviye yükseltinin ekrandaki kayması (piksel; genelde [0, −N]). Yükseklik bölgesi varsa gerekir. */
  seviyeKayma?: Nokta;
}
export interface AdliPoligon { ad: string; poligon: Poligon }
/** Engel ve yarı engel: `harf` haritanın zemin harfi (`data/v2-izgara.json` `harf` varsayılanı: engel s, yarı engel x). */
export interface EngelPoligonu extends AdliPoligon { harf?: string; dusme?: Dusme }
/** Engel olmayan zemin (su, köprü, çalılık…): engelsiz altıgenin harfi. */
export interface ZeminBolgesi extends AdliPoligon { harf: string; dusme?: Dusme }
/** Düşülecek yer (Dar kenar kuralı, `data/dar-kenar.json`): derinlik ft. Harften tahmin edilmez; yazılmayan bölgenin kenarı yok. */
export interface Dusme { ft: number }
/** Görselde yeri olan harita nesnesi (kapı, kepenk, zincir, köprü): kapladığı altıgenler merkezden, yoksa ortasındaki altıgen. */
export interface NesneYeri { id: string; tur: string; poligon: Poligon }
export interface CikisBolgesi extends AdliPoligon { /** Hedef harita kimliği ya da null (hub/dışarı). */ hedef?: string | null }
export interface Rampa {
  ad: string;
  /** Görev ZEMIN-SRD-2: `basamak` merdiven ve sahanlık (hep normal zemin); `yokus` ya da yoksa eğimi 20° ve üstüyse zorlu arazi. */
  tur?: 'basamak' | 'yokus';
  /** 1 tabanlı, iki uç dahil: [sütun1, satır1, sütun2, satır2]. */
  alan: readonly [number, number, number, number];
  /** Bu parçanın görseldeki dört köşesi (verilmezse zemin homografisi). */
  kose?: Dortgen;
  alt: number;
  ust: number;
  /** Seviyenin değiştiği eksen; `ters` değilse küçük sütun/satırda `alt`. */
  eksen: 'satir' | 'sutun';
  ters?: boolean;
}
/** `seviye` eksi olabilir (uçurum dibi). */
export interface YukseklikBolgesi { ad: string; seviye: number; poligon: Poligon }
export interface IzgaraGorseli { varyant: string; /** `assets-ham/harita-v2/` altına göreli; uzantısızsa derleme `.jpg`, `.jpeg`, `.png`, `.webp` arar. */ dosya: string; /** Görselin pikseli: köşeler ve poligonlar bu boyuta göre; ham görsel aynı oranda başka boyuttaysa derleme ölçekler (ORMAN-ACIKLIK). */ boyut: readonly [number, number]; /** Kapı gecidi kademesi (`kapiGecidi`, 1–4). */ kademe?: number; /** İlk görselle aynı kamera, az kaymış: ilk görselin pikseli × `olcek` + `kayma` = bu görselin pikseli (görsel ilk görselin çerçevesine yeniden örneklenir). */ hiza?: GorselHizasi; /** LAV-GOLU-153: oyun görselinin eni (px; yoksa 2048, `scripts/lib/v2-gorsel.ts`). Yalnız ilk görselde. */ en?: number }
export interface GorselHizasi { olcek: readonly [number, number]; kayma: readonly [number, number] }
/**
 * Görselde yeri belli olan v1 koordinat alanı (köprü altıgenleri, çadır, ışık…): dönüştürücü eski yeri taşımaz, burayı yazar.
 * `yol`: kural/alan kalıbı (ör. `rules.#bridgeBreak.bridges.kopru1`). `poligon`: içindeki altıgenler; `noktalar`: sırayla tek altıgenler.
 */
/** Yeni haritanın v1'den bağımsız alanları (RawMap'in koordinatsız parçası); varyant görseli v1 adıyla, derlemede `-v2` eklenir. */
export interface YeniHarita {
  name: string;
  nameEn?: string;
  environmentId: string;
  gizli?: boolean;
  hide?: unknown;
  variants: ReadonlyArray<{ id: string; name: string; nameEn?: string; image: string; rules?: readonly unknown[]; effects?: readonly unknown[]; /** Tribün seyircileri (`MapVariant.seyirci`). */ seyirci?: string; kapi?: KapiKademesi }>;
  /** HARITA-HEDEF: önerilen hedef, doğrudan v2 altıgeniyle (1 tabanlı; RawMap `oneriHedef` biçimi). */
  oneriHedef?: unknown;
  /** MALEK-CAGIRMA: boss çağırmasının belirme noktaları, doğrudan v2 altıgeniyle (1 tabanlı, isteğe bağlı görünümle; RawMap `belirme`). */
  belirme?: Array<[number, number] | [number, number, string]>;
}
/**
 * Görev ESKI-HARITA: varyant gece kapısıyla kapalı başlar. Kapı nesneleri `nesneler` poligonlarından, `kapiGecidi` kuralının
 * altıgenleri asma köprü poligonundan ve `yerler`den (`kapi.kopruAlti`, `kapi.kapiOnu`), kademe görselleri `gece-kademe<N>`den.
 */
export interface KapiKademesi { baslangic: 1 | 2 | 3 }
export interface KoordinatYeri { yol: string; poligon?: Poligon; noktalar?: readonly Nokta[] }

export interface IzgaraVeri {
  id: string;
  ad: string;
  en?: string;
  bolge: string;
  /** v1 karşılığı (`harita/<bolge>/<ad>.json` kimliği) ya da null (yeni harita). */
  v1: string | null;
  /**
   * v1 → v2 hizası: görselde aynı yere düşen sütun ve satır çiftleri [v1, v2] (1 tabanlı, artan; en az 2'şer). Arası
   * doğrusal, uçların dışı son parçanın eğimiyle. v2 görseli v1'in birebir aynısı değildir (duvar halkası, kaymış taht
   * ekseni); yoksa iki ızgara kenardan kenara eşlenir.
   */
  v1Hiza?: { sutun: readonly (readonly [number, number])[]; satir: readonly (readonly [number, number])[] };
  /** `ertelendi`: listede yok (`veri.ts` `IZGARALAR`), yalnız dosyası durur. */
  durum: 'taslak' | 'onayli' | 'ertelendi';
  /** Görev AKIN-20: Akın görevleri, doğrudan v2 altıgeniyle (1 tabanlı; RawMap `gorevler` biçimi). */
  gorevler?: Record<string, unknown>;
  gorseller: readonly IzgaraGorseli[];
  izgara: IzgaraTanimi;
  maske?: readonly Poligon[];
  engeller?: readonly EngelPoligonu[];
  yariEngel?: readonly EngelPoligonu[];
  zemin?: readonly ZeminBolgesi[];
  nesneler?: readonly NesneYeri[];
  /**
   * Görev NESNE-GORUNUM: harita nesnesi varyantın resminde çizili mi (resme bakılarak, nesne başına; türden tahmin edilmez).
   * Anahtar nesnenin kimliği, kimliksizse v1 kaydındaki yeri (`objects[2]`); değer true (bütün varyantlarda), false ya da çizili
   * olduğu varyantların listesi. Derleyici kaydın nesnesine `resimde` yazar (false yazılmaz); köprü türden bilinir, yazılmaz.
   */
  resimde?: Readonly<Record<string, boolean | readonly string[]>>;
  yerler?: readonly KoordinatYeri[];
  /** KUCUK-ARTIK-1: zemin harfinin bu haritadaki görünen adı (resme bakılarak); derleyici kayda aynen yazar. */
  zeminAdlari?: ZeminAdlari;
  rampa?: readonly Rampa[];
  yukseklik?: readonly YukseklikBolgesi[];
  cikis?: readonly CikisBolgesi[];
  /**
   * Görev EJDER-MEZARI: v1'i olmayan (`v1: null`) yeni haritanın kaynağı. Koordinat yok: başlangıç alanları `yerler`
   * (`startZones.players.hexes`, `startZones.enemies.hexes`) poligonlarından, zemin ızgaradan (`derle.ts` `derleYeni`).
   */
  harita?: YeniHarita;
  not?: string;
}

export interface HexBilgi {
  hex: Offset;
  /** Oyun alanında mı (maske içi). */
  icerde: boolean;
  /** Seviye (rampada kesirli olabilir). */
  seviye: number;
  engel?: string;
  yariEngel?: string;
  rampa?: string;
  yukseklik?: string;
  cikis?: string;
  /** Zemin harfi (`src/map/terrain.ts`): dışarıda `#`, engel/yarı engel/zemin bölgesinin harfi, yoksa açık zemin. */
  harf: string;
  /** Düşülecek yere değen yürünür altıgende zemin payı (yüzde; `data/dar-kenar.json` `sayilmaz` altı). */
  kenar?: number;
  /** Düşülecek yerin derinliği (ft; yalnız `kenar` varsa). */
  dusmeFt?: number;
  /** Merkezi uçurumda ama zemini yeterli olduğu için dar kenar olarak açılan altıgen. */
  acilan?: true;
  /** Ekrandaki merkez (piksel). */
  ekran: Nokta;
}

export interface IzgaraOzeti {
  toplam: number;
  icerde: number;
  disarida: number;
  engel: number;
  yariEngel: number;
  rampa: number;
  yuksek: number;
  cikis: number;
  /** İçeride, engelsiz (yarı engel dahil) altıgen. */
  yurunur: number;
}

interface RampaModeli { r: Rampa; H?: Homografi; Hi?: Homografi; kutu?: [number, number, number, number] }

export interface IzgaraModeli {
  veri: IzgaraVeri;
  /** Altıgenin içindeki düzlem noktasının ekrandaki yeri (altıgenin seviyesi ve rampası dahil; eğik görselin düzleştirilmesi). */
  noktaEkran(o: Offset, p: Nokta): Nokta;
  /** Altıgenin ekran merkezi (piksel). */
  hexEkran(o: Offset): Nokta;
  /** Altıgenin ekrandaki 6 köşesi. */
  hexKoseEkran(o: Offset): Nokta[];
  /** Ekran noktasının altıgeni (önde çizilen kazanır: rampa, yüksekten alçağa seviye, zemin); oyun alanı dışıysa null. */
  ekrandanHex(p: Nokta): Offset | null;
  bilgi(o: Offset): HexBilgi | undefined;
  hepsi(): readonly HexBilgi[];
  /** Altıgenin ekrandaki alanının poligonla kaplanan payı (0–1). */
  kaplama(o: Offset, pol: Poligon): number;
  /** Altıgen poligona sayılır mı: merkezi içinde, ya da dar kenar olarak açıldı ve yeterince kaplıyor (köprü kenarı). */
  poligonTutar(b: HexBilgi, pol: Poligon): boolean;
  /** Görselde yeri verilen nesnenin altıgenleri (boşsa oyun alanı dışında). */
  nesneHexleri(id: string): Offset[];
  /** Harita JSON'unun `tiles` satırları (zemin harfleri). */
  zeminSatirlari(): string[];
  /** Hiçbir altıgen tutmayan engel/yarı engel adları (yeri oyun alanı dışında ya da merdivenin altında). */
  tutmayan: readonly string[];
  /** Çıkıştan (yoksa ilk boş altıgenden) yürüyerek ulaşılamayan engelsiz altıgenler: komşu adım, seviye farkı en çok 1. */
  kopukHexler(): Offset[];
  ozet(): IzgaraOzeti;
}

const anahtar = (o: Offset): string => `${o.col},${o.row}`;

/** Rampanın eğimi (derece): seviye farkının ft'i / eksen boyunca altıgen sayısının ft'i (flat-top: sütun adımı altıgen eninin √3/2'si). */
export function rampaEgimi(r: Pick<Rampa, 'alan' | 'alt' | 'ust' | 'eksen'>, hexFeet: number, seviyeFt: number): number {
  const [c1, r1, c2, r2] = r.alan;
  const boy = r.eksen === 'satir' ? (r2 - r1 + 1) * hexFeet : (c2 - c1 + 1) * hexFeet * (Math.sqrt(3) / 2);
  return (Math.atan2(Math.abs(r.ust - r.alt) * seviyeFt, boy) * 180) / Math.PI;
}

function rampaIcinde(r: Rampa, o: Offset): boolean {
  const [c1, r1, c2, r2] = r.alan;
  return o.col + 1 >= c1 && o.col + 1 <= c2 && o.row + 1 >= r1 && o.row + 1 <= r2;
}

function rampaSeviyesi(r: Rampa, o: Offset): number {
  const [c1, r1, c2, r2] = r.alan;
  const n = r.eksen === 'satir' ? r2 - r1 : c2 - c1;
  if (n === 0) return r.ust;
  let t = r.eksen === 'satir' ? (o.row + 1 - r1) / n : (o.col + 1 - c1) / n;
  if (r.ters) t = 1 - t;
  return r.alt + (r.ust - r.alt) * t;
}

/** Rampa parçasının ızgara düzlemindeki çevreleyen dikdörtgeni (hücre köşelerinden). */
function rampaKutusu(r: Rampa): [number, number, number, number] {
  const [c1, r1, c2, r2] = r.alan;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let c = c1 - 1; c <= c2 - 1; c++) for (let w = r1 - 1; w <= r2 - 1; w++) {
    for (const [x, y] of hexKoseleri({ col: c, row: w })) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  }
  return [x0, y0, x1, y1];
}

/** Izgara modelini kurar (veri doğrulanmış varsayılır; bkz. `izgaraHatalari`). */
export function izgaraModeli(veri: IzgaraVeri): IzgaraModeli {
  const { sutun, satir, kose } = veri.izgara;
  const { g, y } = duzlemBoyutu(sutun, satir);
  const H = dikdortgenDortgen(0, 0, g, y, kose);
  const Hi = ters(H);
  const kayma: Nokta = veri.izgara.seviyeKayma ?? [0, 0];
  const rampalar: RampaModeli[] = (veri.rampa ?? []).map((r) => {
    if (!r.kose) return { r };
    const kutu = rampaKutusu(r);
    const RH = dikdortgenDortgen(kutu[0], kutu[1], kutu[2], kutu[3], r.kose);
    return { r, H: RH, Hi: ters(RH), kutu };
  });
  const yukseklikler = [...(veri.yukseklik ?? [])].sort((a, b) => b.seviye - a.seviye);
  const seviyeler = [...new Set(yukseklikler.map((b) => b.seviye))];

  const rampaOf = (o: Offset): RampaModeli | undefined => rampalar.find((m) => rampaIcinde(m.r, o));
  const kaydir = (p: Nokta, s: number): Nokta => [p[0] + kayma[0] * s, p[1] + kayma[1] * s];

  // 1) Seviye ve rampa (ekran konumu bunlara bağlı).
  const seviyeOf = new Map<string, { seviye: number; rampa?: RampaModeli; bolge?: string }>();
  for (let c = 0; c < sutun; c++) for (let w = 0; w < satir; w++) {
    const o = { col: c, row: w };
    const rm = rampaOf(o);
    if (rm) { seviyeOf.set(anahtar(o), { seviye: rampaSeviyesi(rm.r, o), rampa: rm }); continue; }
    const zemin = uygula(H, hexMerkezi(o));
    const b = yukseklikler.find((yb) => poligonIcinde(kaydir(zemin, yb.seviye), yb.poligon));
    seviyeOf.set(anahtar(o), b ? { seviye: b.seviye, bolge: b.ad } : { seviye: 0 });
  }

  const noktaEkran = (o: Offset, p: Nokta): Nokta => {
    const s = seviyeOf.get(anahtar(o));
    if (s?.rampa?.H) return uygula(s.rampa.H, p);
    return kaydir(uygula(H, p), s?.seviye ?? 0);
  };
  const hexEkran = (o: Offset): Nokta => noktaEkran(o, hexMerkezi(o));
  const hexKoseEkran = (o: Offset): Nokta[] => hexKoseleri(o).map((p) => noktaEkran(o, p));

  // 2) Sınıflandırma.
  const bul = (liste: readonly AdliPoligon[] | undefined, p: Nokta): string | undefined => liste?.find((a) => poligonIcinde(p, a.poligon))?.ad;
  const bilgiler: HexBilgi[] = [];
  const bilgiMap = new Map<string, HexBilgi>();
  for (let w = 0; w < satir; w++) for (let c = 0; c < sutun; c++) {
    const o = { col: c, row: w };
    const s = seviyeOf.get(anahtar(o)) as { seviye: number; rampa?: RampaModeli; bolge?: string };
    const ekran = hexEkran(o);
    const zemin = uygula(H, hexMerkezi(o));
    const altinda = !s.rampa && (yukseklikler.some((yb) => yb.seviye > s.seviye && poligonIcinde(ekran, yb.poligon))
      || rampalar.some((m) => m.r.kose && poligonIcinde(ekran, m.r.kose)));
    const icerde = s.rampa ? true : !altinda && (!veri.maske?.length || veri.maske.some((m) => poligonIcinde(zemin, m)));
    const b: HexBilgi = { hex: o, icerde, seviye: s.seviye, harf: icerde ? ayar.harf.acik : ayar.harf.disari, ekran };
    if (s.rampa) b.rampa = s.rampa.r.ad;
    if (s.bolge) b.yukseklik = s.bolge;
    if (icerde) {
      const e = bul(veri.engeller, ekran); if (e) b.engel = e;
      const ye = e ? undefined : bul(veri.yariEngel, ekran); if (ye) b.yariEngel = ye;
      const ck = bul(veri.cikis, ekran); if (ck) b.cikis = ck;
    }
    bilgiler.push(b);
    bilgiMap.set(anahtar(o), b);
  }

  // 3) Merkez tutmayan küçük engeller: en çok kapladığı boş altıgen (rampa ve engelli altıgen aday değil).
  const kaplama = (o: Offset, pol: Poligon): number => kaplamaOrani(hexKoseEkran(o), pol);
  const tutmayan: string[] = [];
  const kucukEngel = (liste: readonly AdliPoligon[] | undefined, alan: 'engel' | 'yariEngel'): void => {
    for (const a of liste ?? []) {
      if (bilgiler.some((b) => b.icerde && poligonIcinde(b.ekran, a.poligon))) continue;
      let iyi: HexBilgi | undefined, pay = ayar.kucukEngelPay;
      for (const b of bilgiler) {
        if (!b.icerde || b.rampa || b.engel || b.yariEngel) continue;
        const k = kaplama(b.hex, a.poligon);
        if (k > pay) { pay = k; iyi = b; }
      }
      if (iyi) iyi[alan] = a.ad;
      else tutmayan.push(a.ad);
    }
  };
  kucukEngel(veri.engeller, 'engel');
  kucukEngel(veri.yariEngel, 'yariEngel');

  // 4) Zemin harfi: engel, yarı engel, zemin bölgesi.
  const harfi = new Map<string, string>();
  for (const a of veri.engeller ?? []) harfi.set(`e:${a.ad}`, a.harf ?? ayar.harf.engel);
  for (const a of veri.yariEngel ?? []) harfi.set(`y:${a.ad}`, a.harf ?? ayar.harf.yariEngel);
  for (const b of bilgiler) {
    if (!b.icerde) continue;
    const z = b.engel || b.yariEngel || b.rampa ? undefined : veri.zemin?.find((a) => poligonIcinde(b.ekran, a.poligon));
    const h = b.engel ? harfi.get(`e:${b.engel}`) : b.yariEngel ? harfi.get(`y:${b.yariEngel}`) : z?.harf;
    if (h) b.harf = h;
    if (z && TERRAIN[z.harf] && !isStandable(TERRAIN[z.harf]!)) b.engel = z.ad;
  }

  // 5) Dar kenar: düşülecek yere (`dusme`) değen altıgende zemin payı, örnek noktalarla (üst üste binen poligonda ilk eşleşen
  // kazanır, zemin harfiyle aynı sıra). Merkezi uçurumda ama zemini `acilir`dan çok olan altıgen baskın zeminiyle açılır.
  const dusmeli = [...(veri.engeller ?? []), ...(veri.zemin ?? [])].filter((a) => a.dusme);
  if (dusmeli.length) {
    type Bolge = { tur: 'engel' | 'yari' | 'zemin' | 'acik'; a?: EngelPoligonu | ZeminBolgesi };
    const bolgeAt = (p: Nokta): Bolge => {
      const e = veri.engeller?.find((a) => poligonIcinde(p, a.poligon)); if (e) return { tur: 'engel', a: e };
      const y = veri.yariEngel?.find((a) => poligonIcinde(p, a.poligon)); if (y) return { tur: 'yari', a: y };
      const z = veri.zemin?.find((a) => poligonIcinde(p, a.poligon)); return z ? { tur: 'zemin', a: z } : { tur: 'acik' };
    };
    const n = darKenar.ornek;
    const kapali = new Map<HexBilgi, HexBilgi>();
    for (const b of bilgiler) {
      if (!b.icerde || b.rampa) continue;
      const ust = dusmeli.find((a) => a.ad === b.engel);
      if (b.engel && !ust) continue;
      const kose = hexKoseleri(b.hex);
      const kx = kose.map((q) => q[0]), ky = kose.map((q) => q[1]);
      const x0 = Math.min(...kx), x1 = Math.max(...kx), y0 = Math.min(...ky), y1 = Math.max(...ky);
      let hepsi = 0, bos = 0, ft = 0;
      const sayim = new Map<string, { n: number; b: Bolge; seviye: number }>();
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const q: Nokta = [x0 + ((x1 - x0) * (i + 0.5)) / n, y0 + ((y1 - y0) * (j + 0.5)) / n];
        if (!poligonIcinde(q, kose)) continue;
        hepsi++;
        const p = noktaEkran(b.hex, q);
        const g = bolgeAt(p);
        if (g.a?.dusme) { bos++; ft = Math.max(ft, g.a.dusme.ft); continue; }
        const k = `${g.tur}:${g.a?.ad ?? ''}`;
        const s = sayim.get(k) ?? { n: 0, b: g, seviye: yukseklikler.find((yb) => yb.seviye >= 0 && poligonIcinde(p, yb.poligon))?.seviye ?? 0 };
        s.n++; sayim.set(k, s);
      }
      const pay = Math.round((100 * (hepsi - bos)) / hepsi);
      if (!bos || pay >= darKenar.sayilmaz) continue;
      if (ust) {
        const iyi = [...sayim.values()].sort((a, c) => c.n - a.n)[0];
        const harf = !iyi ? undefined : iyi.b.tur === 'acik' ? ayar.harf.acik : iyi.b.a?.harf ?? (iyi.b.tur === 'yari' ? ayar.harf.yariEngel : ayar.harf.engel);
        if (pay < darKenar.acilir || !iyi || !harf || !TERRAIN[harf] || !isStandable(TERRAIN[harf]!)) continue;
        kapali.set(b, { ...b });
        delete b.engel;
        delete b.yukseklik;
        if (iyi.b.tur === 'yari') b.yariEngel = iyi.b.a!.ad;
        b.harf = harf;
        b.seviye = iyi.seviye;
        b.acilan = true;
      }
      b.kenar = pay;
      b.dusmeFt = ft;
    }
    // Yürünen zemine (başka açılan altıgenler üstünden de) değmeyen açılmış kenar uçurumda kalan adacıktır: geri kapanır.
    const bagli = new Set(bilgiler.filter((b) => b.icerde && !b.engel && !b.acilan).map((b) => anahtar(b.hex)));
    for (let degisti = true; degisti;) {
      degisti = false;
      for (const b of kapali.keys()) if (!bagli.has(anahtar(b.hex)) && neighbors(b.hex, { cols: sutun, rows: satir }).some((h) => bagli.has(anahtar(h)))) { bagli.add(anahtar(b.hex)); degisti = true; }
    }
    for (const [b, eski] of kapali) {
      if (bagli.has(anahtar(b.hex))) continue;
      delete b.acilan; delete b.yariEngel; delete b.kenar; delete b.dusmeFt;
      Object.assign(b, eski);
    }
  }

  const icindeMi = (o: Offset): boolean => o.col >= 0 && o.row >= 0 && o.col < sutun && o.row < satir;
  const ekrandanHex = (p: Nokta): Offset | null => {
    for (const m of rampalar) {
      if (!m.Hi || !m.r.kose || !poligonIcinde(p, m.r.kose)) continue;
      const o = duzlemdenHex(uygula(m.Hi, p));
      if (icindeMi(o) && rampaIcinde(m.r, o)) return o;
    }
    for (const sv of seviyeler) {
      const o = duzlemdenHex(uygula(Hi, kaydir(p, -sv)));
      const s = icindeMi(o) ? seviyeOf.get(anahtar(o)) : undefined;
      if (s && !s.rampa && s.seviye === sv) return o;
    }
    const o = duzlemdenHex(uygula(Hi, p));
    if (!icindeMi(o)) return null;
    const s = seviyeOf.get(anahtar(o));
    if (s?.rampa?.H) return null; // zemindeki yeri duvar/merdiven altı: altıgen başka yerde çizilir
    return bilgiMap.get(anahtar(o))?.icerde ? o : null;
  };

  const kopukHexler = (): Offset[] => {
    const acik = bilgiler.filter((b) => b.icerde && !b.engel);
    const bas = acik.filter((b) => b.cikis);
    const gezilen = new Set<string>(), sira = bas.length ? [...bas] : acik.slice(0, 1);
    sira.forEach((b) => gezilen.add(anahtar(b.hex)));
    for (let i = 0; i < sira.length; i++) {
      const b = sira[i] as HexBilgi;
      for (const c of acik) {
        if (gezilen.has(anahtar(c.hex)) || Math.abs(c.hex.col - b.hex.col) > 1 || distance(b.hex, c.hex) !== 1 || Math.abs(c.seviye - b.seviye) > 1) continue;
        gezilen.add(anahtar(c.hex));
        sira.push(c);
      }
    }
    return acik.filter((b) => !gezilen.has(anahtar(b.hex))).map((b) => b.hex);
  };

  const ozet = (): IzgaraOzeti => {
    const ic = bilgiler.filter((b) => b.icerde);
    return {
      toplam: bilgiler.length,
      icerde: ic.length,
      disarida: bilgiler.length - ic.length,
      engel: ic.filter((b) => b.engel).length,
      yariEngel: ic.filter((b) => b.yariEngel).length,
      rampa: ic.filter((b) => b.rampa).length,
      yuksek: ic.filter((b) => !b.rampa && b.seviye > 0).length,
      cikis: ic.filter((b) => b.cikis).length,
      yurunur: ic.filter((b) => !b.engel).length,
    };
  };

  const poligonTutar = (b: HexBilgi, p: Poligon): boolean => poligonIcinde(b.ekran, p) || (!!b.acilan && kaplama(b.hex, p) * 100 >= darKenar.acilir);
  const nesneHexleri = (id: string): Offset[] => {
    const n = veri.nesneler?.find((x) => x.id === id);
    if (!n) return [];
    const ic = bilgiler.filter((b) => b.icerde && poligonTutar(b, n.poligon)).map((b) => b.hex);
    if (ic.length) return ic;
    const orta: Nokta = [n.poligon.reduce((t, p) => t + p[0], 0) / n.poligon.length, n.poligon.reduce((t, p) => t + p[1], 0) / n.poligon.length];
    const o = ekrandanHex(orta);
    return o ? [o] : [];
  };
  const zeminSatirlari = (): string[] => Array.from({ length: satir }, (_, w) => Array.from({ length: sutun }, (_, c) => bilgiMap.get(anahtar({ col: c, row: w }))!.harf).join(''));

  return { veri, nesneHexleri, zeminSatirlari, noktaEkran, hexEkran, hexKoseEkran, ekrandanHex, bilgi: (o) => bilgiMap.get(anahtar(o)), hepsi: () => bilgiler, kaplama, poligonTutar, tutmayan, kopukHexler, ozet };
}

/** Görev V2-HARITA A kuralı: ince ızgara boyutu = v1 boyutu × pay / payda (yuvarlak). 15×7 → 25×12, 21×11 → 35×18, 31×17 → 52×28. */
export function inceBoyut(v1: { cols: number; rows: number }, carpan: readonly [number, number]): { sutun: number; satir: number } {
  return { sutun: Math.round((v1.cols * carpan[0]) / carpan[1]), satir: Math.round((v1.rows * carpan[0]) / carpan[1]) };
}

