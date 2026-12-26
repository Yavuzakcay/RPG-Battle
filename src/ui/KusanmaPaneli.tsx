/**
 * Görev KUSANMA PR 2: karakterin kuşandıkları ve çantası (tembel): ikon, ad, değer; Kuşan / Çıkar. Karakter kartı ve Akın ortak.
 * `onIslem` eşya adı ve yönü verir (kuşan: çantadan üstüne; çıkar: üstünden çantaya).
 */
import type { CharacterSheet } from '../rules/stats';
import { maxAttuned } from '../rules/stats';
import { ikiElliler, kusanmaIsle, kusanmaSatirlari, kusanmaTuruAd, kusanmaYetkin, uyumDolu, type KusanmaSatiri } from '../rules/kusanma';
import { takmaEngeli } from '../rules/takmaKosulu';
import type { SavedCharacter } from '../rules/builder';
import { t } from '../i18n';
import { EsyaIkonu } from './EsyaIkonu';
import { esyaSahibi } from '../rules/altSinifEsya';
import { cuppeGorunumu, satirGorunumu } from './esyaGorunumu';
import { AltSinifEsyan } from './YadigarKarti';
import { takmaMetni } from './takmaMetni';
import { useTasNotu } from './tasNotu';

export function KusanmaPaneli(props: { sheet: CharacterSheet; onIslem: (ad: string, giy: boolean) => void; kapali?: string | null }) {
  const W = t().builder.wiz, { sheet: s } = props;
  const { ustunde, canta } = kusanmaSatirlari(s);
  const taslar = useTasNotu(s), sahip = esyaSahibi(s), cuppe = cuppeGorunumu(sahip);
  // Kalkan alınca bırakılacak iki elli silahlar: nedeni düğmenin yanında yazar.
  const ikiElli = ustunde.some((x) => x.tur === 'kalkan') ? [] : ikiElliler(s).map((ad) => { const x = ustunde.find((y) => y.ad === ad); return x ? satirGorunumu(sahip, x).ad : ad; });
  const satir = (x: KusanmaSatiri, i: number, giy: boolean) => {
    const g = satirGorunumu(sahip, x);
    const engel = giy && x.it ? takmaEngeli(s, x.it) : null;
    const dolu = !engel && giy && uyumDolu(s, x.ad);
    // Eğitimi olmayan zırh ve kalkanda düğme çalışır, cezası yazar (oluşturucudaki kural).
    const egitimsiz = giy && !!x.it && kusanmaTuruAd(x.ad) !== 'silah' && !kusanmaYetkin(s, x.it);
    return (
      <li key={`${x.ad}:${i}`} className={`eq-row${giy ? '' : ' on'}`} data-esya={x.id}>
        {g.ikon && <EsyaIkonu id={g.ikon} />}
        <span className="eq-main"><b>{g.ad}</b><small>{g.deger}</small>
          {engel && <small className="error">{takmaMetni(engel)}</small>}
          {dolu && <small className="error">{W.attuneFull(maxAttuned(s))}</small>}
          {giy && x.tur === 'kalkan' && !engel && ikiElli.length > 0 && <small>{W.shieldDrops(ikiElli.join(', '))}</small>}
          {egitimsiz && !engel && <small className="error">{x.tur === 'kalkan' ? W.shieldConfirm : W.armorConfirm}</small>}</span>
        {x.tur !== 'tas' && <button type="button" className="ghost" data-testid={giy ? 'kusan' : 'cikar'} disabled={dolu || !!engel || !!props.kapali} title={props.kapali ?? undefined}
          aria-label={giy ? W.equipNamed(g.ad) : W.toBag(g.ad)} onClick={() => props.onIslem(x.ad, giy)}>{giy ? W.equip : W.unequip}</button>}
      </li>
    );
  };
  return (
    <div className="kusanma-paneli" data-testid="kusanma-paneli">
      {taslar.length > 0 && <p className="limit-note" role="status">{W.tasDondu(taslar.join(', '))}</p>}
      <AltSinifEsyan sheet={s} />
      <ul className="eq-list">
        {!ustunde.some((x) => x.tur === 'zirh') && <li className="eq-row" data-esya="cuppe">{cuppe.ikon && <EsyaIkonu id={cuppe.ikon} />}<span className="eq-main"><b>{cuppe.ad}</b></span></li>}
        {ustunde.map((x, i) => satir(x, i, false))}
      </ul>
      {canta.length > 0 && <><p className="counters"><b>{W.bag}</b> <span>{canta.length}</span></p><ul className="eq-list eq-bag">{canta.map((x, i) => satir(x, i, true))}</ul></>}
      {props.kapali && <p className="mute">{props.kapali}</p>}
    </div>
  );
}
/** Karakter kartındaki kat: kayıtlı karakteri günceller. */
export function KartKusanma(props: { c: SavedCharacter; onUpdate: (c: SavedCharacter) => void }) {
  return <KusanmaPaneli sheet={props.c.sheet} onIslem={(ad, giy) => props.onUpdate({ ...props.c, sheet: kusanmaIsle(props.c.sheet, ad, giy) })} />;
}
