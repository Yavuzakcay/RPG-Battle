/**
 * EFEKT-BAGLA-1 kontrol sayfası (yalnız geliştirme; `npm run dev` → /onizleme-canavar-efekt.html; build girdisi değil). Temsilî
 * canavar eylemleri gerçek motorla oynatılır (`canavarDogrula.ts`), olaylar savaş ekranının efekt katmanıyla (`FxShots`, `FxGround`)
 * çizilir. Kareler sabittir (hareketi azalt kipi). `?eylem=cerbones:Crematorium Breath,mirage:Mind Wave` yalnız verilenleri çizer. Kontak görüntüsü: node scripts/canavar-efekt-kontak.mjs.
 */
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../styles.css';
import { applyEvents, execute } from '../battle';
import { turnStartHookEvents } from '../battle/turnHooks';
import { seededRng } from '../rules/dice';
import type { BattleEvent, BattleState, Combatant } from '../battle/types';
import { loadClassData, loadMonsters } from '../data';
import { ensureLang } from '../i18n';
import type { Offset } from '../rules/hex';
import { AvatarCircle } from '../ui/Avatar';
import { abilityRun, attackRun, heroHit, legendRun, monsterField, phaseRun, type FieldOpts } from '../ui/fx/canavarDogrula';
import { FxGround, FxShots, Strip } from '../ui/fx/FxLayer';
import { FX } from '../ui/fx/fxPlan';
import { HEX_W, hexCenter, hexPoints } from '../ui/mapView';
import { removeStaticSplash } from '../ui/splashBoot';
import { bossFigure, tokenScaleAt } from '../ui/tokenSize';

