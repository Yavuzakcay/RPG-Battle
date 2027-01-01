/**
 * Görev SD3: "Sınıf güçlerin" paneli (Karakter adımı). Eski ansiklopedi listesinin yerine: kararı olan güçler (seçenek,
 * büyü seçimi) ve en yeni güçler ana listede (en çok 6), kalanı "Diğer güçler" altında; her güç düz Türkçe ad + tek
 * cümle; İngilizce kural adı ⓘ'de; "çalışır / kısmi" etiketi ve renk lejandı yok. Görev YAKINDA-SIFIR: oyunun kendi içeriğinde
 * mekaniksiz özellik kalmadı (kilit testi `src/data/gostermelikYok.test.ts`); yalnız kullanıcının içe aktardığı dış paketin
 * ilkelsiz özelliği "çalışmıyor (paket)" etiketini alır. Seçim kuralları (Metamagic, Invocation, Wild Shape sayıları) aynı;
 * tamamlanmamışsa bölüm açık gelir.
 */
import { useEffect, useState } from 'react';
import { altSinifSekli, bicimYuzmeFt, eligibleForms, shapeLimits } from '../../battle/druid';
import { kaliciOzellik } from '../../battle/boyutSurum';
import { creatureTypeAt } from '../../battle/srdD1';
import { fusionForms, fusionPurpose, isFusionForm } from '../../battle/fuzyonBicim';
import { eligibleCantrips, invocationKit, invocationSlots, LESSON_FEATS, parseInvocation } from '../../rules/invocations';
import { fuzyonAdlari, loadMonsters, monsters, monstersLoaded, spells, weapons } from '../../data';
import { featureRest, featureSummary } from '../../ui/descriptions';
import { describeTr } from '../../ui/trDesc';
import { monsterAvatar } from '../../battle/avatar';
import { AvatarBadge } from '../../ui/Avatar';
import { BicimSuzgeci, bicimUyar, BOS_SUZGEC } from '../../ui/BicimSuzgeci';
import { classKit, gainedFeatures } from '../../rules/classFeatures';
import { findSubclass } from '../../rules/subclasses';
import { beceriSecimKey } from '../../rules/stats';
import { SKILL_IDS, SKILLS, type Skill } from '../../rules/skills';
import type { SubclassDef } from '../../data/types';
import { wishPickKey } from '../../battle/paket/bag';
import { getLang, t } from '../../i18n';
import { Fold, InfoPop, InfoTip } from './shared';
import { BurcSecici } from './BurcSecici';
import { BURC_KEY } from '../../rules/burc';
import { GlyphBadges, GlyphText } from '../../ui/glyph/Glyph';
import { actionGlyph } from '../../ui/glyph/glyphs';

