/**
 * Görev H1: geniş harita kamerası (savaş ekranı; tembel savaş parçasında). Yalnızca dünya standart pencereden büyükse
 * etkin: 15×7 haritada hiçbir şey değişmez (sarmalayıcı yok, olay dinleyicisi yok). Kamera durumu yereldir, kayda girmez.
 * - Masaüstü: tekerlek yakınlaştırma (imleç sabit), orta/sağ tuş ya da Space + sol tuşla sürükleme, ok tuşları / WASD.
 * - Dokunmatik: jeton dışından sürükleme (8 px eşiği; altı dokunma), iki parmakla yakınlaştırma.
 * - Takip: sıra yeni yaratığa geçince kamera ona kayar (ayar; elle kaydırınca o tur durur).
 * - Mini harita (dokununca oraya gider; pencere dikdörtgeni sürüklenir, Görev M2), "Tümünü göster" (salt görüntüleme), ekran dışı olay okları.
 * - Serüven öncesi (dar ekran): ölçek ekranında (`cameraFrame` `sk`) 1 yakınlaştırmada altıgen 44 px'ten darsa küçük haritada da
 *   kamera açılır ve ilk açılışta altıgen ≈56 px olacak kadar yakınlaşır (`narrowZoom`; aktif yaratık ortada). Telefon dikeyde
 *   Görev D'nin ölçeği zaten ≥ 44 px verdiği için orada çalışmaz. "Tümünü göster" ve － eski görünüme döner.
 */
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { BattleState } from '../battle';
import { zeminTuruOf } from '../battle/maprules';
import { TERRAIN_COLOR } from '../map/terrain';
import type { Offset } from '../rules/hex';
import { HEX_W, VIEW, gridOf, hexCenter, hexPoints, hexesIn, worldOf } from './mapView';
import {
  DRAG_PX, centerOn, clampCamera, dragViewTo, ensureVisible, fitZoom, inView, narrowZoom, offscreenDir, panBy, scaleOf, viewSize, zoomAt, zoomLimits,
  type Camera, type Point, type Size, type World,
} from './camera';
import { t } from '../i18n';
import { NARROW_HEX_PX } from './tokenReadability';

const FOLLOW_KEY = 'rpg-battle-kamera-takip';
const readFollow = (): boolean => { try { return localStorage.getItem(FOLLOW_KEY) !== 'off'; } catch { return true; } };

export interface MapCam {
  big: boolean;
  world: World;
  cam: Camera;
  /** Ekran pikseli / dünya pikseli. */
  k: number;
  screen: Size;
  /** Ekranda (pay ile) görünen altıgenler: yalnızca bunlar çizilir. */
  visibleHexes: Offset[];
  handlers: Record<string, unknown>;
  /** Son işaretçi sürüklemeye dönüştü mü (uzun basma ve tık bunu sorar). */
  dragged: () => boolean;
  follow: boolean;
  setFollow: (on: boolean) => void;
  overview: boolean;
  setOverview: (on: boolean) => void;
  zoomBy: (f: number) => void;
  goTo: (p: Point) => void;
  /** Görev M2: mini haritada tutulan pencereyi sürükle (dünya noktası `p`, tutma payı `grab`); o tur takip durur. */
  dragView: (grab: Point, p: Point) => void;
  /** `altPx`: ekranın altında boş bırakılacak pay (Görev DOKUNMA: bildirimler). */
  keepVisible: (hexes: Offset[], altPx?: number) => void;
}

const turnKey = (s: BattleState) => `${s.round}:${s.turnIndex}`;

/**
 * Kameranın ölçek çerçevesi (saf; `useMapCamera` ve testler). `sk`: ölçeği veren ekran (Görev D dikeyde `scaleScreen`, yoksa
 * gerçek ekran); `v1`: dikeyde yakınlaştırma 1'deki pencere (ekranın kendi oranında). `narrow` (Serüven öncesi `narrowZoom`) de
 * `sk`'den hesaplanır: dikey D kipinde altıgen zaten ≥ 44 px olduğundan çalışmaz (çift yakınlaştırma yok); yalnız `scaleScreen`
 * verilmeyen dar pencerede (ör. 500×500) küçük haritada kamerayı açar ve ilk açılış yakınlaştırmasını verir.
 */
