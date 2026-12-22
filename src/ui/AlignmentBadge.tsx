/**
 * Kuyruk K51: karakter kartında küçük hizalanma etiketi (tembel parça; ana parçaya girmez). Dokununca ibreli ızgara
 * ve katlı sekiz eksen açılır. Game Master "gizli" yaptıysa görünmez. Kuyruk K52: son kayıt Moral değiştirdiyse kısa bildirim ("Vicdan: Moral −1").
 */
import { useState } from 'react';
import { alignmentOf, axisValues, labelOf, labelPath, type Alignment } from '../rules/alignment';
import { AlignmentGrid } from './AlignmentGrid';
import { AlignmentAxes } from './AlignmentAxes';
import { Fold } from './settings/SegRow';
import { getLang, t } from '../i18n';

export default function AlignmentBadge(props: { value: Alignment | undefined }) {
  const [open, setOpen] = useState(false);
  const a = alignmentOf(props.value);
  if (a.gizli) return null;
  const H = t().view.hizalanma;
  const last = [...a.gunluk].reverse().find((e) => !e.geriAlindi);
  const note = last?.moral?.delta ? H.cardNote(H.cardTag[last.moral.nedenler[0] ?? 'vicdan'] ?? '', last.moral.delta) : null;
  return (
    <span className="align-badge">
      <button type="button" className="align-chip" aria-expanded={open} title={t().view.hizalanma.title} onClick={() => setOpen((o) => !o)}>
        ⚖ {labelOf(a, getLang())}
      </button>
      {note && <small className="align-note">{note}</small>}
      {open && labelPath(a, getLang()).length > 0 && <small className="align-path">{H.path}: {labelPath(a, getLang()).join(' → ')}</small>}
      {open && <span className="align-pop"><AlignmentGrid value={a} start={a.baslangic} small /><Fold title={H.axesTitle} className="align-axes-fold"><AlignmentAxes value={axisValues(a)} /></Fold></span>}
    </span>
  );
}
