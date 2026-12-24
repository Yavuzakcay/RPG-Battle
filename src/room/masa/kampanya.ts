/**
 * Görev ODA-8f (8f-1): kalıcı kampanya, yalnız Game Master cihazında (ODA-TASARIM §11.3, seçenek a). Saf: depolama,
 * saat ve kimlik üretimi çağırandan. Oda kodu geçici (24 saat), kampanya kalıcı: bilinen oyuncular (yalnız oyuncu
 * kimlikleri, sırlar değil), son oturumdaki karakter kopyaları, oturumlar ve oynanan savaşların özeti.
 *
 * Kampanya bir oda kaydına bağlıdır (`Oda.kampanyaId`; oda ayarları odada kalır, burada kopyası yok). Görev 8f-2: notlar
 * (`notlar.ts`), oturumda görülen oyuncular, seviye atlamalar ve oturum özeti notu (`KAMPANYA_SURUM` aynı: yeni alanlar
 * eski kayıtta yoksa boş). Savaşa, olaylara ve kayda girmez.
 */
import type { SavedCharacter } from '../../rules/builder';
import { kimlikMi } from './cihaz';
import { uyelikNormal, type UyelikKaydi } from './uyelik';
import { uyelikGoc, uyelikleriOf } from '../../rules/odaUyeligi';
import { NOT_AZAMI, notlarNormal, type Not, type SeviyeAtlama } from './notlar';

export const KAMPANYA_SURUM = 1;
export const KAMPANYA_KEY = 'rpg-battle-kampanya';
/** Dışa aktarılan dosyanın türü (`sheet/io.ts` kalıbı). */
export const KAMPANYA_DOSYA_TURU = 'dice-and-hex-kampanya';
export const KAMPANYA_AD_AZAMI = 40;
export const KAMPANYA_OYUNCU_AZAMI = 32;
export const OTURUM_AZAMI = 200;
export const OTURUM_SAVAS_AZAMI = 50;
/** Oyuncu başına saklanan karakter kimliği (geçmiş dahil). */
export const OYUNCU_KARAKTER_AZAMI = 24;
/** Görev 8f-2: oturum başına saklanan seviye atlama satırı. */
export const OTURUM_SEVIYE_AZAMI = 48;

export interface KampanyaOyuncusu {
  /** `oyuncuKimligi(kampanyaSırrı)`: 16 base32 hane; sır hiç saklanmaz. */
  oyuncuId: string;
  ad: string;
  /** Bu kampanyada oynadığı karakterlerin kimlikleri (eskiler dahil). */
  karakterIdler: string[];
  /** Son oturumdaki kopyalar (bir sonraki oturumda kaldığı yerden sürer). */
  kopyalar: SavedCharacter[];
  ilkGorulme: string;
  sonGorulme: string;
  /** Game Master engelledi: bu kampanyanın odalarına katılamaz. */
  engelli?: true;
}

/** Görev 8f-2: `dusenler` savaş sonunda 0 HP'de ya da ölü parti üyelerinin adları. */
export interface SavasOzeti { zaman: string; harita: string; sonuc: 'zafer' | 'yenilgi'; tur: number; dusenler?: string[] }

export interface Oturum {
  id: string; basla: string; bitis?: string; odaKodu: string; savaslar: SavasOzeti[];
  /** Görev 8f-2: oturumda görülen oyuncuların kimlikleri. */
  katilanlar?: string[];
  /** Görev 8f-2: oturumda seviye atlayan kampanya karakterleri (ilk ve son seviye). */
  seviyeler?: SeviyeAtlama[];
  /** Görev 8f-2: yayınlanan oturum özeti notunun kimliği. */
  ozetNotId?: string;
}

export interface Kampanya {
  surum: number;
  /** 128 bit (32 onaltılık hane). */
  id: string;
  ad: string;
  /** Bağlı oda kaydı (`Oda.id`). */
  odaId: string;
  olusturma: string;
  guncelleme: string;
  /** Her değişiklikte +1 (8h bulut yedeğinin eşitlemesi için). */
  rev: number;
  /** Game Master: bu cihazın kimliği (sır değil) ve görünen adı. */
  gm: { cihazId: string; ad: string };
  oyuncular: KampanyaOyuncusu[];
  oturumlar: Oturum[];
  /** Görev 8f-2: kampanya notları (`herkes`, `gm`, Game Master'ın `kendime` notları; oyuncunun `kendime`'si kendi cihazında). */
  notlar: Not[];
  /** HIZALANMA-DUZENLE: üyelik defteri (süren üyelikler ve odadan atılanlar); eski kayıtta boş. */
  uyelikler: UyelikKaydi[];
}

