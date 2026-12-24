/**
 * Görev ODA-8f-2 (ODA-TASARIM §11.4): kampanya notları. Lobide kat, savaş ekranında 📝 düğmesi. Game Master her notu
 * yazar/düzenler/siler (herkese açık, yalnız Game Master, yalnız ben); oyuncu herkese açık ya da yalnız kendine (bu
 * cihazda kalır) yazar, yalnız kendi notunu düzenler. Veri: Game Master'da açık host (yoksa kampanya kaydı), oyuncuda
 * istemci + `src/oda/notStore.ts`. Savaşa, kayda ve tekrar oynatmaya girmez. Tembel.
 */
import { useEffect, useRef, useState } from 'react';
import { GERI, useGeri } from '../../app/geriTusu';
import { getLang, t } from '../../i18n';
import { kampanyaOku } from '../../oda/kampanyaStore';
import { kendiNotlarim, kendiNotSil, kendiNotYaz } from '../../oda/notStore';
import { NOT_BASLIK_AZAMI, NOT_METIN_AZAMI, type Not, type NotGirdisi, type NotGorunurluk, type NotRedNedeni } from '../../room/masa/notlar';
import { aktifHost, aktifIstemci, gmNotSil, gmNotYaz, hostAbone, notAboneOl, oyuncuKimligim } from '../odaCanli';

const zaman = (iso: string): string => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString(getLang() === 'en' ? 'en-GB' : 'tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
};

interface NotKaynagi {
  notlar: Not[];
  /** Bu not bu cihazda düzenlenebilir mi. */
  duzenler: (n: Not) => boolean;
  benim: (n: Not) => boolean;
  gorunurlukler: NotGorunurluk[];
  /** Yaz: hata nedeni ya da null (oyuncunun herkese açık notu host'tan döner; hata da `onRed` ile gelir). */
  yaz: (g: NotGirdisi, tabanRev?: number) => NotRedNedeni | null;
  sil: (n: Not) => void;
}

/** Bu cihazın not kaynağı (Game Master: host ya da kampanya kaydı; oyuncu: istemci + kendi cihazı). Kampanyasızsa null. */
function useNotlar(gm: boolean, odaId: string | undefined, kampanyaId: string | undefined, onRed: (n: NotRedNedeni) => void, onYeni?: () => void): NotKaynagi | null {
  const [, set] = useState(0);
  const cb = useRef({ onRed, onYeni });
  cb.current = { onRed, onYeni };
  useEffect(() => (gm
    ? hostAbone((e) => { if (e.tur === 'not') set((n) => n + 1); })
    : notAboneOl((o) => {
      if (o.tur === 'not_red') { cb.current.onRed(o.neden); return; }
      set((n) => n + 1);
      if (!o.istekId && o.id) cb.current.onYeni?.();
    })), [gm]);
  const yenile = () => set((n) => n + 1);
  if (gm) {
    const host = odaId ? aktifHost(odaId) : null;
    const kid = host?.kampanyaId ?? kampanyaId;
    if (!kid || !odaId) return null;
    const notlar = host?.kampanyaId === kid ? [...host.notListesi()] : kampanyaOku(kid)?.notlar ?? [];
    return {
      notlar, duzenler: () => true, benim: (n) => n.yazar.oyuncuId === null, gorunurlukler: ['herkes', 'gm', 'kendime'],
      yaz: (g) => { const r = gmNotYaz(kid, odaId, g); yenile(); return typeof r === 'string' ? r : null; },
      sil: (n) => { gmNotSil(kid, odaId, n.id); yenile(); },
    };
  }
  const c = aktifIstemci();
  if (!c?.notlar || !c.kampanyaId) return null;
  const kid = c.kampanyaId;
  const ben = oyuncuKimligim();
  const kendi = kendiNotlarim(kid);
  return {
    notlar: [...c.notlar, ...kendi],
    duzenler: (n) => n.gorunurluk === 'kendime' || (!!ben && n.yazar.oyuncuId === ben),
    benim: (n) => n.gorunurluk === 'kendime' || (!!ben && n.yazar.oyuncuId === ben),
    gorunurlukler: ['herkes', 'kendime'],
    yaz: (g, tabanRev) => {
      const eski = g.id ? [...c.notlar ?? [], ...kendi].find((n) => n.id === g.id) : undefined;
      // Görünürlük değişince not taşınır: eskisi silinir, yenisi yazılır.
      if (g.gorunurluk === 'kendime') {
        const r = kendiNotYaz(kid, eski?.gorunurluk === 'kendime' ? g : { baslik: g.baslik, metin: g.metin, gorunurluk: 'kendime' }, c.ad);
        if (!r && eski && eski.gorunurluk !== 'kendime') c.notSil(eski.id);
        yenile();
        return r;
      }
      const r = c.notYaz(eski?.gorunurluk === 'herkes' ? g : { baslik: g.baslik, metin: g.metin, gorunurluk: 'herkes' }, eski?.gorunurluk === 'herkes' ? tabanRev : undefined);
      if ('hata' in r) return r.hata;
      if (eski?.gorunurluk === 'kendime') kendiNotSil(kid, eski.id);
      yenile();
      return null;
    },
    sil: (n) => { if (n.gorunurluk === 'kendime') { kendiNotSil(kid, n.id); yenile(); } else c.notSil(n.id); },
  };
}

