/**
 * Görev ODA-8e: işaret ve çizim arayüzü (tembel parça; ODA-TASARIM.md §11.6). Masa katmanı: savaşa komut göndermez,
 * kurallara karışmaz, savaş kaydına girmez.
 *
 * - `CizimKatmani`: savaş SVG'sinde (jetonların üstünde) oynanan haritanın çizgileri ve kısa süreli işaretler.
 * - `CizimKalemi`: araç açıkken dokunuşu yakalar: kalem (bitince tek çizgi), işaret (dokunduğun yer), silgi (en yakın
 *   kendi çizgin; Game Master herkesinki).
 * - `CizimPaneli`: araç kutusu (≡ menüsünden): araç, renk, kalınlık, ömür, sil; Game Master'da "Oyuncular çizebilir".
 *
 * Game Master cihazında veri host'tan (`aktifHost`), oyuncuda istemciden (`aktifIstemci`) okunur ve gönderilir.
 */
import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import type { BattleState } from '../../battle/types';
import { t } from '../../i18n';
import { aktifHost, aktifIstemci, cizimAboneOl, hostAbone } from '../odaCanli';
import { haritaAnahtari } from '../../room/masa/sis';
import { ISARET_OMUR_MS, enYakinCizgi, nicemle, type Cizgi, type CizgiGirdisi, type CizimOmru, type CizimSilHedefi, type Isaret } from '../../room/masa/cizim';

/** 8'lik palet (sıra = protokoldeki `renk`). */
export const CIZIM_RENKLERI = ['#f4f1e8', '#ffd23f', '#ff8c42', '#ef476f', '#b388ff', '#4cc9f0', '#06d6a0', '#1d2433'] as const;
/** Kalınlık kademeleri (dünya birimi; altıgenin yarı genişliği ≈56). */
const KALINLIK = [4, 8, 14] as const;

/** Savaş ekranındaki araç durumu (null: panel kapalı). */
export interface CizimArac {
  mod: 'kalem' | 'isaret' | 'silgi';
  renk: number;
  kalinlik: number;
  omur: CizimOmru;
}

export const VARSAYILAN_CIZIM_ARACI: CizimArac = { mod: 'kalem', renk: 1, kalinlik: 1, omur: 'tur' };

interface CizimVerisi {
  cizgiler: readonly Cizgi[];
  /** Bu cihaz çizip işaretleyebilir mi (Game Master her zaman). */
  acik: boolean;
  /** Bu cihazın üye kimliği (silgi yalnız kendininkini; Game Master'da null: herkesinki). */
  ben: string | null;
}

function oku(odaId: string | undefined, gm: boolean): CizimVerisi {
  if (gm) {
    const h = aktifHost(odaId);
    return { cizgiler: h?.cizimler() ?? [], acik: !!h, ben: null };
  }
  const c = aktifIstemci();
  return { cizgiler: c?.cizgiler ?? [], acik: !!c && c.cizimAcik && c.rol !== 'izleyici', ben: c?.istemciId ?? null };
}

/** Çizgiler ve yetki; işaretler ayrı (kısa ömürlü). */
function useCizim(odaId: string | undefined, gm: boolean): { veri: CizimVerisi; isaretler: Array<Isaret & { n: number }> } {
  const [veri, setVeri] = useState<CizimVerisi>(() => oku(odaId, gm));
  const [isaretler, setIsaretler] = useState<Array<Isaret & { n: number }>>([]);
  const sayac = useRef(0);
  useEffect(() => {
    const guncelle = () => setVeri(oku(odaId, gm));
    const isaret = (i: Isaret) => {
      const n = ++sayac.current;
      setIsaretler((l) => [...l.slice(-11), { ...i, n }]);
      setTimeout(() => setIsaretler((l) => l.filter((x) => x.n !== n)), ISARET_OMUR_MS);
    };
    guncelle();
    const a = cizimAboneOl((o) => { if (o.tur === 'isaret') isaret(o.isaret); else guncelle(); });
    const b = hostAbone((o) => {
      if (!gm) return;
      if (o.tur === 'isaret') isaret(o.isaret); else if (o.tur === 'cizim' || o.tur === 'uyeler') guncelle();
    });
    return () => { a(); b(); };
  }, [odaId, gm]);
  return { veri, isaretler };
}

