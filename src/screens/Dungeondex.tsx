/**
 * Dungeondex ekranı (tembel parça; harita/belgeler/DUNGEONDEX-TASARIM.md). Kategori → liste (arama, süzgeç, sayfa) →
 * kayıt kartı; "Lisanslar ve atıf" sayfası. Yalnız okur: savaşa, karakter kâğıdına ya da kayda dokunmaz. Mobilde tek
 * sütun (liste ya da kart), geniş ekranda iki sütun (liste + kart).
 */
import { Fragment, Suspense, useEffect, useMemo, useState } from 'react';
import { useGeri } from '../app/geriTusu';
import { katalogMonsters, loadMonsters, monsters } from '../data';
import { t, useLang, type Lang } from '../i18n';
import { APP_NAME } from '../app/appName';
import notice from '../../NOTICE?raw';
import {
  buildDex, dexFilters, dexSearch, DEX_FUSION, DEX_TAB_KEY, loadDexExtras, loadDexBosses, loadDexBossStubs, shownText, dexVisibleCount, DEX_CATS, DEX_PAGE, DEX_SUBCLASS_EXPECTED, DEX_VISIBLE_FILTERS,
  type DexCat, type DexEntry, type DexExtras, type DexLink, type DexText,
} from '../dungeondex/catalog';
import { BookFrame, DexCover, PlateText, useCover } from '../dungeondex/book/Book';
import { bookData } from '../dungeondex/book/kitapData';
import { storedDexCover } from '../ui/dexCoverSetting';
import { glyphPath, hasGlyph } from '../ui/glyph/glyphs';
import { reducedMotion, useSpriteAnimSetting } from '../ui/effectsSetting';
import { GlyphBadges, GlyphText } from '../ui/glyph/Glyph';
import { altSinifProspektus, buyuProspektus, esyaProspektus, featProspektus, type ProSection } from '../dungeondex/prospektus';
import { subclassesOf } from '../rules/classFeatures';
import { ProspektusSections } from '../dungeondex/prospektus/ProspektusSections';
import { currentVariant, defeatedBosses, itemVariants } from '../app/itemVariant';
import { LazySigilIcon, SIGIL_HOST } from '../ui/sigilLazy';
import { GovdeIkonlari } from '../ui/GovdeIkonlari';
import { YadigarKarti } from '../ui/YadigarKarti';
import { KaradulBicimleri } from '../ui/KaradulBicimleri';
import { softStyle } from '../ui/yumusakJeton';
import './dungeondex.css';

const BASE = import.meta.env.BASE_URL;

const MAP_FILES = import.meta.glob<{ id: string; name: string; gizli?: boolean }>(['../../harita/*/*.json', '!../../harita/_ortak/*.json', '!../../harita/belgeler/*.json'], { import: 'default' });

export type DexView = { cat: DexCat | 'lisans' | null; id: string | null };
type View = DexView;
type Crumb = { v: View; query: string; sel: Record<string, string>; shown: number };

