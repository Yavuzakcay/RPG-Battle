/**
 * Görev FUZYON-56 eki 2: Wild Shape biçim seçicilerinin (karakter oluşturucu, Serüven biçim değişimi) ortak arama kutusu ve
 * "Hepsi / Hayvan / Füzyon" süzgeci. Çip ve metinler çağırma penceresiyle ortak. Füzyon Türkçe adıyla da aranır.
 */
import { isFusionForm } from '../battle/fuzyonBicim';
import { fuzyonAdlari } from '../data';
import { t } from '../i18n';
import { Cip } from './dudukOrtak';

export interface BicimSuzgec { ara: string; tur: 'hayvan' | 'fuzyon' | null }
export const BOS_SUZGEC: BicimSuzgec = { ara: '', tur: null };

export function bicimUyar(m: { id: string; name: string }, s: BicimSuzgec): boolean {
  if (s.tur && (s.tur === 'fuzyon') !== isFusionForm(m.id)) return false;
  const q = s.ara.trim();
  // İki küçük harf kuralı da denenir: "Ibex" ile "ı/i" karışmasın.
  return !q || [m.name, fuzyonAdlari.get(m.id)?.tr ?? ''].some((x) => x.toLowerCase().includes(q.toLowerCase()) || x.toLocaleLowerCase('tr').includes(q.toLocaleLowerCase('tr')));
}

export function BicimSuzgeci(props: { deger: BicimSuzgec; onChange: (s: BicimSuzgec) => void }) {
  const D = t().duduk, { deger } = props;
  return (
    <div className="form-suz">
      <input type="search" value={deger.ara} placeholder={D.ara} aria-label={D.ara} data-testid="form-ara" onChange={(e: { target: { value: string } }) => props.onChange({ ...deger, ara: e.target.value })} />
      <div className="chips" role="radiogroup" aria-label={D.ara}>
        {([null, 'hayvan', 'fuzyon'] as const).map((x) => <Cip key={x ?? 'hepsi'} radyo acik={deger.tur === x} testid={`form-suz-${x ?? 'hepsi'}`} onClick={() => props.onChange({ ...deger, tur: x })}>{D.suz[x ?? 'turHepsi']}</Cip>)}
      </div>
    </div>
  );
}
