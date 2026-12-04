/**
 * Görev KESIM-VE-EKLEME D: boss giriş kartı (saf mantık, React yok). Savaş ekranı açılırken (kurulum ya da 1. tur, bitmemiş savaş)
 * karşı tarafta giriş görseli olan (`bossGiris`, `data/canavarlar-*.json` `giris`; `loadMonsters` doldurur) bir canavar varsa harita
 * görünmeden tam ekran görsel + boss adı. Süre `data/boss-giris.json`; hareketi azalt: hareketsiz kare, kısa süre. Ayar kapalıysa
 * yok. Savaş durumuna, kayda ve replay'e girmez (yalnız ekranın açılış anına bakar).
 */
import cfg from '../../data/boss-giris.json';
import { bossGiris, katalogMonsters, monsters } from '../data';
import type { BattleState } from '../battle/types';

export interface BossIntroPlan {
  /** Görsel (`public/` altındaki yol). */
  img: string;
  /** Kartta yazan boss adı (canavar kaydının adı). */
  name: string;
  /** Kartın ekranda kalma süresi (ms); sonra kendiliğinden geçer. */
  holdMs: number;
  /** Giriş/çıkış geçişi (ms); hareketsiz kartta 0. */
  fadeMs: number;
  /** Hareketi azalt: animasyonsuz tek kare. */
  still: boolean;
}

/** Ekran açılırken gösterilecek kart; uygun boss yoksa, ayar kapalıysa, savaş bitmişse ya da 1. turdan sonraysa null. */
export function bossIntroPlan(state: Pick<BattleState, 'status' | 'round' | 'combatants'>, opts: { enabled: boolean; reducedMotion: boolean }): BossIntroPlan | null {
  if (!opts.enabled || state.status === 'finished' || state.round > 1) return null;
  const boss = Object.values(state.combatants).find((c) => c.side !== 'party' && !c.civilian && !c.summon && c.monsterId && bossGiris.has(c.monsterId));
  if (!boss?.monsterId) return null;
  const m = katalogMonsters.find((x) => x.id === boss.monsterId) ?? monsters.find((x) => x.id === boss.monsterId);
  return {
    img: bossGiris.get(boss.monsterId) as string,
    name: m?.name ?? boss.name,
    holdMs: opts.reducedMotion ? cfg.azaltMs : cfg.sureMs,
    fadeMs: opts.reducedMotion ? 0 : cfg.gecisMs,
    still: opts.reducedMotion,
  };
}
