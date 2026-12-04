/**
 * Görev KESIM-VE-EKLEME kontrol sayfası (yalnız geliştirme; `npm run dev` → /onizleme-boss-giris.html; build girdisi değil).
 * `?v=giris` gerçek boss giriş kartı (Gonca-i Bükrek; `?kal=1` kendiliğinden geçmez, `?azalt=1` hareketi azalt kipi).
 * `?v=temas&grup=gorsel|harita|malek|fuzyon&zemin=koyu|acik` yeni görsellerin temas sayfası (KESIM-F):
 *   gorsel: 75 kesilmiş görselin hepsi (`data/yeni-canavar-gorsel.json`); harita: 35 yeni yaratık savaş jetonu olarak altıgen
 *   üstünde gerçek ölçüde (savaştaki `AvatarCircle`, `TOKEN_R`, boyut sınıfı ölçeği `tokenScale`) ve en başta Gonca-i Bükrek'in
 *   başı bir parti jetonunun (Bor, Human Fighter) yanında; malek: Kara Malek'in yedi rengi yan yana; fuzyon: 26 füzyon jetonu.
 * Ekran görüntüleri `node scripts/kesim-temas.mjs` → `harita/belgeler/yeni-canavar-kontrol/temas/`.
 */
import { createRoot } from 'react-dom/client';
import '../styles.css';
import { ensureLang } from '../i18n';
import { fuzyonMonsters, loadClassData, loadMonsters, yeniMonsters } from '../data';
import { removeStaticSplash } from '../ui/splashBoot';
import BossIntro from '../ui/BossIntro';
import { bossIntroPlan } from '../ui/bossIntroPlan';
import { mk } from '../battle/fixtures';
import { AvatarCircle } from '../ui/Avatar';
import { hexCenter, hexPoints, VIEW } from '../ui/mapView';
import { overhang, tokenScale } from '../ui/tokenSize';
import { monsterAvatar, sheetAvatar } from '../battle/avatar';
import { DEMO_SHEETS } from '../demo';
import { distance, type Offset } from '../rules/hex';
import gorsel from '../../data/yeni-canavar-gorsel.json';
import type { Monster } from '../data/types';
import type { Avatar } from '../battle/types';

const q = new URLSearchParams(location.search);
const BASE = import.meta.env.BASE_URL;
/** Savaş ekranıyla aynı jeton yarıçapı (`MapBattle.tsx` `TOKEN_R` = altıgen yüksekliği × 0,36). */
const TOKEN_R = (VIEW.h / 7.5) * 0.36;
/** Dünya biriminden ekran pikseline (1 = 1280 px genişlikte 15×7 savaş ekranı; altıgen ≈ 67 px). */
const PX = 0.6;
const ACIK = q.get('zemin') === 'acik';
const TEMA = ACIK ? { bg: '#f2efe6', fg: '#222', hex: '#d8cfb6', cizgi: '#a89d80', kart: '#e6e0cf' } : { bg: '#1c1f26', fg: '#ddd', hex: '#3a4250', cizgi: '#5b6577', kart: '#262a33' };

function Giris() {
  const plan = bossIntroPlan({ status: 'active', round: 1, combatants: { A: mk('A'), B: mk('B', { side: 'enemies', monsterId: 'gonca-i-bukrek' }) } },
    { enabled: true, reducedMotion: q.get('azalt') === '1' });
  if (!plan) return <p style={{ color: '#fff' }}>Giriş görseli yok.</p>;
  return <BossIntro plan={q.get('kal') === '1' ? { ...plan, holdMs: 3_600_000 } : plan} label="Haritaya geç (dokun)" onDone={() => location.reload()} />;
}

interface Jeton { at: Offset; avatar: Avatar; scale: number; side: 'party' | 'enemies' }
/** Altıgen yaması: merkez çevresinde jetonların taşmasına yetecek halka; jetonlar savaştaki gibi (`.token`, takım rengi). */
function Yama(props: { jetonlar: Jeton[]; halka: number }) {
  const merkez = props.jetonlar[0]!.at;
  const hexler: Offset[] = [];
  for (let col = merkez.col - props.halka - 2; col <= merkez.col + props.halka + 2; col++)
    for (let row = merkez.row - props.halka - 2; row <= merkez.row + props.halka + 2; row++)
      if (col >= 0 && row >= 0 && props.jetonlar.some((j) => distance({ col, row }, j.at) <= props.halka)) hexler.push({ col, row });
  const xs = hexler.map((h) => hexCenter(h).x), ys = hexler.map((h) => hexCenter(h).y);
  const x0 = Math.min(...xs) - 60, x1 = Math.max(...xs) + 60, y0 = Math.min(...ys) - 60, y1 = Math.max(...ys) + 50;
  return (
    <svg width={(x1 - x0) * PX} height={(y1 - y0) * PX} viewBox={`${x0} ${y0} ${x1 - x0} ${y1 - y0}`} style={{ display: 'block' }}>
      {hexler.map((h) => <polygon key={`${h.col},${h.row}`} points={hexPoints(h)} fill={TEMA.hex} stroke={TEMA.cizgi} strokeWidth={1.5} />)}
      {[...props.jetonlar].sort((a, b) => hexCenter(a.at).y - hexCenter(b.at).y).map((j, i) => {
        const p = hexCenter(j.at);
        return (
          <g key={i} className={`token ${j.side}${j.scale > 1 ? ' big' : ''}${j.scale < 1 ? ' tiny' : ''}`}>
            <AvatarCircle avatar={j.avatar} cx={p.x} cy={p.y} r={TOKEN_R} scale={j.scale} flip={j.side === 'enemies'} eager />
            <circle cx={p.x} cy={p.y} r={TOKEN_R} className="ring" />
          </g>
        );
      })}
    </svg>
  );
}

