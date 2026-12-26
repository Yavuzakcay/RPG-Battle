/**
 * Görev HAZIR-SAVAS: Game Master kurulumunda haritanın Akın tablosundaki savaşı: seviye bandı ve dört zorluk kartı (Akın'ın kartı). Seçilince
 * düşmanlar ve görev kuruluma yazılır; "Kendim kurayım" bugünkü akış. Tabloda olmayan haritada çizilmez. Tembel parça (tablo burada yüklenir).
 */
import { useEffect, useRef, useState } from 'react';
import { hazirSavasi, hazirSecimi, hazirVar, siganListe } from '../../app/hazirSavas';
import type { DusmanSecimi } from '../../app/kadro';
import { t } from '../../i18n';
import { partiBandi, TABLO_ZORLUKLAR, type TabloZorluk } from '../../journey/akinTablo';
import { AkinKarti } from '../../screens/akin/AkinKarti';
import { BantSecimi, Secim } from '../../screens/akin/BantSecimi';
import '../../screens/akin.css';

/** Kuruluma yazılan savaş. `gorev`: haritanın kaydındaki görev kimliği. */
export interface HazirKurulum { bant: number; zorluk: TabloZorluk; secim: DusmanSecimi; can: number; gorev?: string }

export default function HazirSavas(props: {
  mapId: string; variantId: string; seviyeler: readonly number[];
  secili: { bant: number; zorluk: TabloZorluk; can: number } | null;
  /** Game Master listeye dokunmadı: parti ya da varyant değişince liste yeniden ölçeklenir. */
  dokunulmadi: boolean;
  sigar: (secim: DusmanSecimi, gorev: string | undefined) => boolean;
  /** `yenile`: seçim aynı, yalnız liste ve can yeniden ölçeklendi. */
  onSec: (k: HazirKurulum, yenile: boolean) => void;
  onKendim: () => void;
}) {
  const H = t().gm.hazirSavas;
  const [acik, setAcik] = useState(props.secili !== null);
  const [seciliBant, setBant] = useState<number | null>(props.secili?.bant ?? null);
  const bant = seciliBant ?? partiBandi(props.seviyeler);
  const kur = (b: number, zorluk: TabloZorluk, yenile = false) => {
    const h = hazirSavasi(props.mapId, b, zorluk, props.seviyeler);
    if (!h) return;
    const liste = siganListe(h.dusmanlar, (l) => props.sigar(hazirSecimi(l), h.savas.gorev));
    props.onSec({ bant: b, zorluk, secim: hazirSecimi(liste), can: h.can, ...(h.savas.gorev ? { gorev: h.savas.gorev } : {}) }, yenile);
  };
  const anahtar = `${props.variantId}:${props.seviyeler.join(',')}`;
  const son = useRef(anahtar);
  useEffect(() => {
    if (son.current === anahtar) return;
    son.current = anahtar;
    if (props.secili && props.dokunulmadi) kur(props.secili.bant, props.secili.zorluk, true);
  }, [anahtar]);
  if (!hazirVar(props.mapId)) return null;
  return (
    <section className="panel akin akin-tablolar hazir-savas" data-testid="hazir-savas">
      <Secim label={H.title} value={acik} options={[[false, H.own], [true, H.title]]} onPick={(v) => { setAcik(v); if (!v) props.onKendim(); }} />
      {acik && (
        <>
          <p className="mute">{H.hint}</p>
          <BantSecimi bant={bant} seviyeler={props.seviyeler} onPick={setBant} />
          <div className="akin-kartlar" role="radiogroup" aria-label={H.title}>
            {TABLO_ZORLUKLAR.map((z) => {
              const h = hazirSavasi(props.mapId, bant, z, props.seviyeler);
              return h && <AkinKarti key={z} akin={h.akin} savas={h} secili={props.secili?.bant === bant && props.secili.zorluk === z} onPick={() => kur(bant, z)} />;
            })}
          </div>
          {props.secili && <p className="mute" role="status" data-testid="hazir-savas-kuruldu">{H.placed}{props.secili.can !== 1 ? ` ${H.scaled(Math.round(props.secili.can * 100))}` : ''}</p>}
        </>
      )}
    </section>
  );
}
