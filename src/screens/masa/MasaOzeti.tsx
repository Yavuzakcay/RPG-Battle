/**
 * Görev ODA-8a (ODA-TASARIM §11.1): Game Master'ın masa özeti paneli. Odadaki oyuncu karakterlerinin HP, AC, yuva,
 * kaynak, durum, Exhaustion, konsantrasyon, sarf ve eşya özeti; değerler saf `src/room/masa/ozet.ts`'ten. Yalnız GM
 * cihazında (host); mesaj yok, savaşa ve kayda dokunmaz. Tembel (oda lobisi ve savaş ekranı yükler).
 */
import { useEffect, useState } from 'react';
import { GERI, useGeri } from '../../app/geriTusu';
import { t } from '../../i18n';
import { items } from '../../data';
import { esyaSahibi } from '../../rules/altSinifEsya';
import { kusanmaSatirlari } from '../../rules/kusanma';
import { EsyaIkonu } from '../../ui/EsyaIkonu';
import { gorunenKusam, satirGorunumu } from '../../ui/esyaGorunumu';
import type { SavedCharacter } from '../../rules/builder';
import type { BattleState } from '../../battle/types';
import { sheetClassLevel, resourceLabel } from '../../ui/classLabel';
import { ResourceChip, iconed, plain, sharedIcons } from '../../ui/ResourceChip';
import { masaOzeti, ozetDikkat, type OzetSatiri } from '../../room/masa/ozet';
import { aktifHost, hostAbone } from '../odaCanli';

const useYenile = (): (() => void) => { const [, set] = useState(0); return () => set((n) => n + 1); };
const itemName = (id: string): string => items.find((i) => i.id === id)?.name ?? id;

function OzetKarti(props: { r: OzetSatiri; onEdit?: () => void }) {
  const M = t().masaOzeti;
  const r = props.r;
  const kaynak = r.kaynaklar.map((k): [string, number, number] => [k.id, k.kalan, k.enCok]);
  const ikonlu = iconed(kaynak);
  const ortak = sharedIcons(ikonlu.map(([id]) => id));
  // ALT-SINIF-ESYA: yadigâr silahı ve gövde çizimi ortak işlevden.
  const sahip = esyaSahibi(r.sheet), kusam = gorunenKusam(sahip, { armor: r.esya.zirh, shield: r.esya.kalkan, weapons: r.esya.silahlar });
  const hpOran = r.hpMax > 0 ? Math.max(0, Math.min(1, r.hp / r.hpMax)) : 0;
  const yasam = r.yasam === 'ayakta' ? null : M.life[r.yasam];
  return (
    <li className={`oda-card masa-ozet-kart${ozetDikkat(r) ? ' dikkat' : ''}`} data-testid="masa-ozet-satir" data-karakter={r.karakterId}>
      <div className="masa-ozet-bas">
        <strong>{r.ad}</strong> <small className="mute">{sheetClassLevel(r.sheet)}</small>
        {r.sahip && <small className={`masa-ozet-sahip${r.sahip.bagli ? '' : ' kopuk'}`}>{M.owner(r.sahip.ad, r.sahip.bagli)}</small>}
        {r.savasta && <small className="chip on">{M.inBattle}</small>}
      </div>
      <div className="masa-ozet-sayilar">
        <span className={`masa-ozet-hp${r.hp * 2 < r.hpMax ? ' dusuk' : ''}`} title={M.hp(r.hp, r.hpMax, r.tempHp)}>
          <span className="masa-ozet-hp-bar" aria-hidden="true"><i style={{ width: `${Math.round(hpOran * 100)}%` }} /></span>
          {M.hp(r.hp, r.hpMax, r.tempHp)}
        </span>
        <span>{M.ac(r.ac)}</span>
        {yasam && <span className="error">{yasam}</span>}
        {r.olumSave && <span className="error">{M.deathSaves(r.olumSave.basari, r.olumSave.basarisiz)}</span>}
        {r.exhaustion > 0 && <span className="error">{M.exhaustion(r.exhaustion)}</span>}
        {r.sakatlik > 0 && <span className="error">{M.injuries(r.sakatlik)}</span>}
      </div>
      {r.durumlar.length > 0 && <div className="masa-ozet-durum">{r.durumlar.map((d) => <span key={d} className="chip">{d}</span>)}</div>}
      {r.konsantrasyon && <small>◎ {M.concentration(r.konsantrasyon)}</small>}
      {(r.yuvalar.length > 0 || r.pact) && (
        <small className="masa-ozet-yuva">{M.slots}: {[...r.yuvalar.map((y) => `${y.seviye}: ${y.kalan}/${y.enCok}`), ...(r.pact ? [M.pact(r.pact.seviye, r.pact.kalan, r.pact.enCok)] : [])].join(' · ')}</small>
      )}
      {ikonlu.length > 0 && <span className="res-chips">{ikonlu.map(([id, n, max]) => <ResourceChip key={id} id={id} n={n} max={max} showName={ortak.has(id)} />)}</span>}
      {plain(kaynak).length > 0 && <small>{M.resources}: {plain(kaynak).map(([id, n, max]) => `${resourceLabel(id)} ${n}/${max}`).join(', ')}</small>}
      <details className="help-fold masa-ozet-esya">
        <summary>{M.gearFold(r.sarf.reduce((n, s) => n + s.kalan, 0), r.esya.esyalar.length + r.esya.silahlar.length)}</summary>
        <small>{M.armor(r.esya.zirh, r.esya.kalkan && !sahip.kalkan)}{r.esya.kalkan && sahip.kalkan ? ` + ${kusam.shield}` : ''}</small>
        {r.esya.silahlar.length > 0 && <small>{M.weapons}: {kusam.weapons.join(', ')}</small>}
        <span className="masa-ozet-ikonlar" aria-hidden="true">{kusanmaSatirlari(r.sheet).ustunde.map((x) => ((ikon) => ikon && <EsyaIkonu key={x.ad} id={ikon} size={28} />)(satirGorunumu(sahip, x).ikon))}</span>
        <small>{M.consumables}: {r.sarf.length ? r.sarf.map((s) => `${itemName(s.id)} ${s.kalan}`).join(', ') : M.none}</small>
        {r.esya.esyalar.length > 0 && <small>{M.items}: {r.esya.esyalar.join(', ')}</small>}
      </details>
      {props.onEdit && <div className="set-btns"><button type="button" className="ghost" data-testid="masa-ozet-duzenle" onClick={props.onEdit}>✎ {M.edit}</button></div>}
    </li>
  );
}