const etiket = (m: Monster) => `${m.name} · ${m.size} · CR ${m.cr}`;
function Kart(props: { baslik: string; children: React.ReactNode }) {
  return (
    <figure style={{ margin: 0, padding: 6, background: TEMA.kart, borderRadius: 8, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
      {props.children}
      <figcaption style={{ fontSize: 12, color: TEMA.fg, textAlign: 'center', maxWidth: 260 }}>{props.baslik}</figcaption>
    </figure>
  );
}
/** Tek yaratık: merkez altıgende düşman jetonu (gerçek ölçek). */
function YaratikJeton(props: { m: Monster }) {
  const scale = tokenScale({ side: 'enemies', size: props.m.size ?? 'M', avatar: monsterAvatar(props.m) });
  return <Kart baslik={etiket(props.m)}><Yama halka={Math.max(1, overhang(scale))} jetonlar={[{ at: { col: 4, row: 4 }, avatar: monsterAvatar(props.m), scale, side: 'enemies' }]} /></Kart>;
}

function GoncaVeParti() {
  const g = yeniMonsters().find((m) => m.id === 'gonca-i-bukrek');
  if (!g) return null;
  const gs = tokenScale({ side: 'enemies', size: g.size ?? 'M', avatar: monsterAvatar(g) });
  const bor = DEMO_SHEETS.BOR;
  const ps = tokenScale({ side: 'party', size: 'M', raceId: bor.raceId });
  return (
    <Kart baslik={`Gonca-i Bükrek başı (${g.size}, ölçek ${gs}) ve parti jetonu Bor (${bor.raceId}, ölçek ${ps})`}>
      <Yama halka={Math.max(1, overhang(gs))} jetonlar={[{ at: { col: 4, row: 4 }, avatar: monsterAvatar(g), scale: gs, side: 'enemies' },
        { at: { col: 2, row: 4 }, avatar: sheetAvatar(bor), scale: ps, side: 'party' }]} />
    </Kart>
  );
}

type GorselSatir = { dosya: string };
const g = gorsel as unknown as Record<'yaratik' | 'ikinci' | 'npc' | 'karaMalek' | 'fuzyon', Record<string, GorselSatir & { jeton?: string }>>;
/** 75 görsel: 35 yaratık + Gonca başı + 4 ikinci görünüm + 2 Kaşgarlı Mamut = 42; 7 Kara Malek; 26 füzyon. */
function tumGorseller(): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  for (const [id, r] of Object.entries(g.yaratik)) { out.push([id, r.dosya]); if (r.jeton) out.push([`${id} (jeton)`, r.jeton]); }
  for (const grup of ['ikinci', 'npc', 'karaMalek', 'fuzyon'] as const) for (const [id, r] of Object.entries(g[grup])) out.push([id, r.dosya]);
  return out;
}
function Resim(props: { ad: string; dosya: string; boy: number }) {
  return (
    <Kart baslik={props.ad}>
      <img src={`${BASE}${props.dosya}`} alt={props.ad} style={{ width: props.boy, height: props.boy, objectFit: 'contain' }} />
    </Kart>
  );
}

function Temas() {
  const grup = q.get('grup') ?? 'gorsel';
  const izgara = (cols: string): React.CSSProperties => ({ display: 'grid', gridTemplateColumns: cols, gap: 8, alignItems: 'start' });
  let baslik = '', govde: React.ReactNode = null;
  if (grup === 'gorsel') {
    const list = tumGorseller();
    baslik = `Yeni görseller: ${list.length}`;
    govde = <div style={izgara('repeat(10, 1fr)')}>{list.map(([ad, d]) => <Resim key={ad} ad={ad} dosya={d} boy={110} />)}</div>;
  } else if (grup === 'harita') {
    const list = yeniMonsters();
    baslik = `Yeni yaratıklar savaş jetonu ölçüsünde (altıgene göre): ${list.length}`;
    govde = <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'flex-start' }}><GoncaVeParti />{list.map((m) => <YaratikJeton key={m.id} m={m} />)}</div>;
  } else if (grup === 'malek') {
    baslik = 'Kara Malek: yedi renk (aynı siluet; bağlanmadı)';
    govde = <div style={izgara('repeat(7, 1fr)')}>{Object.entries(g.karaMalek).map(([id, r]) => <Resim key={id} ad={id} dosya={r.dosya} boy={250} />)}</div>;
  } else {
    const list = fuzyonMonsters();
    baslik = `Füzyon hayvanları savaş jetonu ölçüsünde: ${list.length}`;
    govde = <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'flex-start' }}>{list.map((m) => <YaratikJeton key={m.id} m={m} />)}</div>;
  }
  return (
    <div data-testid="temas" style={{ background: TEMA.bg, color: TEMA.fg, minHeight: '100vh', padding: 12, boxSizing: 'border-box', fontFamily: 'sans-serif' }}>
      <h1 style={{ margin: '0 0 10px', fontSize: 18 }}>{baslik} · {ACIK ? 'açık' : 'koyu'} zemin</h1>
      {govde}
    </div>
  );
}

removeStaticSplash();
void (async () => {
  await ensureLang();
  await Promise.all([loadMonsters(), loadClassData()]);
  document.body.style.background = TEMA.bg;
  createRoot(document.getElementById('root')!).render(q.get('v') === 'temas' ? <Temas /> : <Giris />);
})();
