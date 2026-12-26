/**
 * Görev ODA-1/ODA-2: uygulamadaki etkin çevrimiçi oda (host ya da istemci; sayfa başına en çok biri). Ekran tarafı
 * yapıştırıcısı (bileşen yok; `src/room/` saf çekirdeğini oturum/günlük metniyle ve savaş ekranıyla birleştirir).
 * Ekranlar (`src/screens/OdaLobi.tsx`), savaş ekranı (tembel `import()`) ve uygulama kökü buradan kullanır.
 *
 * Bağlantı türü tek yerde seçilir (`baglantiSec`): internet aktarıcısı ayarlıysa (Görev ODA-7, `VITE_ODA_URL`) önce o
 * (8 karakter kod, GM anahtarı), sonra sayfa http(s) ile açıldıysa yerel ağ aktarıcısı (aynı kökenin `/oda` yolu:
 * `npm run oda-sunucu` ya da geliştirme sunucusu), bağlanamazsa aynı tarayıcının sekmeleri. İlk çalışan tür sayfa
 * boyunca kullanılır; oyuncunun türü kodun biçiminden (8 karakter = internet). Yerel oda kaydı `src/oda/` aynen; çevrimiçi parti girdileri (`Oda.cevrimici`) ekran
 * tarafında `addOnlineCopy`/`removeOnlineCopy` ile yazılır.
 */
import type { BattleEvent, BattleState, Command } from '../battle/types';
import { characterProblems } from '../rules/builder';
import type { DiceRequest } from '../rules/dice';
import type { ReactionAnswer, ReactionRequest } from '../rules/reactionChoice';
import { createSession, type RemotePrompt, type Session, type SessionWatch } from '../ui/session';
import type { RemoteAsker } from '../ui/diceFlow';
import { describeEvents } from '../ui/log';
import { t } from '../i18n';
import { MAX_PARTY, MAX_ROSTER } from '../app/limits';
import { aktifMi, kadroYaz } from '../rules/kadro';
import { applyBattleResult } from '../app/partyStatus';
import { loadMonsters } from '../data';
import { yoldasGecisi } from '../app/duduk';
import { dudukSonucu } from '../app/yoldasSonuc';
import { sayfaGizlenince, yaz } from '../app/depo';
import { loadRooms, saveRooms, updateOnlineCopy, updateRoom } from '../oda/store';
import { asilKarakterYaz, canliGondericiAyarla } from '../oda/canliKarakter';
import { ucYonluBirlestir } from '../room/karakter';
import { kanonikJson } from '../room/hash';
import type { SavedCharacter } from '../rules/builder';
import type { UyeKarari } from '../room/protocol';
import { rulesSummary, type Oda } from '../oda/model';
import { sekmeBaglantisi } from '../room/adapters/broadcast';
import { agBaglantisi, odaUrl } from '../room/adapters/websocket';
import { internetAdresi, internetBaglantisi } from '../room/adapters/internet';
import { OdaHost, type DuzenlemeSonucu, type HostOlayi, type KayitliUye, type OdaBilgisi, type UzakKomut } from '../room/host';
import { OdaIstemci, type IstemciOlayi } from '../room/client';
import { gmAnahtariUret, guvenliRng, internetKodMu, internetKodUret, istemciIdUret, kodGecerli, kodUret } from '../room/code';
import { yerelSurum } from '../room/surum';
import { kurtarmaKaynagi } from '../app/kurtarma';
import { olaylariSuz, type Izleyici } from '../room/view';
import { zarKaydiMi, type ZarKaydi } from '../room/masa/zar';
import { sisKaydiMi, type SisKaydi } from '../room/masa/sis';
import { HP_VIS, setViewerHpVis, type HpVis } from '../oda/active';
import { BaglantiHatasi, dinleyiciler, type RoomTransport, type TransportTuru } from '../room/transport';
import odaSunucuVeri from '../../data/oda-sunucu.json';
import { cihazSirri, kampanyaGuncelle, kampanyaOku, kampanyaSil, odaDefteri } from '../oda/kampanyaStore';
import { surenUyelikler, uyelikBitir, type UyelikKaydi } from '../room/masa/uyelik';
import { alignmentRace } from '../app/features';
import { roomLocked, withCounters } from '../rules/alignmentShift';
import { uyelikCikar, uyelikKat, uyelikleriOf, uyelikYaz } from '../rules/odaUyeligi';
import { kampanyaSirri, oyuncuKimligi } from '../room/masa/cihaz';
import { acikOturum, hostKampanyasi, kampanyaNotlari, kampanyaUyelikleri, oturumBaslat, oturumBitir, oturumOzetiBagla, oyuncuGordu, oyuncuKopyalari, type Kampanya } from '../room/masa/kampanya';
import { notYaz, type NotGirdisi, type NotRedNedeni } from '../room/masa/notlar';
import { newId } from '../app/storage';

const agAdresi = (): string | null =>
  typeof location !== 'undefined' && /^https?:$/.test(location.protocol) ? odaUrl(location) : null;

/** Görev ODA-7: internet aktarıcısı adresini (geliştirme/test) değiştiren yerel ayar; `kapali` interneti kapatır. */
export const ODA_SUNUCU_KEY = 'rpg-battle-oda-sunucu';
/**
 * Görev ODA-7: internet aktarıcısının adresi (`wss://…/oda`); kapalıysa ya da şifresizse null. Sıra: yerel ayar
 * (`ODA_SUNUCU_KEY`), build'deki `VITE_ODA_URL` (`.env.local`; tanımlı ama boşsa internet kapalı), herkese açık varsayılan
 * `data/oda-sunucu.json` (sır değil; hesap/anahtar yok).
 */
export function internetSunucusu(): string | null {
  const env = import.meta.env.VITE_ODA_URL as string | undefined;
  let ham: string | null = env !== undefined ? env : odaSunucuVeri.internet;
  try { ham = localStorage.getItem(ODA_SUNUCU_KEY) || ham; } catch { /* depolama yok */ }
  if (!ham || ham.trim() === 'kapali') return null;
  return internetAdresi(ham);
}

/** Bağlantı türü seçimi (O2: yerel ağ ya da sekme; O7 internet, host'ta GM anahtarıyla). */
export function baglantiSec(tur: TransportTuru, gmAnahtari?: string): RoomTransport {
  if (tur === 'sekme') return sekmeBaglantisi();
  if (tur === 'internet') {
    const u = internetSunucusu();
    if (!u) throw new BaglantiHatasi('kapali');
    return internetBaglantisi({ url: u, ...(gmAnahtari ? { gmAnahtari } : {}) });
  }
  const url = agAdresi();
  if (tur === 'yerel-ag' && url) return agBaglantisi({ url, baglanmaMs: 2000 });
  throw new BaglantiHatasi('kapali');
}

