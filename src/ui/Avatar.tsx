/**
 * Avatar: `public/` altındaki görsel varsa o, yoksa ırk rengi zemin üstünde kısa yazı (yer
 * tutucu). Görselin varlığı tarayıcıda yüklenerek anlaşılır ve önbelleğe alınır; böylece
 * dosya adı kuralına uyan bir görsel eklenince kod değişmeden görünür.
 */
import { useContext, useEffect, useState, type CSSProperties } from 'react';
import { FOOT_FRAC, TOKEN_SPACE, lineageLook, placementBounds, placementTransform, wingBox, wingPlacements, type WingLayerSpec, type WingPalet, type WingRoot } from './lineageLook';
import { LookContext } from './lookContext';
import { wingRoot } from './wingRoot';
import { crownBox, crownSpec, type CrownSpec } from './haloCrown';
import { StarCrownLayer, StarCrownShape } from './StarCrown';
import { useWingAnim } from './wingAnim';
import { WingFilterDefs } from './WingFilter';
import { ownWingToken, wingFilterId } from './lineageLook';
import type { Avatar as AvatarData } from '../battle';
import type { TintSpec } from '../battle/types';
import { fallbackFilterFor, tintedReady, tintedUrl } from './tint';
import { naturalLeft } from './tokenMirror';
import { softStyle } from './yumusakJeton';
import { figureRect, type BossFigure } from './figureRect';
import { badgeFit, fitCss } from './badgeFit';
import { knownHull, measureHull, tryHull } from './badgeHull';
import { useWingData } from './wingData';

/**
 * Görev K8b: soy rengi varsa görselin boyalı kopyası (hazır olana dek asıl görsel). Yalnızca karakter jetonları
 * (`characters/`) boyanır; yedek yollar ve baş harfler olduğu gibi.
 */
export function useTinted(src: string | null, tint: TintSpec | undefined): string | null {
  const [, rerender] = useState(0);
  const url = src ? assetSrc(src) : null;
  const active = !!url && !!tint && /(^|\/)characters\//.test(src ?? '');
  const ready = active ? tintedReady(url as string, tint as TintSpec) : undefined;
  useEffect(() => {
    if (!active || ready !== undefined) return;
    let alive = true;
    void tintedUrl(url as string, tint as TintSpec).then(() => { if (alive) rerender((n) => n + 1); });
    return () => { alive = false; };
  }, [active, ready, url, tint]);
  return active ? ready ?? url : url;
}

const BASE = import.meta.env.BASE_URL;
/** Kuyruk 18 H10: özel canavarın yerel görseli data URL (taban yolu eklenmez). */
export const assetSrc = (s: string) => (s.startsWith('data:') ? s : `${BASE}${s}`);
/**
 * GORSEL-DUZELTME: çizilen jeton boyanamadıysa (maske yok) soyun yedek CSS filtresi; karar `tint.ts` `fallbackFilterFor`, değer
 * `lineageLook.ts` `tintFallbackFilter` (veriden). Boya sonucu gelince (`useTinted` yeniden çizer) okunur.
 */
const tintFallbackOf = (src: string | null, avatar: AvatarData): string =>
  src && avatar.tint && /(^|\/)characters\//.test(src) ? fallbackFilterFor(assetSrc(src), avatar.tint, avatar.look) : '';
const cache = new Map<string, boolean>();

export const avatarUrl = (a: AvatarData) => assetSrc(a.src);

/**
 * Yedek zinciri: yüklenebilen ilk görsel (bilinenlerden), denenecek sıradaki (bilinmiyorsa) ya da
 * hiçbiri (baş harfli yer tutucu). Saf fonksiyon: `known` görsel → yüklenebildi mi.
 */
export function pickImage(srcs: string[], known: ReadonlyMap<string, boolean>): { src: string | null; pending: string | null } {
  for (const s of srcs) {
    const k = known.get(s);
    if (k === true) return { src: s, pending: null };
    if (k === undefined) return { src: null, pending: s };
  }
  return { src: null, pending: null };
}

