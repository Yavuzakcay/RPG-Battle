/**
 * Görev ODA-8f (8f-1): kampanya arayüzü (tembel). Game Master: odanın kampanyası (başlat, oyuncular, engel, oturumlar,
 * dışa/içe aktar, sil). Oyuncu: bu cihazın kimliği (kurtarma kodu göster / başka cihazdan yükle). Veri `src/oda/kampanyaStore.ts`
 * (yalnız bu cihaz), saf model `src/room/masa/kampanya.ts`. Savaşa ve kayda girmez.
 */
import { useEffect, useRef, useState } from 'react';
import { getLang, t } from '../../i18n';
import type { Oda } from '../../oda/model';
import { cihazSirri, cihazSirriYaz, kampanyaGuncelle, kampanyaKaydet, kampanyaOku, odaDefteri } from '../../oda/kampanyaStore';
import { cihazKimligi, kurtarmaCoz, kurtarmaKodu } from '../../room/masa/cihaz';
import {
  acikOturum, kampanyaAdlandir, kampanyaDosyasi, kampanyaDosyasiOku, kampanyaUyelikleri, oyuncuEngelle, oyuncuSil, yeniKampanya, type Kampanya, type Oturum,
} from '../../room/masa/kampanya';
import { uyelikBirlestir } from '../../room/masa/uyelik';
import { oturumOzetVerisi, type OturumOzetVerisi } from '../../room/masa/notlar';
import { anahtarUret, guvenliRng } from '../../room/code';
import { downloadBlob } from '../sheet/io';
import { maps } from '../../map/maps';
import { aktifHost, hostAbone, hostKampanyaYenile, kampanyaBitir, oturumuBitir, yeniOturum } from '../odaCanli';

const tarih = (iso: string | undefined): string => {
  const d = iso ? new Date(iso) : null;
  return d && !Number.isNaN(d.getTime()) ? d.toLocaleDateString(getLang() === 'en' ? 'en-GB' : 'tr-TR', { day: 'numeric', month: 'short', year: 'numeric' }) : '?';
};

/** Görev ODA-8f-2: oturum özeti taslağının metni (Game Master düzenler). */
export function ozetMetni(v: OturumOzetVerisi): string {
  const S = t().masaKampanya.sum;
  const satir: string[] = [v.katilanlar.length ? S.players(v.katilanlar.join(', ')) : S.noPlayers, ''];
  if (v.savaslar.length) {
    satir.push(S.battles);
    for (const s of v.savaslar) satir.push(`• ${S.battle(s.harita ? haritaAdi(s.harita) : '?', s.sonuc === 'zafer', s.tur)}${s.dusenler?.length ? S.fallen(s.dusenler.join(', ')) : ''}`);
  } else satir.push(S.noBattles);
  if (v.seviyeler.length) { satir.push('', S.levels); for (const l of v.seviyeler) satir.push(`• ${S.level(l.ad, l.eski, l.yeni)}`); }
  if (v.zar.d20) satir.push('', S.dice(v.zar.d20, v.zar.yirmi, v.zar.bir));
  satir.push('', S.gm, '');
  return satir.join('\n');
}

const haritaAdi = (id: string): string => maps.find((m) => m.id === id)?.name ?? id;

/** Görev ODA-8f-2: açık oturumun özet taslağı (odada açık host varsa masa zarları da). */
function taslak(k: Kampanya, o: Oturum, odaId: string): OturumOzetVerisi {
  const adlar = (o.katilanlar ?? []).map((id) => k.oyuncular.find((x) => x.oyuncuId === id)?.ad ?? '').filter(Boolean);
  return oturumOzetVerisi(o, adlar, aktifHost(odaId)?.zarGunlugu() ?? []);
}

/** Görev ODA-8f-2: "Oturumu bitir": taslak özet, yayınla ya da sessizce bitir. */
function OturumBitir(props: { k: Kampanya; o: Oturum; odaId: string; onDone: (k: Kampanya | null) => void; onCancel: () => void }) {
  const K = t().masaKampanya;
  const [metin, setMetin] = useState(() => ozetMetni(taslak(props.k, props.o, props.odaId)));
  const baslik = K.summaryTitle(tarih(props.o.basla));
  return (
    <div className="kampanya-oturum-bitir" data-testid="kampanya-oturum-bitir">
      <p className="mute">{K.endHelp}</p>
      <strong>{baslik}</strong>
      <textarea value={metin} rows={10} maxLength={10_000} data-testid="kampanya-ozet-metin" onChange={(e: { target: { value: string } }) => setMetin(e.target.value)} />
      <div className="set-btns">
        <button type="button" className="cta" data-testid="kampanya-ozet-yayinla" disabled={!metin.trim()} onClick={() => props.onDone(oturumuBitir(props.odaId, props.k.id, { baslik, metin }))}>{K.endPublish}</button>
        <button type="button" className="ghost" data-testid="kampanya-ozet-sessiz" onClick={() => props.onDone(oturumuBitir(props.odaId, props.k.id, null))}>{K.endQuiet}</button>
        <button type="button" className="ghost" onClick={props.onCancel}>{K.cancel}</button>
      </div>
    </div>
  );
}