/** Sayfa boyunca çalışan bağlantı türü (ilk başarılı bağlantıda seçilir). */
let secilen: TransportTuru | null = null;
const yerelTurler = (): TransportTuru[] => (agAdresi() ? ['yerel-ag', 'sekme'] : ['sekme']);
/** Host için denenecek türler; oyuncu için koda göre (8 karakter yalnız internet, 6 hane yerel). */
const denenecek = (kod?: string): TransportTuru[] => {
  if (kod !== undefined) {
    if (internetKodMu(kod)) return internetSunucusu() ? ['internet'] : [];
    return secilen && secilen !== 'internet' ? [secilen] : yerelTurler();
  }
  return secilen ? [secilen] : [...(internetSunucusu() ? ['internet' as const] : []), ...yerelTurler()];
};
export const baglantiTuru = (): TransportTuru | null => secilen;

export const odaBilgisi = (o: Oda): OdaBilgisi => ({
  ad: o.ad, gmAdi: o.gmAdi, kurallarOzeti: rulesSummary(o.ayarlar.kurallar), hpGorunurluk: o.ayarlar.hpGorunurluk, zarModu: o.ayarlar.zarModu, yzKarakterler: [],
});

// ---- host (GM sekmesi) ----

interface AktifHost { odaId: string; host: OdaHost; tur: TransportTuru; /** Görev ODA-7: internet odasında kodu ayıran GM anahtarı. */ gmAnahtar?: string }
let aktif: AktifHost | null = null;
let odaAnlik: Oda | null = null;
/** Lobi ekranı açık mı (kapalıyken karakter kopyası kabul edilmez: oda kaydına yazacak ekran yok). */
let lobiAcik = false;
const hostOlaylari = dinleyiciler<HostOlayi>();

export const aktifHost = (odaId?: string): OdaHost | null => (aktif && (!odaId || aktif.odaId === odaId) ? aktif.host : null);
export const hostAbone = (fn: (o: HostOlayi) => void): (() => void) => hostOlaylari.ekle(fn);

/** Lobi ekranı oda kaydını her çizimde bildirir (parti doluluğu ve oda özeti). */
export function hostOdaGuncelle(o: Oda, acik: boolean): void {
  odaAnlik = o;
  lobiAcik = acik;
  if (aktif?.odaId === o.id) aktif.host.odaAyarla(odaBilgisi(o));
}

// ---- Görev ODA-5 (madde 7): katılım onayı (sayfa başına; yerel ağda varsayılan kapalı, ODA-7 internette açık) ----

let onayAcik: boolean | null = null;
export const katilimOnayi = (): boolean => aktif?.host.katilimOnayi ?? onayAcik ?? !!internetSunucusu();
export function katilimOnayiAyarla(acik: boolean): void { onayAcik = acik; aktif?.host.katilimOnayiAyarla(acik); hostOlaylari.yay({ tur: 'katilim' }); }

/** Görev ODA-5 (madde 6): oda sunucusunun yerel ağ adresleri (katılım adresi); sunucu yoksa boş. */
export async function katilimAdresleri(kod: string): Promise<string[]> {
  if (typeof fetch !== 'function' || !agAdresi()) return [];
  try {
    const r = await fetch('/oda/adres', { cache: 'no-store' });
    if (!r.ok) return [];
    const v = await r.json() as { adresler?: unknown };
    return Array.isArray(v.adresler) ? v.adresler.filter((x): x is string => typeof x === 'string').map((a) => `${a}/?oda=${kod}`) : [];
  } catch { return []; }
}

// ---- Görev ODA-4: host'u diriltme (sayfa yenilenince aynı kod, aynı üyeler ve anahtarlar) ----

const CANLI_KEY = 'rpg-battle-oda-canli';
interface CanliKayit {
  odaId: string; kod: string; uyeler: Array<Omit<KayitliUye, 'kopyalar'> & { kopyalar: string[] }>; /** Görev ODA-7. */ gmAnahtar?: string;
  /** Görev ODA-8c: masa zarının son 50 kaydı (diriltmede günlük sürer). */
  zarlar?: ZarKaydi[];
  /** Görev ODA-8d: harita sisleri (savaş kaydına girmez; savaş kayıttan açılınca sis buradan okunur). */
  sisler?: SisKaydi[];
}
function canliOku(): CanliKayit | null {
  try { const v = JSON.parse(localStorage.getItem(CANLI_KEY) ?? 'null') as CanliKayit | null; return v && typeof v.odaId === 'string' && kodGecerli(v.kod) && Array.isArray(v.uyeler) ? v : null; } catch { return null; }
}
function canliYaz(h: AktifHost | null): void {
  try {
    if (!h) { localStorage.removeItem(CANLI_KEY); return; }
    const k: CanliKayit = { odaId: h.odaId, kod: h.host.kod, uyeler: h.host.kayitliUyeler().map((u) => ({ ...u, kopyalar: u.kopyalar.map((x) => x.id) })), ...(h.gmAnahtar ? { gmAnahtar: h.gmAnahtar } : {}) };
    const zarlar = h.host.zarKayitlari();
    if (zarlar.length) k.zarlar = zarlar;
    const sisler = h.host.sisKayitlari();
    if (sisler.length) k.sisler = sisler;
    yaz(CANLI_KEY, JSON.stringify(k));
  } catch { /* depolama yok: diriltme olmaz */ }
}
// Görev SAGLAMLIK: sis ve üye bilgisinin son hâli sayfa gizlenirken de yazılır.
sayfaGizlenince(() => { if (aktif) canliYaz(aktif); });
/** Kopyalar oda kaydında (`Oda.cevrimici`); saklanan üye kimlikleri ve anahtarlarıyla birleştirilir. */
function oncekiUyeler(o: Oda, k: CanliKayit): KayitliUye[] {
  const kopya = new Map(o.cevrimici.map((g) => [g.karakterId, g.kopya]));
  return k.uyeler.map((u) => ({ ...u, kopyalar: u.kopyalar.flatMap((id) => { const x = kopya.get(id); return x ? [x] : []; }) }));
}

/** Bu oda bir önceki sayfada çevrimiçiydi ve host şu an yok mu (savaş ekranı ya da lobi açılınca diriltilir). */
export const diriltilebilir = (odaId: string): boolean => !aktif && canliOku()?.odaId === odaId;

/** Görev ODA-4: önceki sayfadaki çevrimiçi odayı aynı kodla geri açar (üyeler kopuk başlar, anahtarla döner). */
export async function hostDirilt(odaId: string, oda?: Oda): Promise<OdaHost | null> {
  if (aktif?.odaId === odaId) return aktif.host;
  const k = canliOku();
  if (!k || k.odaId !== odaId) return null;
  const o = oda ?? loadRooms().find((x) => x.id === odaId);
  if (!o) { canliYaz(null); return null; }
  try { return await cevrimiciAc({ ...o, kod: k.kod }, oncekiUyeler(o, k)); } catch { return null; }
}

