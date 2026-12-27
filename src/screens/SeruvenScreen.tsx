/**
 * Kuyruk 31: Serüven ekranı (tembel parça). Kıta sayfası (resim `public/kita/`, yoksa bölge renginde yedek), düğümler
 * (kilitli/açık/tamamlandı), yollar, giriş/çıkış okları, parti işareti (yürüme animasyonu), bilgi kartı (Gir/Al/İncele,
 * gündüz/gece), alt çubukta parti; Serüven kuralları paneli; geliştirici düğüm aracı (#dugum). Komutlar
 * `executeSeruven`'e gider; olay günlüğü yolculuk kaydında isteğe bağlı `seruven` alanında (`seruvenSave.ts`).
 */
import { getClass } from '../data';
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useGeri } from '../app/geriTusu';
import {
  SERUVEN, TOGGLE_KEYS, bestSkill, choiceWindows, executeSeruven, formSwapReady, memberForms, gateOpen, prevPage, levelXp, linkCrossable, linkFound, linkOpen, linksHere, nodeKey, nodeOpen, nodeStop, nodeVisible, pageById, pageOrder, toggleOn,
  sakatlikSifaSecenekleri, type SeruvenCommand, type SeruvenEvent, type SeruvenNode, type SeruvenPage, type SeruvenState,
} from '../journey/seruven';
import SakatlikList from '../ui/SakatlikList';
import { seferById } from '../journey/sefer';
import { getMonster } from '../data';
import type { JourneyMember } from '../journey/types';
import { clearSeruven, loadSeruven, saveSeruven } from '../app/seruvenSave';
import { isNight, prisonerLook, linkCrossCommand, linkSession, nightVariant, nodeJourney, hapisResultCommands, hapisSession, seruvenBattleSession, seruvenResultCommand, seruvenSkipCommand, sucResultCommand, sucSession, yerlesimCrossCommand, yerlesimSession } from '../app/seruvenBattle';
import { YerlesimHub } from './YerlesimHub';
import { SubclassGate } from './SubclassGate';
import { SubclassSlots } from './SubclassSlots';
import { SehirGorunumEkrani } from './SehirGorunum';
import { sehirHazir } from '../yerlesim/sehirGorunum';
import { yerlesimIkonu } from '../journey/kitaIzgara';
import { storedCityView } from '../ui/cityViewSetting';
import { gorunumFiltre, yerlesimById } from '../yerlesim/yerlesim';

/** Kuyruk 35: yerleşim haritası savaşında görselin renk filtresi (yerleşimin görünümü; ayar savaş ekranında). */
const yerFilter = (s: SeruvenState): string | undefined => {
  const y = s.yerlesim ? yerlesimById(s.yerlesim.id) : undefined;
  return (y && gorunumFiltre(y)) || undefined;
};
import { stopParticipants } from '../app/journeyBattle';
import { statusBlock } from '../app/partyStatus';
import { fullStatus } from '../rules/characterRest';
import { MORAL, moralDeathText } from '../rules/moral';
import { memberMoral, memberMoralMax, reviveCaster } from '../journey/moral';
import { MoralBar } from '../ui/MoralBar';
import { MAX_PARTY } from '../app/limits';
import type { SavedCharacter } from '../rules/builder';
import { aktifMi } from '../rules/kadro';
import type { BattleState } from '../battle';
import type { Session } from '../ui/session';
import { getLang, t } from '../i18n';
import { isFusionForm } from '../battle/fuzyonBicim';
import { BicimSuzgeci, bicimUyar, BOS_SUZGEC } from '../ui/BicimSuzgeci';
import { STRINGS_TR } from '../i18n/strings';

const BASE = import.meta.env.BASE_URL;
// K46: dünya haritası görüntüleyici (ayrı tembel parça).
const WorldMapViewer = lazy(() => import('../ui/world/WorldMapViewer'));
// Görev B93 (A2): seçim kipindeki oluşturucu (tembel; ana parçaya girmez).
const Builder = lazy(() => import('./Builder').then((m) => ({ default: m.Builder })));
import { choicesBound, pendingChoices, pickChoiceFields } from '../rules/levelChoices';
import { characterFromSheet } from '../rules/builder';
import { partyWorld, seruvenFog } from '../world/seruvenFog';
import { daysToSurface, prisonSurfaced } from '../world/prison';
import { nodeWorld, pageRegion, raceRegion, type Pt } from '../world/worldData';
import { dayOf, hourOfDay, nodeTapAction, openHubs, partyPos, passiveHints } from '../world/roam';
import { WALK_RULES, findPath, hubsNearSea } from '../world/walk';
import { REGION_TOGGLE, SWIM, arrivalRegion, type WorldRegion } from '../world/regions';
import { RegionLoading } from '../ui/world/RegionLoading';
import { NewDiceNotice } from '../ui/DiceThemePicker';
import { HeroicBadge, HeroicGrant } from '../ui/HeroicGrant';
import { isUnlocked, loadDiceStore, recordUnlocks, unlocksFromSeruven } from '../app/diceUnlock';
const toolOn = () => { try { return location.hash.includes('dugum') || localStorage.getItem('rpg-battle-dugum') === '1'; } catch { return false; } };

/** Düğümün görünen adı: sefer düğümünün adı ya da haritanın görünen adı. */
export function nodeName(s: SeruvenState, node: SeruvenNode, en: boolean): string {
  if (node.ad) return en ? node.ad.en : node.ad.tr;
  if (node.sefer) {
    const [sid, nid] = node.sefer.split(':');
    const n = sid ? seferById(sid)?.nodes.find((x) => x.id === nid) : undefined;
    if (n) return en ? n.name.en : n.name.tr;
  }
  const j = nodeJourney({ ...s, night: [] }, node.id);
  const mapId = j ? stopParticipants(j)?.scenario.map?.mapId : undefined;
  const info = mapId ? (en ? t().gm.mapInfo[mapId] : STRINGS_TR.gm.mapInfo[mapId]) : undefined;
  return info?.name ?? node.id;
}