export function InvocationPicker(props: { classId: string; level: number; invocations: string[]; onInvocations: (ids: string[]) => void; known: string[];
  weapons: string[]; pactWeapon?: string; onPact: (w: string) => void }) {
  const T = t().builder;
  const slots = invocationSlots(props.classId, props.level);
  if (!slots || slots.count === 0) return null;
  const chosen = props.invocations;
  const ids = chosen.map((x) => parseInvocation(x)[0]);
  const full = chosen.length >= slots.count;
  const pactBlade = invocationKit(props.classId, props.level, chosen).pactWeapon;
  const melee = props.weapons;
  return (
    <Fold title={t().builder.wiz.invocationFold(slots.count, chosen.length)} open={chosen.length < slots.count} className="invocation-fold">
    <div className="metamagic-pick invocation-pick">
      {slots.list.filter((v) => v.minLevel <= props.level).map((v) => {
        const mine = chosen.filter((x) => parseInvocation(x)[0] === v.id);
        const on = mine.length > 0;
        const blocked = !!v.requires && !ids.includes(v.requires);
        const cantrips = v.repeatable && v.repeatable !== 'feat' ? eligibleCantrips(v, props.known) : [];
        // Görev B93: ⓘ yalnız Türkçe açıklama (EN arayüzde SD4 notu); geliştirici notu (`note`) gösterilmez.
        const info = `${describeTr('invocation', v.id) ?? ''}${v.gmNote ? ` — ${T.invocationOffCombat}: ${v.gmNote}` : ''}${v.status === 'none' ? ` (${T.invocationNone})` : ''}`;
        return (
          <span key={v.id} className="invocation">
            <button type="button" className={on ? 'on' : ''} aria-pressed={on} disabled={!on && (full || blocked || (!!v.repeatable && v.repeatable !== 'feat' && cantrips.length === 0))}
              title={!on && blocked ? T.invocationNeeds(slots.list.find((x) => x.id === v.requires)?.name ?? v.requires ?? '') : undefined}
              onClick={() => props.onInvocations(on ? chosen.filter((x) => parseInvocation(x)[0] !== v.id) : [...chosen, cantrips[0] ? `${v.id}:${cantrips[0]}` : v.repeatable === 'feat' ? `${v.id}:alert` : v.id])}>
              {v.name} <small>{v.minLevel}+</small> <InfoTip text={info} /></button>
            {on && v.repeatable === 'feat' && mine.map((m, k) => (
              // Kuyruk 19: Lessons of the First Ones: köken feat'i (Magic Initiate'te büyü listesi); tekrar alınabilir.
              <select key={k} aria-label={v.name} value={parseInvocation(m)[1] ?? 'alert'}
                onChange={(e: { target: { value: string } }) => props.onInvocations(chosen.map((x, i) => (x === m && chosen.indexOf(m) === i ? `${v.id}:${e.target.value}` : x)))}>
                {LESSON_FEATS.flatMap((f) => (f === 'magic-initiate' ? ['cleric', 'druid', 'wizard'].map((l) => `${f}@${l}`) : [f]))
                  .map((f) => <option key={f} value={f}>{f.replace('@', ' / ')}</option>)}
              </select>
            ))}
            {on && !!v.effect?.rituals && [0, 1].map((k) => {
              // Kuyruk 19: Pact of the Tome: iki 1. seviye ritüel büyüsü.
              const cur = (parseInvocation(mine[0] as string)[1] ?? '').split('|');
              return (
                <select key={`r${k}`} aria-label={`${v.name} ${k + 1}`} value={cur[k] ?? ''}
                  onChange={(e: { target: { value: string } }) => { const next = [...cur]; next[k] = e.target.value; props.onInvocations(chosen.map((x) => (x === mine[0] ? `${v.id}:${next.slice(0, 2).join('|')}` : x))); }}>
                  <option value="">—</option>
                  {(v.ritualOptions ?? []).map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              );
            })}
            {on && v.repeatable === 'feat' && !full && (
              <button type="button" onClick={() => props.onInvocations([...chosen, `${v.id}:skilled`])}>+</button>
            )}
            {on && cantrips.length > 1 && mine.map((m, k) => (
              // Görev B93: tekrarlanabilen Invocation'ın her alımı ayrı cantrip'e.
              <select key={`c${k}`} aria-label={v.name} value={parseInvocation(m)[1] ?? ''}
                onChange={(e: { target: { value: string } }) => props.onInvocations(chosen.map((x, i) => (x === m && chosen.indexOf(m) === i ? `${v.id}:${e.target.value}` : x)))}>
                {cantrips.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            ))}
            {on && !!v.repeatable && v.repeatable !== 'feat' && !full && cantrips.some((c) => !mine.some((m) => parseInvocation(m)[1] === c)) && (
              <button type="button" aria-label={`${v.name} +`}
                onClick={() => props.onInvocations([...chosen, `${v.id}:${cantrips.find((c) => !mine.some((m) => parseInvocation(m)[1] === c))}`])}>+</button>
            )}
          </span>
        );
      })}
      {pactBlade && (
        <label>{T.pactWeapon}
          <select value={props.pactWeapon ?? ''} onChange={(e: { target: { value: string } }) => props.onPact(e.target.value)}>
            <option value="">—</option>
            {melee.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
      )}
    </div>
    </Fold>
  );
}


/** Biçim seçicide bir sayfada görünen biçim. */
const FORM_SAYFA = 24;
/** Füzyon etiketi: amacı olan ilk altıda "Füzyon: <amaç>", ötekilerde yalnız "Füzyon". */
export const fusionLabel = (id: string, ad: string): string => { const amac = fusionPurpose(id, getLang()); return amac ? `${ad}: ${amac}` : ad; };

/**
 * Görev DRUID, K18: bilinen Wild Shape biçimleri (CR ve uçuş sınırı veriden). Canavar verisi tembel: seçici açılınca
 * yüklenir (önceden yüklenmediği için liste boş kalıyor, yalnızca sayaç görünüyordu). Boş bırakılırsa savaşta en güçlüleri.
 */
export function FormPicker(props: { classId: string; level: number; subclassId?: string; forms: string[]; onForms: (ids: string[]) => void }) {
  const T = t().builder;
  const f = classKit(props.classId, props.level, props.subclassId).usable.find((u) => u.effect.kind === 'wildShape');
  const ek = altSinifSekli(props.classId, props.subclassId, props.level);
  const lim = f ? shapeLimits({ ...f }, props.level, ek) : null;
  const [ready, setReady] = useState(monstersLoaded());
  const [suz, setSuz] = useState(BOS_SUZGEC), [kac, setKac] = useState(FORM_SAYFA);
  useEffect(() => {
    if (!f || ready) return;
    let live = true;
    loadMonsters().then(() => { if (live) setReady(true); }, () => { /* liste boş kalır; not görünür */ });
    return () => { live = false; };
  }, [!!f, ready]);
  if (!f || !lim) return null;
  const list = ready ? eligibleForms(monsters, f, props.level, undefined, ek).sort((a, b) => a.name.localeCompare(b.name)) : [];
  // Görev WS87 (kural sürümü 87): seviye düşünce ya da tür düzeltmesiyle (D1: Giant Eagle/Owl/Elk Celestial, Death Dog
  // Monstrosity) artık alınamayan seçili biçimler sayılmaz, savaşta kullanılmaz; kayıtta kalır (seviye geri gelince geçerli).
  const valid = ready ? props.forms.filter((id) => list.some((m) => m.id === id)) : props.forms;
  const stale = ready ? props.forms.filter((id) => !valid.includes(id)).map((id) => [...monsters, ...fusionForms()].find((m) => m.id === id)).filter((m): m is (typeof list)[number] => !!m) : [];
  const full = valid.length >= lim.known;
  // FUZYON-56: bütün Beast füzyonlar havuzda; ad araması (füzyonda Türkçe adla da), "Hepsi / Hayvan / Füzyon" süzgeci ve sayfalama.
  // Seçili biçim süzgece uyuyorsa sayfanın dışında kalsa da görünür.
  const D = t().duduk, uyan = list.filter((m) => bicimUyar(m, suz));
  const gorunen = uyan.filter((m, i) => i < kac || props.forms.includes(m.id));
  const adTr = (id: string) => (getLang() === 'tr' ? fuzyonAdlari.get(id)?.tr : undefined);
  // Yüzme hızı da (SRD 5.2.1; data/yuzme-hizi.json, Görev D1).
  const speed = (m: (typeof list)[number]) => [`${m.speed} ft`, m.fly ? `${T.formFly} ${m.fly} ft` : '',
    bicimYuzmeFt(m) ? `${T.formSwim} ${bicimYuzmeFt(m)} ft` : ''].filter(Boolean).join(' · ');
  return (
    <Fold title={t().builder.wiz.formFold(lim.known, valid.length)} className="form-fold">
    <div className="metamagic-pick form-pick">
      <p className="mute">{T.formAuto}</p>
      {!ready && <p className="mute">{T.formLoading}</p>}
      {stale.map((m) => (
        <button key={m.id} type="button" className="form-card on stale" aria-pressed={true} title={T.formStaleTip}
          onClick={() => props.onForms(props.forms.filter((x) => x !== m.id))}>
          <AvatarBadge avatar={monsterAvatar(m)} size={32} />
          <span><b>{m.name}</b><small>CR {m.cr} · {T.formStale(!isFusionForm(m.id) && creatureTypeAt(m.id) !== 'beast')}</small></span>
        </button>
      ))}
      {ready && <BicimSuzgeci deger={suz} onChange={(x) => { setSuz(x); setKac(FORM_SAYFA); }} />}
      {ready && uyan.length === 0 && <p className="mute" data-testid="form-bos">{D.sonucYok}</p>}
      {gorunen.map((m) => {
        const on = props.forms.includes(m.id);
        return (
          <button key={m.id} type="button" className={`form-card${on ? ' on' : ''}`} aria-pressed={on} disabled={!on && full}
            onClick={() => props.onForms(on ? props.forms.filter((x) => x !== m.id) : [...props.forms, m.id])}>
            <AvatarBadge avatar={monsterAvatar(m)} size={32} />
            <span><b>{m.name}</b><small>{[adTr(m.id), `CR ${m.cr}`, speed(m), isFusionForm(m.id) ? fusionLabel(m.id, T.formFusion) : ''].filter(Boolean).join(' · ')}</small></span>
          </button>
        );
      })}
      {uyan.length > gorunen.length && <button type="button" className="ghost form-daha" data-testid="form-daha" onClick={() => setKac(kac + FORM_SAYFA)}>{D.dahaGoster(Math.min(FORM_SAYFA, uyan.length - gorunen.length))}</button>}
    </div>
    </Fold>
  );
}


/** Kuyruk P12: özelliğin rastgele büyü listesi büyüklüğü (`buyuVer.rastgeleListe.sayi`; yoksa 0). Anahtar `<sınıf>/<alt sınıf>:<özellik>`. */
export function wishCountOf(classId: string, subclassId: string | undefined, key: string): number {
  const sub = findSubclass(classId, subclassId);
  const f = sub?.features.find((x) => `${classId}/${sub.id}:${x.id}` === key);
  const p = (f?.ilkeller ?? []).find((x) => x.tur === 'buyuVer' && x.rastgeleListe) as { rastgeleListe?: { sayi?: number } } | undefined;
  return p ? p.rastgeleListe?.sayi ?? 8 : 0;
}


/** Görev METIN-DUZELT: bu özellik alt sınıfın beceri seçimi mi (Şair Kalemin Gücü; `SubclassDef.beceriSecimi`): alt sınıfı döner. */
export function skillPickOf(classId: string, subclassId: string | undefined, key: string): SubclassDef | undefined {
  const sub = findSubclass(classId, subclassId);
  return sub?.beceriSecimi && `${classId}/${sub.id}:${sub.beceriSecimi.ozellik}` === key ? sub : undefined;
}

/** Ana listede en çok kaç güç görünür (kalanı "Diğer güçler" altında). */
export const FEATURE_VISIBLE = 6;

type Gained = ReturnType<typeof gainedFeatures>[number];

/** Karar isteyen güç mü (seçenek, rastgele liste, büyü seçimi): her zaman ana listede. */
function needsChoice(f: Gained, classId: string, subclassId: string | undefined, level: number): boolean {
  return !!f.mechanic?.options || wishCountOf(classId, subclassId, f.key) > 0 || !!skillPickOf(classId, subclassId, f.key)
    || !!f.mechanic?.spellPicks?.some((p) => level >= (p.minClassLevel ?? 1));
}

/** Ana listede görünecek güçler: kararlar + en yeni güçler (toplam en çok `FEATURE_VISIBLE`); kalan "diğer". Sıra seviye sırası. */
export function splitFeatures(list: Gained[], classId: string, subclassId: string | undefined, level: number): { main: Gained[]; rest: Gained[] } {
  const keep = new Set(list.filter((f) => needsChoice(f, classId, subclassId, level)).map((f) => f.key));
  for (let i = list.length - 1; i >= 0 && keep.size < FEATURE_VISIBLE; i--) keep.add((list[i] as Gained).key);
  return { main: list.filter((f) => keep.has(f.key)), rest: list.filter((f) => !keep.has(f.key)) };
}

export function FeaturesPanel(props: {
  classId: string; level: number; subclassId?: string; experimentalFrom: number;
  /** Seçenekli özellikler (Hunter's Prey, Defensive Tactics; Görev F). */
  choices: Record<string, string>; onChoose: (key: string, value: string) => void;
  /** Görev SORCERER: seçilen Metamagic seçenekleri. */
  metamagic: string[]; onMetamagic: (ids: string[]) => void;
  /** Görev WARLOCK: Eldritch Invocations (tekrarlanabilende `kimlik:Cantrip`) ve pact silahı. */
  invocations: string[]; onInvocations: (ids: string[]) => void; known: string[];
  /** Görev B93: büyü kitabı (Spell Mastery / Signature Spells seçimi kitaptan). */ book?: string[];
  weapons: string[]; pactWeapon?: string; onPact: (w: string) => void;
  /** Görev DRUID: bilinen Wild Shape biçimleri. */
  forms: string[]; onForms: (ids: string[]) => void;
  /** Görev METIN-DUZELT: alt sınıf dışından gelen beceriler (beceri seçiminde "zaten ustasın" notu). */
  skills?: readonly string[];
}) {
  const T = t().builder;
  const W = T.wiz;
  const lang = getLang();
  const features = gainedFeatures(props.classId, props.level, props.subclassId);
  const mm = classKit(props.classId, props.level, props.subclassId).metamagic;
  const { main, rest } = splitFeatures(features, props.classId, props.subclassId, props.level);
  const kalici = kaliciOzellik(props.classId, props.level, lang);

  const row = (f: Gained) => {
    const sum = featureSummary(f, props.classId, props.subclassId, lang);
    // Yalnız dış (içe aktarılan) paketin ilkelsiz özelliği: oyunun kendi verisinde kilit testi 0 tutar.
    const packOff = !f.mechanic || f.mechanic.status === 'missing';
    const n = wishCountOf(props.classId, props.subclassId, f.key);
    const pickSub = skillPickOf(props.classId, props.subclassId, f.key);
    // Görev METIN-DUZELT: kart tek cümleden uzunsa tamamı ⓘ'de.
    const full = featureRest(f, props.classId, props.subclassId, lang);
    return (
      <li key={f.key} className={`feature${f.mechanic?.story ? ' story' : ''}${packOff ? ' pack-off' : ''}`}>
        <span className="feature-head">
          <b>{f.name}<GlyphBadges list={[actionGlyph(f.mechanic?.type)]} /></b> <small className="feature-lv">{W.featureLevel(f.level)}</small>{full && <> <InfoPop text={full} label={W.featureFull(f.name)} /></>}
          {f.mechanic?.story && <span className="feature-tag">{T.storyTag}</span>}
          {packOff && <span className="feature-tag pack-off">{W.packOffTag}</span>}
        </span>
        {sum && <small className="feature-sum"><GlyphText text={sum} /></small>}
        {f.key === BURC_KEY && <BurcSecici ad={f.name} secili={props.choices[f.key]} onSec={(id) => props.onChoose(f.key, id)} />}
        {f.mechanic?.options && f.key !== BURC_KEY && (
          <select aria-label={f.name} value={props.choices[f.key] ?? f.mechanic.default ?? f.mechanic.options[0]?.id}
            onChange={(e: { target: { value: string } }) => props.onChoose(f.key, e.target.value)}>
            {f.mechanic.options.map((o) => <option key={o.id} value={o.id}>{T.featureOption[o.id] ?? o.id}</option>)}
          </select>
        )}
        {/* Kuyruk P12: ek paket rastgele büyü listesi (`buyuVer.rastgeleListe`): bildiği/hazırladığı N büyü. */}
        {n > 0 && (() => {
          const picked = Array.from({ length: n }, (_, i) => props.choices[wishPickKey(f.key, i + 1)] ?? '').filter(Boolean).length;
          return <div className="wish-pick"><small>{T.wishPick(n, picked)}</small>
            {Array.from({ length: n }, (_, i) => {
              const key = wishPickKey(f.key, i + 1);
              return <select key={key} aria-label={`${f.name} ${T.wishSlot(i + 1)}`} value={props.choices[key] ?? ''} onChange={(e: { target: { value: string } }) => props.onChoose(key, e.target.value)}>
                <option value="">{T.wishSlot(i + 1)}: {T.wishEmpty}</option>
                {props.known.map((x) => <option key={x} value={x}>{x}</option>)}
              </select>;
            })}</div>;
        })()}
        {/* Görev METIN-DUZELT: alt sınıfın beceri seçimi (Kalemin Gücü): yuva başına bir beceri; zaten yetkinse uzmanlık. */}
        {pickSub && (() => {
          const cur = (pickSub.beceriSecimi?.varsayilan ?? []).map((v, i) => (props.choices[beceriSecimKey(pickSub, i + 1)] || v) as Skill);
          return <div className="wish-pick"><small>{T.skillPick(cur.length)}</small>
            {cur.map((v, i) => (
              <select key={i} aria-label={`${f.name} ${T.skillPickSlot(i + 1)}`} value={v} onChange={(e: { target: { value: string } }) => props.onChoose(beceriSecimKey(pickSub, i + 1), e.target.value)}>
                {SKILL_IDS.filter((k) => k === v || !cur.includes(k)).map((k) => <option key={k} value={k}>{t().skillNames[k] ?? SKILLS[k].name}{props.skills?.includes(k) ? ` (${T.skillPickExpert})` : ''}</option>)}
              </select>
            ))}</div>;
        })()}
        {/* Kuyruk 19: Spell Mastery / Signature Spells (bilinen Wizard büyüleri), Mystic Arcanum (bütün Warlock listesi, seviye eşiğiyle). */}
        {f.mechanic?.spellPicks?.filter((p) => props.level >= (p.minClassLevel ?? 1)).map((p) => {
          // Görev B93: `fromBook`: büyü kitabından (her zaman hazır), `castingTime` (Spell Mastery: Action).
          const pool = p.all ? spells.map((x) => x.name) : p.fromBook ? [...new Set([...(props.book ?? []), ...props.known])] : props.known;
          const list = pool.filter((nm) => { const sp = spells.find((x) => x.name === nm); return sp?.level === p.level && sp.classes.includes(p.cls ?? 'Wiz') && (!p.castingTime || sp.castingTime === p.castingTime); });
          const key = `${f.key}/${p.slot}`;
          return <select key={key} aria-label={`${f.name} ${p.slot}`} value={props.choices[key] ?? ''}
            onChange={(e: { target: { value: string } }) => props.onChoose(key, e.target.value)}>
            <option value="">{T.spellPickAuto(p.level)}</option>
            {list.map((nm) => <option key={nm} value={nm}>{nm}</option>)}
          </select>;
        })}
      </li>
    );
  };

  return (
    <section className="panel feature-panel">
      <h2>{W.powers}</h2>
      {props.level >= props.experimentalFrom && <p className="warn">{T.experimental(props.experimentalFrom)}</p>}
      <ul className="feature-list">
        {main.map(row)}
        {/* Görev BOYUT-ALT-SINIF: 7. seviyeden paladinin kalıcı büyümesi (alt sınıftan bağımsız). */}
        {kalici && <li className="feature"><span className="feature-head"><b>{kalici.ad}</b> <small className="feature-lv">{W.featureLevel(kalici.seviye)}</small></span><small className="feature-sum">{kalici.metin}</small></li>}
      </ul>
      {rest.length > 0 && (
        <Fold title={W.moreFeatures(rest.length)} className="feature-more">
          <ul className="feature-list">{rest.map(row)}</ul>
        </Fold>
      )}
      {mm && mm.count > 0 && (
        <Fold title={W.metamagicFold(mm.count, props.metamagic.length)} open={props.metamagic.length !== mm.count} className="metamagic-fold">
          <div className="metamagic-pick">
            {Object.entries(mm.costs).map(([id, cost]) => {
              const on = props.metamagic.includes(id);
              return <button key={id} type="button" className={on ? 'on' : ''} aria-pressed={on}
                disabled={!on && props.metamagic.length >= mm.count}
                title={!on && props.metamagic.length >= mm.count ? W.limitFull(mm.count) : undefined}
                onClick={() => props.onMetamagic(on ? props.metamagic.filter((x) => x !== id) : [...props.metamagic, id])}>
                {T.metamagicName[id] ?? id} <small>{T.metamagicCost(cost)}</small> <InfoTip text={`${lang === 'tr' ? `${T.metamagicName[id] ?? id}: ` : ''}${T.metamagicInfo[id] ?? ''}`} /></button>;
            })}
            {props.metamagic.length >= mm.count && <p className="mute limit-note">{W.limitFull(mm.count)}</p>}
          </div>
        </Fold>
      )}
      <InvocationPicker {...props} />
      <FormPicker classId={props.classId} level={props.level} subclassId={props.subclassId} forms={props.forms} onForms={props.onForms} />
    </section>
  );
}