/** Odayı çevrimiçi açar (kayıtlı kod boşsa ya da doluysa yeni kod). `onceki`: diriltmede üyeler. */
export async function cevrimiciAc(o: Oda, onceki?: readonly KayitliUye[]): Promise<OdaHost> {
  if (aktif?.odaId === o.id) return aktif.host;
  if (aktif) await cevrimiciKapat();
  if (istemci) await istemciAyril();
  // Görev YOLDAS-DUDUK: eski kopyanın düdüğe geçişi canavar verisi ister.
  await loadMonsters();
  odaAnlik = o;
  const rng = guvenliRng();
  const surum = yerelSurum();
  // Görev ODA-7: aynı odanın önceki GM anahtarı (sayfa yenilendi) ya da yeni anahtar; kod yalnız bu anahtara ayrılı.
  const onceki7 = canliOku();
  const gmAnahtar = onceki7?.odaId === o.id && onceki7.gmAnahtar ? onceki7.gmAnahtar : gmAnahtariUret(rng);
  // Görev ODA-8f: bağlı kampanya (bilinen ve engelli oyuncular, son kopyalar).
  const kampanya = kampanyaOku(o.kampanyaId);
  for (const tur of denenecek()) {
    const internet = tur === 'internet';
    const uygun = internet ? internetKodMu(o.kod) : kodGecerli(o.kod) && !internetKodMu(o.kod);
    const adaylar = [...(uygun ? [o.kod] : []), ...Array.from({ length: 5 }, () => (internet ? internetKodUret(rng) : kodUret(rng)))];
    for (const kod of adaylar) {
      const host = new OdaHost({
        transport: baglantiSec(tur, internet ? gmAnahtar : undefined), kod, hostId: `gm-${istemciIdUret(rng)}`, surum, rng, oda: odaBilgisi(o),
        // Diriltilen host'un dönemi öncekininkiyle çakışmasın (eski istemci eksik-olay yoluna girmesin).
        donemTabani: Math.floor(rng() * 1e9),
        ...(onceki && kod === o.kod ? { oncekiUyeler: onceki } : {}),
        // Görev ODA-8c: diriltilen odanın masa zarları; zarı host atar (kriptografik Rng).
        ...(onceki && kod === o.kod && onceki7?.odaId === o.id && Array.isArray(onceki7.zarlar) ? { oncekiZarlar: onceki7.zarlar.filter(zarKaydiMi) } : {}),
        zarRng: rng,
        // Görev ODA-8d: diriltilen odanın harita sisleri.
        ...(onceki && kod === o.kod && onceki7?.odaId === o.id && Array.isArray(onceki7.sisler) ? { oncekiSisler: onceki7.sisler.filter(sisKaydiMi) } : {}),
        sonuc: (kopya: SavedCharacter, st: BattleState, olaylar) => applyBattleResult([kopya], st, { olaylar })[0]?.status ?? null,
        dudukSonucu, kopyaGecisi: yoldasGecisi,
        katilimOnayi: onayAcik ?? internet,
        ...(kampanya ? { kampanya: hostKampanyasi(kampanya) } : {}),
        // HIZALANMA-DUZENLE: üyelik defteri (atılanlar oda yeniden açılınca da geçerli); üyenin hizalanması odada kilitli.
        odaId: o.id, uyelikler: odaDefteri(o),
        hizalanmaKilidi: (once, sonra) => roomLocked(once, sonra, alignmentRace(), new Date().toISOString()),
        karakterKabul: (_id, kopya) => {
          const oda = odaAnlik;
          if (!lobiAcik || !oda) return { neden: 'kilitli' };
          if (characterProblems(kopya).length) return { neden: 'gecersiz' };
          // Görev KADRO-YEDEK: parti sınırı yalnız Aktif karaktere; Yedek ve Ölü kopya partiye girmeden odada durur.
          if (oda.cevrimici.some((g) => g.karakterId === kopya.id)) return null;
          if (oda.cevrimici.length >= MAX_ROSTER || (aktifMi(kopya) && !oda.parti.includes(kopya.id) && oda.parti.length >= MAX_PARTY)) return { neden: 'dolu' };
          return null;
        },
        karakterSorunlari: (k) => characterProblems(k),
        olay: (e) => {
          if (aktif?.host === host) canliYaz(aktif);
          // Görev ODA-7: GM'in kendi bağlantısı koptu (ağ değişti): aynı kodla kendiliğinden yeniden sahiplenir.
          if (e.tur === 'koptu' && aktif?.host === host) hostKoptu(aktif, e.neden);
          // Görev ODA-6a: lobi kapalıyken (GM sihirbazda ya da savaşta) kopyanın yeni hâli oda kaydına buradan yazılır.
          if (e.tur === 'karakter_degisti' && !lobiAcik && aktif?.host === host) kopyaKaydet(aktif.odaId, e.kopya, e.rev);
          // HIZALANMA-DUZENLE: defter kampanyaya; kampanyasız odada oda kaydına (lobi açıkken lobi yazar).
          if (e.tur === 'uyelik') {
            const kid = host.kampanyaId;
            const yeni = kid ? kampanyaGuncelle(kid, (k) => kampanyaUyelikleri(k, e.uyelikler, new Date().toISOString())) : null;
            if (yeni) host.kampanyaAyarla(hostKampanyasi(yeni));
            else if (!lobiAcik) saveRooms(updateRoom(loadRooms(), o.id, (x) => ({ ...x, uyelikler: [...e.uyelikler] })));
          }
          // Görev ODA-8f: kampanya kaydı (görülen oyuncular, son kopyalar).
          if (aktif?.host === host && (e.tur === 'kampanya_oyuncu' || e.tur === 'karakter_geldi' || e.tur === 'karakter_gitti' || e.tur === 'karakter_degisti')) kampanyaEsitle(host, e);
          // Görev ODA-8f-2: notlar kampanya kaydına (host oturum boyunca yetkili).
          if (aktif?.host === host && e.tur === 'not' && host.kampanyaId) kampanyaGuncelle(host.kampanyaId, (k) => kampanyaNotlari(k, e.notlar, new Date().toISOString()));
          hostOlaylari.yay(e);
        },
      });
      try {
        await host.baslat();
        aktif = { odaId: o.id, host, tur, ...(internet ? { gmAnahtar } : {}) };
        hostBagi = 'bagli';
        canliYaz(aktif);
        // Görev ODA-8f: oturum başlar (açık oturum varsa, sayfa yenilendiyse, o sürer).
        if (kampanya) kampanyaGuncelle(kampanya.id, (k) => oturumBaslat(k, newId(), kod, new Date().toISOString()));
        secilen = tur;
        hostOlaylari.yay({ tur: 'uyeler' });
        return host;
      } catch (e) {
        if (!(e instanceof BaglantiHatasi)) throw e;
        if (e.neden === 'kapali') break; // bu tür yok: sonraki tür
      }
    }
  }
  throw new BaglantiHatasi('kod_dolu');
}

export const aktifHostTuru = (): TransportTuru | null => aktif?.tur ?? null;

// ---- Görev ODA-7: GM'in bağlantısı koptu ----

