/**
 * Görev KATALOG-GUC-TAM D ve TAS-VE-DORT-YER: oluşturucunun Ekipman adımında taş yerleri (yalnız arayüz; kural
 * `src/rules/sockets.ts`). Dört yer tek satırda (zırh, kalkan, ana silah, yan silah; her yerde bir taş, tek seçim kutusu; aynı yere
 * birden çok eşya varsa kutuda eşya başına grup, taş hangisine takılırsa o çalışır); yere
 * sayılmayan özel konaklar (Hex'in zırhı, Koruyucu Ejderha Mührü) altta kendi yuvalarıyla. Kalıcı kaynaşmada takılı taş değişmez.
 */
import { Suspense } from 'react';
import { items } from '../../data';
import { t } from '../../i18n';
import { STONE_IDS, TAS_YERLERI, socketHosts, socketProblem, stoneUsedElsewhere, type SocketHost, type TasYeri } from '../../rules/sockets';
import { esyaSahibi } from '../../rules/altSinifEsya';
import { esyaTabani, giyilenler, kusanmaAdi, kusanmaSatirlari } from '../../rules/kusanma';
import { EsyaIkonu } from '../../ui/EsyaIkonu';
import { cuppeGorunumu, satirGorunumu } from '../../ui/esyaGorunumu';
import StoneGlowIcon from '../../ui/StoneGlowIcon';
import type { CharacterSheet } from '../../rules/stats';
import { Fold, InfoPop } from './shared';
import { LazySigilIcon, SIGIL_HOST } from '../../ui/sigilLazy';

type SetFn = (p: Partial<CharacterSheet>) => void;