export function Dungeondex(props: { onBack: () => void; /** Testler: hazır ek veri (yükleme atlanır). */ extras?: Omit<DexExtras, 'mapNames'>; /** Testler: başlangıç görünümü. */ initial?: DexView;
  /** Kapak (Görev DD-Kitap): verilmezse Ayarlar "Kapak animasyonu"; başlangıç görünümü verilince (testler) kapak yok. */ cover?: boolean }) {
  const lang = useLang();
  const [phase, openCover] = useCover(props.cover ?? (props.initial ? false : storedDexCover()));
  // Kitap görselleri kapak kapalıyken önyüklenir (açılınca boş çerçeve görünmesin).
  useEffect(() => {
    const d = bookData();
    for (const f of [d.genis?.file, d.mobil?.file]) if (f) { const img = new Image(); img.src = `${BASE}${f}`; }
  }, []);
  const L = t().dex;
  const [extras, setExtras] = useState<Omit<DexExtras, 'mapNames'> | null>(props.extras ?? null);
  const [mapNames, setMapNames] = useState<Record<string, string>>({});
  const [error, setError] = useState(false);
  const [view, setView] = useState<View>(props.initial ?? { cat: null, id: null });
  // DUNGEONDEX-CILA K6: iz, görünümle birlikte liste durumunu (arama, süzgeç, sayfa) da saklar; Geri bağlantıyla açılan listeye ve oradan kaynağa döner.
  const [trail, setTrail] = useState<Crumb[]>([]);
  const [query, setQuery] = useState('');
  const [sel, setSel] = useState<Record<string, string>>({});
  const [shown, setShown] = useState(DEX_PAGE);

  useEffect(() => {
    if (extras) return;
    let live = true;
    // DEX-DUZELT: kâğıt bosslar (Hex, Tarvok, Mora) önce taslak (yalnız veri: ad, CR, portre, özet; motor yok), liste beklemez.
    Promise.all([loadMonsters(), loadDexExtras(), loadDexBossStubs()]).then(([, x, bosslar]) => { if (live) setExtras({ ...x, bosslar }); }, () => { if (live) setError(true); });
    return () => { live = false; };
  }, [extras]);
  // DEX-DUZELT: boss değerleri savaş motoruyla (`loadDexBosses`), liste hazır olduktan sonra arka planda; gelince taslakların yerine.
  const listReady = extras !== null;
  const bossPending = !!extras?.bosslar?.some((b) => 'pending' in b);
  useEffect(() => {
    if (!listReady || !bossPending) return;
    let live = true;
    void loadDexBosses().then((bosslar) => { if (live) setExtras((p) => (p ? { ...p, bosslar } : p)); }, () => {});
    return () => { live = false; };
  }, [listReady, bossPending]);
  // Canavar ortamları için harita adları (yalnız canavar kategorisi açılınca; gizli haritalar yok).
  const wantMaps = view.cat === 'canavar' && Object.keys(mapNames).length === 0 && !props.extras;
  useEffect(() => {
    if (!wantMaps) return;
    let live = true;
    void Promise.all(Object.values(MAP_FILES).map((l) => l().catch(() => null))).then((list) => {
      if (live) setMapNames(Object.fromEntries(list.flatMap((m) => (m && !m.gizli ? [[m.id, m.name]] : []))));
    });
    return () => { live = false; };
  }, [wantMaps]);

  // Harita adları dile göre (Game Master harita seçicisiyle aynı tablo `gm.mapInfo`; yoksa haritanın kendi adı).
  const dex = useMemo(() => {
    if (!extras) return null;
    const info = t().gm.mapInfo;
    return buildDex({ ...extras, mapNames: Object.fromEntries(Object.entries(mapNames).map(([id, n]) => [id, info[id]?.name ?? n])) });
  }, [extras, mapNames, lang]);
  const list = view.cat && view.cat !== 'lisans' && dex ? dex[view.cat] : [];
  const filters = useMemo(() => (view.cat && view.cat !== 'lisans' ? dexFilters(view.cat, list) : []), [view.cat, list]);
  const found = useMemo(() => dexSearch(list, query, sel), [list, query, sel]);
  const entry = view.id ? list.find((e) => e.id === view.id) ?? null : null;

  const openCat = (cat: View['cat'], filter?: [string, string]) => {
    setTrail([]); setQuery(''); setSel(filter ? { [filter[0]]: filter[1] } : {}); setShown(DEX_PAGE); setView({ cat, id: null });
  };
  const crumb = (): Crumb => ({ v: view, query, sel, shown });
  const follow = (l: DexLink) => {
    setTrail((tr) => [...tr, crumb()]);
    if (l.filter) { setQuery(''); setSel({ [l.filter[0]]: l.filter[1] }); setShown(DEX_PAGE); setView({ cat: l.cat, id: null }); return; }
    if (l.cat !== view.cat) { setQuery(''); setSel({}); setShown(DEX_PAGE); }
    setView({ cat: l.cat, id: l.id ?? null });
  };
  // Listeden kayıt: bağlantıyla gelinmiş listede (iz boş değil) liste ize girer, Geri ona döner.
  const openEntry = (id: string) => { if (trail.length && !view.id) setTrail((tr) => [...tr, crumb()]); setView({ cat: view.cat, id }); };
  const back = () => {
    if (trail.length) {
      const prev = trail[trail.length - 1]!;
      setTrail(trail.slice(0, -1)); setQuery(prev.query); setSel(prev.sel); setShown(prev.shown); setView(prev.v); return;
    }
    if (view.id) { setView({ ...view, id: null }); return; }
    if (view.cat) { openCat(null); return; }
    props.onBack();
  };
  useGeri(true, back);

  // Kitapta kayıt ya da kategori değişince sayfa başa döner (sayfa kendi içinde kayar).
  useEffect(() => { document.querySelector('.ddk-page')?.scrollTo?.(0, 0); }, [view.cat, view.id]);
  const title = view.cat === 'lisans' ? L.license : view.cat ? L.cat[view.cat] : L.toc;
  const counts = dex ? L.cover.counts(dex.buyu.length, dex.esya.length, dex.canavar.length) : null;
  const visible = dexVisibleCount(found.length, shown);
  const idx = entry ? found.findIndex((e) => e.id === entry.id) : -1;
  const step = (d: number) => { const e = found[idx + d]; if (e) setView({ cat: view.cat, id: e.id }); };
  const page = (
    <main className={`app dex${view.cat && view.cat !== 'lisans' ? ' dex-split' : ''}${entry ? ' dex-has-card' : ''}`}>
      {error && <p className="error">{L.error}</p>}
      {!dex && !error && <p className="mute">{L.loading}</p>}
      {dex && view.cat === null && (
        <nav className="dex-cats" aria-label={L.categories}>
          {DEX_CATS.map((c) => (
            <button key={c} type="button" className="dex-cat" data-testid={`dex-cat-${c}`} onClick={() => openCat(c)}>
              <strong>{L.cat[c]}</strong><span>{L.count(dex[c].length)}</span>
            </button>
          ))}
          <button type="button" className="dex-cat dex-license-btn" data-testid="dex-cat-lisans" onClick={() => openCat('lisans')}><strong>{L.license}</strong><span>SRD 5.2.1 · CC-BY-4.0</span></button>
        </nav>
      )}
      {view.cat === 'lisans' && <License />}
      {dex && view.cat && view.cat !== 'lisans' && (
        <div className="dex-body">
          <section className="dex-list" aria-label={title}>
            <input className="dex-search" type="search" value={query} placeholder={L.search} aria-label={L.search}
              onChange={(e) => { setQuery(e.target.value); setShown(DEX_PAGE); }} />
            {view.cat === 'canavar' && (
              <div className="dex-tabs" role="tablist" aria-label={L.cat.canavar}>
                {(['', DEX_FUSION] as const).map((g) => (
                  <button key={g || 'all'} type="button" role="tab" aria-selected={(sel[DEX_TAB_KEY] ?? '') === g} data-testid={`dex-tab-${g || 'all'}`}
                    className={`dex-tab${(sel[DEX_TAB_KEY] ?? '') === g ? ' on' : ''}`}
                    onClick={() => { setSel({ ...sel, [DEX_TAB_KEY]: g }); setShown(DEX_PAGE); }}>
                    {g ? L.monsterTabs.fusion : L.monsterTabs.all} <small>({g ? list.filter((e) => e.f[DEX_TAB_KEY] === g).length : list.length})</small>
                  </button>
                ))}
              </div>
            )}
            {filters.length > 0 && <Filters filters={filters} sel={sel} onChange={(s) => { setSel(s); setShown(DEX_PAGE); }} />}
            {view.cat === 'altsinif' && list.length < DEX_SUBCLASS_EXPECTED && <p className="dex-note" role="status">{L.contentMissing(list.length, DEX_SUBCLASS_EXPECTED)}</p>}
            <p className="mute dex-count">{L.count(found.length)}</p>
            {found.length === 0 && <p className="mute">{L.empty}</p>}
            <ul className="dex-rows">
              {found.slice(0, visible).map((e) => (
                <li key={e.id}>
                  <button type="button" className={`dex-row${e.id === view.id ? ' on' : ''}`} onClick={() => openEntry(e.id)}>
                    <strong>{e.name}</strong>{e.alt && <em>{e.alt}</em>}<span><HeaderParts text={e.header} /></span>
                  </button>
                </li>
              ))}
            </ul>
            {found.length > visible && <button type="button" className="dex-more" onClick={() => setShown(shown + DEX_PAGE)}>{L.more(found.length - visible)}</button>}
          </section>
          <section className="dex-card-pane">
            {entry ? <Card entry={entry} onLink={follow} /> : <p className="mute dex-pick">{L.pick}</p>}
          </section>
        </div>
      )}
    </main>
  );
  return (
    <div className="menu-screen dex-screen ddk-screen" data-bosslar={extras ? (bossPending ? 'bekliyor' : 'hazir') : undefined}>
      {phase !== 'closed' && (
        <>
          <div className={`ddk-book${phase !== 'open' ? ' ddk-entering' : ''}`}>
            <BookFrame
              vitrine={<Vitrine entry={entry} />}
              strip={entry ? <PlateText key={entry.id} name={entry.name} tag={L.cat[entry.cat]} /> : <PlateText key={title} name={title ?? L.title} />}
              nav={
                <nav className="ddk-pagenav" aria-label={L.title}>
                  <button type="button" className="dex-back" onClick={back} aria-label={L.back}>← {view.cat && !view.id && !trail.length ? L.toc : L.back}</button>
                  {/* CC-BY-4.0 atfı her görünümden bir dokunuşla (parşömen gezinmesinde; Geri bulunduğun yere döner). */}
                  {view.cat !== 'lisans' && (
                    <button type="button" className="dex-nav-lisans" data-testid="dex-nav-lisans" title={L.license}
                      onClick={() => { setTrail((tr) => [...tr, crumb()]); setView({ cat: 'lisans', id: null }); }}>{L.licenseNav}</button>
                  )}
                  {entry && (
                    <span className="ddk-nav">
                      <button type="button" data-testid="dex-prev" onClick={() => step(-1)} disabled={idx <= 0} aria-label={L.prev} title={L.prev}>‹</button>
                      <button type="button" data-testid="dex-next" onClick={() => step(1)} disabled={idx >= found.length - 1} aria-label={L.next} title={L.next}>›</button>
                    </span>
                  )}
                </nav>
              }
              page={page} />
          </div>
        </>
      )}
      {phase !== 'open' && <DexCover phase={phase} onOpen={openCover} counts={counts} />}
    </div>
  );
}

