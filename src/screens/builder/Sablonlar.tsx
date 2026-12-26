/**
 * Görev KARAKTER-SABLON: "Hazır karakterden başla" ekranı (tembel parça; Hızlı kurdan açılır). Arama kutusu, şablon kartları (jeton,
 * başlık, tanıtım, tür + sınıf + alt sınıf, zorluk); sonuç yoksa en yakın üç şablon ve "Sıfırdan yarat".
 */
import { useMemo, useState } from 'react';
import { getLang, t } from '../../i18n';
import { sheetAvatar } from '../../battle/avatar';
import { AvatarBadge } from '../../ui/Avatar';
import { LookFrame } from '../../ui/LookFrame';
import type { SavedCharacter } from '../../rules/builder';
import { altSinifAdi, enYakinSablonlar, sablonAra, sablondan, sablonSayfasi, sinifAdi, turAdi, type Sablon } from './sablon';
import './sablonlar.css';

function Kart({ x, onPick }: { x: Sablon; onPick: () => void }) {
  const S = t().builder.sablon;
  const lang = getLang();
  const sheet = useMemo(() => sablonSayfasi(x), [x]);
  return (
    <button type="button" className="pick-card sablon-kart" data-sablon={x.id} onClick={onPick}>
      <LookFrame sheet={sheet} size={72} ability><AvatarBadge avatar={sheetAvatar(sheet)} size={72} /></LookFrame>
      <span className="sablon-metin">
        <span className="sablon-ust"><b>{x.baslik[lang]}</b><small className={`sablon-zorluk ${x.zorluk}`}>{S.zorluk[x.zorluk]}</small></span>
        <span className="sablon-tanitim">{x.tanitim[lang]}</span>
        <small>{[turAdi(x), sinifAdi(x), altSinifAdi(x, lang)].filter(Boolean).join(' · ')}</small>
      </span>
    </button>
  );
}

export default function Sablonlar(props: { /** Başlangıç araması (testler). */ ara?: string; takenNames?: readonly string[]; onPick: (f: (c: SavedCharacter) => SavedCharacter) => void; onClose: () => void }) {
  const L = t();
  const S = L.builder.sablon;
  const [q, setQ] = useState(props.ara ?? '');
  const bulunan = useMemo(() => sablonAra(q), [q]);
  const bos = bulunan.length === 0;
  const liste = useMemo(() => (bos ? enYakinSablonlar(q) : bulunan), [bos, q, bulunan]);
  return (
    <div className="menu-screen">
      <main className="app wide builder wizard sablonlar">
        <header className="wiz-head">
          <button type="button" className="ghost wiz-back" aria-label={L.common.cancel} onClick={props.onClose}>‹</button>
          <h1>{S.baslik}</h1>
        </header>
        <section className="panel wiz-card">
          <p className="mute">{S.aciklama}</p>
          <input type="search" className="sablon-ara" value={q} placeholder={S.araOrnek} aria-label={S.ara} onChange={(e: { target: { value: string } }) => setQ(e.target.value)} />
          <p className="mute" role="status">{bos ? S.yok : S.sayi(bulunan.length)}</p>
          <div className="sablon-liste">{liste.map((x) => <Kart key={x.id} x={x} onPick={() => props.onPick((c) => sablondan(c, x, props.takenNames))} />)}</div>
          {bos && <button type="button" className="cta sablon-sifirdan" onClick={props.onClose}>{S.sifirdan}</button>}
        </section>
      </main>
    </div>
  );
}
