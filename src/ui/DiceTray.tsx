/**
 * Zar tepsisi (Görev J): sıradaki zar grubunu ekranın üst ortasında gösterir. Zar türüne uygun şekil (d4 üçgen,
 * d6 kare, d8 eşkenar dörtgen, d10/d100 uçurtma, d12 beşgen, d20 altıgen) döner, sonucu gösterir, altında toplam.
 * Avantaj/dezavantajda iki d20; sayılmayan soluk. Doğal 20 altın, doğal 1 kırmızı. Kuyruktaki gruplar sırayla oynar.
 * Tepsi tıklamaları engellemez (pointer-events: none); ekrana herhangi bir dokunuş kuyruğu atlar (oyun tıklaması
 * da olağan biçimde işler). Haritalı savaş parçasından da ayrı, tembel yüklenen parça.
 *
 * Görev J2: zar teması varsa (data/zar-gorselleri.json) zar o temanın piksel sanatı görseliyle çizilir; dönme CSS ile,
 * sayı görselin üstüne temanın konumu ve rengiyle yazılır. Görseller tepsi ilk açılınca yüklenir (tembel);
 * yüklenemeyen zar türü yukarıdaki SVG şekle düşer.
 */
import { Suspense, useEffect, useState } from 'react';
import type { DiceRoll } from '../battle';
import { diceCaption, keptIndex } from './diceAnim';
import { diceThemeOf, type DiceTheme } from './diceTheme';

const classic = diceThemeOf('klasik');
import { reportDice3dFps } from './dice3dSupport';
import { emitDiceSound } from './diceSound';
import { sus } from './sus';

// 3D zarlar (Görev J3): three.js içeren parça yalnızca 3D'ye izin verilen ilk atışta yüklenir; yüklenene dek 2D.
const Dice3D = sus(() => import('./dice3d/Dice3D'));
import { t } from '../i18n';

/**
 * `themeId`: bu atışın zar teması (SD9: atıcıya göre); yoksa tepsinin varsayılan teması. GORUNUM-SIRASI-2: `sure` bu grubun kendi süresi
 * (arka arkaya gelen turlarda kısalır), `bas` paketinin başladığı an (`performance.now`): o an gelince öndeki, sonucu artık görünmüş zarlar bırakılır.
 */
export interface TrayItem { id: number; roll: DiceRoll; title: string; themeId?: string; sure?: { spin: number; show: number }; bas?: number }
/** Bundan kısa dönüşte 3D atış okunmaz: 2D (ms). */
const UC_BOYUT_EN_AZ = 500;

const SHAPES: Record<number, string> = {
  4: '50,8 94,88 6,88',
  6: '12,12 88,12 88,88 12,88',
  8: '50,3 95,50 50,97 5,50',
  10: '50,3 93,40 50,97 7,40',
  12: '50,4 96,37 79,94 21,94 4,37',
  20: '50,3 93,27 93,73 50,97 7,73 7,27',
  100: '50,3 93,40 50,97 7,40',
};

const BASE = import.meta.env.BASE_URL;
/** Yüklenemeyen zar görselleri (bu oturumda SVG'ye düşülür). */
const broken = new Set<string>();
/** Tepside zarın boyu (px); görseller 128 px. */
const DIE_PX = 64;

function Die(props: {
  sides: number; value: number | null; faded?: boolean; spinning: boolean; crit?: boolean; fumble?: boolean;
  theme: DiceTheme; onBroken: () => void;
}) {
  const cls = ['die', props.spinning ? 'spin' : '', props.faded ? 'faded' : '', props.crit ? 'crit' : '', props.fumble ? 'fumble' : ''].filter(Boolean).join(' ');
  // SD9: temanın görseli yüklenemezse (dosya yok) Klasik görsele düşer; o da yoksa SVG şekil.
  const own = props.theme.dice[String(props.sides)];
  const art = own && !broken.has(own.image) ? own : classic.dice[String(props.sides)];
  if (art && !broken.has(art.image)) {
    const k = DIE_PX / 128;
    return (
      <div className={`${cls} die-art`} style={{ width: DIE_PX, height: DIE_PX }} aria-hidden="true">
        <img src={`${BASE}${art.image}`} alt="" width={DIE_PX} height={DIE_PX} draggable={false}
          style={props.theme.filter ? { filter: props.theme.filter } : undefined}
          onError={() => { broken.add(art.image); props.onBroken(); }} />
        <span className="die-num" style={{
          left: art.x * k, top: art.y * k, fontSize: (art.size ?? props.theme.text.size) * k * 1.6,
          color: props.theme.text.color, WebkitTextStroke: `${3 * k}px ${props.theme.text.stroke}`,
        }}>{props.value ?? '?'}</span>
      </div>
    );
  }
  const pts = SHAPES[props.sides] ?? SHAPES[6];
  return (
    <svg className={cls} viewBox="0 0 100 100" width="58" height="58" aria-hidden="true">
      <polygon points={pts} />
      {props.sides === 20 && <polygon className="facet" points="50,22 76,66 24,66" />}
      <text x="50" y={props.sides === 4 ? 70 : 60}>{props.value ?? '?'}{props.sides === 100 ? '%' : ''}</text>
    </svg>
  );
}