/** Masa özeti listesi. `state` verilirse süren savaşın değerleri. */
export function MasaOzetiPanel(props: { odaId: string; state?: BattleState | null; onEditCopy?: (c: SavedCharacter) => void; onClose?: () => void }) {
  const M = t().masaOzeti;
  const yenile = useYenile();
  useEffect(() => hostAbone((e) => {
    if (e.tur === 'uyeler' || e.tur === 'karar' || e.tur === 'karakter_geldi' || e.tur === 'karakter_gitti' || e.tur === 'karakter_degisti') yenile();
  }), []);
  const host = aktifHost(props.odaId);
  if (!host) return null;
  const uyeler = [...host.uyeler.values()].map((u) => ({ istemciId: u.istemciId, ad: u.ad, bagli: u.bagli, kopyalar: [...u.kopyalar.values()] }));
  const satirlar = masaOzeti(uyeler, props.state);
  const kopya = new Map(uyeler.flatMap((u) => u.kopyalar.map((k) => [k.id, k] as const)));
  return (
    <div className="masa-ozet" data-testid="masa-ozet">
      {props.onClose && <h3>▤ {M.title}</h3>}
      {satirlar.length === 0 && <p className="empty-state">{M.empty}</p>}
      <ul className="oda-list">
        {satirlar.map((r) => (
          <OzetKarti key={r.karakterId} r={r} {...(props.onEditCopy && !r.savasta && kopya.get(r.karakterId) && !kopya.get(r.karakterId)?.status?.dead ? { onEdit: () => props.onEditCopy?.(kopya.get(r.karakterId)!) } : {})} />
        ))}
      </ul>
      {props.onClose && <div className="set-btns"><button type="button" className="ghost" onClick={props.onClose}>{M.close}</button></div>}
    </div>
  );
}

/** Savaş ekranında açılır pencere (≡ menüsünden). */
export function MasaOzetiPenceresi(props: { odaId: string; state: BattleState; onClose: () => void }) {
  useGeri(true, props.onClose, GERI.pencere);
  return (
    <div className="masa-ozet-pop panel" role="dialog" aria-label={t().masaOzeti.title}>
      <MasaOzetiPanel odaId={props.odaId} state={props.state} onClose={props.onClose} />
    </div>
  );
}
