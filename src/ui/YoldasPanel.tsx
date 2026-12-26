/**
 * Görev YOLDAS-SAVAS: "Yoldaşlarım" (tembel): karakterin yoldaş listesi, savaşa gidenin seçimi, ekleme (arama ve tür süzgeci), ad, çıkarma
 * ve "Geri getir". Karakter kartında oyuncu, Game Master kurulumunda Game Master kullanır. `kilit`: oda üyesi karakterde oyuncunun yalnız
 * seçim ve ad değiştirebildiği hâl (nedeni metin); `kapali`: hiçbir değişiklik yok (savaş sürüyor).
 */
import { useEffect, useMemo, useState } from 'react';
import { darHarita, yoldasAdaylari, yoldasAdi, yoldasCanavari, yoldasGuclu, yoldasKarti, yoldasTuru, YOLDAS_TURLERI, type YoldasTuru } from '../app/yoldas';
import { monsterAvatar } from '../battle/avatar';
import { loadMonsters, monstersLoaded } from '../data';
import { t } from '../i18n';
import type { SavedCharacter } from '../rules/builder';
import { forceBulwarkTempHp, gemYoldasOf, radiantMendingDice, sereneExhaustion } from '../rules/gemYoldas';
import { kosuYoldasi, savasYoldasi, yoldasAdla, yoldasCikar, yoldasEkle, yoldasGetir, yoldasHazir, yoldaslarOf, yoldasSec, YOLDAS_AD_MAX, type Yoldas } from '../rules/yoldas';
import { AvatarBadge } from './Avatar';
import { olumMetni } from './olumText';

const LISTE_AZAMI = 24;
const boy = (m: { size?: string }): string => t().atolyeUi.sizes[m.size ?? 'M'] ?? '';
type Girdi = { target: { value: string } };

/** Taş ejderhanın yoldaşken partiye verdiği güç (adı İngilizce, açıklaması arayüz dilinde); başka yoldaşta null. */
export function yoldasGucu(monsterId: string): string | null {
  const g = gemYoldasOf(monsterId), G = t().yoldas.guc;
  if (!g) return null;
  return `${g.ad}: ${g.hat === 'gamma' ? G.gamma(String(forceBulwarkTempHp(g.evre))) : g.hat === 'sigma' ? G.sigma(radiantMendingDice(g.evre)) : g.hat === 'delta' ? G.delta(!sereneExhaustion(g.evre, 'kisa')) : G[g.hat]}`;
}
/** Gargantuan yoldaşın dar harita notu (seçme penceresi). */
function DarNotu({ m }: { m: Parameters<typeof darHarita>[0] }) {
  const d = darHarita(m);
  return d && <small className="mute" data-testid="yoldas-dar">⤡ {d === 'sigmaz' ? t().yoldas.darSigmaz : t().yoldas.darKuculur}</small>;
}
/** Canavar verisi hazır mı (yüklenmediyse yükler). */
export function useCanavarlar(): boolean {
  const [hazir, setHazir] = useState(monstersLoaded());
  useEffect(() => { let canli = true; if (!hazir) void loadMonsters().then(() => { if (canli) setHazir(true); }); return () => { canli = false; }; }, [hazir]);
  return hazir;
}

function Satir(props: { y: Yoldas; secili: boolean; hazir: boolean; grup: string; kilit: string | null; kapali: string | null; onSec: () => void; onAd: (ad: string) => void; onCikar: () => void; onGetir: () => void }) {
  const { y } = props, Y = t().yoldas;
  const m0 = yoldasCanavari(y), m = m0 && yoldasKarti(m0), tur = m0 && yoldasTuru(m0);
  const [onay, setOnay] = useState(false);
  const guc = m ? yoldasGucu(m.id) : null, neden = props.kapali ?? props.kilit;
  return (
    <li className={`yoldas-satir${y.olu ? ' olu' : ''}`} data-testid="yoldas-satir">
      {m && <AvatarBadge avatar={monsterAvatar(m)} size={44} title={m.name} />}
      <div className="yoldas-bilgi">
        <strong>{yoldasAdi(y)}</strong>
        <small className="mute">{[y.ad ? m?.name : '', tur ? Y.turler[tur] : '', m ? Y.cr(m.cr) : '', m ? boy(m) : '', m && !y.olu ? Y.can(Math.min(m.hp, y.hp ?? m.hp), m.hp) : '', y.bitkinlik ? Y.bitkinlik(y.bitkinlik) : '', y.kaynak ? Y.hak : ''].filter(Boolean).join(' · ')}</small>
        {guc && <small>{guc}</small>}
        {m && !y.olu && <DarNotu m={m} />}
        {y.olu ? <small className="kadro-olum">{olumMetni(y.olum)}</small> : !m ? <small className="error">{Y.kayitYok}</small> : !props.hazir && <small className="error">{Y.sifir}</small>}
        <span className="card-actions">
          {!y.olu && m && <label className="yoldas-sec"><input type="radio" name={props.grup} checked={props.secili} disabled={!props.hazir || !!props.kapali} onChange={props.onSec} /> {Y.gider}</label>}
          {!y.olu && <input key={y.ad ?? ''} type="text" className="yoldas-ad" defaultValue={y.ad ?? ''} maxLength={YOLDAS_AD_MAX} placeholder={m?.name ?? ''} aria-label={Y.ad(yoldasAdi(y))} disabled={!!props.kapali}
            onBlur={(e: Girdi) => { if (e.target.value.trim() !== (y.ad ?? '')) props.onAd(e.target.value); }} />}
          {y.olu && <button type="button" className="ghost" data-testid="yoldas-getir" disabled={!!neden} title={neden ?? Y.getirTip} onClick={props.onGetir}>{Y.getir}</button>}
          {onay
            ? <button type="button" className="danger" onClick={props.onCikar}>{Y.cikarOnay}</button>
            : <button type="button" className="ghost" data-testid="yoldas-cikar" disabled={!!neden} title={neden ?? undefined} onClick={() => setOnay(true)}>{Y.cikar}</button>}
        </span>
      </div>
    </li>
  );
}

