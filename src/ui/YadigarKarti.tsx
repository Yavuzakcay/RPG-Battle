/**
 * Görev YADIGAR-IKON (yalnız görünüm ve bilgi): alt sınıfın yadigârı, varsa ikinci eşyaları ve Wizard asası. `kompakt`: oluşturucunun
 * alt sınıf kartı (96 px ikon, asa yok). Görev ALT-SINIF-ESYA: `AltSinifEsyan` Donanım adımının ve karakter kartının bloğu; güç vermez,
 * çıkarılamaz, alt sınıfla değişir. Silah ya da kalkan biçimli olanda hangi eşyada göründüğü yazar.
 */
import { t } from '../i18n';
import { yadigarKucuk, yadigarMetni, yadigarOf } from './yadigar';
import { acikAltSiniflar, takimYadigari, yadigarAilesi, yadigarBicimi } from '../rules/altSinifEsya';
import { ozelTurAdi } from '../rules/turAdi';
import type { CharacterSheet } from '../rules/stats';
import './yadigar.css';

const BASE = import.meta.env.BASE_URL;

type Eser = { ikon: string; ad: string; metin: string };
function Satir({ k0, px, kucuk }: { k0: Eser; px: number; kucuk?: boolean }) {
  const o = yadigarMetni(k0), b = yadigarBicimi(o.ikon), a = yadigarAilesi(o.ikon), L = t().dex.yadigar;
  const f = takimYadigari(o.ikon), tur = (x: string) => ozelTurAdi({ id: '', aile: x }) ?? x;
  const nerede = a ? L.aile(tur(a)) : f ? L.hep(tur(f)) : b && L.shape(b[0] as string);
  // Kendisi bir aile olan yadigâr (Keskin Ezgi Kılıcı) ailenin 7. evresinin çizimiyle; `o.ikon` kimlik olarak kalır.
  const cizim = a ? `esya/${a}-l7.webp` : o.ikon;
  return (
    <li className="yadigar-satir" data-yadigar={o.ikon.replace(/^.*\/|\.webp$/g, '')}>
      <img src={`${BASE}${kucuk ? yadigarKucuk(cizim) : cizim}`} alt="" width={px} height={px} loading="lazy" decoding="async" draggable={false} />
      <div><b>{o.ad}</b><p>{o.metin}</p>{nerede && <p className="mute yadigar-bicim">{nerede}</p>}</div>
    </li>
  );
}

export function YadigarKarti(props: { classId: string; subclassId: string | undefined; kompakt?: boolean }) {
  const k = yadigarOf(props.classId, props.subclassId);
  if (!k) return null;
  const L = t().dex.yadigar;
  const px = props.kompakt ? 64 : 96, kucuk = !!props.kompakt;
  return (
    <section className={props.kompakt ? 'yadigar yadigar-kompakt info-card' : 'yadigar dex-sec'} data-testid="yadigar">
      {props.kompakt ? <b className="yadigar-baslik">{L.title}</b> : <h3>{L.title}</h3>}
      <ul>
        {[k.subclassRelic, ...(k.ek ?? [])].map((o) => <Satir key={o.ikon} k0={o} px={px} kucuk={kucuk} />)}
        {k.asa && !props.kompakt && <Satir k0={{ ...k.asa, metin: L.staff }} px={px} />}
      </ul>
      <p className="mute yadigar-not">{L.note}</p>
    </section>
  );
}

/** Karakterin alt sınıf eşyaları (çoklu sınıfta her alt sınıf); alt sınıf açılmamışsa çizilmez. */
export function AltSinifEsyan({ sheet }: { sheet: CharacterSheet }) {
  const list = acikAltSiniflar(sheet).flatMap((e) => { const k = yadigarOf(e.classId, e.subclassId); return k ? [k.subclassRelic, ...(k.ek ?? []), ...(k.asa ? [{ ...k.asa, metin: t().dex.yadigar.staff }] : [])] : []; });
  if (!list.length) return null;
  const L = t().dex.yadigar;
  return (
    <section className="yadigar yadigar-kompakt info-card" data-testid="alt-sinif-esyan">
      <b className="yadigar-baslik">{L.own}</b>
      <ul>{list.map((o) => <Satir key={o.ikon} k0={o} px={56} kucuk />)}</ul>
      <p className="mute yadigar-not">{L.note}</p>
    </section>
  );
}
