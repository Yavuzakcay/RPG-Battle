/**
 * Görev ODA-8c (ODA-TASARIM §11.2): ortak zar günlüğü. Lobide kat, savaş ekranında 🎲 düğmesi. Hızlı zarlar (d4…d100),
 * ifade kutusu (`1d20+5`, `4d6kh3`, `1d20 adv`), etiket, herkese açık / yalnız Game Master, günlük. Zarı host atar;
 * yeni zar var olan zar tepsisinde (2D/3D) oynar (yalnız görünüm). Savaşa, kayda ve tekrar oynatmaya girmez. Tembel.
 */
import { Suspense, useEffect, useRef, useState } from 'react';
import { GERI, useGeri } from '../../app/geriTusu';
import { t } from '../../i18n';
import type { DiceRoll } from '../../battle/types';
import { diceTimings, useDiceAnimSetting } from '../../ui/diceAnim';
import { dice3dAllowed } from '../../ui/dice3dSupport';
import { diceThemeOf } from '../../ui/diceTheme';
import type { TrayItem } from '../../ui/DiceTray';
import { sus } from '../../ui/sus';
import { ZAR_ETIKET_AZAMI, ZAR_IFADE_AZAMI, type ZarGorunurluk, type ZarKaydi, type ZarRedNedeni } from '../../room/masa/zar';
import { aktifHost, aktifIstemci, hostAbone, zarAboneOl } from '../odaCanli';

const DiceTray = sus(() => import('../../ui/DiceTray'), (p) => p.onSkip());
const HIZLI = [4, 6, 8, 10, 12, 20, 100];

/** Bu cihazın zar günlüğü (GM'de host, oyuncuda istemci): kayıtlar, kendi kimliği, atma. Yeni kayıtta `onYeni`. */
function useZarlar(odaId: string | undefined, gm: boolean, onYeni?: (k: ZarKaydi) => void, onRed?: (n: ZarRedNedeni) => void) {
  const [, set] = useState(0);
  // Abonelik bir kez; geri çağrılar her çizimde güncel (eski kapanışla `acik` okunmasın).
  const cb = useRef({ onYeni, onRed });
  cb.current = { onYeni, onRed };
  useEffect(() => (gm
    ? hostAbone((e) => { if (e.tur === 'zar') { set((n) => n + 1); cb.current.onYeni?.(e.kayit); } })
    : zarAboneOl((o) => {
      if (o.tur === 'zar_red') { cb.current.onRed?.(o.neden); return; }
      set((n) => n + 1);
      if (o.yeni) cb.current.onYeni?.(o.yeni);
    })
  ), [gm]);
  const host = gm && odaId ? aktifHost(odaId) : null;
  const c = gm ? null : aktifIstemci();
  if (!host && !c) return null;
  return {
    kayitlar: host ? host.zarGunlugu() : (c?.zarGunlugu ?? []),
    ben: host ? host.kimlik : (c?.istemciId ?? ''),
    at: (ifade: string, g: ZarGorunurluk, etiket?: string): ZarRedNedeni | null => {
      const r = host ? host.zarAt(ifade, g, etiket) : c ? c.zarAt(ifade, g, etiket) : { hata: 'gecersiz' as const };
      return 'hata' in r ? r.hata : null;
    },
  };
}

/** Tepside gösterilecek zar: avantaj/dezavantajda iki d20, `kh`/`kl`'de yalnız sayılanlar; ek toplamdan. */
export function tepsiZari(k: ZarKaydi): DiceRoll {
  const yuz = Number(/d(\d+)/.exec(k.ifade)?.[1] ?? 6);
  const mod = k.ifade.endsWith(' adv') ? 'advantage' as const : k.ifade.endsWith(' dis') ? 'disadvantage' as const : undefined;
  const sayilan = k.zarlar.filter((_, i) => !k.atilan?.includes(i));
  const ek = k.toplam - sayilan.reduce((a, b) => a + b, 0);
  return { sides: yuz, values: mod ? [...k.zarlar] : sayilan, ...(ek ? { bonus: ek } : {}), ...(mod ? { mode: mod } : {}) };
}

/** Yeni masa zarlarını zar tepsisinde oynatır (zar animasyonu ayarına uyar; kapalıysa hiçbir şey). */
function ZarTepsisi(props: { kuyruk: TrayItem[]; bitti: (id: number) => void; atla: () => void }) {
  const [hiz] = useDiceAnimSetting();
  const azalt = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
  const sure = diceTimings(hiz, azalt);
  if (!sure || !props.kuyruk.length) return null;
  return (
    <Suspense fallback={null}>
      <DiceTray items={props.kuyruk} timings={sure} theme={diceThemeOf('klasik')} allow3d={dice3dAllowed(hiz, azalt)} onDone={props.bitti} onSkip={props.atla} />
    </Suspense>
  );
}

/** Atanın görünen adı (Game Master'ın adı boş olabilir). */
const adOf = (k: ZarKaydi): string => k.kimden.ad.trim() || t().odaCevrimici.msgFromGm;
const saat = (iso: string): string => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? '' : d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); };

function ZarSatiri(props: { k: ZarKaydi; ben: boolean }) {
  const Z = t().masaZar;
  const k = props.k;
  return (
    <li className={`masa-zar-satir${props.ben ? ' ben' : ''}${k.gorunurluk === 'gm' ? ' gizli' : ''}`} data-testid="masa-zar-satir">
      <small className="mute">{props.ben ? Z.you : adOf(k)} · {saat(k.zaman)}{k.gorunurluk === 'gm' ? ` · 🔒 ${Z.hiddenBadge}` : ''}</small>
      <span className="masa-zar-sonuc">
        <b>{k.ifade}</b>{k.etiket ? <em> · {k.etiket}</em> : null}
        <span className="masa-zar-zarlar" aria-hidden="true">
          {k.zarlar.map((v, i) => (k.atilan?.includes(i) ? <s key={i}>{v}</s> : <i key={i}>{v}</i>))}
        </span>
        <strong className="masa-zar-toplam" aria-label={Z.line(adOf(k), k.ifade, k.toplam)}>= {k.toplam}</strong>
      </span>
    </li>
  );
}