/**
 * Vitrin penceresi: canavarda jeton; diğer kategorilerde görsel eşlemesi (`data/dungeondex-gorsel-esleme.json`, galeriyle
 * aynı çizim: büyüde efekt şeridi, eşya/durumda ikon, tür/sınıfta jeton). Eşleme galerinin tembel parçasıyla gelir.
 * DUNGEONDEX-DUZEN: kayıt seçili değilken (İçindekiler ve kategori listesi) oyunun geniş logosu; görseli olmayan kayıtta
 * (eşlemede `yedek`, eşleme yok ya da canavar jetonu açılmadı) her kategoride aynı yedek kart (`VitrineFallback`).
 */
function Vitrine(props: { entry: DexEntry | null }) {
  const e = props.entry;
  const [broken, setBroken] = useState<string | null>(null);
  const [gal, setGal] = useState<typeof import('../ui/galeri/Galeri') | null>(null);
  const [spriteAnim] = useSpriteAnimSetting();
  const want = !!e && e.cat !== 'canavar';
  useEffect(() => {
    if (!want || gal) return;
    let live = true;
    void import('../ui/galeri/Galeri').then((m) => { if (live) setGal(m); }).catch(() => {});
    return () => { live = false; };
  }, [want, gal]);
  if (!e) return <div className="ddk-vitrin-logo" data-testid="dex-vitrin-logo"><img src={`${BASE}logo/logo-masaustu.webp`} alt={APP_NAME} decoding="async" draggable={false} /></div>;
  if (e.cat === 'canavar') {
    // Katalog canavarları (kadim yaratıklar, mücevher ejderhaları) da: jetonları `avatar` (ör. boss/<kimlik>.webp).
    // Görev BOSS-ADLARI-DEX: kâğıt bossun portresi kayıtta (`img`).
    // Görev KESIM-VE-EKLEME: iki görünümlü yeni yaratıkta görünüm seçici (varsayılan savaştaki görünüm).
    if ((e.views?.length ?? 0) > 1) return <MonsterViews key={e.id} entry={e} />;
    const src = e.img ?? (monsters.find((m) => m.id === e.id) ?? katalogMonsters.find((m) => m.id === e.id))?.avatar ?? `monsters/${e.id}.webp`;
    return broken !== src ? <img src={`${BASE}${src}`} alt={e.name} style={softStyle(src)} onError={() => setBroken(src)} /> : <VitrineFallback entry={e} />;
  }
  // MUHUR-YUVA-DOLU: Koruyucu Ejderha Mührü boş ve dolu yan yana (Dungeondex'te karakter yok; karakterdeki taşlarla çizim yuva panelinde).
  if (e.cat === 'esya' && e.id === SIGIL_HOST) return (
    <div className="ddk-vitrin-vis dex-sigil" data-testid="dex-sigil" role="img" aria-label={e.name}>
      <Suspense fallback={null}><LazySigilIcon size={256} alt={t().dex.sigilEmpty} /><LazySigilIcon dolu size={256} alt={t().dex.sigilFull} /></Suspense>
    </div>
  );
  // GECE-KATALOG-KALAN (yalnız görünüm): görsel varyantı olan eşyada seçici (varsayılan: boss yenildiyse kuraldaki varyant).
  const vars = e.cat === 'esya' ? itemVariants(e.id) : null;
  if (vars && Object.keys(vars.varyantlar).length > 1) return <VariantVitrine key={e.id} id={e.id} name={e.name} />;
  if (!gal) return <div className="ddk-vitrin-vis" aria-hidden="true" />;
  const rec = gal.dexRecord(e.cat, e.id);
  if (!rec || rec.kaynak === 'yedek') return <VitrineFallback entry={e} fb={rec ? gal.fallbackOf(rec) : undefined} />;
  const animated = spriteAnim && !reducedMotion();
  return <div className="ddk-vitrin-vis" role="img" aria-label={e.name}><gal.Visual r={rec} animated={animated} fit /></div>;
}

