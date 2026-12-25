/**
 * Görev METIN-DUZELT PR B (kural sürümü 199): eşya gücünde "1 tur". Süre savaş turuyla sayılır (`until`): sırası sonda olan
 * kullanıcının bir turluk etkisi (Blinded, Stunned, tepki yok, direnç, AC…) düşman oynamadan bitiyordu. 199'dan beri kullananın bir
 * sonraki turunun başına dek sürer (SRD "1 round"): herkes için tam bir tur, inisiyatif sırasından bağımsız. Kendi bitişini taşıyan
 * etki (hedefin tur başı ya da sonu: Şimşek Ciriti'nin tepki engeli) onunla biter, yalnız savaş turunun sonunda düşmez.
 *
 * Yalnız eşya güçleri (`pk:esya:…`, eşyanın verdiği biçim `pk-bicim:…`, Kör Nokta Cübbesi'nin sureti); kartı "o tur" diyenler `data/esya-bir-tur.json` `buTur`. Kanca dış
 * komutun sonunda (`commands.ts` `execute`): süre olayda yazılı kalır, kayıt ve replay veriden bağımsız. 198 ve altı aynen. Saf.
 */
import data from '../../data/esya-bir-tur.json';
import { metinDuzelt2On } from './metinDuzelt2Surum';
import type { ActiveEffect, BattleEvent, BattleState } from './types';

const BU_TUR = new Set(Object.keys(data.buTur));
const BICIM = /^pk-bicim:([^:]+):/;

/** Etkiyi veren eşya gücü (`<eşya>/<güç>`); eşyadan değilse null. */
function esyaGucu(state: BattleState, e: ActiveEffect): string | null {
  if (e.id.startsWith('p113suret:')) return 'suret';
  const m = /^pk:esya:([^#]+)#/.exec(e.id);
  if (m) return m[1] as string;
  // Biçimin kimliği alt sınıf paketleriyle ortak yazılır: verenin eşya güçlerinde aranır.
  const b = BICIM.exec(e.id)?.[1];
  const f = b && state.combatants[e.sourceId]?.paket?.ozellikler.find((x) => x.key.startsWith('esya:') && x.ilkeller.some((p) => p.tur === 'bicim' && p.id === b));
  return f ? f.key.slice('esya:'.length) : null;
}

/** Bu tur (`round`) biten bir turluk eşya etkisinin yeni süresi; başka etkide null. */
function birTurluk(state: BattleState, e: ActiveEffect, round: number): ActiveEffect | null {
  if (e.until !== round) return null;
  const guc = esyaGucu(state, e);
  if (!guc || BU_TUR.has(guc)) return null;
  const kendi = e.untilOwnTurnStart || e.untilOwnTurnEnd || e.untilSourceTurn || e.endAfterSourceTurn !== undefined;
  return { ...e, ...(kendi ? {} : { untilSourceTurn: true }), until: round + 1 };
}

/** Komutun olayları, bir turluk eşya etkilerinin süresi düzeltilmiş; öylesi yoksa null (olaylar ve durum aynı kalır). */
export function birTurEvents(state: BattleState, events: readonly BattleEvent[]): BattleEvent[] | null {
  if (!metinDuzelt2On(state)) return null;
  let out: BattleEvent[] | null = null;
  let round = state.round;
  events.forEach((e, i) => {
    if (e.type === 'turn_ended') round = e.round;
    const yeni = e.type === 'effect_added' ? birTurluk(state, e.effect, round) : null;
    if (yeni) out ??= events.slice(0, i);
    out?.push(yeni && e.type === 'effect_added' ? { ...e, effect: yeni } : e);
  });
  return out;
}
