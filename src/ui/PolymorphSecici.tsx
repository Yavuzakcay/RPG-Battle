/**
 * Görev BICIM-KALAN: Polymorph biçim seçici (yalnız arayüz; seçim komutta `choice`). Liste hedefin CR sınırına uyan Beast'ler
 * (`polymorphForms`, savaşın kural sürümüyle); arama ve "Hepsi / Hayvan / Füzyon" süzgeci Wild Shape seçicisiyle ortak. Seçim yoksa
 * motorun kendi seçimi ("Otomatik"). Sıra o seçimle aynı yönde: düşmana en zayıftan, dosta en güçlüden.
 */
import { useState } from 'react';
import { fuzyonAdlari, type Monster } from '../data';
import { bicimYuzmeFt } from '../battle/druid';
import { isFusionForm } from '../battle/fuzyonBicim';
import { polymorphForm, polymorphForms, polymorphLimit } from '../battle/polymorph';
import { monsterAvatar } from '../battle/avatar';
import type { BattleState, Combatant } from '../battle/types';
import { crNumber } from '../data/monsterEnv';
import { cmpCode } from '../rules/order';
import { getLang, t } from '../i18n';
import { AvatarBadge } from './Avatar';
import { BicimSuzgeci, bicimUyar, BOS_SUZGEC } from './BicimSuzgeci';
import { hasarAdi } from './equipmentText';

const SAYFA = 12;

/** Hedefin biçimleri, gösterim sırasıyla (düşmana can artan, dosta CR ve can azalan; sonra ad). */
export function polymorphListesi(state: BattleState, buyucu: Combatant, hedef: Combatant): Monster[] {
  const dusman = hedef.side !== buyucu.side;
  return polymorphForms(hedef, state.kuralSurumu ?? 1)
    .sort((a, b) => (dusman ? a.hp - b.hp : crNumber(b.cr) - crNumber(a.cr) || b.hp - a.hp) || cmpCode(a.name, b.name));
}

/** Seçim bu hedef için geçerliyse kendisi, değilse null (hedef değişince eski seçim düşer). */
export const gecerliBicim = (state: BattleState, hedef: Combatant | undefined, secim: string | null): string | null =>
  (hedef && secim && polymorphForms(hedef, state.kuralSurumu ?? 1).some((m) => m.id === secim) ? secim : null);

/** Kart bilgisi: can, AC, hızlar ve saldırılar. */
export function bicimBilgisi(m: Monster, v?: number): { sayi: string; saldiri: string } {
  const T = t().builder, P = t().effects.poly;
  const yuzme = bicimYuzmeFt(m, v);
  return {
    sayi: [`CR ${m.cr}`, P.hp(m.hp), `AC ${m.ac}`, `${m.speed} ft`, m.fly ? `${T.formFly} ${m.fly} ft` : '', yuzme ? `${T.formSwim} ${yuzme} ft` : ''].filter(Boolean).join(' · '),
    saldiri: m.attacks.map((a) => [a.name, a.save ? `DC ${a.save.dc}` : `${a.bonus >= 0 ? '+' : ''}${a.bonus}`, a.damageDice, a.damageType ? hasarAdi(a.damageType) : ''].filter(Boolean).join(' ')).join(' · '),
  };
}

export function PolymorphSecici(props: { state: BattleState; buyucu: Combatant; hedef: Combatant; secim: string | null; onSec: (id: string | null) => void }) {
  const { state, buyucu, hedef, secim, onSec } = props;
  const [suz, setSuz] = useState(BOS_SUZGEC), [kac, setKac] = useState(SAYFA);
  const P = t().effects.poly, D = t().duduk, v = state.kuralSurumu ?? 1;
  const uyan = polymorphListesi(state, buyucu, hedef).filter((m) => bicimUyar(m, suz));
  const gorunen = uyan.filter((m, i) => i < kac || m.id === secim);
  const oto = polymorphForm(buyucu, hedef, undefined, v);
  const kart = (m: Monster) => {
    const b = bicimBilgisi(m, v);
    const tr = getLang() === 'tr' ? fuzyonAdlari.get(m.id)?.tr : undefined;
    return (
      <button key={m.id} type="button" role="radio" aria-checked={secim === m.id} className={`form-card${secim === m.id ? ' on' : ''}`} data-testid={`poly-${m.id}`} onClick={() => onSec(m.id)}>
        <AvatarBadge avatar={monsterAvatar(m)} size={36} />
        <span><b>{m.name}</b>{(tr || isFusionForm(m.id)) && <small>{[tr, t().builder.formFusion].filter(Boolean).join(' · ')}</small>}<small>{b.sayi}</small><small>{b.saldiri}</small></span>
      </button>
    );
  };
  return (
    <div className="poly-pick form-pick" data-testid="poly-pick">
      <small>{hedef.monsterId ? P.sinirCr(hedef.name, String(crYazi(polymorphLimit(hedef, v)))) : P.sinirSeviye(hedef.name, hedef.level)}</small>
      <BicimSuzgeci deger={suz} onChange={(x) => { setSuz(x); setKac(SAYFA); }} />
      <div className="poly-list" role="radiogroup" aria-label={P.baslik}>
        <button type="button" role="radio" aria-checked={!secim} className={`form-card${!secim ? ' on' : ''}`} data-testid="poly-oto" onClick={() => onSec(null)}>
          <span><b>{P.oto}</b><small>{oto ? oto.name : P.yok}</small></span>
        </button>
        {gorunen.map(kart)}
        {uyan.length === 0 && <small data-testid="poly-bos">{D.sonucYok}</small>}
        {uyan.length > gorunen.length && <button type="button" className="ghost form-daha" data-testid="poly-daha" onClick={() => setKac(kac + SAYFA)}>{D.dahaGoster(Math.min(SAYFA, uyan.length - gorunen.length))}</button>}
      </div>
    </div>
  );
}

/** CR sınırının yazılışı (1/8, 1/4, 1/2). */
const crYazi = (n: number): string => (n > 0 && n < 1 ? `1/${Math.round(1 / n)}` : String(n));
