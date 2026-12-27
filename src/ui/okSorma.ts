/**
 * Görev KATALOG-GUC: özel ok isteminin "Bu tur sorma" tercihi. Yalnız bu cihazda ve bu savaş ekranı açıkken; savaş durumuna, olaylara
 * ve kayda yazılmaz (motor "Kullanma" yanıtı alır). Anahtar o anki sıra: sıra değişince (sahibinin sonraki turu, Thief'in ikinci
 * turu, Time Stop'un ek turu) yine sorulur.
 */
import type { BattleState } from '../battle';
import type { ReactionAnswer, ReactionRequest } from '../rules/reactionChoice';

type Sira = Pick<BattleState, 'round' | 'turnIndex' | 'timeStopTurn' | 'reflexResume'>;
const siraAnahtari = (s: Sira): string => `${s.round}:${s.turnIndex}:${s.timeStopTurn ?? ''}:${s.reflexResume ?? ''}`;

export interface OkSorma {
  /** Bu karakterin özel ok istemi şu anki sıra boyunca sorulmaz. */
  sustur: (state: Sira, reactorId: string) => void;
  /** Ok istemi susturulduysa "Kullanma" (düz ok), değilse asıl karar. */
  karar: (state: Sira, req: ReactionRequest, asil: (req: ReactionRequest) => ReactionAnswer | 'ask') => ReactionAnswer | 'ask';
  /** Başka bir savaş yüklendi. */
  sifirla: () => void;
}

export function okSorma(): OkSorma {
  const susan = new Map<string, string>();
  return {
    sustur: (state, id) => { susan.set(id, siraAnahtari(state)); },
    karar: (state, req, asil) => (req.trigger === 'ammo' && susan.get(req.reactorId) === siraAnahtari(state) ? null : asil(req)),
    sifirla: () => susan.clear(),
  };
}