function NotKarti(props: { n: Not; benim: boolean; duzenler: boolean; onEdit: () => void; onDelete: () => void }) {
  const N = t().masaNot;
  const n = props.n;
  const yazar = props.benim ? N.you : n.yazar.oyuncuId === null ? (n.yazar.ad.trim() || N.gm) : n.yazar.ad;
  return (
    <li className={`masa-not-kart g-${n.gorunurluk}${props.benim ? ' ben' : ''}`} data-testid="masa-not" data-not={n.id} data-gorunurluk={n.gorunurluk}>
      <strong>{n.baslik || N.untitled}</strong>
      <small className="mute">{yazar} · {zaman(n.guncelleme)}{n.gorunurluk !== 'herkes' ? ` · 🔒 ${N.vis[n.gorunurluk]}` : ''}{n.oturumId ? ` · 📜 ${N.summary}` : ''}</small>
      {n.metin && <p className="masa-not-metin">{n.metin}</p>}
      {props.duzenler && (
        <div className="set-btns">
          <button type="button" className="ghost" data-testid="masa-not-duzenle" onClick={props.onEdit}>{N.edit}</button>
          <button type="button" className="ghost" data-testid="masa-not-sil" onClick={props.onDelete}>{N.remove}</button>
        </div>
      )}
    </li>
  );
}

function NotYazici(props: { ilk: Not | null; gorunurlukler: NotGorunurluk[]; hata: string | null; onSave: (g: NotGirdisi, tabanRev?: number) => void; onCancel: () => void }) {
  const N = t().masaNot;
  const [baslik, setBaslik] = useState(props.ilk?.baslik ?? '');
  const [metin, setMetin] = useState(props.ilk?.metin ?? '');
  const [gor, setGor] = useState<NotGorunurluk>(props.ilk?.gorunurluk ?? props.gorunurlukler[0] ?? 'herkes');
  const rev = useRef(props.ilk?.rev);
  return (
    <div className="masa-not-yaz" data-testid="masa-not-yazici">
      <label>{N.titleLabel}<input value={baslik} maxLength={NOT_BASLIK_AZAMI} data-testid="masa-not-baslik" onChange={(e: { target: { value: string } }) => setBaslik(e.target.value)} /></label>
      <label>{N.textLabel}<textarea value={metin} maxLength={NOT_METIN_AZAMI} rows={6} data-testid="masa-not-metin" onChange={(e: { target: { value: string } }) => setMetin(e.target.value)} /></label>
      <div className="set-seg masa-not-gor" role="radiogroup" aria-label={N.title}>
        {props.gorunurlukler.map((g) => (
          <button key={g} type="button" role="radio" aria-checked={gor === g} className={gor === g ? 'on' : 'ghost'} data-testid={`masa-not-gor-${g}`} onClick={() => setGor(g)}>
            {g === 'herkes' ? '' : '🔒 '}{N.vis[g]}
          </button>
        ))}
      </div>
      <small className="mute">{N.visHelp[gor]}</small>
      {props.hata && <p className="masa-zar-hata" role="alert">{props.hata}</p>}
      <div className="set-btns">
        <button type="button" className="cta" data-testid="masa-not-kaydet" disabled={!baslik.trim() && !metin.trim()}
          onClick={() => props.onSave({ ...(props.ilk ? { id: props.ilk.id } : {}), baslik, metin, gorunurluk: gor, ...(props.ilk?.oturumId ? { oturumId: props.ilk.oturumId } : {}) }, rev.current)}>{N.save}</button>
        <button type="button" className="ghost" onClick={props.onCancel}>{N.cancel}</button>
      </div>
    </div>
  );
}

