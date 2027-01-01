/**
 * Yüzey katmanı (Kuyruk 15 K15C, 16 K16A, KQ5 YZ1, Görev YUZEY-HEX-1). Güncel model `SurfaceLayer`'da: zemin türleri
 * dünya koordinatlı kesintisiz doku + tür sınırında statik geçiş maskesi, gazlar üstte organik, işaretler çerçeveli karo.
 * Maskeler alanlar değişince bir kez tuvale çizilir (bitmap); K15C'deki her tıkta yeniden hesaplanan bulanık maske yok.
 * Animasyon yalnızca CSS (görsel; motor, replay, kayıt yok).
 */
import { useId, useMemo, useState, type CSSProperties } from 'react';
import { neighbors, type Offset } from '../rules/hex';
import { SURFACE_ANIM, SURFACE_BLEND, SURFACE_GAS, SURFACE_MARK, gasMotionOf, gasPieceOf, type GasMotion, overlayIndexOf, priorityOf, surfaceOwners, transitionStrip, type Ayna, type SurfaceTexture, type ZoneLook, type ZonePatch } from './sprites';
import { lakeBubbles, lakeShape } from './surfaceLake';
import { blendOpts, blendRaster, featherRaster, groundEdges, hexEdges, type MaskRaster, type Pt } from './surfaceMask';

/**
 * Ortak tık (1/6 sn): bütün yüzey animasyonları adımlı ve adımları aynı anlara hizalı (faz tık katı). Böylece harita
 * saniyede ≈6 kez yeniden çizilir, her karede değil (maske ve bulanıklık pahalı; piksel sanatına adımlı hareket uyar).
 */
export const TICK_MS = 1000 / 6;
/** Animasyon süreleri tık sayısıyla (CSS'teki süre ve steps() bunlarla aynı): kayma 9 sn, alev karesi 1 tık, parlama ≈4,2 sn, yükselme 1,5 sn. */
const TICKS: Record<string, number> = { drift: 54, flicker: 1, flick: 7, shimmer: 25, rise: 9 };

const keyOf = (h: Offset) => `${h.col},${h.row}`;
/** Kenar yaması (komşusu boş zemin): boyu ×0,82, saydamlık 0,6. Komşusu başka tür: yama altıgen eninde, taşmaz. */
const EDGE_SCALE = 0.82;
const EDGE_OPACITY = 0.6;
type EdgeKind = 'none' | 'empty' | 'other';

function Patch({ p, w, hexW, base, animate, c, edge }: { p: ZonePatch; w: number; hexW: number; base: string; animate: boolean; c: { x: number; y: number }; edge: EdgeKind }) {
  const href = (n: string) => `${base}sprites/${n}.webp`;
  const img = (n: string, extra?: { className?: string; style?: CSSProperties; opacity?: number }) => (
    <image key={`${n}${extra?.className ?? ''}`} href={href(n)} x={-w / 2} y={-w / 2} width={w} height={w} className={`sprite${extra?.className ? ` ${extra.className}` : ''}`}
      style={extra?.style} opacity={extra?.opacity} />
  );
  // Faz tık katına yuvarlanır: farklı altıgenlerin adımları aynı anda değişir.
  const delay = (ticks: number, shift = 0): CSSProperties => ({ animationDelay: `${-Math.round(((p.phase + shift) % 1) * ticks) * TICK_MS}ms` });
  const anim = animate ? p.anim : 'none';
  let body;
  if (anim === 'drift') {
    // İki kopya zıt yönlere kayar; boy ve saydamlık "nefes alır"; ikinci kopya aynalı.
    // Kuyruk 16 K16A: ikinci (aynalı, zıt kayan) kopya altıgenlerin yarısında (faz < 0,5); yamalar örtüştüğü için zıt
    // kayma her yerde görünür, çizilen görsel sayısı ≈%25 azalır (48×28 ölçümü, DECISIONS.md).
    body = <>{img(p.name, { className: 'drift-a', style: delay(TICKS.drift!) })}{p.phase < 0.5 && img(p.name, { className: 'drift-b', style: delay(TICKS.drift!, 0.5), opacity: 0.6 })}</>;
  } else if (anim === 'flicker') {
    const n = p.cycle.length;
    body = (
      <g className="flick" style={delay(TICKS.flick!)}>
        {n > 1 ? p.cycle.map((name, i) => img(name, { className: `cyc cyc${n}`, style: { animationDelay: `${(i - Math.round(p.phase * n)) * TICK_MS}ms` } })) : img(p.name)}
      </g>
    );
  } else if (anim === 'rise') {
    body = <>{img(p.name, { className: 'rise', style: delay(TICKS.rise!) })}{img(p.name, { className: 'rise', style: delay(TICKS.rise!, 0.5) })}</>;
  } else if (anim === 'shimmer') {
    body = img(p.name, { className: 'shimmer', style: delay(TICKS.shimmer!) });
  } else body = img(p.name);
  const k = edge === 'other' ? Math.min(1, (hexW * 0.95) / w) : edge === 'empty' ? EDGE_SCALE : 1;
  return <g transform={`translate(${c.x} ${c.y}) rotate(${p.rot}) scale(${(p.flip ? -1 : 1) * k} ${k})`} opacity={edge === 'empty' ? EDGE_OPACITY : undefined}>{body}</g>;
}

export interface SurfaceItem { id: string; look: ZoneLook; hexes: readonly Offset[] }

interface LayerProps {
  items: readonly SurfaceItem[];
  /** Yalnızca bunlar için yama (geniş haritada görünen altıgenler); yoksa hepsi. */
  visible?: ReadonlySet<string> | null;
  animate: boolean;
  hexW: number;
  base: string;
  hexPoints: (h: Offset, scale?: number) => string;
  hexCenter: (h: Offset) => { x: number; y: number };
}

const corners = (pts: string): Array<[number, number]> => pts.trim().split(/\s+/).map((p) => p.split(',').map(Number) as [number, number]);


/** Altıgenlerin birleşimi tek yol (dikiş yok): her altıgen kapalı bir alt yol; dolgu `nonzero`. */
export function hexUnionPath(hexes: readonly Offset[], hexPoints: LayerProps['hexPoints']): string {
  return hexes.map((h) => `M${corners(hexPoints(h, 1)).map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join('L')}Z`).join('');
}

/**
 * Yalnız DIŞ sınırın çizgisi: komşusu aynı alanda olmayan kenarlar (komşu aynı tür birleşiktir, aradaki çizgi yok).
 * Çizgi kırpma yolunun içinde kalır (kenarda yarı kalınlık görünür), taşma olmaz.
 */
export function outerEdgePath(hexes: readonly Offset[], ownerOf: Map<string, string>, id: string, hexPoints: LayerProps['hexPoints'], hexCenter: LayerProps['hexCenter'], hexW: number): string {
  let d = '';
  for (const h of hexes) {
    const c = hexCenter(h);
    const cs = corners(hexPoints(h, 1));
    const ns = neighbors(h).map((n) => ({ n, p: hexCenter(n) }));
    cs.forEach((a, i) => {
      const b = cs[(i + 1) % cs.length]!;
      const mid = { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 };
      const across = { x: 2 * mid.x - c.x, y: 2 * mid.y - c.y };
      const nb = ns.reduce((best, q) => (Math.hypot(q.p.x - across.x, q.p.y - across.y) < Math.hypot(best.p.x - across.x, best.p.y - across.y) ? q : best), ns[0]!);
      const outside = !nb || Math.hypot(nb.p.x - across.x, nb.p.y - across.y) > hexW * 0.3 || ownerOf.get(keyOf(nb.n)) !== id;
      if (outside) d += `M${a[0].toFixed(1)},${a[1].toFixed(1)}L${b[0].toFixed(1)},${b[1].toFixed(1)}`;
    });
  }
  return d;
}

