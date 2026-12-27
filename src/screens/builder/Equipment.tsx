/**
 * Görev SD3: Donanım adımı. İki bölüm: "Seçtiklerin" (zırh, silahlar, eşyalar; her birinin dürüst sayacı) ve
 * "Zaten sende (otomatik)" (silahsız vuruş, eğitimlerin). Kurallar değişmedi (koddan doğrulandı):
 * - zırh: tam bir gövde zırhı (varsayılan Zırhsız) + isteğe bağlı kalkan; eğitimsiz kuşanmak engellenmez, ceza uyarısı;
 * - silah: sayı sınırı yok (yalnız taşıma sınırı); Weapon Mastery hakkı sınıf tablosundan (`masteryRight`), yalnız uygun silahlarda;
 * - eşya: yalnız uyum (attunement) gerektirenler sayılır, en çok `maxAttuned` (3; Thief 13 Use Magic Device'ta 4); diğerlerinin sayı sınırı yok;
 *   uyum koşulu (sınıf, büyücülük, tür) yalnız yeni takılırken denetlenir (`takmaKosulu.ts`; kayıtta olan eşya `eskiEsya` muaf), nedeni eşyanın altında;
 * - taşıma: Ayarlar'daki taşıma kuralı (SRD: Güç × 15 lb aşılamaz).
 * - Görev KUSANMA PR 2: büyülü silah, zırh ve kalkan kendi yerinde (Silahlar / Zırh bölümü; ekleme `Buyulu.tsx`), "Eşyalar"da yok; kuşanılmayan çantada.
 * Seçilmişler hep görünür; ekleme listeleri ("Silah ekle", "Eşya ekle") katlanır.
 * ARAYUZ-SADE-9 (S13): taşıma çubuğu yalnız sınıra %75'ten yakınken (`carryNear`); zırhta yalnız seçili kart açıkta, türler ve
 * kartlar "Zırhı değiştir" katında; Yuvalar taş takılı değilken katlı.
 */
import { EsyaDirenci } from './EsyaDirenci';
import { useState } from 'react';
import { armor, obtainable, weapons, items } from '../../data';
import { masteryDescription, propertyDescription, weaponPropertyKeys } from '../../ui/descriptions';
import { carryLoad, type CarryLoad, type CarryRule } from '../../rules/carry';
import { sheetArmorProficient, attunementCount, maxAttuned, type CharacterSheet } from '../../rules/stats';
import { masteryOptions, masteryRight, masteryText, weaponMasteryId, weaponProficient } from '../../rules/mastery';
import { offHandOptionProblem, offHandProblem } from '../../rules/hands';
import { bindableItem, eligibleWeaponsOf } from '../../rules/itemBinding';
import { cikar, esyaSil, esyaTabani, girdiAdi, giyilenler, ikiElliler, kalkanaYerAc, kusan, kusanmaSatirlari, kusanmaTuru, kusanmaTuruAd, kusanmaYamasi, kusanmaYetkin, silahGirdileri, tabanAdaylari, uyumDolu, type KusanmaSatiri } from '../../rules/kusanma';
import { kusanili } from '../../rules/kusanmaHook';
import { framedStone, isFrame, isSlotItem, muhurSlot, MUHUR_YUVALARI, slotAllowsBind, type MuhurYuva } from '../../rules/sigilSlot';
import { getClass } from '../../data';
import { ITEM_KINDS, ITEM_TIERS, itemKind, itemTier, type ItemKind, type ItemTier } from '../../rules/itemCategory';
import { armorDetail, armorSummary, itemDetail, itemSummary, weaponDetail } from '../../ui/equipmentText';
import { siradanYuva } from '../../ui/yuvaMetni';
import { getLang, t } from '../../i18n';
import { EsyaIkonu } from '../../ui/EsyaIkonu';
import { cuppeGorunumu, satirGorunumu, zirhAdi } from '../../ui/esyaGorunumu';
import { AltSinifEsyan } from '../../ui/YadigarKarti';
import { esyaSahibi } from '../../rules/altSinifEsya';
import { buyuluOneriSec } from '../builderDefaults';
import { useTasNotu } from '../../ui/tasNotu';
import { BuyuluListe } from './Buyulu';
import { Fold, InfoPop, toggle } from './shared';
import { GlyphBadges, GlyphText } from '../../ui/glyph/Glyph';
import { itemGlyphs } from '../../ui/glyph/glyphs';
import { RecoBar, RecoTag, useReco, useRecoSets } from './Reco';
import { SocketPanel } from './Sockets';
import { Instruments } from './Instruments';
import { isCalgi } from '../../ui/calgi';
import { isStone } from '../../rules/sockets';
import type { Item } from '../../data';
import { sinifKilidi, takmaEngeli, type TakmaEngeli } from '../../rules/takmaKosulu';
import { kapsamMetni, takmaMetni } from '../../ui/takmaMetni';