/** GM cihazının aktarıcıyla bağı: `yeniden` kendiliğinden deneniyor, `devredildi` kod başka bir sekmede/cihazda açıldı. */
export type HostBagi = 'bagli' | 'yeniden' | 'koptu' | 'devredildi';
let hostBagi: HostBagi = 'bagli';
export const hostBaglantisi = (): HostBagi => hostBagi;
/** 4 sn arayla en çok 10 dakika (internet odası; kod bu sürede ve sonra 24 saat GM anahtarına ayrılı). */
const HOST_YENIDEN_MS = 4000, HOST_YENIDEN_DENEME = 150;

function hostKoptu(a: AktifHost, neden: string): void {
  if (neden === 'degisti') { hostBagi = 'devredildi'; hostOlaylari.yay({ tur: 'uyeler' }); return; }
  if (hostBagi === 'yeniden') return;
  hostBagi = 'yeniden';
  hostOlaylari.yay({ tur: 'uyeler' });
  const dene = (n: number): void => {
    setTimeout(() => {
      if (aktif !== a) return;
      let t: RoomTransport;
      try { t = baglantiSec(a.tur, a.gmAnahtar); } catch { hostBagi = 'koptu'; hostOlaylari.yay({ tur: 'uyeler' }); return; }
      void a.host.yenidenBaglan(t).then(() => {
        if (aktif !== a) return;
        hostBagi = 'bagli';
        hostOlaylari.yay({ tur: 'uyeler' });
      }, () => {
        if (aktif !== a) return;
        if (n + 1 >= HOST_YENIDEN_DENEME) { hostBagi = 'koptu'; hostOlaylari.yay({ tur: 'uyeler' }); return; }
        dene(n + 1);
      });
    }, HOST_YENIDEN_MS);
  };
  dene(0);
}

function kopyaKaydet(odaId: string, kopya: SavedCharacter, rev: number): void {
  saveRooms(updateRoom(loadRooms(), odaId, (o) => updateOnlineCopy(o, kopya, rev)));
}

/**
 * Görev ODA-6a: Game Master çevrimiçi kopyayı değiştirdi (sihirbaz, seviye, ilham, Alignment, dinlenme): host yeni
 * sürümü sahibine yollar. Çevrimiçi host yoksa null (çağıran oda kaydını kendisi günceller).
 */
export function hostKopyaDuzenle(odaId: string, kopya: SavedCharacter): DuzenlemeSonucu | null {
  return aktifHost(odaId)?.karakterDuzenle(kopya.id, kopya) ?? null;
}

/** Görev ODA-6a: sihirbazdan dönen kopya (lobi kapalıyken): host'a ve oda kaydına. */
export function kopyaSihirbazdan(odaId: string, kopya: SavedCharacter): DuzenlemeSonucu | null {
  const r = hostKopyaDuzenle(odaId, kopya);
  if (r === null) kopyaKaydet(odaId, kopya, 0);
  return r;
}

/**
 * Görev ODA-8f: host olayından kampanya kaydı: kimliğini kanıtlayan oyuncu görüldü; kampanya oyuncularının odadaki
 * güncel kopyaları (gönderdi, geri aldı, Game Master ya da savaş değiştirdi) bir sonraki oturuma saklanır.
 */
function kampanyaEsitle(host: OdaHost, e: HostOlayi): void {
  const kid = host.kampanyaId;
  if (!kid) return;
  const simdi = new Date().toISOString();
  const yeni = kampanyaGuncelle(kid, (k) => {
    let r: Kampanya = k;
    if (e.tur === 'kampanya_oyuncu') { const u = host.uyeler.get(e.istemciId); r = oyuncuGordu(r, e.oyuncuId, u?.ad ?? '?', simdi); }
    for (const u of host.uyeler.values()) if (u.oyuncuId) r = oyuncuKopyalari(r, u.oyuncuId, [...u.kopyalar.values()], simdi);
    return r;
  });
  if (yeni) host.kampanyaAyarla(hostKampanyasi(yeni));
}

/** Görev ODA-8f: Game Master kampanyayı değiştirdi (bağladı, engelledi, içe aktardı): açık odadaki host güncellenir. */
export function hostKampanyaYenile(odaId: string, k: Kampanya | null): void {
  const h = aktifHost(odaId);
  if (!h) return;
  if (k) h.uyelikEkle(k.uyelikler);
  h.kampanyaAyarla(k ? hostKampanyasi(k) : null);
  if (k) kampanyaGuncelle(k.id, (x) => oturumBaslat(x, newId(), h.kod, new Date().toISOString()));
}

/**
 * Görev ODA-8f-2: Game Master'ın notu: odada açık host varsa onun üstünden (oyunculara gider, `not` olayıyla kampanyaya
 * yazılır), yoksa doğrudan kampanya kaydına. Silmek için `sil`.
 */
export function gmNotYaz(kampanyaId: string, odaId: string, girdi: NotGirdisi): NotRedNedeni | { id: string } {
  const h = aktifHost(odaId);
  if (h && h.kampanyaId === kampanyaId) { const r = h.notYaz(girdi); return 'hata' in r ? r.hata : { id: r.id }; }
  let sonuc: NotRedNedeni | { id: string } = 'yok';
  kampanyaGuncelle(kampanyaId, (k) => {
    const simdi = new Date().toISOString();
    const r = notYaz(k.notlar, girdi, { oyuncuId: null, ad: k.gm.ad, gm: true }, simdi, `n${Date.now().toString(36)}-${istemciIdUret(guvenliRng()).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8)}`);
    if ('hata' in r) { sonuc = r.hata; return k; }
    sonuc = { id: r.not.id };
    return kampanyaNotlari(k, r.notlar, simdi);
  });
  return sonuc;
}

export function gmNotSil(kampanyaId: string, odaId: string, id: string): NotRedNedeni | null {
  const h = aktifHost(odaId);
  if (h && h.kampanyaId === kampanyaId) return h.notSil(id);
  const k = kampanyaOku(kampanyaId);
  if (!k?.notlar.some((n) => n.id === id)) return 'yok';
  kampanyaGuncelle(kampanyaId, (x) => kampanyaNotlari(x, x.notlar.filter((n) => n.id !== id), new Date().toISOString()));
  return null;
}

/**
 * Görev ODA-8f-2: "Oturumu bitir": özet verilirse önce `herkes` notu olarak yayınlanır (oturuma bağlanır), sonra açık
 * oturum kapanır. Oda açık kalırsa yeni oturum `yeniOturum` ile başlar.
 */