/** Görev YUZEY-HEX-1: maske rasterını tuvale bir kez yazıp görüntü adresine çevirir (parlaklık maskesi). Tuval yoksa (sunucu/test) null. */
function rasterUrl(r: MaskRaster | null): string | null {
  if (!r || typeof document === 'undefined' || /jsdom/i.test(typeof navigator === 'undefined' ? '' : navigator.userAgent)) return null;
  try {
    const cv = document.createElement('canvas');
    cv.width = r.cw; cv.height = r.ch;
    const ctx = cv.getContext('2d');
    if (!ctx) return null;
    const img = ctx.createImageData(r.cw, r.ch);
    // YUZEY-HEX-2: beyaz + alfa (opak gri değil): aynı maskedeki bileşen görselleri dikdörtgenleri örtüştüğünde sonraki
    // görselin siyah (0) pikselleri öncekinin beyazını silmesin; parlaklık maskesinde beyaz × alfa = değer.
    for (let i = 0; i < r.data.length; i++) { img.data[i * 4] = 255; img.data[i * 4 + 1] = 255; img.data[i * 4 + 2] = 255; img.data[i * 4 + 3] = r.data[i]!; }
    ctx.putImageData(img, 0, 0);
    return cv.toDataURL('image/png');
  } catch {
    return null;
  }
}

interface MaskImg { url: string; x: number; y: number; w: number; h: number }
/**
 * Bileşen maskesi önbelleği (imza: tür, bileşenin altıgenleri, kenar sınıfları, ölçek): bir alan değişince yalnız değişen
 * lekenin maskesi yeniden hesaplanır. Sınırlı (en eski silinir).
 */
const MASK_CACHE = new Map<string, MaskImg | null>();
const MASK_CACHE_MAX = 256;
function cachedMask(sig: string, make: () => MaskRaster | null): MaskImg | null {
  if (MASK_CACHE.has(sig)) return MASK_CACHE.get(sig)!;
  const r = make();
  const url = rasterUrl(r);
  const img = url && r ? { url, x: r.x, y: r.y, w: r.w, h: r.h } : null;
  if (MASK_CACHE.size >= MASK_CACHE_MAX) MASK_CACHE.delete(MASK_CACHE.keys().next().value as string);
  MASK_CACHE.set(sig, img);
  return img;
}
const compSig = (tag: string, comp: readonly Offset[], extra: string, hexW: number, scale: number) =>
  `${tag}|${hexW.toFixed(2)}|${scale}|${comp.map(keyOf).sort().join(';')}|${extra}`;
/** Altıgenlerin dünya dikdörtgeni (maske bölgesi). */
function boxOf(hexes: readonly Offset[], hexPoints: LayerProps['hexPoints']): { x: number; y: number; w: number; h: number } {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const h of hexes) for (const [x, y] of corners(hexPoints(h, 1))) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  return { x: x0 - 1, y: y0 - 1, w: x1 - x0 + 2, h: y1 - y0 + 2 };
}
/** Aynı türün bağlı bileşenleri (altıgen komşuluğu). */
function components(hexes: readonly Offset[], keys: ReadonlySet<string>): Offset[][] {
  const seen = new Set<string>();
  const out: Offset[][] = [];
  for (const h of hexes) {
    if (seen.has(keyOf(h))) continue;
    const comp: Offset[] = [];
    const stack = [h];
    seen.add(keyOf(h));
    while (stack.length) {
      const cur = stack.pop()!;
      comp.push(cur);
      for (const n of neighbors(cur)) if (keys.has(keyOf(n)) && !seen.has(keyOf(n))) { seen.add(keyOf(n)); stack.push(n); }
    }
    out.push(comp);
  }
  return out;
}
const edgeD = (segs: ReadonlyArray<readonly [Pt, Pt]>) => segs.map(([a, b]) => `M${a[0].toFixed(1)},${a[1].toFixed(1)}L${b[0].toFixed(1)},${b[1].toFixed(1)}`).join('');

/** Aynalı döşeme eksenleri: true iki eksen, 'x' / 'y' tek eksen (YUZEY-HEX-2). */
const mirrorAxes = (m: Ayna) => ({ mx: m === true || m === 'x', my: m === true || m === 'y' });

/**
 * Görev YUZEY-HEX-1: zemin türünün doku deseni (dünya koordinatlı, `userSpaceOnUse`); kare başına bir desen. YUZEY-HEX-2:
 * eksen başına ayna (kaynak bir kenarda kesintisiz değilse o eksende aynalı; pikseller aynen) ve üst katman desenleri (`-o<j>`).
 */
function TexturePatterns({ id, tex, hexW, base }: { id: string; tex: SurfaceTexture; hexW: number; base: string }) {
  if (tex.kind === 'dosya') {
    const [cx, cy, cw, ch] = tex.cut ?? [0, 0, 1, 1];
    const tw = hexW * tex.tileHex;
    const th = tex.cut ? (tw * ch) / cw : tw;
    // `cut`: taban karesi şeritten kesit (tex.cut/full); üst katmanlar kare dosya (boy = en).
    const cell = (file: string, fx: number, fy: number, cut: boolean, ph: number) => (
      <g key={`${fx}${fy}`} transform={`translate(${fx < 0 ? 2 * tw : 0} ${fy < 0 ? 2 * ph : 0}) scale(${fx} ${fy})`}>
        {cut && tex.cut && tex.full
          ? <svg x={0} y={0} width={tw} height={ph} viewBox={`${cx} ${cy} ${cw} ${ch}`} preserveAspectRatio="none"><image href={`${base}${file}`} width={tex.full[0]} height={tex.full[1]} /></svg>
          : <image href={`${base}${file}`} x={0} y={0} width={tw} height={ph} preserveAspectRatio="none" />}
      </g>
    );
    const pat = (pid: string, file: string, mirror: Ayna, cut: boolean) => {
      const { mx, my } = mirrorAxes(mirror);
      const ph = cut ? th : tw;
      return (
        <pattern key={pid} id={pid} patternUnits="userSpaceOnUse" width={mx ? 2 * tw : tw} height={my ? 2 * ph : ph}>
          {cell(file, 1, 1, cut, ph)}{mx && cell(file, -1, 1, cut, ph)}{my && cell(file, 1, -1, cut, ph)}{mx && my && cell(file, -1, -1, cut, ph)}
        </pattern>
      );
    };
    return <>
      {tex.frames.map((f, i) => pat(`${id}-${i}`, f, tex.mirror, true))}
      {(tex.overlays ?? []).map((o, j) => pat(`${id}-o${j}`, o.file, o.mirror, false))}
    </>;
  }
  // Görev YUZEY-GAZ-DOKU: gaz parçaları; her parça kendi başına dikişsiz kare doku (aynasız), dünya koordinatlı.
  if (tex.kind === 'parca') {
    const tw = hexW * tex.tileHex;
    return <>{tex.files.map((f, i) => (
      <pattern key={i} id={`${id}-q${i}`} patternUnits="userSpaceOnUse" width={tw} height={tw}>
        <image href={`${base}${f}`} x={0} y={0} width={tw} height={tw} preserveAspectRatio="none" />
      </pattern>
    ))}</>;
  }
  // Geçici desen: türün sprite'ları 3×3 damga ızgarasında; kenar damgaları karşı kenarda aynı (kesintisiz döşeme).
  const P = hexW * tex.tileHex;
  const sz = P * 0.75;
  const spots: Array<[number, number, number]> = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0.5, 0, 1], [0.5, 1, 1], [0, 0.5, 2], [1, 0.5, 2], [0.5, 0.5, 3]];
  return <>{tex.frames.map((names, i) => (
    <pattern key={i} id={`${id}-${i}`} patternUnits="userSpaceOnUse" width={P} height={P}>
      {spots.map(([u, v, cls], n) => {
        const name = names[cls % names.length]!;
        return <image key={n} href={`${base}sprites/${name}.webp`} x={u * P - sz / 2} y={v * P - sz / 2} width={sz} height={sz} transform={`rotate(${cls * 60 + 30} ${u * P} ${v * P})`} />;
      })}
    </pattern>
  ))}</>;
}

