/**
 * Görev AKIN-20: adı olan savaş görevinin (`Goals.ad`) durumu: savaşta (`gorevHali`) ve biten savaşta (`gorevSonucu`). Saf; savaş ekranı
 * da okur. Hedef motoru değişmez: motorun "görev başarısız, savaş kaybedildi" dediği savaşta parti ayaktaysa koşu sürer.
 */
import type { BattleState } from '../battle';
import { goalOutcome, goalStatus } from '../battle/goals';
import type { Goal } from '../battle/types';
import type { GorevDurumu } from '../journey/types';

/** Bütün düşmanlar yenildiğinde hedef yerine gelmiş sayılır mı: dayanma ve koruma evet; ulaşma, taşıma ve yok etme ancak yapıldıysa. */
function yapildi(s: BattleState, g: Goal): boolean {
  if (g.kind === 'veya') {
    // "Düşmanı yen ya da çıkışa ulaş": görev, düşmanı yenmek dışındaki seçenektir.
    const l = (g.options ?? []).filter((o) => o.some((x) => x.kind !== 'defeat'));
    return !l.length || l.some((o) => o.every((x) => yapildi(s, x)));
  }
  if (g.kind === 'defeat' || g.kind === 'survive') return true;
  return g.kind === 'protect' ? goalStatus(s, g) !== 'failed' : goalStatus(s, g) === 'done';
}

const ayakta = (s: BattleState): boolean => Object.values(s.combatants).some((c) => (c.allegiance?.side ?? c.side) === 'party' && !c.civilian && !c.summon && !c.yoldas && c.hp > 0);

/** Biten savaşın görevi: tamam, yapılmadı (savaş kazanıldı) ya da başarısız (parti ayakta). Görev yoksa ya da parti yenildiyse undefined. */
export function gorevSonucu(s: BattleState): GorevDurumu | undefined {
  const g = s.goals;
  if (s.status !== 'finished' || !g?.list.length) return undefined;
  if (s.winner === 'party') return (g.mode === 'any' ? g.list.some((x) => yapildi(s, x)) : g.list.every((x) => yapildi(s, x))) ? 'tamam' : 'yapilmadi';
  return ayakta(s) && goalOutcome(s) === 'enemies' ? 'basarisiz' : undefined;
}

/** Adı olan görev başarısız oldu, parti ayakta: savaş kaybedildi sayılsa da koşu sürer. */
export const gorevKaldi = (s: BattleState): boolean => !!s.goals?.ad && gorevSonucu(s) === 'basarisiz';

/** Görevin seçenekleri: "düşmanı yen" seçeneği görevden sayılmaz; hedeflerin hepsi gerekiyorsa tek seçenek. */
export function gorevSecenekleri(s: BattleState): Goal[][] {
  const g = s.goals;
  if (!g) return [];
  const l = (g.mode === 'any' ? g.list.map((x) => [x]) : [g.list]).flatMap((o) => (o.length === 1 && o[0]?.kind === 'veya' ? o[0].options ?? [] : [o]));
  return l.map((o) => o.filter((x) => x.kind !== 'defeat')).filter((o) => o.length > 0);
}

/** Görevin ekrandaki durumu. `kacti`: artık yapılamaz (taşınacak eşya kırıldı), savaş düşmanı yenerek kazanılır. `yapilmadi`: savaş bitti, görev yapılmadı. */
export type GorevHali = 'suruyor' | 'kacti' | GorevDurumu;
export function gorevHali(s: BattleState): GorevHali {
  if (s.status === 'finished') return gorevSonucu(s) ?? 'yapilmadi';
  const l = gorevSecenekleri(s);
  if (l.some((o) => o.every((x) => goalStatus(s, x) === 'done'))) return 'tamam';
  return l.length && l.every((o) => o.some((x) => goalStatus(s, x) === 'failed')) ? 'kacti' : 'suruyor';
}
