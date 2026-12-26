/** Görev YOLDAS-DUDUK: karakterin düdükleri ve sık çağırdıkları (tembel; karakter kartı). Düdük buradan alınıp verilmez: eşyadır. */
import { yoldasCanavari, yoldasKarti } from '../app/yoldas';
import { t } from '../i18n';
import type { SavedCharacter } from '../rules/builder';
import { DUDUKLER, girisCani, sikAdla, sikCikar, tasidigiDudukler, YOLDAS_AD } from '../rules/duduk';
import { dudukSiniri } from './dudukMetni';
import { YaratikOzeti } from './dudukOrtak';
import './duduk.css';
import { EsyaIkonu } from './EsyaIkonu';
import { useCanavarlar } from './YoldasPanel';

/** Özel düdüğün yaratığının hâli: adı ve canı, Exhaustion ya da "düştü". */
export function dudukHali(c: SavedCharacter, id: string): string | null {
  const d = c.dudukDurum?.[id], m0 = d && yoldasCanavari(d), D = t().duduk;
  if (!d || !m0) return null;
  const m = yoldasKarti(m0);
  return `${m.name}: ${d.dustu ? D.engel.dustu : [D.can(girisCani(d, m.id, m.hp), m.hp), d.bitkinlik ? D.bitkinlik(d.bitkinlik) : '', d.kaynak ? t().yoldas.hak : ''].filter(Boolean).join(' · ')}`;
}

export function DudukPaneli(props: { c: SavedCharacter; onUpdate: (c: SavedCharacter) => void; kapali?: string | null }) {
  const D = t().duduk, { c } = props;
  if (!useCanavarlar()) return null;
  const dudukler = tasidigiDudukler(c.sheet), sik = c.sikYoldas ?? [];
  return (
    <div className="duduk-panel" data-testid="duduk-panel">
      <small className="mute">{dudukler.length ? D.help : `${D.bos} ${D.nereden}`}</small>
      {props.kapali && <small className="mute">🔒 {props.kapali}</small>}
      {dudukler.length > 0 && (
        <ul className="duduk-liste">
          {dudukler.map((id) => {
            const hal = dudukHali(c, id);
            return <li key={id} className="duduk-kart duduk-satir" data-testid="duduk-satir"><EsyaIkonu id={id} size={44} /><span className="duduk-bilgi"><strong>{DUDUKLER[id]!.ad}</strong><small className="mute">{dudukSiniri(id)}</small>{hal && <small className={c.dudukDurum?.[id]?.dustu ? 'duduk-neden' : ''}>{hal}</small>}</span></li>;
          })}
        </ul>
      )}
      {(dudukler.length > 0 || sik.length > 0) && <h3>{D.sikBaslik}</h3>}
      {dudukler.length > 0 && sik.length === 0 && <small className="mute">{D.sikBos}</small>}
      {sik.length > 0 && (
        <ul className="duduk-liste">
          {sik.map((x, i) => {
            const m = yoldasCanavari(x), ad = x.ad ?? m?.name ?? x.canavar;
            return (
              <li key={`${x.canavar}:${i}`} className="duduk-kart duduk-satir" data-testid="duduk-sik">
                {m ? <YaratikOzeti m={m} ad={x.ad} /> : <span className="duduk-bilgi"><strong>{ad}</strong><small className="error">{D.kayitYok}</small></span>}
                <span className="duduk-ad">
                  <input key={x.ad ?? ''} type="text" defaultValue={x.ad ?? ''} maxLength={YOLDAS_AD} placeholder={m?.name ?? ''} aria-label={D.ad(ad)} disabled={!!props.kapali}
                    onBlur={(e: { target: { value: string } }) => { if (e.target.value.trim() !== (x.ad ?? '')) props.onUpdate(sikAdla(c, i, e.target.value)); }} />
                  <button type="button" className="ghost" disabled={!!props.kapali} onClick={() => props.onUpdate(sikCikar(c, i))}>{D.cikar}</button>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
