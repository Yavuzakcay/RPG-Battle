/**
 * Görev AKIN-20: adı olan savaş görevi (`state.goals.ad`) savaş ekranında: üst şeritte adı, ilerlemesi ve kaybettiren koşullar;
 * sonuç kartında tamamlandı / tamamlanmadı ve Akın'daysa ödüle etkisi. Yalnız çizim.
 */
import { gorevHali, gorevSecenekleri, type GorevHali } from '../app/gorevDurumu';
import { civiliansAlive } from '../battle/common';
import { failHit, goalStatus } from '../battle/goals';
import type { BattleState, Goal } from '../battle/types';
import { getLang, t } from '../i18n';
import { failText, goalText } from './goalText';

const SIMGE: Record<GorevHali, string> = { suruyor: '⚑', tamam: '✓', kacti: '✗', yapilmadi: '✗', basarisiz: '✗' };
const RENK: Record<GorevHali, string> = { suruyor: 'open', tamam: 'done', kacti: 'failed', yapilmadi: 'failed', basarisiz: 'failed' };

/** Hedefin ilerlemesi: turlu hedefte kaçıncı turda olunduğu, öbürlerinde hedefin metni. */
function adim(g: Goal, s: BattleState): string {
  const G = t().goals.mission;
  if (g.kind === 'survive' && g.rounds) return G.round(Math.min(g.rounds, Math.max(1, s.round)), g.rounds);
  return goalText(g, s);
}

export function GorevSeridi({ state }: { state: BattleState }) {
  const g = state.goals;
  if (!g?.ad) return null;
  const G = t().goals.mission;
  const hal = gorevHali(state);
  const secenekler = gorevSecenekleri(state);
  const fail = g.fail ?? [];
  const masum = fail.some((f) => f.kind === 'civilians') ? Object.values(state.combatants).filter((c) => c.civilian).length : 0;
  return (
    <div className="goals-strip gorev" aria-label={G.title} data-testid="gorev-serit" data-hal={hal}>
      <strong className={`goal ${RENK[hal]}`}>{SIMGE[hal]} {g.ad[getLang()]}</strong>
      {hal === 'kacti' ? <span className="goal">{G.missed}</span> : secenekler.map((o, i) => (
        <span key={i} className="goal adim">{i > 0 ? `${G.or} ` : ''}{o.map((x) => `${goalStatus(state, x) === 'done' ? '✓ ' : ''}${adim(x, state)}`).join(' · ')}</span>
      ))}
      {masum > 0 && <span className="goal adim">{G.civilians(civiliansAlive(state), masum)}</span>}
      {hal !== 'kacti' && fail.map((f, i) => <span key={`f${i}`} className={`goal fail${failHit(state, f) ? ' failed' : ''}`}>✗ {failText(f, state)}</span>)}
    </div>
  );
}

/** Sonuç kartındaki satır. `akin`: ödüle etkisi de yazılır (parti yenildiyse yazılmaz: koşu bitti). */
export function GorevSonucu({ state, akin }: { state: BattleState; akin: boolean }) {
  const ad = state.goals?.ad;
  if (!ad) return null;
  const G = t().goals.mission;
  const hal = gorevHali(state);
  const etki = akin && (state.winner === 'party' || hal === 'basarisiz') ? G.reward[hal] : '';
  return (
    <div className="gorev-sonuc" data-testid="gorev-sonuc" data-hal={hal}>
      <strong className={`goal ${RENK[hal]}`}>{SIMGE[hal]} {hal === 'tamam' ? G.done : hal === 'basarisiz' ? G.failed : G.notDone}</strong> <span>{ad[getLang()]}</span>
      {etki ? <small>{etki}</small> : null}
    </div>
  );
}
