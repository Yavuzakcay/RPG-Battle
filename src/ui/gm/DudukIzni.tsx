/**
 * Görev YOLDAS-DUDUK: Game Master'ın karakter başına düdük ve yoldaş izni (tembel; kurulum ve savaş). İzin: tek dokunuşla bütün hayvanlar
 * ve füzyonlar, taş ejderha hattı, ejder rengi ya da tek tek yaratık. Yazan yer yalnız Game Master'ın cihazıdır; oyuncunun değişikliğini
 * oda almaz (`rules/duduk.ts` `dudukKilidi`).
 */
import { useState } from 'react';
import { izinSatirlari, izinSayisi, type IzinSuzgecTuru } from '../../app/duduk';
import { yoldasCanavari } from '../../app/yoldas';
import type { Combatant } from '../../battle';
import { t } from '../../i18n';
import type { SavedCharacter } from '../../rules/builder';
import { dudukAl, dudukVer, DUDUKLER, DUDUK_IDS, izinBos, izinDegistir, izinHepsi, izinYaz, tasidigiDudukler, type IzinTuru, type YoldasIzni } from '../../rules/duduk';
import { EJDER_RENKLERI } from '../../rules/dudukKural';
import { HATLAR } from '../../rules/gemYoldas';
import { dudukSiniri, engelMetni, hatAdi } from '../dudukMetni';
import { Cip, CrSecimi, crSuzgeci, YaratikOzeti, useCanavarlar } from '../dudukOrtak';
import '../duduk.css';
import { EsyaIkonu } from '../EsyaIkonu';

const SAYFA = 16;
const TURLER: readonly IzinSuzgecTuru[] = ['hayvan', 'fuzyon', 'tas', 'ejder', 'tek'];

/** `dudukler: false`: yalnız izin (savaş sürerken eşya değişmez). `seviyesiz`: bu savaşta seviye şartı yok. */
export function DudukIzni(props: { c: SavedCharacter; onUpdate: (c: SavedCharacter) => void; dudukler?: boolean; seviyesiz?: boolean }) {
  const D = t().duduk, G = D.gm, { c } = props, izin = c.yoldasIzni, tasinan = tasidigiDudukler(c.sheet);
  const [tekTek, setTekTek] = useState(false);
  if (!useCanavarlar()) return null;
  const degis = (tur: IzinTuru, id: string, ver: boolean) => props.onUpdate(izinYaz(c, izinDegistir(izin, tur, id, ver)));
  return (
    <div className="duduk-panel" data-testid="duduk-izni">
      {props.dudukler !== false && (
        <>
          <h3>{G.dudukler}</h3>
          <div className="chips">
            {DUDUK_IDS.map((id) => { const v = tasinan.includes(id); return (
              <button key={id} type="button" className={`chip duduk-ver${v ? ' on' : ''}`} aria-pressed={v} title={dudukSiniri(id)} data-testid={`duduk-ver-${id}`} onClick={() => props.onUpdate({ ...c, sheet: v ? dudukAl(c.sheet, id) : dudukVer(c.sheet, id) })}><EsyaIkonu id={id} size={28} />{DUDUKLER[id]!.ad}</button>
            ); })}
          </div>
        </>
      )}
      <h3>{G.izin}</h3>
      {tasinan.length === 0 && <small className="mute">{G.dudukYok}</small>}
      <div className="chips"><Cip acik={!!izin?.hepsi} testid="izin-hepsi" onClick={() => props.onUpdate(izinYaz(c, izinHepsi(izin, !izin?.hepsi)))}>{G.hepsi}</Cip></div>
      <small className="mute">{G.hatlar}</small>
      <div className="chips">{Object.keys(HATLAR).map((h) => { const v = !!izin?.hatlar?.includes(h); return <Cip key={h} acik={v} testid={`izin-hat-${h}`} onClick={() => degis('hatlar', h, !v)}>{hatAdi(h)}</Cip>; })}</div>
      <small className="mute">{G.renkler}</small>
      <div className="chips">{EJDER_RENKLERI.map((r) => { const v = !!izin?.renkler?.includes(r); return <Cip key={r} acik={v} testid={`izin-renk-${r}`} onClick={() => degis('renkler', r, !v)}>{D.renk[r]}</Cip>; })}</div>
      {!!izin?.canavarlar?.length && (
        <>
          <small className="mute">{G.verildi}</small>
          <div className="chips" data-testid="izin-verildi">{izin.canavarlar.map((id) => { const ad = yoldasCanavari({ canavar: id })?.name ?? id; return <button key={id} type="button" className="chip on" aria-label={`${ad}: ${G.geriAl}`} onClick={() => degis('canavarlar', id, false)}>{ad} ✕</button>; })}</div>
        </>
      )}
      {izinBos(izin) && <small className="mute" data-testid="izin-hicbiri">{G.hicbiri}</small>}
      <details className="duduk-tektek" onToggle={(e: { currentTarget: { open: boolean } }) => { if (e.currentTarget.open) setTekTek(true); }}>
        <summary>{G.tekTek}</summary>
        {tekTek && <TekTek c={c} seviyesiz={!!props.seviyesiz} onDegis={(id, ver) => degis('canavarlar', id, ver)} />}
      </details>
    </div>
  );
}

