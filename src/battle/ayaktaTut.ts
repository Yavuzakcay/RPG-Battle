/**
 * Görev METIN-DUZELT PR A (198+): "ölecekken ayakta kalır" güçlerinin (Şair Ölümsüz Dize, Hızır Yetişen Mucize) ortak olayı. 0 canda
 * yerde olan dost 1 canla iyileşir (`healed`, eskisi gibi); doğrudan ölen dost (aşırı hasar) da 1 canla ayağa kalkar
 * (`life_restored`): kart "ölümü engellersin" diyor. Doğrudan öleni çağıranlar yalnız 198+ savaşta verir. Yaprak, saf.
 */
import type { BattleEvent, Combatant } from './types';

/** Kurtarılabilir mi: yerde yatan her zaman; ölen yalnız bedeni ve yeri duruyorsa (lava düşen, bedeni kalmayan, sürülen değil). */
export const kurtarilabilir = (ally: Combatant, events: readonly BattleEvent[]): boolean => ally.life !== 'dead'
  || (!ally.bedensiz && !ally.exiled && ally.maxHp > 0 && !!ally.pos && !events.some((e) => e.type === 'fell_into_lava' && e.actorId === ally.id));

export const ayaktaTut = (ally: Combatant, by: Combatant, label: string): BattleEvent => (ally.life === 'dead'
  ? { type: 'life_restored', targetId: ally.id, hpAfter: 1, life: 'alive', label }
  : { type: 'healed', actorId: by.id, targetId: ally.id, label, amount: 1, targetHpAfter: 1 });
