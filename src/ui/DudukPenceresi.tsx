/**
 * Görev YOLDAS-DUDUK: çağırma penceresi (tembel). Önce düdük, sonra süzgeçler ve yaratık kartları; karta dokununca seçilir, yer haritadan
 * seçilir. Çağrılamayan kart soluk ve nedeniyle durur; Game Master'ın vermediği yaratık hiç görünmez. Kural `rules/dudukKural.ts`:
 * ekran yalnız gösterir, denetim komutta yeniden yapılır. `yer`: yaratık buraya sığmıyorsa nedeni, sığıyorsa hangi boyda (savaş ekranı verir).
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { cagriHali, cagriKartlari, dudukRenkleri, type CagriKarti } from '../app/duduk';
import { yoldasKarti } from '../app/yoldas';
import { GERI, useGeri } from '../app/geriTusu';
import { canavarAileleri, type Monster } from '../data';
import { getLang, t } from '../i18n';
import { DUDUKLER, girisCani, type SikYoldas } from '../rules/duduk';
import type { CagiranBilgisi } from '../rules/dudukKural';
import { Cip, CrSecimi, crSuzgeci, YaratikOzeti, useCanavarlar } from './dudukOrtak';
import { dudukSiniri, engelMetni } from './dudukMetni';
import './duduk.css';
import { EsyaIkonu } from './EsyaIkonu';

const SAYFA = 24;
/** Bu kadar yaratıktan azında arama ve süzgeç çizilmez. */
const KISA_LISTE = 8;

export interface DudukPenceresiProps {
  kim: string;
  cagiran: CagiranBilgisi;
  sik: readonly SikYoldas[];
  yer?: (m: Monster) => { neden?: string; boy?: string };
  /** `gorunen`: ekrandaki ad (yer seçme ipucu). */
  onSec: (duduk: string, canavar: string, ad: string | undefined, gorunen: string) => void;
  /** Sık çağrılanlara ekle/çıkar (izleyen ekranda yok). */
  onSik?: (canavar: string, ekle: boolean) => void;
  onKapat: () => void;
}

export function DudukPenceresi(props: DudukPenceresiProps) {
  const D = t().duduk, kapat = useRef<HTMLButtonElement | null>(null), hazir = useCanavarlar();
  useEffect(() => { kapat.current?.focus(); }, []);
  useGeri(true, props.onKapat, GERI.pencere);
  return (
    <div className="yoldas-pencere duduk-pencere" data-testid="duduk-pencere" onClick={(e) => { if (e.target === e.currentTarget) props.onKapat(); }}
      onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); props.onKapat(); } }}>
      <div className="panel" role="dialog" aria-modal="true" aria-label={D.pencere(props.kim)}>
        <header><h2>{D.pencere(props.kim)}</h2><button ref={kapat} type="button" className="ghost" data-testid="duduk-kapat" onClick={props.onKapat}>{D.kapat}</button></header>
        <small className="mute">{D.kural}</small>
        {hazir && <Icerik {...props} />}
      </div>
    </div>
  );
}