export function SeruvenScreen(props: {
  characters: SavedCharacter[]; onBack: () => void; onBattle: (s: Session, node: string, mapFilter?: string) => void;
  result?: { final: BattleState; node: string } | null; onResultUsed?: () => void;
  /** Görev KADRO-YEDEK: her komuttan sonra parti (önce, sonra): ölen ve dirilen üye kadroya. */
  onParti?: (once: SeruvenState['party'], sonra: SeruvenState['party']) => void;
}) {
  const S = t().seruven;
  const [loaded] = useState(() => loadSeruven());
  const [events, setEvents] = useState<SeruvenEvent[]>(loaded.events);
  const [state, setState] = useState<SeruvenState | null>(loaded.state);
  const [error, setError] = useState<string | null>(null);
  const run = (cmd: SeruvenCommand): boolean => {
    const r = executeSeruven(state, cmd);
    if (!r.ok) { setError(r.error); return false; }
    const next = cmd.type === 'start' ? r.events : [...events, ...r.events];
    setEvents(next); setState(r.state); setError(null); saveSeruven(next);
    if (state && cmd.type !== 'start') props.onParti?.(state.party, r.state.party);
    // SD9: açılma kancası: Serüven olaylarını DİNLER (düğüm tamamlama, yerleşim, ödül/hazine) → oyuncu profili (idempotent).
    recordUnlocks(unlocksFromSeruven(r.events, (id) => isUnlocked(loadDiceStore(), id)));
    return true;
  };
  // Biten savaştan dönüş: sonuç bir kez yazılır.
  useEffect(() => {
    if (!props.result || !state) return;
    // Kuyruk 32: bağlantı koridoru (`link:<kimlik>`): çıkışa varıldıysa karşı uca geçiş.
    const node = props.result.node;
    // Kuyruk 34b: yerleşim haritası: kapıya varıldıysa sonraki harita hemen açılır, yoksa hub'a dönülür.
    if (node.startsWith('yer:')) {
      const yc = yerlesimCrossCommand(state, props.result.final);
      const next = yc ? executeSeruven(state, yc) : null;
      props.onResultUsed?.();
      if (yc && run(yc) && next?.ok && yc.map) {
        const ss = yerlesimSession(next.state, Math.random);
        if (ss) props.onBattle(ss, `yer:${yc.map}`, yerFilter(next.state));
      }
      return;
    }
    // Kuyruk 36: Büyük suç savaşı (`suc:`) ve adadaki düğüm (`hapis:<düğüm>`): sonuç komutları sırayla; kapıdan
    // komşu düğüme geçildiyse onun savaşı hemen açılır.
    if (node.startsWith('suc:')) {
      const c = sucResultCommand(state, props.result.final);
      if (c) run(c);
      props.onResultUsed?.();
      return;
    }
    if (node.startsWith('hapis:')) {
      let cur: SeruvenState = state;
      let opened: string | null = null;
      for (const c of hapisResultCommands(state, node.slice(6), props.result.final)) {
        const r = executeSeruven(cur, c);
        if (!run(c) || !r.ok) break;
        cur = r.state;
        if (c.type === 'hapis_kapi' && c.to && c.to !== node.slice(6) && cur.hapis) opened = c.to;
      }
      props.onResultUsed?.();
      if (opened) { const ss = hapisSession(cur, opened, Math.random); if (ss) props.onBattle(ss, `hapis:${opened}`); }
      return;
    }
    const cmd = node.startsWith('link:') ? linkCrossCommand(state, node.slice(5), props.result.final) : seruvenResultCommand(state, node, props.result.final);
    if (cmd) run(cmd);
    props.onResultUsed?.();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.result]);

  if (!state) {
    return (
      <div className="menu-screen"><main className="app journey">
        <header><h1>{S.title}</h1><button className="ghost" onClick={props.onBack}>{S.back}</button></header>
        <StartForm characters={props.characters.filter(aktifMi)} onStart={run} error={error} />
      </main></div>
    );
  }
  const reset = () => { clearSeruven(); setEvents([]); setState(null); };
  const onMap = (map: string) => {
    const cmd: SeruvenCommand = { type: 'yerlesim_map', map, via: 'hub' };
    const next = executeSeruven(state, cmd);
    if (!run(cmd) || !next.ok) return;
    const ss = yerlesimSession(next.state, Math.random);
    if (ss) props.onBattle(ss, `yer:${map}`, yerFilter(next.state));
  };
  const onSuc = () => { const ss = sucSession(state, Math.random); if (ss) props.onBattle(ss, `suc:${state.suc?.asama ?? ''}`); };
  return <><NewDiceNotice /><PageView lastEvent={events[events.length - 1]} state={state} run={run} error={error} onBack={props.onBack} onReset={reset} onMap={onMap} onSuc={onSuc}
    onBattle={(node) => {
      const s = node.startsWith('link:') ? linkSession(state, node.slice(5), Math.random) : seruvenBattleSession(state, node, Math.random);
      if (s) props.onBattle(s, state.hapis && !node.startsWith('link:') ? `hapis:${node}` : node);
    }} /></>;
}

function StartForm(props: { characters: SavedCharacter[]; onStart: (c: SeruvenCommand) => void; error: string | null }) {
  const S = t().seruven;
  const [picked, setPicked] = useState<string[]>([]);
  const [race, setRace] = useState(SERUVEN.anahtarlar.irkBaslangic?.default ?? true);
  const able = props.characters.filter((c) => !statusBlock(c));
  if (!props.characters.length) return <p>{S.none}</p>;
  return (
    <section className="panel journey-start">
      <fieldset><legend>{S.party} ({picked.length}/{MAX_PARTY})</legend>
        {props.characters.map((c) => (
          <label key={c.id} className="journey-pick">
            <input type="checkbox" disabled={!able.includes(c) || (!picked.includes(c.id) && picked.length >= MAX_PARTY)} checked={picked.includes(c.id)}
              onChange={(e) => setPicked((p) => (e.target.checked ? [...p, c.id] : p.filter((x) => x !== c.id)))} />
            {' '}{c.sheet.name}{!able.includes(c) ? ` (${S.unavailable})` : ''}
          </label>
        ))}
      </fieldset>
      <label><input type="checkbox" checked={race} onChange={(e) => setRace(e.target.checked)} /> {S.raceStart}</label>
      <button type="button" className="cta" disabled={!picked.length} onClick={() => props.onStart({
        type: 'start', id: `s${Date.now()}`, seed: Math.floor(Math.random() * 1e9), toggles: { irkBaslangic: race },
        party: props.characters.filter((c) => picked.includes(c.id)).map((c) => ({ id: c.id, name: c.sheet.name, sheet: c.sheet, ...(c.status ? { status: c.status } : {}) })),
      })}>{S.start}</button>
      {props.error && <p className="error">{props.error}</p>}
    </section>
  );
}