type Geo = { hexPoints: LayerProps['hexPoints']; hexCenter: LayerProps['hexCenter']; hexW: number };
/**
 * Görev YUZEY-HEX-2: türün üst doku katmanları için altıgen seçimi ve maske. Katman başına seçilen altıgenlerin bağlı
 * bileşenleri yarım altıgen tüylü maskeyle (`featherRaster`: içe ve dışa `gecis.genislik`/2, gürültülü), bileşen imzasıyla
 * önbellekli (alanlar değişmedikçe yeniden hesap yok); bütün plan da tür imzasıyla önbellekli (yalnız değişen türün planı
 * yeniden kurulur). Maske geçiş maskesinin yarı çözünürlüğünde (yarım altıgen tüylü sönümde fark görünmez; tarama ¼).
 * Tuval yoksa seçili altıgenlerle sert kırpma.
 */
type OverlayItem = { j: number; hexes: Offset[]; mask: MaskImg[] | null; box: { x: number; y: number; w: number; h: number }; fillD: string; clipD: string };
const OVERLAY_CACHE = new Map<string, OverlayItem[]>();
function overlayPlan(kind: string, tex: SurfaceTexture | null, hexes: readonly Offset[], keys: ReadonlySet<string>, geo: Geo, bo: { noise: number; noiseStep: number; scale: number }): OverlayItem[] {
  if (tex?.kind !== 'dosya' || !tex.overlays?.length) return [];
  const sig = `${kind}|${geo.hexW.toFixed(2)}|${bo.scale}|${tex.overlays.map((o) => o.file).join(',')}|${hexes.map(keyOf).sort().join(';')}`;
  const hit = OVERLAY_CACHE.get(sig);
  if (hit) return hit;
  const out = overlayPlanOf(kind, tex, hexes, keys, geo, { ...bo, scale: bo.scale / 2 });
  if (OVERLAY_CACHE.size >= 64) OVERLAY_CACHE.delete(OVERLAY_CACHE.keys().next().value as string);
  OVERLAY_CACHE.set(sig, out);
  return out;
}
function overlayPlanOf(kind: string, tex: Extract<SurfaceTexture, { kind: 'dosya' }>, hexes: readonly Offset[], keys: ReadonlySet<string>, geo: Geo, bo: { noise: number; noiseStep: number; scale: number }): OverlayItem[] {
  const pick = new Map<number, Offset[]>();
  for (const h of hexes) {
    const j = overlayIndexOf(tex, h, keys, neighbors);
    if (j >= 0) (pick.get(j) ?? pick.set(j, []).get(j)!).push(h);
  }
  const half = (SURFACE_BLEND.genislik * geo.hexW) / 2;
  const fo = { inner: half, outer: half, noise: bo.noise * 0.6, noiseStep: bo.noiseStep, scale: bo.scale };
  return [...pick].sort((a, b) => a[0] - b[0]).map(([j, sel]) => {
    const sk = new Set(sel.map(keyOf));
    const outer = sel.flatMap((h) => hexEdges(h, geo).filter((x) => !x.n || !sk.has(keyOf(x.n))).map((x) => ({ a: x.a, b: x.b, own: h, nb: x.n })));
    const imgs = components(sel, sk).map((comp) => {
      const ck = new Set(comp.map(keyOf));
      const sub = outer.filter((x) => ck.has(keyOf(x.own)));
      return cachedMask(compSig(`v:${kind}:${j}`, comp, sub.length.toString(), geo.hexW, bo.scale), () => featherRaster(comp, sub, geo, fo));
    });
    const mask = imgs.length && imgs.every(Boolean) ? (imgs as MaskImg[]) : null;
    const reach = [...sel, ...outer.flatMap((x) => (x.nb ? [x.nb] : []))];
    return { j, hexes: sel, mask, box: boxOf(reach, geo.hexPoints), fillD: hexUnionPath(reach, geo.hexPoints), clipD: hexUnionPath(sel, geo.hexPoints) };
  });
}

/**
 * Görev YUZEY-GAZ-DOKU: gaz parçalarının planı. Her gaz altıgeni tek parça (`gasPieceOf`: iç altıgen yoğun, kenar seyrek);
 * gaza bitişik boş altıgenler ilk gaz komşusunun parçasını alır (gazın dışa taşan yumuşak kenarı dokusuz kalmasın; dış
 * maske keser). Parça başına seçili altıgenlerin bileşenleri tüylü maskeyle (`featherRaster`, içe ve dışa `parcaGecis`/2,
 * gürültüsüz): yalnız başka parçaya bakan kenarlar söner; iki komşu parçanın maskeleri sınırda tamamlayıcı (toplam 1),
 * desen dikişi ve iki desenin üst üste binmesi yok. Tek parça varsa maske yok (düz yol). Tuval yoksa sert kırpma.
 * Plan tür imzasıyla önbellekli.
 */
type PieceItem = { j: number; hexes: Offset[]; mask: MaskImg[] | null; plain: boolean; box: { x: number; y: number; w: number; h: number }; fillD: string; clipD: string };
const PIECE_CACHE = new Map<string, PieceItem[]>();
function gasPiecePlan(kind: string, tex: SurfaceTexture | null, hexes: readonly Offset[], keys: ReadonlySet<string>, geo: Geo, scale: number): PieceItem[] {
  if (tex?.kind !== 'parca') return [];
  const sig = `${kind}|${geo.hexW.toFixed(2)}|${scale}|${tex.files.join(',')}|${hexes.map(keyOf).sort().join(';')}`;
  const hit = PIECE_CACHE.get(sig);
  if (hit) return hit;
  const piece = new Map<string, number>();
  for (const h of hexes) piece.set(keyOf(h), gasPieceOf(tex, h, keys, neighbors));
  const ext: Offset[] = [...hexes];
  for (const h of hexes) for (const n of neighbors(h)) if (!piece.has(keyOf(n))) { piece.set(keyOf(n), piece.get(keyOf(h))!); ext.push(n); }
  const groups = new Map<number, Offset[]>();
  for (const h of ext) { const j = piece.get(keyOf(h))!; (groups.get(j) ?? groups.set(j, []).get(j)!).push(h); }
  const half = (SURFACE_GAS.parcaGecis * geo.hexW) / 2;
  const fo = { inner: half, outer: half, noise: 0, noiseStep: geo.hexW, scale };
  const out = [...groups].sort((a, b) => a[0] - b[0]).map(([j, sel]): PieceItem => {
    if (groups.size === 1) return { j, hexes: sel, mask: null, plain: true, box: boxOf(sel, geo.hexPoints), fillD: hexUnionPath(sel, geo.hexPoints), clipD: hexUnionPath(sel, geo.hexPoints) };
    const sk = new Set(sel.map(keyOf));
    const edges = sel.flatMap((h) => hexEdges(h, geo).filter((x) => x.n && piece.has(keyOf(x.n)) && !sk.has(keyOf(x.n))).map((x) => ({ a: x.a, b: x.b, own: h, nb: x.n! })));
    const imgs = components(sel, sk).map((comp) => {
      const ck = new Set(comp.map(keyOf));
      const sub = edges.filter((x) => ck.has(keyOf(x.own)));
      return cachedMask(compSig(`q:${kind}:${j}`, comp, sub.map((x) => keyOf(x.nb)).sort().join(','), geo.hexW, scale), () => featherRaster(comp, sub, geo, fo));
    });
    const mask = imgs.length && imgs.every(Boolean) ? (imgs as MaskImg[]) : null;
    const reach = [...sel, ...edges.map((x) => x.nb)];
    return { j, hexes: sel, mask, plain: false, box: boxOf(reach, geo.hexPoints), fillD: hexUnionPath(reach, geo.hexPoints), clipD: hexUnionPath(sel, geo.hexPoints) };
  });
  if (PIECE_CACHE.size >= 64) PIECE_CACHE.delete(PIECE_CACHE.keys().next().value as string);
  PIECE_CACHE.set(sig, out);
  return out;
}