/**
 * Görseli olmayan kaydın tek yedeği (her kategoride aynı): ortak simge (glif) görseli varsa o (büyüde okul), yoksa
 * eşlemenin yedek glifi (feat kategorisi, geçmiş, Invocation, Metamagic) çerçevede; altında tür etiketi ve "Önizleme yok".
 */
function VitrineFallback(props: { entry: DexEntry; fb?: { glyph: string; label: { tr: string; en: string } | null; glifAd: string | null } }) {
  const L = t().dex;
  const lang = useLang();
  const fb = props.fb;
  // DUNGEONDEX-CILA K2: feat kategorisi kartın başlığıyla aynı etiket (arayüz dilinde: "Dövüş tarzı" / "Fighting Style").
  const featLabel = props.entry.cat === 'feat' ? L.featCat[props.entry.f.category ?? ''] : undefined;
  const label = featLabel ?? (fb?.label ? (lang === 'en' ? fb.label.en : fb.label.tr) : L.cat[props.entry.cat]);
  return (
    <div className="ddk-vitrin-yedek" data-testid="dex-vitrin-yedek" role="img" aria-label={`${props.entry.name}: ${L.noPreview}`}>
      <span className="ddk-yedek-ikon" aria-hidden="true">
        {fb?.glifAd && hasGlyph(fb.glifAd) ? <img src={`${BASE}${glyphPath(fb.glifAd, true)}`} alt="" draggable={false} /> : <span>{fb?.glyph ?? '?'}</span>}
      </span>
      <strong>{label}</strong>
      <small>{L.noPreview}</small>
    </div>
  );
}