/** Gönderim: Game Master host'un yöntemleriyle, oyuncu istemciyle. */
function eylemler(odaId: string | undefined, gm: boolean) {
  const h = gm ? aktifHost(odaId) : null;
  const c = gm ? null : aktifIstemci();
  return {
    isaret: (x: number, y: number, renk: number) => { if (h) h.isaretKoy(Math.round(x), Math.round(y), renk); else c?.isaretKoy(x, y, renk); },
    ekle: (g: CizgiGirdisi) => { if (h) h.cizimEkle(g); else c?.cizimEkle(g); },
    sil: (hedef: CizimSilHedefi) => { if (h) h.cizimSil(hedef); else c?.cizimSil(hedef); },
  };
}

const noktaDizisi = (p: readonly number[]): string => {
  let s = '';
  for (let i = 0; i + 1 < p.length; i += 2) s += `${p[i]},${p[i + 1]} `;
  return s.trim();
};

export interface CizimKatmaniProps {
  odaId?: string;
  gm: boolean;
  durum: BattleState;
}

/** Oynanan haritanın çizgileri ve işaretleri. */
export default function CizimKatmani(p: CizimKatmaniProps) {
  const { veri, isaretler } = useCizim(p.odaId, p.gm);
  const anahtar = haritaAnahtari(p.durum);
  const cizgiler = veri.cizgiler.filter((c) => c.haritaAnahtari === anahtar);
  if (!cizgiler.length && !isaretler.length) return null;
  return (
    <g className="masa-cizim" aria-hidden="true" data-testid="masa-cizim" data-cizgi={cizgiler.length}>
      {cizgiler.map((c) => {
        const renk = CIZIM_RENKLERI[c.renk] ?? CIZIM_RENKLERI[0];
        const w = KALINLIK[c.kalinlik] ?? KALINLIK[1];
        return c.noktalar.length === 2
          ? <circle key={c.id} cx={c.noktalar[0]} cy={c.noktalar[1]} r={w} fill={renk} className={`omur-${c.omur}`} />
          : <polyline key={c.id} points={noktaDizisi(c.noktalar)} stroke={renk} strokeWidth={w} className={`omur-${c.omur}`} />;
      })}
      {isaretler.map((i) => (
        <g key={i.n} className="masa-isaret" data-testid="masa-isaret" transform={`translate(${i.x} ${i.y})`} style={{ color: CIZIM_RENKLERI[i.renk] }}>
          <circle className="halka" r={18} />
          <circle className="nokta" r={7} />
          <text y={-30}>{i.ad}</text>
        </g>
      ))}
    </g>
  );
}

export interface CizimKalemiProps {
  odaId?: string;
  gm: boolean;
  arac: CizimArac;
  dunya: { w: number; h: number };
}

/** Araç açıkken (ve bu cihaz çizebiliyorken) haritanın en üstünde dokunuşu yakalar. */
export function CizimKalemi(p: CizimKalemiProps) {
  const [cizilen, setCizilen] = useState<Array<{ x: number; y: number }> | null>(null);
  const noktalar = useRef<Array<{ x: number; y: number }>>([]);
  const { veri } = useCizim(p.odaId, p.gm);
  // Game Master çizimi kapattıysa dokunuş yakalanmaz (oyun aynen); kendi çizgileri panelden silinir.
  if (!veri.acik) return null;
  const nokta = (e: RPointerEvent<SVGRectElement>): { x: number; y: number } | null => {
    const svg = e.currentTarget.ownerSVGElement;
    const m = svg?.getScreenCTM();
    if (!svg || !m) return null;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    const q = pt.matrixTransform(m.inverse());
    return { x: q.x, y: q.y };
  };
  const a = p.arac;
  const renk = CIZIM_RENKLERI[a.renk] ?? CIZIM_RENKLERI[0];
  return (
    <g className="masa-cizim-kalem">
      {cizilen && cizilen.length > 1 && (
        <polyline className="masa-cizim-taslak" points={cizilen.map((q) => `${q.x},${q.y}`).join(' ')} stroke={renk} strokeWidth={KALINLIK[a.kalinlik]} />
      )}
      <rect data-testid="masa-cizim-kalem" x={0} y={0} width={p.dunya.w} height={p.dunya.h} fill="transparent"
        style={{ touchAction: 'none', cursor: a.mod === 'silgi' ? 'cell' : 'crosshair' }}
        onPointerDown={(e) => {
          e.stopPropagation();
          const q = nokta(e);
          if (!q) return;
          const ey = eylemler(p.odaId, p.gm);
          if (a.mod === 'isaret') { ey.isaret(q.x, q.y, a.renk); return; }
          if (a.mod === 'silgi') {
            const v = oku(p.odaId, p.gm);
            const c = enYakinCizgi(v.cizgiler, q.x, q.y, 24, p.gm ? null : v.ben);
            if (c) ey.sil(c.id);
            return;
          }
          e.currentTarget.setPointerCapture?.(e.pointerId);
          noktalar.current = [q];
          setCizilen([q]);
        }}
        onPointerMove={(e) => {
          if (a.mod !== 'kalem' || !cizilen) return;
          e.stopPropagation();
          const q = nokta(e);
          if (!q) return;
          noktalar.current.push(q);
          setCizilen([...noktalar.current]);
        }}
        onPointerUp={(e) => {
          e.stopPropagation();
          if (a.mod !== 'kalem' || !cizilen) return;
          const n = nicemle(noktalar.current);
          noktalar.current = [];
          setCizilen(null);
          if (n.length >= 2) eylemler(p.odaId, p.gm).ekle({ noktalar: n, renk: a.renk, kalinlik: a.kalinlik, omur: a.omur });
        }}
        onPointerCancel={() => { noktalar.current = []; setCizilen(null); }}
        onClick={(e) => e.stopPropagation()} />
    </g>
  );
}

