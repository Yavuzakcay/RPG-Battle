/**
 * Kural sürümü 161 (BATIK-KILIT-161) hızlı regresyonu:
 * - Çöl/Kale/Mağara/Orman (1 tohum; `$env:S161_TOHUM=2` ile artar): 161 imzası 160 ile aynı (yüzücü ejderha ve köpekbalığı yok).
 * - Kilitlenen tohum (Alphatiny, 5. seviye, k18-fighter, thunder direnci, tohum 24): 160 eski kodla birebir aynı imzayla tur sınırına
 *   takılır (altın birlesik 58671c88'den), 161'de savaş biter.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { signature } from './mc3EskiYeni';
import { SCENARIOS, roundLimit, setPartyKind, setPartyResist, setupBattle } from './balance';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { S161_VERSION } from '../battle/s161Surum';
import { execute } from '../battle';
import { chooseCommand } from '../battle/ai';
import { currentActorId } from '../battle/common';
import { contextFor } from '../ui/session';
import { setVarsayilanIzgara } from '../map/maps';
import { seededRng } from '../rules/dice';

declare const process: { env: Record<string, string | undefined> };
const SEEDS = Number(process.env.S161_TOHUM ?? 1);
/** birlesik 58671c88 (161 öncesi kod), kural sürümü 160. */
const ALTIN_160 = '4607fee6';
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setPartyKind('standart'); setPartyResist(null); setVarsayilanIzgara(1); });

describe('BATIK-KILIT-161: 161 = 160 (yüzücüsüz senaryolar)', () => {
  it('tek sabit güncel sürüm', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(S161_VERSION));
  for (const id of ['col', 'kale', 'magara', 'orman']) {
    it(`senaryo ${id}: ${SEEDS} tohum`, () => {
      const eski = signature(id, SEEDS, S161_VERSION - 1);
      const yeni = signature(id, SEEDS, S161_VERSION);
      console.log(`S161_IMZA ${id} ${SEEDS} ${eski} ${yeni}`);
      expect(yeni).toBe(eski);
    }, 600_000);
  }
});

function alphatiny(ver: number): { bitti: boolean; imza: string } {
  setVarsayilanIzgara(2); // oyundaki gibi (testler varsayılan v1 ızgarada)
  setDefaultRuleVersion(ver); setPartyKind('k18-fighter'); setPartyResist(['thunder']);
  const base = SCENARIOS.find((s) => s.id === 'k29-batak-adalar')!;
  const rng = seededRng(24);
  let st = setupBattle({ ...base, byLevel: { ...base.byLevel, 5: { alphlet: 1 } } }, rng, 5);
  let h = 5381;
  const katki = (x: unknown) => { for (const ch of JSON.stringify(x)) h = ((h * 33) ^ ch.charCodeAt(0)) >>> 0; };
  for (let g = 0; g < 2000 && st.status === 'active' && st.round <= roundLimit(5); g++) {
    const id = currentActorId(st);
    for (let k = 0; k < 12; k++) {
      const cmd = chooseCommand(st);
      if (cmd.type === 'end_turn') break;
      const r = execute(st, cmd, contextFor(st, id), rng);
      if (!r.ok) break;
      st = r.state; katki(cmd);
      if (st.status !== 'active' || currentActorId(st) !== id) break;
    }
    if (st.status === 'active' && currentActorId(st) === id) { const r = execute(st, { type: 'end_turn', actorId: id }, contextFor(st, id), rng); if (r.ok) st = r.state; }
  }
  katki([st.round, st.winner ?? null, ...Object.values(st.combatants).map((c) => c.hp)]);
  return { bitti: st.status === 'finished', imza: h.toString(16) };
}

describe('batık yüzücü kilitlenmesi', () => {
  it('Alphatiny tohum 24: 160 eski kodla aynı, tur sınırına takılır; 161 biter', () => {
    const eski = alphatiny(S161_VERSION - 1);
    console.log(`S161_ALPHATINY ${eski.imza}`);
    expect(eski).toEqual({ bitti: false, imza: ALTIN_160 });
    expect(alphatiny(S161_VERSION).bitti).toBe(true);
  }, 600_000);
});
