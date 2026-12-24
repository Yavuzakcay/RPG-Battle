/**
 * Görev NESNE-GORUNUM: v2 haritada nesne simgelerinin SVG çizimleri (24×24 kutu, emoji değil). Durum biçimle anlatılır, renk
 * yalnız destekler: alev turuncu (yanıyor), duman gri (sönük), asma kilit (kilitli), aralık kanat (açık), tik (okundu).
 */
import type { ReactElement } from 'react';
import type { ObjectKind } from '../battle/types';
import type { NesneDurumu } from './mapObjectLook';

const ALEV = 'M12 2.5c2.7 3 3.7 4.6 3.7 6.4A3.6 3.6 0 0 1 12 12.4a3.6 3.6 0 0 1-3.7-3.5c0-1.4.8-2.4 1.6-3.3.3 1 .8 1.4 1.3 1.5 0-1.7 0-3 .8-4.6z';
const yol = (d: string, className?: string) => <path d={d} {...(className ? { className } : {})} />;
const alev = (transform?: string) => <path d={ALEV} className="alev" {...(transform ? { transform } : {})} />;
const kilit = (x: number, y: number) => (
  <g className="kilit" transform={`translate(${x} ${y})`}><path d="M1.6 4V2.6a2.4 2.4 0 0 1 4.8 0V4" /><rect x="0" y="4" width="8" height="6.4" rx="1.2" /></g>
);
const DUMAN = yol('M10 10c-1.7-1.9 1.6-3 0-5.4M14.2 10c-1.7-1.9 1.6-3 0-5.4', 'soluk');

type Cizim = (d: NesneDurumu | null) => ReactElement;
const kapi: Cizim = (d) => (d === 'open'
  ? <>{yol('M10 20.5V9a5 5 0 0 1 10 0v11.5')}{yol('M10 7.5 4.5 10v12.5l5.5-2z', 'dolu')}{yol('M8.2 14.6v.1')}</>
  : <>{yol('M6.5 20.5V9.5a5.5 5.5 0 0 1 11 0v11z', 'dolu')}{yol('M10.2 4.6v15.9M13.8 4.6v15.9')}{d === 'locked' ? kilit(8, 9.5) : yol('M15.7 13.4v.1')}</>);
const kaleKapisi: Cizim = (d) => (d === 'open'
  ? <>{yol('M4 20.5V11c0-4.6 3.4-7 8-7s8 2.4 8 7v9.5')}{yol('M4 9.5 8.4 12v10.5L4 20.5zM20 9.5 15.6 12v10.5l4.4-2z', 'dolu')}</>
  : <>{yol('M4 20.5V11c0-4.6 3.4-7 8-7s8 2.4 8 7v9.5z', 'dolu')}{yol('M12 4v16.5M4 11.5h16M4 16.5h16')}{d === 'locked' ? kilit(8, 8.5) : null}</>);