export default function DiceTray(props: {
  items: TrayItem[]; timings: { spin: number; show: number }; onDone: (id: number) => void; onSkip: () => void; theme: DiceTheme;
  /** 3D atış kullanılabilir mi (Normal hız, hareket azaltma kapalı, cihaz yeterli; `dice3dAllowed`). */
  allow3d?: boolean;
}) {
  const [, rerender] = useState(0);
  const { items } = props;
  const cur = items[0], timings = cur?.sure ?? props.timings, allow3d = props.allow3d && !(cur?.sure && cur.sure.spin < UC_BOYUT_EN_AZ);
  // SD9: tema atışa göre (atıcının zarı); tema ya da görseli yoksa Klasik yedek (`resolveDice`/`broken`).
  const theme = cur?.themeId ? diceThemeOf(cur.themeId) : props.theme;
  // Temanın bütün zarları tepsi ilk açılınca önceden yüklenir (tembel; ana parçada değil).
  useEffect(() => {
    for (const art of Object.values(theme.dice)) {
      const img = new Image();
      img.onerror = () => { broken.add(art.image); rerender((n) => n + 1); };
      img.src = `${BASE}${art.image}`;
    }
  }, [theme]);
  const [phase, setPhase] = useState<'spin' | 'show'>(timings.spin > 0 ? 'spin' : 'show');
  const [flicker, setFlicker] = useState<number[]>([]);
  // Sıradaki grup: önce dönme (sayılar hızla değişir), sonra sonuç; süre dolunca kuyruktan düşer.
  useEffect(() => {
    if (!cur) return;
    setPhase(timings.spin > 0 ? 'spin' : 'show');
    const roll = cur.roll;
    const tick = timings.spin > 0
      ? window.setInterval(() => setFlicker(roll.values.map(() => 1 + Math.floor(Math.random() * roll.sides))), 70) : null;
    // Ses (Görev S): atış anında tekli/çoklu zar sesi; 3D'de sekme ve durma sesini Dice3D yayınlar, 2D'de durma burada.
    emitDiceSound({ type: 'throw', sides: roll.sides, count: roll.values.length });
    const threeD = allow3d && timings.spin > 0 && !!theme.three;
    const settle = () => {
      if (threeD) return;
      const v = roll.values[keptIndex(roll)] ?? 0;
      emitDiceSound({ type: 'settle', sides: roll.sides, crit: roll.sides === 20 && v === 20, fumble: roll.sides === 20 && v === 1 });
    };
    if (timings.spin === 0) settle();
    const toShow = window.setTimeout(() => { if (tick) window.clearInterval(tick); setPhase('show'); if (timings.spin > 0) settle(); }, timings.spin);
    const done = window.setTimeout(() => props.onDone(cur.id), timings.spin + timings.show);
    return () => { if (tick) window.clearInterval(tick); window.clearTimeout(toShow); window.clearTimeout(done); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cur?.id, timings.spin, timings.show]);
  // Sıradaki paketin anı gelince ondan öncekiler bırakılır: tepside hep sonucu beklenen zar döner.
  const sira = items.findIndex((x, i) => i > 0 && x.bas !== undefined), sonraki = items[sira];
  useEffect(() => {
    if (!sonraki) return;
    const t = window.setTimeout(() => { for (const x of items.slice(0, sira)) props.onDone(x.id); }, Math.max(0, sonraki.bas! - performance.now()));
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sonraki?.id, sira]);
  // Dokununca atla: tıklamayı yutmaz, yalnızca kuyruğu boşaltır.
  useEffect(() => {
    if (!cur) return;
    const skip = () => props.onSkip();
    document.addEventListener('pointerdown', skip, { capture: true, passive: true });
    return () => document.removeEventListener('pointerdown', skip, { capture: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cur?.id]);
  if (!cur) return null;
  const r = cur.roll;
  const spinning = phase === 'spin';
  const cap = diceCaption(r);
  const kept = keptIndex(r);
  const twoD20 = r.sides === 20 && r.values.length === 2;
  const flat = (
    <div className="dice-row">
      {r.values.map((v, i) => (
        <Die key={i} sides={r.sides} spinning={spinning} value={spinning ? (flicker[i] ?? null) : v}
          theme={theme} onBroken={() => rerender((n) => n + 1)}
          faded={!spinning && twoD20 && i !== kept}
          crit={!spinning && r.sides === 20 && v === 20 && (!twoD20 || i === kept)}
          fumble={!spinning && r.sides === 20 && v === 1 && (!twoD20 || i === kept)} />
      ))}
    </div>
  );
  const colors3d = allow3d && timings.spin > 0 ? theme.three : undefined;
  return (
    <div className={`dice-tray${cap.crit && !spinning ? ' crit' : ''}${cap.fumble && !spinning ? ' fumble' : ''}${colors3d ? ' has3d' : ''}`} aria-live="polite">
      <small>{cur.title}</small>
      {colors3d ? (
        <Suspense fallback={flat}>
          <Dice3D key={cur.id} roll={r} colors={colors3d} duration={timings.spin} seed={Math.floor(cur.id * 1e9)} onFps={reportDice3dFps} />
        </Suspense>
      ) : flat}
      {!spinning && (
        <b className="dice-total">
          {cap.text}
          {cap.crit && <span className="mark"> {t().dice.critMark}</span>}
          {cap.fumble && <span className="mark"> {t().dice.fumbleMark}</span>}
        </b>
      )}
    </div>
  );
}
