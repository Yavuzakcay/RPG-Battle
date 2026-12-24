/**
 * Görev ODA-6b: çevrimiçi odada özel mesaj (Game Master ↔ tek oyuncu). Lobi panelleri ve savaş ekranının ✉ düğmesi
 * buradan; mesajlar savaş günlüğüne, kayda ve tekrar oynatmaya girmez. Tembel (oda ekranları ve savaş ekranı yükler).
 */
import { useEffect, useState } from 'react';
import { GERI, useGeri } from '../app/geriTusu';
import { t } from '../i18n';
import type { OzelKayit } from '../room/host';
import { OZEL_MESAJ_AZAMI } from '../room/protocol';
import { kodGoster } from '../room/code';
import { aktifHost, aktifIstemci, hostAbone, ozelAboneOl } from './odaCanli';

/**
 * Görev ODA-7 (Play kullanıcı içeriği politikası): "Bildir". Rapor metni (oda kodu, bildirilen, son mesajlar) build'deki
 * `VITE_ODA_BILDIR` adresine (mailto: ya da https form) açılır; adres yoksa panoya kopyalanır. Metin yalnız bu cihazdan
 * çıkar; sunucuya gitmez. Dönen metin kullanıcıya gösterilir.
 */
export async function bildir(kod: string, kim: string, kayitlar: readonly OzelKayit[]): Promise<string> {
  const C = t().odaCevrimici;
  const satirlar = kayitlar.slice(-10).map((k) => `[${k.zaman}] ${k.yon === 'gm' ? C.msgFromGm : kim}: ${k.metin}`).join('\n');
  const govde = C.reportBody(kodGoster(kod), kim, satirlar);
  const hedef = (import.meta.env.VITE_ODA_BILDIR as string | undefined)?.trim();
  if (hedef && /^(mailto:|https:\/\/)/.test(hedef)) {
    const ek = `${hedef.includes('?') ? '&' : '?'}subject=${encodeURIComponent(C.reportSubject)}&body=${encodeURIComponent(govde)}`;
    try { window.open(hedef + ek, '_blank', 'noopener'); return C.reportOpened; } catch { /* panoya düş */ }
  }
  try { await navigator.clipboard.writeText(govde); return C.reportCopied; } catch { return C.reportFailed; }
}

/** Sustur + Bildir satırı (GM üye yazışmasında ve oyuncunun gelen kutusunda). */
function GuvenlikSatiri(props: { susturuldu: boolean; onSustur: (acik: boolean) => void; onBildir: () => Promise<string> }) {
  const C = t().odaCevrimici;
  const [bilgi, setBilgi] = useState<string | null>(null);
  return (
    <div className="set-btns oda-guvenlik">
      <button type="button" className="ghost" data-testid="oda-sustur" aria-pressed={props.susturuldu} onClick={() => props.onSustur(!props.susturuldu)}>{props.susturuldu ? C.unmute : C.mute}</button>
      <button type="button" className="ghost" data-testid="oda-bildir" onClick={() => { void props.onBildir().then((m) => { props.onSustur(true); setBilgi(m); }); }}>⚑ {C.report}</button>
      {bilgi && <small className="mute" role="status">{bilgi}</small>}
    </div>
  );
}

const useYenile = (): (() => void) => { const [, set] = useState(0); return () => set((n) => n + 1); };
const saat = (iso: string): string => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? '' : d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); };

/** Yazışma + yazma kutusu. `gm`: bu cihaz Game Master mı (kendi mesajları sağda, ulaştı bilgisiyle). */
export function MesajZinciri(props: { kayitlar: readonly OzelKayit[]; gm: boolean; onSend: (metin: string) => boolean; title?: string; testId?: string }) {
  const C = t().odaCevrimici;
  const [metin, setMetin] = useState('');
  const gonder = () => { if (props.onSend(metin)) setMetin(''); };
  return (
    <div className="oda-mesaj" data-testid={props.testId}>
      {props.title && <h3>{props.title}</h3>}
      {props.kayitlar.length === 0 && <p className="empty-state">{C.msgEmpty}</p>}
      <ul className="oda-mesaj-liste">
        {props.kayitlar.map((k) => {
          const benim = (k.yon === 'gm') === props.gm;
          return (
            <li key={k.id} className={`oda-mesaj-satir${benim ? ' ben' : ''}`}>
              <small className="mute">{k.yon === 'gm' ? C.msgFromGm : props.gm ? '' : C.msgYou}{k.herkese ? ` · ${C.msgAllBadge}` : ''} {saat(k.zaman)}</small>
              <span>{k.metin}</span>
              {props.gm && k.yon === 'gm' && <small className="mute">{k.alindi ? `✓ ${C.msgDelivered}` : C.msgPending}</small>}
            </li>
          );
        })}
      </ul>
      <div className="oda-mesaj-yaz">
        <input value={metin} maxLength={OZEL_MESAJ_AZAMI} placeholder={C.msgPlaceholder} aria-label={C.msg}
          onChange={(e: { target: { value: string } }) => setMetin(e.target.value)}
          onKeyDown={(e: { key: string }) => { if (e.key === 'Enter') gonder(); }} />
        <button type="button" className="cta" disabled={!metin.trim()} onClick={gonder}>{C.msgSend}</button>
      </div>
    </div>
  );
}