export function oturumuBitir(odaId: string, kampanyaId: string, ozet: { baslik: string; metin: string } | null): Kampanya | null {
  const k = kampanyaOku(kampanyaId);
  const acik = k && acikOturum(k);
  if (!k || !acik) return k;
  let notId: string | null = null;
  if (ozet) {
    const r = gmNotYaz(kampanyaId, odaId, { baslik: ozet.baslik, metin: ozet.metin, gorunurluk: 'herkes', oturumId: acik.id });
    if (typeof r === 'object') notId = r.id;
  }
  const h = aktifHost(odaId);
  if (h?.kampanyaId === kampanyaId) for (const u of h.uyeler.values()) if (u.oyuncuId) kampanyaGuncelle(kampanyaId, (x) => oyuncuKopyalari(x, u.oyuncuId as string, [...u.kopyalar.values()], new Date().toISOString()));
  return kampanyaGuncelle(kampanyaId, (x) => { const simdi = new Date().toISOString(); return oturumBitir(notId ? oturumOzetiBagla(x, notId, simdi) : x, simdi); });
}

/** Görev ODA-8f-2: oda açıkken yeni oturum (odadaki kampanya oyuncuları katılanlara yazılır). */
export function yeniOturum(odaId: string, kampanyaId: string): Kampanya | null {
  const h = aktifHost(odaId);
  if (!h || h.kampanyaId !== kampanyaId) return null;
  return kampanyaGuncelle(kampanyaId, (k) => {
    const simdi = new Date().toISOString();
    let r = oturumBaslat(k, newId(), h.kod, simdi);
    for (const u of h.uyeler.values()) if (u.oyuncuId) r = oyuncuGordu(r, u.oyuncuId, u.ad, simdi);
    return r;
  });
}

/**
 * HIZALANMA-DUZENLE "Odadan at" (`nolar`: biten üyelikler). Oda çevrimiçiyse host'tan (bağlı oyuncu hemen öğrenir), değilse yalnız
 * defterde: oyuncu bu odaya sonraki bağlantısında öğrenir. Kampanyasız kapalı odanın yeni defteri döner (çağıran oda kaydına yazar).
 */
export function uyelikleriAt(o: Oda, nolar: readonly string[]): UyelikKaydi[] | null {
  const h = aktifHost(o.id);
  if (h) { h.uyelikleriBitir(nolar); return null; }
  const simdi = new Date().toISOString(), d = uyelikBitir(odaDefteri(o), new Set(nolar), simdi);
  return o.kampanyaId && kampanyaGuncelle(o.kampanyaId, (k) => kampanyaUyelikleri(k, d, simdi)) ? null : d;
}

/** "Kampanyayı bitir": bütün üyeler atılır, kampanya silinir; atılanlar listesi oda kaydına geçmek üzere döner. */
export function kampanyaBitir(o: Oda): UyelikKaydi[] {
  const h = aktifHost(o.id);
  h?.hepsiniAt();
  const d = h ? [...h.uyelikler()] : odaDefteri(o);
  const son = uyelikBitir(d, new Set(surenUyelikler(d).map((x) => x.no)), new Date().toISOString());
  if (o.kampanyaId) kampanyaSil(o.kampanyaId);
  h?.kampanyaAyarla(null);
  return son;
}

export async function cevrimiciKapat(): Promise<void> {
  const a = aktif;
  // Görev ODA-8f: kapanmadan önce son kopyalar kampanyaya, oturum biter.
  const kid = a?.host.kampanyaId;
  if (a && kid) {
    for (const u of a.host.uyeler.values()) if (u.oyuncuId) kampanyaGuncelle(kid, (k) => oyuncuKopyalari(k, u.oyuncuId as string, [...u.kopyalar.values()], new Date().toISOString()));
    kampanyaGuncelle(kid, (k) => oturumBitir(k, new Date().toISOString()));
  }
  aktif = null;
  hostBagi = 'bagli';
  canliYaz(null);
  if (a) await a.host.kapat('gm');
  hostOlaylari.yay({ tur: 'uyeler' });
}

/** GM savaş ekranının olay günlüğü (her değişiklikte): etkin host varsa yayar. */
export function hostYayinla(odaId: string, events: BattleEvent[]): void {
  aktifHost(odaId)?.yayinla(events);
}

/**
 * Görev ODA-2: GM'in savaş ekranı host'a bağlanır. Yetkisi denetlenmiş uzak komutlar `komut`'a gelir; ekran boşken
 * çalıştırır ve `sonuc` ile bildirir. `remote`: zar akışı uzak oyuncunun zar/tepki istemini onun cihazına yollar.
 */
/**
 * Zar/tepki istemini sahibinin cihazına yollayan soru (savaş ekranı ve kurulum ekranının zar akışı). `ownerOf`: savaşçı
 * kimliğinden `ownerId` (karakter kimliği). Etkin host yoksa null.
 */
export function uzakSorucu(odaId: string, ownerOf: (combatantId: string) => string | null | undefined): RemoteAsker | null {
  const host = aktifHost(odaId);
  if (!host) return null;
  const sahibi = (id: string | undefined) => (id ? host.sahibi(ownerOf(id)) : null);
  return {
    dice: (req: DiceRequest) => { const ist = sahibi(req.by); if (!ist) return null; const r = host.zarIste(ist, req); return { id: r.istekId, result: r.sonuc }; },
    reaction: (req: ReactionRequest) => { const ist = sahibi(req.reactorId); if (!ist) return null; const r = host.tepkiSor(ist, req); return { id: r.istekId, result: r.sonuc }; },
    close: (id) => host.istemKapat(id),
  };
}

/** Görev ODA-4: savaş ekranının gördüğü uzak sahip (kopukluk rozeti ve GM karar menüsü). */
export interface UzakSahip { istemciId: string; ad: string; bagli: boolean; karar: UyeKarari | null }

export interface HostKoprusu {
  remote: RemoteAsker;
  sonuc: (k: UzakKomut, hata: string | null) => void;
  kapat: () => void;
  /** Görev ODA-4: bu karakterin (ownerId) uzak sahibi; yoksa null (GM cihazındaki karakter). */
  sahip: (ownerId: string | null | undefined) => UzakSahip | null;
  karar: (istemciId: string, k: UyeKarari | null) => void;
  /** Bu karakter yapay zekâya verildi mi (GM kararı). */
  yz: (ownerId: string | null | undefined) => boolean;
  /** Üye bağlantısı ya da kararı değişince. */
  abone: (fn: () => void) => () => void;
}

export function hostSavasBagla(odaId: string, komut: (k: UzakKomut) => void, durum: () => BattleState): HostKoprusu | null {
  const host = aktifHost(odaId);
  const remote = uzakSorucu(odaId, (id) => durum().combatants[id]?.ownerId);
  if (!host || !remote) return null;
  host.yurutucu = komut;
  return {
    remote,
    sonuc: (k, hata) => host.komutSonucu(k.istemciId, k.istekId, hata),
    kapat: () => { if (host.yurutucu === komut) host.yurutucu = null; for (const i of host.acikIstemler()) host.istemKapat(i.istekId); },
    sahip: (ownerId) => { const u = host.uyesi(ownerId); return u ? { istemciId: u.istemciId, ad: u.ad, bagli: u.bagli, karar: u.karar ?? null } : null; },
    karar: (id, k) => host.kararVer(id, k),
    yz: (ownerId) => !!ownerId && host.yzKarakterler.has(ownerId),
    abone: (fn) => hostOlaylari.ekle((e) => { if (e.tur === 'karar' || e.tur === 'uyeler') fn(); }),
  };
}