const o = (col: number, row: number): Offset => ({ col, row });
const uzak: FieldOpts = { pos: { A: o(20, 9), B: o(20, 11), C: o(19, 12) }, single: true };
const yakin: FieldOpts = { pos: { A: o(17, 10), B: o(19, 11), C: o(18, 12) }, single: true };
/** Yaratığın kendi haleleri çizilmez (Anka'nın ateş halesi önizlenen efekti örter). */
const sade = (s: BattleState): BattleState => ({ ...s, map: { ...s.map!, zones: [] }, combatants: { ...s.combatants, D: { ...s.combatants.D!, effects: [] } } });
const genis: FieldOpts = { pos: { D: o(4, 10), A: o(12, 10), B: o(16, 9), C: o(20, 11) }, single: true };
type Run = ReturnType<typeof attackRun>;
const yok: Run = () => [];
const SAHNE: Array<[id: string, baslik: string, not: string, run: Run, f: FieldOpts, genislik?: number, temsili?: { sprite: string; en: number }]> = [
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
const faz2 = (s: BattleState) => applyEvents(s, phaseRun(s, 3) ?? []);
const kucuk = (s: BattleState) => ({ ...s, combatants: { ...s.combatants, A: { ...s.combatants.A!, size: 'T', grapple: { by: 'D', escapeDc: 30, restrained: true }, conditions: ['Grappled', 'Restrained'] } } }) as BattleState;
/** `?kume=kesim2`: EFEKT-KESIM-2'nin efektleri. Oyunda kaydı olmayan ikisi temsilî (sprite doğrudan jetonun yerinde). */
const KESIM2: typeof SAHNE = [
  ['cimbombom', 'faz-patlama · Cimbombom', 'faz geçişi: Taş Uyanışı', phaseRun, yakin, 10],
  ['mire-catfish', 'yutma-agiz · Mire Catfish', 'Swallow', attackRun('Bite'), { ...yakin, prep: kucuk }, 6.5],
  ['walking-grove', 'mermi-kaya · Walking Grove', 'Boulder Throw (uçuşun sonu)', attackRun('Boulder Throw'), uzak, 9],
  ...(new URLSearchParams(location.search).has('canli') ? [['wolfgang', 'Wolfgang (soğuk faz)', '', phaseRun, yakin, 10] as (typeof SAHNE)[number]] : []),
  ['cursed-judge', 'ferman-tomar · Cursed Judge', 'Edict ilanı', (s, t) => turnStartHookEvents(s, 'D', seededRng(t), applyEvents as never), yakin, 6.5],
  ['cursed-jailer', 'isin-zincir · Cursed Jailer', 'Chain', attackRun('Chain'), { ...uzak, pos: { A: o(19, 9), B: o(20, 11), C: o(19, 12) } }, 7.5],
  ['cimbombom', 'supurme-yay · Cimbombom', 'Tail Sweep', legendRun('Tail Sweep'), yakin, 11],
  ['pit-fiend', 'aura-dehset · Pit Fiend', 'Fear Aura', yok, yakin, 18],
  ['gongar', 'aura-nota · Gongar', 'Çan Sarsıntısı (Faz 2)', yok, { ...yakin, prep: faz2 }, 13],
  ['taban:solar:vanguard-yatagan', 'mermi-silah · Serdengeçti Yatağanı', 'fırlatma (Solar tabanlı kâğıt boss)', (s, t) => { const w = s.combatants.D!.weaponOptions.find((x) => x.label.includes('(menzilli)')); const i = (s.combatants.D!.attacks ?? []).findIndex((a) => a.name.includes('Yatağanı (menzilli)'));
    const r = execute(s, (i >= 0 ? { type: 'monster_attack', actorId: 'D', attackIndex: i, targetId: 'A' } : { type: 'attack', actorId: 'D', targetId: 'A', option: w }) as never, { playerId: 'gm', isGm: true }, seededRng(t)); return r.ok ? r.events : null; }, uzak, 9],
  ['kozmik-anka', 'isin-kozmik-alev · Cosmic Phoenix', 'Celestial Glide', attackRun('Celestial Glide'), { ...genis, prep: sade }, 24],
  ['kozmik-anka', 'alan-supernova · Cosmic Phoenix', 'Ember Wing Flap', legendRun('Ember Wing Flap'), { ...yakin, prep: sade }, 16],
  ['kozmik-anka', 'alan-supernova · Cosmic Phoenix', '0 can: Rebirth from Ashes', heroHit(), { ...yakin, pos: { ...yakin.pos, A: o(16, 10) }, boss: { hp: 1 }, prep: sade }, 16],
  ['dragon-of-hexonia-a', 'ejder-isin-hexonia · Dragon of Hexonia', 'Judgment Breath (çizgi; auralar gizli)', attackRun('Judgment Breath', 'cizgi'), { ...genis, prep: sade }, 24],
  ['tutsak-dragon', 'ejder-isin-tutsak · Captive Dragon', 'Continent Roar Breath (çizgi; auralar gizli)', attackRun('Continent Roar Breath', 'cizgi'), { ...genis, prep: sade }, 24],
  ['dragon-of-hexonia-a', 'ejder-isin-muhur · Dragon of Hexonia', 'Ten Seals Breath (çizgi; auralar gizli)', attackRun('Ten Seals Breath', 'cizgi'), { ...genis, prep: sade }, 24],
  ['dragon-of-hexonia-a', 'ejder-nefes-hexonia · Dragon of Hexonia', 'Judgment Breath (koni; auralar gizli)', attackRun('Judgment Breath', 'koni'), { ...genis, prep: sade }, 24],
  ['tutsak-dragon', 'ejder-nefes-tutsak · Captive Dragon', 'Continent Roar Breath (koni; auralar gizli)', attackRun('Continent Roar Breath', 'koni'), { ...genis, prep: sade }, 24],
  ['dragon-of-hexonia-a', 'ejder-nefes-muhur · Dragon of Hexonia', 'Ten Seals Breath (koni; auralar gizli)', attackRun('Ten Seals Breath', 'koni'), { ...genis, prep: sade }, 24],
  ['kozmik-anka', 'anka-isin · Cosmic Phoenix', 'Star Flame Breath (çizgi; auralar gizli)', attackRun('Star Flame Breath', 'cizgi'), { ...genis, prep: sade }, 24],
  ['kozmik-anka', 'anka-nefes · Cosmic Phoenix', 'Star Flame Breath (koni; auralar gizli)', attackRun('Star Flame Breath', 'koni'), { ...genis, prep: sade }, 24],
  ['kozmik-anka', 'hareketi azalt · Cosmic Phoenix', 'Halo auraları (40 ft): dolgu + halka', yok, yakin, 36],
  ['dragon-of-hexonia-a', 'hareketi azalt · Dragon of Hexonia', 'Ten Seals aurası (300 ft) bütün haritayı kapsar: çizilmez', yok, yakin, 36],
  ['taban:solar:vanguard-yatagan', 'aura-uyku · Ağır Uyku Havası', 'temsilî: Atalet bu gücü henüz kullanmıyor', yok, yakin, 11, { sprite: 'aura-uyku', en: 9 }],
  ['taban:solar:vanguard-yatagan', 'goz-tavus · Bin Göz', 'temsilî: Yalın bu gücü henüz kullanmıyor', yok, yakin, 7.5, { sprite: 'goz-tavus', en: 3 }],
];
/** `?kume=anka`: ANKA-ZEMIN, Celestial Glide'ın yerde bıraktığı alev (yalnız kalıcı zemin; ışın çizilmez). */
const ANKA: typeof SAHNE = [
  ['kozmik-anka', 'zemin-anka-dusman · düşman Cosmic Phoenix', 'Celestial Glide sonrası Kozmik Anka Alevi', attackRun('Celestial Glide'), { ...genis, prep: sade }, 15],
  ['kozmik-anka', 'zemin-anka-dost · partinin Cosmic Phoenix\'i', 'Celestial Glide sonrası Kozmik Anka Alevi', attackRun('Celestial Glide'), { ...genis, prep: sade, boss: { side: 'party', ownerId: 'p1' }, hero: { side: 'enemies', ownerId: undefined } }, 15],
];
const CX = 17.2; const W = 470; const H = 330;

/** `?canli`: hareketli (varsayılan sabit kare). */
const CANLI = new URLSearchParams(location.search).has('canli');
const jetonYeri = (c: Combatant) => hexCenter(c.pos as Offset);
const geo = { hexCenter, tokenCenter: jetonYeri, hexW: HEX_W, hexH: HEX_W * Math.sqrt(3) / 2 };

/** `?eylem=<kimlik>:<ad>,…`: saldırı, yetenek ya da efsanevi eylem; hangisiyse. */
const istenen = new URLSearchParams(location.search).get('eylem')?.split(',').map((x): (typeof SAHNE)[number] => {
  const i = x.lastIndexOf(':'); const id = x.slice(0, i); const ad = x.slice(i + 1);
  return [id, `${id} · ${ad}`, '', (s, t) => attackRun(ad)(s, t) ?? abilityRun(ad)(s, t) ?? legendRun(ad)(s, t), uzak, 12];
});

function Kare({ s: [id, baslik, not, run, f, genislik = 6.9, temsili] }: { s: (typeof SAHNE)[number] }) {
  const [{ state, events, hata }, set] = useState<{ state: BattleState; events: BattleEvent[]; hata?: string }>(() => ({ state: monsterField(id, f), events: [] }));
  useEffect(() => {
    let ev: BattleEvent[] | null = null;
    for (const seed of [11, 12, 13, 14]) { ev = run(state, seed); if (ev?.length) break; }
    if (!ev) set((x) => ({ ...x, hata: 'eylem tetiklenmedi' }));
    else if (ev.length) set({ state: applyEvents(state, ev), events: ev });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const merkez = genislik > 12 ? hexCenter(o(15, 10)) : { x: hexCenter(o(17, 10)).x + HEX_W * 0.15, y: hexCenter(o(17, 10)).y };
  const w = HEX_W * genislik; const h = (w * H) / W;
  const jeton = Object.values(state.combatants).filter((c) => c.pos && c.id !== 'E' && !c.poolId?.includes('yok') && (genislik > 20 || Math.abs(c.pos.col - CX) < 8));
  return (
    <figure style={{ margin: 0, background: '#15181e', borderRadius: 6, overflow: 'hidden', width: W }}>
      <svg width={W} height={H} viewBox={`${merkez.x - w / 2} ${merkez.y - h / 2} ${w} ${h}`} style={{ display: 'block', background: '#3a4038', isolation: 'isolate' }}>
        {Array.from({ length: 31 }, (_, i) => Array.from({ length: 21 }, (_x, j) => <polygon key={`${i}-${j}`} points={hexPoints(o(i, j))} fill="#3f463c" stroke="#6b7466" strokeWidth={1} />))}
        <FxGround state={state} enabled reduceMotion={!CANLI} geo={geo} used={0} tokenUsed={new Map()} />
        {jeton.map((c) => {
          const p = jetonYeri(c); const r = HEX_W * (c.id === 'D' ? 0.36 : 0.26) * tokenScaleAt(c, state);
          return c.avatar && c.id === 'D' ? <AvatarCircle key={c.id} avatar={c.avatar} cx={p.x} cy={p.y} r={r} figure={bossFigure(c.avatar.src)} eager />
            : <circle key={c.id} cx={p.x} cy={p.y} r={r} fill={c.side === 'party' ? '#4f7fb8' : '#8a4a4a'} stroke="#dfe6ee" strokeWidth={2} />;
        })}
        {temsili && state.combatants.D?.pos && (() => { const p = jetonYeri(state.combatants.D!); const w1 = HEX_W * temsili.en; return <Strip s={FX[temsili.sprite]!} x={p.x - w1 / 2} y={p.y - w1 / 2} w={w1} h={w1} animated={false} />; })()}
        <FxShots state={state} events={baslik.startsWith('zemin-') ? [] : events} enabled reduceMotion={!CANLI} geo={geo} lead={() => 0} onActive={() => undefined} />
      </svg>
      <figcaption style={{ padding: '6px 10px', fontSize: 15 }}><b>{baslik}</b><br /><span style={{ opacity: 0.75 }}>{hata ?? not}</span></figcaption>
    </figure>
  );
}

await Promise.all([loadMonsters(), loadClassData(), ensureLang()]);
removeStaticSplash();
createRoot(document.getElementById('root')!).render(
  <div data-testid="kontak" style={{ display: 'grid', gridTemplateColumns: `repeat(4, ${W}px)`, gap: 10, padding: 12, background: '#1c1f26', color: '#ddd', fontFamily: 'sans-serif', width: 'max-content' }}>
    {(istenen ?? ({ kesim2: KESIM2, anka: ANKA }[new URLSearchParams(location.search).get('kume') ?? ''] ?? SAHNE)).map((s) => <Kare key={s[1]} s={s} />)}
  </div>,
);