/** Zincirdeki ilk yüklenebilen görsel; yalnızca gösterilen avatarlar yüklenir (tembel). */
export function useImageChain(srcs: string[]): string | null {
  const [, rerender] = useState(0);
  const { src, pending } = pickImage(srcs, cache);
  useEffect(() => {
    if (!pending) return;
    let alive = true;
    const img = new Image();
    const done = (ok: boolean) => { cache.set(pending, ok); if (alive) rerender((n) => n + 1); };
    img.onload = () => done(true);
    img.onerror = () => done(false);
    img.src = assetSrc(pending);
    return () => { alive = false; };
  }, [pending]);
  return src;
}

const chainOf = (a: AvatarData, asleep = false) => [...(asleep && a.asleepSrc ? [a.asleepSrc] : []), a.src, ...(a.fallbacks ?? [])];

/** Küçük rozetlerde karakter jetonunun 96 px kopyası (`public/characters/kucuk/`, `npm run karakter-kucuk`; bineğinki `public/binek/kucuk/`). */
export function thumbOf(src: string): string | null {
  const m = /^(characters|binek)\/([^/]+\.webp)$/.exec(src);
  return m ? `${m[1]}/kucuk/${m[2]}` : null;
}

/** Rozetin yedek zinciri: küçükse önce küçük kopya, sonra asıl görsel ve eski yollar. */
export function badgeChain(a: AvatarData, size: number): string[] {
  const thumb = size <= SMALL ? thumbOf(a.src) : null;
  return [...(thumb ? [thumb] : []), ...chainOf(a)];
}

/** Bu boya kadar (CSS px) rozet küçük kopyayı kullanır (96 px = 2× yoğunluk). */
const SMALL = 48;