/** Bu tepki uzak bir oyuncunun mu (GM cihazında yerel tepki ayarı yerine o oyuncuya sorulur). */
export function uzakSahipMi(odaId: string, state: BattleState, combatantId: string): boolean {
  const host = aktifHost(odaId);
  return !!host && !!host.sahibi(state.combatants[combatantId]?.ownerId);
}

// ---- istemci (oyuncu sekmesi) ----

let istemci: OdaIstemci | null = null;
let oturum: Session | null = null;
/** Görev ODA-4: istemci bağlantısı (kopunca kendiliğinden yeniden bağlanır). */
export type IstemciBaglantisi = 'bagli' | 'yeniden' | 'koptu';
let baglanti: IstemciBaglantisi = 'bagli';
let yenidenZamani: ReturnType<typeof setTimeout> | null = null;
/**
 * Yeniden bağlanma: 4 sn arayla en çok 3 dakika (Game Master sayfayı yeniliyor olabilir). Aralık aktarıcının katılım hız
 * sınırının (dakikada 20) altında kalır. Görev ODA-7: internet odasında GM 24 saat beklenir: 8 sn arayla 3 dakika, sonra
 * 30 sn arayla (aynı evdeki birkaç oyuncu IP başına dakikada 60 katılım sınırının altında kalır).
 */
const YENIDEN_MS = 4000, YENIDEN_DENEME = 45;
const INTERNET_ILK_MS = 8000, INTERNET_ILK_DENEME = 22, INTERNET_SONRA_MS = 30_000, INTERNET_DENEME = 22 + 2880;
export const istemciBaglantisi = (): IstemciBaglantisi => baglanti;
/** Görev ODA-7: bağlantı Game Master'ın kopmasıyla gitti (oyuncu GM'i bekliyor). */
let gmYok = false;
/**
 * Görev ODA-8f: host katılımı reddetti (onay, engel, sürüm, anahtar). Aktarıcı reddedilen adayın bağlantısını kapatır;
 * bu kopma yeniden bağlanma sayılmaz (yoksa reddedilen istek Game Master'a tekrar tekrar düşer). Yeni katılımda sıfırlanır.
 */
let reddedildi = false;
/** HIZALANMA-DUZENLE: Game Master bu cihazın oyuncusunu odadan attı (lobi bunu gösterip oturumu bırakır). */
let atildi = false;
export const atildiMi = (): boolean => atildi;
export const gmBekleniyor = (): boolean => gmYok && baglanti === 'yeniden';
function baglantiAyarla(b: IstemciBaglantisi): void {
  if (baglanti === b) return;
  baglanti = b;
  if (oturum) { oturum = { ...oturum }; oturumAbone.yay(oturum); }
}
function yenidenBaslat(c: OdaIstemci, deneme = 0): void {
  if (istemci !== c) return;
  const internet = secilen === 'internet';
  if (deneme >= (internet ? INTERNET_DENEME : YENIDEN_DENEME)) { baglantiAyarla('koptu'); return; }
  baglantiAyarla('yeniden');
  const ms = !internet ? YENIDEN_MS : deneme < INTERNET_ILK_DENEME ? INTERNET_ILK_MS : INTERNET_SONRA_MS;
  yenidenZamani = setTimeout(() => {
    yenidenZamani = null;
    void c.yenidenBaglan().then((ok) => { if (istemci !== c) return; if (ok) { gmYok = false; baglantiAyarla('bagli'); } else yenidenBaslat(c, deneme + 1); });
  }, ms);
}

// ---- Görev ODA-4 (madde 8): savaş sonucu ----

export interface BekleyenSonuc { kimlik: string; karakterId: string; durum: SavedCharacter['status'] }
const bekleyenSonuclar = new Map<string, BekleyenSonuc>();
const uygulananSonuclar = new Set<string>();
export const savasSonuclari = (): BekleyenSonuc[] => [...bekleyenSonuclar.values()];
/** Sonuç uygulandı ya da atlandı. */
export function sonucKapat(kimlik: string): void { bekleyenSonuclar.delete(kimlik); uygulananSonuclar.add(kimlik); }
/**
 * Sonuç karaktere sorusuz yazılabilir mi: asıl karakter kopya gönderildiğinden beri değişmedi (Karar 8). Değiştiyse
 * oyuncuya "üzerine yaz / atla" sorulur. Gönderim bu sayfada bilinmiyorsa (sayfa yenilendi) sorulur.
 */
export function sonucSorusuz(ch: SavedCharacter): boolean {
  const g = istemci?.gonderilen.get(ch.id);
  return !!g && g === kanonikJson(ch);
}
/** Sonucu karaktere uygular (yalnız savaşlar arası durum). */
export const sonucUygula = (ch: SavedCharacter, r: BekleyenSonuc): SavedCharacter => (r.durum ? { ...(r.durum.dead ? kadroYaz(ch, true) : ch), status: r.durum } : ch);
const oturumAbone = dinleyiciler<Session>();
const istemAbone = dinleyiciler<RemotePrompt>();
/** Cevaplanmamış istemler: ekran değişince (lobi ↔ savaş) yeni abone bunları yeniden alır. */
const acikIstemler = new Map<string, RemotePrompt>();
function istemAc(p: RemotePrompt): void { acikIstemler.set(p.id, p); istemAbone.yay(p); }

export const aktifIstemci = (): OdaIstemci | null => istemci;

/** Görev ODA-6a: bildirimdeki alan adları (bilinmeyen alanlar sayıyla). */
function alanMetni(alanlar: string[], once: SavedCharacter | undefined, sonra: SavedCharacter): string {
  const C = t().odaCevrimici;
  const parca: string[] = [];
  let digeri = 0;
  for (const a of alanlar) {
    if (a === 'sheet.level') parca.push(C.fieldLevel(once?.sheet.level ?? 0, sonra.sheet.level));
    else if (C.fieldNames[a]) parca.push(C.fieldNames[a] as string);
    else digeri++;
  }
  if (digeri) parca.push(C.fieldOther(digeri));
  return [...new Set(parca)].join(', ');
}

