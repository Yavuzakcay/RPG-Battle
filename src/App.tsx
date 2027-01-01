import { kusanmaImpl } from './rules/kusanmaHook';
import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ComponentProps } from 'react';
import { Home } from './screens/Screens';
import { KARAKTER_KEY, alanBirlestir, karakterleriAc, newId, saveCharacters, sekmeleriBirlestir } from './app/storage';
import { SAVE_KEY, clearSavedBattle, savedBattleCheck } from './app/saveKey';
import { sessizce } from './app/parcaYukle';
import { DONUS_SAVAS_KEY, bekleyenDonus, donusTuket, kaynakOku, kurtarmaKaynagi, type Donus } from './app/kurtarma';
import { ilkSavasKarti } from './app/ilkSavas';
import type { SaveProblem } from './screens/Screens';
import { journeyEnabled } from './app/features';
import { DEV_PAGES_AVAILABLE, SERUVEN_AVAILABLE } from './app/apk';
import type { BattleState } from './battle/types';
import type { CharacterIssue, SavedCharacter } from './rules/builder';
import { newPendingLineages } from './app/lineageNotice';
import type { AkinSecimi } from './screens/AkinScreen';
import type { Session, SessionWatch } from './ui/session';
import { MenuBackground } from './ui/MenuBackground';
import { removeStaticSplash, splashEnabled, watchResume, type SplashKind } from './ui/splashBoot';
import { sus } from './ui/sus';
import { bosta } from './ui/bosta';
import { getLang, loadLang, t, useLang } from './i18n';
import type { GoalsDraft } from './oda/hedef';
import type { BuilderTaslak } from './screens/Builder';
import type { yolculukKadrosu } from './rules/kadro';
import { canliYaziciAyarla, karakterlerKaydedildi, uyelikKoru } from './oda/canliKarakter';
import { setBattleHpVis, setRoomOverlay, type HpVis, type RoomOverlay } from './oda/active';
import { useResolvedTheme } from './ui/theme';
import { geriBaslat, GERI, useGeri, type GeriPencere } from './app/geriTusu';
import { menuScene, useSceneRequest, useSoundBoot } from './ui/audio/sound';
import { SCREEN_SOUND } from './ui/audio/soundPlan';

/**
 * Görev HAFIF-ACILIS: kural ve veri işleri, bütün ekranların stili (tembel; açılışta boşta iner). Giriş dışındaki ekranlar
 * `useClassData().ready`'yi bekler, yani orada `isler` hep doludur.
 */
type Isler = typeof import('./app/karakterIsleri');
let isler: Isler | null = null;
const loadIsler = (): Promise<Isler> => import('./app/karakterIsleri').then((m) => (isler = m));
const hazirIsler = (): Isler => { if (!isler) throw new Error('Kural ve veri parçası henüz yüklenmedi (App.tsx loadIsler).'); return isler; };
/** Kanat palet filtreleri (`ui/WingFilter.tsx`) kural parçasıyla gelir; inmezse giriş ekranı yine açılır. */
function WingFilterHost() {
  const [m, setM] = useState(isler);
  useEffect(() => { if (!m) loadIsler().then(setM, () => undefined); }, [m]);
  return m && <m.WingFilterHost />;
}
/** Sınıf verisini beklemeden açılan ekranlar (`#dunya`, `#galeri`) stili bekler. */
const stilli = <T,>(yukle: () => Promise<T>) => (): Promise<T> => Promise.all([yukle(), loadIsler()]).then(([m]) => m);
// Oyuncu ekranı ayrı parça; veriler hazır olunca boşta iner, dokunuşta beklenmez.
const importPlayer = () => import('./screens/PlayerScreen');
const PlayerScreen = lazy(() => importPlayer().then((m) => ({ default: m.PlayerScreen })));

