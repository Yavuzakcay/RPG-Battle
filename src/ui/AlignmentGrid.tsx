/**
 * Kuyruk K51: hizalanma 3×3 ızgarası (sütunlar Düzenli · Tarafsız · Kaotik, satırlar İyi · Tarafsız · Kötü). İbre
 * değerin yeri (Düzen +100 solda, İyilik +100 üstte), isteğe bağlı başlangıç işareti; etkin kutu vurgulu. İki eksen
 * çubuğu, katlanır on iki eksen (`axes`; HIZALANMA-8EKSEN) ve etiket isteğe bağlı. Oluşturucu, Game Master paneli ve karakter kartı ortak kullanır.
 */
import { ALIGN, axesOf, bucketOf, DUZEN_EKSENLERI, eksenAdi, ERDEM_EKSENLERI, labelOf, type Alignment, type Axes, type Bucket, type Point } from '../rules/alignment';
import { getLang, t } from '../i18n';
import './alignment.css';

const pct = (v: number) => `${((ALIGN.eksen - v) / (2 * ALIGN.eksen)) * 100}%`;
/**
 * Izgaradaki yer (0–100, artı uç 0): kare sınırları etiket eşiğinde (eşiğin altı orta üçte bir, üstü dış üçte bir), ibre etiketin
 * karesinde durur. Çubuklar doğrusal (`pct`).
 */
export function gridPos(v: number): number {
  const e = ALIGN.esik - 0.5, a = Math.abs(v), third = 100 / 3;
  const off = a <= e ? (a / e) * (third / 2) : third / 2 + ((a - e) / (ALIGN.eksen - e)) * third;
  return 50 - Math.sign(v) * off;
}
const gridPct = (v: number) => `${gridPos(v)}%`;
const idx: Record<Bucket, number> = { pos: 0, neu: 1, neg: 2 };

/**
 * Görev ARAYUZ-SADE-8 (S15): `pick` verilirse ızgaranın kareleri seçim düğmesidir (9 ayrı düğme yerine; aynı `onPick`,
 * aynı kare kimlikleri `data-kare`): seçili kare `sel`, önerilen kare etiketli, `locked` iken yalnız seçili kare açık.
 * `noNeedle`: değer yalnız vurgu için (ibre ve başlangıç işareti çizilmez).
 */
export interface GridPick { rec: { d: Bucket; g: Bucket }; sel: { d: Bucket; g: Bucket }; locked: boolean; onPick: (d: Bucket, g: Bucket) => void }
const ORDER: Bucket[] = ['pos', 'neu', 'neg'];

/** HIZALANMA-8EKSEN: dört Düzen ve sekiz erdem ekseni çubukları, katlı (eksi uç solda; Düzen ve İyilik bunların ortalaması). */
export function AxisBars(props: { value: Axes }) {
  const H = t().view.hizalanma;
  return (
    <details className="align-axes">
      <summary>{H.axes}</summary>
      <p className="mute">{H.axesHelp}</p>
      {([[H.law, DUZEN_EKSENLERI], [H.good, ERDEM_EKSENLERI]] as const).map(([title, list]) => <div key={title} className="align-bars">
        <b>{title}</b>
        {list.map((k) => {
          const n = eksenAdi(k), v = props.value[k];
          return (
            <label key={k} data-eksen={k}><span className="align-axis"><span>{n.neg}</span><b>{v > 0 ? `+${v}` : v}</b><span>{n.pos}</span></span>
              <span className="align-bar axis"><i style={{ left: pct(-v) }} /></span></label>
          );
        })}
      </div>)}
    </details>
  );
}

export function AlignmentGrid(props: { value: Point; start?: { duzen: number; iyilik: number }; bars?: boolean; axes?: boolean; label?: Alignment; small?: boolean; pick?: GridPick; noNeedle?: boolean }) {
  const H = t().view.hizalanma;
  const d = bucketOf(props.value.duzen, props.label?.kova?.duzen), g = bucketOf(props.value.iyilik, props.label?.kova?.iyilik);
  const pick = props.pick;
  return (
    <div className={`align-wrap${props.small ? ' small' : ''}${pick ? ' picking' : ''}`}>
      <div className="align-grid" {...(pick ? { role: 'radiogroup', 'aria-label': H.pickTitle } : { role: 'img', 'aria-label': `${H.law} ${props.value.duzen}, ${H.good} ${props.value.iyilik}` })}>
        {[0, 1, 2].map((r) => [0, 1, 2].map((c) => {
          if (!pick) {
            return (
              <span key={`${r}${c}`} className={`align-cell${r === idx[g] && c === idx[d] ? ' on' : ''}`}>
                {!props.small && <small>{r === 1 && c === 1 ? '' : `${H.cols[c]} ${H.rows[r]}`}</small>}
              </span>
            );
          }
          const cd = ORDER[c] as Bucket, cg = ORDER[r] as Bucket;
          const on = pick.sel.d === cd && pick.sel.g === cg;
          const isRec = pick.rec.d === cd && pick.rec.g === cg;
          const label = cd === 'neu' && cg === 'neu' ? 'True Neutral' : `${H.cols[c]} ${H.rows[r]}`;
          return (
            <button key={`${r}${c}`} type="button" role="radio" aria-checked={on} aria-label={isRec ? `${label} · ${t().reco.tag}` : label}
              disabled={pick.locked && !on} data-kare={`${cd}-${cg}`} className={`align-cell pick${on ? ' on' : ''}${isRec ? ' rec' : ''}`}
              onClick={() => pick.onPick(cd, cg)}>
              <small>{label}</small>{isRec ? <small className="reco-tag">{t().reco.tag}</small> : null}
            </button>
          );
        }))}
        {props.start && !props.noNeedle && <i className="align-start" style={{ left: gridPct(props.start.duzen), top: gridPct(props.start.iyilik) }} title={H.start} />}
        {!props.noNeedle && <i className="align-needle" style={{ left: gridPct(props.value.duzen), top: gridPct(props.value.iyilik) }} title={H.now} />}
      </div>
      {props.label && <b className="align-label">{labelOf(props.label, getLang())}</b>}
      {props.bars && (
        <div className="align-bars">
          {(['duzen', 'iyilik'] as const).map((k) => (
            <label key={k}><span>{k === 'duzen' ? H.law : H.good} {props.value[k]}</span>
              <span className="align-bar"><i style={{ left: pct(props.value[k]) }} /></span></label>
          ))}
        </div>
      )}
      {(props.bars || props.axes) && <AxisBars value={axesOf(props.value)} />}
    </div>
  );
}
