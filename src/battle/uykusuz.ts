/** Uyku büyüsünün işlemediği yaratık (Kuyruk A6 `sleeplessPass`): Elf (Trance) ya da Exhaustion'a bağışık. Yaprak modül. */
import type { Combatant } from './types';

export const uykusuz = (t: Pick<Combatant, 'raceId' | 'effects'>): boolean => t.raceId === 'elf' || (t.effects ?? []).some((e) => !!e.immune?.includes('Exhaustion'));
