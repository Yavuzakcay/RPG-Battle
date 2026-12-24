/**
 * Görev SAGLAMLIK PR-2: Ayarlar ▸ Genel'de "Yedek al", "Yedekten dön" ve okunamayan kayıtlar. Yedekten dönüş önce neyin gelip neyin
 * gideceğini gösterir, onaysız bir şey yazmaz; sonra sayfa yenilenir.
 */
import { useRef, useState } from 'react';
import { yerelDepo } from '../../app/depo';
import { useGeri } from '../../app/geriTusu';
import { KARAKTER_KEY } from '../../app/storage';
import { gorselleriYukle, okunamayanlar, yedegiYukle, yedekIndir, yedekOku, yedekOzeti, yedekTopla, yenidenOku, type Yedek, type YedekOzeti } from '../../app/yedek';
import { getLang, t } from '../../i18n';
import { okunamayanAdi } from '../kayitUyarisi';

const ozetMetni = (o: YedekOzeti): string => {
  const { count: C, none } = t().yedek;
  return [o.karakter ? C.karakter(o.karakter) : '', o.oda ? C.oda(o.oda) : '', o.kampanya ? C.kampanya(o.kampanya) : '', o.canavar ? C.canavar(o.canavar) : '', o.savas ? C.savas : '', o.akin ? C.akin : ''].filter(Boolean).join(', ') || none;
};
const tarih = (iso: string) => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? '' : d.toLocaleString(getLang() === 'en' ? 'en-GB' : 'tr-TR', { dateStyle: 'medium', timeStyle: 'short' }); };

/** Onay kutusu: gelecek ve şu anki kayıtlar yan yana. */
export function YedekOnayi(props: { gelen: Yedek; simdiki: YedekOzeti; bekle: boolean; onGo: () => void; onSave: () => void; onCancel: () => void }) {
  const Y = t().yedek, z = tarih(props.gelen.zaman);
  return (
    <div className="yedek-onay" role="group" aria-label={Y.restore} data-testid="yedek-onay">
      {z && <p className="mute">{Y.date(z)}</p>}
      <p><strong>{Y.incoming}:</strong> {ozetMetni(yedekOzeti(props.gelen.kayitlar))}</p>
      <p><strong>{Y.present}:</strong> {ozetMetni(props.simdiki)}</p>
      <p>{Y.replace}</p>
      <div className="set-btns">
        <button type="button" className="cta" disabled={props.bekle} data-testid="yedek-don" onClick={props.onGo}>{Y.go}</button>
        <button type="button" className="ghost" onClick={props.onSave}>{Y.saveFirst}</button>
        <button type="button" className="ghost" onClick={props.onCancel}>{Y.cancel}</button>
      </div>
    </div>
  );
}

export function YedekPaneli() {
  const Y = t().yedek;
  const [not, setNot] = useState<string | null>(null);
  const [gelen, setGelen] = useState<Yedek | null>(null);
  const [bekle, setBekle] = useState(false);
  const [bozuk, setBozuk] = useState(() => okunamayanlar());
  const [silinecek, setSilinecek] = useState<string | null>(null);
  const dosya = useRef<HTMLInputElement | null>(null);
  useGeri(!!gelen, () => setGelen(null));
  const al = () => { void yedekIndir().then((ad) => setNot(Y.taken(ad))); };
  const don = async (y: Yedek) => {
    const d = yerelDepo();
    if (!d) return;
    setBekle(true);
    // Açık oda kapanırken kendi kaydını yeni gelenin üstüne yazardı.
    const acik = await import('../../screens/odaCanli').then((m) => !!m.aktifHost(), () => false);
    if (acik) { setBekle(false); setNot(Y.roomOpen); return; }
    const gorsel = await gorselleriYukle(y);
    if (!yedegiYukle(y, d)) { setBekle(false); setNot(Y.full); return; }
    if (!gorsel) setNot(Y.images);
    window.setTimeout(() => window.location.reload(), gorsel ? 0 : 3000);
  };
  return (
    <>
      <div className="set-row">
        <div className="set-text"><strong>{Y.title}</strong><p className="mute">{Y.help}</p></div>
        <div className="set-seg">
          <button type="button" className="ghost" data-testid="yedek-al" onClick={al}>{Y.take}</button>
          <button type="button" className="ghost" onClick={() => dosya.current?.click()}>{Y.restore}</button>
          <input ref={dosya} type="file" accept=".json,application/json" hidden data-testid="yedek-dosya"
            onChange={(e: { target: HTMLInputElement }) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (f) void f.text().then((m) => { const r = yedekOku(m); setNot(r.ok ? null : Y.bad[r.hata]); setGelen(r.ok ? r.yedek : null); }, () => setNot(Y.bad.json));
            }} />
        </div>
      </div>
      {gelen && <YedekOnayi gelen={gelen} simdiki={yedekOzeti(yedekTopla().kayitlar)} bekle={bekle} onGo={() => { void don(gelen); }} onSave={al} onCancel={() => { setGelen(null); setNot(null); }} />}
      {not && <p className="mute" role="status">{not}</p>}
      {bozuk.length > 0 && (
        <div className="yedek-bozuk" data-testid="okunamayanlar">
          <strong>{Y.unreadTitle}</strong><p className="mute">{Y.unreadHelp}</p>
          <ul>
            {bozuk.map((o) => (
              <li key={o.k}>
                <span>{okunamayanAdi(o)}<small className="mute"> {tarih(o.zaman)}</small></span>
                <button type="button" className="ghost" onClick={() => {
                  void yenidenOku(o).then((oldu) => {
                    setNot(oldu ? Y.back(okunamayanAdi(o)) : Y.stillBad);
                    setBozuk(okunamayanlar());
                    // Uygulamanın tuttuğu liste depodan tazelensin (App'in başka sekme dinleyicisi).
                    if (oldu && o.anahtar === KARAKTER_KEY) window.dispatchEvent(new StorageEvent('storage', { key: KARAKTER_KEY }));
                  });
                }}>{Y.retry}</button>
                <button type="button" className="ghost" onClick={() => {
                  if (silinecek !== o.k) { setSilinecek(o.k); return; }
                  yerelDepo()?.removeItem(o.k);
                  setBozuk(okunamayanlar());
                }}>{silinecek === o.k ? Y.removeSure : Y.remove}</button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