const KAMPANYA_ID = /^[0-9a-f]{32}$/;
export const kampanyaIdMi = (s: unknown): s is string => typeof s === 'string' && KAMPANYA_ID.test(s);
const temizAd = (s: string): string => s.trim().slice(0, KAMPANYA_AD_AZAMI);

const degisti = (k: Kampanya, simdi: string, p: Partial<Kampanya>): Kampanya => ({ ...k, ...p, guncelleme: simdi, rev: k.rev + 1 });

export function yeniKampanya(id: string, ad: string, odaId: string, gm: { cihazId: string; ad: string }, simdi: string): Kampanya {
  return { surum: KAMPANYA_SURUM, id, ad: temizAd(ad) || '?', odaId, olusturma: simdi, guncelleme: simdi, rev: 0, gm: { cihazId: gm.cihazId, ad: temizAd(gm.ad) }, oyuncular: [], oturumlar: [], notlar: [], uyelikler: [] };
}

export const oyuncuBul = (k: Kampanya, oyuncuId: string): KampanyaOyuncusu | undefined => k.oyuncular.find((o) => o.oyuncuId === oyuncuId);
/** Açık (bitmemiş) oturum; yoksa undefined. */
export const acikOturum = (k: Kampanya): Oturum | undefined => k.oturumlar.find((o) => !o.bitis);

/** Oyuncu katıldı: yeniyse eklenir (sınır doluysa eklenmez), değilse adı ve son görülme güncellenir. */
export function oyuncuGordu(k: Kampanya, oyuncuId: string, ad: string, simdi: string): Kampanya {
  if (!kimlikMi(oyuncuId)) return k;
  const o = oyuncuBul(k, oyuncuId);
  const temiz = temizAd(ad) || '?';
  // Görev 8f-2: açık oturumun katılanlarına da yazılır.
  const acik = acikOturum(k);
  const oturumlar = acik && !acik.katilanlar?.includes(oyuncuId)
    ? k.oturumlar.map((x) => (x === acik ? { ...x, katilanlar: [...(x.katilanlar ?? []), oyuncuId].slice(-KAMPANYA_OYUNCU_AZAMI) } : x))
    : k.oturumlar;
  if (o) return degisti(k, simdi, { oyuncular: k.oyuncular.map((x) => (x === o ? { ...x, ad: temiz, sonGorulme: simdi } : x)), oturumlar });
  if (k.oyuncular.length >= KAMPANYA_OYUNCU_AZAMI) return k;
  return degisti(k, simdi, { oyuncular: [...k.oyuncular, { oyuncuId, ad: temiz, karakterIdler: [], kopyalar: [], ilkGorulme: simdi, sonGorulme: simdi }], oturumlar });
}

/** Oyuncunun odadaki güncel kopyaları (gönderdi, Game Master değiştirdi, savaş sonucu). Aynıysa kampanya aynen. */
export function oyuncuKopyalari(k: Kampanya, oyuncuId: string, kopyalar: readonly SavedCharacter[], simdi: string): Kampanya {
  const o = oyuncuBul(k, oyuncuId);
  if (!o) return k;
  if (JSON.stringify(o.kopyalar) === JSON.stringify(kopyalar)) return k;
  const idler = [...new Set([...o.karakterIdler, ...kopyalar.map((c) => c.id)])].slice(-OYUNCU_KARAKTER_AZAMI);
  // Görev 8f-2: açık oturumda seviye atlayan (önceki kopyadan yüksek seviye) oturuma yazılır; ilk seviye korunur.
  const acik = acikOturum(k);
  let seviyeler = acik?.seviyeler ?? [];
  let atladi = false;
  for (const c of kopyalar) {
    const onceki = o.kopyalar.find((x) => x.id === c.id);
    if (!acik || !onceki || c.sheet.level <= onceki.sheet.level) continue;
    atladi = true;
    const var_ = seviyeler.find((s) => s.karakterId === c.id);
    seviyeler = var_
      ? seviyeler.map((s) => (s === var_ ? { ...s, ad: c.sheet.name, yeni: c.sheet.level } : s))
      : [...seviyeler, { karakterId: c.id, ad: c.sheet.name, eski: onceki.sheet.level, yeni: c.sheet.level }].slice(-OTURUM_SEVIYE_AZAMI);
  }
  const oturumlar = acik && atladi ? k.oturumlar.map((x) => (x === acik ? { ...x, seviyeler } : x)) : k.oturumlar;
  return degisti(k, simdi, { oyuncular: k.oyuncular.map((x) => (x === o ? { ...x, kopyalar: [...kopyalar], karakterIdler: idler } : x)), oturumlar });
}

