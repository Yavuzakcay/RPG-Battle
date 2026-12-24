/**
 * Görev TESLIM: savaş sonunda teslim olanlar için verilen karar (`state.teslimKarari`) partinin hizalanmasına, var olan
 * hizalanma olaylarıyla yazılır (hepsi Mercy ekseninde: Bağışla +, Esir al az +, Öldür −). Bir kez: aynı kararın anıyla yazılmış
 * günlük satırı varsa yeniden yazılmaz (biten savaş yeniden açılıp çıkılabilir). Çağıran hizalanmanın açık olduğuna bakar.
 */
import type { BattleState } from '../battle/types';
import type { TeslimKarari } from '../battle/teslimSurum';
import { alignmentOf } from '../rules/alignment';
import { alignmentMoralOn, applyAlignAct, characterMoral, type MoralCtx } from '../rules/alignmentMoral';
import type { SavedCharacter } from '../rules/builder';
import { currentStatus } from '../rules/characterRest';

export const TESLIM_OLAYLARI: Record<TeslimKarari, string> = { bagisla: 'merhamet', esir: 'adalet', oldur: 'teslim-oldurdu' };

/** Savaşa giren (ölmeyen) parti karakterleri; değişmeyen karakter aynı nesne kalır. */
export function teslimHizalanma(characters: SavedCharacter[], state: BattleState, moralBagi = alignmentMoralOn(state.houseRules ?? {})): SavedCharacter[] {
  const karar = state.teslimKarari;
  if (state.status !== 'finished' || !karar) return characters;
  const olayId = TESLIM_OLAYLARI[karar.choice];
  const girenler = new Set(Object.values(state.combatants)
    .filter((c) => (c.allegiance?.side ?? c.side) === 'party' && !c.civilian && !c.summon && !c.yoldas && c.life !== 'dead').map((c) => c.allegiance?.ownerId ?? c.ownerId));
  return characters.map((ch) => {
    if (!girenler.has(ch.id)) return ch;
    const a = alignmentOf(ch.hizalanma);
    if (a.gunluk.some((e) => e.tur === 'olay' && e.olay === olayId && e.zaman === karar.zaman)) return ch;
    const ctx: MoralCtx | null = moralBagi ? { ...characterMoral(ch.sheet, ch.status), day: karar.zaman.slice(0, 10) } : null;
    const r = applyAlignAct(a, { kind: 'olay', olayId }, 'gm', karar.zaman, ctx);
    return { ...ch, hizalanma: r.alignment, ...(r.delta ? { status: { ...currentStatus(ch.sheet, ch.status), moral: r.moral } } : {}) };
  });
}