// Haritalı savaş ekranı ayrı parça: giriş ve menüler onu beklemeden açılır (ana parça 500 kB altında kalır).
// Game Master ekranına girilince boşta önceden indirilir; savaş başlarken hazırdır.
const importBattle = () => import('./MapBattle');
/** Görev ODA-1: çevrimiçi oda yapıştırıcısı (tembel; ilk yüklemeden sonra eşzamanlı, olay sırası korunur). */
let odaCanli: typeof import('./screens/odaCanli') | null = null;
const Battle = lazy(() => importBattle().then((m) => ({ default: m.Battle })));
// Game Master kurulum ve durum ekranları da ayrı parça (canavar verisiyle birlikte yüklenir).
const importGm = () => import('./screens/GmScreen');
const GmScreen = lazy(() => importGm().then((m) => ({ default: m.GmScreen })));
const StatusScreen = lazy(() => import('./screens/StatusScreen').then((m) => ({ default: m.StatusScreen })));
// Açılış ekranı (Görev L, L2: 3D zar ve logo sahneleri) ayrı parça; ilk karesi index.html'de.
// Parça yüklenemezse ya da gecikirse açılış atlanır (statik kare kalkar).
const Splash = sus(() => import('./ui/Splash'), (p: { kind: SplashKind; onDone: () => void }) => p.onDone());
// Karakter oluşturma sihirbazı (Görev K1) ayrı parça.
const importBuilder = () => import('./screens/Builder');
const Builder = lazy(() => importBuilder().then((m) => ({ default: m.Builder })));
// Ayarlar (dış içerik; Görev E1) ayrı parça.
const importOda = () => import('./screens/OdaScreens');
const OdaKur = lazy(() => importOda().then((m) => ({ default: m.OdaKur })));
const OdaKatil = lazy(() => importOda().then((m) => ({ default: m.OdaKatil })));
const importTeslim = () => import('./app/teslimSonuc');
const importOdaCikis = () => import('./oda/exit');
const NotesScreen = lazy(() => import('./screens/NotesScreen').then((m) => ({ default: m.NotesScreen })));
const SheetOverlay = lazy(() => import('./screens/sheet/SheetOverlay'));
const IlkSavas = lazy(() => import('./screens/IlkSavas').then((m) => ({ default: m.IlkSavas })));
const SettingsScreen = lazy(() => import('./screens/SettingsScreen').then((m) => ({ default: m.SettingsScreen })));
// Kuyruk 14 Y1: yolculuk (deneme; bayrak arkasında) ayrı parça.
// APK-SERUVEN-GIZLE: Serüven, Yolculuk, Dünya haritası ve galeri parçaları APK yapısında hiç içe aktarılmaz (bayrak derlemede
// sabit; kapalı dal pakete girmez). Kapalıyken ekran zaten açılamaz, yükleyici asla tamamlanmaz.
const kapali = () => new Promise<never>(() => { /* APK yapısında yok */ });
const importJourney = () => (SERUVEN_AVAILABLE ? import('./screens/JourneyScreen') : kapali());
const JourneyScreen = lazy(() => importJourney().then((m) => ({ default: m.JourneyScreen })));
// Kuyruk 31: Serüven (kıta sayfaları) ayrı parça.
const importSeruven = () => (SERUVEN_AVAILABLE ? import('./screens/SeruvenScreen') : kapali());
const SeruvenScreen = lazy(() => importSeruven().then((m) => ({ default: m.SeruvenScreen })));
// K46: Harita Keşfi (`#dunya`): dünya haritası sissiz, Game Master ve geliştirme için (ayrı tembel parça).
// Görev AKIN: savaş zinciri (Game Master'sız; APK'da da açık, Serüven bayrağına bağlı değil).
const importAkin = () => import('./screens/AkinScreen');
const AkinScreen = lazy(() => importAkin().then((m) => ({ default: m.AkinScreen })));
const Dungeondex = lazy(() => import('./screens/Dungeondex').then((m) => ({ default: m.Dungeondex })));
const WorldMapViewer = lazy(stilli(() => (SERUVEN_AVAILABLE ? import('./ui/world/WorldMapViewer') : kapali())));
// Görsel envanter galerisi (`#galeri`; geliştirici aracı, Ayarlar ▸ Gelişmiş ▸ Geliştirici): ayrı tembel parça.
const Galeri = lazy(stilli(() => (DEV_PAGES_AVAILABLE ? import('./ui/galeri/Galeri') : kapali())));

type Screen =
  | { name: 'home' }
  | { name: 'player' }
  | { name: 'builder'; character: SavedCharacter; /** Görev HAZIR-24: açan ekranın istediği seviye (Akın, oda). */ seviye?: number; /** Akın kurulumundan açıldı; oradaki seçimle geri dönülür. */ akin?: AkinSecimi; /** Görev SAGLAMLIK: yenilemeden önce yarım kalan düzenleme. */ taslak?: BuilderTaslak; /** Görev OLUSTURUCU-YUVA-HATASI: karttaki "Düzelt". */ fix?: CharacterIssue; /** Görev OD1B: odaya katıl ekranından açıldı (oda kuralları oluşturucuda geçerli). */ oda?: { id: string; overlay: RoomOverlay }; /** Görev ODA-6a: Game Master çevrimiçi kopyayı düzenliyor (oda kimliği; kayıt kopyaya ve oyuncuya). */ kopyaOda?: string }
  | { name: 'gm' }
  | { name: 'notes'; character: SavedCharacter }
  | { name: 'oda'; roomId?: string }
  | { name: 'katil'; roomId?: string; /** Görev SAGLAMLIK: yenilemeden önce bağlı olunan oda (kendiliğinden yeniden girer). */ katil?: { kod: string; ad: string } }
  | { name: 'battle'; session: Session; restored?: boolean; journey?: boolean; seruven?: string; mapFilter?: string; /** Görev OD1: odadan kurulan savaş (oda kimliği). */ oda?: string; /** Görev OD1B: kayıttan devam eden savaşın HP görünürlüğü. */ hp?: HpVis; /** Görev OD1C: haritada tamamlanacak bekleyen hedefler. */ goalDraft?: GoalsDraft; /** Görev ODA-1: çevrimiçi odada salt izleme. */ watch?: SessionWatch; /** Görev AKIN: koşunun savaşı (kendi kaydı, Game Master araçları yok). */ akin?: true }
  | { name: 'seruven'; result?: { final: BattleState; node: string } | null }
  | { name: 'journey'; result?: BattleState | null; preset?: string }
  | { name: 'akin'; /** Savaş ekranından dönen oturum. */ donen?: Session; /** Görev HAZIR-24: karakter yaratmadan önceki kurulum. */ secim?: AkinSecimi }
  | { name: 'status' }
  | { name: 'settings' }
  /** Görev ILK-SAVAS: eğitim savaşı (kayda ve karakterlere dokunmaz); `ayardan`: Ayarlar'dan açıldı, oraya döner. */
  | { name: 'ilk-savas'; ayardan?: boolean }
  | { name: 'dex' }
  /** Görev SAGLAMLIK: kayıtlı savaş açılıyor (devam düğmeleri ve sayfa yenilendikten sonra). */
  | { name: 'donus'; hedef: Donus };

const EKRANLAR: ReadonlySet<string> = new Set<Screen['name']>(['home', 'player', 'builder', 'gm', 'notes', 'oda', 'katil', 'battle', 'seruven', 'journey', 'akin', 'status', 'settings', 'ilk-savas', 'dex']);
const donusEkrani = (d: Donus): Screen => (!EKRANLAR.has(d.ekran.name) ? { name: 'home' } : d.savas ? { name: 'donus', hedef: d } : d.ekran.name === 'battle' ? { name: 'home' } : (d.ekran as Screen));