/** Ortak simgeler (glif): eşya özeti ham SRD metnine (`it.text`) düşmediyse simgeli; düştüyse metin aynen. */
const rawFallback = (it: Item): boolean => !!it.text && itemSummary(it).includes(it.text);
const itemSumNode = (it: Item, ust = false) => (rawFallback(it) ? itemSummary(it, ust) : <GlyphText text={itemSummary(it, ust)} />);
const itemDescPart = (it: Item): string | undefined => (rawFallback(it) ? undefined : itemDetail(it));

/** "Eşya ekle" türleri: kuşanılanlar kendi bölümünde; cephane tüketilebilir, zırhsız cüppe aksesuar sayılır. */
const LISTE_TURLERI = ITEM_KINDS.filter((k) => k !== 'silah' && k !== 'zirh' && k !== 'kalkan');
const listeTuru = (it: Item): ItemKind => { const k = itemKind(it); return k === 'silah' ? 'tuketilebilir' : k === 'zirh' || k === 'kalkan' ? 'aksesuar' : k; };

type SetFn = (patch: Partial<CharacterSheet>) => void;

/** Silahın tek satırlık özeti: hasar + tür + yakın/menzilli (özellik terimleri ⓘ'de). */
function weaponLine(w: (typeof weapons)[number]): string {
  const e = t().equip;
  return `${w.damage} ${e.damageType[w.damageType] ?? w.damageType} · ${w.ranged ? e.ranged : e.melee} · ${siradanYuva()}${obtainable(w) ? '' : ` · ${e.noLongerObtainable}`}`;
}

/** Silahın ⓘ metni: İngilizce adı, özellik terimleri ve ustalığı (düz açıklamalarıyla). */
function weaponTip(w: (typeof weapons)[number]): string {
  const W = t().builder.wiz;
  const mid = weaponMasteryId(w.id);
  const mText = mid ? masteryText(mid) : undefined;
  const props = weaponPropertyKeys(w).map((k) => `${W.propName[k] ?? k}: ${propertyDescription(k, getLang())}`);
  const mastery = mid && mText ? [`${mText.name}: ${masteryDescription(mid, getLang())}`] : [];
  return [weaponDetail(w), ...props, ...mastery].filter(Boolean).join('\n');
}