/** Görev ODA-6a: kopyanın odadaki yeni hâli asıl karaktere (gönderilmemiş yerel değişiklik korunur; çakışan alanda oda kazanır). */
function kopyaGeldi(c: OdaIstemci, o: Extract<IstemciOlayi, { tur: 'karakter_degisti' }>): void {
  const C = t().odaCevrimici;
  const baskasi = o.kimden !== c.istemciId && o.alanlar.length > 0;
  const bildirim = [
    baskasi ? C.gmChanged(o.kopya.sheet.name, alanMetni(o.alanlar, o.onceki, o.kopya)) : '',
    o.cakisan?.length ? C.conflict(alanMetni(o.cakisan, o.onceki, o.kopya)) : '',
  ].filter(Boolean).join(' ');
  asilKarakterYaz((list) => {
    const ch = list.find((x) => x.id === o.karakterId);
    if (!ch) return list;
    // Önceki oda hâli bilinmiyorsa (sayfa yenilendi) odadaki hâl geçerli.
    const birlesik = o.onceki ? ucYonluBirlestir(o.onceki, o.kopya, ch).sonuc : o.kopya;
    // HIZALANMA-DUZENLE: hizalanma hep odadakinden (yalnız dinlenme sayaçları bu cihazdan); odanın üyeliği listeye eklenir, öbür odalarınki kalır.
    const { hizalanma: _h, ...r } = birlesik;
    const uye = uyelikleriOf(o.kopya)[0], uyelikler = uyelikleriOf(ch);
    const yeni = uyelikYaz<SavedCharacter>({ ...r, ...(o.kopya.hizalanma ? { hizalanma: withCounters(o.kopya.hizalanma, birlesik.hizalanma) } : {}) }, uye ? uyelikKat(uyelikler, uye) : uyelikler);
    if (kanonikJson(yeni) === kanonikJson(ch)) return list;
    c.gonderilen.set(ch.id, kanonikJson(yeni));
    return list.map((x) => (x.id === ch.id ? yeni : x));
  }, bildirim || undefined);
}

/** Görev ODA-6b: özel mesaj bildirimi (oyuncu cihazı; okunmamış sayısı istemcide). */
const ozelAbone = dinleyiciler<void>();
export const ozelAboneOl = (fn: () => void): (() => void) => ozelAbone.ekle(fn);

/** Görev ODA-8c: masa zarı bildirimi (oyuncu cihazı: yeni kayıt, geçmiş ya da ret; GM cihazında `hostAbone` `zar`). */
const zarAbone = dinleyiciler<Extract<IstemciOlayi, { tur: 'zar' | 'zar_red' }>>();
export const zarAboneOl = (fn: (o: Extract<IstemciOlayi, { tur: 'zar' | 'zar_red' }>) => void): (() => void) => zarAbone.ekle(fn);

/** Görev ODA-8d: oyuncu cihazında sis değişti (görünüm `aktifIstemci()?.sis`; GM cihazında `hostAbone` `sis`). */
const sisAbone = dinleyiciler<void>();

/** Görev ODA-8f-2: oyuncu cihazında notlar değişti ya da not reddedildi (notlar `aktifIstemci()?.notlar`; GM'de `hostAbone` `not`). */
const notAbone = dinleyiciler<Extract<IstemciOlayi, { tur: 'not' | 'not_red' }>>();
export const notAboneOl = (fn: (o: Extract<IstemciOlayi, { tur: 'not' | 'not_red' }>) => void): (() => void) => notAbone.ekle(fn);
/** Görev ODA-8f-2: bu cihazın odadaki kampanyada oyuncu kimliği (kendi notlarını tanımak için); kampanyasız odada null. */
export function oyuncuKimligim(): string | null {
  const kid = istemci?.kampanyaId;
  return kid ? oyuncuKimligi(kampanyaSirri(cihazSirri(), kid)) : null;
}
export const sisAboneOl = (fn: () => void): (() => void) => sisAbone.ekle(fn);

/**
 * Görev ODA-8e: oyuncu cihazında çizgiler değişti ya da işaret geldi (çizgiler `aktifIstemci()?.cizgiler`; GM cihazında
 * `hostAbone` `cizim`/`isaret`).
 */
const cizimAbone = dinleyiciler<Extract<IstemciOlayi, { tur: 'cizim' | 'isaret' }>>();
export const cizimAboneOl = (fn: (o: Extract<IstemciOlayi, { tur: 'cizim' | 'isaret' }>) => void): (() => void) => cizimAbone.ekle(fn);

/** Bu cihazdaki karakterlerin üyelik numaraları (katılırken gösterilir). */
function uyelikNumaralari(): string[] {
  let out: string[] = [];
  asilKarakterYaz((list) => { out = list.flatMap((c) => uyelikleriOf(c).map((u) => u.no)); return list; });
  return out;
}

/** HIZALANMA-DUZENLE: odadan atıldı: yalnız biten üyelikler karakterlerden kalkar; başka odaya üye olmayanın kilidi açılır. */
function odadanAtildi(c: OdaIstemci, bitenler: readonly string[]): void {
  atildi = true;
  c.kopyalar.clear();
  const acilan: string[] = [], kilitli: string[] = [];
  asilKarakterYaz((list) => {
    acilan.length = kilitli.length = 0;
    const bitti = (x: SavedCharacter) => uyelikleriOf(x).some((u) => bitenler.includes(u.no));
    return list.some(bitti) ? list.map((x) => {
      if (!bitti(x)) return x;
      const kalan = uyelikCikar(uyelikleriOf(x), bitenler);
      if (kalan.length) kilitli.push(`${x.sheet.name} (${kalan.map((u) => u.ad).join(', ')})`); else acilan.push(x.sheet.name);
      return uyelikYaz(x, kalan);
    }) : list;
  });
  if (acilan.length || kilitli.length) asilKarakterYaz((list) => list, t().odaCevrimici.kickedNote(acilan.join(', '), kilitli.join(', ')));
}

