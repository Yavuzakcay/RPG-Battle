/** Görev YOLDAS-DUDUK: düdük ekranlarının ortak metinleri (çağıramama nedeni, düdüğün sınırı) ve CR süzgeci. */
import { t } from '../i18n';
import { DUDUKLER } from '../rules/duduk';
import type { CagriEngeli } from '../rules/dudukKural';
import { yoldasCanavari } from '../app/yoldas';
import data from '../../data/duduk.json';

export function engelMetni(e: CagriEngeli): string {
  const E = t().duduk.engel;
  return e.kod === 'cr' ? E.cr(e.crEnCok) : e.kod === 'seviye' ? E.seviye(e.seviye) : E[e.kod];
}
export const hatAdi = (hat: string): string => hat.charAt(0).toUpperCase() + hat.slice(1);
/** Düdüğün neyi çağırdığı, tek satır. */
export function dudukSiniri(id: string): string {
  const d = DUDUKLER[id], S = t().duduk.sinir;
  if (!d) return '';
  if (d.tur === 'genel') return S.genel(d.crEnCok ?? null);
  if (d.tur === 'tas') return S.tas(hatAdi(d.hat ?? ''));
  if (d.tur === 'ejder') return S.ejder((d.renkler ?? []).map((r) => (t().duduk.renk[r] ?? r).toLocaleLowerCase()).join(', '));
  return S.tek(yoldasCanavari({ canavar: d.canavar ?? '' })?.name ?? '', data.tekSeviye);
}
export const CR_ARALIKLARI = [{ ad: '0–1/2', enAz: 0, enCok: 0.5 }, { ad: '1–2', enAz: 1, enCok: 2 }, { ad: '3–4', enAz: 3, enCok: 4 }, { ad: '5–6', enAz: 5, enCok: 6 }, { ad: '7+', enAz: 7, enCok: 99 }] as const;
