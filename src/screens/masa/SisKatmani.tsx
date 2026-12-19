/**
 * Görev ODA-8d: savaş sisi arayüzü (tembel parça; ODA-TASARIM.md §11.5). Yalnız görünüm: savaş durumuna komut
 * göndermez, motorun görüş kurallarına karışmaz.
 *
 * - `SisKatmani`: savaş SVG'sinde, nesnelerin üstünde, jetonların altında sisli altıgenler. Oyuncu cihazında (çevrimiçi
 *   oda istemcisi) host'tan gelen açık altıgenler dışında her yer opak; Game Master cihazında yarı saydam (düzenlemek
 *   için), "Oyuncu gözüyle" açıkken opak. Sisli altıgen kümesini `onSisli` ile savaş ekranına bildirir (düşman jetonu
 *   süzgeci).
 * - `SisKalemi`: Game Master düzenlerken haritanın en üstünde dokunuşu yakalar (fırça ya da dikdörtgen).
 * - `SisPaneli`: Game Master araç kutusu (≡ menüsünden).
 */
import { useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import type { BattleState } from '../../battle/types';
import type { Offset } from '../../rules/hex';
import { t } from '../../i18n';
import { aktifHost, aktifIstemci, hostAbone, sisAboneOl } from '../odaCanli';
import { dikdortgenDizinleri, fircaDizinleri, haritaAnahtari, haritaBoyutu, sisliAltigenler, type SisGorunumu } from '../../room/masa/sis';

/** Game Master'ın sis aracı (savaş ekranının durumu; null: panel kapalı). */
export interface SisArac {
  /** Haritaya dokununca sis değişsin mi (kapalıyken kamera ve oyun dokunuşu aynen). */
  duzenle: boolean;
  mod: 'ac' | 'kapa';
  sekil: 'firca' | 'dikdortgen';
  /** Fırça yarıçapı (altıgen). */
  boy: 0 | 1 | 2;
  /** Oyuncu gözüyle önizleme (sis opak, sisteki düşman çizilmez). */
  onizle: boolean;
}

export const VARSAYILAN_SIS_ARACI: SisArac = { duzenle: true, mod: 'ac', sekil: 'firca', boy: 1, onizle: false };

/** Bu cihazın gördüğü sis görünümü: GM'de host'un kaydı (etkinse), oyuncuda istemcinin görünümü. */
function useSisGorunumu(odaId: string | undefined, gm: boolean, anahtar: string | null): SisGorunumu | null {
  const oku = (): SisGorunumu | null => {
    if (gm) {
      const h = aktifHost(odaId);
      const k = h?.haritaAnahtari ? h.sisOf(h.haritaAnahtari) : null;
      return k && k.etkin ? k : null;
    }
    return aktifIstemci()?.sis ?? null;
  };
  const [g, setG] = useState<SisGorunumu | null>(oku);
  const okuRef = useRef(oku);
  okuRef.current = oku;
  useEffect(() => {
    const guncelle = () => setG(okuRef.current());
    guncelle();
    const a = sisAboneOl(guncelle);
    const b = hostAbone((o) => { if (o.tur === 'sis' || o.tur === 'uyeler') guncelle(); });
    return () => { a(); b(); };
  }, [odaId, gm, anahtar]);
  return g;
}

export interface SisKatmaniProps {
  odaId?: string;
  gm: boolean;
  durum: BattleState;
  hexPoints: (o: Offset, scale?: number) => string;
  /** Sisli altıgenler (`"sütun,satır"`; null: sis yok) değişince. */
  onSisli: (s: Set<string> | null) => void;
  onizle: boolean;
  /** Dünya boyutu (SVG birimi): ızgaranın dışındaki harita kenarı da örtülür. */
  dunya: { w: number; h: number };
}

export default function SisKatmani(p: SisKatmaniProps) {
  const anahtar = haritaAnahtari(p.durum);
  const g = useSisGorunumu(p.odaId, p.gm, anahtar);
  const boyut = haritaBoyutu(p.durum);
  // Görünüm bu savaşın haritasına aitse (anahtar ve boyut) çizilir; değilse (harita değişiyor) sis yok.
  const sisli = useMemo(
    () => (g && anahtar === g.haritaAnahtari && boyut && boyut.sutun === g.sutun && boyut.satir === g.satir ? sisliAltigenler(g) : null),
    [g, anahtar, boyut?.sutun, boyut?.satir],
  );
  const { onSisli } = p;
  useEffect(() => { onSisli(sisli); }, [sisli, onSisli]);
  useEffect(() => () => onSisli(null), [onSisli]);
  if (!sisli || !sisli.size || !boyut) return null;
  const opak = !p.gm || p.onizle;
  // Bütün dünya (ızgaranın dışındaki görsel kenarı dahil) örtülür; açık altıgenler maskede delinir.
  const acik: Offset[] = [];
  for (let row = 0; row < boyut.satir; row++) for (let col = 0; col < boyut.sutun; col++) if (!sisli.has(`${col},${row}`)) acik.push({ col, row });
  return (
    <g className={`masa-sis${opak ? ' opak' : ' gm'}`} aria-hidden="true" data-testid="masa-sis" data-sisli={sisli.size}>
      <defs>
        <mask id="masa-sis-maske" maskUnits="userSpaceOnUse" x={0} y={0} width={p.dunya.w} height={p.dunya.h}>
          <rect x={0} y={0} width={p.dunya.w} height={p.dunya.h} fill="#fff" />
          {acik.map((h) => <polygon key={`${h.col},${h.row}`} points={p.hexPoints(h, 1.02)} fill="#000" />)}
        </mask>
      </defs>
      <rect x={0} y={0} width={p.dunya.w} height={p.dunya.h} mask="url(#masa-sis-maske)" />
    </g>
  );
}

export interface SisKalemiProps {
  odaId?: string;
  durum: BattleState;
  arac: SisArac;
  dunya: { w: number; h: number };
  hexCenter: (o: Offset) => { x: number; y: number };
  hexPoints: (o: Offset, scale?: number) => string;
}

/** Game Master düzenlerken dokunuşu yakalar: fırça sürükledikçe, dikdörtgen bırakınca uygular. */
export function SisKalemi(p: SisKalemiProps) {
  const boyut = haritaBoyutu(p.durum);
  const [kose, setKose] = useState<{ a: Offset; b: Offset } | null>(null);
  const basili = useRef(false);
  const merkezler = useMemo(() => {
    if (!boyut) return [];
    const out: Array<{ h: Offset; x: number; y: number }> = [];
    for (let row = 0; row < boyut.satir; row++) for (let col = 0; col < boyut.sutun; col++) out.push({ h: { col, row }, ...p.hexCenter({ col, row }) });
    return out;
  }, [boyut?.sutun, boyut?.satir, p.hexCenter]);
  if (!boyut || !p.arac.duzenle) return null;
  const altigen = (e: RPointerEvent<SVGRectElement>): Offset | null => {
    const svg = e.currentTarget.ownerSVGElement;
    const m = svg?.getScreenCTM();
    if (!svg || !m) return null;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    const q = pt.matrixTransform(m.inverse());
    let en: Offset | null = null, d = Infinity;
    for (const c of merkezler) { const x = (c.x - q.x) ** 2 + (c.y - q.y) ** 2; if (x < d) { d = x; en = c.h; } }
    return en;
  };
  const uygula = (dizinler: number[]) => {
    const host = aktifHost(p.odaId);
    if (!host || !dizinler.length) return;
    if (p.arac.mod === 'ac') host.sisAltigen(dizinler, []); else host.sisAltigen([], dizinler);
  };
  const firca = (h: Offset | null) => { if (h) uygula(fircaDizinleri(boyut, h, p.arac.boy)); };
  const secim = kose ? dikdortgenDizinleri(boyut, kose.a, kose.b) : [];
  return (
    <g className="masa-sis-kalem">
      {secim.length > 0 && (
        <g className={`masa-sis-secim ${p.arac.mod}`} aria-hidden="true">
          {secim.map((i) => { const h = { col: i % boyut.sutun, row: Math.floor(i / boyut.sutun) }; return <polygon key={i} points={p.hexPoints(h, 0.9)} />; })}
        </g>
      )}
      <rect data-testid="masa-sis-kalem" x={0} y={0} width={p.dunya.w} height={p.dunya.h} fill="transparent"
        style={{ touchAction: 'none', cursor: 'crosshair' }}
        onPointerDown={(e) => {
          e.stopPropagation();
          e.currentTarget.setPointerCapture?.(e.pointerId);
          basili.current = true;
          const h = altigen(e);
          if (p.arac.sekil === 'firca') firca(h);
          else if (h) setKose({ a: h, b: h });
        }}
        onPointerMove={(e) => {
          if (!basili.current) return;
          e.stopPropagation();
          const h = altigen(e);
          if (p.arac.sekil === 'firca') firca(h);
          else if (h) setKose((k) => (k ? { ...k, b: h } : k));
        }}
        onPointerUp={(e) => {
          e.stopPropagation();
          basili.current = false;
          if (kose) { uygula(secim); setKose(null); }
        }}
        onPointerCancel={() => { basili.current = false; setKose(null); }}
        onClick={(e) => e.stopPropagation()} />
    </g>
  );
}

export interface SisPaneliProps {
  odaId?: string;
  arac: SisArac;
  onArac: (a: SisArac) => void;
  onClose: () => void;
}

/** Game Master'ın sis araç kutusu. */
export function SisPaneli(p: SisPaneliProps) {
  const T = t().masaSis;
  const [, yenile] = useState(0);
  useEffect(() => hostAbone((o) => { if (o.tur === 'sis') yenile((x) => x + 1); }), []);
  const host = aktifHost(p.odaId);
  const kayit = host?.haritaAnahtari ? host.sisOf(host.haritaAnahtari) : null;
  const etkin = !!kayit?.etkin;
  const a = p.arac;
  const ayarla = (x: Partial<SisArac>) => p.onArac({ ...a, ...x });
  return (
    <div className="masa-sis-panel" role="dialog" aria-label={T.title} data-testid="masa-sis-panel">
      <div className="masa-sis-baslik">
        <strong>☁ {T.title}</strong>
        <button type="button" className="masa-sis-kapat" aria-label={T.close} onClick={p.onClose}>✕</button>
      </div>
      <label className="masa-sis-satir">
        <input type="checkbox" data-testid="masa-sis-etkin" checked={etkin} disabled={!host?.haritaAnahtari}
          onChange={(e) => host?.sisEtkin(e.target.checked)} />
        {T.enabled}
      </label>
      {etkin && <>
        <div className="masa-sis-satir" role="radiogroup" aria-label={T.mode}>
          <button type="button" data-testid="masa-sis-ac" aria-pressed={a.mod === 'ac'} onClick={() => ayarla({ mod: 'ac', duzenle: true })}>{T.reveal}</button>
          <button type="button" data-testid="masa-sis-kapa" aria-pressed={a.mod === 'kapa'} onClick={() => ayarla({ mod: 'kapa', duzenle: true })}>{T.hide}</button>
        </div>
        <div className="masa-sis-satir" role="radiogroup" aria-label={T.shape}>
          {([0, 1, 2] as const).map((b) => (
            <button key={b} type="button" data-testid={`masa-sis-boy-${b}`} aria-pressed={a.sekil === 'firca' && a.boy === b}
              onClick={() => ayarla({ sekil: 'firca', boy: b, duzenle: true })}>{T.brush(b * 2 + 1)}</button>
          ))}
          <button type="button" data-testid="masa-sis-dikdortgen" aria-pressed={a.sekil === 'dikdortgen'} onClick={() => ayarla({ sekil: 'dikdortgen', duzenle: true })}>{T.rect}</button>
        </div>
        <label className="masa-sis-satir">
          <input type="checkbox" data-testid="masa-sis-duzenle" checked={a.duzenle} onChange={(e) => ayarla({ duzenle: e.target.checked })} />
          {T.edit}
        </label>
        <label className="masa-sis-satir">
          <input type="checkbox" data-testid="masa-sis-onizle" checked={a.onizle} onChange={(e) => ayarla({ onizle: e.target.checked })} />
          {T.preview}
        </label>
        <div className="masa-sis-satir">
          <button type="button" data-testid="masa-sis-hepsini-ac" onClick={() => host?.sisHepsi(true)}>{T.revealAll}</button>
          <button type="button" data-testid="masa-sis-hepsini-kapa" onClick={() => host?.sisHepsi(false)}>{T.hideAll}</button>
        </div>
      </>}
      <p className="masa-sis-not">{T.note}</p>
    </div>
  );
}