type Box = { x: number; y: number; w: number; h: number };
/**
 * Görev GAZ-DALGA: gaz dokusunu taşıyan dikdörtgen ve yavaş hareketi (CSS transform, `src/styles.css` `gaz-*`). Dikdörtgen gazın
 * bütün kutusunu hareket payı kadar taşar (kaydıkça kenarda boşluk kalmaz); maskeler üstteki gruplarda sabit, hareket altıgenin
 * içinde kalır. Gazın bütün parçaları aynı dikdörtgeni, aynı dönüşümü ve aynı fazı görür (faz sayfa saatinden: takılma anına
 * bakmaz; `clock` katmanın çizim saati), parça sınırında desenler birlikte kayar. Adımlı (`TICK_MS`; anahtar kare aralığı başına
 * tık sayısı kadar adım). Buhar (`yuksel`): desen `yukselSn`'de bir karo boyu yukarı kayar (dikişsiz doku: devir sonu başıyla
 * aynı), dış katman yana kıvrılır. `animate` kapalıyken tek sabit kare (dinlenme konumu).
 */
function GasTex({ fill, box, motion, tileHex, hexW, animate, clock }: { fill: string; box: Box; motion: GasMotion | null; tileHex: number; hexW: number; animate: boolean; clock: number }) {
  const period = (motion?.sureSn ?? 0) * 1000;
  const rise = motion?.tip === 'yuksel' ? (motion.yukselSn ?? 0) * 1000 : 0;
  // Faz takılma anında bir kez: katmanın çizim saati (aynı çizimdeki bütün parçalar birebir aynı); sonradan eklenen parça da
  // o anki saatle aynı devre oturur (CSS başlangıcı ≈ çizim anı).
  const [phase] = useState(() => ({ p: period > 0 ? clock % period : 0, r: rise > 0 ? clock % rise : 0 }));
  const gx = (motion?.genlik[0] ?? 0) * hexW, gy = (motion?.genlik[1] ?? 0) * hexW, tile = tileHex * hexW;
  const px = gx + 2, top = gy + 2, bottom = (rise > 0 ? tile : gy) + 2;
  const rect = (cls?: string, style?: CSSProperties) => (
    <rect x={box.x - px} y={box.y - top} width={box.w + 2 * px} height={box.h + top + bottom} fill={fill} className={cls} style={style} />
  );
  if (!animate || !motion || period <= 0) return rect();
  const steps = (ms: number) => `steps(${Math.max(1, Math.round(ms / TICK_MS))})`;
  // Gidip gelen hareket: süre yarım devir, yön alternate (tam devir = sureSn).
  const swing: CSSProperties = {
    ['--gx' as string]: `${gx.toFixed(2)}px`, ['--gy' as string]: `${gy.toFixed(2)}px`, ['--go' as string]: motion.opaklik ?? 1,
    animationDuration: `${period / 2}ms`, animationTimingFunction: steps(period / 2), animationDelay: `${-phase.p}ms`,
  };
  if (motion.tip === 'yuksel') {
    const up: CSSProperties = { ['--gt' as string]: `${tile.toFixed(2)}px`, animationDuration: `${rise}ms`, animationTimingFunction: steps(rise), animationDelay: `${-phase.r}ms` };
    return <g className="gaz-hareket gaz-salin" style={swing}>{rise > 0 ? rect('gaz-hareket gaz-yuksel', up) : rect()}</g>;
  }
  return rect(`gaz-hareket gaz-${motion.tip}`, swing);
}

const stripId = (name: string) => name.replace(/[^a-zA-Z0-9]/g, '');
/**
 * Görev YUZEY-HEX-2: dikey geçiş şeridi deseni (kenar boyunca `seritOran` periyotla döşenir; desen döndürülmüş şerit öğesinin
 * kullanıcı uzayında) ve ortak sönüm maskesi: iki yanda ve iki uçta `seritSonum` payı (yatay × dikey gradyan çarpımı).
 * Görev YUZEY-GECIS-SERITLERI: `ayna: 'y'` şeritte desen iki periyot boyu (üstte görsel, altta dikey aynası: üst↔alt kenarı
 * kesintisiz olmayan şeridin sarma dikişi görünmez; dokuların `ayna: "y"` döşemesiyle aynı yöntem); simetrik şeritlerin
 * maskesi (`-ss`) iki yanda daha geniş `seritSonumSimetrik` sönümüyle (karışık şerit iki yüze yumuşak biner).
 * Görev YUZEY-GECIS-IKI-YUZ: yüz maskesi (`-sf`): bandın yalnız sol (kendi) yarısı; dışta `seritYuzSonum`, ortada
 * `seritYuzGecis` payıyla karşı yüze çapraz sönüm (iki yüzün toplamı ortada ≈ 1).
 */
function StripDefs({ uid, strips, hexW, base }: { uid: string; strips: Array<{ name: string; mirror: Ayna }>; hexW: number; base: string }) {
  const w = hexW * SURFACE_BLEND.seritBoy, h = w * SURFACE_BLEND.seritOran, f = SURFACE_BLEND.seritSonum, fs = SURFACE_BLEND.seritSonumSimetrik;
  const ff = SURFACE_BLEND.seritYuzSonum, fg = SURFACE_BLEND.seritYuzGecis;
  const stops = (k: number) => [<stop key="a" offset={0} stopColor="#000" />, <stop key="b" offset={k} stopColor="#fff" />, <stop key="c" offset={1 - k} stopColor="#fff" />, <stop key="d" offset={1} stopColor="#000" />];
  const mask = (id: string, sx: string) => (
    <mask id={id} maskContentUnits="objectBoundingBox">
      <rect width={1} height={1} fill={`url(#${sx})`} />
      <rect width={1} height={1} fill={`url(#${uid}-sy)`} style={{ mixBlendMode: 'multiply' }} />
    </mask>
  );
  return (
    <defs>
      {strips.map(({ name: n, mirror }) => {
        const my = mirrorAxes(mirror).my;
        return (
          <pattern key={n} id={`${uid}-s-${stripId(n)}`} patternUnits="userSpaceOnUse" x={-w / 2} y={0} width={w} height={my ? 2 * h : h}>
            <image href={`${base}sprites/${n}.webp`} x={0} y={0} width={w} height={h} preserveAspectRatio="none" />
            {my && <image href={`${base}sprites/${n}.webp`} x={0} y={0} width={w} height={h} preserveAspectRatio="none" transform={`matrix(1 0 0 -1 0 ${2 * h})`} />}
          </pattern>
        );
      })}
      <linearGradient id={`${uid}-sx`} x1={0} y1={0} x2={1} y2={0}>{stops(f)}</linearGradient>
      <linearGradient id={`${uid}-sxs`} x1={0} y1={0} x2={1} y2={0}>{stops(fs)}</linearGradient>
      <linearGradient id={`${uid}-sxf`} x1={0} y1={0} x2={1} y2={0}>
        <stop offset={0} stopColor="#000" /><stop offset={ff} stopColor="#fff" /><stop offset={0.5 - fg} stopColor="#fff" /><stop offset={0.5 + fg} stopColor="#000" />
      </linearGradient>
      <linearGradient id={`${uid}-sy`} x1={0} y1={0} x2={0} y2={1}>{stops(f)}</linearGradient>
      {mask(`${uid}-sm`, `${uid}-sx`)}
      {mask(`${uid}-ss`, `${uid}-sxs`)}
      {mask(`${uid}-sf`, `${uid}-sxf`)}
    </defs>
  );
}