/** Görselleri boşta önceden indirir (sonra gösterilecek rozetler önbellekten anında açılır). */
export function preloadImages(srcs: string[]): void {
  const todo = srcs.filter((s) => !cache.has(s) && !preloading.has(s));
  if (todo.length === 0 || typeof Image === 'undefined') return;
  const start = () => {
    for (const s of todo) {
      preloading.add(s);
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => cache.set(s, true);
      img.onerror = () => { preloading.delete(s); };
      img.src = assetSrc(s);
    }
  };
  const idle = (window as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
  if (idle) idle(start, { timeout: 1500 }); else window.setTimeout(start, 200);
}
const preloading = new Set<string>();

/**
 * ROZET-CERCEVE-KIRPMA: rozetin sığdırma CSS'i (`badgeFit.ts`): kemer kırpması her zaman, gerekirse ölçek + kaydırma. Zarf bilinmiyorsa
 * (görsel henüz ölçülmedi, test ortamı) yalnız kemer. Görsel yolu, boy, oran ve ayna başına önbellek.
 */
const fitCache = new Map<string, { fit?: string; clip: string }>();
function badgeFitCss(src: string, size: number, sx: number, sy: number, mirror: 1 | -1, measured: boolean): { fit?: string; clip: string } {
  const hull = knownHull(src) ?? (measured ? tryHull(src, assetSrc(src)) : undefined);
  const key = `${hull ? src : '-'}|${size}|${sx}|${sy}|${mirror}`;
  const have = fitCache.get(key);
  if (have) return have;
  const input = { hull: hull ?? [], size, sx, sy, mirror, foot: FOOT_FRAC };
  const css = fitCss(input, badgeFit(input));
  fitCache.set(key, css);
  return css;
}

/**
 * HTML avatar (sıra şeridi, karakter çekmecesi, karakter listesi, oluşturucu). Görsel doğrudan `<img>`
 * ile yüklenir (`lazy`: ekran dışındakiler beklenir; `eager`: ilk ekranda hemen); yüklenene dek iskelet
 * (yanıp sönen zemin), yüklenemezse zincirdeki sıradaki görsel, hiçbiri yoksa baş harfler.
 */
export function AvatarBadge(props: { avatar: AvatarData; size: number; ring?: string; title?: string; eager?: boolean }) {
  const { avatar, size, ring, title } = props;
  useWingData(); // Paket: kanat verisi tembel; yüklenince yeniden çiz.
  const chain = badgeChain(avatar, size);
  const key = chain.join('|');
  const [state, setState] = useState<{ key: string; i: number; loaded: boolean }>(() => ({ key, i: 0, loaded: false }));
  const cur = state.key === key ? state : { key, i: 0, loaded: false };
  // Yüklenemediği bilinenler atlanır.
  let i = cur.i;
  while (i < chain.length && cache.get(chain[i]!) === false) i++;
  const src = chain[i] ?? null;
  const loaded = cur.loaded || (src !== null && cache.get(src) === true);
  const shown = useTinted(src, avatar.tint);
  const crown = src ? crownSpec(src, avatar.look) : null;
  // GORSEL-DUZELTME: yedek filtre görünüm filtresiyle birlikte (satır içi filtre LookFrame'in --look-filter'ını ezdiği için ikisi bir arada).
  const fallback = tintFallbackOf(src, avatar);
  const imgFilter = fallback ? [avatar.look ? lineageLook(avatar.look).filter : '', fallback].filter(Boolean).join(' ') : avatar.hue ? `hue-rotate(${avatar.hue}deg)` : '';
  // KW1: tek kanatlı slot (Dragonborn) `LookFrame` içinde: kanat rozetin içinde, zemin dairesi ile figür arasında (figürün arkasından çıkar, daire dışına taşar).
  const look = useContext(LookContext);
  // Kuyruk A İş 2: kendi çiziminde kanatlı jetonda ejderha kanadı yok.
  const wing = src && look?.wing?.ayna && !ownWingToken(look.wing, src) ? look.wing : null;
  // ROZET-CERCEVE-KIRPMA: figür kemere (üst yarı daire, alt yarı dik kenar) sığar; oran yalnız `LookFrame` içinde (CSS de orada uygular).
  const mirror = naturalLeft(src) ? -1 : 1;
  const fit = src ? badgeFitCss(src, size, look?.scaleX ?? 1, look?.scaleY ?? 1, mirror, loaded) : null;
  return (
    <span className={`avatar${src && !loaded ? ' skeleton' : ''}${src ? ' fit' : ''}${crown ? ' has-crown' : ''}${wing ? ' has-wing' : ''}`} title={title}
      style={{ width: size, height: size, background: avatar.bg, borderColor: ring ?? avatar.ring ?? 'transparent', fontSize: size * 0.4, ...(mirror < 0 ? { '--mirror': -1 } : {}),
        ...(fit ? { '--look-foot': `${FOOT_FRAC * 100}%`, '--fit-clip': fit.clip, ...(fit.fit ? { '--fit': fit.fit } : {}) } : {}) } as CSSProperties}>
      {wing && <svg className="badge-wings" viewBox={`0 0 ${TOKEN_SPACE} ${TOKEN_SPACE}`} aria-hidden="true"><WingPairImage wing={wing} cx={TOKEN_SPACE / 2} cy={TOKEN_SPACE / 2} w={TOKEN_SPACE} root={wingRoot(src, avatar.look)} /></svg>}
      {src ? (
        <>
          <img key={src} src={shown ?? assetSrc(src)} alt="" width={size} height={size} loading={props.eager ? 'eager' : 'lazy'} decoding="async"
            className={loaded ? undefined : 'pending'} style={imgFilter ? { filter: imgFilter } : undefined}
            onLoad={(e) => { measureHull(src, e.currentTarget);
              // BINEK-DENIZ-HAVA: çok geniş çizim (eni boyunun 1,7 katından çok) dairede ortadan kesilmez, bütünü sığar (başı görünsün).
              if (e.currentTarget.naturalWidth > 1.7 * e.currentTarget.naturalHeight) e.currentTarget.style.objectFit = 'contain';
              cache.set(src, true); setState({ key, i, loaded: true }); }}
            onError={() => { cache.set(src, false); setState({ key, i: i + 1, loaded: false }); }} />
          {/* KQ6-19: Celestial yıldız tacı (savaş jetonuyla aynı çözücü `crownSpec` + aynı çizim `StarCrownShape`) */}
          {crown && loaded && <StarCrownLayer crown={crown} />}
        </>
      ) : avatar.label}
    </span>
  );
}

/**
 * SVG içindeki yuvarlak avatar (jeton). Görsel yedek zinciriyle (uykuda uyku resmi, sonra normal,
 * sonra eski yol, en son baş harf). `scale`: resmin Medium jetona göre boyu (boyut sınıfı, data/token-sizes.json);
 * `flip`: yatay ayna (canavarlar karakterlere dönük).
 * Resim varsa jeton saydamdır: arka plan dairesi ve kırpma yok, yalnızca figür (`.fig`; takım ve sıra
 * parıltısı CSS drop-shadow ile figürün silüetinde). Resim yoksa baş harfli daire okunurluk için kalır.
 * Resim hafifçe "nefes alır" (CSS, hareket azaltma tercihinde kapalı).
 */
/** Kanat görseli (jetonun arkası); animasyonlu sayfada kare kesitli iç SVG, figürle birlikte aynalanır. Animasyon kapalıysa ilk kare. */
function WingImage(props: { wing: WingLayerSpec; wb: { x: number; y: number; width: number; height: number }; flip?: boolean; cx: number }) {
  const { wing, wb, cx } = props;
  const animate = useWingAnim(!!wing.sprite);
  const transform = props.flip ? `translate(${2 * cx} 0) scale(-1 1)` : undefined;
  const sp = wing.sprite;
  const filter = wing.palet ? `url(#${wingFilterId(wing.palet)})` : wing.filtre || undefined;
  const style = filter ? { filter } : undefined;
  const defs = wing.palet ? <WingFilterDefs palet={wing.palet} /> : null;
  if (!sp) {
    return (
      <>{defs}<image className="look-wing" data-wing={wing.id} href={assetSrc(wing.src)} x={wb.x} y={wb.y} width={wb.width} height={wb.height} preserveAspectRatio={wing.esnet ? 'none' : 'xMidYMid meet'}
        transform={transform} style={style} aria-hidden="true" /></>
    );
  }
  return (
    <g transform={transform} style={style} aria-hidden="true">
      {defs}
      <svg className="look-wing wing-sprite" data-wing={wing.id} x={wb.x} y={wb.y} width={wb.width} height={wb.height} viewBox={`0 0 ${sp.kareEn} ${sp.kareBoy}`} overflow="hidden">
        <image className={animate ? 'wing-sheet wing-anim' : 'wing-sheet'} href={assetSrc(wing.src)} width={sp.kareEn * sp.sutun} height={sp.kareBoy * sp.satir}
          style={animate ? { animationDuration: `${sp.kareMs * sp.sutun * sp.satir}ms` } : undefined} />
      </svg>
    </g>
  );
}
/**
 * KW1: tek kanatlı slot (Dragonborn): sağ kanat ve onun aynası olan sol kanat, kökleri gövdeye bağlı (`wingPlacements`: jeton uzayında
 * sol/sağ kök x'i, omuz yüksekliği; kanat kökü etrafında dışa/yukarı döner). Figürün ARKASINDA çizilir (çağıran sıra), yalnız siluetin
 * dışına çıkan kısım görünür. `flip`: figürle birlikte yatay ayna; `shape`: figürün oran dönüşümü (kök gövdeyle birlikte ölçeklenir).
 */
function WingPairImage(props: { wing: WingLayerSpec; cx: number; cy: number; w: number; root?: WingRoot | null; flip?: boolean; shape?: string }) {
  const { wing, cx, cy, w } = props;
  const filterOf = (p?: WingPalet) => (p ? { filter: `url(#${wingFilterId(p)})` } : undefined);
  const base = wing.palet ? filterOf(wing.palet) : wing.filtre ? { filter: wing.filtre } : undefined;
  const r2 = (n: number) => Math.round(n * 100) / 100;
  const inner = (
    <g transform={props.flip ? `translate(${2 * cx} 0) scale(-1 1)` : undefined} aria-hidden="true">
      {wing.palet && <WingFilterDefs palet={wing.palet} />}
      {wing.katmanlar?.map((k) => <WingFilterDefs key={k.ad} palet={k.palet} />)}
      {wingPlacements(wing, cx, cy, w, props.root).map((p) => {
        const box = { x: r2(p.x), y: r2(p.y), width: r2(p.width), height: r2(p.height), preserveAspectRatio: 'xMidYMid meet' as const };
        // KW2: taban görsel (kanat çerçevesi, soy rengi), üstünde zar (soy + pembe karışımı) ve pençe (boynuz beyazı) katmanları; üçü aynı kutu ve dönüşte.
        return (
          <g key={p.side} data-wing={wing.id} data-side={p.side} transform={placementTransform(p)}>
            <image className="look-wing" href={assetSrc(wing.src)} {...box} style={base} />
            {wing.katmanlar?.map((k) => <image key={k.ad} className="look-wing" data-part={k.ad} href={assetSrc(k.src)} {...box} style={filterOf(k.palet)} />)}
          </g>
        );
      })}
    </g>
  );
  return props.shape ? <g transform={props.shape}>{inner}</g> : inner;
}
/**
 * Kuyruk AS1c: jeton figürü (SVG): kanat katmanı (jetonun arkasında; `lineageLook`), alt soy oranı, Celestial hale gizleme ve
 * filtre. Yalnız çizim: `x/y/width/height` ve tıklama alanı aynı. KW1: `wingRoot` tek kanatlı slotta kanat kökü (jeton uzayı).
 */
export function TokenFigure(props: { href: string; cx: number; cy: number; w: number; flip?: boolean; crown?: CrownSpec | null; look?: AvatarData['look']; flying?: boolean; /** Karakter ekranları: uçma yeteneği olan karakter havada olmasa da kanatlı. */ ability?: boolean; /** KW1: tek kanatlı slotta kanat kökü (`wingRoot`); yoksa slot varsayılanı. */ wingRoot?: WingRoot | null; /** Kuyruk A İş 2: jetonun dosya yolu (kendi çiziminde kanatlıysa kanat yok; `href` boyanmış blob olabilir). */ src?: string; /** GORSEL-DUZELTME: maskesiz soy boyasının yedek filtresi (görünüm filtresine eklenir). */ extraFilter?: string; /** MORA-DENGE-VE-AD: kırpılmış boss görseli kutunun `ust`…`alt` aralığına, oranı korunarak (savaş jetonu). JETON-SIGDIRMA: `sigdir` varsa figür alfa sınırından, kırpılmadan (`figureRect`). */ figure?: BossFigure | null }) {
  const { cx, cy, w } = props;
  useWingData();
  const lk = props.look ? lineageLook(props.look, { ...(props.flying ? { flying: true } : {}), ...(props.ability ? { ability: true } : {}) }) : null;
  const fit = props.figure ? figureRect(props.figure, cx, cy, w) : null;
  const by = cy - w / 2 + w * FOOT_FRAC; // ayak çizgisi (ölçek demir noktası)
  const shape = lk && (lk.scaleX !== 1 || lk.scaleY !== 1) ? `translate(${cx} ${by}) scale(${lk.scaleX} ${lk.scaleY}) translate(${-cx} ${-by})` : undefined;
  const wing = lk?.wing && !ownWingToken(lk.wing, props.src ?? props.href) ? lk.wing : null;
  const wb = wing && !wing.ayna ? wingBox(wing, cx, cy, w) : null;
  return (
    <>
      {wing?.ayna && <WingPairImage wing={wing} cx={cx} cy={cy} w={w} root={props.wingRoot} flip={props.flip} {...(shape ? { shape } : {})} />}
      {wing && wb && <WingImage wing={wing} wb={wb} flip={props.flip} cx={cx} />}
      <g transform={shape}>
        <image href={props.href} {...(fit ?? { x: cx - w / 2, y: cy - w / 2 + (props.figure ? w * props.figure.ust : 0), width: w, height: props.figure ? w * (props.figure.alt - props.figure.ust) : w })} preserveAspectRatio={props.figure ? 'xMidYMax meet' : 'xMidYMid slice'}
          transform={props.flip ? `translate(${2 * cx} 0) scale(-1 1)` : undefined} style={{ ...(lk?.filter || props.extraFilter ? { filter: [lk?.filter, props.extraFilter].filter(Boolean).join(' ') } : {}), ...(shape ? { imageRendering: 'pixelated' as const } : {}), ...softStyle(props.src ?? props.href) }} />
        {/* KQ6-19: Celestial yıldız tacı, sprite'ın üstünde (yön çevrilince x aynalanır) */}
        {props.crown && <g className="star-crown-g" transform={`translate(${cx - w / 2 + (props.flip ? 256 - props.crown.x : props.crown.x) * (w / 256)} ${cy - w / 2 + props.crown.y * (w / 256)}) scale(${props.crown.olcek * (w / 256)})`}><StarCrownShape /></g>}
      </g>
    </>
  );
}

/** Çizilen görselin figür kutusu: uyku görselinde kendi kutusu (TUTSAK-UYKU), sığdırılmış kutu yalnız ölçüldüğü görselde, yoksa tam kutu. */
export const drawnFigure = (avatar: AvatarData, src: string, figure?: BossFigure | null, asleepFigure?: BossFigure | null): BossFigure | null =>
  asleepFigure && src === avatar.asleepSrc ? asleepFigure : figure?.sigdir && src !== avatar.src ? null : figure ?? null;

export function AvatarCircle(props: {
  avatar: AvatarData; cx: number; cy: number; r: number; asleep?: boolean; flip?: boolean; scale?: number; /** MORA-DENGE-VE-AD: kırpılmış boss görselinin figür kutusu (yalnız savaş jetonu; `tokenSize.ts` `bossFigure`). */ figure?: BossFigure | null; /** TUTSAK-UYKU: uyku görselinin kendi figür kutusu; yalnız uyku görseli çiziliyorsa kullanılır (yüklenemezse uyanık figür). */ asleepFigure?: BossFigure | null; /** Kuyruk AS1c: havada (kanat katmanı açık sprite). */ flying?: boolean; ability?: boolean; /** Karakter ekranları: yüklenmesi beklenmeden ilk görseli çiz (yüklenemezse zincirdeki sıradaki, sonra baş harfler). */ eager?: boolean;
}) {
  const { avatar, cx, cy, r } = props;
  useWingData();
  const chain = chainOf(avatar, props.asleep === true);
  const chained = useImageChain(chain);
  const src = chained ?? (props.eager && cache.get(chain[0] ?? "") !== false ? chain[0] ?? null : null);
  const shown = useTinted(src, avatar.tint);
  const w = 2 * r * (props.scale ?? 1);
  return (
    src ? (
      <g className={`fig${avatar.outfit ? ` outfit-${avatar.outfit}` : ''}`}>
        {/* Görev P0: ek paket yaratığının halkası ve renk tonu (çizim anında; ek görsel dosyası yok). */}
        {avatar.ring && <ellipse cx={cx} cy={cy + r * 0.78} rx={r * 0.92} ry={r * 0.3} fill="none" stroke={avatar.ring} strokeWidth={Math.max(1.5, r * 0.09)} opacity={0.9} />}
        {/* Görev P0: ek paket yaratığının renk tonu; Kuyruk AS1c: alt soy görünümü `TokenFigure` içinde. */}
        <g className="breathe" style={avatar.hue ? { filter: `hue-rotate(${avatar.hue}deg)` } : undefined}>
          <TokenFigure href={shown ?? assetSrc(src)} cx={cx} cy={cy} w={w} flip={(props.flip ?? false) !== naturalLeft(src)} crown={crownSpec(src, avatar.look)} look={avatar.look} flying={props.flying} ability={props.ability} wingRoot={wingRoot(src, avatar.look)} src={src} extraFilter={tintFallbackOf(src, avatar) || undefined} figure={src ? drawnFigure(avatar, src, props.figure, props.asleepFigure) : null} />
        </g>
      </g>
    ) : (
      <>
        <circle cx={cx} cy={cy} r={r} fill={avatar.bg} />
        <text x={cx} y={cy + r * 0.32} className="initials" style={{ fontSize: r * 0.9 }}>{avatar.label}</text>
      </>
    )
  );
}

/**
 * Karakter ekranları (liste, oluşturucu önizlemesi): savaş jetonuyla aynı çizim yolu (`AvatarCircle` → `TokenFigure`; çerçevesiz
 * silüet, kanat jetonun arkasında, aynı `wingBox`), küçük bir SVG içinde. SVG kutusu jeton + kanat sınırını kapsar; kanat
 * kırpılmaz. `look` varsa uçma yeteneği olan karakter kanatlıdır (`ability`). Yalnız görünüm.
 */
/** Kanat sınır kutusu (karakter ekranı SVG kutusu): tek kanatlı slotta iki kanadın (dönmüş, aynalı) birleşimi. */
function wingExtent(wing: WingLayerSpec, size: number): { x: number; y: number; width: number; height: number } {
  if (!wing.ayna) return wingBox(wing, size / 2, size / 2, size);
  const bs = wingPlacements(wing, size / 2, size / 2, size).map(placementBounds);
  const x0 = Math.min(...bs.map((b) => b.x0)), y0 = Math.min(...bs.map((b) => b.y0)), x1 = Math.max(...bs.map((b) => b.x1)), y1 = Math.max(...bs.map((b) => b.y1));
  return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
}
/**
 * DEX-DUZELT: `CharacterFigure` `fit` kutusu (jeton birimi 0…size): görselin alfa zarfı (`badgeHull`, görsel yolu başına önbellek)
 * `TokenFigure`'ın uyguladığı dönüşümlerle: doğal yönü sola bakan jeton aynalanır, alt soy oranı ayak noktası çevresinde ölçekler.
 * Zarf bilinmiyorsa (görsel henüz ölçülmedi, test ortamı) null: tam jeton kutusu.
 */
function useFigureFit(on: boolean, avatar: AvatarData, size: number): [number, number, number, number] | null {
  const [, bump] = useState(0);
  const src = avatar.src;
  const hull = on ? knownHull(src) ?? tryHull(src, assetSrc(src)) : undefined;
  useEffect(() => {
    if (!on || hull || typeof Image === 'undefined' || /jsdom/i.test(typeof navigator !== 'undefined' ? navigator.userAgent : '')) return;
    let live = true;
    const img = new Image();
    img.onload = () => { measureHull(src, img); if (live) bump((n) => n + 1); };
    img.src = assetSrc(src);
    return () => { live = false; };
  }, [on, src, hull]);
  if (!on || !hull?.length) return null;
  const lk = avatar.look ? lineageLook(avatar.look, { ability: true }) : null;
  const sx = lk?.scaleX ?? 1, sy = lk?.scaleY ?? 1, flip = naturalLeft(src);
  const c = size / 2, foot = size * FOOT_FRAC;
  const pts = hull.map(([u, v]) => [c + ((flip ? 1 - u : u) * size - c) * sx, foot + (v * size - foot) * sy] as const);
  return [Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1]))];
}