export function cameraFrame(world: Size, screen: Size, scaleScreen?: Size) {
  const sk = scaleScreen ?? screen;
  const k1 = scaleOf(sk, 1);
  const v1: Size | undefined = scaleScreen ? { w: screen.w / k1, h: screen.h / k1 } : undefined;
  const vw = v1 ?? VIEW;
  const narrow = narrowZoom(sk, HEX_W, NARROW_HEX_PX);
  const big = world.w > vw.w + 0.5 || world.h > vw.h + 0.5 || narrow !== null;
  return { sk, v1, vw, narrow, big, limits: zoomLimits(sk, HEX_W) };
}

/**
 * `scaleScreen` (Görev D, telefon dikey): ölçeği veren standart oranlı sanal ekran. Verilirse pencere `screen`'in kendi
 * oranında (`Camera.v1`) ve 15×7 harita da kaydırılır; çekmece açılıp sahne kısalınca ölçek değişmez, pencere kısalır.
 * Verilmezse (masaüstü, yatay) eski davranış aynen.
 * `tepeler` (BOYUT-GERCEK-2): uzayan jetonların tepesi (yaratık kimliği → dünya y'si); üst kenardan taşan varsa kamera o kadar yukarı çıkabilir
 * ve takip sıradaki yaratığın başını da gösterir.
 */