/** Görev YUZEY-HEX-1: işaret karosu (A tarzı): sprite varsa 128×111 karo, yoksa şerit desenli, bevelli yer tutucu. */
function MarkTiles({ uid, kind, hexes, look, hexW, base, hexPoints, hexCenter, animate }: { uid: string; kind: string; hexes: readonly Offset[]; look: ZoneLook; hexW: number; base: string; hexPoints: LayerProps['hexPoints']; hexCenter: LayerProps['hexCenter']; animate: boolean }) {
  const st = look.style;
  const sprite = look.patches[0]?.name ?? null;
  const w = hexW * SURFACE_MARK.olcek, h = w * SURFACE_MARK.karoOran;
  const anim = animate && st.anim !== 'yok' ? ` anim-${st.anim}` : '';
  return (
    <g className={`surface-zone surface-mark kind-${kind}`} data-kind={kind} data-layer="isaret">
      {!sprite && (
        <defs>
          <pattern id={`${uid}-serit`} patternUnits="userSpaceOnUse" width={hexW * 0.36} height={hexW * 0.36} patternTransform="rotate(45)">
            <rect width={hexW * 0.36} height={hexW * 0.36} fill={st.renk} /><rect width={hexW * 0.16} height={hexW * 0.36} fill={st.kenar} />
          </pattern>
          <linearGradient id={`${uid}-bevel`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity={0.55} /><stop offset="0.5" stopColor="#fff" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.55} />
          </linearGradient>
        </defs>
      )}
      <g className={`surface-fill${anim}`} style={{ ['--surf-lo' as string]: SURFACE_ANIM.nabizDusuk, animationDuration: `${SURFACE_ANIM.sureTik * TICK_MS}ms` }}>
        {hexes.map((hx) => {
          const c = hexCenter(hx);
          if (sprite) return <image key={keyOf(hx)} href={`${base}sprites/${sprite}.webp`} x={c.x - w / 2} y={c.y - h / 2} width={w} height={h} />;
          return (
            <g key={keyOf(hx)}>
              <polygon points={hexPoints(hx, SURFACE_MARK.olcek)} fill={`url(#${uid}-serit)`} fillOpacity={st.dolguOpak} />
              <polygon points={hexPoints(hx, SURFACE_MARK.olcek - SURFACE_MARK.bevel / 2)} fill="none" stroke={`url(#${uid}-bevel)`} strokeWidth={hexW * SURFACE_MARK.bevel / 2} />
              <polygon points={hexPoints(hx, SURFACE_MARK.olcek)} fill="none" stroke={st.kenar} strokeOpacity={st.kenarOpak} strokeWidth={st.kenarKalinlik} />
            </g>
          );
        })}
      </g>
    </g>
  );
}

/**
 * Görev YUZEY-ASIT: göl yüzeyi. Tek altıgen de bitişik küme de aynı yöntemle tek şekildir: dışta yumuşak yanık izi (üst üste
 * soluk çizgiler; filtre yok), sıvı (türün kesintisiz dokusu ve üst katmanı, seyrek kabarcıklar) ve kıyıda yumuşak parlak
 * çizgi. Başka yüzeyle komşu kenar da dış sınırdır.
 */
function Lake({ uid, kind, ids, look, comps, overlays, hexW, base, animate }: { uid: string; kind: string; ids: string[]; look: ZoneLook; comps: LakeComp[]; overlays: OverlayItem[]; hexW: number; base: string; animate: boolean }) {
  const l = look.lake!, st = look.style;
  const tex = look.texture?.kind === 'dosya' ? look.texture : null;
  const pulse = animate && st.anim === 'nabiz';
  return (
    <g className={`surface-zone surface-lake kind-${kind}`} data-zone={ids.join(' ')} data-kind={kind} data-lake="">
      <defs>
        {tex && <TexturePatterns id={`${uid}-p`} tex={tex} hexW={hexW} base={base} />}
        <radialGradient id={`${uid}-kabarcik`}>
          <stop offset="0" stopColor={l.kabarcik} stopOpacity={0.1} /><stop offset="0.6" stopColor={l.kabarcik} stopOpacity={0.3} />
          <stop offset="0.82" stopColor={l.kabarcik} stopOpacity={0.75} /><stop offset="1" stopColor={l.kabarcik} stopOpacity={0} />
        </radialGradient>
        {overlays.map((o) => (o.mask
          ? <mask key={o.j} id={`${uid}-v-${o.j}`} maskUnits="userSpaceOnUse" x={o.box.x} y={o.box.y} width={o.box.w} height={o.box.h}>{o.mask.map((m, i) => <image key={i} href={m.url} x={m.x} y={m.y} width={m.w} height={m.h} preserveAspectRatio="none" />)}</mask>
          : <clipPath key={o.j} id={`${uid}-v-${o.j}`}><path d={o.clipD} /></clipPath>))}
      </defs>
      {comps.map((c) => {
        const h = c.hexes[0]!;
        const clip = `${uid}-c-${h.col}-${h.row}`;
        return (
          <g key={keyOf(h)} data-body="">
            <clipPath id={clip}><path d={c.shape.d} /></clipPath>
            <g fill="none" stroke={l.iz} strokeLinejoin="round">
              {LAKE_SCORCH.map(([w, a]) => <path key={w} d={c.shape.d} strokeWidth={hexW * w} strokeOpacity={a} />)}
            </g>
            <path d={c.shape.d} fill={st.renk} />
            <g clipPath={`url(#${clip})`}>
              <g className={pulse ? 'surface-fill anim-nabiz' : undefined} style={pulse ? { ['--surf-lo' as string]: SURFACE_ANIM.nabizDusuk, animationDuration: `${SURFACE_ANIM.sureTik * TICK_MS}ms` } : undefined}>
                {tex && <path d={c.shape.d} fill={`url(#${uid}-p-0)`} opacity={st.dokuOpak} />}
                {tex && overlays.map((o) => (
                  <path key={o.j} d={c.shape.d} fill={`url(#${uid}-p-o${o.j})`} opacity={st.dokuOpak} mask={o.mask ? `url(#${uid}-v-${o.j})` : undefined} clipPath={o.mask ? undefined : `url(#${uid}-v-${o.j})`} />
                ))}
              </g>
              {c.bubbles.map((b, i) => (
                <g key={i} data-bubble="">
                  <circle cx={b.x} cy={b.y} r={b.r} fill={`url(#${uid}-kabarcik)`} />
                  <circle cx={b.x - b.r * 0.3} cy={b.y - b.r * 0.35} r={b.r * 0.2} fill={l.kabarcik} fillOpacity={0.8} />
                </g>
              ))}
            </g>
            <path d={c.shape.d} fill="none" stroke={l.isik} strokeWidth={hexW * 0.04} strokeOpacity={0.35} strokeLinejoin="round" />
            <path d={c.shape.line} fill={l.isik} fillOpacity={0.9} fillRule="evenodd" />
          </g>
        );
      })}
    </g>
  );
}
type LakeComp = { hexes: Offset[]; shape: ReturnType<typeof lakeShape>; bubbles: ReturnType<typeof lakeBubbles> };
/** Yanık izi: [çizgi eni (hexW katı), saydamlık]; dıştan içe koyulaşır, kenarı zemine yumuşakça karışır. */
const LAKE_SCORCH: Array<[number, number]> = [[0.26, 0.07], [0.21, 0.09], [0.16, 0.12], [0.11, 0.16], [0.07, 0.22]];

