/**
 * EFEKT-BAGLA-1 kontrol sayfası (yalnız geliştirme; `npm run dev` → /onizleme-canavar-efekt.html; build girdisi değil). Temsilî
 * canavar eylemleri gerçek motorla oynatılır (`canavarDogrula.ts`), olaylar savaş ekranının efekt katmanıyla (`FxShots`, `FxGround`)
 * çizilir. Kareler sabittir (hareketi azalt kipi). `?eylem=cerbones:Crematorium Breath,mirage:Mind Wave` yalnız verilenleri çizer. Kontak görüntüsü: node scripts/canavar-efekt-kontak.mjs.
 */
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../styles.css';
import { applyEvents } from '../battle';
import type { BattleEvent, BattleState, Combatant } from '../battle/types';
import { loadClassData, loadMonsters } from '../data';
import { ensureLang } from '../i18n';
import type { Offset } from '../rules/hex';
import { AvatarCircle } from '../ui/Avatar';
import { abilityRun, attackRun, legendRun, monsterField, phaseRun, type FieldOpts } from '../ui/fx/canavarDogrula';
import { FxGround, FxShots } from '../ui/fx/FxLayer';
import { HEX_W, hexCenter, hexPoints } from '../ui/mapView';
import { removeStaticSplash } from '../ui/splashBoot';
import { bossFigure, tokenScaleAt } from '../ui/tokenSize';

const o = (col: number, row: number): Offset => ({ col, row });
const uzak: FieldOpts = { pos: { A: o(20, 9), B: o(20, 11), C: o(19, 12) }, single: true };
const yakin: FieldOpts = { pos: { A: o(17, 10), B: o(19, 11), C: o(18, 12) }, single: true };
type Run = ReturnType<typeof attackRun>;
const yok: Run = () => [];
const SAHNE: Array<[id: string, baslik: string, not: string, run: Run, f: FieldOpts, genislik?: number]> = [
  ['kongark', 'Kongark · Void Stone', 'efsanevi ışın (kuvvet)', legendRun('Void Stone'), uzak],
  ['wolfgang', 'Wolfgang · Ice Spear', 'efsanevi ışın (soğuk)', legendRun('Ice Spear'), uzak],
  ['kagit:mora', 'Mora · Psychic Lance', 'efsanevi ışın (psişik)', legendRun('Psychic Lance'), uzak],
  ['horned-devil', 'Horned Devil · Hurl Flame', 'menzilli mermi (ateş)', attackRun('Hurl Flame'), uzak],
  ['scarecrow', 'Scarecrow · Terrifying Glare', 'bakış', abilityRun('Terrifying Glare'), uzak],
  ['tutsak-dragon', 'Captive Dragon · Crushing Presence', 'korku alanı', attackRun('Crushing Presence'), yakin, 17],
  ['titan-of-nightmare', 'Titan of Nightmare · Abyssal Swallow', 'yutma', attackRun('Abyssal Swallow'), yakin, 8.5],
  ['omegyr', 'Omegatiny · Burrow In', 'kazma', abilityRun('Burrow In'), yakin],
  ['cimbombom', 'Cimbombom · Taş Uyanışı', 'faz geçişi', phaseRun, yakin, 10],
  ['kongark', 'Kongark · Gravity Pull', 'çekme', abilityRun('Gravity Pull'), { ...uzak, prep: (s) => ({ ...s, combatants: { ...s.combatants, A: { ...s.combatants.A!, conditions: ['Restrained'] } } }) as BattleState }],
  ['cursed-oathbreaker', 'Cursed Oathbreaker · Aura of Dread', 'aura rengi etkisinden: kırmızı', yok, { ...yakin, pos: { ...yakin.pos, A: o(19, 10), B: o(19, 12) } }, 9],
  ['ocean-nightmare', 'Ocean-Nightmare · Storm Bolt', 'gökten yıldırım', legendRun('Storm Bolt'), uzak, 8.5],
];
const CX = 17.2; const W = 470; const H = 330;

