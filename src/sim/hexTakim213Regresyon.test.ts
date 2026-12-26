/**
 * Kural sürümü 213 (Görev HEX-TAKIM) regresyonu. Yalnız Kaltakkıran ve Hex'in Paladin Zırhı değişti: bu eşyalar yokken
 * **213 = 212** (Çöl/Orman, 1 tohum; `$env:HEX213_TAM=1` hepsi). Hex'in boss savaşı (kâğıdı bu iki eşyayı taşır) çökmez, olayları
 * yeniden oynatılınca aynı durum çıkar.
 */
import { afterEach, describe, expect, it } from 'vitest';
import kagitlar from '../../data/kagit-dusmanlar.json';
import { chooseCommand } from '../battle/ai';
import { currentActorId } from '../battle';
import { createMapBattle, planParticipants } from '../app/setup';
import { setDefaultRuleVersion } from '../battle/create';
import { HEX_TAKIM_VERSION as V } from '../battle/hexTakim213Surum';
import { replay } from '../battle/reduce';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { setVarsayilanIzgara } from '../map/maps';
import { characterIssues, blankCharacter } from '../rules/builder';
import { seededRng } from '../rules/dice';
import { attunementCount, type CharacterSheet } from '../rules/stats';
import { partyAt } from './balance';
import { dispatch, GM_CONTEXT } from '../ui/session';
import { signature } from './mc3EskiYeni';

declare const process: { env: Record<string, string | undefined> };
const HEX = (kagitlar as unknown as { kagitlar: Record<string, { sheet: CharacterSheet }> }).kagitlar.hex!.sheet;
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('HEX-TAKIM: iki eşya yokken savaş aynı', () => {
  it('güncel sürüm en az 213', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(V));
  for (const id of process.env.HEX213_TAM === '1' ? ['col', 'kale', 'magara', 'orman'] : ['col', 'orman']) it(`${id}: 213 = 212`, () => {
    expect(signature(id, 1, V)).toBe(signature(id, 1, V - 1));
  }, 1_800_000);
});

describe('HEX-TAKIM: Hex savaşı', () => {
  it('kâğıt geçerli: üç uyum yuvası, donanım sorunu yok', () => {
    expect(attunementCount(HEX.itemNames, HEX)).toBe(3);
    expect(characterIssues({ ...blankCharacter('hex'), sheet: HEX }).filter((x) => x.step === 'equipment')).toEqual([]);
  });
  for (const izgara of [1, 2] as const) it(`${izgara === 1 ? '5 ft' : '3 ft'}: 20. seviye partiyle üç tur çökmez, kendi silahıyla vurur, yeniden oynatılır`, () => {
    setVarsayilanIzgara(izgara);
    const yer = { mapId: 'col', variantId: 'gunduz' }, rng = seededRng(1), hatalar: string[] = [];
    let s = dispatch(createMapBattle(planParticipants({ party: partyAt(20, 'standart').map((sheet, i) => ({ id: `k${i + 1}`, sheet })), enemies: [],
      sheetEnemies: [{ id: 'b', sheet: HEX }], ...yer }), yer, seededRng(1)), { type: 'start_battle' }, rng, GM_CONTEXT);
    const hex = Object.values(s.state.combatants).find((c) => c.side === 'enemies')!;
    expect(hex.weaponOptions.filter((o) => o.ikiForm)).toHaveLength(2);
    for (let g = 0; g < 1500 && s.state.status === 'active' && s.state.round <= 3; g++) {
      const a = currentActorId(s.state);
      for (let k = 0; k < 12; k++) {
        const nx = dispatch(s, chooseCommand(s.state), rng);
        if (nx.error) { if (a === hex.id) hatalar.push(nx.error); break; }
        s = nx;
        if (currentActorId(s.state) !== a || s.state.status !== 'active') break;
      }
      if (s.state.status === 'active' && currentActorId(s.state) === a) { const nx = dispatch(s, { type: 'end_turn', actorId: a }, rng); if (nx.error) { hatalar.push(nx.error); break; } s = nx; }
    }
    expect(hatalar).toEqual([]);
    const vuruslar = s.events.flatMap((e) => (e.type === 'attack_resolved' && e.actorId === hex.id ? [e.label] : []));
    expect(vuruslar.filter((l) => /Kilitli Kılıç|Açık Zincir/.test(l)).length, vuruslar.join()).toBeGreaterThan(0);
    expect(JSON.stringify(replay(s.events))).toBe(JSON.stringify(s.state));
  }, 1_800_000);
});