/** Görev SAGLAMLIK: sayfa yenilenirse dönülecek yer; süren savaşı yuvasına yazar (savaş ekranı açıksa onun son oturumunu). */
function donusYeri(s: Screen): Donus {
  switch (s.name) {
    case 'donus': return s.hedef;
    case 'battle': {
      const { session, restored: _r, watch, ...ekran } = s;
      if (watch) return { ekran: { name: 'katil', ...(kaynakOku<object>('katil') ?? {}) } };
      const acik = kaynakOku<Omit<Donus, 'ekran'> & { goalDraft?: GoalsDraft }>('savas');
      if (acik) { const { savas, kayitsiz, ...ek } = acik; return { ekran: { ...ekran, ...ek }, ...(savas ? { savas } : {}), ...(kayitsiz ? { kayitsiz } : {}) }; }
      return { ekran, ...hazirIsler().savasiYaz(session, !!s.akin) };
    }
    case 'akin': return { ekran: { name: 'akin' } };
    case 'builder': return { ekran: { ...s, ...(kaynakOku<object>('taslak') ?? {}) } };
    case 'oda': return { ekran: { ...s, ...(kaynakOku<object>('oda') ?? {}) } };
    case 'katil': return { ekran: { ...s, ...(kaynakOku<object>('katil') ?? {}) } };
    default: return { ekran: s };
  }
}

/** Üst seviye: giriş ekranı, oyuncu ve GM rolleri, haritalı savaş ve durum. */
export default function App() {
  // Görev ODA-5 (madde 6): oda sunucusunun gösterdiği katılım adresi (`?oda=<kod>`) doğrudan "Odaya katıl"ı açar.
  // Görev SAGLAMLIK: sayfa yenilendiyse kaldığı ekran.
  const [donus] = useState(bekleyenDonus);
  const [screen, setScreen] = useState<Screen>(() => (donus ? donusEkrani(donus) : /[?&]oda=(\d{6}|[A-Za-z0-9]{8})(&|$)/.test(window.location.search) ? { name: 'katil' } : { name: 'home' }));
  const screenRef = useRef(screen);
  useEffect(() => { screenRef.current = screen; });
  useEffect(() => { donusTuket(); return kurtarmaKaynagi('ekran', () => donusYeri(screenRef.current)); }, []);
  const [worldOnly, setWorldOnly] = useState(() => SERUVEN_AVAILABLE && window.location.hash === '#dunya');
  const [galeri, setGaleri] = useState(() => DEV_PAGES_AVAILABLE && window.location.hash === '#galeri');
  useEffect(() => {
    if (!DEV_PAGES_AVAILABLE) return;
    const on = () => setGaleri(window.location.hash === '#galeri');
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  // Açılış ekranı (Görev L, L2): soğuk açılışta tam (zar + logo), arka plandan dönüşte kısa; giriş ekranı altında
  // hemen hazırlanır. Kapalıysa index.html'deki statik kare hemen kalkar.
  const [splashOn] = useState(() => !donus && splashEnabled(window.location.search, (k) => localStorage.getItem(k)));
  const [splash, setSplash] = useState<SplashKind | null>(splashOn ? 'cold' : null);
  useEffect(() => {
    if (!splashOn) { removeStaticSplash(); return; }
    return watchResume(() => setSplash((k) => k ?? 'resume'));
  }, [splashOn]);
  // Görev DOKUNMA: geri tuşu (tarayıcı; APK kabuğu `window.diceHexGeri`). Alt ekranlar önceki ekrana döner, ana ekranda uygulamadan çıkılır.
  useEffect(() => geriBaslat(window as unknown as GeriPencere), []);
  // Dil değişince bütün ağaç yeniden çizilir (metinler `t()` ile okunur).
  const lang = useLang();
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  // Ses (Görev S, T): ilk dokunuşta başlar; savaş dışındaki her ekranda (Game Master kurulumu dahil) temaya göre
  // menü müziği. Savaş ekranı kendi sahnesini (ortam + savaş müziği) ister.
  useSoundBoot();
  const theme = useResolvedTheme();
  useSceneRequest('menu', SCREEN_SOUND[screen.name === 'ilk-savas' ? 'battle' : screen.name] === 'menu' ? menuScene(theme) : null);
  // Hareketli menü arka planı haritalı savaşta yok (performans).
  return (
    <>
      {/* Kanat palet filtreleri bir kez, DOM'da en önce ve görünür bir SVG'de (Firefox display:none altındaki ilk kopyayı uygulamaz; WingFilter.tsx). */}
      <WingFilterHost />
      {screen.name !== 'battle' && screen.name !== 'ilk-savas' && screen.name !== 'donus' && <MenuBackground />}
      <Suspense fallback={<Loading error={null} text={t().common.loading} />}>
        {worldOnly
          ? <WorldMapViewer exploreHubs fog={null} flags={[]} party={null} nodes={[]} prison={{ surfaced: true, days: 0 }} lang={lang === 'en' ? 'en' : 'tr'}
              onClose={() => { history.replaceState(history.state, '', window.location.pathname + window.location.search); setWorldOnly(false); }} />
          : galeri
            ? <Galeri onClose={() => { history.replaceState(history.state, '', window.location.pathname + window.location.search); setGaleri(false); }} />
            : <Screens screen={screen} setScreen={setScreen} />}
      </Suspense>
      {splash && (
        <Suspense fallback={null}>
          <Splash key={splash} kind={splash} onDone={() => { removeStaticSplash(); setSplash(null); }} />
        </Suspense>
      )}
    </>
  );
}

/** Canavar verisi (tembel): yalnızca GM ekranına ya da savaşa girilince yüklenir; o ekranlar bekler. */
function useMonsters(need: boolean): { ready: boolean; error: string | null } {
  const [ready, setReady] = useState(() => isler?.monstersLoaded() ?? false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (!need || ready) return;
    loadIsler().then((m) => m.loadMonsters()).then(() => setReady(true), () => setError(t().common.monsterLoadError));
    void sessizce(importGm).catch(() => { /* Ekrana girilince yeniden denenir. */ });
    void sessizce(importBattle).catch(() => { /* Savaşa girilince yeniden denenir. */ });
  }, [need, ready]);
  return { ready, error };
}

/**
 * Sınıf verisi (SRD ilerleme tablosu, özellik mekaniği, feat'ler; tembel parça): uygulama açılınca boşta yüklenir;
 * giriş ekranı beklemez, karakter ve Game Master ekranları hazır olana dek bekler.
 */
function useClassData(): { ready: boolean; error: string | null } {
  const [ready, setReady] = useState(() => isler?.classDataLoaded() ?? false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (ready) return;
    // Dış içerik (Görev E1): kayıtlı paketler sınıf verisinden sonra doğrulanıp uygulanır; hata olursa içeriksiz devam.
    // Görev AS2: yerel icerik/ klasörü kalıcı ana kaynak; karakter ekranları (eski kayıt alt sınıf ataması dahil) onu bekler.
    // Paket: kanat verisi (tembel parça) sınıf verisiyle birlikte; yüklenemezse kanatsız devam.
    // Görev HAFIF-ACILIS: seçili dilin giriş dışı metinleri de burada beklenir.
    Promise.all([loadIsler().then((m) => Promise.all([m.loadClassData(), m.loadWingData().catch(() => undefined)])), loadLang(getLang())])
      .then(() => import('./content/store').then((m) => { m.applyStoredContent(); return m.loadLocalFolder().then(() => undefined, () => undefined); }, () => undefined))
      .then(() => setReady(true), () => setError(t().common.classLoadError));
  }, [ready]);
  return { ready, error };
}

