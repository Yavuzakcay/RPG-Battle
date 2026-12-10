/**
 * Görev LAV-ANIM-1 (yalnız görünüm): harita görseline çizilmiş lavın animasyonu. Harita görselinin hemen üstünde, ızgara,
 * alan ve jetonların altında; dünya katmanının içinde (kamerayla birlikte taşınır). Lav maskesi `npm run lav-maske`.
 * Tek tuval (480 px en; CSS ile büyütülür), en çok 20 kare/sn:
 *  (a) akış: maskeli görsel kopyası iki kez, zıt yönlerde yavaş kayarak (düşük opaklık; tuval görselin üstüne screen
 *      karışımıyla biner: yalnız aydınlatır, alttaki keskin çizimi örtmez);
 *  (b) parıltı nabzı (~5,5 sn);
 *  (c) isteğe bağlı volkanik gri duman (HAVA sis dokusunun gri kopyası, kayar);
 *  hepsi maskeyle kırpılır (destination-in); üstüne kıvılcımlar (maskenin içinden tohumlu noktalar, yukarı süzülür).
 * Ölçüm (DECISIONS LAV-ANIM-1): CSS mask-image + mix-blend ile tam çözünürlükte üç katman başsız Chromium'da 60 → 15 kare/sn
 * düşürdü; tuval yolu kompozitörde tek katman günceller. Çağıran yalnız animasyon açıkken çizer (efekt ayarı, hareketi
 * azalt); `running` false iken (sekme gizli) çizim durur. Zayıf cihazda kıvılcım yarıya. İşaretçi olayı yok. Tembel parça.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_EMBERS, MAX_EMBERS, lavaMaskPath, type LavaEffect } from '../../map/effects';
import { emberAlpha, emberCount, maskPoints, seededRandom, spawnEmber, weakDevice, type Ember } from './lavaEmbers';

const FRAME_MS = 1000 / 20;
/** Tuval eni (px; boy maske oranında): lav ayrıntısı alttaki görselden gelir, katman yalnız ışık taşır. */
const CW = 480;
const SMOKE = 'hava/hava-sis.webp';
const TAU = Math.PI * 2;
/** Akış kaymasının genliği (tuval enine oran) ve dönem (sn). */
const FLOW_AMP = 0.009;
const FLOW_A = 14, FLOW_B = 19, GLOW = 5.5, SMOKE_SEC = 70;

const loadImage = (src: string) => new Promise<HTMLImageElement>((ok, fail) => {
  const img = new Image();
  img.onload = () => ok(img);
  img.onerror = () => fail(new Error(src));
  img.src = src;
});

interface Prepared {
  w: number; h: number;
  /** Maskeli harita görseli (lav dışı saydam). */
  lava: HTMLCanvasElement;
  /** Maske (alfa). */
  mask: HTMLCanvasElement;
  /** Parıltı: maske turuncuya boyalı. */
  glow: HTMLCanvasElement;
  /** Gri duman dokusu (yoksa null). */
  smoke: HTMLCanvasElement | null;
  points: Array<{ x: number; y: number }>;
}

function canvasOf(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d', { willReadFrequently: true })!];
}

async function prepare(image: string, maskUrl: string, smokeUrl: string | null, n: number): Promise<Prepared | null> {
  const [art, maskImg] = await Promise.all([loadImage(image), loadImage(maskUrl)]);
  const w = CW, h = Math.round((CW * maskImg.naturalHeight) / maskImg.naturalWidth);
  const [mask, mctx] = canvasOf(w, h);
  mctx.drawImage(maskImg, 0, 0, w, h);
  const [lava, lctx] = canvasOf(w, h);
  lctx.drawImage(art, 0, 0, w, h);
  lctx.globalCompositeOperation = 'destination-in';
  lctx.drawImage(mask, 0, 0);
  const [glow, gctx] = canvasOf(w, h);
  gctx.drawImage(mask, 0, 0);
  gctx.globalCompositeOperation = 'source-in';
  gctx.fillStyle = '#ff5a14';
  gctx.fillRect(0, 0, w, h);
  let points: Array<{ x: number; y: number }> = [];
  if (n > 0) {
    const d = mctx.getImageData(0, 0, w, h).data;
    const a = new Uint8Array(w * h);
    for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3]!;
    points = maskPoints(a, w, h, n, maskUrl.length * 7919);
  }
  let smoke: HTMLCanvasElement | null = null;
  if (smokeUrl) {
    try {
      const s = await loadImage(smokeUrl);
      // Volkanik gri: dokunun parlaklığı gri (siyah zemin saydam sayılır), yarı tonda.
      const sw = Math.round(s.naturalWidth / 2), sh = Math.round(s.naturalHeight / 2);
      const [sc, sctx] = canvasOf(sw, sh);
      sctx.drawImage(s, 0, 0, sw, sh);
      const id = sctx.getImageData(0, 0, sw, sh);
      for (let i = 0; i < id.data.length; i += 4) {
        const l = 0.299 * id.data[i]! + 0.587 * id.data[i + 1]! + 0.114 * id.data[i + 2]!;
        id.data[i] = 118; id.data[i + 1] = 112; id.data[i + 2] = 108; id.data[i + 3] = Math.round(l);
      }
      sctx.putImageData(id, 0, 0);
      smoke = sc;
    } catch { /* duman dokusu yok: dumansız */ }
  }
  return { w, h, lava, mask, glow, smoke, points };
}

