/**
 * Görev TESLIM: Game Master'ın "Teslim oldu" düğmeleri (düşmanın çekmecesinde; onaylı) ve savaş sonunda teslim olanların
 * akıbeti (Bağışla / Esir al / Öldür; yalnız hizalanma açıkken sorulur). Yalnız komut gönderir.
 */
import { teslimOlabilenler, teslimOlanlar, teslimProblem } from '../../battle/teslim';
import { TESLIM_KARARLARI, teslimOn, type TeslimKarari } from '../../battle/teslimSurum';
import type { BattleState, Combatant } from '../../battle/types';
import { alignmentEnabled } from '../../app/features';
import { displayName } from '../../battle/civilianLooks';
import { t } from '../../i18n';

/** Çekmece satırı: bu düşman ya da kalanların hepsi. Teslim olamayan yaratıkta hiç çizilmez. */
export function TeslimSatiri(props: { c: Combatant; state: BattleState; onAsk: (ids: string[]) => void }) {
  const T = t().battle.teslim;
  if (!teslimOn(props.state) || props.state.status !== 'active' || teslimProblem(props.state, props.c)) return null;
  const hepsi = teslimOlabilenler(props.state).map((x) => x.id);
  return (
    <p className="teslim-row" data-testid="teslim-satiri">
      <button type="button" className="hud-btn small" onClick={() => props.onAsk([props.c.id])}>🏳 {T.button}</button>
      {hepsi.length > 1 && <button type="button" className="hud-btn small" onClick={() => props.onAsk(hepsi)}>{T.all(hepsi.length)}</button>}
    </p>
  );
}

export function TeslimOnayi(props: { ids: string[]; state: BattleState; left: number; onCancel: () => void; onGo: () => void }) {
  const T = t().battle.teslim;
  const ilk = props.state.combatants[props.ids[0] ?? ''];
  return (
    <div className="bubble warn" style={{ left: props.left, top: 60, width: 280 }} role="dialog" aria-label={T.button} data-testid="teslim-onay">
      <strong>{props.ids.length > 1 ? T.titleAll(props.ids.length) : T.title(ilk ? displayName(ilk) : '?')}</strong>
      <small>{T.text}</small>
      <div className="choice">
        <button type="button" className="ghost" onClick={props.onCancel}>{t().common.cancel}</button>
        <button type="button" onClick={props.onGo}>{T.go}</button>
      </div>
    </div>
  );
}

/** Savaş sonu: kazanılan savaşta teslim olan varsa Game Master'a sorulur; karar verilince sonucu yazar (izleyen yalnız sonucu görür). */
export function TeslimAkibeti(props: { state: BattleState; onChoose?: (k: TeslimKarari) => void }) {
  const T = t().battle.teslim;
  const n = teslimOlanlar(props.state).length;
  if (!n || props.state.winner !== 'party' || !alignmentEnabled()) return null;
  const karar = props.state.teslimKarari;
  if (karar) return <p className="teslim-akibet" data-testid="teslim-akibet">🏳 {T.chosen} <b>{T.done[karar.choice]}</b></p>;
  if (!props.onChoose) return null;
  return (
    <div className="teslim-akibet" role="group" aria-label={T.ask(n)} data-testid="teslim-akibet">
      <strong>🏳 {T.ask(n)}</strong>
      <span className="choice">{TESLIM_KARARLARI.map((k) => <button type="button" key={k} onClick={() => props.onChoose?.(k)}>{T.choices[k]}</button>)}</span>
      <small>{T.askNote}</small>
    </div>
  );
}