type Point = { x: number; y: number };
const pct = (p: Point) => ({ left: `${p.x * 100}%`, top: `${p.y * 100}%` });
/** Sayfa kenarındaki giriş/çıkış okları içeride görünsün. */
const edge = (p: Point) => pct({ x: Math.min(0.97, Math.max(0.03, p.x)), y: Math.min(0.94, Math.max(0.06, p.y)) });

export function PageView(props: { state: SeruvenState; run: (c: SeruvenCommand) => boolean; error: string | null; /** K49 D: son olay (yürüyüş yolu, yüzme). */ lastEvent?: SeruvenEvent; onBack: () => void; onReset: () => void; onBattle: (node: string) => void; onMap?: (map: string) => void; onSuc?: () => void }) {
  // Görev MC5 (K12): seviye atlamada çoklu sınıflı üyelerin seçtiği sınıf.
  const [levelPick, setLevelPick] = useState<Record<string, string>>({});
  const { state, run } = props;
  const S = t().seruven;
  const en = getLang() === 'en';
  // Görev B93 (A2): seçimleri düzenlenen üye (Builder seçim kipi).
  const [edit, setEdit] = useState<string | null>(null);
  const page = pageById(state.page) as SeruvenPage;
  const order = pageOrder();
  const idx = order.findIndex((p) => p.id === page.id);
  const [card, setCard] = useState<string | null>(null);
  const [rules, setRules] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [imgOk, setImgOk] = useState(true);
  const [walking, setWalking] = useState(false);
  const [tool] = useState(toolOn);
  const [picks, setPicks] = useState<Point[]>([]);
  // Kuyruk 44: görseli yüklenemeyen yerleşim (bu ekranda eski hub).
  const [cityFail, setCityFail] = useState<string | null>(null);
  // K46: dünya haritası açık mı.
  const [world, setWorld] = useState(false);
  // K47: son yürüyüş/seyahat yolu (animasyon); konum değişince hesaplanır.
  const [walkAnim, setWalkAnim] = useState<{ path: Pt[]; mode: 'yurume' | 'gemi' | 'ucus' } | null>(null);
  const prevPos = useRef<Pt | null>(null);
  useEffect(() => {
    const now = partyPos(state);
    const before = prevPos.current;
    prevPos.current = now;
    if (!world || !before || !now || (before[0] === now[0] && before[1] === now[1])) return;
    // K49 D: yürüyüşün kendi yolu (olaydan; yüzme dahil), bölge geçişinde yükleme ekranı.
    const last = props.lastEvent;
    const walked = last?.type === 'seruven_walked' ? last : null;
    const plan = walked ? null : findPath(before, now, { swim: toggleOn(state, REGION_TOGGLE) });
    const path = walked ? walked.path : plan ? [before, ...plan.path] : [before, now];
    setWalkAnim((w) => (w && w.mode !== 'yurume' ? { ...w, path: [before, ...(w.path.slice(1))] } : { path, mode: 'yurume' }));
    if (toggleOn(state, REGION_TOGGLE)) { const r = arrivalRegion(path); if (r) setRegionLoad(r); }
    setSwimNote(walked?.swim ? S.world.swimLog(walked.swim.by, walked.swim.total, walked.swim.dc, walked.swim.success, SWIM.basarisizSaat) : null);
  }, [state.konum, state.page, state.at, world]); // eslint-disable-line react-hooks/exhaustive-deps
  const [regionLoad, setRegionLoad] = useState<WorldRegion | null>(null);
  const [swimNote, setSwimNote] = useState<string | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  useEffect(() => { setImgOk(true); setCard(null); }, [page.id]);
  const at: Point = state.at === 'giris' ? page.entry : state.at === 'cikis' && page.exit ? page.exit : state.at === 'portal' && page.portal ? page.portal
    : page.nodes.find((n) => n.id === state.at) ?? page.entry;
  const animMs = toggleOn(state, 'yurumeAnimasyonu') ? SERUVEN.yurumeMs : 0;
  const go = (to: string, then?: () => void) => {
    if (state.at === to) { then?.(); return; }
    if (!run({ type: 'move', to })) return;
    if (animMs > 0) { setWalking(true); window.setTimeout(() => { setWalking(false); then?.(); }, animMs); } else then?.();
  };
  const shown = page.nodes.filter((n) => nodeVisible(state, n));
  const lines = useMemo(() => page.nodes.filter((n) => nodeVisible(state, n)).flatMap((n) => {
    const from = n.requires.length ? n.requires.map((r) => page.nodes.find((x) => x.id === r)).filter((x): x is SeruvenNode => !!x) : [page.entry];
    return from.map((f) => ({ a: f as Point, b: n as Point, open: nodeOpen(state, page, n), key: `${'id' in f ? f.id : 'giris'}-${n.id}` }));
  }).concat(page.exit ? page.exit.requires.map((r) => {
    const a = page.nodes.find((x) => x.id === r) as Point;
    return { a, b: page.exit as Point, open: gateOpen(state, page, page.exit), key: `${r}-cikis` };
  }) : []), [page, state]);
  const onPageClick = (e: React.MouseEvent) => {
    if (!tool || !boxRef.current) return;
    const r = boxRef.current.getBoundingClientRect();
    const p = { x: Math.round(((e.clientX - r.left) / r.width) * 1000) / 1000, y: Math.round(((e.clientY - r.top) / r.height) * 1000) / 1000 };
    setPicks((l) => [...l, p]);
  };
  const cardNode = card ? page.nodes.find((n) => n.id === card) : undefined;
  useGeri(!!cardNode || rules || confirm, () => { if (confirm) setConfirm(false); else if (cardNode) setCard(null); else setRules(false); });
  const prev = prevPage(state, page);
  // Görev B93 (A2): seviye atlama / uzun dinlenme seçimleri (oluşturucunun seçim kipi; izin denetimi motorda).
  const editing = edit ? state.party.find((m) => m.id === edit) : undefined;
  if (editing) {
    return (
      <Suspense fallback={null}>
        {props.error && <p className="error seruven-choice-error" role="alert">{props.error}</p>}
        <Builder choices initial={characterFromSheet(editing.id, editing.sheet)} onCancel={() => setEdit(null)}
          onSave={(c) => { if (run({ type: 'set_choices', memberId: editing.id, sheet: pickChoiceFields(c.sheet) })) setEdit(null); }} />
      </Suspense>
    );
  }
  // Kuyruk 34b: yerleşimdeyken hub ekranı (sayfa yerine).
  if (state.yerlesim) {
    return (
      <div className="seruven-screen">
        <header className="seruven-head"><button className="ghost" onClick={props.onBack}>{S.back}</button><strong>{en ? page.name.en : page.name.tr}</strong></header>
        {/* Kuyruk 44: şehir görünümü (ayar açık ve görsel hazırsa); görsel yüklenemezse eski hub. */}
        {storedCityView() && sehirHazir(state.yerlesim.id) && cityFail !== state.yerlesim.id
          ? <SehirGorunumEkrani state={state} run={run} onMap={(m) => props.onMap?.(m)} onSuc={() => props.onSuc?.()} error={props.error}
            onFail={() => setCityFail(state.yerlesim?.id ?? null)} />
          : <YerlesimHub state={state} run={run} onMap={(m) => props.onMap?.(m)} onSuc={() => props.onSuc?.()} error={props.error} />}
      </div>
    );
  }
  return (
    <div className="seruven-screen">
      <header className="seruven-head">
        <button className="ghost" onClick={props.onBack}>{S.back}</button>
        <strong>{en ? page.name.en : page.name.tr}</strong>
        <span>{page.ada ? S.portal : S.page(Math.max(1, idx + 1), order.length)}</span>
        <span>{S.level(state.level)}</span><span>{S.gold(state.gold)}</span><span>{S.potions(state.potions)}</span>
        <button className="ghost" onClick={() => setWorld(true)}>{S.world.open}</button>
        <button className="ghost" onClick={() => setRules((v) => !v)}>{S.rules}</button>
      </header>
      {world && (
        <Suspense fallback={null}>
          {regionLoad && <RegionLoading region={regionLoad} onDone={() => setRegionLoad(null)} />}
          {swimNote && <p className="world-swim-note" role="status">{swimNote}</p>}
          <WorldMapViewer
            fog={toggleOn(state, 'haritaSisi') ? seruvenFog(state) : null}
            flags={state.flags} hiddenFlag={SERUVEN.baglantilar?.find((l) => l.bayrak)?.bayrak}
            party={partyWorld(state.page, state.at)}
            nodes={SERUVEN.pages.flatMap((pg) => pg.nodes.filter((n) => nodeVisible(state, n)).map((n) => {
              const pos = nodeWorld(pg.id, n.id, n.x, n.y);
              return pos ? [{ key: `${pg.id}/${n.id}`, page: pg.id, id: n.id, pos, kind: n.yerlesim ? 'yerlesim' as const : n.scenario || n.sefer || n.boss ? 'savas' as const : 'yer' as const, done: state.done.includes(nodeKey(pg.id, n.id)), open: pg.id === state.page && nodeOpen(state, pg, n) }] : [];
            }).flat())}
            prison={{ surfaced: prisonSurfaced(state, toggleOn(state, 'hapishaneHaftalik')), days: daysToSurface(state, toggleOn(state, 'hapishaneHaftalik')) }}
            startRegion={pageRegion(state.page) ?? (state.party[0] ? raceRegion(state.party[0].sheet.raceId) : undefined)}
            lang={en ? 'en' : 'tr'}
            onNode={(pg, id, pos) => {
              // Kuyruk H1: görüntüleyici açık kalır (eskiden kapanıp sayfa ekranına dönüyordu).
              const a = nodeTapAction(state, pg, id, pos, toggleOn(state, 'dunyaGezinti'));
              if (a.kind === 'card') setCard(a.id);
              else if (a.kind === 'walk') run({ type: 'world_walk', to: a.to });
            }}
            onClose={() => setWorld(false)}
            partySize={state.party.length}
            status={`${S.world.clock(dayOf(state), Math.floor(hourOfDay(state)))}${state.karsilasma ? ` · ${S.world.encounter(state.karsilasma.bolge ?? '?')}` : ''}`}
            walk={{ enabled: toggleOn(state, 'dunyaGezinti'), path: walkAnim?.path ?? null, mode: walkAnim?.mode ?? 'yurume', onWalk: (to) => { run({ type: 'world_walk', to }); } }}
            hubs={toggleOn(state, 'hizliSeyahat') ? WALK_RULES.hublar.map((h) => ({
              id: h.id, label: h.ad?.[en ? 'en' : 'tr'] ?? h.id.replace(/_/g, ' '), pos: h.px, open: openHubs(state).includes(h.id), tur: h.tur, ...(h.ad ? { ad: h.ad } : {}),
              ship: h.tur === 'iskele' && hubsNearSea(partyPos(state), h.id),
              fly: WALK_RULES.ucusBayraklari.some((f) => state.flags.includes(f)) && openHubs(state).includes(h.id),
            })) : undefined}
            onTravel={(id, mode) => {
              const from = partyPos(state); const to = WALK_RULES.hublar.find((h) => h.id === id)?.px;
              if (run({ type: 'fast_travel', to: id, mode }) && from && to) setWalkAnim({ path: [from, to], mode });
            }}
            hints={passiveHints(state, bestSkill)
              .map((id) => WALK_RULES.kontroller.find((c) => c.id === id)!).map((c) => ({ id: c.id, pos: c.px, label: en ? c.ad.en : c.ad.tr }))}
            onCheck={(id) => { run({ type: 'world_check', id, roll: 1 + Math.floor(Math.random() * 20) }); }} />
        </Suspense>
      )}
      <div className={`seruven-page${imgOk ? '' : ' noimg'}`} ref={boxRef} onClick={onPageClick}
        style={{ ['--bolge' as string]: page.renk, ['--oran' as string]: String((page.boyut?.[0] ?? 2752) / (page.boyut?.[1] ?? 1536)) }} data-page={page.id}>
        {imgOk ? <img src={`${BASE}${page.gorsel}`} alt="" onError={() => setImgOk(false)} draggable={false} />
          : <div className="seruven-fallback"><span>{en ? page.name.en : page.name.tr}</span><small>{S.missingImage}</small></div>}
        <svg className="seruven-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {lines.map((l) => <line key={l.key} x1={l.a.x * 100} y1={l.a.y * 100} x2={l.b.x * 100} y2={l.b.y * 100} className={l.open ? 'open' : 'locked'} />)}
        </svg>
        {(page.susler ?? []).map((d) => <span key={d.id} className="seruven-deco" style={pct(d)} aria-hidden="true">{d.icon}</span>)}
        {prev ? <button type="button" className="seruven-gate entry open" style={edge(page.entry)} aria-label={S.prevPage} title={S.prevPage} disabled={walking}
          onClick={(e) => { e.stopPropagation(); run({ type: 'move', to: 'geri' }); }}>⇨</button>
          : <span className="seruven-gate entry" style={edge(page.entry)} aria-label={S.entry}>⇦</span>}
        {page.exit && (
          <button type="button" className={`seruven-gate exit${gateOpen(state, page, page.exit) ? ' open' : ''}`} style={edge(page.exit)} aria-label={S.exit}
            title={gateOpen(state, page, page.exit) ? undefined : S.exitClosed}
            disabled={!gateOpen(state, page, page.exit) || walking} onClick={(e) => { e.stopPropagation(); go('cikis'); }}>⇦</button>
        )}
        {page.portal && (
          <button type="button" className={`seruven-gate portal${gateOpen(state, page, page.portal) ? ' open' : ''}`} style={edge(page.portal)} aria-label={S.portal}
            disabled={!gateOpen(state, page, page.portal) || walking} onClick={(e) => { e.stopPropagation(); go('portal'); }}>◎</button>
        )}
        {/* Kuyruk 32: açık bağlantının (yeraltı nehri) uçlarında su damlası. */}
        {(SERUVEN.baglantilar ?? []).filter((l) => linkOpen(state, l)).flatMap((l) => [l.a, l.b]).filter((u) => u.page === page.id).map((u) => {
          const n = page.nodes.find((x) => x.id === u.node);
          return n ? <span key={`su-${u.node}`} className="seruven-deco water" style={pct({ x: n.x + 0.03, y: n.y - 0.05 })} aria-hidden="true">💧</span> : null;
        })}
        {shown.map((n) => {
          const key = nodeKey(page.id, n.id);
          const done = state.done.includes(key);
          const open = nodeOpen(state, page, n);
          return (
            <button key={n.id} type="button" data-node={n.id}
              className={`seruven-node${done ? ' done' : open ? ' open' : ' locked'}${n.boss ? ' boss' : ''}${n.optional ? ' optional' : ''}${n.yerlesim ? ' settlement' : ''}${state.at === n.id ? ' here' : ''}`}
              style={pct(n)} aria-label={nodeName(state, n, en)} disabled={walking}
              onClick={(e) => { e.stopPropagation(); if (open && !tool) go(n.id, () => setCard(n.id)); else setCard(n.id); }}>
              <span className="seruven-dot">{done ? '✓' : n.yerlesim ? yerlesimIkonu(n.yerlesim) : n.boss ? '☠' : nodeStop(n, state.level)?.kind === 'reward' ? '✦' : nodeStop(n, state.level)?.kind === 'event' ? '?' : '⚔'}</span>
              <span className="seruven-label">{nodeName(state, n, en)}{n.yerlesim && rules && !(yerlesimById(n.yerlesim) && toggleOn(state, 'yerlesimler')) ? ` · ${S.soon}` : ''}</span>
            </button>
          );
        })}
        <span className="seruven-party" style={{ ...pct(at), transitionDuration: `${animMs}ms` }} aria-label={S.here}>⚑</span>
        {tool && picks.map((p, i) => <span key={i} className="seruven-pick" style={pct(p)}>{i + 1}</span>)}
      </div>
      {cardNode && (world
        // Kuyruk H1: dünya haritası açıkken kart onun üstünde (görüntüleyici kapanmaz).
        ? <div className="world-node-card"><NodeCard state={state} page={page} node={cardNode} run={run} gm={rules} onClose={() => setCard(null)} onBattle={props.onBattle} /></div>
        : <NodeCard state={state} page={page} node={cardNode} run={run} gm={rules} onClose={() => setCard(null)} onBattle={props.onBattle} />)}
      {rules && (
        <section className="panel seruven-rules">
          <h3>{S.rules}</h3>
          {/* Kuyruk 35: `bolum: "test"` anahtarları ayrı "Test" bölümünde. */}
          {[TOGGLE_KEYS.filter((k) => !SERUVEN.anahtarlar[k]?.bolum), TOGGLE_KEYS.filter((k) => SERUVEN.anahtarlar[k]?.bolum === 'test')].map((keys, i) => (
            <div key={i} className="seruven-rules-group">
              {i === 1 && keys.length > 0 && <h4>{S.testSection}</h4>}
              {/* Kuyruk 36: Game Master "Hapse at" (Hapishane Adası'nı dener). */}
              {i === 1 && !state.hapis && <p><button type="button" className="ghost" onClick={() => run({ type: 'hapse_at' })}>{S.jailNow}</button></p>}
              {keys.map((k) => (
                <label key={k}><input type="checkbox" checked={toggleOn(state, k)} onChange={(e) => run({ type: 'set_toggle', key: k, on: e.target.checked })} />
                  {' '}{en ? SERUVEN.anahtarlar[k]?.en : SERUVEN.anahtarlar[k]?.tr}</label>
              ))}
            </div>
          ))}
          {confirm ? <button type="button" className="danger" onClick={props.onReset}>{S.eraseConfirm}</button>
            : <button type="button" className="ghost" onClick={() => setConfirm(true)}>{S.erase}</button>}
        </section>
      )}
      {tool && (
        <section className="panel seruven-tool">
          <h3>{S.tool}</h3><p className="mute">{S.toolHint}</p>
          <pre>{picks.map((p, i) => `${i + 1}. {"x": ${p.x}, "y": ${p.y}}   npm run seruven-dugum -- ${page.id} <düğüm> ${p.x} ${p.y}`).join('\n')}</pre>
          <button type="button" onClick={() => { void navigator.clipboard?.writeText(picks.map((p) => `{"x": ${p.x}, "y": ${p.y}}`).join('\n')); }}>{S.copy}</button>
          <button type="button" className="ghost" onClick={() => setPicks([])}>{S.clear}</button>
        </section>
      )}
      {/* Kuyruk 36: adadaki durum (emanet, alarm, tasma). */}
      {state.hapis && (
        <section className="panel seruven-prison">
          <h3>{S.prisonTitle}</h3>
          <p className="mute">{state.hapis.kurallar ? (state.hapis.iade ? S.prisonReturned : S.prisonConfiscated(state.hapis.emanet.gold, state.hapis.emanet.potions, state.hapis.emanet.items.length)) : S.prisonNoRules}</p>
          <p className="mute">{S.prisonAlarm(state.hapis.alarm)}{state.tasma ? ` · ${S.collarOn}` : ''}</p>
        </section>
      )}
      {state.result && (
        <section className="panel seruven-end">
          <p><strong>{state.result === 'won' ? S.won : S.lost}</strong></p>
          {state.result === 'won' && <p className="mute">{S.wonNote}</p>}
          <button type="button" onClick={props.onReset}>{S.again}</button>
        </section>
      )}
      {/* Görev SAKATLIK-S3-B: kampta şifa (büyü slotu ya da Lay On Hands havuzu; yalnız Serüven, K3). */}
      {!state.result && <CampHeal state={state} run={run} />}
      {props.error && <p className="error">{props.error}</p>}
      <footer className="seruven-party-bar">
        {/* Kuyruk 32: XP eşiği aşılınca seviye atlama; yalnızca Game Master (Serüven kuralları paneli açıkken). */}
        {toggleOn(state, 'seviyeAtlama') && levelXp(state.level) !== null && state.xp >= (levelXp(state.level) ?? Infinity) && (
          <button type="button" className="cta" disabled={!rules} title={rules ? undefined : S.levelGm}
            onClick={() => run({ type: 'level_up', ...(Object.keys(levelPick).length ? { classOf: levelPick } : {}) })}>{S.levelUp(state.level + 1)}</button>
        )}
        {/* Görev MC5 (K12): çoklu sınıflı üyenin seviye aldığı sınıf (varsayılan ilk sınıfı; yan sınıf yalnız kutsal aynada). */}
        {toggleOn(state, 'seviyeAtlama') && levelXp(state.level) !== null && state.xp >= (levelXp(state.level) ?? Infinity)
          && state.party.filter((m) => (m.sheet.classes?.length ?? 0) > 1).map((m) => (
            <label key={`lv-${m.id}`} className="seruven-level-class">{S.levelClass(m.sheet.name)}
              <select value={levelPick[m.id] ?? m.sheet.classes![0]!.classId} onChange={(e: { target: { value: string } }) => setLevelPick((p) => ({ ...p, [m.id]: e.target.value }))}>
                {m.sheet.classes!.map((c) => <option key={c.classId} value={c.classId}>{getClass(c.classId).name} {c.level}</option>)}
              </select>
            </label>
          ))}
        {state.party.map((m) => {
          const max = fullStatus(m.sheet).hp;
          // Kuyruk K48: Moral (anahtar açıksa): çubuk, Moral ölümü anlatımı, diriltme (tapınak ya da büyü).
          const moralOn = toggleOn(state, 'moralSistemi');
          const caster = moralOn && m.status.dead ? reviveCaster(state.party) : null;
          const temple = moralOn && m.status.dead && !!(state.yerlesim && yerlesimById(state.yerlesim.id)?.hub.tapinak);
          return <span key={m.id} className={`journey-member${m.status.dead ? ' dead' : m.status.hp <= 0 ? ' down' : ''}${prisonerLook(state) ? ' mahkum' : ''}`}>
            <strong>{m.name}</strong> {m.status.dead ? S.dead : m.status.hp <= 0 ? S.down : `${m.status.hp}/${max}`}
            {/* Görev HEROIC-INSPIRATION-TAM: kâğıttaki hak. */}
            {!m.status.dead && <> <HeroicBadge status={m.status} /></>}
            {moralOn && !m.status.dead && <> <MoralBar moral={memberMoral(m)} max={memberMoralMax(m)} /></>}
            {m.status.moralOlum && <> <span className="moral-dead">{moralDeathText(m.name, getLang())}</span></>}
            {temple && <> <button type="button" className="ghost" disabled={state.gold < MORAL.dirilme.tapinakUcreti} onClick={() => run({ type: 'moral_dirilt', memberId: m.id, yol: 'tapinak' })}>{t().view.moral.reviveTemple(MORAL.dirilme.tapinakUcreti)}</button></>}
            {caster && <> <button type="button" className="ghost" disabled={state.gold < caster.gold} onClick={() => run({ type: 'moral_dirilt', memberId: m.id, yol: 'buyu' })}>{t().view.moral.reviveSpell(caster.spell, caster.gold)}</button></>}
            {!m.status.dead && <FormSwap state={state} member={m} run={run} />}
            {/* ALT-SINIF-KAPI-4: alt sınıfsız üye kapısına ulaşınca onay penceresi. */}
            {!m.status.dead && <SubclassGate state={state} member={m} run={run} />}
            {/* ALT-SINIF-KAPI-6: alt sınıf yuvaları (açılmış alt sınıflar, ek yuvalar, atama). */}
            <SubclassSlots state={state} member={m} run={run} />
            {/* Görev B95 (A): eksik seçim (alt sınıf, boş yuva, ustalık, Expertise) varsa düğme öne çıkar ve seçim ister. */}
            {!m.status.dead && choicesBound(m.sheet.classId) && <> <button type="button" className={pendingChoices(m.sheet).length ? 'cta' : 'ghost'} title={S.choicesHelp} onClick={() => setEdit(m.id)}>
              {pendingChoices(m.sheet).length ? S.choicesPending : choiceWindows(state).seviye || choiceWindows(state).dinlenme ? S.choicesOpen : S.choices}</button></>}
          </span>;
        })}
        {/* Görev HEROIC-INSPIRATION-TAM: Game Master (Serüven kuralları paneli açıkken) Heroic Inspiration verir. */}
        {rules && !state.result && <HeroicGrant title members={state.party.map((m) => ({ id: m.id, name: m.name, status: m.status }))}
          onPick={(memberId, passTo) => run({ type: 'ilham_ver', memberId, ...(passTo ? { passTo } : {}) })} />}
        {state.tasma && <span className="journey-member" title={S.collarHelp}>⛓ {S.collarOn}</span>}
      </footer>
    </div>
  );
}