/** Zar günlüğü paneli (lobide ve 🎲 penceresinde). `tepsi`: yeni zarları zar tepsisinde oynat. */
export function ZarGunluguPanel(props: { odaId?: string; gm: boolean; tepsi?: boolean; onClose?: () => void; onYeni?: () => void }) {
  const Z = t().masaZar;
  const [ifade, setIfade] = useState('');
  const [etiket, setEtiket] = useState('');
  const [gor, setGor] = useState<ZarGorunurluk>('herkes');
  const [hata, setHata] = useState<ZarRedNedeni | null>(null);
  const [kuyruk, setKuyruk] = useState<TrayItem[]>([]);
  const z = useZarlar(props.odaId, props.gm, (k) => {
    props.onYeni?.();
    if (props.tepsi) setKuyruk((q) => [...q, { id: Math.random(), roll: tepsiZari(k), title: `${adOf(k)}: ${k.ifade}${k.etiket ? ` · ${k.etiket}` : ''}` }]);
  }, setHata);
  if (!z) return null;
  const at = (x: string) => {
    if (!x.trim()) return;
    const h = z.at(x, gor, etiket || undefined);
    setHata(h);
    if (!h && x === ifade) setIfade('');
  };
  const yeniden = [...z.kayitlar].reverse();
  return (
    <div className="masa-zar" data-testid="masa-zar">
      {props.onClose && <h3>🎲 {Z.title}</h3>}
      <p className="mute">{Z.hint}</p>
      <div className="set-btns masa-zar-hizli">
        {HIZLI.map((y) => <button key={y} type="button" className="ghost" data-testid={`masa-zar-d${y}`} onClick={() => at(`1d${y}`)}>d{y}</button>)}
      </div>
      <div className="oda-mesaj-yaz masa-zar-yaz">
        <input value={ifade} maxLength={ZAR_IFADE_AZAMI} placeholder={Z.exprPlaceholder} aria-label={Z.expr} data-testid="masa-zar-ifade"
          onChange={(e: { target: { value: string } }) => setIfade(e.target.value)}
          onKeyDown={(e: { key: string }) => { if (e.key === 'Enter') at(ifade); }} />
        <button type="button" className="cta" data-testid="masa-zar-at" disabled={!ifade.trim()} onClick={() => at(ifade)}>{Z.roll}</button>
      </div>
      <input className="masa-zar-etiket" value={etiket} maxLength={ZAR_ETIKET_AZAMI} placeholder={Z.labelPlaceholder} aria-label={Z.label}
        onChange={(e: { target: { value: string } }) => setEtiket(e.target.value)} />
      <div className="set-seg masa-zar-gor" role="radiogroup" aria-label={Z.title}>
        {(['herkes', 'gm'] as const).map((g) => (
          <button key={g} type="button" role="radio" aria-checked={gor === g} className={gor === g ? 'on' : 'ghost'} data-testid={`masa-zar-gor-${g}`} onClick={() => setGor(g)}>
            {g === 'herkes' ? Z.open2 : `🔒 ${Z.hidden}`}
          </button>
        ))}
      </div>
      {hata ? <p className="masa-zar-hata" role="alert">{Z.errors[hata] ?? hata}</p> : <small className="mute">{Z.help}</small>}
      {yeniden.length === 0 && <p className="empty-state">{Z.empty}</p>}
      <ul className="masa-zar-liste">
        {yeniden.map((k) => <ZarSatiri key={k.id} k={k} ben={k.kimden.istemciId === z.ben} />)}
      </ul>
      {props.onClose && <div className="set-btns"><button type="button" className="ghost" onClick={props.onClose}>{Z.close}</button></div>}
      {props.tepsi && <ZarTepsisi kuyruk={kuyruk} bitti={(id) => setKuyruk((q) => q.filter((x) => x.id !== id))} atla={() => setKuyruk([])} />}
    </div>
  );
}

/** Savaş ekranı: 🎲 düğmesi (kapalıyken gelen zar sayısıyla) ve açılır günlük. Panel kapalıyken de yeni zar tepside oynar. */
export function ZarGunluguDugmesi(props: { odaId?: string; gm: boolean }) {
  const Z = t().masaZar;
  const [acik, setAcik] = useState(false);
  useGeri(acik, () => setAcik(false), GERI.pencere);
  const [yeni, setYeni] = useState(0);
  const host = props.gm && props.odaId ? aktifHost(props.odaId) : null;
  if (props.gm ? !host : !aktifIstemci()) return null;
  return (
    <div className={`masa-zar-dugme${acik ? ' acik' : ''}`}>
      <button type="button" className="ghost" data-testid="masa-zar-ac" aria-expanded={acik} aria-label={yeni ? Z.newCount(yeni) : Z.button}
        onClick={() => { setAcik(!acik); setYeni(0); }}>
        🎲{yeni > 0 && <span className="oda-mesaj-sayi">{yeni}</span>}
      </button>
      <div className="masa-zar-panel panel" role="dialog" aria-label={Z.title} hidden={!acik}>
        <ZarGunluguPanel {...(props.odaId ? { odaId: props.odaId } : {})} gm={props.gm} tepsi onClose={() => setAcik(false)} onYeni={() => { if (!acik) setYeni((n) => n + 1); }} />
      </div>
    </div>
  );
}
