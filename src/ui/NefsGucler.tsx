/**
 * Görev EMMARE-KAMILE (yalnız arayüz): varlığın sekiz gücü sırayla; açık olan dolu ve parlak, kapalı olan boş işaretli ve soluk.
 * `kisa`: hedef bilgisinde yalnız adlar; kartta açıklamayla.
 */
import type { BattleState, Combatant } from '../battle/types';
import { nefsGucleri } from '../battle/nefsCore';
import { nefsRuh } from '../battle/nefsSurum';
import { getLang, t } from '../i18n';
import './nefs.css';

export function NefsGucler(props: { state: BattleState; c: Combatant; kisa?: boolean }) {
  const gucler = nefsGucleri(props.state, props.c);
  if (!gucler.length) return null;
  const N = t().battle.nefs, l = getLang() === 'en' ? 'en' : 'tr';
  return (
    <div className={`nefs-list${props.kisa ? ' kisa' : ''}`}>
      <b>{N.title(gucler.filter((g) => g.acik).length, gucler.length)}</b>
      {nefsRuh(props.c) && <small>{N.soul}</small>}
      <ul>{gucler.map((g) => (
        <li key={g.id} className={g.acik ? 'acik' : 'kapali'} data-guc={g.id} title={g.not[l]}>
          <span aria-hidden="true">{g.acik ? '●' : '○'}</span> {g[l]} <small className="nefs-hal">{g.acik ? N.on : N.off}</small>
          {!props.kisa && <small className="nefs-not">{g.not[l]}</small>}
        </li>
      ))}</ul>
    </div>
  );
}
