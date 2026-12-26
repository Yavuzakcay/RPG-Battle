/**
 * Bütünleşik uygulamanın ilk ekranı (Adım 13): giriş (rol seçimi). Oyuncu (PlayerScreen.tsx), Game Master (GmScreen.tsx) ve
 * durum (StatusScreen.tsx) ayrı, tembel yüklenen parçalar. Ana parçada yalnız bu ekran var: kural, veri ve giriş dışı metin
 * içe aktarılmaz; TR'nin tembel metinleri (`gm`, `seruven`, `journey`) inmeden de çizilir (Görev HAFIF-ACILIS). Tek cihaz: rol seçimi yalnızca hangi ekranın
 * açılacağını belirler; online sürüm sonra.
 */
import { useEffect, useState } from 'react';
import { seruvenMenuEnabled } from '../app/features';
import { useTheme } from '../ui/theme';
import { SoundPanel } from '../ui/SoundPanel';
import { IconAuto, IconBook, IconDoorEnter, IconGear, IconHexDie, IconOnslaught, IconMoon, IconPlay, IconWarning, IconSound, IconSun, IconUser } from '../ui/icons';
import { akinOzeti } from '../app/akinKayit';
import { SAVE_VERSION, savedBattleSummary, type SaveSummary } from '../app/saveKey';
import { version as appVersion } from '../../package.json';
import { LANGS, setLang, t, useLang } from '../i18n';
import { APP_NAME } from '../app/appName';
import { ilkSavasIsaretle } from '../app/ilkSavas';
import { sessizce } from '../app/parcaYukle';
import { YeniSurum } from '../ui/YeniSurum';

/**
 * Görev M1: harita adı yalnızca kayıtlı savaş varken (tembel; ana parçaya girmez). Kuyruk 19D: dosya adı kimlik değil
 * (ad tabanı), kimlik JSON'un `id` alanında; harita dosyaları tembel parçalarda açılıp kimlikle eşleştirilir.
 */
const MAP_FILES = import.meta.glob<{ id: string; name: string }>(['../../harita/*/*.json', '!../../harita/_ortak/*.json', '!../../harita/belgeler/*.json'], { import: 'default' });
function useMapName(mapId: string | undefined): string | undefined {
  const [name, setName] = useState<string | undefined>(undefined);
  useEffect(() => {
    if (!mapId) return;
    let live = true;
    void sessizce(() => Promise.all(Object.values(MAP_FILES).map((load) => load().catch(() => null))))
      .then((list) => { const m = list.find((x) => x?.id === mapId); if (live && m) setName(m.name); });
    return () => { live = false; };
  }, [mapId]);
  return name;
}

/** Kayıt özeti: "Kale · gece · 3. tur · 30.10.2026 18:40". */
function resumeLine(sum: SaveSummary | null, mapName: string | undefined, lang: string): string {
  if (!sum) return '';
  const H = t().home;
  const when = sum.savedAt ? new Date(sum.savedAt).toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-GB', { dateStyle: 'short', timeStyle: 'short' }) : '';
  const phase = /gece|night/i.test(sum.variantId ?? '') ? H.night : H.day;
  return [(sum.mapId ? (t().gm as ReturnType<typeof t>['gm'] | undefined)?.mapInfo[sum.mapId]?.name : undefined) ?? mapName ?? sum.mapId ?? '', phase, H.round(sum.round), when].filter(Boolean).join(' · ');
}

/** KAYIT-41: açılamayan kayıt (giriş ekranı uyarısı); `oynatma`: sürüm uygun ama olaylar oynatılamadı (yükleme hatası). */
export type SaveProblem = { durum: 'yeni' | 'eski'; surum: number } | { durum: 'bozuk' } | { durum: 'oynatma'; hata: string };

function saveProblemText(p: SaveProblem): string {
  const H = t().home;
  if (p.durum === 'yeni') return H.saveNewer(p.surum, SAVE_VERSION);
  if (p.durum === 'eski') return H.saveOld(p.surum);
  if (p.durum === 'oynatma') return p.hata;
  return H.saveBroken;
}

/** Ana menü teması: çip (masaüstü) ya da yuvarlak simge düğmesi (mobil); Otomatik → Açık → Koyu. */
function HomeTheme() {
  const [choice, cycle] = useTheme();
  const label = t().common.theme[choice];
  return (
    <button type="button" className="home-chip" onClick={cycle} aria-label={label} title={label}>
      {choice === 'auto' ? <IconAuto size={20} /> : choice === 'light' ? <IconSun size={20} /> : <IconMoon size={20} />}
      <span className="home-chip-text">{label.split(': ')[1] ?? label}</span>
    </button>
  );
}