/** Game Master: odanın kampanyası. `onChange` oda kaydını değiştirir (kampanya bağı). */
export function KampanyaPaneli(props: { room: Oda; onChange: (fn: (o: Oda) => Oda) => void }) {
  const K = t().masaKampanya;
  const room = props.room;
  const [k, setK] = useState<Kampanya | null>(() => kampanyaOku(room.kampanyaId));
  const [bilgi, setBilgi] = useState<string | null>(null);
  const dosya = useRef<HTMLInputElement | null>(null);
  const [ad, setAd] = useState(k?.ad ?? '');
  const [bitir, setBitir] = useState(false);
  const simdi = () => new Date().toISOString();
  // Oyuncular katıldıkça (odaCanli kampanyayı yazar) liste yenilenir.
  useEffect(() => hostAbone((e) => {
    if (e.tur === 'kampanya_oyuncu' || e.tur === 'karakter_geldi' || e.tur === 'karakter_gitti' || e.tur === 'karakter_degisti' || e.tur === 'not') setK(kampanyaOku(room.kampanyaId));
  }), [room.kampanyaId]);
  /** Değişiklik: yaz, host'a bildir, ekranı yenile. */
  const degistir = (fn: (x: Kampanya) => Kampanya) => {
    if (!k) return;
    const yeni = kampanyaGuncelle(k.id, fn);
    if (!yeni) return;
    setK(yeni);
    hostKampanyaYenile(room.id, yeni);
  };
  const bagla = (gelen: Kampanya) => {
    // HIZALANMA-DUZENLE: odanın üyelikleri ve atılanlar yeni kampanyaya geçer (dosyadaki eski defter şimdikini ezmez).
    const yeni = kampanyaUyelikleri(gelen, uyelikBirlestir(gelen.uyelikler, kampanyaOku(gelen.id)?.uyelikler, odaDefteri(room), aktifHost(room.id)?.uyelikler()), simdi());
    kampanyaKaydet(yeni);
    props.onChange((o) => { const { uyelikler: _u, ...r } = o; return { ...r, kampanyaId: yeni.id }; });
    setK(yeni);
    setAd(yeni.ad);
    hostKampanyaYenile(room.id, yeni);
  };
  const baslat = () => bagla(yeniKampanya(anahtarUret(guvenliRng()), room.ad, room.id, { cihazId: cihazKimligi(cihazSirri()), ad: room.gmAdi }, simdi()));
  const iceAktar = async (f: File | undefined) => {
    if (!f) return;
    const yeni = kampanyaDosyasiOku(await f.text());
    if (!yeni) { setBilgi(K.importBad); return; }
    bagla({ ...yeni, odaId: room.id });
    setBilgi(K.imported(yeni.ad));
  };
  const sil = () => {
    if (!k || !window.confirm(K.removeConfirm)) return;
    const uyelikler = kampanyaBitir(room);
    props.onChange((o) => { const { kampanyaId: _k, ...r } = o; return { ...r, uyelikler }; });
    setK(null);
  };
  const engelle = (oyuncuId: string, engel: boolean) => {
    degistir((x) => oyuncuEngelle(x, oyuncuId, engel, simdi()));
    // Odadaysa susturulur (engel kalkınca susturma da kalkar).
    const h = aktifHost(room.id);
    for (const u of h?.uyeler.values() ?? []) if (u.oyuncuId === oyuncuId) h?.sustur(u.istemciId, engel);
  };
  const dosyaGirdisi = <input ref={dosya} type="file" accept="application/json,.json" hidden data-testid="kampanya-dosya"
    onChange={(e: { target: { files: FileList | null; value: string } }) => { void iceAktar(e.target.files?.[0]); e.target.value = ''; }} />;
  if (!k) {
    return (
      <div className="kampanya-panel" data-testid="kampanya-panel">
        <p className="mute">{K.help}</p>
        <div className="set-btns">
          <button type="button" className="cta" data-testid="kampanya-baslat" onClick={baslat}>{K.start}</button>
          <button type="button" className="ghost" onClick={() => dosya.current?.click()}>{K.importBtn}</button>
        </div>
        {dosyaGirdisi}
        {bilgi && <p className="mute" role="status">{bilgi}</p>}
      </div>
    );
  }
  const acik = acikOturum(k);
  const oturumlar = [...k.oturumlar].reverse().slice(0, 5);
  return (
    <div className="kampanya-panel" data-testid="kampanya-panel" data-kampanya={k.id}>
      <label className="kampanya-ad">{K.name} <input value={ad} maxLength={40} onChange={(e: { target: { value: string } }) => setAd(e.target.value)}
        onBlur={() => { degistir((x) => kampanyaAdlandir(x, ad, simdi())); setAd((v) => v.trim() || k.ad); }} /></label>
      <h4>{K.players}</h4>
      {k.oyuncular.length === 0 && <p className="empty-state">{K.noPlayers}</p>}
      <ul className="oda-list" data-testid="kampanya-oyuncular">
        {k.oyuncular.map((o) => (
          <li key={o.oyuncuId} className={`oda-card${o.engelli ? ' kampanya-engelli' : ''}`} data-testid="kampanya-oyuncu" data-oyuncu={o.oyuncuId}>
            <div className="oda-card-text"><strong>{o.ad}</strong> <small className="mute">{K.lastSeen(tarih(o.sonGorulme))} · {K.chars(o.kopyalar.length)}{o.engelli ? ` · ${K.blocked}` : ''}</small>
              {o.kopyalar.length > 0 && <small className="mute"> ({o.kopyalar.map((c) => c.sheet.name).join(', ')})</small>}</div>
            <button type="button" className="ghost" data-testid="kampanya-engel" onClick={() => engelle(o.oyuncuId, !o.engelli)}>{o.engelli ? K.unblock : K.block}</button>
            <button type="button" className="ghost" onClick={() => degistir((x) => oyuncuSil(x, o.oyuncuId, simdi()))}>{K.forget}</button>
          </li>
        ))}
      </ul>
      {k.oyuncular.length > 0 && <p className="mute">{K.blockHelp}</p>}
      <h4>{K.sessions}</h4>
      {oturumlar.length === 0 ? <p className="empty-state">{K.noSessions}</p> : (
        <ul className="oda-rules-read" data-testid="kampanya-oturumlar">
          {oturumlar.map((s) => (
            <li key={s.id} className={s === acik ? 'on' : ''}>{tarih(s.basla)}{s === acik ? ` · ${K.sessionOpen}` : ''}: <b>{K.battles(s.savaslar.length, s.savaslar.filter((x) => x.sonuc === 'zafer').length)}</b>{s.ozetNotId ? ` · 📜 ${K.summaryBadge}` : ''}</li>
          ))}
        </ul>
      )}
      {acik && (bitir
        ? <OturumBitir k={k} o={acik} odaId={room.id} onCancel={() => setBitir(false)} onDone={(yeni) => { setBitir(false); if (yeni) setK(yeni); }} />
        : <div className="set-btns"><button type="button" className="ghost" data-testid="kampanya-oturum-bitir-ac" onClick={() => setBitir(true)}>{K.endSession}</button></div>)}
      {!acik && aktifHost(room.id) && (
        <div className="set-btns"><button type="button" className="ghost" data-testid="kampanya-yeni-oturum" onClick={() => { const yeni = yeniOturum(room.id, k.id); if (yeni) setK(yeni); }}>{K.newSession}</button></div>
      )}
      <div className="set-btns">
        <button type="button" className="ghost" data-testid="kampanya-disa" onClick={() => downloadBlob(new Blob([kampanyaDosyasi(k)], { type: 'application/json' }), `kampanya-${k.ad.replace(/[^\p{L}\p{N}]+/gu, '-')}.json`)}>{K.exportBtn}</button>
        <button type="button" className="ghost" onClick={() => dosya.current?.click()}>{K.importBtn}</button>
        <button type="button" className="ghost" data-testid="kampanya-bitir" onClick={sil}>{K.remove}</button>
      </div>
      {dosyaGirdisi}
      {bilgi && <p className="mute" role="status">{bilgi}</p>}
    </div>
  );
}

