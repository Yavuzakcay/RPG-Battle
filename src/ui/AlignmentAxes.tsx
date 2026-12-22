/**
 * HIZALANMA-8EKSEN: sekiz erdem/günah ekseninin çubukları (solda günah −100, sağda erdem +100) ve Game Master'ın eksen eksen
 * düzenleyicisi. İyilik/Kötülük bu sekizin ortalamasıdır. Oluşturucu, karakter kartı ve Game Master paneli katlı bölümde gösterir.
 */
import { ALIGN, averageOf, VIRTUES, type AxisValues, type FullValue } from '../rules/alignment';
import { t } from '../i18n';
import './alignment.css';

const signed = (n: number) => (n > 0 ? `+${n}` : String(n));

export function AlignmentAxes(props: { value: AxisValues }) {
  const H = t().view.hizalanma;
  return (
    <div className="align-axes">
      {VIRTUES.map((v) => {
        const [sin, virtue] = H.axes[v], n = props.value[v];
        return (
          <div key={v} className="align-axis" data-eksen={v} role="img" aria-label={`${sin} / ${virtue}: ${signed(n)}`}>
            <span className={n < 0 ? 'on' : ''}>{sin}</span><b>{signed(n)}</b><span className={n > 0 ? 'on' : ''}>{virtue}</span>
            <span className="align-axis-bar"><i style={{ left: `${((n + ALIGN.eksen) / (2 * ALIGN.eksen)) * 100}%` }} /></span>
          </div>
        );
      })}
    </div>
  );
}

/** Düzen + sekiz eksen sayı girişi; ortalama (İyilik) canlı gösterilir. `min`: arınmış karakterde sekiz eksenin alt sınırı 0. */
export function AxisEditor(props: { value: FullValue; onChange: (v: FullValue) => void; min?: number }) {
  const H = t().view.hizalanma;
  const { duzen, eksenler } = props.value;
  const set = (d: number, e: AxisValues) => props.onChange({ duzen: d, iyilik: averageOf(e), eksenler: e });
  const num = (e: { target: { value: string } }) => Number(e.target.value) || 0;
  return (
    <div className="align-edit">
      <label><span>{H.law}</span><input type="number" min={-ALIGN.eksen} max={ALIGN.eksen} value={duzen} aria-label={H.law}
        onChange={(e: { target: { value: string } }) => set(num(e), eksenler)} /></label>
      {VIRTUES.map((v) => (
        <label key={v}><span>{H.axes[v].join(' ↔ ')}</span><input type="number" min={props.min ?? -ALIGN.eksen} max={ALIGN.eksen} value={eksenler[v]} aria-label={H.axes[v].join(' ↔ ')}
          onChange={(e: { target: { value: string } }) => set(duzen, { ...eksenler, [v]: num(e) })} /></label>
      ))}
      <p className="mute">{H.average(props.value.iyilik)}</p>
    </div>
  );
}
