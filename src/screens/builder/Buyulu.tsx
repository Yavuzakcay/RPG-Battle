/**
 * Görev KUSANMA PR 2: "Silah ekle" ve "Zırhı değiştir" katlarındaki "Büyülü" bölümü: arama, taban türü (kılıç, balta, yay, asa… / hafif,
 * orta, ağır, kalkan) ve nadirlik süzgeci, ikonlu kartlar (hasar ya da AC, etki, uyum). Yetkinlik süzgeci düz listeyle ortak.
 */
import { useState } from 'react';
import { armor, items, type Item } from '../../data';
import { getLang, t } from '../../i18n';
import { ITEM_TIERS, itemTier, type ItemTier } from '../../rules/itemCategory';
import { esyaTabani, esyasiVar, kullanabilir, kusanmaTuru, tabanAdaylari, tabanGrubunda, TABAN_GRUPLARI, uyumDolu } from '../../rules/kusanma';
import { maxAttuned, type CharacterSheet } from '../../rules/stats';
import { EsyaIkonu } from '../../ui/EsyaIkonu';
import { itemDetail, itemSummary } from '../../ui/equipmentText';
import { kusanmaDegeri } from '../../ui/kusanmaMetni';
import { kapsamMetni, kullanimUyarisi } from '../../ui/takmaMetni';
import { Fold, InfoPop } from './shared';

/** Bir seferde çizilen kart (telefonda 250 kart birden çizilmesin). */
export const BUYULU_SAYFA = 24;
const ZIRH_GRUPLARI = ['light', 'medium', 'heavy', 'shield'] as const;
const zirhGrubunda = (it: Item, g: string): boolean => (g === 'shield' ? kusanmaTuru(it) === 'kalkan' || kusanmaTuru(it) === 'kol' : tabanAdaylari(it).some((n) => armor.find((a) => a.name === n)?.type === g));

export function BuyuluListe(props: { sheet: CharacterSheet; tur: 'silah' | 'zirh'; /** "Kullanabildiklerim": sınıfı, koşulu, şartı ve yetkinliği tutanlar. */ yalnizYetkin: boolean; engel: (it: Item) => string | null; onSec: (it: Item) => void; /** Bu aramayla açık başlar (boş metin: süzgeçsiz). */ ilkArama?: string }) {
  const L = t(), W = L.builder.wiz, { sheet: s, tur } = props;
  const [ara, setAra] = useState(props.ilkArama ?? '');
  const [grup, setGrup] = useState<string | null>(null);
  const [tier, setTier] = useState<ItemTier | null>(null);
  const [n, setN] = useState(BUYULU_SAYFA);
  // Kartlar kat açılınca çizilir (sihirbazın her tuşunda yüzlerce eşya hesaplanmasın).
  const [acik, setAcik] = useState(props.ilkArama !== undefined);
  const q = ara.trim().toLocaleLowerCase(getLang());
  const hepsi = items.filter((it) => { const k = kusanmaTuru(it); return !it.gizli && (tur === 'silah' ? k === 'silah' || k === 'odak' || k === 'eldiven' : k === 'zirh' || k === 'kalkan' || k === 'kol') && !esyasiVar(s, it.name); });
  const uyan = !acik ? [] : hepsi.filter((it) => (!props.yalnizYetkin || kullanabilir(s, it, !!props.engel(it))) && (!tier || itemTier(it) === tier)
    && (!grup || (tur === 'silah' ? tabanGrubunda(it, grup) : zirhGrubunda(it, grup)))
    && (!q || it.name.toLowerCase().includes(ara.trim().toLowerCase()) || !!it.katalog?.tr.toLocaleLowerCase('tr').includes(q)));
  const engelOf = (it: Item): string | null => props.engel(it) ?? (uyumDolu(s, it.name) ? W.attuneFull(maxAttuned(s)) : null);
  // Kendi sınıfının ailesi en üstte, sonra şu an takılabilenler, yetkin olunmayanlar ve takılamayanlar.
  const sirali = uyan.map((it) => { const engel = engelOf(it), uyari = engel ? null : kullanimUyarisi(s, it); return { it, engel, uyari, sira: engel ? 3 : uyari ? 2 : it.uyumSinif ? 0 : 1 }; }).sort((a, b) => a.sira - b.sira);
  const gruplar = tur === 'silah' ? TABAN_GRUPLARI : ZIRH_GRUPLARI;
  const ad = (g: string): string => (tur === 'silah' ? W.weaponGroups[g] ?? g : g === 'shield' ? W.shieldBtn : W.armorKinds[g] ?? g);
  const sec = <T,>(f: (x: T) => void) => (x: T) => { f(x); setN(BUYULU_SAYFA); };
  const cip = <T extends string>(deger: T | null, simdi: T | null, yaz: (x: T | null) => void, metin: string, ek = '') => (
    <button key={deger ?? 'hepsi'} type="button" className={`chip${ek}${simdi === deger ? ' on' : ''}`} aria-pressed={simdi === deger} onClick={() => sec(yaz)(simdi === deger ? null : deger)}>{metin}</button>
  );
  return (
    <Fold title={W.magicPart} summary={`(${acik ? uyan.length : hepsi.length})`} className="eq-buyulu" open={acik} onOpenChange={setAcik}>
      {acik && <>
      <input className="item-filter" type="search" value={ara} placeholder={W.itemFilter} aria-label={`${W.magicPart}: ${W.itemFilter}`} onChange={(e: { target: { value: string } }) => sec(setAra)(e.target.value)} />
      <div className="chips" role="group" aria-label={W.baseFilter}>{cip(null, grup, setGrup, W.itemAll)}{gruplar.map((g) => cip(g as string, grup, setGrup, ad(g)))}</div>
      <div className="chips item-tier-filter" role="group" aria-label={W.tierFilter}>{cip(null, tier, setTier, W.itemAll)}{ITEM_TIERS.map((k) => cip(k, tier, setTier, W.itemTiers[k] ?? k, ` tier-${k}`))}</div>
      {uyan.length === 0 && <p className="mute">{W.magicNone}</p>}
      <div className="card-grid buyulu-kartlar">
        {sirali.slice(0, n).map(({ it, engel, uyari }) => {
          const aday = tabanAdaylari(it), taban = esyaTabani(s, it) ?? (aday.length === 1 ? aday[0] as string : null);
          const deger = kusanmaDegeri(it, taban), kapsam = kapsamMetni(it);
          return (
            <div key={it.id} className="buyulu-hucre">
            <button type="button" className={`pick-card buyulu tier-${itemTier(it)}${uyari ? ' soluk' : ''}`} data-esya={it.id} disabled={!!engel} title={engel ?? undefined} onClick={() => props.onSec(it)}>
              <EsyaIkonu id={it.id} size={40} />
              <span className="buyulu-metin"><b>{it.name}</b>
                <small className="buyulu-deger">{[aday.length > 1 ? W.basePickLater : '', deger].filter(Boolean).join(' · ')}</small>
                <small>{itemSummary(it, true)}</small>
                {kapsam && kapsam !== engel && <small className="buyulu-kapsam">{kapsam}</small>}
                {(engel ?? uyari) && <small className="error">{engel ?? uyari}</small>}</span>
            </button>
            <InfoPop text={itemDetail(it)} label={W.itemInfo(it.name)} />
            </div>
          );
        })}
      </div>
      {uyan.length > n && <button type="button" className="ghost" onClick={() => setN(n + BUYULU_SAYFA)}>{W.showMore(uyan.length - n)}</button>}
      </>}
    </Fold>
  );
}
