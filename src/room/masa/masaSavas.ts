/**
 * Görev ODA-8 (§11.14): masa araçlarının savaşa dokunmadığını sınayan ortak sürücü (yalnız testler). Aynı tohumla yapay
 * zekânın oynadığı savaş; her komuttan sonra `adim` (masa aracı trafiği) çağrılır. Masa araçları açık ve kapalı iki
 * koşunun olay listesi, özet hash'i ve replay sonucu eşit olmalı. Her ODA-8 dilimi kendi trafiğini `adim`'a ekler.
 */
import { SCENARIOS, seeded } from '../../sim/balance';
import { createMapBattle } from '../../app/setup';
import { combatantFromMonster, combatantFromSheet } from '../../battle';
import { chooseCommand } from '../../battle/ai';
import { getMonster } from '../../data';
import { dispatch, type Session } from '../../ui/session';
import type { SavedCharacter } from '../../rules/builder';

export function masaSavasi(kopyalar: readonly SavedCharacter[], adim: (s: Session) => void, komut = 60, tohum = 7): Session {
  const sc = SCENARIOS.find((x) => x.id === 'volkan-ejder') as (typeof SCENARIOS)[number];
  const party = kopyalar.map((ch, i) => combatantFromSheet(ch.sheet, { id: `pc${i}`, ownerId: ch.id }));
  const foes = Object.entries(sc.enemies).flatMap(([id, n]) => Array.from({ length: n }, (_, k) => combatantFromMonster(getMonster(id), { id: `${id}-${k}` })));
  const rng = seeded(tohum);
  let s = createMapBattle([...party, ...foes], { ...(sc.map as NonNullable<typeof sc.map>), mirrored: false }, rng);
  adim(s);
  s = dispatch(s, { type: 'start_battle' }, rng);
  adim(s);
  for (let i = 0; i < komut && s.state.status === 'active'; i++) {
    const cmd = chooseCommand(s.state);
    const next = dispatch(s, cmd, rng);
    s = next.error && 'actorId' in cmd ? dispatch(s, { type: 'end_turn', actorId: cmd.actorId }, rng) : next;
    adim(s);
  }
  return s;
}