function NodeCard(props: { state: SeruvenState; page: SeruvenPage; node: SeruvenNode; gm?: boolean; run: (c: SeruvenCommand) => boolean; onClose: () => void; onBattle: (node: string) => void }) {
  const { state, page, node } = props;
  const S = t().seruven;
  const en = getLang() === 'en';
  const stop = nodeStop(node, state.level);
  const done = state.done.includes(nodeKey(page.id, node.id));
  const open = nodeOpen(state, page, node);
  const here = state.at === node.id;
  const night = isNight(state, node.id);
  const canNight = stop?.kind === 'battle' && !!nightVariant(state, node.id);
  const seferNode = node.sefer ? seferById(node.sefer.split(':')[0] ?? '')?.nodes.find((x) => x.id === node.sefer?.split(':')[1]) : undefined;
  return (
    <section className="panel seruven-card" role="dialog" aria-label={nodeName(state, node, en)}>
      <h3>{nodeName(state, node, en)}</h3>
      <p className="mute">
        {node.zorluk ? S.difficulty(node.zorluk) : null}{node.boss ? ` · ${S.boss}` : ''}{node.optional ? ` · ${S.optional}` : ''}{done ? ` · ${S.done}` : ''}
      </p>
      {/* Kuyruk 33: yerleşim düğümü savaş başlatmaz; "Yakında" bilgi kartı (K34'te dolacak). */}
      {node.yerlesim && yerlesimById(node.yerlesim) && toggleOn(state, 'yerlesimler')
        ? (here && <p><button type="button" className="cta" onClick={() => props.run({ type: 'yerlesim_enter' })}>{S.hubEnter}</button></p>)
        : <>{node.yerlesim && <p>{S.soonNote}</p>}{node.yerlesim && props.gm && <p className="mute">{S.soonGm}</p>}</>}
      {stop?.reward && <p>{S.reward(stop.reward.gold, stop.reward.potions)}</p>}
      {stop?.potions ? <p>{S.potionHint(stop.potions)}</p> : null}
      {seferNode?.anlatim && <p className="seruven-anlatim">{en ? seferNode.anlatim.en : seferNode.anlatim.tr}</p>}
      {here && <LinkActions state={state} run={props.run} onBattle={props.onBattle} />}
      {/* Kuyruk 32: Mielikki Gölü'nden Heykel Mağarası'na (keşif bayrağıyla açılan düğüm). */}
      {here && page.nodes.filter((x) => x.bayrak && x.requires.includes(node.id) && nodeVisible(state, x)).map((x) => (
        <button key={x.id} type="button" onClick={() => { if (props.run({ type: 'move', to: x.id })) props.onBattle(x.id); }}>{S.enterCave}</button>
      ))}
      {!open && <p>{S.locked}</p>}
      {canNight && (
        <div className="seg" role="radiogroup">
          <button role="radio" aria-checked={!night} className={!night ? 'on' : ''} onClick={() => props.run({ type: 'set_night', node: node.id, on: false })}>{S.day}</button>
          <button role="radio" aria-checked={night} className={night ? 'on' : ''} onClick={() => props.run({ type: 'set_night', node: node.id, on: true })}>{S.night}</button>
        </div>
      )}
      <p>
        {open && here && stop?.kind === 'battle' && <button type="button" className="cta" onClick={() => props.onBattle(node.id)}>{S.enter}</button>}
        {/* Kuyruk 35: test anahtarı "Savaşları atla (önizleme)". */}
        {open && here && !done && stop?.kind === 'battle' && toggleOn(state, 'savaslariAtla') && (
          <button type="button" onClick={() => { const c = seruvenSkipCommand(state, node.id); if (c) props.run(c); }}>{S.skipBattle}</button>
        )}
        {done && state.skipped?.includes(nodeKey(page.id, node.id)) && <small className="mute"> {S.skipped}</small>}
        {open && here && !done && stop && stop.kind !== 'battle' && (
          <button type="button" className="cta" onClick={() => props.run({ type: 'visit', node: node.id })}>{stop.kind === 'reward' ? S.take : stop.kind === 'rest' ? S.rest : S.look}</button>
        )}
        <button type="button" className="ghost" onClick={props.onClose}>{S.close}</button>
      </p>
    </section>
  );
}