export interface CizimPaneliProps {
  odaId?: string;
  gm: boolean;
  arac: CizimArac;
  onArac: (a: CizimArac) => void;
  onClose: () => void;
}

/** Çizim araç kutusu. */
export function CizimPaneli(p: CizimPaneliProps) {
  const T = t().masaCizim;
  const { veri } = useCizim(p.odaId, p.gm);
  const [, yenile] = useState(0);
  useEffect(() => hostAbone((o) => { if (o.tur === 'cizim') yenile((x) => x + 1); }), []);
  const host = p.gm ? aktifHost(p.odaId) : null;
  const a = p.arac;
  const ayarla = (x: Partial<CizimArac>) => p.onArac({ ...a, ...x });
  const ey = eylemler(p.odaId, p.gm);
  return (
    <div className="masa-cizim-panel" role="dialog" aria-label={T.title} data-testid="masa-cizim-panel">
      <div className="masa-sis-baslik">
        <strong>✎ {T.title}</strong>
        <button type="button" className="masa-sis-kapat" aria-label={T.close} onClick={p.onClose}>✕</button>
      </div>
      {!veri.acik && <p className="masa-sis-not" data-testid="masa-cizim-kapali">{T.locked}</p>}
      {veri.acik && <>
        <div className="masa-sis-satir" role="radiogroup" aria-label={T.tool}>
          {(['kalem', 'isaret', 'silgi'] as const).map((m) => (
            <button key={m} type="button" data-testid={`masa-cizim-${m}`} aria-pressed={a.mod === m} onClick={() => ayarla({ mod: m })}>{T.tools[m]}</button>
          ))}
        </div>
        <div className="masa-sis-satir masa-cizim-palet" role="radiogroup" aria-label={T.color}>
          {CIZIM_RENKLERI.map((r, i) => (
            <button key={r} type="button" data-testid={`masa-cizim-renk-${i}`} aria-label={T.colorN(i + 1)} aria-pressed={a.renk === i}
              style={{ background: r }} onClick={() => ayarla({ renk: i })} />
          ))}
        </div>
        <div className="masa-sis-satir" role="radiogroup" aria-label={T.width}>
          {([0, 1, 2] as const).map((k) => (
            <button key={k} type="button" data-testid={`masa-cizim-kalinlik-${k}`} aria-pressed={a.kalinlik === k} onClick={() => ayarla({ kalinlik: k })}>{T.widths[k]}</button>
          ))}
        </div>
        <div className="masa-sis-satir" role="radiogroup" aria-label={T.life}>
          {(['tur', 'savas'] as const).map((o) => (
            <button key={o} type="button" data-testid={`masa-cizim-omur-${o}`} aria-pressed={a.omur === o} onClick={() => ayarla({ omur: o })}>{T.lives[o]}</button>
          ))}
        </div>
      </>}
      <div className="masa-sis-satir">
        <button type="button" data-testid="masa-cizim-benimkiler" onClick={() => ey.sil('benimkiler')}>{T.clearMine}</button>
        {p.gm && <button type="button" data-testid="masa-cizim-hepsi" onClick={() => ey.sil('hepsi')}>{T.clearAll}</button>}
      </div>
      {p.gm && (
        <label className="masa-sis-satir">
          <input type="checkbox" data-testid="masa-cizim-oyuncular" checked={host?.oyuncularCizebilir ?? true} disabled={!host}
            onChange={(e) => host?.cizimOyuncularAyarla(e.target.checked)} />
          {T.players}
        </label>
      )}
      <p className="masa-sis-not">{T.note}</p>
    </div>
  );
}