/** Ekleme katı: arama, tür çipleri, en çok `LISTE_AZAMI` satır. */
function Ekle(props: { onEkle: (id: string) => void }) {
  const Y = t().yoldas;
  const [ara, setAra] = useState('');
  const [tur, setTur] = useState<YoldasTuru | null>(null);
  const adaylar = useMemo(() => yoldasAdaylari(), []);
  const q = ara.trim().toLowerCase();
  const uyan = adaylar.filter((a) => (!tur || a.tur === tur) && (!q || a.m.name.toLowerCase().includes(q)));
  return (
    <details className="yoldas-ekle" data-testid="yoldas-ekle">
      <summary>{Y.ekleBaslik}</summary>
      <input type="search" value={ara} placeholder={Y.ara} aria-label={Y.ara} data-testid="yoldas-ara" onChange={(e: Girdi) => setAra(e.target.value)} />
      <div className="chips" role="radiogroup" aria-label={Y.ekleBaslik}>
        {([null, ...YOLDAS_TURLERI] as const).map((x) => (
          <button key={x ?? 'hepsi'} type="button" role="radio" aria-checked={tur === x} data-testid={`yoldas-tur-${x ?? 'hepsi'}`} className={`chip${tur === x ? ' on' : ''}`} onClick={() => setTur(x)}>
            {Y.turler[x ?? 'hepsi']} {x ? adaylar.filter((a) => a.tur === x).length : adaylar.length}</button>
        ))}
      </div>
      {uyan.length === 0 && <p className="mute">{Y.sonucYok}</p>}
      <ul className="yoldas-liste">
        {uyan.slice(0, LISTE_AZAMI).map(({ m: m0, tur: x }) => {
          const m = yoldasKarti(m0), guc = yoldasGucu(m.id);
          return (
            <li key={m.id} className="yoldas-satir" data-testid="yoldas-aday">
              <AvatarBadge avatar={monsterAvatar(m)} size={36} title={m.name} />
              <div className="yoldas-bilgi"><strong>{m.name}</strong><small className="mute">{Y.turler[x]} · {Y.cr(m.cr)} · {boy(m)} · HP {m.hp} · AC {m.ac}</small>{guc && <small>{guc}</small>}<DarNotu m={m} /></div>
              <button type="button" className="ghost" data-yoldas={m.id} onClick={() => props.onEkle(m.id)}>{Y.ekle}</button>
            </li>
          );
        })}
      </ul>
      {uyan.length > LISTE_AZAMI && <small className="mute">{Y.daha(uyan.length - LISTE_AZAMI)}</small>}
    </details>
  );
}

export function YoldasPanel(props: { c: SavedCharacter; onUpdate: (c: SavedCharacter) => void; kilit?: string | null; kapali?: string | null; /** Game Master: güçlü yoldaş uyarısı. */ gm?: boolean; /** Akın: yoldaş dinlenmiş kopyasıyla gelir (0 HP'deki de seçilir). */ kosu?: boolean }) {
  const Y = t().yoldas, { c, onUpdate } = props;
  const kilit = props.kilit ?? null, kapali = props.kapali ?? null;
  if (!useCanavarlar()) return null;
  const giden = props.kosu ? kosuYoldasi(c) : savasYoldasi(c), liste = yoldaslarOf(c), grup = `yoldas-${c.id}`;
  return (
    <div className="yoldas-panel" data-testid="yoldas-panel">
      {!props.gm && <small className="mute">{props.kosu ? Y.helpKosu : Y.help}</small>}
      {(kapali || kilit) && <small className="mute">🔒 {kapali ?? kilit}</small>}
      {(props.gm || props.kosu) && <YoldasUyarisi c={c} kosu={!!props.kosu} />}
      {liste.length === 0 ? <p className="mute">{Y.bos}</p> : (
        <ul className="yoldas-liste">
          {liste.map((y) => (
            <Satir key={y.no} y={y} secili={giden?.no === y.no} hazir={props.kosu ? !y.olu : yoldasHazir(y)} grup={grup} kilit={kilit} kapali={kapali} onSec={() => onUpdate(yoldasSec(c, y.no))} onAd={(ad) => onUpdate(yoldasAdla(c, y.no, ad))}
              onCikar={() => onUpdate(yoldasCikar(c, y.no))} onGetir={() => onUpdate(yoldasGetir(c, y.no))} />
          ))}
          <li><label className="yoldas-sec"><input type="radio" name={grup} checked={!giden} disabled={!!kapali} onChange={() => onUpdate(yoldasSec(c, null))} /> {Y.gitmez}</label></li>
        </ul>
      )}
      {!kapali && !kilit && <Ekle onEkle={(id) => onUpdate(yoldasEkle(c, id))} />}
    </div>
  );
}

/** Uyarı: götürülen yoldaş sahibinin seviyesine göre güçlü (kurulumu engellemez). */
export function YoldasUyarisi(props: { c: SavedCharacter; kosu?: boolean }) {
  const y = props.kosu ? kosuYoldasi(props.c) : savasYoldasi(props.c), m = y && yoldasCanavari(y);
  if (!y || !m || !yoldasGuclu(m, props.c.sheet.level)) return null;
  return <small className="warn yoldas-uyari" role="status" data-testid="yoldas-uyari">⚠ {t().yoldas.guclu(yoldasAdi(y), m.cr, props.c.sheet.name, props.c.sheet.level)}</small>;
}