/** Oyuncu: bu cihazın kimliği (kurtarma kodu). */
export function CihazKimligi() {
  const D = t().masaKampanya.device;
  const [goster, setGoster] = useState(false);
  const [kod, setKod] = useState('');
  const [bilgi, setBilgi] = useState<string | null>(null);
  const yukle = () => {
    const sir = kurtarmaCoz(kod);
    if (!sir) { setBilgi(D.bad); return; }
    if (!window.confirm(D.warn)) return;
    cihazSirriYaz(sir);
    setKod('');
    setBilgi(D.applied);
  };
  return (
    <div className="kampanya-cihaz" data-testid="kampanya-cihaz">
      <p className="mute">{D.help}</p>
      <div className="set-btns">
        <button type="button" className="ghost" data-testid="kampanya-kod-goster" onClick={() => setGoster(!goster)}>{goster ? D.hide : D.show}</button>
      </div>
      {goster && <p><code data-testid="kampanya-kurtarma">{kurtarmaKodu(cihazSirri())}</code></p>}
      <div className="oda-name">
        <label>{D.enter} <input value={kod} maxLength={48} autoComplete="off" spellCheck={false} onChange={(e: { target: { value: string } }) => setKod(e.target.value)} /></label>
        <button type="button" className="ghost" disabled={!kod.trim()} onClick={yukle}>{D.apply}</button>
      </div>
      {bilgi && <p className="mute" role="status">{bilgi}</p>}
    </div>
  );
}