/** Game Master oyuncuyu engeller ya da engelini kaldırır. */
export function oyuncuEngelle(k: Kampanya, oyuncuId: string, engel: boolean, simdi: string): Kampanya {
  const o = oyuncuBul(k, oyuncuId);
  if (!o || !!o.engelli === engel) return k;
  return degisti(k, simdi, { oyuncular: k.oyuncular.map((x) => { if (x !== o) return x; const { engelli: _e, ...r } = x; return engel ? { ...r, engelli: true as const } : r; }) });
}

/** Oyuncuyu kampanyadan siler (kimliği ve kopyaları; engelli ise önce engel kaldırılmalı değil: silinen yeniden "yeni" olur). */
export const oyuncuSil = (k: Kampanya, oyuncuId: string, simdi: string): Kampanya =>
  oyuncuBul(k, oyuncuId) ? degisti(k, simdi, { oyuncular: k.oyuncular.filter((x) => x.oyuncuId !== oyuncuId) }) : k;

/**
 * Oda çevrimiçi açıldı: açık oturum yoksa yeni oturum başlar; varsa (sayfa yenilendi, oda diriltildi) o sürer, kodu
 * güncellenir. Eski oturumlar `OTURUM_AZAMI`'yı aşınca en eskiler düşer.
 */
export function oturumBaslat(k: Kampanya, id: string, odaKodu: string, simdi: string): Kampanya {
  const acik = acikOturum(k);
  if (acik) return acik.odaKodu === odaKodu ? k : degisti(k, simdi, { oturumlar: k.oturumlar.map((o) => (o === acik ? { ...o, odaKodu } : o)) });
  return degisti(k, simdi, { oturumlar: [...k.oturumlar, { id, basla: simdi, odaKodu, savaslar: [] }].slice(-OTURUM_AZAMI) });
}

/** Açık oturumu kapatır (oda kapandı ya da Game Master oturumu bitirdi). */
export function oturumBitir(k: Kampanya, simdi: string): Kampanya {
  const acik = acikOturum(k);
  return acik ? degisti(k, simdi, { oturumlar: k.oturumlar.map((o) => (o === acik ? { ...o, bitis: simdi } : o)) }) : k;
}

/** Biten savaş açık oturuma yazılır (açık oturum yoksa kampanya aynen). */
export function savasEkle(k: Kampanya, s: SavasOzeti, simdi: string): Kampanya {
  const acik = acikOturum(k);
  if (!acik) return k;
  return degisti(k, simdi, { oturumlar: k.oturumlar.map((o) => (o === acik ? { ...o, savaslar: [...o.savaslar, s].slice(-OTURUM_SAVAS_AZAMI) } : o)) });
}

/** Görev 8f-2: not yazıldı (yeni ya da güncel; `notlar.ts` `notYaz` sonucu). Aynıysa kampanya aynen. */
export function kampanyaNotlari(k: Kampanya, notlar: readonly Not[], simdi: string): Kampanya {
  return JSON.stringify(k.notlar) === JSON.stringify(notlar) ? k : degisti(k, simdi, { notlar: [...notlar] });
}

/** Görev 8f-2: açık oturumun özet notu (oturum bitmeden önce yazılır). */
export function oturumOzetiBagla(k: Kampanya, notId: string, simdi: string): Kampanya {
  const acik = acikOturum(k);
  return acik ? degisti(k, simdi, { oturumlar: k.oturumlar.map((o) => (o === acik ? { ...o, ozetNotId: notId } : o)) }) : k;
}

