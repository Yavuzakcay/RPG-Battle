/**
 * Görev YOLDAS-DUDUK: karakterin yanındaki düdük düğmesi (tembel; Akın ve Game Master kurulumu). Dokununca pencere açılır: oyuncuda
 * düdükleri ve sık çağırdıkları, `gm` iken Game Master'ın verdiği düdükler ve yoldaş izni. `kilit`: bu cihazdan değişmemesinin nedeni.
 */
import { useEffect, useRef, useState } from 'react';
import { izinSayisi } from '../app/duduk';
import { GERI, useGeri } from '../app/geriTusu';
import { t } from '../i18n';
import type { SavedCharacter } from '../rules/builder';
import { tasidigiDudukler } from '../rules/duduk';
import { DudukPaneli } from './DudukPaneli';
import { EsyaIkonu } from './EsyaIkonu';
import { DudukIzni } from './gm/DudukIzni';

export interface DudukDugmesiProps { c: SavedCharacter; onUpdate: (c: SavedCharacter) => void; gm?: boolean; kilit?: string | null; /** Savaş sürerken eşya değişmez, izin değişir. */ savas?: boolean }

export function DudukDugmesi(props: DudukDugmesiProps) {
  const { c } = props, D = t().duduk, [acik, setAcik] = useState(false), kapat = useRef<HTMLButtonElement | null>(null);
  const dudukler = tasidigiDudukler(c.sheet), kim = c.sheet.name || t().common.unnamed;
  useEffect(() => { if (acik) kapat.current?.focus(); }, [acik]);
  useGeri(acik, () => setAcik(false), GERI.pencere);
  if (!props.gm && !dudukler.length) return null;
  const baslik = props.gm ? D.gm.pencere(kim) : D.panel(kim);
  return (
    <>
      <button type="button" className={`yoldas-dugme${dudukler.length ? ' dolu' : ''}`} data-testid="duduk-dugme" aria-label={baslik} onClick={() => setAcik(true)}>
        {dudukler.length ? <><EsyaIkonu id={dudukler.at(-1)!} size={28} /><span>{props.gm ? D.gm.ozet(dudukler.length, izinSayisi(c.yoldasIzni)) : D.fold(dudukler.length)}</span></> : <span>+ {D.gm.dudukVer}</span>}
      </button>
      {acik && (
        <div className="yoldas-pencere" data-testid="duduk-panel-pencere" onClick={(e) => { if (e.target === e.currentTarget) setAcik(false); }}
          onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); setAcik(false); } }}>
          <div className="panel" role="dialog" aria-modal="true" aria-label={baslik}>
            <header><h2>{baslik}</h2><button ref={kapat} type="button" className="ghost" data-testid="duduk-panel-kapat" onClick={() => setAcik(false)}>{D.kapat}</button></header>
            {props.kilit && props.gm ? <p className="mute">🔒 {props.kilit}</p> : props.gm ? <DudukIzni c={c} onUpdate={props.onUpdate} dudukler={!props.savas} /> : <DudukPaneli c={c} onUpdate={props.onUpdate} />}
          </div>
        </div>
      )}
    </>
  );
}