export function CharacterFigure(props: { avatar: AvatarData; size: number; title?: string; /** DEX-DUZELT: görüş kutusu görselin opak zarfına (+ kanat, taç) daralır; büyük vitrinde (Dungeondex) jetonun saydam kenarı boş kalmaz. */ fit?: boolean }) {
  const { avatar, size } = props;
  useWingData();
  const fitBox = useFigureFit(props.fit === true, avatar, size);
  const lk = avatar.look ? lineageLook(avatar.look, { ability: true }) : null;
  const wb = lk?.wing && !ownWingToken(lk.wing, avatar.src) ? wingExtent(lk.wing, size) : null;
  // Celestial yıldız tacı başın üstüne taşar (yüksek saç/şapkada jeton kutusunun dışına): çerçeve onu da kapsar, kırpılmaz.
  const cs = crownSpec(avatar.src, avatar.look); const cb = cs ? crownBox(cs) : null; const k = size / 256;
  const pad = fitBox ? size * 0.04 : Math.max(2, size * 0.06);
  const [b0x, b0y, b1x, b1y] = fitBox ?? [0, 0, size, size];
  const x0 = Math.min(b0x, wb?.x ?? b0x, cb ? cb.x0 * k : b0x) - pad, y0 = Math.min(b0y, wb?.y ?? b0y, cb ? cb.y0 * k : b0y) - pad;
  const x1 = Math.max(b1x, wb ? wb.x + wb.width : b1x, cb ? cb.x1 * k : b1x) + pad, y1 = Math.max(b1y, wb ? wb.y + wb.height : b1y) + pad;
  return (
    <svg className="char-figure" width={x1 - x0} height={y1 - y0} viewBox={`${x0} ${y0} ${x1 - x0} ${y1 - y0}`} role="img" aria-label={props.title ?? avatar.label}
      style={{ '--fig-w': `${x1 - x0}px` } as CSSProperties}>
      {/* Çerçeve yok: jeton arka planda kaybolmasın diye ayak altında hafif zemin parıltısı (CSS `.char-ground`). */}
      <ellipse className="char-ground" cx={size / 2} cy={size * 0.93} rx={size * 0.34} ry={size * 0.08} />
      <AvatarCircle avatar={avatar} cx={size / 2} cy={size / 2} r={size / 2} ability eager />
    </svg>
  );
}
