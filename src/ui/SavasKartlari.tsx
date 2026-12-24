/** Görev SAVAS-SONU: sonuç tablosunun üstündeki öne çıkan kartlar (en çok 3; `src/app/oneCikan.ts`). Kart yoksa hiçbir şey çizilmez. */
import { useMemo } from 'react';
import { oneCikanlar, type OneCikan } from '../app/oneCikan';
import { displayName } from '../battle/civilianLooks';
import type { BattleEvent, BattleState } from '../battle/types';
import { t } from '../i18n';
import { AvatarBadge } from './Avatar';

export function SavasKartlari(props: { events: readonly BattleEvent[]; state: BattleState }) {
  const kartlar = useMemo(() => oneCikanlar(props.events, props.state), [props.events, props.state]);
  const S = t().battle.savasSonu;
  if (!kartlar.length) return null;
  const ad = (id?: string) => { const c = props.state.combatants[id ?? '']; return c ? displayName(c) : '?'; };
  const metin = (k: OneCikan) => (k.tur === 'vurus' ? S.vurus(k.deger, ad(k.hedefId), !!k.kritik) : k.tur === 'kurtaran' ? S.kurtaran(ad(k.hedefId), k.deger) : S[k.tur](k.deger));
  return (
    <ul className="savas-kartlari" aria-label={S.label} data-testid="savas-kartlari">
      {kartlar.map((k, i) => {
        const c = props.state.combatants[k.actorId];
        return (
          <li key={k.tur} data-kart={k.tur} style={{ animationDelay: `${i * 120}ms` }}>
            {c && <AvatarBadge avatar={c.avatar} size={44} ring="var(--party)" />}
            <span><small>{S.title[k.tur]}</small><strong>{ad(k.actorId)}</strong><em>{metin(k)}</em></span>
          </li>
        );
      })}
    </ul>
  );
}
