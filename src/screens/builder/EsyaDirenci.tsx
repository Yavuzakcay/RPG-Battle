/** Görev METIN-DUZELT PR H: eşyanın verdiği direncin türleri (Koruyucu Ejderha Mührü; `src/rules/esyaDirenc.ts`). */
import type { Item } from '../../data';
import { direncSec, direncSecimiOf } from '../../rules/esyaDirenc';
import { t } from '../../i18n';

export function EsyaDirenci({ item, secilen, onChange }: { item: Item; secilen: readonly string[] | undefined; onChange: (turler: string[]) => void }): JSX.Element | null {
  const s = item.direncSecimi;
  if (!s) return null;
  const W = t().builder.wiz;
  const l = direncSecimiOf(s, secilen);
  return <span className="esya-direnc">{l.map((tur, i) => (
    <label key={i} className="bound-weapon item-resist"><small>{W.itemResist(i + 1)}</small>
      <select aria-label={`${item.name}: ${W.itemResist(i + 1)}`} value={tur} onChange={(e: { target: { value: string } }) => onChange(direncSec(s, l, i, e.target.value))}>
        {s.turler.map((x) => <option key={x} value={x}>{W.optionName[x] ?? x}</option>)}
      </select></label>))}</span>;
}
