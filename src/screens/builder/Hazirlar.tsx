/**
 * Görev HAZIR-24: "Hazır karakter" ekranı (tembel parça; yeni karakterin ilk seçiminden açılır). Üstte sınıf süzgeci, seviye ve
 * "Büyülü eşyalarla"; 30 kart. Kart seçilince ad ve görünüm değişir, karakter kaydedilir ya da sihirbazda düzenlenir.
 */
import { useEffect, useMemo, useState } from 'react';
import { getLang, t } from '../../i18n';
import { LEVEL_CAP } from '../../app/limits';
import { sheetAvatar } from '../../battle/avatar';
import { classes, getClass } from '../../data';
import { useGeri } from '../../app/geriTusu';
import { AvatarBadge } from '../../ui/Avatar';
import { LookFrame } from '../../ui/LookFrame';
import type { SavedCharacter } from '../../rules/builder';
import { withSkills } from '../../rules/builder';
import { kusanmaSatirlari } from '../../rules/kusanma';
import { deriveStats } from '../../rules/stats';
import { findSubclass, subclassForGender, subclassPlainName } from '../../rules/subclasses';
import { suggestedName } from '../builderDefaults';
import { esyaSahibi } from '../../rules/altSinifEsya';
import { satirGorunumu } from '../../ui/esyaGorunumu';
import { HAZIRLAR, HAZIR_SEVIYE, altSinifSeviyesi, hazirKarakter, kartSatirlari, type HazirPlan } from './hazir';
import { hazirCinsiyet } from './hazirDuzen';
import './hazirlar.css';

function Kart({ p, c, onPick }: { p: HazirPlan; c: SavedCharacter; onPick: () => void }) {
  const H = t().builder.hazir;
  const lang = getLang();
  const k = kartSatirlari(p, lang);
  return (
    <button type="button" className="pick-card hazir-kart" data-hazir={p.id} onClick={onPick}>
      <LookFrame sheet={c.sheet} size={72} ability><AvatarBadge avatar={sheetAvatar(c.sheet)} size={72} /></LookFrame>
      <span className="hazir-metin">
        <b>{p.baslik[lang]}</b>
        <span className="hazir-tanitim">{p.tanitim[lang]}</span>
        <small>{k.tur}</small>
        <small>{k.sinif}</small>
        {!c.sheet.subclassId && <small className="hazir-alt">{H.altSinif(altSinifSeviyesi(p))}</small>}
      </span>
    </button>
  );
}

/** Seçilen karakter: ad, görünüm, kısa özet; Kaydet ya da Düzenle. */
function Secilen({ p, c, setAd, setCinsiyet, onSave, onEdit }: { p: HazirPlan; c: SavedCharacter; setAd: (ad: string) => void; setCinsiyet: (g: 'erkek' | 'kadin') => void; onSave: () => void; onEdit: () => void }) {
  const T = t().builder, H = T.hazir, W = T.wiz;
  const lang = getLang();
  const k = kartSatirlari(p, lang);
  const s = c.sheet;
  const d = useMemo(() => deriveStats(withSkills(c).sheet), [c]);
  const kusanilan = kusanmaSatirlari(s).ustunde, sahip = esyaSahibi(s);
  const uyari = s.gender && s.gender !== p.cinsiyet ? subclassForGender(p.sinif, p.altSinif, s.gender) : null;
  const altAd = (id: string) => subclassPlainName(findSubclass(p.sinif, id)?.name ?? { tr: id, en: id }, lang, p.sinif);
  const satirlar: Array<[string, string]> = [
    [H.silah, kusanilan.filter((x) => x.tur === 'silah').map((x) => satirGorunumu(sahip, x).ad).join(', ')],
    [H.esya, [...kusanilan.filter((x) => x.tur !== 'silah').map((x) => satirGorunumu(sahip, x).ad), ...s.itemNames.filter((n) => !kusanilan.some((x) => x.ad === n))].join(', ')],
    [H.buyu, (s.spellNames ?? []).join(', ')],
  ];
  return (
    <section className="panel wiz-card hazir-secilen" data-secilen={p.id}>
      <div className="hazir-bas">
        <LookFrame sheet={s} size={120} ability><AvatarBadge avatar={sheetAvatar(s)} size={120} /></LookFrame>
        <div className="hazir-metin"><h2>{p.baslik[lang]}</h2><span>{p.tanitim[lang]}</span><small className="mute">{[k.tur, getClass(p.sinif).name, altAd(s.subclassId ?? p.altSinif)].join(' · ')} · {T.level} {s.level}</small>
          {!s.subclassId && <small className="hazir-alt">{H.altSinif(altSinifSeviyesi(p))}</small>}</div>
      </div>
      <div className="form-row wiz-identity">
        <label>{T.name} <input value={s.name} maxLength={40} onChange={(e: { target: { value: string } }) => setAd(e.target.value)} /></label>
        <span className="seg" role="radiogroup" aria-label={T.avatar}>
          {(['erkek', 'kadin'] as const).map((g) => <button key={g} type="button" role="radio" aria-checked={s.gender === g} className={s.gender === g ? 'on' : ''} onClick={() => setCinsiyet(g)}>{g === 'erkek' ? T.male : T.female}</button>)}
        </span>
      </div>
      {uyari && <p className="warn" role="status">{T.genderSubclass(altAd(uyari.from), uyari.to ? altAd(uyari.to) : null)}</p>}
      <div className="stat-tiles">
        <span><small>{W.sumHp}</small><b>{d.maxHp}</b></span><span><small>{W.sumAc}</small><b>{d.ac}</b></span><span><small>{W.sumSpeed}</small><b>{d.speed}</b></span>
      </div>
      <dl className="hazir-dokum">{satirlar.filter(([, v]) => v).map(([a, v]) => <div key={a}><dt>{a}</dt><dd>{v}</dd></div>)}</dl>
      <div className="wiz-nav">
        <button type="button" className="ghost" onClick={onEdit}>{H.duzenle}</button>
        <button type="button" className="cta" disabled={!s.name.trim()} onClick={onSave}>{W.save}</button>
      </div>
    </section>
  );
}

