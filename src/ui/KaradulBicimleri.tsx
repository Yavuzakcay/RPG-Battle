/**
 * Görev KARADUL-BICIM (yalnız gösterim): Karadul Çemberi'nin dört örümcek biçimi: resim, seviye ve savaş değerleri. Dungeondex alt sınıf
 * sayfası ve oluşturucunun alt sınıf kartı (`kompakt`). Değerler `data/karadul.json` `bicimler`.
 */
import { getLang, t } from '../i18n';
import data from '../../data/karadul.json';
import { KARADUL_BICIMLERI } from '../battle/karadulBicim';
import { softStyle } from './yumusakJeton';
import './yadigar.css';

const BASE = import.meta.env.BASE_URL;

export function KaradulBicimleri(props: { subclassId: string | undefined; kompakt?: boolean }) {
  if (props.subclassId !== data.subclass.id) return null;
  const L = t().dex.karadul, en = getLang() === 'en', px = props.kompakt ? 64 : 96;
  const can = (c: number | Record<string, number>) => (typeof c === 'number' ? String(c) : Object.entries(c).map(([sv, n], i) => (i ? `${sv}: ${n}` : n)).join(', '));
  return (
    <section className={props.kompakt ? 'yadigar yadigar-kompakt info-card' : 'yadigar dex-sec'} data-testid="karadul-bicimleri">
      {props.kompakt ? <b className="yadigar-baslik">{L.title}</b> : <h3>{L.title}</h3>}
      <ul>
        {KARADUL_BICIMLERI.map((b) => (
          <li key={b.id} className="yadigar-satir" data-bicim={b.id}>
            <img src={`${BASE}${b.jeton}`} alt="" width={px} height={px} loading="lazy" decoding="async" draggable={false} style={softStyle(b.jeton)} />
            <div>
              <b>{en ? b.en : b.tr}</b> <span className="karadul-unvan">{en ? b.unvan.en : b.unvan.tr}</span>
              <p>{L.seviye(b.seviye, t().atolyeUi.sizes[b.boyut] ?? b.boyut)} · {L.deger(can(b.can), b.ac, b.hiz, b.isirik)}</p>
              {b.yetenek && <p className="mute yadigar-bicim">{L.ruhani}</p>}
              {b.ana && <p className="mute yadigar-bicim">{L.ana(b.ana.adet['Leg Strike'] ?? 0, b.ana.bacak.zar, b.ana.bacak.erisimFt, b.ana.direnc, b.ana.efsanevi.uses)}</p>}
            </div>
          </li>
        ))}
      </ul>
      <p className="mute yadigar-not">{L.note(data.karanlikGorusFt)}</p>
    </section>
  );
}