function Loading(props: { error: string | null; text?: string }) {
  return (
    <div className="menu-screen">
      <main className="app"><p className={props.error ? 'error' : 'mute'}>{props.error ?? props.text ?? t().common.loadingMonsters}</p></main>
    </div>
  );
}

function Screens({ screen, setScreen }: { screen: Screen; setScreen: (s: Screen) => void }) {
  const data = useMonsters(screen.name === 'gm' || screen.name === 'oda' || screen.name === 'battle' || screen.name === 'donus' || screen.name === 'ilk-savas' || screen.name === 'journey' || screen.name === 'seruven' || screen.name === 'akin');
  const classInfo = useClassData();
  // Görev OD1: oda kuralları yalnız oda ekranlarında ve odadan kurulan savaşta etkin; başka yerde genel (cihaz) ayarlar.
  setBattleHpVis(screen.name === 'battle' ? screen.hp ?? null : null);
  if (screen.name === 'builder' && screen.oda) setRoomOverlay(screen.oda.overlay);
  else if (!(screen.name === 'oda' || screen.name === 'katil' || (screen.name === 'battle' && screen.oda) || screen.name === 'donus')) setRoomOverlay(null);
  const [characters, setCharacters] = useState<SavedCharacter[]>(karakterleriAc);
  // İlk ekranda (giriş) kayıtlı karakterlerin küçük jetonları boşta indirilir; Oyuncu listesi anında açılır.
  useEffect(() => {
    if (!classInfo.ready) return;
    const { preloadImages, badgeChain, sheetAvatar } = hazirIsler();
    preloadImages(characters.flatMap((c) => badgeChain(sheetAvatar(c.sheet), 44).slice(0, 1)));
  }, [characters, classInfo.ready]);
  // Görev SAGLAMLIK: savaş açıkken bitişin ve dönülecek ekranın parçaları boşta iner (yayın savaş sürerken değişebilir).
  useEffect(() => {
    if (screen.name !== 'battle') return undefined;
    const sonrasi: Array<() => Promise<unknown>> = screen.akin ? [importAkin] : screen.watch ? [importOda] : [importTeslim, screen.oda ? importOda : screen.seruven ? importSeruven : screen.journey ? importJourney : importGm, ...(screen.oda ? [importOdaCikis] : [])];
    return bosta(() => { for (const f of sonrasi) void sessizce(f).catch(() => { /* çıkışta yeniden denenir */ }); });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen.name]);
  // Görev HAFIF-ACILIS: Oyuncu ekranı giriş ekranındayken boşta iner.
  useEffect(() => (classInfo.ready ? bosta(() => { void sessizce(importPlayer).catch(() => { /* Ekrana girilince yeniden denenir. */ }); }, 300) : undefined), [classInfo.ready]);
  // Kuyruk K57 (önyükleme ipucu): Oyuncu ekranına girilince karakter sihirbazı parçası boşta indirilir; "Yeni karakter" ya
  // da "Düzenle" ilk dokunuşta beklemez (büyü verisi sınıf verisiyle açılışta gelir).
  useEffect(() => {
    if (screen.name === 'player' && classInfo.ready) void sessizce(importBuilder).catch(() => { /* Sihirbaza girilince yeniden denenir. */ });
  }, [screen.name, classInfo.ready]);
  // Görev ODA-6a: oda istemcisi Game Master'ın değişikliğini ekran açık olmasa da yazar (güncel listeyle).
  const charsRef = useRef(characters);
  charsRef.current = characters;
  // Görev YOLDAS-DUDUK: çağırma penceresindeki yıldız kayıtlı karaktere yazılır (Akın'da koşudaki kopyanın aslına).
  const asilKimlik = (id: string) => id.replace(/^akin:/, '');
  const sik: ComponentProps<typeof Battle>['sik'] = {
    liste: (id) => { const c = charsRef.current.find((x) => x.id === asilKimlik(id)); return c ? c.sikYoldas ?? [] : null; },
    yaz: (id, canavar, ekle) => store(charsRef.current.map((c) => (c.id !== asilKimlik(id) ? c : ekle ? hazirIsler().sikEkle(c, canavar) : hazirIsler().sikCikar(c, (c.sikYoldas ?? []).findIndex((x) => x.canavar === canavar))))),
  };
  const store = (yeni: SavedCharacter[]): void => {
    // Giriş ekranında, kural parçası ya da metinler inmeden gelen değişiklik onları bekler.
    if (!isler || !(t().player as unknown)) { void Promise.all([loadIsler(), loadLang(getLang())]).then(() => store(yeni)); return; }
    // Görev KADRO-YEDEK: ölen Ölü'ye, sınırı aşan Yedek'e (tek yer; yazan ekran bilmese de). SAGLAMLIK: başka sekmenin yazdığı ezilmez.
    const { list, yedege } = isler.kadroDuzenle(charsRef.current, sekmeleriBirlestir(yeni), new Date().toISOString());
    charsRef.current = list; setCharacters(list); saveCharacters(list); karakterlerKaydedildi(list);
    if (yedege.length) setSubclassNotice(t().player.kadro.yedege(yedege.map((c) => c.sheet.name || t().common.unnamed).join(', ')));
  };
  // Görev SAGLAMLIK: başka sekme karakter listesini değiştirdi (sekme uyurken olay gelmeyebilir: görünürlük değişince de bakılır).
  useEffect(() => {
    const bak = () => {
      const l = sekmeleriBirlestir(charsRef.current);
      if (l !== charsRef.current) { charsRef.current = l; setCharacters(l); karakterlerKaydedildi(l); }
    };
    const olay = (e: StorageEvent) => { if (e.key === KARAKTER_KEY) bak(); };
    window.addEventListener('storage', olay);
    document.addEventListener('visibilitychange', bak);
    return () => { window.removeEventListener('storage', olay); document.removeEventListener('visibilitychange', bak); };
  }, []);
  const partiKadrosu = (once: Parameters<typeof yolculukKadrosu>[1], sonra: Parameters<typeof yolculukKadrosu>[1]) => {
    const l = hazirIsler().yolculukKadrosu(charsRef.current, once, sonra, new Date().toISOString());
    if (l !== charsRef.current) store(l);
  };
  /** Görev TESLIM: teslim olanlar için verilen karar partinin hizalanmasına (tembel; hizalanma kuralları ana parçada değil). */
  const teslimYaz = (final: BattleState | null | undefined) => {
    if (final?.teslimKarari) void importTeslim().then((m) => store(m.teslimHizalanma(charsRef.current, final)));
  };
  // Kuyruk KQ4 CK1: karakter kâğıdı penceresi (listeden).
  const [sheetFor, setSheetFor] = useState<SavedCharacter | null>(null);
  const home = () => setScreen({ name: 'home' });
  // Görev DOKUNMA: ekranın kendi iç görünümleri (oda, sihirbaz adımı, Dungeondex kaydı) önce kapanır; savaşta ekran kendisi sorar.
  useGeri(screen.name !== 'home', () => {
    switch (screen.name) {
      case 'battle': case 'ilk-savas': return;
      case 'builder': return setScreen(screen.kopyaOda ? { name: 'oda', roomId: screen.kopyaOda } : screen.oda ? { name: 'katil', roomId: screen.oda.id } : screen.akin ? { name: 'akin', secim: screen.akin } : { name: 'player' });
      case 'notes': return setScreen({ name: 'player' });
      default: return home();
    }
  }, GERI.ekran);
  const apkKapali = !SERUVEN_AVAILABLE && (screen.name === 'seruven' || screen.name === 'journey' || (screen.name === 'battle' && (!!screen.seruven || !!screen.journey)));
  useEffect(() => { if (apkKapali) setScreen({ name: 'home' }); }, [apkKapali]);
  const [resumeError, setResumeError] = useState<string | null>(null);
  /** Kayıtlı savaşı açar: dokunuş hemen "Yükleniyor"a geçer; motor parçası gecikirse ya da sayfa yenilenirse yine savaş açılır. */
  const kayittanAc = (ekran: { oda?: string } = {}) => setScreen({ name: 'donus', hedef: { ekran: { name: 'battle', ...ekran }, savas: SAVE_KEY } });
  const donus = screen.name === 'donus' && classInfo.ready ? screen.hedef : null;
  useEffect(() => {
    if (!donus?.savas) return undefined;
    const yuva = donus.savas;
    let iptal = false;
    void import('./app/battleSave').then(({ loadBattle }) => {
      if (iptal) return;
      const r = loadBattle(undefined, yuva);
      if (yuva === DONUS_SAVAS_KEY) try { localStorage.removeItem(yuva); } catch { /* depo yok */ }
      setResumeError(r.ok ? null : r.error);
      setScreen(r.ok ? { ...(donus.ekran as Extract<Screen, { name: 'battle' }>), session: r.session, restored: true, hp: r.hp } : { name: 'home' });
    });
    return () => { iptal = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [donus]);
  // KAYIT-41: kayıtlı savaşın ön denetimi (motor yüklenmez); açılamayan kayıtta devam kartı yerine uyarı + sil.
  const [saveTick, setSaveTick] = useState(0);
  const saveCheck = useMemo(() => (screen.name === 'home' ? savedBattleCheck() : null), [screen.name, saveTick]);
  const saveProblem: SaveProblem | null = resumeError ? { durum: 'oynatma', hata: resumeError }
    : saveCheck && (saveCheck.durum === 'yeni' || saveCheck.durum === 'eski' || saveCheck.durum === 'bozuk') ? saveCheck : null;
  // Eski kayıt düzeltmeleri bildirimi (soy, slot). ALT-SINIF-KAPI-1: alt sınıfsız karaktere varsayılan alt sınıf atanmaz.
  const [subclassNotice, setSubclassNotice] = useState<string | null>(null);
  useEffect(() => {
    if (!classInfo.ready) return;
    // Görev BOSS-IMZA-GORSEL: adı değişen eşyalar (Kaltakkıran → Hex'in zırhı, kılıç Kaltakkıran) eski kayıtta yeni ada çevrilir.
    const { migrateItemNames, migrateLineages, migrateBurc, repairSlots } = hazirIsler();
    const m = { list: migrateItemNames(characters) };
    // Görev K3: soyu boş (ya da bulunmayan) Elf/Gnome/Goliath/Tiefling/Dragonborn karakterlere ilk soy (bir kerelik not).
    // Görev KUSANMA: büyülü zırh giyilen zırhın yerine geçer, büyülü silah kendi başına silah (hiçbir eşya silinmez; bir kerelik not).
    const kus = kusanmaImpl()?.gecis(m.list) ?? { list: m.list, notlar: [] };
    const g = migrateLineages(kus.list);
    // H-SLOT: eski kayıtlı durumda (slot en çoğu yok) slotlar sınıf ve seviyenin tablosuna tamamlanır.
    // Görev ASTROLOG-BURC: burcu seçilmemiş eski Astrolog Koç olur (seçim kayda yazılır; bir kerelik not).
    const burc = migrateBurc(g.list);
    const r = repairSlots(burc.list);
    // Kuyruk AS1a: soyu isteğe bağlı türdeki eski kayıtlar soysuz kalır; her karakter için yalnızca bir kez bildirilir.
    const pick = newPendingLineages(g.pending);
    if (kus.list === characters && g.assigned.length === 0 && r.list === g.list && pick.length === 0) return;
    store(r.list);
    if (g.assigned.length === 0 && r.repaired.length === 0 && pick.length === 0 && kus.notlar.length === 0 && burc.adlar.length === 0) return;
    const W = t().builder.wiz;
    setSubclassNotice([
      kus.notlar.length ? W.kusanmaGecis(kus.notlar.map(({ ad, not }) => { const c = not.canta.join(', '); return [not.giyilen ? W.kusanmaGiydi(ad, not.giyilen, c) : not.kalan ? W.kusanmaKaldi(ad, not.kalan, c) : c ? W.kusanmaCanta(ad, c) : '', not.taslar ? W.tasDondu(not.taslar.join(', '), ad) : ''].filter(Boolean).join(' '); }).join(' ')) : '',
      g.assigned.length ? t().common.lineageAssigned(g.assigned.map((a) => `${a.name}: ${a.lineage}`).join(', ')) : '',
      burc.adlar.length ? t().common.burcAssigned(burc.adlar.join(', ')) : '',
      r.repaired.length ? t().common.slotsRepaired(r.repaired.join(', ')) : '',
      pick.length ? t().common.lineagePick(pick.map((p) => `${p.name} (${p.race})`).join(', ')) : '',
    ].filter(Boolean).join(' '));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classInfo.ready]);
  // Görev YOLDAS-DUDUK: eski yoldaş kaydı (açılışta, dosyadan ya da başka sekmeden) düdüğe çevrilir; canavar verisi gerekir.
  const eskiYoldas = classInfo.ready && characters.some((c) => c.yoldaslar !== undefined || c.yoldasSecili !== undefined);
  useEffect(() => {
    if (!eskiYoldas) return;
    void Promise.all([import('./app/duduk'), hazirIsler().loadMonsters()]).then(([m]) => {
      const once = charsRef.current, kimler = once.filter((c) => c.yoldaslar?.length).map((c) => c.sheet.name || t().common.unnamed);
      store(once.map(m.yoldasGecisi));
      if (kimler.length) setSubclassNotice((x) => [x, t().duduk.gecis(kimler.join(', '))].filter(Boolean).join(' '));
    }, () => { /* Veri inmedi: bir sonraki açılışta denenir. */ });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eskiYoldas]);
  useEffect(() => {
    canliYaziciAyarla((fn, bildirim) => {
      const once = charsRef.current;
      const sonra = fn(once);
      if (sonra !== once) store(sonra);
      if (bildirim) setSubclassNotice(bildirim);
    });
    return () => canliYaziciAyarla(null);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const notice = subclassNotice && (
    <div className="subclass-notice" role="status">
      <span>{subclassNotice}</span> <button type="button" onClick={() => setSubclassNotice(null)}>{t().common.close}</button>
    </div>
  );
  const body = screenBody();
  return <>{notice}{body}{sheetFor && <Suspense fallback={null}><SheetOverlay c={sheetFor} onClose={() => setSheetFor(null)} /></Suspense>}</>;

  function screenBody() {
  // APK-SERUVEN-GIZLE: APK yapısında Serüven/Yolculuk ekranı ve savaşı yok (girişleri de yok; yine de gelinirse giriş ekranı).
  if (apkKapali) return null;
  if (screen.name !== 'home' && !classInfo.ready) return <Loading error={classInfo.error} text={t().common.loading} />;
  switch (screen.name) {
    case 'home':
      return <Home onPlayer={() => setScreen({ name: 'player' })} onGm={() => setScreen({ name: 'gm' })} onRoomCreate={() => setScreen({ name: 'oda' })} onRoomJoin={() => setScreen({ name: 'katil' })}
        ilkSavas={ilkSavasKarti(characters.length, saveCheck !== null && saveCheck.durum !== 'yok')} onIlkSavas={() => setScreen({ name: 'ilk-savas' })}
        onAkin={() => setScreen({ name: 'akin' })}
        onStatus={() => setScreen({ name: 'status' })} onSettings={() => setScreen({ name: 'settings' })} resumeError={resumeError}
        saveProblem={saveProblem} onDeleteSave={() => { clearSavedBattle(); setResumeError(null); setSaveTick((n) => n + 1); }}
        {...(journeyEnabled() ? { onJourney: () => setScreen({ name: 'journey' }) } : {})}
        {...(SERUVEN_AVAILABLE ? { onSeruven: () => setScreen({ name: 'seruven' }) } : {})} onDex={() => setScreen({ name: 'dex' })}
        onResume={saveCheck?.durum === 'tamam' ? () => kayittanAc() : undefined} />;
    case 'donus':
      return <Loading error={null} text={t().common.loading} />;
    case 'player':
      return <PlayerScreen characters={characters} onBack={home}
        onUpdate={(c) => store(characters.map((x) => (x.id === c.id ? uyelikKoru(c, x) : x)))}
        onEdit={(c, fix) => setScreen({ name: 'builder', character: c, ...(fix ? { fix } : {}) })} onNotes={(c) => setScreen({ name: 'notes', character: c })}
        onSheet={(c) => setSheetFor(c)} onAdd={(list) => store(list)}
        onKadro={(c, islem) => store(characters.map((x) => (x.id === c.id ? hazirIsler().kadroIslemi(x, islem) : x)))}
        onDelete={(id) => store(characters.filter((c) => c.id !== id))} />;
    case 'notes':
      // Kuyruk KQ4 CK1: kısa notlar ekranı.
      return <NotesScreen character={screen.character} onCancel={() => setScreen({ name: 'player' })}
        onSave={(c) => { store(characters.map((x) => (x.id === c.id ? uyelikKoru(alanBirlestir(screen.character, c, x), x) : x))); setScreen({ name: 'player' }); }} />;
    case 'builder': {
      const geri = (): Screen => (screen.oda ? { name: 'katil', roomId: screen.oda.id } : screen.akin ? { name: 'akin', secim: screen.akin } : { name: 'player' });
      // Görev SD3: yeni karakter (adsız, becerisiz) önerilen başlangıç değerleriyle açılır.
      return <Builder initial={screen.character} {...(screen.taslak ? { taslak: screen.taslak } : {})} {...(screen.fix ? { step: screen.fix.step, slot: screen.fix.slot } : {})} suggest={screen.character.sheet.name === '' && screen.character.classSkills.length === 0}
        gmCopy={!!screen.kopyaOda} {...(screen.seviye ? { seviyeOnerisi: screen.seviye } : {})}
        takenNames={screen.kopyaOda ? [] : characters.filter((x) => x.id !== screen.character.id).map((x) => x.sheet.name)}
        onCancel={() => setScreen(screen.kopyaOda ? { name: 'oda', roomId: screen.kopyaOda } : geri())}
        onSave={(c0) => {
          // Görev ASTROLOG-BURC: görünen varsayılan burç (Koç) kaydedilince karaktere yazılır.
          const c = hazirIsler().migrateBurc([c0]).list[0] ?? c0;
          const kopyaOda = screen.kopyaOda;
          if (kopyaOda) {
            // Kopya Game Master'ın karakter deposuna yazılmaz: oda kaydına ve (çevrimiçiyse) sahibine.
            void import('./screens/odaCanli').then((m) => { m.kopyaSihirbazdan(kopyaOda, c); setScreen({ name: 'oda', roomId: kopyaOda }); });
            return;
          }
          // Sihirbaz açıkken karakter başka sekmede değiştiyse (savaş sonu canı) yalnız burada değişen alanlar yazılır.
          store(characters.some((x) => x.id === c.id) ? characters.map((x) => (x.id === c.id ? uyelikKoru(alanBirlestir(screen.character, c, x), x) : x)) : [...characters, c]);
          // Kültürü bilerek boş bırakılan yeni karakter için açılışta "alt soy seç" bildirimi çıkmaz.
          newPendingLineages(hazirIsler().migrateLineages([c]).pending);
          setScreen(geri());
        }} />;
    }
    case 'gm':
      if (!data.ready) return <Loading error={data.error} />;
      return <GmScreen characters={characters} onBack={home} onStart={(session, goalDraft) => setScreen({ name: 'battle', session, ...(goalDraft ? { goalDraft } : {}) })}
        onUpdateCharacters={store} {...(SERUVEN_AVAILABLE ? { onSefer: (id: string) => setScreen({ name: 'journey', preset: id }) } : {})} />;
    case 'oda':
      if (!data.ready) return <Loading error={data.error} />;
      return <OdaKur characters={characters} onBack={home} roomId={screen.roomId} onStart={(session, oda, goalDraft) => setScreen({ name: 'battle', session, oda, ...(goalDraft ? { goalDraft } : {}) })}
        onUpdateCharacters={store} onEditCopy={(c, oda) => setScreen({ name: 'builder', character: c, kopyaOda: oda })}
        {...(SERUVEN_AVAILABLE ? { onSefer: (id: string) => setScreen({ name: 'journey', preset: id }) } : {})}
        onResume={(oda) => kayittanAc({ oda })}
        // ANA-MENU-SADELESTIR: Hızlı savaş kartı kalktı; odasız kayıtlı savaş Oda kur'dan da açılır (çıkış eskisi gibi kurulum ekranına).
        onResumeUnbound={() => kayittanAc()} />;
    case 'katil':
      return <OdaKatil characters={characters} onBack={home} roomId={screen.roomId} onCharacters={store} {...(screen.katil ? { katil: screen.katil } : {})}
        onWatch={(watch) => { const s = watch.current(); if (s) setScreen({ name: 'battle', session: s, watch, restored: true }); }}
        onBuild={(id, overlay, seviye) => setScreen({ name: 'builder', character: hazirIsler().newCharacter(newId()), oda: { id, overlay }, ...(seviye ? { seviye } : {}) })} />;
    case 'battle':
      if (!data.ready) return <Loading error={data.error} />;
      // Kuyruk 14 Y1: yolculuk savaşı biter; sonuç yolculuğa döner (karakter deposu değişmez).
      // Kuyruk 31: Serüven savaşı; sonuç (zafer/bozgun) Serüven'e döner.
      if (screen.seruven) {
        const node = screen.seruven;
        return <Battle sik={sik} initial={screen.session} restored={screen.restored === true} exitLabel={t().seruven.title} mapFilter={screen.mapFilter}
          onExit={(final) => { teslimYaz(final); setScreen({ name: 'seruven', result: final && (final.status === 'finished' || node.startsWith('link:') || node.startsWith('yer:') || node.startsWith('hapis:')) ? { final, node } : null }); }} />;
      }
      // Görev AKIN: savaş koşuya döner; asıl karakterlere yazılmaz.
      if (screen.akin) return <Battle sik={sik} initial={screen.session} restored={screen.restored === true} exitLabel={t().akin.title} solo onExit={(_son, _olaylar, oturum) => setScreen({ name: 'akin', ...(oturum ? { donen: oturum } : {}) })} />;
      if (screen.watch) return <Battle sik={sik} initial={screen.session} watch={screen.watch} restored onExit={() => setScreen({ name: 'katil' })} />;
      if (screen.journey) return <Battle sik={sik} initial={screen.session} restored={screen.restored === true} exitLabel={t().journey.title}
        onExit={(final) => { teslimYaz(final); setScreen({ name: 'journey', result: final?.status === 'finished' ? final : null }); }} />;
      if (screen.oda) {
        const oda = screen.oda;
        return <Battle sik={sik} initial={screen.session} goalDraft={screen.goalDraft} restored={screen.restored === true} exitLabel={t().oda.back}
          onEvents={(ev) => { if (odaCanli) odaCanli.hostYayinla(oda, ev); else void import('./screens/odaCanli').then((m) => { odaCanli = m; m.hostYayinla(oda, ev); }); }}
          odaId={oda}
          onExit={(final, olaylar) => {
            if (final?.status === 'finished') { store(hazirIsler().applyBattleResult(characters, final, { olaylar })); teslimYaz(final); }
            // Bitince oda ayarları açılır ve son savaş özeti yazılır; bitmediyse kayıtlı savaş için kilitli kalır.
            void importOdaCikis().then((m) => m.roomBattleExit(oda, final));
            setScreen({ name: 'oda', roomId: oda });
          }} />;
      }
      return <Battle sik={sik} initial={screen.session} goalDraft={screen.goalDraft} restored={screen.restored === true} exitLabel={t().battle.toSetup}
        onExit={(final, olaylar) => {
          // Biten savaşta karakterlerin kalan HP'si, kaynakları ve slotları kaydedilir (dinlenmezse yaralı başlarlar).
          if (final?.status === 'finished') { store(hazirIsler().applyBattleResult(characters, final, { olaylar })); teslimYaz(final); }
          setScreen({ name: 'gm' });
        }} />;
    case 'journey':
      if (!data.ready) return <Loading error={data.error} />;
      return <JourneyScreen characters={characters} onBack={home} onParti={partiKadrosu} result={screen.result ?? null} {...(screen.preset ? { preset: screen.preset } : {})}
        onResultUsed={() => setScreen({ name: 'journey' })} onBattle={(session) => setScreen({ name: 'battle', session, journey: true })} />;
    case 'seruven':
      if (!data.ready) return <Loading error={data.error} />;
      return <SeruvenScreen characters={characters} onBack={home} onParti={partiKadrosu} result={screen.result ?? null}
        onResultUsed={() => setScreen({ name: 'seruven' })} onBattle={(session, node, mapFilter) => setScreen({ name: 'battle', session, seruven: node, ...(mapFilter ? { mapFilter } : {}) })} />;
    case 'ilk-savas':
      if (!data.ready) return <Loading error={data.error} />;
      return <IlkSavas onExit={() => setScreen({ name: screen.ayardan ? 'settings' : 'home' })} />;
    case 'akin':
      if (!data.ready) return <Loading error={data.error} />;
      return <AkinScreen characters={characters} onBack={home} donen={screen.donen ?? null} onUpdateCharacters={store} {...(screen.secim ? { secim: screen.secim } : {})}
        onYeni={(seviye, secim) => setScreen({ name: 'builder', character: hazirIsler().newCharacter(newId()), seviye, akin: secim })}
        onBattle={(session, restored) => setScreen({ name: 'battle', session, akin: true, restored })} />;
    case 'status':
      return <StatusScreen onBack={home} />;
    case 'settings':
      // İçerik değişince karakter listesi yeniden çizilir ("içerik eksik" rozetleri).
      return <SettingsScreen onBack={home} onIlkSavas={() => setScreen({ name: 'ilk-savas', ayardan: true })} onChanged={() => setCharacters((c) => [...c])} />;
    case 'dex':
      return <Dungeondex onBack={home} />;
  }
  }
}