/** Not defteri (lobide ve 📝 penceresinde). Game Master'da `kampanyaId` host kapalıyken kayıttan okumak için. */
export function NotDefteriPanel(props: { odaId?: string; kampanyaId?: string; gm: boolean; onClose?: () => void; onYeni?: () => void }) {
  const N = t().masaNot;
  const [yazilan, setYazilan] = useState<Not | 'yeni' | null>(null);
  const [hata, setHata] = useState<string | null>(null);
  const k = useNotlar(props.gm, props.odaId, props.kampanyaId, (n) => setHata(N.errors[n] ?? n), props.onYeni);
  if (!k) return props.onClose ? <p className="mute">{N.off}</p> : null;
  const kaydet = (g: NotGirdisi, tabanRev?: number) => {
    const r = k.yaz(g, tabanRev);
    if (r) { setHata(N.errors[r] ?? r); return; }
    setHata(null);
    setYazilan(null);
  };
  const sil = (n: Not) => { if (window.confirm(N.removeConfirm)) k.sil(n); };
  // Herkese açıklar önce, sonra gizliler; her grupta yeniden eskiye.
  const sirali = [...k.notlar].sort((a, b) => Number(a.gorunurluk !== 'herkes') - Number(b.gorunurluk !== 'herkes') || (a.guncelleme < b.guncelleme ? 1 : a.guncelleme > b.guncelleme ? -1 : 0));
  return (
    <div className="masa-not" data-testid="masa-not-panel">
      {props.onClose && <h3>📝 {N.title}</h3>}
      <p className="mute">{N.hint}</p>
      {yazilan
        ? <NotYazici key={yazilan === 'yeni' ? 'yeni' : `${yazilan.id}-${yazilan.rev}`} ilk={yazilan === 'yeni' ? null : yazilan} gorunurlukler={k.gorunurlukler} hata={hata} onSave={kaydet} onCancel={() => { setYazilan(null); setHata(null); }} />
        : <div className="set-btns"><button type="button" className="cta" data-testid="masa-not-yeni" onClick={() => { setHata(null); setYazilan('yeni'); }}>{N.add}</button></div>}
      {!yazilan && hata && <p className="masa-zar-hata" role="alert">{hata}</p>}
      {sirali.length === 0 && <p className="empty-state">{N.empty}</p>}
      <ul className="masa-not-liste">
        {sirali.map((n) => <NotKarti key={n.id} n={n} benim={k.benim(n)} duzenler={k.duzenler(n)} onEdit={() => { setHata(null); setYazilan(n); }} onDelete={() => sil(n)} />)}
      </ul>
      {props.onClose && <div className="set-btns"><button type="button" className="ghost" onClick={props.onClose}>{N.close}</button></div>}
    </div>
  );
}

/** Savaş ekranı: 📝 düğmesi (kapalıyken gelen not sayısıyla) ve açılır defter. Kampanyasız odada görünmez. */
export function NotDefteriDugmesi(props: { odaId?: string; gm: boolean }) {
  const N = t().masaNot;
  const [acik, setAcik] = useState(false);
  useGeri(acik, () => setAcik(false), GERI.pencere);
  const [yeni, setYeni] = useState(0);
  const [, set] = useState(0);
  useEffect(() => (props.gm ? hostAbone((e) => { if (e.tur === 'not') set((n) => n + 1); }) : notAboneOl(() => set((n) => n + 1))), [props.gm]);
  const var_ = props.gm ? !!(props.odaId && aktifHost(props.odaId)?.kampanyaId) : !!aktifIstemci()?.notlar;
  if (!var_) return null;
  return (
    <div className={`masa-not-dugme${acik ? ' acik' : ''}`}>
      <button type="button" className="ghost" data-testid="masa-not-ac" aria-expanded={acik} aria-label={yeni ? N.newCount(yeni) : N.button}
        onClick={() => { setAcik(!acik); setYeni(0); }}>
        📝{yeni > 0 && <span className="oda-mesaj-sayi">{yeni}</span>}
      </button>
      <div className="masa-not-pencere panel" role="dialog" aria-label={N.title} hidden={!acik}>
        <NotDefteriPanel {...(props.odaId ? { odaId: props.odaId } : {})} gm={props.gm} onClose={() => setAcik(false)} onYeni={() => { if (!acik) setYeni((n) => n + 1); }} />
      </div>
    </div>
  );
}