/** Kuyruk 32: bulunulan düğümdeki bağlantılar (yeraltı nehri): giriş arama (beceri sınavı) ya da koridora inme. */
function LinkActions(props: { state: SeruvenState; run: (c: SeruvenCommand) => boolean; onBattle: (node: string) => void }) {
  const S = t().seruven;
  const { state } = props;
  return (
    <>
      {linksHere(state).map((l) => {
        const open = linkOpen(state, l);
        const aDone = state.done.includes(nodeKey(l.a.page, l.a.node));
        const tried = state.linkTry?.[l.id];
        const wait = tried !== undefined && (state.rests ?? 0) <= tried;
        if (open) {
          return linkCrossable(state, l)
            ? <p key={l.id}><button type="button" className="cta" onClick={() => props.onBattle(`link:${l.id}`)}>{linkFound(state, l) ? S.secretPass : S.riverGo}{l.sureGun ? ` ${S.riverDays(l.sureGun)}` : ''}</button></p>
            : <p key={l.id} className="mute">{S.riverBack}</p>;
        }
        if (!aDone || state.page !== l.a.page) return null;
        return (
          <p key={l.id}>
            <button type="button" disabled={wait} onClick={() => props.run({ type: 'link_check', link: l.id, roll: 1 + Math.floor(Math.random() * 20) })}>{S.riverFind(l.dc)}</button>
            {wait && <small className="mute"> {S.riverRest}</small>}
          </p>
        );
      })}
    </>
  );
}


