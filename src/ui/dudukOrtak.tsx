/** Görev YOLDAS-DUDUK: düdük ekranlarının ortak parçaları (çip sırası, CR seçimi, yaratık başlığı). */
import type { ReactNode } from 'react';
import { yoldasKarti } from '../app/yoldas';
import { monsterAvatar } from '../battle/avatar';
import type { Monster } from '../data';
import { t } from '../i18n';
import { AvatarBadge } from './Avatar';
import { CR_ARALIKLARI } from './dudukMetni';
import { yoldasGucu } from './YoldasPanel';

export function Cip(props: { acik: boolean; onClick: () => void; children: ReactNode; testid?: string; radyo?: boolean }) {
  return <button type="button" className={`chip${props.acik ? ' on' : ''}`} {...(props.radyo ? { role: 'radio', 'aria-checked': props.acik } : { 'aria-pressed': props.acik })} {...(props.testid ? { 'data-testid': props.testid } : {})} onClick={props.onClick}>{props.children}</button>;
}
/** CR aralığı: '' hepsi, yoksa `CR_ARALIKLARI` sırası. */
export function CrSecimi(props: { deger: string; onChange: (d: string) => void }) {
  const S = t().duduk.suz;
  return (
    <select className="duduk-cr" value={props.deger} aria-label={S.cr} data-testid="duduk-cr" onChange={(e: { target: { value: string } }) => props.onChange(e.target.value)}>
      <option value="">{S.crHepsi}</option>
      {CR_ARALIKLARI.map((a, i) => <option key={a.ad} value={String(i)}>CR {a.ad}</option>)}
    </select>
  );
}
export const crSuzgeci = (d: string): { crEnAz?: number; crEnCok?: number } => { const a = d === '' ? undefined : CR_ARALIKLARI[Number(d)]; return a ? { crEnAz: a.enAz, crEnCok: a.enCok } : {}; };

/** Jeton, ad, CR, boy, can ve varsa yoldaş gücü. `hp`: kayıtlı can (yoksa tam). */
export function YaratikOzeti(props: { m: Monster; ad?: string | undefined; hp?: number | undefined; ek?: ReadonlyArray<string | false | undefined>; children?: ReactNode }) {
  const m = yoldasKarti(props.m), D = t().duduk, guc = yoldasGucu(m.id);
  return (
    <>
      <AvatarBadge avatar={monsterAvatar(m)} size={44} title={m.name} />
      <span className="duduk-bilgi">
        <strong>{props.ad ?? m.name}</strong>
        <small className="mute">{[props.ad ? m.name : '', `CR ${m.cr}`, t().atolyeUi.sizes[m.size ?? 'M'], D.can(Math.min(m.hp, props.hp ?? m.hp), m.hp), ...(props.ek ?? [])].filter(Boolean).join(' · ')}</small>
        {guc && <small>{guc}</small>}
        {props.children}
      </span>
    </>
  );
}