/** Savaş sürerken Game Master'ın izni: savaşçının kendi bilgisinden; değişiklik `companion_permission` komutuyla gider. */
export function SavasIzni(props: { c: Combatant; onIzin: (izin: YoldasIzni) => void }) {
  const d = props.c.duduk;
  if (!d) return null;
  const c = { id: props.c.id, sheet: { itemNames: d.dudukler.map((id) => DUDUKLER[id]!.ad), level: d.seviye }, ...(d.izin ? { yoldasIzni: d.izin } : {}), ...(d.muaf ? { evreMuaf: d.muaf } : {}) } as unknown as SavedCharacter;
  return <DudukIzni c={c} dudukler={false} seviyesiz={!!d.seviyesiz} onUpdate={(x) => props.onIzin(x.yoldasIzni ?? {})} />;
}

export function TekTek(props: { c: SavedCharacter; seviyesiz?: boolean; onDegis: (id: string, ver: boolean) => void }) {
  const D = t().duduk, G = D.gm;
  const [ara, setAra] = useState(''), [cr, setCr] = useState(''), [tur, setTur] = useState<IzinSuzgecTuru | null>(null), [yeten, setYeten] = useState(tasidigiDudukler(props.c.sheet).length > 0), [kac, setKac] = useState(SAYFA);
  const l = izinSatirlari(props.c, { seviyesiz: !!props.seviyesiz, ara, tur, yalnizYeten: yeten, ...crSuzgeci(cr) });
  return (
    <>
      <input type="search" className="duduk-ara" value={ara} placeholder={D.ara} aria-label={D.ara} data-testid="izin-ara" onChange={(e: { target: { value: string } }) => { setAra(e.target.value); setKac(SAYFA); }} />
      <div className="chips duduk-suz">
        <CrSecimi deger={cr} onChange={(x) => { setCr(x); setKac(SAYFA); }} />
        {TURLER.map((x) => <Cip key={x} acik={tur === x} testid={`izin-tur-${x}`} onClick={() => { setTur(tur === x ? null : x); setKac(SAYFA); }}>{D.suz[x]}</Cip>)}
        <Cip acik={yeten} testid="izin-yeten" onClick={() => { setYeten(!yeten); setKac(SAYFA); }}>{G.yalnizYeten}</Cip>
      </div>
      {l.length === 0 && <p className="mute">{D.sonucYok}</p>}
      <ul className="duduk-liste">
        {l.slice(0, kac).map((s) => (
          <li key={s.m.id} className="duduk-kart duduk-satir" data-testid="izin-satir">
            <YaratikOzeti m={s.m} ek={[D.suz[s.tur]]}>{s.engel && <small className="duduk-neden">{s.engel.kod === 'seviye' ? engelMetni(s.engel) : G.yetmez(DUDUKLER[s.gereken]!.ad)}</small>}{s.verildi === 'toplu' && <small className="mute">{G.toplu}</small>}</YaratikOzeti>
            {s.verildi !== 'toplu' && <button type="button" className="ghost" data-izin={s.m.id} aria-pressed={s.verildi === 'tek'} aria-label={`${s.m.name}: ${s.verildi ? G.geriAl : G.ver}`} onClick={() => props.onDegis(s.m.id, !s.verildi)}>{s.verildi ? G.geriAl : G.ver}</button>}
          </li>
        ))}
      </ul>
      {l.length > kac && <button type="button" className="ghost duduk-daha" onClick={() => setKac(kac + SAYFA)}>{D.dahaGoster(Math.min(SAYFA, l.length - kac))}</button>}
    </>
  );
}

/** Game Master kurulumu: karakter başına kat. */
export function DudukIzinleri(props: { characters: SavedCharacter[]; onUpdate: (c: SavedCharacter) => void; /** Savaş sürerken eşya değişmez. */ savas?: boolean; /** Bu cihazdan değişmemesinin nedeni. */ kilit?: (c: SavedCharacter) => string | null }) {
  const G = t().duduk.gm;
  return (
    <details className="gm-duduk" data-testid="gm-duduk">
      <summary>{G.title}</summary>
      <small className="mute">{G.help}</small>
      {props.characters.map((c) => <Karakter key={c.id} c={c} onUpdate={props.onUpdate} savas={!!props.savas} kilit={props.kilit?.(c) ?? null} />)}
    </details>
  );
}
function Karakter(props: { c: SavedCharacter; onUpdate: (c: SavedCharacter) => void; savas: boolean; kilit: string | null }) {
  const [acik, setAcik] = useState(false), { c } = props;
  return (
    <details data-testid="gm-duduk-satir" onToggle={(e: { currentTarget: { open: boolean } }) => { if (e.currentTarget.open) setAcik(true); }}>
      <summary>{c.sheet.name || t().common.unnamed} <small className="mute">{t().duduk.gm.ozet(tasidigiDudukler(c.sheet).length, izinSayisi(c.yoldasIzni))}</small></summary>
      {acik && (props.kilit ? <small className="mute">🔒 {props.kilit}</small> : <DudukIzni c={c} onUpdate={props.onUpdate} dudukler={!props.savas} />)}
    </details>
  );
}