export default function LavaLayer(props: { effect: LavaEffect; image: string; base: string; mirrored: boolean; running: boolean; filter?: string }) {
  const { effect: e, image, base, mirrored, running } = props;
  const ref = useRef<HTMLCanvasElement>(null);
  const n = useMemo(() => emberCount(e.ember, DEFAULT_EMBERS, MAX_EMBERS,
    weakDevice(typeof navigator === 'undefined' ? undefined : (navigator as Navigator & { deviceMemory?: number }))), [e.ember]);
  const maskUrl = `${base}${lavaMaskPath(e, image)}`;
  const smokeOn = (e.smoke ?? 0) > 0;
  const [prep, setPrep] = useState<Prepared | null>(null);
  useEffect(() => {
    let live = true;
    setPrep(null);
    prepare(`${base}${image}`, maskUrl, smokeOn ? `${base}${SMOKE}` : null, n)
      .then((p) => { if (live) setPrep(p); })
      .catch(() => { /* maske ya da görsel yok: lav animasyonu çizilmez */ });
    return () => { live = false; };
  }, [base, image, maskUrl, smokeOn, n]);

  const I = Math.min(1, Math.max(0, e.intensity));
  const sp = e.speed ?? 1;
  const smokeA = Math.min(1, Math.max(0, e.smoke ?? 0));
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !prep) return;
    const { w, h } = prep;
    ctx.clearRect(0, 0, w, h);
    if (!running) return;
    const rnd = seededRandom(prep.points.length * 131 + 7);
    const pick = () => prep.points[Math.floor(rnd() * prep.points.length)]!;
    const es: Ember[] = prep.points.map((p) => { const x = spawnEmber(p, w, h, rnd); x.age = rnd() * x.life; return x; });
    const pattern = prep.smoke ? ctx.createPattern(prep.smoke, 'repeat') : null;
    const amp = FLOW_AMP * w;
    let raf = 0, last = 0, t = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (document.hidden) { last = 0; return; }
      if (now - last < FRAME_MS) return;
      const dt = Math.min(0.15, last ? (now - last) / 1000 : 0) * sp;
      last = now;
      t += dt;
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, w, h);
      // (a) akış: iki kopya zıt yönlerde.
      const a = Math.sin((t / FLOW_A) * TAU), b = Math.sin((t / FLOW_B) * TAU + 1.3);
      ctx.globalAlpha = 0.18 * I;
      ctx.drawImage(prep.lava, a * amp, a * amp * 0.45);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.12 * I;
      ctx.drawImage(prep.lava, -b * amp * 0.9, -b * amp * 0.55);
      // (b) parıltı nabzı.
      ctx.globalAlpha = 0.25 * I * (0.5 - 0.5 * Math.cos((t / GLOW) * TAU));
      ctx.drawImage(prep.glow, 0, 0);
      // (c) duman.
      if (pattern && smokeA > 0) {
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = smokeA;
        const k = (t / SMOKE_SEC) % 1;
        const sw = prep.smoke!.width, sh = prep.smoke!.height;
        ctx.save();
        ctx.translate(-k * sw, -k * sh);
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, w + sw, h + sh);
        ctx.restore();
      }
      // Lav dışına taşan kaymayı ve dumanı kırp.
      ctx.globalCompositeOperation = 'destination-in';
      ctx.globalAlpha = 1;
      ctx.drawImage(prep.mask, 0, 0);
      // Kıvılcımlar (kırpmasız; lavın üstüne süzülür).
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < es.length; i++) {
        let x = es[i]!;
        x.age += dt;
        if (x.age >= x.life) { x = spawnEmber(pick(), w, h, rnd); es[i] = x; }
        x.x += x.vx * dt + Math.sin((x.age + i) * 3) * 0.15;
        x.y += x.vy * dt;
        ctx.globalAlpha = emberAlpha(x);
        ctx.fillStyle = x.age / x.life < 0.4 ? '#ffd27a' : '#ff8a3c';
        ctx.fillRect(Math.round(x.x), Math.round(x.y), x.size, x.size);
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [prep, running, I, sp, smokeA]);

  if (!prep) return null;
  return (
    <canvas ref={ref} className="lava-layer" width={prep.w} height={prep.h} aria-hidden="true" data-lava=""
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', mixBlendMode: 'screen', transform: mirrored ? 'scaleX(-1)' : undefined, filter: props.filter }} />
  );
}