/**
 * Görev YUZEY-HEX-1 (Aşama 1; YUZEY-HEX-PLAN B + işaret A): üç katman.
 * 1) Zemin (su, buz, yağ, gres, alev, ağ): tür başına tek dolgu, dünya koordinatlı kesintisiz doku deseni (`<pattern
 *    patternUnits="userSpaceOnUse">`; doku `data/sprite-esleme.json` zones `doku`, yoksa türün sprite'larından geçici desen),
 *    aynı türdeki komşular tek yüzey; kenar çizgisi yalnız boş zemine bakan dış sınırda; başka zemin türüyle sınırda yarım
 *    altıgen genişliğinde gürültülü geçiş (statik maske: alanlar değişince tuvale bir kez çizilir, bitmap gösterilir;
 *    tuvalsiz ortamda sert sınır). Özel geçiş şeridi (`gecis.seritler`) sprite'ı varsa kenara bindirilir.
 * 2) Gaz (sis, buhar, zehir): zeminin üstünde, kendi sahipliğiyle; yumuşak kenarlı taban maskesi + kayan yamalar (organik).
 *    Görev YUZEY-GAZ-DOKU: doku parçaları varsa yamalar yerine saydam gaz dokusu, altıgen başına tek parça (kenar seyrek, iç
 *    yoğun), komşu parçalar çapraz söner (`gasPiecePlan`); taban maskesi bütün gazı (renk + doku) yumuşak keser.
 * 3) İşaret (warning): altıgen başına çerçeveli karo (A tarzı).
 * Altıgen başına tek tür katman içinde (`surfaceOwners`). Animasyon CSS, adımlı (ortak TICK_MS); `animate` kapalıyken statik.
 */
