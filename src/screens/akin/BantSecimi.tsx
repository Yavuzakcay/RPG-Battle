/** Akın ekranı ve Game Master kurulumunun ortak seçim düğmeleri ve seviye bandı (parti seviyesine göre uyarısıyla). */
import { t } from '../../i18n';
import { partiSeviyesi } from '../../journey/akin';
import { AKIN_BANTLAR, partiBandi } from '../../journey/akinTablo';

export function Secim<T extends string | number | boolean>(props: { label: string; value: T; options: (readonly [T, string])[]; onPick: (v: T) => void; show?: boolean }) {
  return (
    <div className="akin-secim">
      {props.show && <span className="akin-etiket">{props.label}</span>}
      <div className="akin-seg" role="radiogroup" aria-label={props.label}>
        {props.options.map(([v, ad]) => <button key={String(v)} type="button" role="radio" aria-checked={props.value === v} className={props.value === v ? 'on' : ''} onClick={() => props.onPick(v)}>{ad}</button>)}
      </div>
    </div>
  );
}

export function BantSecimi(props: { bant: number; seviyeler: readonly number[]; onPick: (bant: number) => void }) {
  const A = t().akin;
  const [alt, ust] = AKIN_BANTLAR[props.bant - 1] as readonly [number, number];
  const lv = partiSeviyesi(props.seviyeler);
  return (
    <>
      <Secim label={A.band} value={props.bant} options={AKIN_BANTLAR.map(([a, b], i) => [i + 1, `${a}–${b}`])} onPick={props.onPick} show />
      {props.seviyeler.length > 0 && props.bant !== partiBandi(props.seviyeler) && <p className="akin-uyari" role="status" data-testid="akin-bant-uyari">{lv < alt ? A.under(lv, alt, ust) : A.over(lv, alt, ust)}</p>}
    </>
  );
}
