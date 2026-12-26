/** Görev YOLDAS-DUDUK: düdük ekranlarının ortak parçaları (çip sırası, CR seçimi, yaratık başlığı). */
import { useEffect, useState, type ReactNode } from 'react';
import { yoldasKarti } from '../app/yoldas';
import { monsterAvatar } from '../battle/avatar';
import { loadMonsters, monstersLoaded, type Monster } from '../data';
import { t } from '../i18n';
import { forceBulwarkTempHp, gemYoldasOf, radiantMendingDice, sereneExhaustion } from '../rules/gemYoldas';
import { AvatarBadge } from './Avatar';
import { CR_ARALIKLARI } from './dudukMetni';

/** Taş ejderhanın yoldaşken partiye verdiği güç (adı İngilizce, açıklaması arayüz dilinde); başka yoldaşta null. */
export function yoldasGucu(monsterId: string): string | null {
  const g = gemYoldasOf(monsterId), G = t().duduk.guc;
  if (!g) return null;
  return `${g.ad}: ${g.hat === 'gamma' ? G.gamma(String(forceBulwarkTempHp(g.evre))) : g.hat === 'sigma' ? G.sigma(radiantMendingDice(g.evre)) : g.hat === 'delta' ? G.delta(!sereneExhaustion(g.evre, 'kisa')) : G[g.hat]}`;
}
/** Canavar verisi hazır mı (yüklenmediyse yükler). */
export function useCanavarlar(): boolean {
  const [hazir, setHazir] = useState(monstersLoaded());
  useEffect(() => { let canli = true; if (!hazir) void loadMonsters().then(() => { if (canli) setHazir(true); }); return () => { canli = false; }; }, [hazir]);
  return hazir;
}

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