/** HIZALANMA-DUZENLE: üyelik defteri değişti; atılan üyeliğin saklı kopyası da düşer (sonraki katılımda kendiliğinden geri gelmesin). */
export function kampanyaUyelikleri(k: Kampanya, uyelikler: readonly UyelikKaydi[], simdi: string): Kampanya {
  if (JSON.stringify(k.uyelikler) === JSON.stringify(uyelikler)) return k;
  const biten = new Set(uyelikler.filter((x) => x.atildi).map((x) => x.no));
  const bitti = (c: SavedCharacter) => uyelikleriOf(c).some((u) => biten.has(u.no));
  return degisti(k, simdi, { uyelikler: [...uyelikler], oyuncular: k.oyuncular.map((o) => (o.kopyalar.some(bitti) ? { ...o, kopyalar: o.kopyalar.filter((c) => !bitti(c)) } : o)) });
}

export const kampanyaAdlandir = (k: Kampanya, ad: string, simdi: string): Kampanya =>
  temizAd(ad) && temizAd(ad) !== k.ad ? degisti(k, simdi, { ad: temizAd(ad) }) : k;

// ---- doğrulama, göç, dosya ----

const str = (v: unknown): v is string => typeof v === 'string';
const obj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

function oyuncuNormal(v: unknown): KampanyaOyuncusu | null {
  if (!obj(v) || !kimlikMi(v.oyuncuId)) return null;
  const kopyalar = Array.isArray(v.kopyalar) ? v.kopyalar.filter((c): c is SavedCharacter => obj(c) && str(c.id) && obj(c.sheet)).map(uyelikGoc) : [];
  const idler = Array.isArray(v.karakterIdler) ? [...new Set(v.karakterIdler.filter(str))].slice(-OYUNCU_KARAKTER_AZAMI) : [];
  const ilk = str(v.ilkGorulme) ? v.ilkGorulme : '';
  return {
    oyuncuId: v.oyuncuId, ad: str(v.ad) ? temizAd(v.ad) || '?' : '?', karakterIdler: idler, kopyalar,
    ilkGorulme: ilk, sonGorulme: str(v.sonGorulme) ? v.sonGorulme : ilk, ...(v.engelli === true ? { engelli: true as const } : {}),
  };
}

function oturumNormal(v: unknown): Oturum | null {
  if (!obj(v) || !str(v.id) || !str(v.basla)) return null;
  const savaslar = Array.isArray(v.savaslar) ? v.savaslar.flatMap((s): SavasOzeti[] => (obj(s) && str(s.zaman)
    ? [{
      zaman: s.zaman, harita: str(s.harita) ? s.harita : '', sonuc: s.sonuc === 'zafer' ? 'zafer' : 'yenilgi', tur: Number.isInteger(s.tur) && (s.tur as number) >= 0 ? s.tur as number : 0,
      ...(Array.isArray(s.dusenler) && s.dusenler.length ? { dusenler: s.dusenler.filter(str).slice(0, 12).map((a) => a.slice(0, 60)) } : {}),
    }]
    : [])).slice(-OTURUM_SAVAS_AZAMI) : [];
  const katilanlar = Array.isArray(v.katilanlar) ? [...new Set(v.katilanlar.filter(kimlikMi))].slice(-KAMPANYA_OYUNCU_AZAMI) : [];
  const seviyeler = Array.isArray(v.seviyeler) ? v.seviyeler.flatMap((s): SeviyeAtlama[] => (obj(s) && str(s.karakterId) && str(s.ad) && Number.isInteger(s.eski) && Number.isInteger(s.yeni)
    ? [{ karakterId: s.karakterId, ad: s.ad.slice(0, 60), eski: s.eski as number, yeni: s.yeni as number }] : [])).slice(-OTURUM_SEVIYE_AZAMI) : [];
  return {
    id: v.id, basla: v.basla, ...(str(v.bitis) ? { bitis: v.bitis } : {}), odaKodu: str(v.odaKodu) ? v.odaKodu : '', savaslar,
    ...(katilanlar.length ? { katilanlar } : {}), ...(seviyeler.length ? { seviyeler } : {}), ...(str(v.ozetNotId) ? { ozetNotId: v.ozetNotId } : {}),
  };
}

