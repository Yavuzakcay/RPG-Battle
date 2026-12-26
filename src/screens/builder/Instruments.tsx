/**
 * UNUTULANLAR-1 PR 3: donanım adımında çalgılar. Bard'da (`data/calgi.json` `siniflar`) hep, diğer sınıflarda çalgı seçiliyken görünür;
 * herkes "Eşya ekle ▸ Çalgılar" listesinden de alabilir. Seçilen çalgının üç çizimi arasından biri seçilir (yalnız görünüm).
 */
import { items } from '../../data';
import type { CharacterSheet } from '../../rules/stats';
import { classesOf } from '../../rules/mcHook';
import { CALGI_GORUNUM, CALGI_IDS, calgiGorsel, calgiSecimi, calgiSinifi, calgiTr } from '../../ui/calgi';
import { itemDetail } from '../../ui/equipmentText';
import { t } from '../../i18n';
import { Fold, InfoPop, toggle } from './shared';

const BASE = import.meta.env.BASE_URL;
const Ad = ({ id, name }: { id: string; name: string }) => { const tr = calgiTr(id, name); return <b>{name}{tr && <small className="mute"> · {tr}</small>}</b>; };

export function Instruments({ s, set }: { s: CharacterSheet; set: (p: Partial<CharacterSheet>) => void }) {
  const W = t().builder.wiz;
  const all = CALGI_IDS.flatMap((id) => items.find((i) => i.id === id) ?? []);
  const chosen = all.filter((i) => s.itemNames.includes(i.name));
  if (!chosen.length && !classesOf(s).some((c) => calgiSinifi(c.classId))) return null;
  const rest = all.filter((i) => !s.itemNames.includes(i.name));
  const sil = (id: string, name: string) => {
    const { [id]: _eski, ...kalan } = s.calgiGorunum ?? {};
    set({ itemNames: toggle(s.itemNames, name, false), calgiGorunum: Object.keys(kalan).length ? kalan : undefined });
  };
  return (
    <div className="eq-group eq-calgi">
      <p className="counters"><b>{W.calgi}</b> <span>{W.calgiSayi(chosen.length)}</span></p>
      <p className="mute limit-note">{W.calgiNot}</p>
      {!chosen.length && <p className="mute">{W.calgiYok}</p>}
      <ul className="eq-list">
        {chosen.map((it) => (
          <li key={it.id} className="eq-row on">
            <span className="eq-main"><Ad id={it.id} name={it.name} />
              <span className="calgi-gorunum" role="radiogroup" aria-label={it.name}>
                {CALGI_GORUNUM.map((n) => (
                  <button key={n} type="button" role="radio" aria-checked={calgiSecimi(s, it.id) === n} className={calgiSecimi(s, it.id) === n ? 'on' : ''}
                    aria-label={W.calgiGorunum(it.name, n)} title={W.calgiGorunum(it.name, n)} onClick={() => set({ calgiGorunum: { ...s.calgiGorunum, [it.id]: n } })}>
                    <img src={`${BASE}${calgiGorsel(it.id, n, true)}`} alt="" width={48} height={48} loading="lazy" draggable={false} /></button>
                ))}
              </span></span>
            <InfoPop text={itemDetail(it)} />
            <button type="button" className="ghost eq-remove" aria-label={W.removeItem(it.name)} onClick={() => sil(it.id, it.name)}>×</button>
          </li>
        ))}
      </ul>
      <Fold title={W.calgiEkle} summary={`(${rest.length})`} className="eq-add">
        <div className="calgi-liste">
          {rest.map((it) => (
            <button key={it.id} type="button" className="pick-card calgi-kart" title={itemDetail(it)} onClick={() => set({ itemNames: toggle(s.itemNames, it.name, true) })}>
              <img src={`${BASE}${calgiGorsel(it.id, 1, true)}`} alt="" width={48} height={48} loading="lazy" draggable={false} /><Ad id={it.id} name={it.name} />
            </button>
          ))}
        </div>
      </Fold>
    </div>
  );
}
