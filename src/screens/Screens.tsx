/**
 * Bütünleşik uygulamanın ilk ekranları (Adım 13): giriş (rol seçimi) ve oyuncu (kayıtlı
 * karakterler). Game Master (GmScreen.tsx) ve durum (StatusScreen.tsx) ayrı, tembel yüklenen parçalar. Tek cihaz: rol seçimi yalnızca hangi ekranın
 * açılacağını belirler; online sürüm sonra.
 */
import { resourceLabel } from '../ui/classLabel';
import { sheetClassName } from '../ui/classLabel';
import { alignmentLongRest } from '../rules/alignmentRest';
import { lazy, Suspense, useEffect, useState } from 'react';
import { classes, katalogMonsters, monsters, obtainable, races, weapons } from '../data';
import { lineageLine } from '../ui/lineageText';
import { carriedWeight, carryLoad, type LoadLevel } from '../rules/carry';
import { storedCarryRule } from '../ui/carrySetting';
import { monsterAvatar, sheetAvatar } from '../battle/avatar';
import { newCharacter, characterIssues, type CharacterIssue, type SavedCharacter } from '../rules/builder';
import { deriveStats } from '../rules/stats';
import { currentStatus, defaultDiePlan, fontOfMagicStatus, fullStatus, hitDiceLeftBy, isRested, longRestStatus, magicalCunningStatus, recoveryOptions, shortRestStatus } from '../rules/characterRest';
import { subclassMissing } from '../rules/subclasses';
import { masteryOptions, masteryRight, masterySwapLimit, masterySwapProblem, masteryText, weaponMasteryId } from '../rules/mastery';
import { newId } from '../app/storage';
import { alignmentEnabled, seruvenMenuEnabled } from '../app/features';
// Kuyruk K51: hizalanma etiketi tembel (ana parça sınırı).
const AlignmentBadge = lazy(() => import('../ui/AlignmentBadge'));
import { MAX_PARTY, MAX_ROSTER } from '../app/limits';
import { KADRO_DURUMLARI, aktifYerVar, kadroOf, kadroSay, kayitYeriVar, type KadroDurumu, type KadroIslemi } from '../rules/kadro';
import { uyelikleriOf } from '../rules/odaUyeligi';
import { savasYoldasi, yoldaslarOf, yoldasYorgun } from '../rules/yoldas';
import { olumMetni } from '../ui/olumText';
import { AvatarBadge, CharacterFigure } from '../ui/Avatar';
import { useTheme } from '../ui/theme';
import { SoundPanel } from '../ui/SoundPanel';
import { IconAuto, IconBook, IconDoorEnter, IconGear, IconHexDie, IconOnslaught, IconMoon, IconPlay, IconWarning, IconSound, IconSun, IconUser } from '../ui/icons';
import { akinOzeti } from '../app/akinKayit';
import { SAVE_VERSION, clearSavedBattle, savedBattleActive, savedBattleSummary, type SaveSummary } from '../app/saveKey';
import { version as appVersion } from '../../package.json';
import { LANGS, setLang, t, useLang } from '../i18n';
import { APP_NAME } from '../app/appName';
import { ResourceChip, iconed, plain, sharedIcons } from '../ui/ResourceChip';
import { HeroicBadge } from '../ui/HeroicGrant';
import { hasHeroic } from '../rules/heroicInspiration';
import { ilkSavasIsaretle } from '../app/ilkSavas';
import { sessizce } from '../app/parcaYukle';
import { YeniSurum } from '../ui/YeniSurum';
/** Görev SAKATLIK-S2: sakatlık listesi tembel parçada (tablo ana parçaya girmez). */
const SakatlikList = lazy(() => import('../ui/SakatlikList'));
const KartKusanma = lazy(() => import('../ui/KusanmaPaneli').then((m) => ({ default: m.KartKusanma })));
const YoldasPanel = lazy(() => import('../ui/YoldasPanel').then((m) => ({ default: m.YoldasPanel })));

