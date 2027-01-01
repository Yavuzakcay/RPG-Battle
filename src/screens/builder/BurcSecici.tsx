/** Görev ASTROLOG-BURC: Burç Ruhu seçimi: 12 ikon, altında seçili burcun tek satırlık bonusu (oluşturucu ve uzun dinlenme seçimi). */
import { BURCLAR, BURC_VARSAYILAN, burcById, burcIkon } from '../../rules/burc';
import { getLang } from '../../i18n';

export function BurcSecici(props: { ad: string; secili?: string; onSec: (id: string) => void }) {
  const lang = getLang();
  const on = burcById(props.secili) ?? burcById(BURC_VARSAYILAN)!;
  return (
    <div className="burc-sec">
      <div className="burc-izgara" role="group" aria-label={props.ad}>
        {BURCLAR.map((b) => (
          <button key={b.id} type="button" className={`burc${b.id === on.id ? ' on' : ''}`} aria-pressed={b.id === on.id} title={b.kisa[lang]} onClick={() => props.onSec(b.id)}>
            <img src={burcIkon(b.id, true)} alt="" width={56} height={56} loading="lazy" decoding="async" />
            <span>{b.ad[lang]}</span>
          </button>
        ))}
      </div>
      <p className="burc-bonus" aria-live="polite"><b>{on.simge} {on.ad[lang]}:</b> {on.kisa[lang]}</p>
    </div>
  );
}