export function EquipmentStep({ sheet: s, set, carryRule, eskiEsya = [] }: { sheet: CharacterSheet; set: SetFn; carryRule: CarryRule; /** Kayıtta zaten takılı eşyalar: uyum koşulu denetlenmez. */ eskiEsya?: readonly string[] }) {
  const L = t();
  const T = L.builder;
  const W = T.wiz;
  const lang = getLang();
  const reco = useRecoSets();
  const oneri = useReco();
  // Görev ALT-SINIF-ESYA: yadigâr silahının adı ve ikonu, zırhın sınıf çizimi (ortak işlev).
  const sahip = esyaSahibi(s);
  const cls = getClass(s.classId);
  // Görev KUSANMA: giyilen büyülü zırh tabanının kurallarıyla, kendi adıyla.
  const giy = giyilenler(s);
  /** Kalkan alınınca çantaya konan iki elli silahlar (nedeni yazar). */
  const [birakilan, setBirakilan] = useState<string[]>([]);
  const uygula = (next: CharacterSheet) => { const x = kalkanaYerAc(s, next); setBirakilan(x.birakilan); set(kusanmaYamasi(x.sheet)); };
  const chosenArmor = armor.find((a) => a.name === kusanili(s).armorName);
  const kind = chosenArmor?.type ?? 'none';
  const right = masteryRight(s);
  const eligible = new Set(masteryOptions(s).map((w) => w.id));
  const chosenM = s.weaponMasteries ?? [];
  const trained = (k: 'light' | 'medium' | 'heavy' | 'shield') => sheetArmorProficient(s, k);
  // Görev B1 (kuyruk 14): eğitimsiz zırh/kalkan kuşanmadan önce uyarı ve onay (engel yok; SRD 5.2.1 Armor Training).
  const [pending, setPending] = useState<{ armorName?: string; shield?: true; esya?: string } | null>(null);
  const wearArmor = (name: string) => {
    const a = armor.find((x) => x.name === name);
    if (name !== s.armorName && !sheetArmorProficient(s, a?.type)) setPending({ armorName: name });
    else { setPending(null); uygula(kusan(s, name)); }
  };
  const toggleShield = () => {
    if (!s.shield && !trained('shield')) { setPending({ shield: true }); return; }
    setPending(null);
    if (giy.kalkan) uygula(cikar(s, giy.kalkan.name)); else uygula({ ...s, shield: !s.shield, ...(!s.shield ? { offHand: undefined } : {}) });
  };
  /** Büyülü silah, zırh ya da kalkan ekler; eğitimi olmayan zırh ve kalkan önce sorulur. */
  const buyuluSec = (it: Item) => {
    const tur = kusanmaTuru(it);
    if (tur !== 'silah' && !kusanmaYetkin(s, it)) { setPending({ esya: it.name, ...(tur === 'kalkan' ? { shield: true as const } : {}) }); return; }
    setPending(null);
    uygula(kusan(s, it.name));
  };
  const kindBtn = (k: 'none' | 'light' | 'medium' | 'heavy') => (
    <button key={k} role="radio" aria-checked={kind === k} className={kind === k ? 'on' : ''}
      onClick={() => { const first = armor.find((a) => (a.type ?? 'none') === k); if (first) wearArmor(first.name); }}>{W.armorKinds[k]}</button>
  );
  const allKinds = ['none', 'light', 'medium', 'heavy'] as const;
  const okKinds = allKinds.filter((k) => k === 'none' || trained(k) || kind === k);
  const noKinds = allKinds.filter((k) => !okKinds.includes(k));
  const shieldOk = trained('shield') || !!s.shield;

  const chosenWeapons = (s.weapons ?? []).map((x) => weapons.find((w) => w.name === x.name)).filter((w): w is (typeof weapons)[number] => !!w);
  const addable = weapons.filter((w) => obtainable(w) && !chosenWeapons.some((c) => c.name === w.name));
  const [onlyProficient, setOnlyProficient] = useState(true);
  /** Düz ve büyülü listelerin ortak görünümü: "Kullanabildiklerim" (varsayılan) ya da "Hepsi" (ötekiler soluk ve nedeniyle). */
  const yetkinSuzgeci = <div className="chips kullanim-suzgeci" role="group" aria-label={W.kapsam.gorunum}>{([true, false] as const).map((b) => (
    <button key={String(b)} type="button" className={`chip${onlyProficient === b ? ' on' : ''}`} aria-pressed={onlyProficient === b} onClick={() => setOnlyProficient(b)}>{b ? W.kapsam.benim : W.kapsam.hepsi}</button>))}</div>;
  const yetkin = (w: (typeof weapons)[number]) => weaponProficient(s.classId, w, s.featureChoices, s);
  const addShown = onlyProficient ? addable.filter(yetkin) : [...addable.filter(yetkin), ...addable.filter((w) => !yetkin(w))];
  const setWeapon = (w: (typeof weapons)[number], on: boolean) => set({
    weapons: on ? [...(s.weapons ?? []), { name: w.name }] : (s.weapons ?? []).filter((x) => x.name !== w.name),
    // Yan el silahı çıkarılınca ya da iki elli silah eklenince yan el boşalır.
    ...(s.offHand && ((!on && w.name === s.offHand) || (on && w.twoHanded && !w.ranged)) ? { offHand: undefined } : {}),
  });

  const attuned = attunementCount(kusanili(s).itemNames, kusanili(s));
  const attuneMax = maxAttuned(s);
  const attuneFull = attuned >= attuneMax;
  const engelOf = (it: Item): TakmaEngeli | null => (eskiEsya.includes(it.name) ? sinifKilidi(s, it) : takmaEngeli(s, it));
  const engelMetni = (it: Item): string | null => { const e = engelOf(it); return e ? takmaMetni(e) : null; };
  // Çalgılar ile büyülü silah, zırh ve kalkan kendi bölümlerinde.
  const chosenItems = s.itemNames.map((n) => items.find((i) => i.name === n)).filter((i): i is (typeof items)[number] => !!i && !isCalgi(i.id) && !kusanmaTuru(i));
  const eklenebilir = items.filter((it) => !kusanmaTuru(it) && !isStone(it.id) && !it.gizli);
  const satirlar = kusanmaSatirlari(s);
  const taslar = useTasNotu(s);
  const buyuluSilah = satirlar.ustunde.filter((x) => x.tur === 'silah' && x.it);
  const [itemQ, setItemQ] = useState('');
  const [kindF, setKindF] = useState<ItemKind | null>(null);
  const [tierF, setTierF] = useState<ItemTier | null>(null);
  const load = carryLoad(s, carryRule);
  const lb = (w: number | undefined, approx = false) => <small className="weight">{L.carry.weight(w ?? 0, approx)}</small>;

  // Büyülü Light silah da yan ele alınır (kendi adıyla).
  const handOptions = silahGirdileri(s).map(girdiAdi).filter((ad) => offHandOptionProblem(s, ad) === null);
  const ikiElli = ikiElliler(s);

  /** Türü seçilen büyülü silah ya da zırh (Weapon, +1; Armor of Resistance). */
  const tabanSecici = (it: Item) => {
    const ad = tabanAdaylari(it);
    return ad.length > 1 && <label className="bound-weapon item-base"><small>{W.itemBase}</small>
      <select aria-label={`${it.name}: ${W.itemBase}`} value={esyaTabani(s, it) ?? ''} onChange={(e: { target: { value: string } }) => e.target.value && uygula(kusan(s, it.name, { taban: e.target.value }))}>
        {!esyaTabani(s, it) && <option value="">{W.itemBasePick}</option>}
        {ad.map((n) => <option key={n} value={n}>{n}</option>)}
      </select></label>;
  };
  const yildiz = (id: string) => {
    const mid = weaponMasteryId(id), mText = mid ? masteryText(mid) : undefined, mOn = chosenM.includes(id), full = chosenM.length >= (right?.count ?? 0);
    return right && eligible.has(id) && mText && (
      <button className={`mastery-btn star${mOn ? ' on' : ''}`} aria-pressed={mOn} disabled={!mOn && full}
        aria-label={mOn ? W.masteryStarOn(mText.name) : W.masteryStarOff(mText.name)}
        title={!mOn && full ? W.limitFull(right.count) : mOn ? W.masteryStarOn(mText.name) : W.masteryStarOff(mText.name)}
        onClick={() => set({ weaponMasteries: toggle(chosenM, id, !mOn) })}>{mOn ? '★' : '☆'} <small>{W.masteryWord}</small></button>
    );
  };
  /** Kuşanılan büyülü parça: ikon, ad, değer, etki; çantaya koy ya da bütünüyle çıkar. */
  const buyuluSatir = (x: KusanmaSatiri & { it: Item }) => {
    const g = satirGorunumu(sahip, x);
    const w = x.tur === 'silah' ? weapons.find((y) => y.name === x.taban) : undefined;
    return (
      <li key={x.ad} className="eq-row on buyulu" data-esya={x.id}>
        {g.ikon && <EsyaIkonu id={g.ikon} />}
        <span className="eq-main"><b>{g.ad}<GlyphBadges list={itemGlyphs(x.it)} /><RecoTag show={!!reco?.weapons.includes(x.ad)} /></b><small>{g.deger}</small><small>{itemSumNode(x.it, true)}</small>
          {((e) => e && <small className="error">{e}</small>)(engelMetni(x.it))}
          {tabanSecici(x.it)}
          <span className="eq-eylem">{w && yildiz(w.id)}<button type="button" aria-label={W.toBag(g.ad)} onClick={() => uygula(cikar(s, x.ad))}>{W.unequip}</button></span></span>
        <InfoPop text={itemDetail(x.it)} desc={itemDescPart(x.it)} label={W.itemInfo(g.ad)} />
        <button className="ghost eq-remove" aria-label={W.removeItem(x.ad)} onClick={() => uygula(esyaSil(s, x.ad))}>×</button>
      </li>
    );
  };
  const duzGorunum = (ad: string) => { const x = satirlar.ustunde.find((y) => y.ad === ad); return x && satirGorunumu(sahip, x); };
  const zirhG = duzGorunum(s.armorName) ?? cuppeGorunumu(sahip), kalkanG = duzGorunum('Shield');
  const giyili = satirlar.ustunde.filter((x): x is KusanmaSatiri & { it: Item } => x.tur !== 'silah' && !!x.it);

  return (
    <>
      {carryNear(load, carryRule) && <CarryBar load={load} rule={carryRule} />}
      <AltSinifEsyan sheet={s} />
      <RecoBar part="kit" />
      {oneri?.suggest && oneri.c.buyuluOneri !== undefined && (
        <label className="toggle eq-oneri-buyulu"><input type="checkbox" checked={oneri.c.buyuluOneri} onChange={(e: { target: { checked: boolean } }) => oneri.setC((x) => buyuluOneriSec(x, e.target.checked))} />
          <span>{T.hazir.esyali}{s.level < 2 && <small className="mute"> {T.hazir.esyaYok}</small>}</span></label>
      )}

      <section className="eq-block eq-chosen">
        <h3>{W.eqChosen}</h3>

        {/* Zırh: tam bir seçim (1/1) + isteğe bağlı kalkan. */}
        <div className="eq-group">
          <p className="counters"><b>{T.armor}</b> <span className="ok">{W.eqCount(1, 1)}</span>{chosenArmor && <InfoPop text={`${armorDetail(chosenArmor)}${s.shield ? ` ${L.equip.shieldDetail}` : ''}`} />}</p>
          {/* S13: açıkta yalnız seçili zırh (+ kalkan); tür düğmeleri ve kartlar "Zırhı değiştir" katında. */}
          <div className="eq-armor-now">
            {giy.zirh ? null : chosenArmor
              ? <span className="pick-card on static" title={armorDetail(chosenArmor)}>{zirhG.ikon && <EsyaIkonu id={zirhG.ikon} size={48} />}<b>{zirhAdi(chosenArmor.name)}</b><small>{armorSummary(chosenArmor)} · {siradanYuva()}</small>{lb(chosenArmor.weight)}</span>
              : <span className="mute">{W.armorKinds.none}</span>}
            {shieldOk && !giy.kalkan && (
              <button aria-pressed={!!s.shield} className={`shield-btn${s.shield ? ' on' : ''}`} title={L.equip.shieldDetail} onClick={toggleShield}>{s.shield && kalkanG?.ikon && <EsyaIkonu id={kalkanG.ikon} size={28} />}{s.shield && sahip.kalkan ? kalkanG?.ad ?? W.shieldBtn : W.shieldBtn}</button>
            )}
          </div>
          {giyili.length > 0 && <ul className="eq-list">{giyili.map(buyuluSatir)}</ul>}
          <Fold title={W.changeArmor} summary={W.armorKinds[kind]} className="eq-armor-change">
            <div className="seg" role="radiogroup" aria-label={T.armor}>
              {okKinds.map(kindBtn)}
            </div>
            {kind !== 'none' && (
              <div className="card-grid">
                {armor.filter((a) => (a.type ?? 'none') === kind).map((a) => (
                  <button key={a.name} className={`pick-card${!giy.zirh && a.name === s.armorName ? ' on' : ''}`} aria-pressed={!giy.zirh && a.name === s.armorName} title={armorDetail(a)}
                    onClick={() => wearArmor(a.name)}><b>{zirhAdi(a.name)}</b><small>{armorSummary(a)} · {siradanYuva()}</small>{lb(a.weight)}</button>
                ))}
              </div>
            )}
            {(noKinds.length > 0 || !shieldOk) && (
              <Fold title={W.untrainedFold} className="eq-untrained">
                <p className="mute">{W.untrainedHint}</p>
                <div className="seg" role="radiogroup" aria-label={W.untrainedFold}>
                  {noKinds.map(kindBtn)}
                  {!shieldOk && <button aria-pressed={!!s.shield} className={s.shield ? 'on' : ''} onClick={toggleShield}>{W.shieldBtn}</button>}
                </div>
              </Fold>
            )}
            {yetkinSuzgeci}
            <BuyuluListe sheet={s} tur="zirh" yalnizYetkin={onlyProficient} engel={engelMetni} onSec={buyuluSec} />
          </Fold>
          {pending && (
            <div className="warn armor-confirm" role="alertdialog" aria-label={pending.shield ? W.shieldConfirm : W.armorConfirm}>
              <p>⚠ {pending.shield ? W.shieldConfirm : W.armorConfirm}</p>
              <button type="button" onClick={() => {
                if (pending.esya) uygula(kusan(s, pending.esya)); else if (pending.shield) uygula({ ...s, shield: true, offHand: undefined }); else if (pending.armorName) uygula(kusan(s, pending.armorName));
                setPending(null);
              }}>{W.wearAnyway}</button>
              <button type="button" onClick={() => setPending(null)}>{L.common.cancel}</button>
            </div>
          )}
          {/* Görev K9d: eğitimsiz zırh ve kalkan uyarısı (SRD 5.2.1 Armor Training). */}
          {!sheetArmorProficient(s, chosenArmor?.type) && <p className="warn armor-warn">{W.armorUntrained}</p>}
          {s.shield && !trained('shield') && <p className="warn armor-warn">{W.shieldUntrained}</p>}
          {/* Görev TE99: kalkan + Two-Handed silah (savaşta kural sürümü 99+ saldırı yok; Lance binekte serbest). */}
          {s.shield && birakilan.some((n) => s.canta?.includes(n)) && <p className="limit-note" role="status">{W.shieldDropped(birakilan.map((n) => satirlar.canta.find((x) => x.ad === n)).map((x, i) => (x ? satirGorunumu(sahip, x).ad : birakilan[i])).join(', '))}</p>}
          {s.shield && ikiElli.length > 0 && (
            <p className="warn armor-warn">{W.shieldTwoHanded(ikiElli.join(', '))}</p>
          )}
        </div>

        {/* Silahlar: sayı sınırı yok; ustalık hakkı ayrı sayaç. */}
        <div className="eq-group">
          <p className="counters"><b>{T.weapons}</b> <span>{W.weaponsChosen(chosenWeapons.length + buyuluSilah.length)}</span>
            {right && <span className={chosenM.length === right.count ? 'ok' : ''}>{W.masteryCount(chosenM.length, right.count)}</span>}</p>
          {chosenWeapons.length + buyuluSilah.length === 0 && <p className="mute">{T.sumNoWeapon}</p>}
          <ul className="eq-list">
            {buyuluSilah.map((x) => buyuluSatir(x as KusanmaSatiri & { it: Item }))}
            {chosenWeapons.map((w) => {
              const g = duzGorunum(w.name), kendi = g && g.ad !== w.name;
              return (
                <li key={w.name} className="eq-row on" data-esya={w.id}>
                  <EsyaIkonu id={g?.ikon ?? w.id} />
                  <span className="eq-main"><b>{kendi ? g.ad : w.name}<RecoTag show={!!reco?.weapons.includes(w.name)} /></b><small>{kendi ? `${w.name} · ` : ''}{weaponLine(w)}</small>{lb(w.weight)}
                    {right && eligible.has(w.id) && <span className="eq-eylem">{yildiz(w.id)}</span>}</span>
                  <InfoPop text={weaponTip(w)} />
                  <button className="ghost eq-remove" aria-label={W.removeItem(w.name)} onClick={() => setWeapon(w, false)}>×</button>
                </li>
              );
            })}
          </ul>
          {right && chosenM.length >= right.count && <p className="mute limit-note">{W.masteryFull(right.count)}</p>}
          <Fold title={W.addWeapon} summary={`(${addShown.length})`} className="eq-add">
            {yetkinSuzgeci}
            <div className="card-grid weapons">
              {addShown.map((w) => (
                <button key={w.name} className={`pick-card weapon${yetkin(w) ? '' : ' soluk'}`} title={weaponDetail(w)} onClick={() => setWeapon(w, true)}>
                  <b>{w.name}</b><small>{weaponLine(w)}</small>{!yetkin(w) && <small className="error">{W.takma.yetkinDegil.silah}</small>}
                </button>
              ))}
            </div>
            <BuyuluListe sheet={s} tur="silah" yalnizYetkin={onlyProficient} engel={engelMetni} onSec={buyuluSec} />
          </Fold>
          {handOptions.length > 0 || s.offHand ? (
            <Fold title={T.offHand} summary={s.offHand ? s.offHand : W.noneShort} className="eq-offhand">
              <label>{T.offHand}
                <select aria-label={T.offHand} value={s.offHand ?? ''} onChange={(e: { target: { value: string } }) => set({ offHand: e.target.value || undefined })}>
                  <option value="">{T.offHandEmpty}</option>
                  {handOptions.map((ad) => <option key={ad} value={ad}>{ad}</option>)}
                  {s.offHand && !handOptions.includes(s.offHand) && <option value={s.offHand}>{s.offHand}</option>}
                </select>
              </label>
              <small className="mute">{s.offHand ? (offHandProblem(s) ?? W.offHandShort) : W.offHandShort}</small>
            </Fold>
          ) : null}
        </div>

        <Instruments s={s} set={set} />

        {/* Eşyalar: yalnız uyum gerektirenler sayılır (en çok 3; Thief 13'te 4). */}
        <div className="eq-group">
          <p className="counters"><b>{T.items}</b> <span>{W.itemsChosen(chosenItems.length)}</span>
            <span className={attuneFull ? 'ok' : ''}>{W.attuneCount(attuned, attuneMax)}<InfoPop text={W.attuneInfo(attuneMax)} /></span></p>
          {chosenItems.length === 0 && <p className="mute">{W.noItems}</p>}
          <ul className="eq-list">
            {chosenItems.map((it) => (
              <li key={it.name} className="eq-row on">
                <span className="eq-main"><b>{it.name}<GlyphBadges list={itemGlyphs(it)} /></b><small>{itemSumNode(it)}</small>{lb(it.weight, it.weightApprox)}
                  {((x) => x && <small className="error">{takmaMetni(x)}</small>)(engelOf(it))}
                  {/* Görev KARAR104 (A10): silah eşyasının bağlı silahı; varsayılan ana silah (ilk uygun), oyuncu isterse seçer. */}
                  {/* Görev YAKINDA-SIFIR Tur 5: Mühür Taşı / kalıcı efsunun yuvası (yoksa tılsım). */}
                  {isSlotItem(it.name) && <label className="bound-weapon sigil-slot"><small>{W.sigilSlot}</small>
                    <select value={muhurSlot(s, it.name) ?? 'tilsim'} onChange={(e: { target: { value: string } }) => {
                      const { [it.name]: _old, ...rest } = s.muhurYuva ?? {};
                      const v = e.target.value as MuhurYuva;
                      set({ muhurYuva: v === 'tilsim' ? rest : { ...rest, [it.name]: v } });
                    }}>
                      {MUHUR_YUVALARI.map((y) => <option key={y} value={y}>{W.sigilSlots[y]}</option>)}
                    </select></label>}
                  {/* Tur 5: mühür çerçevesinin geçirildiği taş (yuvası o taşınki). */}
                  {isFrame(it.name) && ((): JSX.Element => {
                    const stones = s.itemNames.filter((n) => items.find((x) => x.name === n)?.muhur === 'tas');
                    if (!stones.length) return <small className="error">{W.frameNone}</small>;
                    const cur = framedStone(s, it.name);
                    return <label className="bound-weapon sigil-frame"><small>{W.frameStone}</small>
                      <select value={s.muhurCerceve?.[it.name] && stones.includes(s.muhurCerceve[it.name] as string) ? s.muhurCerceve[it.name] : ''} onChange={(e: { target: { value: string } }) => {
                        const { [it.name]: _old, ...rest } = s.muhurCerceve ?? {};
                        set({ muhurCerceve: e.target.value ? { ...rest, [it.name]: e.target.value } : rest });
                      }}>
                        <option value="">{W.frameFirst(stones[0] as string)}</option>
                        {stones.slice(1).map((n) => <option key={n} value={n}>{n}</option>)}
                      </select>{cur && <small className="mute"> · {W.sigilSlots[muhurSlot(s, cur) ?? 'tilsim']}</small>}</label>;
                  })()}
                  {it.direncSecimi && <EsyaDirenci item={it} secilen={s.esyaDirenc?.[it.id]} onChange={(l) => set({ esyaDirenc: { ...s.esyaDirenc, [it.id]: l } })} />}
                  {bindableItem(it.name) && slotAllowsBind(s, it.name) && ((): JSX.Element => {
                    const ok = eligibleWeaponsOf(s, it.name);
                    if (!ok.length) return <small className="error">{W.boundNone}</small>;
                    const pick = s.silahBagi?.[it.name] && ok.includes(s.silahBagi[it.name] as string) ? s.silahBagi[it.name] as string : '';
                    return <label className="bound-weapon"><small>{W.boundWeapon}</small>
                      <select value={pick} onChange={(e: { target: { value: string } }) => {
                        const { [it.name]: _old, ...rest } = s.silahBagi ?? {};
                        set({ silahBagi: e.target.value ? { ...rest, [it.name]: e.target.value } : rest });
                      }}>
                        <option value="">{W.boundMain(ok[0] as string)}</option>
                        {ok.slice(1).map((w) => <option key={w} value={w}>{w}</option>)}
                      </select></label>;
                  })()}</span>
                <InfoPop text={itemDetail(it)} desc={itemDescPart(it)} label={W.itemInfo(it.name)} />
                <button className="ghost eq-remove" aria-label={W.removeItem(it.name)} onClick={() => uygula(esyaSil(s, it.name))}>×</button>
              </li>
            ))}
          </ul>
          {/* Görev KUSANMA: taşınan ama kuşanılmayan zırh, silah ve kalkanlar. */}
          {(s.canta?.length ?? 0) > 0 && <><p className="counters"><b>{W.bag}</b> <span>{s.canta?.length}</span></p>
            <ul className="eq-list eq-bag">
              {s.canta?.map((n, i) => {
                const x = satirlar.canta.find((y) => y.ad === n), dolu = uyumDolu(s, n), engel = x?.it ? engelOf(x.it) : null;
                // Eğitimi olmayan zırh ve kalkan listeden eklenirken olduğu gibi sorulur.
                const sor = !!x?.it && kusanmaTuruAd(n) !== 'silah' && !kusanmaYetkin(s, x.it);
                return (
                  <li key={`${n}:${i}`} className="eq-row" data-esya={x?.id}>
                    {((ikon) => ikon && <EsyaIkonu id={ikon} />)(x && satirGorunumu(sahip, x).ikon)}
                    <span className="eq-main"><b>{x ? satirGorunumu(sahip, x).ad : n}</b>{x && <small>{satirGorunumu(sahip, x).deger}</small>}{x?.tur !== 'tas' && <small className={engel ? 'error' : undefined}>{engel ? takmaMetni(engel) : dolu ? W.attuneFull(attuneMax) : W.bagNote}</small>}</span>
                    {x?.tur !== 'tas' && <button type="button" disabled={dolu || !!engel} aria-label={W.equipNamed(x?.gorunen ?? n)} onClick={() => (sor && x?.it ? buyuluSec(x.it) : uygula(kusan(s, n, { duzSakla: true })))}>{W.equip}</button>}
                    <button className="ghost eq-remove" aria-label={W.removeItem(n)} onClick={() => uygula(esyaSil(s, n))}>×</button>
                  </li>
                );
              })}
            </ul></>}
          {attuneFull && <p className="mute limit-note">{W.attuneFull(attuneMax)}</p>}
          {/* Görev KATALOG-GUC-TAM D: mühür taşı yuvaları. */}
          {taslar.length > 0 && <p className="limit-note" role="status">{W.tasDondu(taslar.join(', '))}</p>}
          <SocketPanel sheet={s} set={set} />
          <Fold title={W.addItem} summary={`(${eklenebilir.length})`} className="eq-add">
            <input className="item-filter" type="search" placeholder={W.itemFilter} value={itemQ} onChange={(e: { target: { value: string } }) => setItemQ(e.target.value)} />
            {/* Kuyruk K49 B6: türe ve etki seviyesine göre çip süzgeçleri; seçili eşya yukarıda görünür. */}
            <div className="chips item-kind-filter" role="group" aria-label={T.items}>
              <button type="button" className={`chip${!kindF ? ' on' : ''}`} aria-pressed={!kindF} onClick={() => setKindF(null)}>{W.itemAll}</button>
              {LISTE_TURLERI.map((k) => <button key={k} type="button" className={`chip${kindF === k ? ' on' : ''}`} aria-pressed={kindF === k} onClick={() => setKindF(kindF === k ? null : k)}>{W.itemKinds[k]}</button>)}
            </div>
            <div className="chips item-tier-filter" role="group">
              <button type="button" className={`chip${!tierF ? ' on' : ''}`} aria-pressed={!tierF} onClick={() => setTierF(null)}>{W.itemAll}</button>
              {ITEM_TIERS.map((k) => <button key={k} type="button" className={`chip tier-${k}${tierF === k ? ' on' : ''}`} aria-pressed={tierF === k} onClick={() => setTierF(tierF === k ? null : k)}>{W.itemTiers[k]}</button>)}
            </div>
            {LISTE_TURLERI.filter((k) => !kindF || kindF === k).map((k) => {
              // Görev KATALOG-GUC-TAM D: mühür taşları yalnız yuvadan takılır (gevşek taş etkisiz), eşya listesinde yok.
              const all = eklenebilir.filter((it) => listeTuru(it) === k);
              const list = all.filter((it) => !s.itemNames.includes(it.name) && (!tierF || itemTier(it) === tierF)
                && (!itemQ || it.name.toLowerCase().includes(itemQ.toLowerCase())));
              if (!list.length) return null;
              const filtered = !!(itemQ || tierF || kindF);
              return (
                <Fold key={k} title={W.itemKinds[k]} summary={W.itemGroupCount(list.length, all.length)} open={filtered} className="item-group">
                  <div className="chips equip-chips">
                    {list.map((it) => {
                      // Tur 5: aynı uyum grubundan biri zaten seçiliyse (ikizler) yeni yuva gerekmez.
                      const locked = !!it.attunement && attuneFull && !(it.uyumGrubu && s.itemNames.some((n) => items.find((x) => x.name === n)?.uyumGrubu === it.uyumGrubu));
                      const engel = engelOf(it);
                      return (
                        <label key={it.name} className={`chip equip tier-${itemTier(it)}`} title={engel ? takmaMetni(engel) : locked ? W.attuneFull(attuneMax) : undefined}>
                          {/* Görev K4: uyum (attunement) sınırı: dördüncü uyumlu eşya seçilemez; nedeni ipucunda ve listenin üstünde. */}
                          <input type="checkbox" checked={false} disabled={locked || !!engel}
                            onChange={() => set({ itemNames: toggle(s.itemNames, it.name, true) })} />
                          <span><b>{it.name}<GlyphBadges list={itemGlyphs(it)} /></b><small>{itemSumNode(it)}</small>{engel ? <small className="error">{takmaMetni(engel)}</small> : kapsamMetni(it) && <small className="buyulu-kapsam">{kapsamMetni(it)}</small>}{lb(it.weight, it.weightApprox)}</span>
                          <InfoPop text={itemDetail(it)} label={W.itemInfo(it.name)} />
                        </label>
                      );
                    })}
                  </div>
                </Fold>
              );
            })}
          </Fold>
        </div>
      </section>

      <section className="eq-block eq-auto">
        <h3>{W.eqAuto}</h3>
        <ul className="eq-list auto">
          <li className="eq-row"><span className="eq-main"><b>{W.autoUnarmed}</b><small>{W.autoUnarmedText}</small></span></li>
          <li className="eq-row"><span className="eq-main"><b>{W.autoTraining}</b>
            <small>{W.autoTrainingText(
              // Alt sınıftan ve seçenekli özellikten gelen eğitim dahil (KUCUK-MOTOR 3: Kargış Bağı).
              (['light', 'medium', 'heavy', 'shield'] as const).filter(trained).map((k) => (k === 'shield' ? W.shieldBtn : W.armorKinds[k])).join(', ') || W.noneShort,
              cls.weaponProficiency === 'martial' ? W.weaponsMartial : cls.martialWeaponProperties.length ? W.weaponsSimplePlus : W.weaponsSimple)}</small></span></li>
        </ul>
      </section>
    </>
  );
}