const CIZIM: Partial<Record<ObjectKind, Cizim>> = {
  door: kapi,
  gate: kaleKapisi,
  gate_door: kaleKapisi,
  gate_portcullis: (d) => <>{yol('M4 21V4h16v17')}{d === 'open' ? yol('M8 4v5M12 4v5M16 4v5M4 7h16') : yol('M8 4v17M12 4v17M16 4v17M4 9h16M4 14h16')}</>,
  gate_bridge: (d) => (d === 'open' ? yol('M3 13h18M3 17h18M7 13v4M12 13v4M17 13v4') : yol('M7 21V4h10v17M7 9h10M7 14h10M7 19h10')),
  gate_chain: () => <><rect x="9" y="2.5" width="6" height="8" rx="3" /><rect x="9" y="13.5" width="6" height="8" rx="3" />{yol('M12 8v8')}</>,
  bridge: () => yol('M2.5 9c5 3.4 14 3.4 19 0M2.5 15c5 3.4 14 3.4 19 0M7 11v6M12 11.6v6M17 11v6'),
  brazier: (d) => (d === 'tipped'
    ? <>{yol('M4 13l6-7 3.5 9.5L8 19z', 'dolu')}{yol('M15 18.5v.1M18 16.5v.1M19.5 20v.1M12.5 20.5v.1', 'kor')}</>
    : <>{yol('M5 13h14l-2.6 4.6H7.6z', 'dolu')}{yol('M8.6 17.6 7 21.5M15.4 17.6 17 21.5')}{d === 'out' ? DUMAN : alev()}</>),
  cauldron: (d) => (
    <>{yol('M6.2 7.5C4.6 12.4 7 16 12 16s7.4-3.6 5.8-8.5', 'dolu')}{yol('M4.5 7.5h15')}
      {d === 'out' ? <>{yol('M8 16l-1.4 4M16 16l1.4 4')}{yol('M9 21h6', 'soluk')}</>
        : <>{alev('translate(3.4 15.2) scale(.42 .6)')}{alev('translate(7 15) scale(.42 .66)')}{alev('translate(10.6 15.2) scale(.42 .6)')}{yol('M10 4.6v.1M13.6 3.4v.1')}</>}</>
  ),
  tent: (d) => <>{yol('M12 5 3 20.5h18z', 'dolu')}{yol('M12 11.5 8.6 20.5M12 11.5l3.4 9')}{d === 'burning' ? <>{alev('translate(-2.4 -.6)')}{alev('translate(6 5) scale(.8)')}</> : yol('M12 5 10.6 2.8M12 5l1.4-2.2')}</>,
  chest: (d) => (d === 'open'
    ? <>{yol('M4 12.5h16V20H4z', 'dolu')}{yol('M4 12.5 5.6 5h12.8L20 12.5')}{yol('M8 9.6h.1M12 8.4h.1M16 9.6h.1', 'kor')}</>
    : <>{yol('M4 11h16v9H4z', 'dolu')}{yol('M4 11c0-4 2-6 5-6h6c3 0 5 2 5 6')}{yol('M10.4 9.8h3.2v4h-3.2z', 'dolu')}</>),
  plaque: (d) => <>{yol('M5.5 3.5h13v17h-13z', 'dolu')}{d === 'read' ? <>{yol('M8.5 7.5h7')}{yol('M8.2 14l2.8 3 5-6.4', 'kor')}</> : yol('M8.5 8h7M8.5 12h7M8.5 16h4.5')}</>,
  lever: (d) => <>{yol('M5.5 20.5h13M8.5 20.5a3.5 3.5 0 0 1 7 0')}{d === 'pulled' ? <>{yol('M12 17l6-6')}<circle cx="19" cy="10" r="2.2" className="kor" /></> : <>{yol('M12 17 8.2 6.5')}<circle cx="7.6" cy="4.8" r="2.2" className="dolu" /></>}</>,
  tree: () => <>{yol('M12 2.8 17 9h-2.6l4.1 6.4H5.5L9.6 9H7z', 'dolu')}{yol('M12 15.4v5.8')}</>,
  boulderPile: () => <>{yol('M8 11.5 10.4 5l4.4-.6 2.4 6.4', 'dolu')}{yol('M2.8 20 5 12.8l4.6-1.2 3 8.4zM12.6 20l1.8-8 4.4-.6 2.6 8.6z', 'dolu')}</>,
  bonePile: () => <>{yol('M12 3.5a7.4 7.4 0 0 0-7.4 7.3c0 2.6 1.3 4.2 3.2 5.2v4h8.4v-4c1.9-1 3.2-2.6 3.2-5.2A7.4 7.4 0 0 0 12 3.5z', 'dolu')}<circle cx="9.2" cy="11" r="1.5" /><circle cx="14.8" cy="11" r="1.5" />{yol('M10.6 17v3M13.4 17v3')}</>,
  iceSeal: () => yol('M12 2.5v19M3.8 7.2l16.4 9.6M20.2 7.2 3.8 16.8M9.6 4.4 12 6.6l2.4-2.2M9.6 19.6l2.4-2.2 2.4 2.2'),
  crackedWall: () => <>{yol('M3.5 5h17v14.5h-17z', 'dolu')}{yol('M3.5 9.8h17M3.5 14.6h17M8.5 5v4.8M16 14.6v4.9')}{yol('M13.6 3.5 11 8.6l3.4 3-3 3.6 2 5.4', 'kor')}</>,
  frozenFall: () => <>{yol('M3 4.5h18')}{yol('M4.6 4.5 6.6 15l2-10.5M9.4 4.5 12 20.5l2.6-16M15.4 4.5l1.9 9.5 2.1-9.5', 'dolu')}</>,
  statueEye: (d) => (d === 'solved'
    ? <>{yol('M2.5 12c4.2-6.6 14.8-6.6 19 0-4.2 6.6-14.8 6.6-19 0z', 'dolu')}<circle cx="12" cy="12" r="3" className="kor" /></>
    : yol('M2.5 10.5c4.2 5.6 14.8 5.6 19 0M5.6 13.6 4 16.4M10 15.2l-.6 3M14 15.2l.6 3M18.4 13.6l1.6 2.8')),
};
const genel: Cizim = () => yol('M12 4.5 19.5 12 12 19.5 4.5 12z', 'dolu');

export const objectGlyph = (kind: ObjectKind, durum: NesneDurumu | null): ReactElement => (CIZIM[kind] ?? genel)(durum);
/** Kendi çizimi olan türler (test). */
export const CIZIMLI: ReadonlySet<string> = new Set(Object.keys(CIZIM));
