/**
 * Görev YUZEY-HEX-1: yüzey katmanı kontrol ve başarım sayfası (yalnız geliştirme; `npm run dev` → /onizleme-yuzey.html;
 * build girdisi değil). Gerçek `SurfaceLayer` + `zoneLook` + savaş ızgarası geometrisiyle:
 * - varsayılan: 13×9 vitrinde su, buz, yağ, gres, alev, ağ (iç altıgenleri ve su↔buz sınırıyla), warning ve sis (ekran görüntüsü);
 * - `?harita=48x28`: başarım düzeni (her türden lekeler, haritanın ≈%45'i); `?anim=0` statik;
 * - `?kip=gecis` (Görev YUZEY-GECIS-SERITLERI, YUZEY-GECIS-IKI-YUZ): iki yüzlü çiftler iki yönde (üstte su|yağ ve yağ|su, altta
 *   su|gres ve gres|su: A solda/B sağda ve tersi); `?kip=gecis-dort`: eski dört komşuluk (su|buz, su|yağ; buz|gres, yağ|gres);
 *   şerit dosyası yoksa o sınır genel maskeyle çizilir.
 * - `?kip=gaz` (Görev YUZEY-GAZ-DOKU): zehir, buhar ve sis bulutları yan yana (yarıçap 2; kenar seyrek, iç yoğun parçalar).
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
const [cols, rows] = (q.get('harita') ?? '13x9').split('x').map(Number) as [number, number];
const animate = q.get('anim') !== '0';
const size = { cols, rows };
const BASE = '/';

type Kind = 'water' | 'ice' | 'oil' | 'fire' | 'warning' | 'fog' | 'poison' | 'steam' | 'grease' | 'web';
const zoneOf = (k: Kind, id: string): Pick<SpellZone, 'surface' | 'spellId'> & { id: string } =>
  k === 'fog' ? { id, spellId: 'spells:fog-cloud' } : k === 'grease' ? { id, spellId: 'spells:grease' } : k === 'web' ? { id, spellId: 'spells:web' }
    : { id, spellId: `surface:${k}`, surface: k as SpellZone['surface'] };

/**
 * Vitrin (13×9, çevrede bir sıra boş; YUZEY-HEX-2): su sol üst, buz altında (uzun su↔buz sınırı: geçiş şeridi), yağ üst orta,
 * gres üst sağ, alev alt orta, ağ alt sağ; her türün iç altıgeni var (6 komşusu aynı tür: buz-2, yağ canlı). Sağ kenarda
 * warning, yağın üstünde iki altıgen sis.
 */
function showcase(): Array<{ k: Kind; hexes: Offset[] }> {
  const box = (c0: number, c1: number, r0: number, r1: number) => allHexes(size).filter((h) => h.col >= c0 && h.col <= c1 && h.row >= r0 && h.row <= r1);
  return [
    { k: 'water', hexes: box(1, 4, 1, 4) },
    { k: 'ice', hexes: box(1, 4, 5, 7) },
    { k: 'oil', hexes: box(5, 7, 1, 3) },
    { k: 'grease', hexes: box(8, 10, 1, 4) },
    { k: 'fire', hexes: box(5, 7, 5, 7) },
    { k: 'web', hexes: box(8, 10, 5, 7) },
    { k: 'warning', hexes: box(11, 11, 2, 5) },
    { k: 'fog', hexes: [{ col: 6, row: 0 }, { col: 7, row: 0 }] },
  ];
}

/** Görev YUZEY-GECIS-IKI-YUZ: su|yağ ve su|gres iki yönde (A solda / B sağda, sonra tersi). */
function faceTransitions(): Array<{ k: Kind; hexes: Offset[] }> {
  const box = (c0: number, c1: number, r0: number, r1: number) => allHexes(size).filter((h) => h.col >= c0 && h.col <= c1 && h.row >= r0 && h.row <= r1);
  return [
    { k: 'water', hexes: box(1, 2, 1, 3) }, { k: 'oil', hexes: box(3, 4, 1, 3) },
    { k: 'oil', hexes: box(7, 8, 1, 3) }, { k: 'water', hexes: box(9, 10, 1, 3) },
    { k: 'water', hexes: box(1, 2, 5, 7) }, { k: 'grease', hexes: box(3, 4, 5, 7) },
    { k: 'grease', hexes: box(7, 8, 5, 7) }, { k: 'water', hexes: box(9, 10, 5, 7) },
  ];
}

/** Görev YUZEY-GAZ-DOKU: üç gaz bulutu yan yana (merkez + yarıçap 2), sağ altta küçük bir buhar ve tek altıgen sis. */
function gases(): Array<{ k: Kind; hexes: Offset[] }> {
  const all = allHexes(size);
  const blob = (col: number, row: number, r: number) => all.filter((h) => distance(h, { col, row }) <= r);
  return [
    { k: 'poison', hexes: blob(2, 4, 2) },
    { k: 'steam', hexes: blob(6, 4, 2) },
    { k: 'fog', hexes: blob(10, 4, 2) },
  ];
}

/** Görev YUZEY-GECIS-SERITLERI: dört geçiş komşuluğu (her biri iki sütunluk iki blok; bloklar arasında bir sütun boşluk). */
function transitions(): Array<{ k: Kind; hexes: Offset[] }> {
  const box = (c0: number, c1: number, r0: number, r1: number) => allHexes(size).filter((h) => h.col >= c0 && h.col <= c1 && h.row >= r0 && h.row <= r1);
  return [
    { k: 'water', hexes: box(1, 2, 1, 3) }, { k: 'ice', hexes: box(3, 4, 1, 3) },
    { k: 'water', hexes: box(7, 8, 1, 3) }, { k: 'oil', hexes: box(9, 10, 1, 3) },
    { k: 'ice', hexes: box(1, 2, 5, 7) }, { k: 'grease', hexes: box(3, 4, 5, 7) },
    { k: 'oil', hexes: box(7, 8, 5, 7) }, { k: 'grease', hexes: box(9, 10, 5, 7) },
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
  const kip = q.get('kip');
  const layout = kip === 'gaz' ? gases() : kip === 'gecis' ? faceTransitions() : kip === 'gecis-dort' ? transitions() : !q.get('harita') ? showcase() : perfLayout();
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
  const fit = !q.get('harita') ? { width: '100%', maxWidth: 1100 } : { width: '100vw', height: '100vh' };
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
