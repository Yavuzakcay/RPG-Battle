/**
 * Görev ILK-SAVAS: savaş ekranının üstündeki eğitim şeridi: adım noktaları, tek cümle, parlayan öğe ve her an "Atla".
 * Yalnız gösterir: komut göndermez. Parlama DOM'a dokunmadan, seçiciye bağlı bir stil öğesiyle verilir (React sınıflarını ezmez).
 */
import type { BattleEvent, BattleState } from '../../battle';
import { ADIMLAR, ipucuOf, siradakiAdim, type EgitimEkrani } from '../../app/ilkSavasAdim';
import veri from '../../../data/ilk-savas.json';
import { t } from '../../i18n';
import './egitim.css';

const PARLA_ADIM = ADIMLAR.filter((a) => a !== 'serbest');

export function EgitimKatmani(props: {
  state: BattleState; events: readonly BattleEvent[]; id: string; ekran: EgitimEkrani;
  /** Zar atılıyor ya da soru açık: parlama beklesin. */ mesgul: boolean;
  /** Yatayda şeridin yeri (px): altta, eylem çubuğunun üstünde; sırası gelen alttaysa üstte (halka menüyü örtmesin). */ yer?: { top?: number; bottom?: number };
  onAtla: () => void; onTekrar: () => void; onBitir: () => void;
}) {
  const E = t().battle.egitim;
  const { state, ekran } = props;
  const adim = siradakiAdim(props.events, props.id);
  const ipucu = ipucuOf(state, adim, props.id, ekran, { buyu: veri.buyu, bonus: veri.bonus });
  const no = adim === 'serbest' ? PARLA_ADIM.length : PARLA_ADIM.indexOf(adim);
  const bitti = state.status === 'finished';
  const parla = props.mesgul || bitti ? '' : ipucu.parla;
  const sec = (ek: string): string => parla.split(', ').map((p) => `.mb-screen ${p}${ek}`).join(', ');
  return (
    <>
      {parla && <style>{`@media (prefers-reduced-motion: no-preference) { ${sec('')} { animation: egitim-parla 1.1s ease-in-out infinite alternate; } } ${sec(':is(button)')} { outline: 3px solid #ffd400; outline-offset: 2px; }`
        + `${sec(':is(polygon, circle)')} { stroke: #ffd400; stroke-width: 5px; }`}</style>}
      <div className="egitim" {...(props.yer ? { style: { top: 'auto', bottom: 'auto', ...props.yer } } : {})} role="status" aria-live="polite" data-testid="egitim" data-adim={bitti ? 'son' : adim} data-ipucu={ipucu.metin}>
        {!bitti && (
          <ol className="egitim-noktalar" aria-label={E.ilerleme(Math.min(no + 1, PARLA_ADIM.length), PARLA_ADIM.length)}>
            {PARLA_ADIM.map((a, i) => <li key={a} className={i < no ? 'tamam' : i === no ? 'simdi' : ''} />)}
          </ol>
        )}
        <p>{E.ipucu[ipucu.metin]}</p>
        {bitti
          ? state.winner === 'party'
            ? <button type="button" className="cta" data-testid="egitim-bitir" onClick={props.onBitir}>{E.bitir}</button>
            : <><button type="button" className="cta" data-testid="egitim-tekrar" onClick={props.onTekrar}>{E.tekrar}</button>
              <button type="button" className="ghost" onClick={props.onAtla}>{E.atla}</button></>
          : <button type="button" className="ghost" data-testid="egitim-atla" onClick={props.onAtla}>{E.atla}</button>}
      </div>
    </>
  );
}