/**
 * Görev WS92 (SRD 5.2.1 s. 42 "Known Forms"): Druid üyenin Wild Shape biçim listesi: boş yere ekleme her zaman, dolu listede
 * uzun dinlenmeden sonra bir biçim değişimi (motor `form_swap`). Druid değilse çizilmez.
 */
/**
 * Görev SAKATLIK-S3-B: kampta sakatlık tedavisi. Sakatlıklı her üye için `SakatlikList` satırına şifacı + yol düğmeleri
 * (`sakatlikSifaSecenekleri`: motorun kuru çalıştırması; uygun değilse düğme pasif, neden `title`'da). Ölü üye: not, düğme yok;
 * yalnız tapınakta iyileşen: "Tapınakta" etiketi.
 */
export function CampHeal({ state, run }: { state: SeruvenState; run: (c: SeruvenCommand) => boolean }) {
  const hurt = state.party.filter((m) => m.status.sakatliklar?.length);
  if (!hurt.length) return null;
  const K = t().sakatlik;
  return (
    <section className="panel seruven-camp-heal">
      <h4>{K.campTitle}</h4>
      {hurt.map((m) => (
        <div key={m.id} className="seruven-camp-member">
          <strong>{m.name}</strong>{m.status.dead && <> <small className="error">{K.deadNote}</small></>}
          <SakatlikList list={m.status.sakatliklar ?? []} actions={m.status.dead ? undefined : (r) => {
            const opts = sakatlikSifaSecenekleri(state, m.id, r.id);
            if (!opts.length) return <small className="mute">{K.noHealer}</small>;
            return opts.map((o) => (
              <button key={`${o.casterId}:${o.yol}`} type="button" className="ghost" disabled={!o.ok} title={o.why}
                onClick={() => run({ type: 'sakatlik_sifa', memberId: m.id, id: r.id, casterId: o.casterId, yol: o.yol })}>
                {K.campBy(o.casterName, o.yol === 'loh' ? K.campLoh(o.cost ?? 0) : K.campSpell(o.spellName ?? o.yol, o.slot, o.pact))}</button>
            ));
          }} />
        </div>
      ))}
    </section>
  );
}

