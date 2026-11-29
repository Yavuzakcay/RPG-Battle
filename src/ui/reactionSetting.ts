/**
 * Tepki ayarı (Görev R1, "hızlı mod"): oyuncu karakterlerinin tepkileri her seferinde sorulur / her zaman kullanılır /
 * hiç kullanılmaz; Game Master'ın (yapay zekânın) düşmanları yapay zekâ önerisiyle / her zaman / hiç. Bu cihazda
 * hatırlanır. Karar motorun isteğine göre `decideBy` ile verilir (`rules/reactionChoice.ts`).
 */
import { useEffect, useState } from 'react';
import { decideBy, ENEMY_POLICIES, PLAYER_POLICIES, type ReactionAnswer, type ReactionPolicy, type ReactionRequest } from '../rules/reactionChoice';

const KEY = 'rpg-battle-reactions';

export interface ReactionPolicies { player: ReactionPolicy; enemy: ReactionPolicy }
export const DEFAULT_POLICIES: ReactionPolicies = { player: 'ask', enemy: 'ai' };

export function storedPolicies(): ReactionPolicies {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<ReactionPolicies>;
    return {
      player: PLAYER_POLICIES.includes(v.player as ReactionPolicy) ? v.player as ReactionPolicy : DEFAULT_POLICIES.player,
      enemy: ENEMY_POLICIES.includes(v.enemy as ReactionPolicy) ? v.enemy as ReactionPolicy : DEFAULT_POLICIES.enemy,
    };
  } catch {
    return DEFAULT_POLICIES;
  }
}

const next = (list: readonly ReactionPolicy[], p: ReactionPolicy) => list[(list.indexOf(p) + 1) % list.length] as ReactionPolicy;

/** Görev ARAYUZ-SADE-7: aynı anahtara yazan bütün kancalar (Ayarlar, savaş ≡ menüsü) bu olayla eşitlenir. */
const CHANGED = 'rpg-battle-reactions-change';

/** Ayarı yazar (anahtar ve değerler aynı) ve açık kancalara duyurur. */
export function savePolicies(p: ReactionPolicies): void {
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* yalnızca bu oturumda */ }
  try { window.dispatchEvent(new Event(CHANGED)); } catch { /* pencere yok (test) */ }
}

/**
 * Ayar, sırayla değiştirme (Sor → Her zaman → Asla; Yapay zekâ → Her zaman → Asla; savaş ≡ menüsü) ve doğrudan seçim
 * (Ayarlar ▸ Savaş ekranı). İkisi aynı kaydı okur/yazar; biri değişince öteki olayla güncellenir.
 */
export function useReactionPolicies(): [ReactionPolicies, (who: 'player' | 'enemy') => void, (who: 'player' | 'enemy', v: ReactionPolicy) => void] {
  const [p, setP] = useState<ReactionPolicies>(storedPolicies);
  useEffect(() => {
    const sync = () => setP(storedPolicies());
    window.addEventListener(CHANGED, sync);
    return () => window.removeEventListener(CHANGED, sync);
  }, []);
  const write = (n: ReactionPolicies) => { setP(n); savePolicies(n); };
  const cycle = (who: 'player' | 'enemy') => {
    const cur = storedPolicies();
    write({ ...cur, [who]: next(who === 'player' ? PLAYER_POLICIES : ENEMY_POLICIES, cur[who]) });
  };
  const set = (who: 'player' | 'enemy', v: ReactionPolicy) => write({ ...storedPolicies(), [who]: v });
  return [p, cycle, set];
}

/** Tepki kararı: oyuncu karakteri mi (oyuncu ayarı) yoksa Game Master'ın yaratığı mı (düşman ayarı). */
export function reactionDecider(policies: ReactionPolicies, isPlayer: (id: string) => boolean): (req: ReactionRequest) => ReactionAnswer | 'ask' {
  return (req) => decideBy(isPlayer(req.reactorId) ? policies.player : policies.enemy, req);
}