function HomeSound() {
  const [open, setOpen] = useState(false);
  const label = t().sound.button;
  return (
    <span className="sound-button home-sound">
      <button type="button" className="home-chip" aria-expanded={open} aria-label={label} title={label} onClick={() => setOpen(!open)}>
        <IconSound size={20} /><span className="home-chip-text">{label}</span>
      </button>
      {open && <SoundPanel onClose={() => setOpen(false)} />}
    </span>
  );
}

/**
 * Giriş ekranı (Görev M1 tasarımı): masaüstünde solda logo ve başlık (ANA-MENU-SADELESTIR: açıklama kutusu kalktı), sağ üstte tema/ses/dil çipleri, sağda
 * cam panel (kayıtlı savaş, Oyuncu, Game Master, Ayarlar; Kuyruk 18 H10: Durum düğmesi kaldırıldı); dar ekranda üst çubuk ve alta yapışık panel. Arka
 * plan görseline karartma ya da filtre konmaz; okunabilirlik cam panel ve metin gölgesiyle.
 */
export function Home(props: { onPlayer: () => void; /** Hızlı savaş (Görev OD1: eski Game Master kurulumu, sade; ANA-MENU-SADELESTIR: menüde kart yok, yalnız `onRoomCreate` verilmezse Oda kur kartı buna gider). */ onGm: () => void; /** Oda kur (Game Master); yoksa onGm. */ onRoomCreate?: () => void; onRoomJoin?: () => void; /** Kuyruk 18 H10: giriş ekranında Durum düğmesi yok (kullanılmaz). */ onStatus?: () => void; onSettings?: () => void; onResume?: () => void; onJourney?: () => void; onSeruven?: () => void; /** Dungeondex (tembel ekran). */ onDex?: () => void; /** Görev AKIN: savaş zinciri (APK'da da açık). */ onAkin?: () => void; /** Görev ILK-SAVAS: ilk açılışta eğitim kartı. */ ilkSavas?: boolean; onIlkSavas?: () => void; resumeError?: string | null; /** KAYIT-41: açılamayan kayıt: devam kartı yerine uyarı + sil. */ saveProblem?: SaveProblem | null; onDeleteSave?: () => void }) {
  const lang = useLang();
  const L = t();
  const H = L.home;
  const [summary] = useState(() => (props.onResume ? savedBattleSummary() : null));
  const mapName = useMapName(summary?.mapId);
  const [ilkSavas, setIlkSavas] = useState(props.ilkSavas === true);
  const [akin] = useState(() => (props.onAkin ? akinOzeti() : null));
  return (
    <div className="menu-screen home-screen">
      <main className="app home home2">
        <div className="home2-tools" role="group" aria-label={H.tools}>
          <div className="home2-tools-left"><HomeTheme /><HomeSound /></div>
          <div className="lang-switch home-lang" role="radiogroup" aria-label={L.lang.label}>
            {LANGS.map((l) => (
              <button key={l} type="button" role="radio" aria-checked={lang === l} className={lang === l ? 'on' : 'ghost'} onClick={() => setLang(l)}>{l.toUpperCase()}</button>
            ))}
          </div>
        </div>
        <header className="brand home2-brand">
          <img className="brand-logo" src={`${import.meta.env.BASE_URL}logo/logo-masaustu.webp`} alt="" decoding="async" />
          <h1 className="brand-title"><img className="brand-yazi logo-yazi" src={`${import.meta.env.BASE_URL}logo/acilis-yazi.webp`} alt={APP_NAME} width={1331} height={195} /></h1>
        </header>
        <nav className="home2-panel" aria-label={H.actions}>
          <YeniSurum />
          {props.saveProblem && (
            <div className="home-card resume save-problem" role="alert" data-testid="home-save-problem">
              <span className="home-icon"><IconWarning size={26} /></span>
              <span className="home-card-text"><strong>{H.saveProblem}</strong><span className="save-problem-text">{saveProblemText(props.saveProblem)}</span></span>
              {props.onDeleteSave && (
                <button type="button" className="ghost save-problem-delete" data-testid="home-save-delete"
                  onClick={() => { if (window.confirm(H.saveDeleteConfirm)) props.onDeleteSave?.(); }}>{H.saveDelete}</button>
              )}
            </div>
          )}
          {props.onResume && !props.saveProblem && (
            <button type="button" className="home-card resume" data-testid="home-resume" onClick={props.onResume}>
              <span className="home-icon"><IconPlay size={26} /></span>
              <span className="home-card-text"><strong>{H.resume}</strong>{summary && <span>{resumeLine(summary, mapName, lang)}</span>}</span>
            </button>
          )}
          {ilkSavas && props.onIlkSavas && (
            <div className="home-ilk">
              <button type="button" className="home-card ilk" data-testid="home-ilk-savas" onClick={props.onIlkSavas}>
                <span className="home-icon orange"><IconPlay size={26} /></span>
                <span className="home-card-text"><strong>{H.ilkSavas}</strong><span>{H.ilkSavasDesc}</span></span>
              </button>
              <button type="button" className="ghost home-ilk-kapat" data-testid="home-ilk-kapat" aria-label={H.ilkSavasKapat} title={H.ilkSavasKapat}
                onClick={() => { ilkSavasIsaretle('kapatildi'); setIlkSavas(false); }}>✕</button>
            </div>
          )}
          <div className="home2-roles">
            <button type="button" className="role home-card player" onClick={props.onPlayer}>
              <span className="home-icon teal"><IconUser size={26} /></span>
              <span className="home-card-text"><strong>{H.player}</strong><span>{H.playerDesc}</span></span>
            </button>
            <button type="button" className="role home-card gm" data-testid="home-room-create" onClick={props.onRoomCreate ?? props.onGm}>
              <span className="home-icon orange"><IconHexDie size={26} /></span>
              <span className="home-card-text"><strong>{H.roomCreate}</strong><span>{H.roomCreateDesc}</span></span>
            </button>
          </div>
          {/* Görev OD1: Odaya katıl (oyuncu). ANA-MENU-SADELESTIR: Hızlı savaş kartı kalktı (Oda kur kapsıyor; `onGm` rotası ve kayıt aynı). */}
          {props.onRoomJoin && (
            <button type="button" className="home-card join" onClick={props.onRoomJoin}>
              <span className="home-icon teal"><IconDoorEnter size={22} /></span>
              <span className="home-card-text"><strong>{H.roomJoin}</strong><span>{H.roomJoinDesc}</span></span>
            </button>
          )}
          {/* Kuyruk 31: Serüven (kıta sayfaları; Game Master gerekmez). ANA-MENU-SADELESTIR: yalnız `seruvenMenu` bayrağı açıkken (varsayılan gizli, iz bırakmaz). */}
          {props.onSeruven && seruvenMenuEnabled() && L.seruven && (
            <button type="button" className="home-card journey seruven" onClick={props.onSeruven}>
              <span className="home-icon"><IconPlay size={22} /></span>
              <span className="home-card-text"><strong>{L.seruven.menu}</strong><span>{L.seruven.menuDesc}</span></span>
            </button>
          )}
          {/* Kuyruk 14 Y1: yolculuk (deneme) yalnızca bayrak açıkken. */}
          {props.onJourney && L.journey && (
            <button type="button" className="home-card journey" onClick={props.onJourney}>
              <span className="home-icon"><IconPlay size={22} /></span>
              <span className="home-card-text"><strong>{L.journey.menu}</strong><span>{L.journey.menuDesc}</span></span>
            </button>
          )}
          {/* Görev AKIN: Game Master'sız savaş zinciri; yarım kalan koşu aynı karttan sürer. */}
          {props.onAkin && (
            <button type="button" className={`home-card akin${akin ? ' suruyor' : ''}`} data-testid="home-akin" onClick={props.onAkin}>
              <span className="home-icon orange"><IconOnslaught size={22} /></span>
              <span className="home-card-text"><strong>{akin && !akin.bitti ? H.akinResume : H.akin}</strong>
                <span>{!akin ? H.akinDesc : akin.bitti ? H.akinDone(H.akinDiff[akin.zorluk] ?? '') : H.akinResumeLine(akin.durak, akin.uzunluk, H.akinDiff[akin.zorluk] ?? '')}</span></span>
            </button>
          )}
          <div className="home2-secondary">
            {props.onDex && <button type="button" className="home-sec" data-testid="home-dex" onClick={props.onDex} title={H.dexDesc}><IconBook size={20} />{H.dex}</button>}
            {props.onSettings && <button type="button" className="home-sec" onClick={props.onSettings}><IconGear size={20} />{H.settings}</button>}
          </div>
          {props.resumeError && !props.saveProblem && <p className="error">{props.resumeError}</p>}
        </nav>
        <p className="home2-version">{H.version(appVersion.split('.').slice(0, 2).join('.'))}</p>
      </main>
    </div>
  );
}