/** Görev KESIM-VE-EKLEME: iki görünümlü canavarın vitrini (seçili görünüm ve altında görünüm düğmeleri; eşya varyant seçicisiyle aynı çizim). */
function MonsterViews(props: { entry: DexEntry }) {
  const L = t().dex;
  const views = props.entry.views ?? [];
  const [pick, setPick] = useState<string>(() => (views.find((v) => v.battle) ?? views[0])?.id ?? '');
  const cur = views.find((v) => v.id === pick) ?? views[0];
  if (!cur) return null;
  return (
    <div className="ddk-vitrin-vis dex-variant" data-testid="dex-monster-views">
      <img src={`${BASE}${cur.img}`} alt={`${props.entry.name}: ${cur.label}`} style={softStyle(cur.img)} />
      <div className="dex-variant-pick" role="radiogroup" aria-label={L.yeni.gorunum}>
        {views.map((v) => (
          <button key={v.id} type="button" role="radio" aria-checked={v.id === cur.id} className={v.id === cur.id ? 'on' : ''} onClick={() => setPick(v.id)}>{v.label}</button>
        ))}
      </div>
    </div>
  );
}

/** Görsel varyantlı eşyanın vitrini: seçili varyantın görseli ve altında varyant düğmeleri (TR/EN adlar `dex.pro.gorselVaryant`). */
function VariantVitrine(props: { id: string; name: string }) {
  const L = t().dex;
  const defs = itemVariants(props.id) as NonNullable<ReturnType<typeof itemVariants>>;
  const [pick, setPick] = useState<string>(() => currentVariant(props.id, defeatedBosses()) ?? defs.varsayilan);
  const file = defs.varyantlar[pick] ?? defs.varyantlar[defs.varsayilan];
  return (
    <div className="ddk-vitrin-vis dex-variant" data-testid="dex-variant">
      <img src={`${BASE}${file}`} alt={`${props.name}: ${L.pro.gorselVaryant[pick] ?? pick}`} />
      <div className="dex-variant-pick" role="radiogroup" aria-label={L.variantPick}>
        {Object.keys(defs.varyantlar).map((k) => (
          <button key={k} type="button" role="radio" aria-checked={k === pick} className={k === pick ? 'on' : ''} onClick={() => setPick(k)}>{L.pro.gorselVaryant[k] ?? k}</button>
        ))}
      </div>
    </div>
  );
}