/** ARAYUZ-SADE-9 (S13): çubuk yalnız sınıra yakınken (%75) ya da yük kademesi değişince; taşıma kuralı kapalıyken hiç. */
export const CARRY_NEAR = 0.75;
export function carryNear(load: CarryLoad, rule: CarryRule): boolean {
  return rule !== 'off' && (load.level !== 'ok' || load.weight >= load.capacity * CARRY_NEAR);
}

/**
 * Görev K5: "Taşınan 82 / 120 lb" çubuğu; kademeli kuralda Yüklü ve Ağır yüklü eşikleri işaretli; aşınca kırmızı uyarı.
 */
function CarryBar(props: { load: CarryLoad; rule: CarryRule }) {
  const K = t().carry;
  const { weight, capacity, encumberedAt, heavyAt, level } = props.load;
  const pct = (v: number) => `${Math.min(100, (v / Math.max(1, capacity)) * 100)}%`;
  return (
    <div className={`carry-bar${level !== 'ok' ? ` ${level}` : ''}`} aria-label={K.bar(weight, capacity)}>
      <span className="carry-text"><b>{K.bar(weight, capacity)}</b>{level !== 'ok' ? <span className="carry-level"> · {K.level[level]}</span> : null}</span>
      <span className="meter">
        <span className="fill" style={{ width: pct(weight) }} />
        {props.rule === 'tiered' && <><i className="tick" style={{ left: pct(encumberedAt) }} /><i className="tick" style={{ left: pct(heavyAt) }} /></>}
      </span>
      {props.rule === 'tiered' && <small className="mute">{K.marks(encumberedAt, heavyAt)}</small>}
      {level === 'over' && props.rule !== 'off' && <p className="error carry-over">{K.over}</p>}
    </div>
  );
}
