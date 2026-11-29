/**
 * Görev YUZEY-HEX-1: yüzey katmanı kontrol ve başarım sayfası (yalnız geliştirme; `npm run dev` → /onizleme-yuzey.html;
 * build girdisi değil). Gerçek `SurfaceLayer` + `zoneLook` + savaş ızgarası geometrisiyle:
 * - varsayılan: 9×7 alanda su, buz, yağ, alev, warning ve sis bir arada (ekran görüntüsü);
 * - `?harita=48x28`: başarım düzeni (her türden lekeler, haritanın ≈%45'i); `?anim=0` statik.
 * Ölçüm betiği `node scripts/yuzey-olcum.mjs` (kare süresi, görünen öğe sayısı).
 */
import { useLayoutEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../styles.css';
import { removeStaticSplash } from '../ui/splashBoot';
import { SurfaceLayer, type SurfaceItem } from '../ui/SpriteZone';
import { zoneLook } from '../ui/sprites';
import { HEX_W, allHexes, hexCenter, hexPoints, worldOf } from '../ui/mapView';
import { distance, type Offset } from '../rules/hex';
import type { SpellZone } from '../battle/types';

const q = new URLSearchParams(location.search);
const [cols, rows] = (q.get('harita') ?? '9x7').split('x').map(Number) as [number, number];
const animate = q.get('anim') !== '0';
const size = { cols, rows };
const BASE = '/';

type Kind = 'water' | 'ice' | 'oil' | 'fire' | 'warning' | 'fog' | 'poison' | 'steam' | 'grease' | 'web';
const zoneOf = (k: Kind, id: string): Pick<SpellZone, 'surface' | 'spellId'> & { id: string } =>
  k === 'fog' ? { id, spellId: 'spells:fog-cloud' } : k === 'grease' ? { id, spellId: 'spells:grease' } : k === 'web' ? { id, spellId: 'spells:web' }
    : { id, spellId: `surface:${k}`, surface: k as SpellZone['surface'] };

/** Vitrin (9×7, çevrede bir sıra boş): su sol, buz alt orta, yağ üst orta, alev alt sağ, warning sağ, sis yağın üstünde iki altıgen. */
function showcase(): Array<{ k: Kind; hexes: Offset[] }> {
  const o = (list: Array<[number, number]>) => list.map(([col, row]) => ({ col, row }));
  return [
    { k: 'water', hexes: o([[1, 1], [1, 2], [1, 3], [1, 4], [1, 5], [2, 1], [2, 2], [2, 3], [2, 4], [2, 5], [3, 1], [3, 2]]) },
    { k: 'ice', hexes: o([[3, 3], [3, 4], [3, 5], [4, 4], [4, 5]]) },
    { k: 'oil', hexes: o([[4, 1], [4, 2], [4, 3], [5, 1], [5, 2]]) },
    { k: 'fire', hexes: o([[5, 3], [5, 4], [5, 5], [6, 4], [6, 5]]) },
    { k: 'warning', hexes: o([[6, 1], [6, 2], [6, 3], [7, 1], [7, 2], [7, 3], [7, 4], [7, 5]]) },
    { k: 'fog', hexes: o([[4, 0], [5, 0], [4, 1]]) },
  ];
}

/** Başarım düzeni: deterministik lekeler (merkez + yarıçap), her türden. */
function perfLayout(): Array<{ k: Kind; hexes: Offset[] }> {
  const kinds: Kind[] = ['water', 'ice', 'oil', 'fire', 'grease', 'web', 'fog', 'poison', 'steam', 'warning'];
  const all = allHexes(size);
  const out: Array<{ k: Kind; hexes: Offset[] }> = [];
  let seed = 7;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) % 10000) / 10000;
  for (let i = 0; i < 40; i++) {
    const k = kinds[i % kinds.length]!;
    const c = { col: Math.floor(rnd() * cols), row: Math.floor(rnd() * rows) };
    const r = 1 + Math.floor(rnd() * 3);
    out.push({ k, hexes: all.filter((h) => distance(h, c) <= r) });
  }
  return out;
}

/** İlk çizimin süresi (maske rasterı + tuval + React; yalnız alanlar değişince tekrar eder): ölçüm betiği okur. */
const t0 = performance.now();
const W_ = window as unknown as { __yuzeyIlkMs: number; __yuzeyDegisMs: number; __yuzeyDegistir: () => void; __t1: number };
function Done({ step }: { step: number }) {
  useLayoutEffect(() => {
    if (step === 0) W_.__yuzeyIlkMs = performance.now() - t0;
    else W_.__yuzeyDegisMs = performance.now() - W_.__t1;
  }, [step]);
  return null;
}

function Page() {
  // Değişim ölçümü: tek bir alevin bir altıgen büyümesi (savaşta yüzeyin yayılması gibi); yalnız değişen lekenin maskesi yenilenmeli.
  const [step, setStep] = useState(0);
  W_.__yuzeyDegistir = () => { W_.__t1 = performance.now(); setStep((n) => n + 1); };
  const world = worldOf(size);
  const layout = cols === 9 && rows === 7 ? showcase() : perfLayout();
  const fireAt = layout.findIndex((z) => z.k === 'fire');
  if (step > 0 && fireAt >= 0) {
    const z = layout[fireAt]!;
    const last = z.hexes[z.hexes.length - 1]!;
    layout[fireAt] = { ...z, hexes: [...z.hexes, ...Array.from({ length: step }, (_, i) => ({ col: Math.min(cols - 1, last.col + 1 + i), row: last.row }))] };
  }
  const items: SurfaceItem[] = layout.flatMap(({ k, hexes }, i) => {
    const z = zoneOf(k, `z${i}`);
    const look = zoneLook(z, hexes);
    return look ? [{ id: z.id, look, hexes }] : [];
  });
  const fit = cols === 9 ? { width: '100%', maxWidth: 900 } : { width: '100vw', height: '100vh' };
  return (
    <svg viewBox={`0 0 ${world.w} ${world.h}`} style={{ display: 'block', ...fit }} data-yuzey-onizleme="1">
      <image href={`${BASE}maps/dag/dag-karakol.webp`} x={0} y={0} width={world.w} height={world.h} preserveAspectRatio="none" />
      <g opacity={0.25}>{allHexes(size).map((h) => <polygon key={`${h.col},${h.row}`} points={hexPoints(h)} fill="none" stroke="#000" />)}</g>
      <SurfaceLayer items={items} animate={animate} hexW={HEX_W} base={BASE} hexPoints={hexPoints} hexCenter={hexCenter} />
      <Done step={step} />
    </svg>
  );
}

removeStaticSplash();
createRoot(document.getElementById('root')!).render(<Page />);