function Icerik(props: DudukPenceresiProps) {
  const D = t().duduk, { cagiran } = props;
  // İlk açılışta çağrılabilecek yaratığı olan en güçlü düdük.
  const [duduk, setDuduk] = useState(() => [...cagiran.dudukler].reverse().find((d) => cagriHali({ ...cagiran, dudukler: [d] }) === 'hazir') ?? cagiran.dudukler[0] ?? '');
  const [ara, setAra] = useState(''), [cr, setCr] = useState(''), [sik, setSik] = useState(false), [renk, setRenk] = useState<string | null>(null);
  const [tur, setTur] = useState<'hayvan' | 'fuzyon' | null>(null), [ucar, setUcar] = useState(false), [yuzer, setYuzer] = useState(false), [binek, setBinek] = useState(false), [kac, setKac] = useState(SAYFA);
  const tumu = useMemo(() => cagriKartlari(cagiran, duduk, props.sik), [cagiran, duduk, props.sik]);
  const genel = DUDUKLER[duduk]?.tur === 'genel', renkler = dudukRenkleri(duduk), uzun = genel && tumu.length > KISA_LISTE;
  const kartlar = uzun ? cagriKartlari(cagiran, duduk, props.sik, { ara, sik, tur, ucar, yuzer, binek, ...crSuzgeci(cr) }) : renk ? tumu.filter((k) => k.renk === renk) : tumu;
  // Aile sayfa sınırında bölünmez.
  let son = kac;
  while (kartlar[son]?.aile && kartlar[son]!.aile === kartlar[son - 1]?.aile) son++;
  // Seçili düdük yana kayan sırada görünür kalsın.
  const secili = useRef<HTMLDivElement | null>(null);
  useEffect(() => { const x = secili.current?.querySelector<HTMLElement>('.chip.on'), k = secili.current; if (x && k) k.scrollLeft = x.offsetLeft - k.offsetLeft - (k.clientWidth - x.offsetWidth) / 2; }, [duduk]);
  const degis = <T,>(f: (x: T) => void) => (x: T): void => { f(x); setKac(SAYFA); };
  return (
    <>
      <div ref={secili} className="chips duduk-secim" role="radiogroup" aria-label={D.dudukSec}>
        {cagiran.dudukler.map((d) => <Cip key={d} radyo acik={d === duduk} testid={`duduk-${d}`} onClick={() => { setDuduk(d); setRenk(null); setKac(SAYFA); }}><EsyaIkonu id={d} size={32} />{DUDUKLER[d]!.ad}</Cip>)}
      </div>
      <p className="duduk-sinir mute">{dudukSiniri(duduk)}</p>
      {tumu.length === 0 && <p className="mute" data-testid="duduk-izinsiz">{cagiran.izin ? D.izinsizDuduk : D.sonucYok}</p>}
      {uzun && (
        <>
          <input type="search" className="duduk-ara" value={ara} placeholder={D.ara} aria-label={D.ara} data-testid="duduk-ara" onChange={(e: { target: { value: string } }) => degis(setAra)(e.target.value)} />
          <div className="chips duduk-suz">
            {props.sik.length > 0 && <Cip acik={sik} testid="duduk-suz-sik" onClick={() => degis(setSik)(!sik)}>★ {D.suz.sik}</Cip>}
            <CrSecimi deger={cr} onChange={degis(setCr)} />
            {(['hayvan', 'fuzyon'] as const).map((x) => <Cip key={x} acik={tur === x} testid={`duduk-suz-${x}`} onClick={() => degis(setTur)(tur === x ? null : x)}>{D.suz[x]}</Cip>)}
            <Cip acik={ucar} testid="duduk-suz-ucar" onClick={() => degis(setUcar)(!ucar)}>{D.suz.ucar}</Cip>
            <Cip acik={yuzer} testid="duduk-suz-yuzer" onClick={() => degis(setYuzer)(!yuzer)}>{D.suz.yuzer}</Cip>
            <Cip acik={binek} testid="duduk-suz-binek" onClick={() => degis(setBinek)(!binek)}>{D.suz.binek}</Cip>
          </div>
        </>
      )}
      {renkler.length > 0 && tumu.length > 0 && (
        <div className="chips" role="radiogroup" aria-label={D.suz.renkHepsi}>
          {[null, ...renkler.filter((r) => tumu.some((k) => k.renk === r))].map((r) => <Cip key={r ?? 'hepsi'} radyo acik={renk === r} testid={`duduk-renk-${r ?? 'hepsi'}`} onClick={() => setRenk(r)}>{r ? D.renk[r] : D.suz.renkHepsi}</Cip>)}
        </div>
      )}
      {tumu.length > 0 && kartlar.length === 0 && <p className="mute">{D.sonucYok}</p>}
      <ul className="duduk-liste">
        {gruplar(kartlar, son).map((g, i) => g.length > 1 ? (
          <li key={`aile:${g[0]!.aile}`} className="duduk-aile" data-testid="duduk-aile">
            <strong>{canavarAileleri.get(g[0]!.m.id)?.[getLang()]}</strong>
            <ul className="duduk-liste">{g.map((k) => <Kart key={k.m.id} k={k} duduk={duduk} {...props} />)}</ul>
          </li>
        ) : <Kart key={`${g[0]!.m.id}:${g[0]!.ad ?? ''}:${i}`} k={g[0]!} duduk={duduk} {...props} />)}
      </ul>
      {kartlar.length > son && <button type="button" className="ghost duduk-daha" data-testid="duduk-daha" onClick={() => setKac(kac + SAYFA)}>{D.dahaGoster(Math.min(SAYFA, kartlar.length - son))}</button>}
    </>
  );
}

/** Yan yana duran aile üyeleri tek grup, ötekiler tek başına. */
function gruplar(kartlar: CagriKarti[], son: number): CagriKarti[][] {
  const out: CagriKarti[][] = [];
  for (const k of kartlar.slice(0, son)) { const g = out.at(-1); if (k.aile && g?.[0]?.aile === k.aile) g.push(k); else out.push([k]); }
  return out;
}

function Kart(props: DudukPenceresiProps & { k: CagriKarti; duduk: string }) {
  const D = t().duduk, { k, duduk } = props, m = yoldasKarti(k.m), durum = props.cagiran.durum?.[duduk];
  const yer = k.engel ? undefined : props.yer?.(k.m), neden = k.engel ? engelMetni(k.engel) : yer?.neden ?? null, ad = k.ad ?? m.name, sikta = props.sik.some((x) => x.canavar === k.m.id);
  return (
    <li className={`duduk-kart${neden ? ' kapali' : ''}`}>
      <button type="button" className="duduk-sec" data-yoldas={k.m.id} data-testid="duduk-kart" aria-disabled={!!neden} onClick={() => { if (!neden) props.onSec(duduk, k.m.id, k.ad, ad); }}>
        <YaratikOzeti m={k.m} ad={k.ad} {...(durum && !durum.dustu ? { hp: girisCani(durum, k.m.id, m.hp) } : {})}
          ek={[k.renk ? D.renk[k.renk] : '', k.evre !== undefined ? D.evre[k.evre] : canavarAileleri.get(k.m.id)?.evre[getLang()], k.binek && D.binek, k.ucar && D.suz.ucar, k.yuzer && D.suz.yuzer, durum?.bitkinlik && !durum.dustu ? D.bitkinlik(durum.bitkinlik) : '']}>
          {neden && <small className="duduk-neden">{neden}</small>}
          {yer?.boy && yer.boy !== (m.size ?? 'M') && <small className="duduk-boy" data-testid="duduk-boy">⤡ {D.boyda(t().atolyeUi.sizes[yer.boy] ?? yer.boy)}</small>}
        </YaratikOzeti>
      </button>
      {props.onSik && k.tur && <button type="button" className={`duduk-yildiz${sikta ? ' on' : ''}`} aria-pressed={sikta} aria-label={sikta ? D.sikCikar(ad) : D.sikEkle(ad)} onClick={() => props.onSik?.(k.m.id, !sikta)}>{sikta ? '★' : '☆'}</button>}
    </li>
  );
}