function oturumGuncelle(c: OdaIstemci, o: IstemciOlayi): void {
  if (o.tur === 'karakter_degisti') { kopyaGeldi(c, o); return; }
  if (o.tur === 'zar' || o.tur === 'zar_red') { zarAbone.yay(o); return; }
  if (o.tur === 'sis') { sisAbone.yay(); return; }
  if (o.tur === 'not' || o.tur === 'not_red') { notAbone.yay(o); return; }
  if (o.tur === 'cizim' || o.tur === 'isaret') { cizimAbone.yay(o); return; }
  if (o.tur === 'ozel') { ozelAbone.yay(); return; }
  if (o.tur === 'karakter_sonuc') {
    if (!uygulananSonuclar.has(o.kimlik)) bekleyenSonuclar.set(o.kimlik, { kimlik: o.kimlik, karakterId: o.karakterId, durum: o.durum as SavedCharacter['status'] });
    return;
  }
  if (o.tur === 'baglanti') {
    if (o.d.tur === 'koptu' && o.d.neden === 'host') gmYok = true;
    if (o.d.tur === 'koptu' && o.d.neden !== 'degisti' && o.d.neden !== 'hiz' && istemci === c && !yenidenZamani && !reddedildi) yenidenBaslat(c);
    return;
  }
  if (o.tur === 'red') { reddedildi = true; if (yenidenZamani) clearTimeout(yenidenZamani); yenidenZamani = null; if (o.neden === 'atildi') { odadanAtildi(c, o.bitenler ?? []); baglantiAyarla('koptu'); } return; }
  if (o.tur === 'kapandi') { if (yenidenZamani) clearTimeout(yenidenZamani); yenidenZamani = null; baglantiAyarla('koptu'); return; }
  if (o.tur === 'kabul') { gmYok = false; baglantiAyarla('bagli'); }
  if (o.tur === 'komut_red' && oturum) {
    const C = t().odaCevrimici;
    oturum = { ...oturum, error: o.hata && o.neden === 'gecersiz' ? o.hata : C.cmdRejected[o.neden] ?? o.neden };
    oturumAbone.yay(oturum);
    return;
  }
  if (o.tur === 'zar_iste') { istemAc({ kind: 'dice', id: o.istekId, request: o.istek, answer: (v) => { acikIstemler.delete(o.istekId); c.zarCevap(o.istekId, v); } }); return; }
  if (o.tur === 'tepki_sor') { istemAc({ kind: 'reaction', id: o.istekId, request: o.istek, answer: (a: ReactionAnswer) => { acikIstemler.delete(o.istekId); c.tepkiCevap(o.istekId, a); } }); return; }
  if (o.tur === 'istem_iptal') { if (acikIstemler.delete(o.istekId)) istemAbone.yay({ kind: 'cancel', id: o.istekId }); return; }
  if (o.tur === 'oda' && c.oda) { setViewerHpVis((HP_VIS as readonly string[]).includes(c.oda.hpGorunurluk) ? c.oda.hpGorunurluk as HpVis : 'tam'); return; }
  if (o.tur !== 'savas') return;
  if (!c.durum) { oturum = null; return; }
  // Görev ODA-3: oturumun olayları ve günlüğü izleyiciye göre süzülür (yalnız gösterim; durum host'unkiyle aynı).
  const iz = izleyiciOf(c);
  const sec = { hp: (c.oda?.hpGorunurluk ?? 'tam') as HpVis };
  oturum = o.sifirlandi || !oturum
    ? createSession(c.durum, olaylariSuz(c.olaylar, null, c.durum, iz, sec))
    : ((yeni, eski) => {
      const events = [...eski.events, ...yeni];
      // DONUSUM-ANIM: kopukken olmuş olaylar geçmiştir (efekti oynamaz); sınır sonraki olaylarda da taşınır.
      const gecmisSonu = o.gecmis ? events.length : eski.gecmisSonu;
      return { state: c.durum as BattleState, events, lines: [...eski.lines, ...describeEvents(yeni, c.durum as BattleState)], error: null, ...(gecmisSonu ? { gecmisSonu } : {}) };
    })(olaylariSuz(o.yeni, oturum.state, c.durum, iz, sec), oturum);
  oturumAbone.yay(oturum);
}

/**
 * Kodla katılır (sekmede saklanan istemciId ve yeniden girişte anahtar). Oda yoksa `BaglantiHatasi('oda_yok')`.
 */
export async function kodlaKatil(p: { kod: string; ad: string; istemciId?: string; anahtar?: string }): Promise<OdaIstemci> {
  if (istemci) await istemciAyril();
  const istemciId = p.istemciId ?? istemciIdUret(guvenliRng());
  reddedildi = false;
  atildi = false;
  for (const tur of denenecek(p.kod)) {
    const c = new OdaIstemci({
      transport: baglantiSec(tur), kod: p.kod, istemciId, ad: p.ad, surum: yerelSurum(), yeniBaglanti: () => baglantiSec(tur),
      uyelikler: uyelikNumaralari,
      // Görev ODA-8f: kampanyalı odada bu cihazın o kampanyaya özel sırrı (cihaz sırrı cihazda kalır).
      kampanyaKaniti: (kid: string) => kampanyaSirri(cihazSirri(), kid),
      ...(p.anahtar ? { anahtar: p.anahtar } : {}),
      uyar: (m) => { console.warn(m); },
    });
    c.abone((o) => oturumGuncelle(c, o));
    try {
      await c.baglan();
    } catch (e) {
      if (!(e instanceof BaglantiHatasi) || e.neden === 'hiz') throw e;
      continue; // bu türde oda yok ya da tür kapalı: sonraki tür
    }
    secilen = tur;
    istemci = c;
    donusBirak?.();
    donusBirak = kurtarmaKaynagi('katil', () => ({ katil: { kod: p.kod, ad: p.ad } }));
    oturum = null;
    baglanti = 'bagli';
    // Görev ODA-6a: oyuncunun kendi kaydı (sihirbaz, dinlenme…) odadaki kopyaya yama olarak gider; savaşta kâğıt kilitli.
    canliGondericiAyarla((list) => {
      if (istemci !== c || c.oda?.asama === 'savas' || c.oda?.asama === 'kurulum') return;
      for (const ch of list) if (c.kopyalar.has(ch.id)) c.karakterDegistir(ch);
    });
    return c;
  }
  throw new BaglantiHatasi('oda_yok');
}

/** Görev SAGLAMLIK: sayfa yenilenirse aynı odaya dönülsün. */
let donusBirak: (() => void) | null = null;

export async function istemciAyril(): Promise<void> {
  const c = istemci;
  istemci = null;
  donusBirak?.();
  donusBirak = null;
  oturum = null;
  canliGondericiAyarla(null);
  setViewerHpVis(null);
  if (yenidenZamani) clearTimeout(yenidenZamani);
  yenidenZamani = null;
  baglanti = 'bagli';
  gmYok = false;
  acikIstemler.clear();
  if (c) await c.ayril();
}

/** Görev ODA-3: bu cihazın izleyicisi: oyuncu rolünde kendi karakter kopyaları (savaşta `ownerId`), yoksa izleyici. */
function izleyiciOf(c: OdaIstemci): Izleyici {
  if (c.rol !== 'oyuncu') return { tur: 'izleyici' };
  return { tur: 'oyuncu', ownerIds: c.oda?.uyeler.find((u) => u.istemciId === c.istemciId)?.karakterler ?? [] };
}

/** Bu cihazın oyuncusu savaştaki bir karakterin sahibi mi (dokunma açık, komutlar host'a). */
function kontrolVar(): boolean {
  const c = istemci;
  if (!c || c.rol !== 'oyuncu' || !c.durum || !c.oda) return false;
  const benim = new Set(c.oda.uyeler.find((u) => u.istemciId === c.istemciId)?.karakterler ?? []);
  return Object.values(c.durum.combatants).some((x) => !!x.ownerId && benim.has(x.ownerId));
}

/** Oyuncu sekmesinin savaş oturumu: izleme; kendi karakteri varsa komut ve istemler (O2). */
export const izleme: SessionWatch = {
  current: () => oturum,
  subscribe: (fn) => oturumAbone.ekle(fn),
  control: kontrolVar,
  send: (cmd: Command) => { istemci?.komutGonder(cmd); },
  prompts: (fn) => { for (const p of [...acikIstemler.values()]) fn(p); return istemAbone.ekle(fn); },
  viewer: () => (istemci ? izleyiciOf(istemci) : { tur: 'izleyici' }),
  connection: () => baglanti,
  connectionNote: () => (gmBekleniyor() ? t().odaCevrimici.gmWaiting : null),
};
