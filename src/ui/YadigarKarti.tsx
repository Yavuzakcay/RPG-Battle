/**
 * Görev YADIGAR-IKON (yalnız görünüm ve bilgi): alt sınıfın yadigârı, varsa ikinci eşyaları ve (Dungeondex'te) Wizard asası.
 * `kompakt`: oluşturucunun alt sınıf kartı (96 px ikon, asa yok). Etki anlatılmaz; bilgi notu etkinin Serüven'de açılacağını söyler.
 */
import { t } from '../i18n';
import { yadigarKucuk, yadigarMetni, yadigarOf } from './yadigar';
import './yadigar.css';

const BASE = import.meta.env.BASE_URL;

export function YadigarKarti(props: { classId: string; subclassId: string | undefined; kompakt?: boolean }) {
  const k = yadigarOf(props.classId, props.subclassId);
  if (!k) return null;
  const L = t().dex.yadigar;
  const px = props.kompakt ? 64 : 96;
  const satir = (k0: { ikon: string; ad: string; metin: string }) => { const o = yadigarMetni(k0); return (
    <li key={o.ikon} className="yadigar-satir">
      <img src={`${BASE}${props.kompakt ? yadigarKucuk(o.ikon) : o.ikon}`} alt="" width={px} height={px} loading="lazy" decoding="async" draggable={false} />
      <div><b>{o.ad}</b><p>{o.metin}</p></div>
    </li>
  ); };
  const asa = props.kompakt ? undefined : k.asa;
  return (
    <section className={props.kompakt ? 'yadigar yadigar-kompakt info-card' : 'yadigar dex-sec'} data-testid="yadigar">
      {props.kompakt ? <b className="yadigar-baslik">{L.title}</b> : <h3>{L.title}</h3>}
      <ul>
        {satir(k.subclassRelic)}
        {(k.ek ?? []).map(satir)}
        {asa && satir({ ...asa, metin: L.staff })}
      </ul>
      <p className="mute yadigar-not">{L.note}</p>
    </section>
  );
}