function Filters(props: { filters: ReturnType<typeof dexFilters>; sel: Record<string, string>; onChange: (s: Record<string, string>) => void }) {
  const L = t().dex;
  const one = (f: ReturnType<typeof dexFilters>[number]) => (
    <label key={f.key} className="dex-filter">
      <span>{f.label}</span>
      <select value={props.sel[f.key] ?? ''} onChange={(e) => props.onChange({ ...props.sel, [f.key]: e.target.value })}>
        <option value="">{L.all}</option>
        {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
  const vis = props.filters.slice(0, DEX_VISIBLE_FILTERS);
  const rest = props.filters.slice(DEX_VISIBLE_FILTERS);
  const any = Object.values(props.sel).some(Boolean);
  return (
    <div className="dex-filters">
      {vis.map(one)}
      {rest.length > 0 && <details className="dex-fold"><summary>{L.moreFilters(rest.length)}</summary>{rest.map(one)}</details>}
      {any && <button type="button" className="ghost dex-clear" onClick={() => props.onChange({})}>{L.clear}</button>}
    </div>
  );
}

/**
 * DEX-TUR-AD: dar ekranda uzun tür adıyla ("Dev Kozmoz Garibesi · CR 35") satır "CR" ile değeri arasından kırılmasın; CR/AC ile
 * değeri ve sayı ile "HP" bölünmez boşlukla bağlanır (yalnız çizim; katalog metni ve kimlik aynı).
 */
const keepStats = (s: string): string => s.replace(/\b(CR|AC) (?=\S)/g, '$1\u00a0').replace(/(\d) HP\b/g, '$1\u00a0HP');
const keepStatsText = (d: DexText | undefined): DexText | undefined =>
  d && { ...(d.tr ? { tr: keepStats(d.tr) } : {}), ...(d.en ? { en: keepStats(d.en) } : {}), ...(d.ui ? { ui: keepStats(d.ui) } : {}) };

/**
 * DEX-TUR-AD-SON: liste satırı başlığı yalnız " · " ayracında kırılır; her parça ("Küçük Kozmoz Garibesi", "CR 1/2") kendi içinde
 * kırılmaz. Çok uzun parça (> 28 harf) taşmasın diye normal kırılır. Metin aynı (katalogdan; koda metin yazılmaz).
 */
function HeaderParts(props: { text: string }) {
  const parts = props.text.split(' · ');
  if (parts.length < 2) return <>{keepStats(props.text)}</>;
  return <>{parts.map((x, i) => <Fragment key={i}>{i > 0 && ' · '}{x.length <= 28 ? <span className="dex-hp">{x}</span> : keepStats(x)}</Fragment>)}</>;
}

function Text(props: { d: DexText | undefined; className?: string }) {
  const lang = useLang();
  const s = shownText(props.d, lang);
  if (!s) return null;
  // Ortak simgeler (glif) yalnız açıklama metninde (tr/en); arayüz özeti (`ui`) ham SRD metnine düşebilir, dokunulmaz.
  const desc = s.text === props.d?.tr || s.text === props.d?.en;
  return <p className={props.className}>{desc ? <GlyphText text={s.text} /> : s.text}{s.trOnly && <span className="dex-tronly"> ({t().common.descTrOnly})</span>}</p>;
}

/**
 * Prospektüs bölümleri (kabuğun sağ sayfası): kimliği prospektüs verisiyle aynı olan eşya, büyü ve feat; alt sınıfta yüklü
 * alt sınıf verisinden yalnız kartta olmayan bölümler (durum sayımı, yerine geçtiği; rol ve özellik satırları kartta); diğerlerinde yok.
 * EN arayüzde yalnız Türkçe yazılmış satırlar gösterilmez (`spellDescriptionShown` ile aynı kural: EN karşılığı yoksa gizli);
 * veri satırları ve durum rozeti kalır.
 */
function proSections(e: DexEntry, lang: Lang): ProSection[] | null {
  const P = t().dex.pro;
  const sub = e.cat === 'altsinif' ? subclassesOf(e.f.cls ?? '').find((x) => x.id === e.id) : undefined;
  const s = e.cat === 'esya' ? esyaProspektus(e.id, P, lang) : e.cat === 'buyu' ? buyuProspektus(e.id, P, lang) : e.cat === 'feat' ? featProspektus(e.id, P, lang)
    : sub ? altSinifProspektus(sub, P, lang) : null;
  return s && lang === 'en' ? s.map((x) => ({ ...x, rows: x.rows.filter((r) => !r.trOnly) })) : s;
}

function Card(props: { entry: DexEntry; onLink: (l: DexLink) => void }) {
  const L = t().dex;
  const lang = useLang();
  const e = props.entry;
  const pro = proSections(e, lang);
  return (
    <article className="dex-card" data-testid="dex-card" aria-label={e.name}>
      {/* Görev KESIM-VE-EKLEME D: boss giriş kartının görseli sayfanın üst bandı (yalnız görünüm). */}
      {e.banner && <img className="dex-banner" data-testid="dex-banner" src={`${BASE}${e.banner}`} alt="" decoding="async" draggable={false} />}
      <h2>{e.name}<GlyphBadges list={e.glif} /></h2>
      {e.alt && <p className="dex-alt">{e.alt}</p>}
      <p className="dex-header">{keepStats(e.header)}</p>
      {e.tags.length > 0 && <p className="dex-tags">{e.tags.map((x) => <span key={x} className="dex-tag">{x}</span>)}</p>}
      <Text d={keepStatsText(e.summary)} className="dex-summary" />
      {e.desc ? <Text d={e.desc} className="dex-desc" /> : e.sections.length === 0 && <p className="mute dex-desc">{L.noDesc}</p>}
      <Text d={e.extra} className="dex-extra" />
      {e.facts.length > 0 && (
        <dl className="dex-facts">{e.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      )}
      {/* Görev YADIGAR-IKON: alt sınıfın yadigârı (yalnız görünüm ve bilgi). */}
      {e.cat === 'altsinif' && e.f.cls && <YadigarKarti classId={e.f.cls} subclassId={e.id} />}
      {/* Görev ALTSINIF-GOVDE-IKON: alt sınıfın L6/L7 gövde ikonları (kaydı yoksa çizilmez). */}
      {e.cat === 'altsinif' && e.f.cls && <GovdeIkonlari classId={e.f.cls} subclassId={e.id} />}
      {/* Görev KARADUL-BICIM: Karadul Çemberi'nin dört biçimi (resim, seviye, değerler). */}
      {e.cat === 'altsinif' && <KaradulBicimleri subclassId={e.id} />}
      {pro && <ProspektusSections sections={pro} />}
      {e.sections.map((s) => (
        <section key={s.title} className="dex-sec">
          <h3>{s.title}</h3>
          <ul>
            {s.rows.map((r, i) => (
              <li key={`${r.name}-${i}`}>
                <strong>{r.img && <img className="dex-burc" src={`${BASE}${r.img}`} alt="" loading="lazy" decoding="async" />}{r.level !== undefined && <span className="dex-lvl">{L.levelShort(r.level)} </span>}{r.name}<GlyphBadges list={[r.glif]} /></strong>
                {r.tag && <span className="dex-tag">{r.tag}</span>}
                <Text d={r.text} />
              </li>
            ))}
          </ul>
        </section>
      ))}
      {/* Görev CANAVAR-ESYA: üstünde taşıdığı eşyalar (ikon + ad, eşya sayfasına bağlantı). */}
      {e.tasinan && (
        <section className="dex-sec">
          <h3>{L.tasinan}</h3>
          <ol className="dex-evrim" data-testid="dex-tasinan">
            {e.tasinan.map((v) => (
              <li key={v.id}>
                <button type="button" onClick={() => props.onLink({ cat: 'esya', id: v.id, label: v.name })}>
                  <img src={`${BASE}${v.img}`} alt="" loading="lazy" decoding="async" draggable={false} />
                  <strong>{v.name}</strong><small>{v.nadirlik}</small>
                </button>
              </li>
            ))}
          </ol>
        </section>
      )}
      {e.evrim && (
        <section className="dex-sec">
          <h3>{L.evrim}</h3>
          <ol className="dex-evrim" data-testid="dex-evrim">
            {e.evrim.map((v) => (
              <li key={v.id}>
                <button type="button" className={v.id === e.id ? 'on' : ''} aria-current={v.id === e.id ? 'true' : undefined} onClick={() => { if (v.id !== e.id) props.onLink({ cat: 'canavar', id: v.id, label: v.name }); }}>
                  <img src={`${BASE}${v.img}`} alt="" loading="lazy" decoding="async" draggable={false} style={softStyle(v.img)} />
                  <strong>{v.name}</strong><small>CR {v.cr}</small>
                </button>
              </li>
            ))}
          </ol>
        </section>
      )}
      {e.links.length > 0 && (
        <section className="dex-sec">
          <h3>{L.sec.links}</h3>
          <p className="dex-links">{e.links.map((l, i) => <button key={`${l.cat}-${l.id ?? l.filter?.join('=')}-${i}`} type="button" className="ghost dex-link" onClick={() => props.onLink(l)}>{l.label}</button>)}</p>
        </section>
      )}
    </article>
  );
}

/** "Lisanslar ve atıf": NOTICE metni olduğu gibi (ilk satır depo adı, gösterilmez) + kısa açıklama. */
function License() {
  const L = t().dex;
  const body = notice.split(/\r?\n/).slice(1).join('\n').trim();
  return (
    <article className="dex-card dex-license" data-testid="dex-license">
      <p>{L.licenseIntro(APP_NAME)}</p>
      <blockquote lang="en">{body}</blockquote>
      <p>{L.licenseNote}</p>
      <p className="mute">{L.licenseLink}</p>
    </article>
  );
}
