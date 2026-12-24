/**
 * Görev ODA-1 (O1): çevrimiçi oda arayüzü (aynı tarayıcıdaki sekmeler; ODA-TASARIM.md §7 O1). GM'in "Çevrimiçi aç"
 * paneli (kod, katılanlar, karakter kopyaları) ve oyuncunun "Kodla katıl" + lobisi (karakter kopyası gönder/geri al,
 * savaşı izle). Bağlantı ve oda çekirdeği `src/room/` (saf), uygulama yapıştırıcısı `odaCanli.ts`. Tembel: yalnız oda
 * ekranlarıyla (`OdaScreens`) yüklenir.
 */
import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { t } from '../i18n';
import type { Oda } from '../oda/model';
import { addOnlineCopy, clearOnlineCopies, removeOnlineCopy, updateOnlineCopy } from '../oda/store';
import { GmHerkeseMesaj, GmUyeMesaji, OyuncuMesajKutusu } from './OdaMesaj';
import { odaDefteri } from '../oda/kampanyaStore';
import { bekleyenAtilanlar, uyelikGruplari } from '../room/masa/uyelik';
import type { SavedCharacter } from '../rules/builder';
import { aktifMi, kadroOf } from '../rules/kadro';
import type { RemotePrompt, SessionWatch } from '../ui/session';
import { DicePrompt } from '../ui/DicePrompt';
import { sheetClassLevel } from '../ui/classLabel';
import { BaglantiHatasi } from '../room/transport';
import { APK_BUILD } from '../app/apk';
import { yenileVeDon } from '../app/kurtarma';
import { internetKodMu, kodGecerli, kodGoster, kodTemizle } from '../room/code';
import type { IstemciOlayi, OdaIstemci } from '../room/client';
import {
  aktifHost, aktifHostTuru, aktifIstemci, cevrimiciAc, cevrimiciKapat, diriltilebilir, hostAbone, hostDirilt, hostOdaGuncelle, istemciAyril, izleme, kodlaKatil,
  savasSonuclari, sonucKapat, sonucSorusuz, sonucUygula, istemciBaglantisi, katilimAdresleri, katilimOnayi, katilimOnayiAyarla,
  gmBekleniyor, hostBaglantisi, internetSunucusu, atildiMi, uyelikleriAt,
} from './odaCanli';

/** Görev ODA-7: internet odası davet bağlantısı (uygulama http(s)'ten açıldıysa: bu sayfa + `?oda=<kod>`). */
const davetBaglantisi = (kod: string): string | null =>
  /^https?:$/.test(location.protocol) ? `${location.origin}${location.pathname}?oda=${kod}` : null;
/** Görev ODA-7: kullanım koşulları bağlantısı (build'deki `VITE_ODA_KOSULLAR`; yoksa yalnız kısa kural notu). */
/** Görev ODA-8a: Game Master'ın masa özeti (tembel). */
/** Görev ODA-8c: ortak zar günlüğü (lobide kat; yeni zar tepside oynar). */
const ZarGunluguPanel = lazy(() => import('./masa/ZarGunlugu').then((m) => ({ default: m.ZarGunluguPanel })));
const MasaOzetiPanel = lazy(() => import('./masa/MasaOzeti').then((m) => ({ default: m.MasaOzetiPanel })));
/** Görev ODA-8f: kampanya (Game Master) ve cihaz kimliği (oyuncu); tembel. */
const KampanyaPaneli = lazy(() => import('./masa/KampanyaPaneli').then((m) => ({ default: m.KampanyaPaneli })));
const CihazKimligi = lazy(() => import('./masa/KampanyaPaneli').then((m) => ({ default: m.CihazKimligi })));
const NotDefteriPanel = lazy(() => import('./masa/NotDefteri').then((m) => ({ default: m.NotDefteriPanel })));