export function useMapCamera(state: BattleState, screen: Size, scaleScreen?: Size, tepeler: Readonly<Record<string, number>> = {}): MapCam {
  const ust = Math.ceil(Math.max(0, ...Object.values(tepeler).map((y) => 8 - y)));
  const world: World = { ...worldOf(gridOf(state)), ...(ust ? { ust } : {}) };
  const { sk, v1, vw, narrow, big, limits } = cameraFrame(world, screen, scaleScreen);
  const [cam0, setCam] = useState<Camera>({ x: 0, y: 0, zoom: 1 });
  // V2-HARITA-MEKANIK: ince (3 ft) ızgarada ilk açılış penceresi v1'deki fiziksel alanı gösterir (altıgen yine ≥ 44 px).
  const ince = (state.hexFeet ?? 5) / 5;
  const ilk = narrow ?? (ince < 1 && sk.w > 0 ? Math.max(limits.min, ince) : null);
  // İlk kez dar bulununca bir kez varsayılan yakınlaştırma (aktif yaratık ortada); sonra kullanıcının seçimi korunur.
  const narrowDone = useRef(false);
  const [overview, setOverviewState] = useState(false);
  const [follow, setFollowState] = useState(readFollow);
  const manualTurn = useRef<string | null>(null);
  /** Saklı kameraya güncel pencere boyutu (dikeyde; yatayda `v1` yok). */
  const withV = (c: Camera): Camera => ({ x: c.x, y: c.y, zoom: c.zoom, ...(v1 ? { v1 } : {}) });
  const cam = !big ? { x: 0, y: 0, zoom: 1 } : overview ? clampCamera(withV({ x: 0, y: 0, zoom: fitZoom(world, vw) }), world) : clampCamera(withV(cam0), world);
  const k = scaleOf(sk, cam.zoom);
  const pointers = useRef(new Map<number, Point>());
  const drag = useRef<{ start: Point; last: Point; active: boolean; pinch?: { dist: number; zoom: number } } | null>(null);
  const draggedFlag = useRef(false);
  const space = useRef(false);
  const camRef = useRef(cam);
  camRef.current = cam;

  const manual = () => { manualTurn.current = turnKey(state); };
  const update = (f: (c: Camera) => Camera) => { if (overview) setOverviewState(false); setCam((c) => f(clampCamera(withV(overview ? camRef.current : c), world))); };

  // Takip: sıra değişince aktif yaratığa kay (elle kaydırılan turda değil).
  const actorPos = state.combatants[state.order[state.turnIndex] ?? '']?.pos;
  const bas = tepeler[state.order[state.turnIndex] ?? ''];
  useEffect(() => {
    if (ilk === null || narrowDone.current) return;
    narrowDone.current = true;
    const at = actorPos ? hexCenter(actorPos) : { x: world.w / 2, y: world.h / 2 };
    setCam((c) => centerOn(withV({ ...c, zoom: narrow === null ? ilk : Math.max(c.zoom, narrow) }), at, world));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ilk === null]);
  useEffect(() => {
    if (!big || !follow || !actorPos || manualTurn.current === turnKey(state)) return;
    setCam((c) => ensureVisible(clampCamera(withV(c), world), [hexCenter(actorPos), ...(bas === undefined ? [] : [{ x: hexCenter(actorPos).x, y: bas + 150 }])], world, 160));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [big, follow, state.round, state.turnIndex, actorPos?.col, actorPos?.row, Math.round(vw.h), Math.round(bas ?? 0)]);

  // Klavye: ok tuşları / WASD kaydırır; Space basılıyken sol tuş sürükler.
  useEffect(() => {
    if (!big) return;
    const typing = (e: KeyboardEvent) => { const el = e.target as HTMLElement | null; return !!el && ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName); };
    const down = (e: KeyboardEvent) => {
      if (typing(e)) return;
      if (e.code === 'Space') { space.current = true; return; }
      const step = 120;
      const d: Record<string, [number, number]> = { ArrowLeft: [step, 0], KeyA: [step, 0], ArrowRight: [-step, 0], KeyD: [-step, 0], ArrowUp: [0, step], KeyW: [0, step], ArrowDown: [0, -step], KeyS: [0, -step] };
      const m = d[e.code];
      if (!m) return;
      e.preventDefault(); manual();
      update((c) => panBy(c, m[0], m[1], sk, world));
    };
    const up = (e: KeyboardEvent) => { if (e.code === 'Space') space.current = false; };
    window.addEventListener('keydown', down); window.addEventListener('keyup', up);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [big, screen.w, screen.h, world.w, world.h, overview]);

  const local = (e: { clientX: number; clientY: number; currentTarget: EventTarget }): Point => {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const skip = (target: EventTarget | null) => { const el = target as Element | null; return !!el?.closest?.('.hud > *, .token, .bubble, .radial'); };

  const handlers = big ? {
    onWheel: (e: WheelEvent & { currentTarget: EventTarget }) => {
      if (skip(e.target)) return;
      const p = local(e);
      manual();
      update((c) => zoomAt(c, c.zoom * Math.pow(1.0015, -e.deltaY), p, sk, world, limits));
    },
    onContextMenu: (e: Event) => e.preventDefault(),
    onPointerDown: (e: PointerEvent & { currentTarget: EventTarget }) => {
      if (skip(e.target)) return;
      const p = local(e);
      pointers.current.set(e.pointerId, p);
      draggedFlag.current = false;
      if (pointers.current.size === 2) {
        const [a, b] = [...pointers.current.values()] as [Point, Point];
        drag.current = { start: p, last: p, active: true, pinch: { dist: Math.hypot(a.x - b.x, a.y - b.y), zoom: camRef.current.zoom } };
        return;
      }
      const forced = e.button === 1 || e.button === 2 || (e.button === 0 && space.current);
      drag.current = { start: p, last: p, active: forced };
      if (forced) { e.preventDefault(); (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId); }
    },
    onPointerMove: (e: PointerEvent & { currentTarget: EventTarget }) => {
      const d = drag.current;
      if (!d || !pointers.current.has(e.pointerId)) return;
      const p = local(e);
      pointers.current.set(e.pointerId, p);
      if (d.pinch && pointers.current.size >= 2) {
        const [a, b] = [...pointers.current.values()] as [Point, Point];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        draggedFlag.current = true; manual();
        update((c) => zoomAt(c, d.pinch!.zoom * (dist / Math.max(1, d.pinch!.dist)), { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, sk, world, limits));
        return;
      }
      if (!d.active && Math.hypot(p.x - d.start.x, p.y - d.start.y) < DRAG_PX) return;
      if (!d.active) { d.active = true; (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId); }
      draggedFlag.current = true; manual();
      const dx = p.x - d.last.x, dy = p.y - d.last.y;
      d.last = p;
      update((c) => panBy(c, dx, dy, sk, world));
    },
    onPointerUp: (e: PointerEvent) => { pointers.current.delete(e.pointerId); if (pointers.current.size === 0) drag.current = null; },
    onPointerCancel: (e: PointerEvent) => { pointers.current.delete(e.pointerId); if (pointers.current.size === 0) drag.current = null; },
    // Sürüklemeden sonraki tık (altıgen seçimi) yutulur.
    onClickCapture: (e: Event) => { if (draggedFlag.current) { e.stopPropagation(); e.preventDefault(); draggedFlag.current = false; } },
  } : {};

  const visibleHexes = useMemo(() => {
    if (!big) return [];
    const v = viewSize(cam.zoom, cam.v1);
    return hexesIn(gridOf(state), { x: cam.x, y: cam.y, w: v.w, h: v.h });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [big, Math.round(cam.x / 20), Math.round(cam.y / 20), cam.zoom, Math.round(cam.v1?.w ?? 0), Math.round(cam.v1?.h ?? 0), gridOf(state)?.cols, gridOf(state)?.rows]);

  return {
    big, world, cam, k, screen, visibleHexes, handlers,
    dragged: () => draggedFlag.current,
    follow,
    setFollow: (on) => { setFollowState(on); try { localStorage.setItem(FOLLOW_KEY, on ? 'on' : 'off'); } catch { /* yerel */ } },
    overview,
    setOverview: (on) => setOverviewState(on),
    zoomBy: (f) => { manual(); update((c) => zoomAt(c, c.zoom * f, { x: screen.w / 2, y: screen.h / 2 }, sk, world, limits)); },
    goTo: (p) => { manual(); setOverviewState(false); setCam((c) => centerOn(clampCamera(withV(c), world), p, world)); },
    dragView: (grab, p) => { manual(); setOverviewState(false); setCam((c) => dragViewTo(clampCamera(withV(c), world), grab, p, world)); },
    keepVisible: (hexes, altPx = 0) => { if (big && !overview && hexes.length) setCam((c) => { const v = clampCamera(withV(c), world); return ensureVisible(v, hexes.map(hexCenter), world, undefined, altPx / scaleOf(sk, v.zoom)); }); },
  };
}

/** Dünya katmanları (harita görseli, efektler, ızgara): geniş haritada kaydırılan sarmalayıcı; 15×7'de sarmalayıcı yok. */
export function WorldLayer(props: { cam: MapCam; children: ReactNode }) {
  const { cam } = props;
  if (!cam.big) return <>{props.children}</>;
  const style: CSSProperties = {
    position: 'absolute', left: 0, top: 0, width: cam.world.w * cam.k, height: cam.world.h * cam.k,
    transform: `translate(${-cam.cam.x * cam.k}px, ${-cam.cam.y * cam.k}px)`,
  };
  // Görüş alanı dünyayı sahne sınırında kırpar (HUD kırpılmaz).
  return <div className="mb-viewport"><div className="mb-world" style={style}>{props.children}</div></div>;
}

/** Zemin harfinin mini harita rengi. */
const tileColor = (state: BattleState, h: Offset): string => { const ch = state.map?.tiles[h.row]?.[h.col] ?? '#'; return zeminTuruOf(state, ch)?.color ?? TERRAIN_COLOR[ch] ?? '#555'; };

/** Kamera denetimleri, mini harita ve ekran dışı olay okları (HUD içinde, ekran koordinatlarında). */
export function CameraHud(props: {
  cam: MapCam; state: BattleState; alerts?: Offset[];
  /** Görev ODA-8d: savaş sisi (oyuncu görünümü): sisli altıgenler koyu, sisin sakladığı yaratık çizilmez. */
  sisli?: ReadonlySet<string>; gizli?: (c: BattleState['combatants'][string]) => boolean;
}) {
  const { cam, state } = props;
  const C = t().camera;
  const W = Math.round(Math.min(180, cam.screen.w * 0.24)), H = (W * cam.world.h) / cam.world.w;
  const s = W / cam.world.w;
  const v = viewSize(cam.cam.zoom, cam.cam.v1);
  const hexes = useMemo(() => hexesIn(gridOf(state), { x: 0, y: 0, w: cam.world.w, h: cam.world.h }, 0),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  [state.map?.id, gridOf(state)?.cols]);
  // Görev M2: pencere dikdörtgeninden başlayan işaretçi sürükler (fare ve dokunma); dışına tek dokunuş oraya gider.
  const mmDrag = useRef<{ id: number; grab: Point; moved: boolean } | null>(null);
  const mmSwallow = useRef(false);
  const toWorld = (e: { clientX: number; clientY: number; currentTarget: EventTarget }): Point => {
    const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
    return { x: (e.clientX - r.left) / s, y: (e.clientY - r.top) / s };
  };
  const pts = (props.alerts ?? []).map(hexCenter).map((p) => ({ p, d: offscreenDir(cam.cam, p) })).filter((x) => x.d);
  return (
    <>
      <div className="cam-controls" role="group" aria-label={C.label}>
        <button className="hud-btn small" aria-label={C.zoomIn} onClick={() => cam.zoomBy(1.25)}>＋</button>
        <button className="hud-btn small" aria-label={C.zoomOut} onClick={() => cam.zoomBy(0.8)}>－</button>
        <button className={`hud-btn small${cam.overview ? ' on' : ''}`} aria-pressed={cam.overview} title={C.overview} aria-label={C.overview}
          onClick={() => cam.setOverview(!cam.overview)}>⤢</button>
        <button className={`hud-btn small${cam.follow ? ' on' : ''}`} aria-pressed={cam.follow} title={C.follow} aria-label={C.follow}
          onClick={() => cam.setFollow(!cam.follow)}>◎</button>
      </div>
      <svg className="minimap" width={W} height={H} viewBox={`0 0 ${cam.world.w} ${cam.world.h}`} role="img" aria-label={C.minimap}
        onPointerDown={(e) => {
          e.stopPropagation();
          // Dokunmatik sürüklemeden sonra tık gelmez: yutma işareti her yeni dokunuşta sıfırlanır.
          mmSwallow.current = false;
          const p = toWorld(e);
          if (cam.overview || !inView(cam.cam, p)) return;
          mmDrag.current = { id: e.pointerId, grab: { x: p.x - cam.cam.x, y: p.y - cam.cam.y }, moved: false };
          e.preventDefault(); (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
        }}
        onPointerMove={(e) => {
          const d = mmDrag.current;
          if (!d || d.id !== e.pointerId) return;
          e.stopPropagation();
          d.moved = true;
          cam.dragView(d.grab, toWorld(e));
        }}
        onPointerUp={(e) => { if (mmDrag.current?.id === e.pointerId) { mmSwallow.current = mmDrag.current.moved; mmDrag.current = null; } }}
        onPointerCancel={() => { mmDrag.current = null; }}
        onClick={(e) => {
          e.stopPropagation();
          if (mmSwallow.current) { mmSwallow.current = false; return; }
          cam.goTo(toWorld(e));
        }}>
        {hexes.map((h) => <polygon key={`${h.col},${h.row}`} points={hexPoints(h)} fill={props.sisli?.has(`${h.col},${h.row}`) ? '#0b0d12' : tileColor(state, h)} />)}
        {Object.values(state.combatants).filter((c) => c.pos && c.hp > 0 && !props.gizli?.(c)).map((c) => {
          const p = hexCenter(c.pos as Offset);
          return <circle key={c.id} cx={p.x} cy={p.y} r={40} className={c.side === 'party' ? 'mm-party' : 'mm-enemy'} />;
        })}
        <rect x={cam.cam.x} y={cam.cam.y} width={v.w} height={v.h} className="mm-view" />
      </svg>
      {pts.map(({ p, d }, i) => {
        const x = cam.screen.w / 2 + (d!.x * (cam.screen.w / 2 - 28)), y = cam.screen.h / 2 + (d!.y * (cam.screen.h / 2 - 28));
        return (
          <button key={i} className="offscreen-arrow" style={{ left: x - 16, top: y - 16, transform: `rotate(${Math.atan2(d!.y, d!.x)}rad)` }}
            aria-label={C.goEvent} onClick={() => cam.goTo(p)}>➜</button>
        );
      })}
    </>
  );
}