export function SurfaceLayer({ items, visible, animate, hexW, base, hexPoints, hexCenter }: LayerProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  // GAZ-DALGA: gaz hareketinin faz saati (bu çizimin anı; yalnız yeni takılan dokular okur).
  const clock = typeof performance === 'undefined' ? 0 : performance.now();
  const sig = items.map((it) => `${it.id}:${it.look.kind}:${it.hexes.map(keyOf).join(';')}`).join('|');
  const plan = useMemo(() => {
    const geo = { hexPoints, hexCenter, hexW };
    const byLayer = (layer: string) => items.filter((it) => it.look.layer === layer);
    // Katman içinde sahiplik; tür başına birleştirilir (aynı türün alanları tek yüzey).
    const group = (list: readonly SurfaceItem[]) => {
      const owner = surfaceOwners(list.map((it) => ({ id: it.id, kind: it.look.kind, hexes: it.hexes })));
      const kinds = new Map<string, { look: ZoneLook; ids: string[]; hexes: Offset[]; keys: Set<string> }>();
      for (const it of list) {
        const mine = it.hexes.filter((h) => owner.get(keyOf(h)) === it.id);
        if (!mine.length) continue;
        const g = kinds.get(it.look.kind) ?? kinds.set(it.look.kind, { look: it.look, ids: [], hexes: [], keys: new Set() }).get(it.look.kind)!;
        g.ids.push(it.id);
        for (const h of mine) if (!g.keys.has(keyOf(h))) { g.keys.add(keyOf(h)); g.hexes.push(h); }
      }
      return kinds;
    };
    const ground = group(byLayer('zemin'));
    // Görev YUZEY-ASIT: göl türleri geçiş maskesine ve şeritlere girmez (komşu yüzey onlar için dış sınır), ayrı çizilir.
    const lakes = [...ground].filter(([, g]) => g.look.lake).map(([k, g]) => {
      ground.delete(k);
      const l = g.look.lake!;
      const comps: LakeComp[] = components(g.hexes, g.keys).map((comp) => ({ hexes: comp, shape: lakeShape(comp, geo, { yumusat: l.yumusat, dalga: l.kivrim, cizgi: l.cizgi }), bubbles: lakeBubbles(comp, geo) }));
      return { kind: k, ids: g.ids, look: g.look, comps, overlays: overlayPlan(k, g.look.texture, g.hexes, g.keys, geo, blendOpts(geo, SURFACE_BLEND)) };
    });
    const order = [...ground.keys()].sort((a, b) => priorityOf(b) - priorityOf(a));
    const edges = groundEdges(new Map([...ground].map(([k, g]) => [k, g.hexes])), order, geo);
    const bo = blendOpts(geo, SURFACE_BLEND);
    const groundOut = order.map((k) => {
      const g = ground.get(k)!;
      const e = edges.get(k)!;
      // Bağlı bileşen başına maske: yalnız başka zemin türüne değen leke rasterlanır (dağınık lekelerde küçük tuval);
      // değmeyen lekeler maskede düz beyaz yol. Tuval yoksa hiç maske yok (sert sınır).
      const parts = components(g.hexes, g.keys).map((comp) => {
        const ck = new Set(comp.map(keyOf));
        const sub = { outer: [], over: e.over.filter((x) => ck.has(keyOf(x.own))), under: e.under.filter((x) => ck.has(keyOf(x.own))) };
        const extra = [...sub.over.map((x) => `o${keyOf(x.nb)}`), ...sub.under.map((x) => `u${keyOf(x.nb)}`)].sort().join(',');
        return { comp, img: sub.over.length || sub.under.length ? cachedMask(compSig(`z:${k}`, comp, extra, hexW, bo.scale), () => blendRaster(comp, sub, geo, bo)) : null };
      });
      const imgs = parts.flatMap((x) => (x.img ? [x.img] : []));
      const mask = imgs.length ? { imgs, plainD: hexUnionPath(parts.filter((x) => !x.img).flatMap((x) => x.comp), hexPoints) } : null;
      const reach = mask ? [...g.hexes, ...[...e.over, ...e.under].map((x) => x.nb)] : g.hexes;
      return { kind: k, ...g, edges: e, mask, box: mask ? boxOf(reach, hexPoints) : null, fillD: hexUnionPath(reach, hexPoints), overlays: overlayPlan(k, g.look.texture, g.hexes, g.keys, geo, bo) };
    });
    // Özel geçiş şeritleri: her ortak kenar bir kez (üstteki türün `over` kenarından). YUZEY-HEX-2: dikey şerit (sol = çiftin
    // ilk türü, sağ = ikincisi), boyu kenar boyunca döşenir. YUZEY-GECIS-SERITLERI: yerel x ekseni kenarın sahibinden komşuya
    // döner; sahip çiftin ikinci türüyse şerit yatay çevrilir (`flip`: sol yüz yine ilk türün altıgeninde); simetrik şerit çevrilmez.
    // YUZEY-GECIS-IKI-YUZ: iki yüzlü çiftte kenar başına iki şerit: sahibin yüzü (çevrilmez) ve komşunun yüzü (çevrilir; görselin
    // sol kenarı yine kendi altıgeninin iç tarafında), ikisi de yüz maskesiyle (`face`) bandın kendi yarısında.
    const strips = groundOut.flatMap((g) => g.edges.over.flatMap((e) => {
      const s = transitionStrip(g.kind, e.nbKind);
      if (!s) return [];
      const mx = (e.a[0] + e.b[0]) / 2, my = (e.a[1] + e.b[1]) / 2;
      const from = hexCenter(e.own), to = hexCenter(e.nb);
      const ang = (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI;
      const base = { mirror: s.mirror, symmetric: s.symmetric, mx, my, ang, len: Math.hypot(e.b[0] - e.a[0], e.b[1] - e.a[1]), hexes: [e.own, e.nb] };
      const k = `${keyOf(e.own)}>${keyOf(e.nb)}`;
      if (s.faces) return [{ ...base, key: `${k}:a`, name: s.faces.own, flip: false, face: true }, { ...base, key: `${k}:b`, name: s.faces.nb, flip: true, face: true }];
      return [{ ...base, key: k, name: s.name, flip: s.flip, face: false }];
    }));
    const gas = [...group(byLayer('gaz'))].sort((a, b) => priorityOf(b[0]) - priorityOf(a[0])).map(([k, g]) => {
      const outer = g.hexes.flatMap((h) => hexEdges(h, geo).filter((x) => !x.n || !g.keys.has(keyOf(x.n))).map((x) => ({ a: x.a, b: x.b, own: h, nb: x.n })));
      const fo = { inner: SURFACE_GAS.kenarIc * hexW, outer: SURFACE_GAS.kenarDis * hexW, noise: bo.noise * 0.6, noiseStep: bo.noiseStep, scale: bo.scale };
      // Bileşen başına (dağınık bulutlarda küçük tuval); biri bile çizilemezse maske yok, kırpma yedeği.
      const imgs = components(g.hexes, g.keys).map((comp) => {
        const ck = new Set(comp.map(keyOf));
        const sub = outer.filter((x) => ck.has(keyOf(x.own)));
        return cachedMask(compSig(`g:${k}`, comp, sub.length.toString(), hexW, bo.scale), () => featherRaster(comp, sub, geo, fo));
      });
      const mask = imgs.length && imgs.every(Boolean) ? (imgs as MaskImg[]) : null;
      const edgeHex = new Set(outer.map((x) => keyOf(x.own)));
      const reach = mask ? [...g.hexes, ...outer.flatMap((x) => (x.nb ? [x.nb] : []))] : g.hexes;
      return { kind: k, ...g, mask, edgeHex, box: mask ? boxOf(reach, hexPoints) : null, tbox: boxOf(reach, hexPoints), fillD: hexUnionPath(reach, hexPoints), pieces: gasPiecePlan(k, g.look.texture, g.hexes, g.keys, geo, bo.scale / 2) };
    });
    const marks = [...group(byLayer('isaret'))].map(([k, g]) => ({ kind: k, ...g }));
    const allGround = hexUnionPath(groundOut.flatMap((g) => g.hexes), hexPoints);
    return { groundOut, strips, gas, marks, allGround, lakes };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig, hexW]);
  const vis = (h: Offset) => !visible || visible.has(keyOf(h));
  const lo = (anim: string) => (anim === 'titrek' ? SURFACE_ANIM.titrekDusuk : SURFACE_ANIM.nabizDusuk);
  const animStyle = (anim: string) => ({ ['--surf-lo' as string]: lo(anim), animationDuration: `${SURFACE_ANIM.sureTik * TICK_MS}ms` });
  return (
    <g className="sprite-layer surface-layer" aria-hidden="true">
      {plan.groundOut.length > 0 && (
        <g className="surface-ground" data-layer="zemin">
          <defs>
            {plan.groundOut.map((g) => g.look.texture && <TexturePatterns key={g.kind} id={`${uid}-p-${g.kind}`} tex={g.look.texture} hexW={hexW} base={base} />)}
            <clipPath id={`${uid}-zemin`}><path d={plan.allGround} /></clipPath>
          </defs>
          {plan.groundOut.map((g) => {
            const st = g.look.style;
            // Parça dokusu (YUZEY-GAZ-DOKU) yalnız gazda; zeminde sayılmaz.
            const tex = g.look.texture?.kind === 'parca' ? null : g.look.texture;
            const frames = tex ? (animate && st.anim === 'titrek' ? tex.frames.length : 1) : 0;
            const anim = animate && st.anim === 'nabiz' ? ' anim-nabiz' : '';
            const body = (
              <>
                <path d={g.fillD} fill={st.renk} fillOpacity={st.dolguOpak} />
                {frames === 1 && <path d={g.fillD} fill={`url(#${uid}-p-${g.kind}-0)`} opacity={st.dokuOpak} />}
                {frames > 1 && (
                  <g className="sprite-zone" opacity={st.dokuOpak}>
                    {Array.from({ length: frames }, (_, i) => <path key={i} d={g.fillD} fill={`url(#${uid}-p-${g.kind}-${i})`} className={`cyc cyc${frames}`} style={{ animationDelay: `${i * TICK_MS}ms` }} />)}
                  </g>
                )}
                {frames > 0 && g.overlays.map((o) => {
                  // Üst katman: seçili altıgenlerde yarım altıgen tüylü maske (tuvalsiz ortamda sert kırpma). Alev: katmanlar
                  // ayrı fazda titrer (kare döngüsü yerine; taban sabit).
                  const flick = animate && st.anim === 'titrek';
                  const mid = `${uid}-v-${g.kind}-${o.j}`;
                  return (
                    <g key={o.j} data-overlay={o.j} mask={o.mask ? `url(#${mid})` : undefined} clipPath={o.mask ? undefined : `url(#${mid})`}>
                      {o.mask
                        ? <mask id={mid} maskUnits="userSpaceOnUse" x={o.box.x} y={o.box.y} width={o.box.w} height={o.box.h}>{o.mask.map((m, i) => <image key={i} href={m.url} x={m.x} y={m.y} width={m.w} height={m.h} preserveAspectRatio="none" />)}</mask>
                        : <clipPath id={mid}><path d={o.clipD} /></clipPath>}
                      <path d={o.mask ? o.fillD : o.clipD} fill={`url(#${uid}-p-${g.kind}-o${o.j})`} opacity={st.dokuOpak}
                        className={flick ? 'surface-fill anim-titrek' : undefined} style={flick ? { ...animStyle(st.anim), animationDelay: `${-(o.j + 1) * 5 * TICK_MS}ms` } : undefined} />
                    </g>
                  );
                })}
              </>
            );
            return (
              <g key={g.kind} className={`surface-zone kind-${g.kind}`} data-zone={g.ids.join(' ')} data-kind={g.kind} data-blend={g.mask ? 'mask' : 'none'}
                style={st.karisim !== 'normal' ? { mixBlendMode: st.karisim as CSSProperties['mixBlendMode'] } : undefined}>
                {g.mask && g.box && <mask id={`${uid}-m-${g.kind}`} maskUnits="userSpaceOnUse" x={g.box.x} y={g.box.y} width={g.box.w} height={g.box.h}>
                  {g.mask.plainD && <path d={g.mask.plainD} fill="#fff" />}
                  {g.mask.imgs.map((m, i) => <image key={i} href={m.url} x={m.x} y={m.y} width={m.w} height={m.h} preserveAspectRatio="none" />)}
                </mask>}
                <g className={`surface-fill${anim}`} mask={g.mask ? `url(#${uid}-m-${g.kind})` : undefined} style={anim ? animStyle(st.anim) : undefined}>{body}</g>
              </g>
            );
          })}
          {plan.strips.some((s) => s.hexes.some(vis)) && (
            <g className="surface-strips" clipPath={`url(#${uid}-zemin)`}>
              <StripDefs uid={uid} strips={[...new Map(plan.strips.map((s) => [s.name, { name: s.name, mirror: s.mirror }])).values()]} hexW={hexW} base={base} />
              {plan.strips.filter((s) => s.hexes.some(vis)).map((s) => {
                const w = hexW * SURFACE_BLEND.seritBoy, h = s.len * SURFACE_BLEND.seritEn;
                return (
                  <g key={s.key} transform={`translate(${s.mx.toFixed(1)} ${s.my.toFixed(1)}) rotate(${s.ang.toFixed(1)})${s.flip ? ' scale(-1 1)' : ''}`} data-strip={s.name} data-face={s.face ? (s.flip ? 'nb' : 'own') : undefined}>
                    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={`url(#${uid}-s-${stripId(s.name)})`} mask={`url(#${uid}-${s.face ? 'sf' : s.symmetric ? 'ss' : 'sm'})`} />
                  </g>
                );
              })}
            </g>
          )}
          <g className="surface-edges" clipPath={`url(#${uid}-zemin)`}>
            {plan.groundOut.map((g) => g.edges.outer.length > 0 && (
              <path key={g.kind} d={edgeD(g.edges.outer)} fill="none" stroke={g.look.style.kenar} strokeOpacity={g.look.style.kenarOpak} strokeWidth={g.look.style.kenarKalinlik * 2} strokeLinecap="round" className="surface-edge" />
            ))}
          </g>
        </g>
      )}
      {plan.lakes.map((g) => (
        <Lake key={g.kind} uid={`${uid}-l-${g.kind}`} kind={g.kind} ids={g.ids} look={g.look} comps={g.comps.filter((c) => c.hexes.some(vis))} overlays={g.overlays} hexW={hexW} base={base} animate={animate} />
      ))}
      {plan.gas.length > 0 && (
        <g className="surface-gas" data-layer="gaz">
          {plan.gas.map((g, i) => {
            const st = g.look.style;
            const clipId = `${uid}-g${i}`;
            const w = hexW * g.look.scale;
            const pieces = st.dokuOpak > 0 ? g.pieces.filter((p) => p.hexes.some(vis)) : [];
            const patches = st.dokuOpak > 0 && !g.pieces.length ? g.look.patches.filter((p) => g.keys.has(keyOf(p.hex)) && vis(p.hex)) : [];
            const anim = animate && st.anim !== 'yok' ? ` anim-${st.anim}` : '';
            const gm = g.mask ? `url(#${clipId})` : undefined, gc = g.mask ? undefined : `url(#${clipId})`;
            return (
              <g key={g.kind} className={`surface-zone kind-${g.kind}`} data-zone={g.ids.join(' ')} data-kind={g.kind} data-blend={g.mask ? 'mask' : 'clip'}
                style={st.karisim !== 'normal' ? { mixBlendMode: st.karisim as CSSProperties['mixBlendMode'] } : undefined}>
                {g.mask && g.box
                  ? <mask id={clipId} maskUnits="userSpaceOnUse" x={g.box.x} y={g.box.y} width={g.box.w} height={g.box.h}>{g.mask.map((m, j) => <image key={j} href={m.url} x={m.x} y={m.y} width={m.w} height={m.h} preserveAspectRatio="none" />)}</mask>
                  : <clipPath id={clipId}><path d={g.fillD} /></clipPath>}
                {g.pieces.length > 0
                  ? (
                    // YUZEY-GAZ-DOKU: taban rengi + doku parçaları birlikte gazın yumuşak taban maskesinde; nabız bütün gazda.
                    <g className={`surface-fill${anim}`} mask={gm} clipPath={gc} style={animStyle(st.anim)} data-gas="doku">
                      <defs>{g.look.texture && <TexturePatterns id={`${uid}-gp-${g.kind}`} tex={g.look.texture} hexW={hexW} base={base} />}</defs>
                      <path d={g.fillD} fill={st.renk} fillOpacity={st.dolguOpak} />
                      <g opacity={st.dokuOpak}>
                        {pieces.map((p) => {
                          const pid = `${uid}-gq-${g.kind}-${p.j}`;
                          const fill = `url(#${uid}-gp-${g.kind}-q${p.j})`;
                          // GAZ-DALGA: desen gazın ortak dikdörtgeninde kayar; parça maskesi (ya da gazın maskesi) sabit.
                          const tex = <GasTex fill={fill} box={g.tbox} motion={gasMotionOf(g.kind)} tileHex={g.look.texture?.tileHex ?? 1} hexW={hexW} animate={animate} clock={clock} />;
                          if (p.plain) return <g key={p.j} data-piece={p.j}>{tex}</g>;
                          return (
                            <g key={p.j} data-piece={p.j} mask={p.mask ? `url(#${pid})` : undefined} clipPath={p.mask ? undefined : `url(#${pid})`}>
                              {p.mask
                                ? <mask id={pid} maskUnits="userSpaceOnUse" x={p.box.x} y={p.box.y} width={p.box.w} height={p.box.h}>{p.mask.map((m, i) => <image key={i} href={m.url} x={m.x} y={m.y} width={m.w} height={m.h} preserveAspectRatio="none" />)}</mask>
                                : <clipPath id={pid}><path d={p.clipD} /></clipPath>}
                              {tex}
                            </g>
                          );
                        })}
                      </g>
                    </g>
                  )
                  : <path d={g.fillD} fill={st.renk} fillOpacity={st.dolguOpak} className={`surface-fill${anim}`} mask={gm} clipPath={gc} style={animStyle(st.anim)} />}
                {patches.length > 0 && (
                  <g className={`sprite-zone${g.look.soft ? ' soft' : ''} kind-${g.kind}`} opacity={st.dokuOpak}>
                    {patches.map((p) => <Patch key={keyOf(p.hex)} p={p} w={w} hexW={hexW} base={base} animate={animate} c={hexCenter(p.hex)} edge={g.edgeHex.has(keyOf(p.hex)) ? 'empty' : 'none'} />)}
                  </g>
                )}
              </g>
            );
          })}
        </g>
      )}
      {plan.marks.map((g, i) => <MarkTiles key={g.kind} uid={`${uid}-i${i}`} kind={g.kind} hexes={g.hexes.filter(vis)} look={g.look} hexW={hexW} base={base} hexPoints={hexPoints} hexCenter={hexCenter} animate={animate} />)}
    </g>
  );
}

/** Tek seferlik patlama: 0,3 → 1,2 ölçek, sönerek (`ms`). */
export function SpriteBurst({ at, name, w, ms, bekle, base, hexCenter }: { at: Offset; name: string; w: number; ms: number; /** Zarlar dönerken bekleme (ms); o sırada görünmez. */ bekle: number; base: string; hexCenter: (h: Offset) => { x: number; y: number } }) {
  const c = hexCenter(at);
  return (
    <g transform={`translate(${c.x} ${c.y})`} className="sprite-burst-wrap" aria-hidden="true">
      <image href={`${base}sprites/${name}.webp`} x={-w / 2} y={-w / 2} width={w} height={w} className="sprite sprite-burst" style={{ animation: `sz-burst ${ms}ms ease-out ${bekle}ms forwards, fx-appear 1ms step-end ${bekle}ms backwards` }} />
    </g>
  );
}