const jetonYeri = (c: Combatant) => hexCenter(c.pos as Offset);
const geo = { hexCenter, tokenCenter: jetonYeri, hexW: HEX_W, hexH: HEX_W * Math.sqrt(3) / 2 };

/** `?eylem=<kimlik>:<ad>,…`: saldırı, yetenek ya da efsanevi eylem; hangisiyse. */
const istenen = new URLSearchParams(location.search).get('eylem')?.split(',').map((x): (typeof SAHNE)[number] => {
  const i = x.lastIndexOf(':'); const id = x.slice(0, i); const ad = x.slice(i + 1);
  return [id, `${id} · ${ad}`, '', (s, t) => attackRun(ad)(s, t) ?? abilityRun(ad)(s, t) ?? legendRun(ad)(s, t), uzak, 12];
});

function Kare({ s: [id, baslik, not, run, f, genislik = 6.9] }: { s: (typeof SAHNE)[number] }) {
  const [{ state, events, hata }, set] = useState<{ state: BattleState; events: BattleEvent[]; hata?: string }>(() => ({ state: monsterField(id, f), events: [] }));
  useEffect(() => {
    let ev: BattleEvent[] | null = null;
    for (const seed of [11, 12, 13, 14]) { ev = run(state, seed); if (ev?.length) break; }
    if (!ev) set((x) => ({ ...x, hata: 'eylem tetiklenmedi' }));
    else if (ev.length) set({ state: applyEvents(state, ev), events: ev });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const merkez = genislik > 12 ? hexCenter(o(15, 10)) : { x: hexCenter(o(17, 10)).x + HEX_W * 0.15, y: hexCenter(o(17, 10)).y };
  const w = HEX_W * genislik; const h = (w * H) / W;
  const jeton = Object.values(state.combatants).filter((c) => c.pos && c.id !== 'E' && !c.poolId?.includes('yok') && Math.abs(c.pos.col - CX) < 8);
  return (
    <figure style={{ margin: 0, background: '#15181e', borderRadius: 6, overflow: 'hidden', width: W }}>
      <svg width={W} height={H} viewBox={`${merkez.x - w / 2} ${merkez.y - h / 2} ${w} ${h}`} style={{ display: 'block', background: '#3a4038', isolation: 'isolate' }}>
        {Array.from({ length: 31 }, (_, i) => Array.from({ length: 21 }, (_x, j) => <polygon key={`${i}-${j}`} points={hexPoints(o(i, j))} fill="#3f463c" stroke="#6b7466" strokeWidth={1} />))}
        <FxGround state={state} enabled reduceMotion geo={geo} used={0} tokenUsed={new Map()} />
        {jeton.map((c) => {
          const p = jetonYeri(c); const r = HEX_W * (c.id === 'D' ? 0.36 : 0.26) * tokenScaleAt(c, state);
          return c.avatar && c.id === 'D' ? <AvatarCircle key={c.id} avatar={c.avatar} cx={p.x} cy={p.y} r={r} figure={bossFigure(c.avatar.src)} eager />
            : <circle key={c.id} cx={p.x} cy={p.y} r={r} fill={c.side === 'party' ? '#4f7fb8' : '#8a4a4a'} stroke="#dfe6ee" strokeWidth={2} />;
        })}
        <FxShots state={state} events={events} enabled reduceMotion geo={geo} lead={() => 0} onActive={() => undefined} />
      </svg>
      <figcaption style={{ padding: '6px 10px', fontSize: 15 }}><b>{baslik}</b><br /><span style={{ opacity: 0.75 }}>{hata ?? not}</span></figcaption>
    </figure>
  );
}

await Promise.all([loadMonsters(), loadClassData(), ensureLang()]);
removeStaticSplash();
createRoot(document.getElementById('root')!).render(
  <div data-testid="kontak" style={{ display: 'grid', gridTemplateColumns: `repeat(4, ${W}px)`, gap: 10, padding: 12, background: '#1c1f26', color: '#ddd', fontFamily: 'sans-serif', width: 'max-content' }}>
    {(istenen ?? SAHNE).map((s) => <Kare key={s[1]} s={s} />)}
  </div>,
);