const kosullarAdresi = (): string | null => { const u = (import.meta.env.VITE_ODA_KOSULLAR as string | undefined)?.trim(); return u && /^https:\/\//.test(u) ? u : null; };
function KuralNotu() {
  const C = t().odaCevrimici;
  const u = kosullarAdresi();
  return <p className="mute oda-kural-notu">{C.rulesNote}{u && <> <a href={u} target="_blank" rel="noopener noreferrer">{C.terms}</a></>}</p>;
}

const useYenile = (): (() => void) => { const [, set] = useState(0); return () => set((n) => n + 1); };

/** HIZALANMA-DUZENLE: şu an odada olmayan üyeler (kilitli karakterleriyle) ve atıldığını henüz öğrenmeyenler; oda kapalıyken de. */
function OdadaOlmayanlar(props: { room: Oda; onChange: (fn: (o: Oda) => Oda) => void }) {
  const C = t().odaCevrimici, yenile = useYenile();
  const host = aktifHost(props.room.id);
  const d = host?.uyelikler() ?? odaDefteri(props.room);
  const gruplar = uyelikGruplari(d).filter((g) => !g.kayitlar.some((k) => host?.uyeler.has(k.uyeId)));
  const bekleyen = bekleyenAtilanlar(d);
  if (!gruplar.length && !bekleyen.length) return null;
  return (
    <div data-testid="oda-olmayanlar">
      {gruplar.length > 0 && <>
        <h3>{C.absent}</h3>
        <p className="mute">{C.absentHelp}</p>
        <ul className="oda-list">
          {gruplar.map((g) => (
            <li key={g.anahtar} className="oda-card">
              <div className="oda-card-text"><strong>{g.ad}</strong> <small className="mute">🔒 {g.kayitlar.map((k) => k.karakterAd).join(', ')}</small></div>
              <button type="button" className="ghost" data-testid="oda-at-kopuk" onClick={() => {
                if (!window.confirm(C.kickConfirm(g.ad))) return;
                const yeni = uyelikleriAt(props.room, g.kayitlar.map((k) => k.no));
                if (yeni) props.onChange((o) => ({ ...o, uyelikler: yeni }));
                yenile();
              }}>{C.kick}</button>
            </li>
          ))}
        </ul>
      </>}
      {bekleyen.length > 0 && <p className="mute" data-testid="oda-atilan-bekleyen">{C.pendingKick(bekleyen.map((k) => k.karakterAd).join(', '))}</p>}
    </div>
  );
}

/** Game Master: odayı çevrimiçi aç/kapat, kod ve katılanlar. Karakter kopyaları oda kaydına yazılır. */
export function OdaCevrimiciPanel(props: { room: Oda; onChange: (fn: (o: Oda) => Oda) => void; /** Görev ODA-6a: kopyayı sihirbazda düzenle. */ onEditCopy?: (c: SavedCharacter) => void }) {
  const C = t().odaCevrimici;
  const yenile = useYenile();
  const [hata, setHata] = useState<string | null>(null);
  /** Görev SAGLAMLIK: bu (Game Master) sayfa eski olduğu için bir oyuncu giremedi. */
  const [eski, setEski] = useState(false);
  const [aciliyor, setAciliyor] = useState(false);
  const change = useRef(props.onChange);
  change.current = props.onChange;
  const room = props.room;
  useEffect(() => { hostOdaGuncelle(room, true); });
  useEffect(() => () => hostOdaGuncelle(room, false), [room.id]);
  useEffect(() => hostAbone((e) => {
    if (e.tur === 'reddedildi' && e.eski === 'host') setEski(true);
    if (e.tur === 'karakter_geldi') change.current((o) => addOnlineCopy(o, { karakterId: e.kopya.id, istemciId: e.istemciId, kopya: e.kopya, kopyaZamani: new Date().toISOString() }));
    if (e.tur === 'karakter_gitti') change.current((o) => removeOnlineCopy(o, e.karakterId));
    // Görev ODA-6a: kopyanın yeni hâli (GM, oyuncu ya da savaş sonucu) oda kaydına.
    if (e.tur === 'karakter_degisti') change.current((o) => updateOnlineCopy(o, e.kopya, e.rev));
    // HIZALANMA-DUZENLE: kampanyasız odanın üyelik defteri oda kaydında (kampanyalıda odaCanli yazar).
    if (e.tur === 'uyelik') change.current((o) => (o.kampanyaId ? o : { ...o, uyelikler: [...e.uyelikler] }));
    yenile();
  }), []);
  // Görev ODA-6a: lobi kapalıyken gelen sürümler (oda kaydı odaCanli'den yazıldı ama bu ekranın durumu eski olabilir).
  useEffect(() => {
    const h = aktifHost(room.id);
    if (!h) return;
    const eski = h.kopyalar().filter(({ kopya }) => (room.cevrimici.find((g) => g.karakterId === kopya.id)?.rev ?? 0) < h.karakterRev(kopya.id));
    if (eski.length) change.current((o) => eski.reduce((r, { kopya }) => updateOnlineCopy(r, kopya, h.karakterRev(kopya.id)), o));
  }, [room.id]);
  const [mesajUye, setMesajUye] = useState<string | null>(null);
  // Görev ODA-4: sayfa yenilendiyse önceki çevrimiçi oda aynı kodla, kayıtlı üyelerle geri açılır.
  useEffect(() => { if (diriltilebilir(room.id)) void hostDirilt(room.id, room).then(() => yenile()); }, [room.id]);
  const host = aktifHost(room.id);
  const tur = aktifHostTuru();
  const ac = async () => {
    setAciliyor(true); setHata(null);
    try {
      const h = await cevrimiciAc(room);
      change.current((o) => ({ ...o, kod: h.kod }));
    } catch (e) {
      setHata(e instanceof BaglantiHatasi && e.neden === 'kod_dolu' ? C.codeTaken : C.openFailed);
    }
    setAciliyor(false);
  };
  const kapat = async () => { await cevrimiciKapat(); change.current(clearOnlineCopies); };
  const uyeler = host ? [...host.uyeler.values()] : [];
  // Görev ODA-5 (madde 6): telefonların açacağı adres (oda sunucusunun yerel ağ adresi + `?oda=<kod>`).
  const [adresler, setAdresler] = useState<string[]>([]);
  const kod = host?.kod ?? '';
  useEffect(() => { if (kod && tur === 'yerel-ag') void katilimAdresleri(kod).then(setAdresler); else setAdresler([]); }, [kod, tur]);
  const istekler = host?.katilimIstekleri() ?? [];
  const bag = host ? hostBaglantisi() : 'bagli';
  const davet = host && tur === 'internet' ? davetBaglantisi(host.kod) : null;
  return (
    <section className="panel oda-cevrimici" data-testid="oda-cevrimici">
      <h2>{C.title}</h2>
      {/* ARAYUZ-SADE-3: uzun açıklama (sunucu komutu dahil) katlı; düğme açıkta kalır. */}
      <details className="help-fold"><summary>{C.howTo}</summary><p className="mute">{C.help}</p></details>
      {!host && <div className="set-btns"><button type="button" className="cta" data-testid="oda-cevrimici-ac" disabled={aciliyor} onClick={() => { void ac(); }}>{aciliyor ? C.opening : C.open}</button></div>}
      {hata && <p className="oda-error" role="alert">{hata}</p>}
      <details className="help-fold" data-testid="kampanya-kat"><summary>📜 {t().masaKampanya.open}{room.kampanyaId ? ' ★' : ''}</summary>
        <Suspense fallback={null}><KampanyaPaneli room={room} onChange={props.onChange} /></Suspense>
      </details>
      {/* Görev ODA-8f-2: kampanya notları (oda kapalıyken de kayıttan). */}
      {room.kampanyaId && (
        <details className="help-fold" data-testid="masa-not-kat"><summary>📝 {t().masaNot.open}</summary>
          <Suspense fallback={null}><NotDefteriPanel odaId={room.id} kampanyaId={room.kampanyaId} gm /></Suspense>
        </details>
      )}
      {host && (
        <>
          <p className="oda-kod">{C.code}: <strong data-testid="oda-kod" data-kod={host.kod}>{kodGoster(host.kod)}</strong> <small className="mute">{C.stage[host.asama] ?? host.asama}{tur ? ` · ${C.transport[tur] ?? tur}` : ''}</small></p>
          {bag !== 'bagli' && <p className="oda-error" role="status" data-testid="oda-host-bag">{bag === 'yeniden' ? C.hostReconnecting : bag === 'devredildi' ? C.hostTakenOver : C.hostLost}</p>}
          {eski && <p className="oda-error" role="status" data-testid="oda-host-eski">{C.oldHost} <button type="button" className="ghost" onClick={() => { void yenileVeDon('oda', true); }}>{C.reload}</button></p>}
          {tur === 'internet' && <p className="mute">{C.internetNote}</p>}
          {davet && <p className="mute oda-adres" data-testid="oda-davet">{C.inviteLink} <code>{davet}</code></p>}
          {tur === 'internet' && <KuralNotu />}
          {adresler.length > 0 && <p className="mute oda-adres" data-testid="oda-adres">{C.joinUrl} {adresler.map((a) => <code key={a}>{a}</code>)}</p>}
          {tur === 'sekme' && /^https?:$/.test(location.protocol) && <p className="mute">{C.notServer}</p>}
          <label className="oda-onay"><input type="checkbox" checked={katilimOnayi()} onChange={(e: { target: { checked: boolean } }) => { katilimOnayiAyarla(e.target.checked); yenile(); }} /> {C.approvalToggle}</label>
          {istekler.length > 0 && (
            <>
              <h3>{C.joinRequests}</h3>
              <ul className="oda-list" data-testid="oda-katilim-istekleri">
                {istekler.map((x) => (
                  <li key={x.istemciId} className="oda-card">
                    <div className="oda-card-text"><strong>{x.ad}</strong></div>
                    <button type="button" className="cta" onClick={() => { host?.katilimKarar(x.istemciId, true); yenile(); }}>{C.accept}</button>
                    <button type="button" className="ghost" onClick={() => { host?.katilimKarar(x.istemciId, false); yenile(); }}>{C.reject}</button>
                  </li>
                ))}
              </ul>
            </>
          )}
          <h3>{C.members}</h3>
          {uyeler.length === 0 && <p className="empty-state">{C.noMembers}</p>}
          <ul className="oda-list">
            {uyeler.map((u) => {
              const okunmamis = host?.okunmamis(u.istemciId) ?? 0;
              return (
                <li key={u.istemciId} className="oda-card oda-uye">
                  <div className="oda-card-text"><strong>{u.ad}</strong> <small className="mute">{u.bagli ? C.online : C.offline}{u.rol === 'izleyici' ? ` · ${C.watcher}` : ''}{u.oyuncuId ? ` · ★ ${t().masaKampanya.known}` : ''} · {C.copies(u.kopyalar.size)}{host?.susturulan.has(u.istemciId) ? ` · ${C.mute}` : ''}</small></div>
                  {[...u.kopyalar.values()].map((k) => (
                    <span key={k.id} className="chip on">{k.sheet.name} <small>({sheetClassLevel(k.sheet)} · {C.copyBadge}{aktifMi(k) ? '' : ` · ${t().player.kadro.tabs[kadroOf(k)]}`})</small>
                      {props.onEditCopy && kadroOf(k) !== 'olu' && <button type="button" className="ghost oda-kopya-duzenle" data-testid="oda-kopya-duzenle" disabled={host?.asama === 'savas' || host?.asama === 'kurulum'} onClick={() => props.onEditCopy?.(k)}>✎ {C.editCopy}</button>}
                    </span>
                  ))}
                  <button type="button" className={mesajUye === u.istemciId ? 'cta' : 'ghost'} data-testid="oda-mesaj-uye" aria-label={okunmamis ? C.msgNew(okunmamis) : C.msg}
                    onClick={() => setMesajUye(mesajUye === u.istemciId ? null : u.istemciId)}>✉{okunmamis ? ` ${okunmamis}` : ''}</button>
                  <button type="button" className="ghost" data-testid="oda-at" onClick={() => { if (window.confirm(C.kickConfirm(u.ad))) { host?.at(u.istemciId); yenile(); } }}>{C.kick}</button>
                  {mesajUye === u.istemciId && <GmUyeMesaji odaId={room.id} istemciId={u.istemciId} ad={u.ad} />}
                </li>
              );
            })}
          </ul>
          {uyeler.length > 1 && (
            <details className="help-fold"><summary>✉ {C.msgAllTitle}</summary><GmHerkeseMesaj odaId={room.id} /></details>
          )}
          {/* Görev ODA-8a: masa özeti (HP, yuvalar, kaynaklar, durumlar, eşya). */}
          {uyeler.some((u) => u.kopyalar.size > 0) && (
            <details className="help-fold" data-testid="masa-ozet-ac"><summary>▤ {t().masaOzeti.open}</summary>
              <Suspense fallback={null}><MasaOzetiPanel odaId={room.id} {...(props.onEditCopy && host?.asama !== 'savas' && host?.asama !== 'kurulum' ? { onEditCopy: props.onEditCopy } : {})} /></Suspense>
            </details>
          )}
          <details className="help-fold" data-testid="masa-zar-kat"><summary>🎲 {t().masaZar.open}</summary>
            <Suspense fallback={null}><ZarGunluguPanel odaId={room.id} gm tepsi /></Suspense>
          </details>
          <div className="set-btns"><button type="button" className="ghost" data-testid="oda-cevrimici-kapat" onClick={() => { void kapat(); }}>{C.close}</button></div>
        </>
      )}
      <OdadaOlmayanlar room={room} onChange={props.onChange} />
    </section>
  );
}

interface SekmeKimligi { istemciId?: string; anahtarlar: Record<string, string> }
const KIMLIK = 'rpg-battle-oda-istemci';
/** Sekme başına kimlik (sessionStorage: aynı tarayıcıdaki iki sekme iki ayrı istemci). */
function kimlikOku(): SekmeKimligi {
  try { const v = JSON.parse(sessionStorage.getItem(KIMLIK) ?? '{}') as Partial<SekmeKimligi>; return { ...(typeof v.istemciId === 'string' ? { istemciId: v.istemciId } : {}), anahtarlar: v.anahtarlar && typeof v.anahtarlar === 'object' ? v.anahtarlar : {} }; } catch { return { anahtarlar: {} }; }
}
function kimlikYaz(k: SekmeKimligi): void { try { sessionStorage.setItem(KIMLIK, JSON.stringify(k)); } catch { /* yalnız bu sayfada */ } }

/** Oyuncu: kodla katıl, lobi, karakter kopyası, savaşı izle. */
export function OdaKodlaKatil(props: { characters: SavedCharacter[]; onWatch: (w: SessionWatch) => void; /** Görev ODA-4: savaş sonucunu karakter deposuna yazar. */ onCharacters?: (list: SavedCharacter[]) => void; /** Bütün karakterler (sonuç yazılırken liste bozulmasın). */ allCharacters?: SavedCharacter[];
  /** Görev SAGLAMLIK: sayfa yenilendi: aynı odaya kendiliğinden girer. */ otomatik?: { kod: string; ad: string } }) {
  const C = t().odaCevrimici, O = t().oda;
  const yenile = useYenile();
  // Görev ODA-5 (madde 6): katılım adresindeki kod (`?oda=123456`) hazır gelir.
  const [kod, setKod] = useState(() => { if (props.otomatik) return props.otomatik.kod; try { return kodTemizle(new URLSearchParams(location.search).get('oda') ?? ''); } catch { return ''; } });
  const [ad, setAd] = useState(() => props.otomatik?.ad ?? (props.characters.find(aktifMi) ?? props.characters[0])?.sheet.name ?? '');
  const [hata, setHata] = useState<string | null>(() => (atildiMi() ? C.rejected.atildi ?? null : null));
  const [yenilenir, setYenilenir] = useState(false);
  const [bilgi, setBilgi] = useState<string | null>(null);
  const [bekliyor, setBekliyor] = useState(false);
  const [c, setC] = useState<OdaIstemci | null>(() => (atildiMi() ? null : aktifIstemci()));
  // HIZALANMA-DUZENLE: savaş ekranındayken atıldıysa biten oturum burada bırakılır.
  useEffect(() => { if (atildiMi()) void istemciAyril(); }, []);
  const onWatch = useRef(props.onWatch);
  onWatch.current = props.onWatch;
  // Görev ODA-2: savaş ekranı açılmadan gelen zar istemi (kurulumdaki inisiyatif) lobide sorulur.
  const [istemler, setIstemler] = useState<RemotePrompt[]>([]);
  useEffect(() => (c ? izleme.prompts?.((p) => setIstemler((q) => (p.kind === 'cancel' ? q.filter((x) => x.id !== p.id) : p.kind === 'dice' && !q.some((x) => x.id === p.id) ? [...q, p] : q))) : undefined), [c]);
  useEffect(() => {
    if (!c) return undefined;
    const isle = (o: IstemciOlayi): void => {
      if (o.tur === 'kabul') { const k = kimlikOku(); kimlikYaz({ ...k, istemciId: c.istemciId, anahtarlar: { ...k.anahtarlar, [c.kod]: o.anahtar } }); }
      // Görev SAGLAMLIK: hangi sayfanın eski olduğu söylenir (`eski` göndermeyen host bu denetimden önceki yayındandır).
      if (o.tur === 'red') {
        const eski = o.neden === 'surum' ? o.eski ?? 'host' : null;
        setYenilenir(eski === 'istemci' && !APK_BUILD || eski === 'belirsiz');
        setHata(eski === 'belirsiz' ? `${C.rejected.surum} (${C.versionField[o.ayrinti ?? ''] ?? o.ayrinti ?? ''})` : eski ? C.oldPage[eski === 'istemci' && APK_BUILD ? 'uygulama' : eski] : C.rejected[o.neden] ?? o.neden);
      }
      // Görev ODA-6a: `eski` (taban eskidi) kendiliğinden düzelir; geçersiz canlı değişiklikte ilk sorun da yazılır.
      if (o.tur === 'red' && o.neden === 'atildi') { void istemciAyril(); setC(null); return; }
      if (o.tur === 'karakter_red' && o.neden !== 'eski') setHata(`${C.charRejected[o.neden] ?? o.neden}${o.neden === 'gecersiz' && o.ayrinti && o.ayrinti !== 'kimlik' ? ` ${o.ayrinti}` : ''}`);
      if (o.tur === 'kapandi') setHata(C.closed);
      // Görev ODA-7: kopma satırı (yeniden bağlanılıyor / Game Master bekleniyor) bağlantı durumundan çizilir; hata değil.
      if (o.tur === 'baglanti' && o.d.tur === 'koptu' && o.d.neden === 'hiz') setHata(C.rateLimited);
      if (o.tur === 'kabul') { setHata(null); setBilgi(null); }
      if (o.tur === 'onay_bekle') setBilgi(C.approvalWait);
      // Savaş başlayınca (yeni anlık) izlemeye geç.
      if (o.tur === 'savas' && o.sifirlandi && c.durum) onWatch.current(izleme);
      yenile();
    };
    const birak = c.abone(isle);
    // Yanıt bu ekran abone olmadan geldiyse (hızlı yerel ağ): oturum anahtarı kaydedilsin, ret yazılsın.
    if (c.sonGiris) isle(c.sonGiris);
    return birak;
  }, [c]);
  const katil = async () => {
    const k = kodTemizle(kod);
    if (!kodGecerli(k)) { setHata(C.badCode); return; }
    if (internetKodMu(k) && !internetSunucusu()) { setHata(C.noInternet); return; }
    setBekliyor(true); setHata(null);
    try {
      const kim = kimlikOku();
      const yeni = await kodlaKatil({ kod: k, ad: ad.trim() || C.namePlaceholder, ...(kim.istemciId ? { istemciId: kim.istemciId } : {}), ...(kim.anahtarlar[k] ? { anahtar: kim.anahtarlar[k] } : {}) });
      kimlikYaz({ ...kim, istemciId: yeni.istemciId });
      setC(yeni);
    } catch (e) {
      setHata(e instanceof BaglantiHatasi && e.neden === 'oda_yok' ? C.noRoom : e instanceof BaglantiHatasi && e.neden === 'hiz' ? C.rateLimited : C.openFailed);
    }
    setBekliyor(false);
  };
  const kendiliginden = useRef(!!props.otomatik && !c && !atildiMi());
  useEffect(() => { if (kendiliginden.current) { kendiliginden.current = false; void katil(); } });
  // Görev ODA-4 (madde 8): savaş sonucu. Kopya gönderildiğinden beri değişmeyen karaktere sorusuz yazılır; değiştiyse sorulur.
  const hepsi = props.allCharacters ?? props.characters;
  const sonuclar = savasSonuclari().flatMap((r) => { const ch = hepsi.find((x) => x.id === r.karakterId); return ch ? [{ r, ch }] : []; });
  const sorulacak = sonuclar.filter((x) => !sonucSorusuz(x.ch));
  const uygula = (list: Array<{ r: (typeof sonuclar)[number]['r']; ch: SavedCharacter }>) => {
    if (!list.length || !props.onCharacters) return;
    const yeni = new Map(list.map((x) => [x.ch.id, sonucUygula(x.ch, x.r)]));
    for (const x of list) sonucKapat(x.r.kimlik);
    props.onCharacters(hepsi.map((ch) => yeni.get(ch.id) ?? ch));
    setBilgi(list.map((x) => C.resultApplied(x.ch.sheet.name)).join(' '));
  };
  const sorusuz = sonuclar.filter((x) => sonucSorusuz(x.ch));
  useEffect(() => { if (sorusuz.length) uygula(sorusuz); });
  if (!c) {
    return (
      <section className="panel oda-kodla" data-testid="oda-kodla">
        <h2>{C.joinTitle}</h2>
        <p className="mute">{C.joinHelp}</p>
        <div className="oda-name">
          <label>{C.code} <input value={kod} maxLength={10} autoCapitalize="characters" autoComplete="off" spellCheck={false} aria-label={C.code} data-testid="oda-kod-gir" onChange={(e: { target: { value: string } }) => setKod(e.target.value)} /></label>
          <label>{C.yourName} <input value={ad} maxLength={40} placeholder={C.namePlaceholder} aria-label={C.yourName} onChange={(e: { target: { value: string } }) => setAd(e.target.value)} /></label>
          <button type="button" className="cta" data-testid="oda-katil" disabled={bekliyor} onClick={() => { void katil(); }}>{bekliyor ? C.joining : C.join}</button>
        </div>
        {hata && <p className="oda-error" role="alert">{hata}</p>}
        <KuralNotu />
        <details className="help-fold" data-testid="kampanya-cihaz-kat"><summary>🔑 {t().masaKampanya.device.title}</summary>
          <Suspense fallback={null}><CihazKimligi /></Suspense>
        </details>
      </section>
    );
  }
  const baglanti = istemciBaglantisi();
  const oda = c.oda;
  const ilk = istemler[0];
  const zarIstemi = ilk?.kind === 'dice' ? ilk : null;
  const cevapla = (v: number[] | null) => { zarIstemi?.answer(v); setIstemler((q) => q.slice(1)); };
  const ben = oda?.uyeler.find((u) => u.istemciId === c.istemciId);
  const gonderilen = new Set(ben?.karakterler ?? []);
  const kilitli = !!oda && (oda.asama === 'savas' || oda.asama === 'kurulum');
  return (
    <section className="panel oda-lobi" data-testid="oda-lobi">
      {zarIstemi && <DicePrompt key={zarIstemi.id} request={zarIstemi.request} whoName={null} note={C.remoteFrom}
        onEnter={(v) => cevapla(v)} onAuto={() => cevapla(null)} onCancel={() => cevapla(null)} />}
      <h2>{oda?.ad ?? C.connecting} <small className="mute">{C.connected(kodGoster(c.kod))}{oda ? ` · ${C.stage[oda.asama] ?? oda.asama}` : ''}</small></h2>
      {oda && <p className="mute">{O.lineGm(oda.gmAdi)}</p>}
      {hata && <p className="oda-error" role="alert">{hata}{yenilenir && <> <button type="button" className="ghost" data-testid="oda-yenile" onClick={() => { void yenileVeDon('oda', true); }}>{C.reload}</button></>}</p>}
      {!hata && baglanti !== 'bagli' && <p className="oda-error" role="status" data-testid="oda-baglanti">{baglanti === 'yeniden' ? (gmBekleniyor() ? C.gmWaiting : C.reconnecting) : C.reconnectFailed}</p>}
      {bilgi && <p className="mute" role="status" data-testid="oda-sonuc-bilgi">{bilgi}</p>}
      {sorulacak.map(({ r, ch }) => (
        <div key={r.kimlik} className="oda-card oda-sonuc" data-testid="oda-sonuc-sor">
          <div className="oda-card-text">{C.resultAsk(ch.sheet.name)}</div>
          <button type="button" className="cta" onClick={() => uygula([{ r, ch }])}>{C.resultOverwrite}</button>
          <button type="button" className="ghost" onClick={() => { sonucKapat(r.kimlik); yenile(); }}>{C.resultSkip}</button>
        </div>
      ))}
      {oda && (
        <>
          <h3>{C.members}</h3>
          <ul className="oda-rules-read">
            {oda.uyeler.map((u) => <li key={u.istemciId} className={u.bagli ? 'on' : ''}>{u.ad}{u.istemciId === c.istemciId ? ' ★' : ''}: <b>{u.bagli ? C.online : C.offline}</b>{u.kartlar?.length ? ` · ${u.kartlar.map((k) => `${k.ad} (${sheetClassLevel(k)})`).join(', ')}` : u.karakterler.length ? ` · ${C.copies(u.karakterler.length)}` : ''}</li>)}
          </ul>
        </>
      )}
      <h3>{C.myChars}</h3>
      <p className="mute">{C.memberNote}</p>
      {props.characters.length === 0 && <p className="empty-state">{O.joinNoChars}</p>}
      <ul className="oda-list">
        {props.characters.map((ch) => {
          const sent = gonderilen.has(ch.id);
          return (
            <li key={ch.id} className="oda-card">
              <div className="oda-card-text"><strong>{ch.sheet.name}</strong> <small className="mute">{sheetClassLevel(ch.sheet)}{aktifMi(ch) ? '' : ` · ${t().player.kadro.tabs[kadroOf(ch)]}`}</small></div>
              {sent && <span className="chip on oda-ready" title={C.live}>{C.sent} · ⟳</span>}
              {sent
                ? <button type="button" className="ghost" disabled={kilitli} onClick={() => c.karakterGeriAl(ch.id)}>{C.withdraw}</button>
                : <button type="button" className="cta" disabled={kilitli || !oda} data-testid="oda-kopya-gonder" onClick={() => { setHata(null); c.karakterGonder(ch); }}>{C.send}</button>}
            </li>
          );
        })}
      </ul>
      {gonderilen.size > 0 && <p className="mute">{C.live}</p>}
      <OyuncuMesajKutusu />
      <details className="help-fold" data-testid="masa-zar-kat"><summary>🎲 {t().masaZar.open}</summary>
        <Suspense fallback={null}><ZarGunluguPanel gm={false} tepsi /></Suspense>
      </details>
      {c.notlar && (
        <details className="help-fold" data-testid="masa-not-kat"><summary>📝 {t().masaNot.open}</summary>
          <Suspense fallback={null}><NotDefteriPanel gm={false} /></Suspense>
        </details>
      )}
      <div className="set-btns">
        {c.durum && <button type="button" className="cta" data-testid="oda-izle" onClick={() => props.onWatch(izleme)}>{C.watch}</button>}
        <button type="button" className="ghost" onClick={() => { void istemciAyril().then(() => { setC(null); setHata(null); }); }}>{C.leave}</button>
      </div>
    </section>
  );
}