export function SocketPanel({ sheet: s, set }: { sheet: CharacterSheet; set: SetFn }) {
  const W = t().builder.wiz, giy = giyilenler(s);
  // SRD'nin büyülü zırhı ve kalkanı kendi adıyla ("Half Plate Armor +1").
  const hosts = socketHosts(s).map((h) => { const it = h.key === '$armor' ? giy.zirh : h.key === '$shield' ? giy.kalkan : undefined; return it ? { ...h, name: kusanmaAdi(it, esyaTabani(s, it)) } : h; });
  const total = hosts.reduce((n, h) => n + h.slots, 0);
  const used = hosts.reduce((n, h) => n + (s.yuvalar?.[h.key]?.length ?? 0), 0);
  const sahip = esyaSahibi(s), ustunde = kusanmaSatirlari(s).ustunde;
  /** Konağın eşya satırı (aile, büyülü ya da sıradan silah). */
  const satirOf = (h: SocketHost) => ustunde.find((r) => (r.it ? r.it.name === h.name : r.tur === 'silah' && r.ad === h.name));
  const adOf = (h: SocketHost): string => { const x = satirOf(h); return x ? satirGorunumu(sahip, x).ad : h.name; };
  const nameOf = (id: string) => items.find((i) => i.id === id)?.name ?? id;
  const put = (key: string, i: number, id: string) => {
    const cur = [...(s.yuvalar?.[key] ?? [])];
    if (id) cur[i] = id; else cur.splice(i, 1);
    const next = { ...(s.yuvalar ?? {}), [key]: cur.filter(Boolean) };
    if (!next[key]?.length) delete next[key];
    // Görev KUSANMA PR 2: çantaya dönmüş taş yuvaya takılınca çantadan alınır.
    const takili = new Set(Object.values(next).flat().map(nameOf));
    const canta = s.canta?.filter((n) => !takili.has(n));
    set({ yuvalar: next, ...(canta && canta.length !== s.canta?.length ? { canta: canta.length ? canta : undefined } : {}) });
  };
  /** Aynı yerde birden çok yuvalı eşya: seçilen taş seçilen eşyaya gider, yerin öteki taşı kalkar (`eşya|taş`). */
  const putYer = (adaylar: SocketHost[], deger: string) => {
    const [key, id] = deger.split('|') as [string, string | undefined];
    const next = Object.fromEntries(Object.entries(s.yuvalar ?? {}).filter(([k]) => !adaylar.some((a) => a.key === k)));
    if (id) next[key] = [id];
    const canta = id ? s.canta?.filter((n) => n !== nameOf(id)) : s.canta;
    set({ yuvalar: next, ...(canta && canta.length !== s.canta?.length ? { canta: canta.length ? canta : undefined } : {}) });
  };
  const yerSecimi = (h: SocketHost, adaylar: SocketHost[], etiket: string) => {
    const val = s.yuvalar?.[h.key]?.[0];
    return (
      <select value={val ? `${h.key}|${val}` : ''} aria-label={etiket} title={val ? nameOf(val) : undefined} onChange={(e: { target: { value: string } }) => putYer(adaylar, e.target.value)}>
        <option value="">{W.socketEmpty}</option>
        {adaylar.map((a) => (
          <optgroup key={a.key} label={`${adOf(a)} (${W.socketTier(a.tier)})`}>
            {STONE_IDS.filter((id) => !socketProblem(a, id) && !stoneUsedElsewhere(s, h.key, id)).map((id) => <option key={id} value={`${a.key}|${id}`}>{nameOf(id)}</option>)}
          </optgroup>
        ))}
      </select>
    );
  };
  const secim = (h: SocketHost, i: number, etiket: string) => {
    if (h.adaylar) return yerSecimi(h, h.adaylar, etiket);
    const cur = s.yuvalar?.[h.key] ?? [], val = cur[i] ?? '';
    // Görev SILAH-AILELERI: bir taş tek yuvada (başka konakta takılı taş listelenmez).
    const ok = STONE_IDS.filter((id) => !socketProblem(h, id) && !stoneUsedElsewhere(s, h.key, id));
    return (
      <select value={val} aria-label={etiket} title={val ? nameOf(val) : undefined} disabled={!!h.permanent && !!val} onChange={(e: { target: { value: string } }) => put(h.key, i, e.target.value)}>
        <option value="">{W.socketEmpty}</option>
        {ok.filter((id) => id === val || !cur.includes(id)).map((id) => <option key={id} value={id}>{nameOf(id)}</option>)}
      </select>
    );
  };
  /** Yerdeki eşyanın adı ve ikonu; boş yerde `null`. */
  const eser = (yer: TasYeri, h: SocketHost | undefined) => {
    const x = yer === 'govde' || yer === 'kalkan' ? ustunde.find((r) => (yer === 'govde' ? r.tur === 'zirh' : r.tur === 'kalkan' || r.tur === 'kol')) : h && satirOf(h);
    if (x) return { ...satirGorunumu(sahip, x), it: x.it };
    // Değnek; zırhsızda giyilen büyülü cübbe, yoksa kıyafet.
    const it = h && items.find((i) => i.id === h.key);
    if (yer !== 'govde' && !it) return null;
    return it ? { ad: it.name, ikon: it.id, it } : { ...cuppeGorunumu(sahip), it: undefined };
  };
  const yer4 = TAS_YERLERI.map((yer) => { const h = hosts.find((x) => x.yer === yer && x.slots === 1); return { yer, h, e: eser(yer, hosts.find((x) => x.yer === yer)), dolu: hosts.some((x) => x.yer === yer && x.slots > 1) }; });
  // ARAYUZ-SADE-9 (S13): taş takılıysa ya da 2+ seviyede açık; 1. seviyede taşsızken ve giyilen, taşınan yuvalı eşya yokken (yalnız sıradan silah) katlı.
  const esyali = ustunde.some((r) => r.tur === 'zirh' || r.tur === 'kalkan' || r.tur === 'kol' || !!r.it?.yer) || hosts.some((h) => h.key !== '$armor' && !h.duz);
  return (
    <Fold title={W.sockets} summary={hosts.length ? W.socketsSum(used, total) : W.socketNone} open={used > 0 || (s.level > 1 && esyali)} className="eq-sockets">
      <p className="mute">{W.socketInfo}<InfoPop text={W.socketInfo} /></p>
      <ul className="tas-yerleri" data-testid="tas-yerleri">
        {yer4.map(({ yer, h, e, dolu }) => {
          const tas = h ? s.yuvalar?.[h.key]?.[0] : undefined, ad = W.tasYeri[yer] as string;
          return (
            <li key={yer} data-yer={yer} className={tas ? 'on' : ''}>
              <small className="tas-yeri-ad">{ad}</small>
              <span className="tas-yeri-ikon">
                {e?.ikon && (h?.family && e.ikon === e.it?.id ? <StoneGlowIcon itemId={e.ikon} stoneId={tas ?? null} size={40} alt="" /> : <EsyaIkonu id={e.ikon} size={40} />)}
                {tas && <EsyaIkonu id={tas} size={20} />}
              </span>
              <b title={e?.ad}>{e?.ad ?? W.socketNoItem}</b>
              {h ? <>{secim(h, 0, `${ad}: ${e?.ad ?? h.name}`)}<small className="tas-yeri-tas" aria-hidden="true">{tas ? nameOf(tas) : W.socketEmpty}</small><small className="mute">{W.socketTier(h.tier)}</small></>
                : <small className="mute">{dolu ? W.socketOwn : e ? W.socketLater : ''}</small>}
            </li>
          );
        })}
      </ul>
      {hosts.filter((h) => h.slots > 1).map((h) => {
        const cur = s.yuvalar?.[h.key] ?? [];
        return (
          <div key={h.key} className="socket-host">
            {/* MUHUR-YUVA-DOLU: Koruyucu Ejderha Mührü ikonu takılı taşlarla (yalnız görünüm). */}
            {h.key === SIGIL_HOST && <Suspense fallback={null}><LazySigilIcon taslar={cur} size={96} alt={h.name} className="socket-sigil" /></Suspense>}
            <b>{h.name}</b> <small className="mute">{W.socketTier(h.tier)}{h.permanent ? ` · ${W.socketPermanent}` : ''}</small>
            <ul className="eq-list">
              {Array.from({ length: Math.min(h.slots, cur.length + 1) }, (_, i) => (
                <li key={i} className="eq-row"><label className="socket-slot"><small>{W.socketSlot(i + 1)}</small>{secim(h, i, `${h.name}: ${W.socketSlot(i + 1)}`)}</label></li>
              ))}
            </ul>
          </div>
        );
      })}
    </Fold>
  );
}
