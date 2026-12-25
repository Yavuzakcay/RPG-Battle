/**
 * Kural sürümü 193 (BOYUT-ALT-SINIF) regresyonu: Çöl/Kale/Mağara/Orman, 1 tohum, 5 ft (v1) ve 3 ft (v2) ızgara.
 * - Standart partide (5. seviye; paladin ve Element Çemberi yok) **193 = 192**. Yapay zekâ 191 ve 192'de değiştiği için eski altın değil, iki
 *   sürüm aynı koşuda karşılaştırılır.
 * - 7. seviye paladinli parti (`k18-paladin`): 192'de hep Medium; 193'te sığdığı yerde Large, gövdesi duvara ve başka gövdeye binmez,
 *   baştan oynatma aynı durumu verir.
 * Hepsi: `$env:BOYUT193_TAM=1` (yoksa 3 ft'te yalnız Orman).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { playBattle, SCENARIOS, seeded, setGozlemci, setPartyKind, setupBattle } from './balance';
import { PIN, signature, stateHash } from './mc3EskiYeni';
import { bodyOf } from '../battle/body';
import { BOYUT3_VERSION } from '../battle/boyutSurum';
import { setDefaultRuleVersion } from '../battle/create';
import { terrainAt } from '../battle/movement';
import { applyEvents } from '../battle/reduce';
import { CURRENT_RULES } from '../battle/ruleVersion';
import type { BattleEvent, BattleState } from '../battle/types';
import { setVarsayilanIzgara } from '../map/maps';
import { hexKey } from '../rules/hex';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.BOYUT193_TAM === '1';
const HEPSI = ['col', 'kale', 'magara', 'orman'];
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); setPartyKind('standart'); setGozlemci(null); });

/** 7. seviye paladinli savaş: paladinin boyları, çakışmalar ve baştan oynatma. */
function paladinli(id: string, surum: number, tur: number): { boylar: string[]; cakisma: string[]; ayni: boolean } {
  setDefaultRuleVersion(surum);
  setPartyKind('k18-paladin');
  const { byLevel: _b, ...s } = { ...SCENARIOS.find((x) => x.id === id)!, enemies: PIN[id]! };
  const rng = seeded(1), once = setupBattle(s, rng, 7), olaylar: BattleEvent[] = [];
  const pal = 'pc1'; // k18-paladin partisinin ilk üyesi (Aria)
  const boylar = new Set<string>(), cakisma: string[] = [];
  const bak = (x: BattleState) => {
    const p = x.combatants[pal]!;
    boylar.add(p.size);
    if (!p.pos || p.esnek === undefined) return;
    const govde = new Set(bodyOf(x, p).map(hexKey));
    for (const h of bodyOf(x, p)) if (terrainAt(x, h)?.movement === 'blocked') cakisma.push(`duvar ${hexKey(h)}`);
    for (const o of Object.values(x.combatants)) if (o.id !== pal && o.pos && o.hp > 0 && !o.riding && !o.rider && (o.altitudeFt ?? 0) === (p.altitudeFt ?? 0) && bodyOf(x, o).some((h) => govde.has(hexKey(h)))) cakisma.push(`${o.id} ${hexKey(o.pos)}`);
  };
  bak(once);
  setGozlemci((_o, e, sonra) => { olaylar.push(...e); bak(sonra); });
  const son = playBattle(once, rng, tur);
  return { boylar: [...boylar].sort(), cakisma, ayni: stateHash(applyEvents(once, olaylar)) === stateHash(son) };
}

describe('BOYUT-ALT-SINIF regresyonu', () => {
  it('güncel sürüm en az 193', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(BOYUT3_VERSION));
  for (const izgara of [1, 2] as const) for (const id of HEPSI) {
    if (!TAM && izgara === 2 && id !== 'orman') continue;
    const ad = `${izgara === 1 ? '5 ft' : '3 ft'} ${id}`;
    it(`${ad}: kimse büyümezken 193 = 192`, () => {
      setVarsayilanIzgara(izgara);
      expect(signature(id, 1, BOYUT3_VERSION)).toBe(signature(id, 1, BOYUT3_VERSION - 1));
    }, 1_800_000);
    it(`${ad}: 7. seviye paladin büyür, gövdesi çakışmaz, yeniden oynatma aynı`, () => {
      setVarsayilanIzgara(izgara);
      expect(paladinli(id, BOYUT3_VERSION - 1, 1).boylar).toEqual(['M']);
      const r = paladinli(id, BOYUT3_VERSION, izgara === 1 ? 6 : 3);
      expect(r).toMatchObject({ cakisma: [], ayni: true });
      expect(r.boylar).toContain('L');
    }, 1_800_000);
  }
});