/** Görev K5: kayıtlı karakterin yük durumu (Ayarlar'daki kurala göre; hesaplanamazsa sorun yok sayılır). */
const carryLevel = (sheet: Parameters<typeof carryLoad>[0]): LoadLevel => { try { return carryLoad(sheet, storedCarryRule()).level; } catch { return 'ok'; } };
const raceName = (id: string) => races.find((r) => r.id === id)?.name ?? id;
const className = (id: string) => classes.find((c) => c.id === id)?.name ?? id;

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
  return [(sum.mapId ? t().gm.mapInfo[sum.mapId]?.name : undefined) ?? mapName ?? sum.mapId ?? '', phase, H.round(sum.round), when].filter(Boolean).join(' · ');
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
          {props.onSeruven && seruvenMenuEnabled() && (
            <button type="button" className="home-card journey seruven" onClick={props.onSeruven}>
              <span className="home-icon"><IconPlay size={22} /></span>
              <span className="home-card-text"><strong>{L.seruven.menu}</strong><span>{L.seruven.menuDesc}</span></span>
            </button>
          )}
          {/* Kuyruk 14 Y1: yolculuk (deneme) yalnızca bayrak açıkken. */}
          {props.onJourney && (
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

/** Kayıtlı karakter kartı: avatar, tür/sınıf/seviye, HP ve AC. */
/** Kartta ustalıklar: "Longsword: Sap, Dagger: Nick (oyunda henüz çalışmıyor)". */
function masteryList(sheet: SavedCharacter['sheet']): string {
  const P = t().player;
  return (sheet.weaponMasteries ?? []).map((id) => {
    const m = weaponMasteryId(id);
    const w = weapons.find((x) => x.id === id);
    const name = w?.name ?? id;
    const label = m ? masteryText(m)?.name ?? m : '?';
    return `${name}: ${label}${w && !obtainable(w) ? ` (${t().equip.noLongerObtainable})` : ''}`;
  }).join(', ');
}

/** Görev HEROIC-INSPIRATION-TAM: kartta hak rozeti (eksik kâğıtta gösterilmez). */
function heroicShown(c: SavedCharacter): boolean {
  try { return hasHeroic(currentStatus(c.sheet, c.status)); } catch { return false; }
}

function CharacterCard(props: { c: SavedCharacter; /** Görev OLUSTURUCU-YUVA-HATASI: ilk sorunun adımına ve yuvasına götürür. */ onFix?: (x: CharacterIssue) => void; children?: React.ReactNode; rest?: React.ReactNode }) {
  const { sheet } = props.c;
  const problems = characterIssues(props.c);
  let line = '';
  try {
    const d = deriveStats(sheet);
    line = t().player.cardLine(d.maxHp, d.ac, d.speed);
  } catch {
    line = t().common.incomplete;
  }
  return (
    <div className="char-card">
      <CharacterFigure avatar={sheetAvatar(sheet)} size={48} title={sheet.name || t().common.unnamed} />
      <div>
        <strong>{sheet.name || t().common.unnamed}</strong>
        <small>{t().player.cardTitle(raceName(sheet.raceId), sheetClassName(sheet), sheet.level)} · {line}</small>
        {lineageLine(sheet) && <small className="card-lineage">{lineageLine(sheet)}</small>}
        {/* Görev HEROIC-INSPIRATION-TAM: kâğıttaki hak (savaş sonrası kalır; Human uzun dinlenmede kazanır). */}
        {heroicShown(props.c) && <small><HeroicBadge status={currentStatus(sheet, props.c.status)} /></small>}
        {/* Görev K5: kural açıkken yük eşiği aşıldıysa uyarı rozeti (eski kayıt açılır, engellenmez). */}
        {((lvl) => lvl !== 'ok' && <small className="carry-badge error">⚖ {t().carry.level[lvl]} ({carriedWeight(sheet)} lb)</small>)(carryLevel(sheet))}
        {(sheet.weaponMasteries ?? []).length > 0 && <small>{t().player.cardMastery(masteryList(sheet))}</small>}
        {problems[0] && (props.onFix
          ? <button type="button" className="danger card-fix" title={problems.map((x) => x.text).join('\n')} onClick={() => props.onFix?.(problems[0]!)}>{t().common.problems(problems.length)} · {t().common.fix} ›</button>
          : <small className="error">{t().common.problems(problems.length)}</small>)}
        {subclassMissing(sheet.classId, sheet.subclassId) && <small className="error">{t().content.missing(sheet.subclassId ?? '')}</small>}
        {alignmentEnabled() && <Suspense fallback={null}><AlignmentBadge value={props.c.hizalanma} /></Suspense>}
        {/* SD8 eki: zar seçimi karakter oluşturucunun son ekranında (karakter kaydında `zar`). */}
        {props.rest}
      </div>
      {/* ARAYUZ-SADE-4: eylemler kartın altında tek sıra (bilgi sütunu tam genişlikte). */}
      <div className="card-actions char-card-actions">{props.children}</div>
    </div>
  );
}

/**
 * Savaşlar arası durum ve dinlenme (Görev N): kalan HP, HP zarı, kaynaklar ve slotlar; kısa dinlenmede HP zarı
 * harcanır, uzun dinlenme her şeyi doldurur. Dinlenmiş karakterde yalnızca "Dinlenmiş" yazar.
 */
export function RestPanel(props: { c: SavedCharacter; onUpdate: (c: SavedCharacter) => void }) {
  const R = t().player.rest;
  const { sheet } = props.c;
  const [dice, setDice] = useState(1);
  /** Görev SRD-TAMAMLAMA-2: çoklu sınıfta zar türü → adet (null: öneri, eski davranış: 1 zar büyük zardan). */
  const [diePick, setDiePick] = useState<Partial<Record<6 | 8 | 10 | 12, number>> | null>(null);
  const [note, setNote] = useState<string | null>(null);
  // Görev B93: Arcane Recovery / Natural Recovery seçimi ('' otomatik, 'skip' kullanma, '3,2' slot seviyeleri).
  const [recoverPick, setRecoverPick] = useState<Record<string, string>>({});
  /** Uzun dinlenmeden önceki ustalık seçimleri: dinlenmeden sonra silah talimiyle değiştirilebilir (SRD Weapon Mastery). */
  const [drills, setDrills] = useState<string[] | null>(null);
  let s;
  let full;
  try { s = currentStatus(sheet, props.c.status); full = fullStatus(sheet); } catch { return null; }
  const drillPanel = drills && <MasteryDrills c={props.c} before={drills} onUpdate={props.onUpdate} onDone={() => setDrills(null)} />;
  // Görev YOLDAS-SAVAS: karakter dinlenmişken de yaralı ya da bitkin yoldaşı için dinlenilir.
  if (isRested(sheet, props.c.status) && !yoldaslarOf(props.c).some(yoldasYorgun)) return note || drillPanel ? <>{note && <small className="ok">{note}</small>}{drillPanel}</> : null;
  // Görev KARAR104 (A4): likantrop laneti işareti; KARAR104-KALAN: savaşta dönüştüyse ayrı metin.
  const curse = s.lanet?.likantrop;
  const cursed = curse ? <small className="error">{(s.lanet?.donustu ? R.cursedTurned : R.cursed)(curse.charAt(0).toUpperCase() + curse.slice(1))}</small> : null;
  const left = sheet.level - s.hitDiceSpent;
  // Görev SRD-TAMAMLAMA-2 (SRD 5.2.1 s. 25, s. 187): birden çok zar türü varsa harcanacak tür ve adet seçilir.
  const leftBy = hitDiceLeftBy(sheet, props.c.status);
  const plan = leftBy ? (diePick ?? defaultDiePlan(sheet, props.c.status, 1) ?? {}) : null;
  const planTotal = plan ? Object.values(plan).reduce<number>((n, x) => n + (x ?? 0), 0) : 0;
  const resList = Object.entries(s.resources).filter(([id]) => (full.resources[id] ?? 0) > 0);
  const res = plain(resList).map(([id, n]) => `${resourceLabel(id)} ${n}/${full.resources[id]}`).join(', ');
  const resIcons = iconed(resList);
  const slots = s.slots.map((n, i) => (full.slots[i] ? `${i + 1}: ${n}/${full.slots[i]}` : '')).filter(Boolean).join(' · ');
  return (
    <div className="rest-panel">
      {/* ARAYUZ-SADE-4: tek durum satırı (HP, HP zarı, sakatlık sayısı, bitkinlik); yaralıyken vurgulu. */}
      <small className={`rest-status${s.hp < full.hp || s.sakatliklar?.length || (s.exhaustion ?? 0) > 0 ? ' hurt' : ''}`}>
        {[R.status(s.hp, full.hp, left, sheet.level), s.sakatliklar?.length ? R.injuries(s.sakatliklar.length) : '', (s.exhaustion ?? 0) > 0 ? R.exhaustion(s.exhaustion ?? 0) : ''].filter(Boolean).join(' · ')}
      </small>
      {cursed}
      {/* Görev SAKATLIK-S2: kalıcı sakatlıklar (tembel parça). ARAYUZ-SADE-4: başlıkta sayı ve adlar, ayrıntı katta. */}
      {s.sakatliklar?.length ? <Suspense fallback={null}><SakatlikList list={s.sakatliklar} compact /></Suspense> : null}
      {s.dead ? (
        <small className="error">{R.dead}</small>
      ) : (
        // ARAYUZ-SADE-4: kaynaklar, slotlar ve dinlenme seçenekleri tek katta (hiçbiri kalkmadı).
        <details className="rest-fold">
          <summary>{R.fold}</summary>
          {res && <small>{R.resources(res)}</small>}
          {/* Kuyruk E4c: ikonlu kaynaklar "ikon + sayı/üst sınır". */}
          {resIcons.length > 0 && <span className="res-chips">{resIcons.map(([id, n]) => <ResourceChip key={id} id={id} n={n} max={full.resources[id]} showName={sharedIcons(resIcons.map(([x]) => x)).has(id)} />)}</span>}
          {slots && <small>{R.slots(slots)}</small>}
          <div className="card-actions">
            {leftBy && plan ? (
              <span className="rest-dice-types" role="group" aria-label={R.diceByType}>
                <small>{R.diceByType}</small>
                {([12, 10, 8, 6] as const).filter((d) => leftBy[d] !== undefined).map((d) => (
                  <label key={d} className="rest-dice">d{d} · {R.diceLeft(leftBy[d] ?? 0)}
                    <span className="stepper">
                      <button aria-label={`d${d} −`} disabled={(plan[d] ?? 0) <= 0} onClick={() => setDiePick({ ...plan, [d]: (plan[d] ?? 0) - 1 })}>−</button>
                      <b>{plan[d] ?? 0}</b>
                      <button aria-label={`d${d} +`} disabled={(plan[d] ?? 0) >= (leftBy[d] ?? 0)} onClick={() => setDiePick({ ...plan, [d]: (plan[d] ?? 0) + 1 })}>+</button>
                    </span>
                  </label>
                ))}
              </span>
            ) : (
              <label className="rest-dice">{R.dice}
                <span className="stepper">
                  <button aria-label="−" disabled={dice <= 0} onClick={() => setDice(dice - 1)}>−</button>
                  <b>{Math.min(dice, left)}</b>
                  <button aria-label="+" disabled={dice >= left} onClick={() => setDice(dice + 1)}>+</button>
                </span>
              </label>
            )}
            {(['arcaneRecovery', 'naturalRecovery'] as const).map((id) => {
              const opts = recoveryOptions(sheet, props.c.status, id);
              if (!opts.length) return null;
              return <label key={id} className="rest-recovery">{R.recovery(resourceLabel(id))}
                <select value={recoverPick[id] ?? ''} onChange={(e: { target: { value: string } }) => setRecoverPick((m) => ({ ...m, [id]: e.target.value }))}>
                  <option value="">{R.recoveryAuto}</option>
                  <option value="skip">{R.recoverySkip}</option>
                  {opts.map((o) => <option key={o.join(',')} value={o.join(',')}>{R.recoveryPick(o.join(' + '))}</option>)}
                </select></label>;
            })}
            <button onClick={() => {
              const recover = Object.fromEntries(Object.entries(recoverPick).filter(([, v]) => v !== '').map(([k, v]) => [k, v === 'skip' ? null : v.split(',').map(Number)]));
              const r = shortRestStatus(sheet, props.c.status, plan ? planTotal : Math.min(dice, left), Math.random, recover, plan ?? undefined);
              setDiePick(null);
              setNote(R.shortDone(r.rolls.join(' + '), r.healed));
              dinlendir({ ...props.c, status: r.status }, 'kisa', props.onUpdate);
            }} disabled={s.hp < 1} title={s.hp < 1 ? R.shortNeedsHp : undefined}>{R.short}</button>
            {((): JSX.Element | null => {
              // Görev B93: Font of Magic savaş dışında (slot ↔ Sorcery Point; SRD 5.2.1 s. 66).
              if (s.resources.sorceryPoints === undefined) return null;
              const lv = [1, 2, 3, 4, 5, 6, 7, 8, 9];
              const toP = lv.filter((l) => fontOfMagicStatus(sheet, props.c.status, 'toPoints', l));
              const toS = lv.filter((l) => fontOfMagicStatus(sheet, props.c.status, 'toSlot', l));
              if (!toP.length && !toS.length) return null;
              const use = (mode: 'toPoints' | 'toSlot', l: number) => { const st = fontOfMagicStatus(sheet, props.c.status, mode, l); if (st) { setNote(R.fontDone); props.onUpdate({ ...props.c, status: st }); } };
              return <span className="rest-font">{R.font}
                {toP.map((l) => <button key={`p${l}`} className="ghost" onClick={() => use('toPoints', l)}>{R.fontToPoints(l)}</button>)}
                {toS.map((l) => <button key={`s${l}`} className="ghost" onClick={() => use('toSlot', l)}>{R.fontToSlot(l)}</button>)}
              </span>;
            })()}
            {((): JSX.Element | null => {
              // Görev WARLOCK: Magical Cunning (savaş dışı ayin; veride kaynak varsa).
              const mc = magicalCunningStatus(sheet, props.c.status);
              return mc ? <button className="ghost" onClick={() => { setNote(R.cunningDone); props.onUpdate({ ...props.c, status: mc }); }}>{R.cunning}</button> : null;
            })()}
            <button onClick={() => {
              // Görev KARAR104 (A11): 0 HP'de uzun dinlenme başlamaz (SRD); karakter 1 HP ile kalkar.
              setNote(s.hp <= 0 ? R.longFromZero : R.longDone);
              if (masteryRight(sheet)) setDrills(sheet.weaponMasteries ?? []);
              dinlendir(alignmentLongRest({ ...props.c, status: longRestStatus(sheet, props.c.status) }), 'uzun', props.onUpdate);
            }}>{R.long}</button>
          </div>
        </details>
      )}
      {s.hp <= 0 && !s.dead && <small className="error">{R.down}</small>}
      {note && <small className="ok">{note}</small>}
    </div>
  );
}

/** Uzun dinlenmeden sonra silah talimi: ustalık seçimlerini kurala göre değiştir (Fighter/Barbarian bir, diğerleri hepsi). */
function MasteryDrills(props: { c: SavedCharacter; before: string[]; onUpdate: (c: SavedCharacter) => void; onDone: () => void }) {
  const R = t().player.rest;
  const sheet = props.c.sheet;
  const right = masteryRight(sheet);
  const [next, setNext] = useState<string[]>(props.before);
  if (!right) return null;
  const base = { ...sheet, weaponMasteries: props.before };
  const chosen = next.filter(Boolean);
  const problem = masterySwapProblem(base, chosen);
  const options = masteryOptions(sheet);
  return (
    <div className="rest-drills">
      <small>{R.drills(masterySwapLimit(base))}</small>
      <div className="card-actions">
        {Array.from({ length: right.count }, (_, i) => (
          <select key={i} aria-label={R.drillSlot(i + 1)} value={next[i] ?? ''} onChange={(e: { target: { value: string } }) => {
            const copy = [...next];
            copy[i] = e.target.value;
            setNext(copy);
          }}>
            <option value="">—</option>
            {options.map((w) => {
              const m = weaponMasteryId(w.id);
              return <option key={w.id} value={w.id}>{w.name} ({m ? masteryText(m)?.name ?? m : ''})</option>;
            })}
          </select>
        ))}
        <button disabled={!!problem} onClick={() => { props.onUpdate({ ...props.c, sheet: { ...sheet, weaponMasteries: chosen } }); props.onDone(); }}>{R.drillApply}</button>
        <button className="ghost" onClick={props.onDone}>{R.drillSkip}</button>
      </div>
      {problem && <small className="error">{problem}</small>}
    </div>
  );
}

/** Görev YOLDAS-SAVAS: yoldaşı olan karakter yoldaşıyla dinlenir (taş ejderha verisi ana parçaya girmesin diye tembel). */
const dinlendir = (c: SavedCharacter, tur: 'kisa' | 'uzun', kaydet: (c: SavedCharacter) => void): void => {
  if (!yoldaslarOf(c).length) kaydet(c);
  else void import('../rules/yoldasDinlenme').then((m) => kaydet(m.yoldasDinlenmesi(c, tur)));
};
/** Görev YOLDAS-SAVAS: karttaki "Yoldaşlarım" katı; içerik (canavar listesi) ilk açılışta yüklenir. Oda üyesinde yoldaşı Game Master verir. */
function YoldasKati(props: { c: SavedCharacter; onUpdate: (c: SavedCharacter) => void; savas: boolean }) {
  const Y = t().yoldas, [acik, setAcik] = useState(false);
  const odalar = uyelikleriOf(props.c), giden = savasYoldasi(props.c);
  const m = giden && [...katalogMonsters, ...monsters].find((x) => x.id === giden.canavar), ad = giden?.ad ?? m?.name ?? null;
  return (
    <details className="card-more yoldas-kati" data-testid="yoldas-kati" onToggle={(e: { currentTarget: { open: boolean } }) => { if (e.currentTarget.open) setAcik(true); }}>
      <summary>{m ? <AvatarBadge avatar={monsterAvatar(m)} size={32} /> : <b aria-hidden="true">+</b>}<span className="yoldas-ozet">{Y.fold(yoldaslarOf(props.c).length, ad)}</span></summary>
      {acik && <Suspense fallback={null}><YoldasPanel c={props.c} onUpdate={props.onUpdate} kapali={props.savas ? Y.savas : null} kilit={odalar.length ? Y.oda(odalar.map((x) => x.ad).join(', ')) : null} /></Suspense>}
    </details>
  );
}

/** Görev KUSANMA PR 2: karttaki "Kuşandıkları" katı (zırh, kalkan, silahlar, çanta); içerik ilk açılışta yüklenir. */
function KusanmaKati(props: { c: SavedCharacter; onUpdate: (c: SavedCharacter) => void }) {
  const [acik, setAcik] = useState(false);
  return (
    <details className="card-more kusanma-kati" data-testid="kusanma-kati" onToggle={(e: { currentTarget: { open: boolean } }) => { if (e.currentTarget.open) setAcik(true); }}>
      <summary>{t().builder.wiz.gearFold}</summary>
      {acik && <Suspense fallback={null}><KartKusanma c={props.c} onUpdate={props.onUpdate} /></Suspense>}
    </details>
  );
}

/** Görev KADRO-YEDEK: kadro işlemi düğmesi ve kapalıysa nedeni (savaş sürüyor, odada, kadro dolu). */
function KadroButton(props: { islem: KadroIslemi; ana?: boolean; neden: string | null; onClick: () => void }) {
  const K = t().player.kadro;
  return <button type="button" className={props.ana && !props.neden ? 'cta' : 'ghost'} data-testid={`kadro-${props.islem}`} disabled={!!props.neden}
    title={props.neden ?? (props.islem === 'getir' ? K.getirTip : undefined)} onClick={props.onClick}>{K[props.islem]}</button>;
}

export function PlayerScreen(props: {
  characters: SavedCharacter[]; onEdit: (c: SavedCharacter, fix?: CharacterIssue) => void; onDelete: (id: string) => void;
  onBack: () => void; onUpdate?: (c: SavedCharacter) => void;
  /** Kuyruk KQ4 CK1: notlar, karakter kâğıdı ve JSON içe aktarma (listeyi günceller). */
  onNotes?: (c: SavedCharacter) => void; onSheet?: (c: SavedCharacter) => void; onAdd?: (list: SavedCharacter[]) => void;
  /** Görev KADRO-YEDEK: Aktif / Yedek / Ölü değişikliği (odadayken ve savaş sürerken kapalı). */
  onKadro?: (c: SavedCharacter, islem: KadroIslemi) => void;
  /** Açılışta seçili sekme (testler). */
  sekme?: KadroDurumu;
}) {
  const full = !kayitYeriVar(props.characters);
  const yer = aktifYerVar(props.characters);
  const [imp, setImp] = useState<{ pending?: SavedCharacter; msg: string | null }>({ msg: null });
  const L = t(), K = L.player.kadro;
  const [confirm, setConfirm] = useState<string | null>(null);
  const [tab, setTab] = useState<KadroDurumu>(props.sekme ?? 'aktif');
  // Kadro durumu savaş sürerken değişmez: bitmemiş kayıtlı savaş (kayıt ekran açılırken bir kez okunur).
  const [savas, setSavas] = useState(() => !!props.onKadro && savedBattleActive());
  const [birak, setBirak] = useState(false);
  const shown = props.characters.filter((c) => kadroOf(c) === tab);
  const kadroBtn = (c: SavedCharacter, islem: KadroIslemi, ana = false) => {
    if (!props.onKadro) return null;
    const odalar = uyelikleriOf(c);
    const neden = savas ? K.savas : odalar.length ? K.oda(odalar.map((x) => x.ad).join(', ')) : islem === 'al' && !yer ? K.dolu(MAX_PARTY) : null;
    return <KadroButton islem={islem} ana={ana} neden={neden} onClick={() => props.onKadro?.(c, islem)} />;
  };
  return (
    <div className="menu-screen">
      <main className="app">
        <header>
          <h1>{L.player.title}</h1>
          <button className="ghost" onClick={props.onBack}>{L.common.home}</button>
        </header>
        <section className="panel">
          <div className="gm-row">
            <button disabled={full} onClick={() => props.onEdit(newCharacter(newId()))}>{L.player.newCharacter}</button>
            <span className={`mute party-limit${full ? ' full' : ''}`}>{L.player.limit(kadroSay(props.characters, 'aktif'), MAX_PARTY, props.characters.length, MAX_ROSTER)}</span>
            {/* ARAYUZ-SADE-8 (K4): JSON içe aktarma ikincil: "Diğer" katında küçük düğme ("Yeni karakter" ile aynı ağırlıkta değil). */}
            {props.onAdd && (
              <details className="card-more list-more"><summary>{L.player.cardMore}</summary>
              <label className="file-btn ghost small">{L.sheet.importJson}
                <input type="file" accept=".json,application/json" onChange={(e: { target: HTMLInputElement }) => {
                  const f = e.target.files?.[0]; e.target.value = '';
                  if (!f) return;
                  void Promise.all([f.text(), import('./sheet/io')]).then(([text, io]) => {
                    const r = io.parseCharacterFile(text);
                    if (!r.ok) { setImp({ msg: L.sheet.importErrors[r.error] ?? r.error }); return; }
                    const a = io.addImported(props.characters, r.character, false, newId);
                    if (a.ok) { props.onAdd?.(a.list); setTab(kadroOf(a.added)); setImp({ msg: L.sheet.importOk(a.added.sheet.name) }); }
                    else if (a.error === 'full') setImp({ msg: L.sheet.importFull(MAX_ROSTER) });
                    else setImp({ pending: r.character, msg: L.sheet.importTitle });
                  });
                }} />
              </label>
              </details>
            )}
          </div>
          {(full || !yer) && <p className="mute">{full ? K.kayitDolu(MAX_ROSTER) : tab === 'yedek' ? K.dolu(MAX_PARTY) : K.yeniYedek}</p>}
          {imp.pending && (
            <p className="warn" role="alert">{imp.pending.sheet.name}: ID
              {' '}<button type="button" onClick={() => {
                const p = imp.pending as SavedCharacter;
                void import('./sheet/io').then((io) => { const a = io.addImported(props.characters, p, true, newId); if (a.ok) { props.onAdd?.(a.list); setTab(kadroOf(a.added)); setImp({ msg: L.sheet.importOk(a.added.sheet.name) }); } else setImp({ msg: L.sheet.importFull(MAX_ROSTER) }); });
              }}>{L.sheet.importCopy}</button></p>
          )}
          {imp.msg && !imp.pending && <p className="mute" role="status">{imp.msg}</p>}
          {/* Görev KADRO-YEDEK: üç sekme; sayılar sekmede. */}
          <div className="set-seg kadro-tabs" role="tablist" aria-label={K.label}>
            {KADRO_DURUMLARI.map((d) => (
              <button key={d} type="button" role="tab" aria-selected={tab === d} data-testid={`kadro-sekme-${d}`} className={tab === d ? 'on' : 'ghost'} onClick={() => { setTab(d); setConfirm(null); }}>
                {K.tabs[d]} {kadroSay(props.characters, d)}</button>
            ))}
          </div>
          {savas && (
            <p className="mute kadro-savas" role="status">{K.savas}{' '}
              {birak
                ? <span className="confirm"><button type="button" className="danger" onClick={() => { clearSavedBattle(); setSavas(false); setBirak(false); }}>{K.birakOnay}</button> <button type="button" className="ghost" onClick={() => setBirak(false)}>{L.common.cancel}</button></span>
                : <button type="button" className="ghost" data-testid="kadro-savas-birak" onClick={() => setBirak(true)}>{K.birak}</button>}
            </p>
          )}
          {shown.length === 0 && <p className="empty-state">{props.characters.length === 0 ? L.player.empty : K.empty[tab]}</p>}
          {shown.map((c) => {
            const olu = tab === 'olu';
            const sil = confirm === c.id
              ? <button className="danger" onClick={() => { props.onDelete(c.id); setConfirm(null); }}>{L.common.confirmDelete}</button>
              : <button className="ghost" onClick={() => setConfirm(c.id)}>{L.common.delete}</button>;
            const oda = props.onKadro && uyelikleriOf(c).length ? <small className="mute">🔒 {K.oda(uyelikleriOf(c).map((x) => x.ad).join(', '))}</small> : null;
            // Ölü: kâğıt salt okunur (düzenleme, not ve dinlenme yok).
            const rest = olu ? <small className="kadro-olum">{olumMetni(c.status?.olum)}</small> : props.onUpdate ? <><RestPanel c={c} onUpdate={props.onUpdate} /><KusanmaKati c={c} onUpdate={props.onUpdate} /><YoldasKati c={c} onUpdate={props.onUpdate} savas={savas} /></> : null;
            return (
              <CharacterCard key={c.id} c={c} {...(olu ? {} : { onFix: (x: CharacterIssue) => props.onEdit(c, x) })} rest={oda ? <>{rest}{oda}</> : rest}>
                {!olu && <button onClick={() => props.onEdit(c)}>{L.common.edit}</button>}
                {props.onSheet && <button className="ghost" onClick={() => props.onSheet?.(c)}>{L.sheet.button}</button>}
                {kadroBtn(c, olu ? 'getir' : tab === 'yedek' ? 'al' : 'ver', tab !== 'aktif')}
                {/* ARAYUZ-SADE-4: seyrek eylemler (notlar, sil) "Diğer" katında; silme onayı aynen. */}
                <details className="card-more" open={confirm === c.id}>
                  <summary>{L.player.cardMore}</summary>
                  <span className="card-actions">
                    {props.onNotes && !olu && <button className="ghost" onClick={() => props.onNotes?.(c)}>{L.story.notes}</button>}
                    {sil}
                  </span>
                </details>
              </CharacterCard>
            );
          })}
        </section>
      </main>
    </div>
  );
}
