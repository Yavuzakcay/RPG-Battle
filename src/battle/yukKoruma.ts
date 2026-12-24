/**
 * Görev HARIS-ESYA (kural sürümü 180+): Use Magic Device "Charges" (SRD 5.2.1, Thief 13): "Whenever you use a magic item property
 * that expends charges, roll 1d6. On a roll of 6, you use the property without expending the charges."
 * Yük harcayan kaynaklar `data/yuk-koruma.json` (← `node scripts/yuk-koruma.mjs`): yüklü büyü `item:<id>` ve eşya gücü
 * `pk-esya-<id>-<kaynak>`. Günde bir güç, tüketilebilir ve depo yük değildir. Kanca dış komutun sonunda (`commands.ts` `execute`):
 * eylem, bonus eylem, isabet ya da tepkiyle harcanan yük aynı yoldan. İşaret `use-magic-device`, anahtar `featuresK19`.
 */
import data from '../../data/yuk-koruma.json';
import { rollDie, rollTag, type Rng } from '../rules/dice';
import { esya180On } from './esya180Surum';
import { globalRule } from './ruleControl';
import type { BattleEvent, BattleState } from './types';

const YUKLER = new Set([...data.esya.map((x) => `item:${x}`), ...data.paket.map((x) => `pk-esya-${x.replace(':', '-')}`)]);
export const yukMu = (kaynak: string): boolean => YUKLER.has(kaynak);

/** Yük harcayan olayların düzeltilmiş listesi; hiçbir zar 6 gelmediyse null (olaylar ve durum aynı kalır). */
export function yukKorumaEvents(state: BattleState, events: readonly BattleEvent[], rng: Rng): BattleEvent[] | null {
  if (!esya180On(state)) return null;
  let out: BattleEvent[] | null = null;
  // Korunan yük sonraki kullanımların kalanına da eklenir (olay `remaining` mutlak değer taşır).
  const kalan = new Map<string, number>(); const geri = new Map<string, number>();
  events.forEach((e, i) => {
    if (e.type !== 'feature_used' || !yukMu(e.feature)) { out?.push(e); return; }
    const c = state.combatants[e.actorId];
    if (!c?.traits?.includes('use-magic-device') || !globalRule(state, 'featuresK19')) { out?.push(e); return; }
    const k = `${c.id}|${e.feature}`;
    const once = kalan.get(k) ?? c.resources[e.feature] ?? 0;
    kalan.set(k, e.remaining);
    const bedel = once - e.remaining;
    const korundu = bedel > 0 && rollDie(6, rollTag(rng, { by: c.id })) === 6;
    if (korundu) { geri.set(k, (geri.get(k) ?? 0) + bedel); out ??= events.slice(0, i); }
    out?.push(geri.has(k) ? { ...e, remaining: e.remaining + (geri.get(k) as number) } : e);
    if (korundu) out?.push({ type: 'map_note', text: `${c.name}: Use Magic Device — yük harcanmadı (1d6 = 6).` });
  });
  return out;
}