function FormSwap(props: { state: SeruvenState; member: JourneyMember; run: (c: SeruvenCommand) => boolean }) {
  const S = t().seruven;
  const lim = memberForms(props.member);
  const [from, setFrom] = useState<string>('');
  const [to, setTo] = useState<string>('');
  const [suz, setSuz] = useState(BOS_SUZGEC);
  if (!lim || !lim.options.length) return null;
  const name = (id: string) => { try { return getMonster(id).name; } catch { return id; } };
  const free = lim.current.length < lim.known;
  const ready = formSwapReady(props.state, props.member.id);
  const fromId = free && from === '' ? null : (lim.current.includes(from) ? from : free ? null : lim.current[0] ?? null);
  // FUZYON-56: arama ve "Hepsi / Hayvan / Füzyon" süzgeci (oluşturucuyla ortak); füzyon seçeneği etiketli.
  const options = lim.options.filter((x) => !lim.current.includes(x) && bicimUyar({ id: x, name: name(x) }, suz));
  const toId = options.includes(to) ? to : options[0] ?? '';
  return (
    <details className="form-swap">
      <summary>{S.forms(lim.current.length, lim.known)}</summary>
      <div role="group" aria-label={S.formsTitle(props.member.name)}>
        <small className="mute">{lim.current.map(name).join(', ') || '—'}</small>
        <label className="fx-choice fx-stack"><span className="fx-label">{S.formsFrom}</span>
          <select value={fromId ?? ''} onChange={(e: { target: { value: string } }) => setFrom(e.target.value)}>
            {free && <option value="">{S.formsAdd}</option>}
            {lim.current.map((id) => <option key={id} value={id}>{name(id)}</option>)}
          </select>
        </label>
        <BicimSuzgeci deger={suz} onChange={setSuz} />
        <label className="fx-choice fx-stack"><span className="fx-label">{S.formsTo}</span>
          <select value={toId} onChange={(e: { target: { value: string } }) => setTo(e.target.value)}>
            {options.map((id) => <option key={id} value={id}>{isFusionForm(id) ? `${name(id)} (${t().builder.formFusion})` : name(id)}</option>)}
            {!options.length && <option value="">{t().duduk.sonucYok}</option>}
          </select>
        </label>
        <button type="button" className="ghost" disabled={!toId || (fromId !== null && !ready)}
          onClick={() => props.run({ type: 'form_swap', memberId: props.member.id, from: fromId, to: toId })}>{fromId === null ? S.formsAddGo : S.formsGo}</button>
        <small className="mute">{fromId !== null && !ready ? S.formsWait : S.formsNote}</small>
      </div>
    </details>
  );
}