/** Game Master: tek üyeyle yazışma (açılınca okundu sayılır). */
export function GmUyeMesaji(props: { odaId: string; istemciId: string; ad: string }) {
  const C = t().odaCevrimici;
  const yenile = useYenile();
  useEffect(() => hostAbone((e) => { if (e.tur === 'mesaj' && e.istemciId === props.istemciId) yenile(); }), [props.istemciId]);
  const host = aktifHost(props.odaId);
  useEffect(() => { host?.okundu(props.istemciId); });
  if (!host) return null;
  const sus = host.susturulan.has(props.istemciId);
  return (
    <>
      <MesajZinciri gm kayitlar={host.mesajlar(props.istemciId)} title={C.msgTo(props.ad)} testId="oda-gm-mesaj"
        onSend={(m) => !!host.ozelGonder(props.istemciId, m)} />
      {sus && <p className="mute">{C.mutedGm}</p>}
      <GuvenlikSatiri susturuldu={sus} onSustur={(a) => { host.sustur(props.istemciId, a); yenile(); }}
        onBildir={() => bildir(host.kod, props.ad, host.mesajlar(props.istemciId))} />
    </>
  );
}

/** Game Master: herkese mesaj (her üyeye ayrı kayıt). */
export function GmHerkeseMesaj(props: { odaId: string }) {
  const C = t().odaCevrimici;
  const host = aktifHost(props.odaId);
  if (!host) return null;
  return <MesajZinciri gm kayitlar={[]} title={C.msgAllTitle} onSend={(m) => host.ozelHerkese(m) > 0} />;
}

/** Oyuncu: Game Master'tan gelen mesajlar ve yanıt (görünürken okundu sayılır). */
export function OyuncuMesajKutusu() {
  const C = t().odaCevrimici;
  const yenile = useYenile();
  useEffect(() => ozelAboneOl(yenile), []);
  const c = aktifIstemci();
  useEffect(() => { if (c && c.okunmamis) c.okundu(); });
  if (!c) return null;
  return (
    <>
      <MesajZinciri gm={false} kayitlar={c.ozelMesajlar} title={C.msgInbox} testId="oda-oyuncu-mesaj"
        onSend={(m) => { const ok = c.ozelYanit(m); if (ok) yenile(); return ok; }} />
      {c.susturuldu && <p className="mute">{C.mutedPlayer}</p>}
      <GuvenlikSatiri susturuldu={c.susturuldu} onSustur={(a) => { c.susturuldu = a; yenile(); }}
        onBildir={() => bildir(c.kod, c.oda?.gmAdi ?? C.msgFromGm, c.ozelMesajlar)} />
    </>
  );
}

/** Savaş ekranı: ✉ düğmesi (okunmamış sayısıyla) ve açılır mesaj paneli. GM'de üye seçici, oyuncuda gelen kutusu. */
export function OdaMesajDugmesi(props: { odaId?: string; gm: boolean }) {
  const C = t().odaCevrimici;
  const yenile = useYenile();
  const [acik, setAcik] = useState(false);
  useGeri(acik, () => setAcik(false), GERI.pencere);
  const [secili, setSecili] = useState<string | null>(null);
  useEffect(() => (props.gm ? hostAbone((e) => { if (e.tur === 'mesaj' || e.tur === 'uyeler') yenile(); }) : ozelAboneOl(yenile)), [props.gm]);
  const host = props.gm && props.odaId ? aktifHost(props.odaId) : null;
  const istemci = props.gm ? null : aktifIstemci();
  if (props.gm ? !host : !istemci) return null;
  const uyeler = host ? [...host.uyeler.values()] : [];
  const okunmamis = host ? uyeler.reduce((n, u) => n + host.okunmamis(u.istemciId), 0) : istemci?.okunmamis ?? 0;
  const sec = secili === '*' || (secili && uyeler.some((u) => u.istemciId === secili)) ? secili : uyeler[0]?.istemciId ?? null;
  return (
    <div className={`oda-mesaj-dugme${acik ? ' acik' : ''}`}>
      <button type="button" className="ghost" data-testid="oda-mesaj-ac" aria-expanded={acik} aria-label={okunmamis ? C.msgNew(okunmamis) : C.msg} onClick={() => setAcik(!acik)}>
        ✉{okunmamis > 0 && <span className="oda-mesaj-sayi">{okunmamis}</span>}
      </button>
      {acik && (
        <div className="oda-mesaj-panel panel" role="dialog" aria-label={C.msg}>
          {host && props.odaId && (
            <>
              <div className="set-btns oda-mesaj-uyeler">
                {uyeler.map((u) => (
                  <button key={u.istemciId} type="button" className={u.istemciId === sec ? 'cta' : 'ghost'} onClick={() => setSecili(u.istemciId)}>
                    {u.ad}{host.okunmamis(u.istemciId) ? ` (${host.okunmamis(u.istemciId)})` : ''}
                  </button>
                ))}
                <button type="button" className={sec === '*' ? 'cta' : 'ghost'} onClick={() => setSecili('*')}>{C.msgAll}</button>
              </div>
              {sec === '*' ? <GmHerkeseMesaj odaId={props.odaId} /> : sec && <GmUyeMesaji odaId={props.odaId} istemciId={sec} ad={uyeler.find((u) => u.istemciId === sec)?.ad ?? ''} />}
            </>
          )}
          {istemci && <OyuncuMesajKutusu />}
          <div className="set-btns"><button type="button" className="ghost" onClick={() => setAcik(false)}>{C.msgClose}</button></div>
        </div>
      )}
    </div>
  );
}