export default function Hazirlar(props: { /** Kaydedilecek karakterin kimliği. */ id: string; takenNames?: readonly string[]; /** Açan ekranın istediği seviye (Akın, oda). */ seviye?: number;
  onSave: (c: SavedCharacter) => void; onEdit: (c: SavedCharacter) => void; onClose: () => void }) {
  const L = t(), T = L.builder, H = T.hazir;
  const [seviye, setSeviye] = useState(props.seviye ?? HAZIR_SEVIYE);
  const [sinif, setSinif] = useState('');
  const [esyali, setEsyali] = useState(true);
  const [secili, setSecili] = useState<string | null>(null);
  const [ad, setAd] = useState<string | null>(null);
  const [cinsiyet, setCinsiyet] = useState<'erkek' | 'kadin' | null>(null);
  useGeri(!!secili, () => setSecili(null));
  useEffect(() => { window.scrollTo(0, 0); }, [secili]);
  const liste = useMemo(() => HAZIRLAR.map((p) => ({ p, c: hazirKarakter(p, { seviye, esyali, id: props.id, ...(props.takenNames ? { takenNames: props.takenNames } : {}) }) })), [seviye, esyali, props.id, props.takenNames?.join('|')]);
  const sec = liste.find((x) => x.p.id === secili);
  /** Seçilenin son hâli: görünüm değişince önerilen ad da değişir, oyuncunun yazdığı kalır. */
  const son = useMemo(() => {
    if (!sec) return null;
    const sheet = { ...sec.c.sheet, gender: cinsiyet ?? sec.p.cinsiyet };
    const y = { ...sec.c, sheet: { ...sheet, name: ad ?? suggestedName(sec.c.id, sheet, props.takenNames) } };
    // Karadul Çemberi yalnız kadın: erkek yapılınca alt sınıf ve ona bağlı seçimler sınıfın önerisine döner.
    return hazirCinsiyet(sec.c, y) ?? y;
  }, [sec, ad, cinsiyet]);
  return (
    <div className="menu-screen">
      <main className="app wide builder wizard hazirlar">
        <header className="wiz-head">
          <button type="button" className="ghost wiz-back" aria-label={L.common.cancel} onClick={() => (secili ? setSecili(null) : props.onClose())}>‹</button>
          <h1>{H.baslik}</h1>
        </header>
        <section className="panel hazir-ust">
          <div className="hazir-secimler">
            {!secili && <label>{H.sinif}
              <select value={sinif} data-testid="hazir-sinif" onChange={(e: { target: { value: string } }) => setSinif(e.target.value)}>
                <option value="">{H.hepsi}</option>{classes.map((k) => <option key={k.id} value={k.id}>{getClass(k.id).name}</option>)}
              </select></label>}
            <label>{T.level}
              <select value={seviye} data-testid="hazir-seviye" onChange={(e: { target: { value: string } }) => setSeviye(Number(e.target.value))}>
                {Array.from({ length: LEVEL_CAP }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}</option>)}
              </select></label>
          </div>
          {props.seviye !== undefined && <p className="mute">{H.oneri(props.seviye)}</p>}
          <label className="hazir-esya"><input type="checkbox" checked={esyali} onChange={(e: { target: { checked: boolean } }) => setEsyali(e.target.checked)} /><span>{H.esyali}{seviye < 2 && <small className="mute"> {H.esyaYok}</small>}</span></label>
        </section>
        {sec && son
          ? <Secilen p={sec.p} c={son} setAd={setAd} setCinsiyet={setCinsiyet} onSave={() => props.onSave(son)} onEdit={() => props.onEdit(son)} />
          : <div className="hazir-liste">{liste.filter((x) => !sinif || x.p.sinif === sinif).map((x) => <Kart key={x.p.id} {...x} onPick={() => { setSecili(x.p.id); setAd(null); setCinsiyet(null); }} />)}</div>}
      </main>
    </div>
  );
}