/** Bozuk ya da eski kaydı onarır (bilinmeyen alanlar atılır); geçersizse null. */
export function kampanyaNormal(raw: unknown): Kampanya | null {
  if (!obj(raw) || !kampanyaIdMi(raw.id) || !str(raw.odaId)) return null;
  const simdi = str(raw.guncelleme) ? raw.guncelleme : new Date(0).toISOString();
  const gm = obj(raw.gm) ? raw.gm : {};
  const oyuncular: KampanyaOyuncusu[] = [];
  for (const o of Array.isArray(raw.oyuncular) ? raw.oyuncular : []) {
    const n = oyuncuNormal(o);
    if (n && !oyuncular.some((x) => x.oyuncuId === n.oyuncuId)) oyuncular.push(n);
  }
  const oturumlar = (Array.isArray(raw.oturumlar) ? raw.oturumlar : []).map(oturumNormal).filter((o): o is Oturum => o !== null).slice(-OTURUM_AZAMI);
  // En çok bir açık oturum: fazlası (bozuk kayıt) kapanmış sayılır.
  let acikVar = false;
  const tekAcik = oturumlar.reverse().map((o) => { if (o.bitis) return o; if (acikVar) return { ...o, bitis: o.basla }; acikVar = true; return o; }).reverse();
  return {
    surum: KAMPANYA_SURUM, id: raw.id, ad: str(raw.ad) ? temizAd(raw.ad) || '?' : '?', odaId: raw.odaId,
    olusturma: str(raw.olusturma) ? raw.olusturma : simdi, guncelleme: simdi, rev: Number.isInteger(raw.rev) && (raw.rev as number) >= 0 ? raw.rev as number : 0,
    gm: { cihazId: kimlikMi(gm.cihazId) ? gm.cihazId : '', ad: str(gm.ad) ? temizAd(gm.ad) : '' },
    oyuncular: oyuncular.slice(0, KAMPANYA_OYUNCU_AZAMI), oturumlar: tekAcik, notlar: notlarNormal(raw.notlar), uyelikler: uyelikNormal(raw.uyelikler),
  };
}

/** Okurken kampanyadan kayıt düştü mü (bozuk oyuncu, karakter kopyası, oturum, not, üyelik); sınırdan taşanlar sayılmaz. */
export function kampanyaEksik(ham: Record<string, unknown>, k: Kampanya): boolean {
  const dustu = (v: unknown, n: number, azami = Infinity) => Array.isArray(v) && v.length <= azami && v.length > n;
  return dustu(ham.oyuncular, k.oyuncular.length, KAMPANYA_OYUNCU_AZAMI) || dustu(ham.oturumlar, k.oturumlar.length, OTURUM_AZAMI)
    || dustu(ham.notlar, k.notlar.length, NOT_AZAMI) || dustu(ham.uyelikler, k.uyelikler.length)
    || k.oyuncular.some((o) => dustu((ham.oyuncular as Array<Record<string, unknown> | null>).find((x) => x?.oyuncuId === o.oyuncuId)?.kopyalar, o.kopyalar.length));
}

/** Dışa aktarma dosyası (JSON metni). */
export const kampanyaDosyasi = (k: Kampanya): string => JSON.stringify({ tur: KAMPANYA_DOSYA_TURU, surum: KAMPANYA_SURUM, kampanya: k }, null, 1);

/** İçe aktarma: dosya türü tutmalı; kampanya onarılır. Geçersizse null. */
export function kampanyaDosyasiOku(metin: string): Kampanya | null {
  try {
    const v: unknown = JSON.parse(metin);
    if (!obj(v) || v.tur !== KAMPANYA_DOSYA_TURU || !Number.isInteger(v.surum) || (v.surum as number) > KAMPANYA_SURUM) return null;
    return kampanyaNormal(v.kampanya);
  } catch { return null; }
}

/**
 * Game Master'ın host'a verdiği kampanya görünümü: kimlik, bilinen ve engelli oyuncular, son kopyalar. Görev 8f-2:
 * notlar (host oturum boyunca yetkilidir; kampanya kimliği değişmedikçe host kendi listesini korur).
 */
export interface HostKampanya {
  id: string;
  oyuncular: ReadonlyArray<Pick<KampanyaOyuncusu, 'oyuncuId' | 'kopyalar' | 'engelli'>>;
  notlar: readonly Not[];
}
export const hostKampanyasi = (k: Kampanya): HostKampanya => ({ id: k.id, oyuncular: k.oyuncular.map((o) => ({ oyuncuId: o.oyuncuId, kopyalar: o.kopyalar, ...(o.engelli ? { engelli: true as const } : {}) })), notlar: k.notlar });
