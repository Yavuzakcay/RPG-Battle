/**
 * Görev ALEV-YAYILMA (kural sürümü 115) hızlı regresyonu: yağ/gres/ağ içerebilen dört senaryo (5. seviye standart parti:
 * Kale Baskını, Kanyon Köprüsü, Volkanik Demirhane (yağ/fıçı haritaları), Orman). Sürüm 114 imzası değişiklikten önceki
 * ağacın (ae9267be) altınıyla aynı (eski davranış bozulmadı); 115 imzası çökmesiz, yazdırılır (yayılma değiştirebilir; 2026-11-29
 * ölçümünde dört senaryoda da 115 = 114: standart partinin savaşlarında bitişik yanıcı yüzey oluşmadı).
 * Tohum varsayılan 3 (PowerShell: `$env:ALEV_TOHUM=3; npx vitest run src/sim/alevYayilmaRegresyon.test.ts`).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { playBattle, SCENARIOS, seeded, setupBattle } from './balance';
import type { BattleState } from '../battle/types';

declare const process: { env: Record<string, string | undefined> };
const SEEDS = Number(process.env.ALEV_TOHUM ?? 3);
const LEVEL = 5;
const IDS = ['kale-baskini', 'sefer-kopru', 'sefer-demirhane', 'orman'] as const;
/** Sürüm 114 imzaları, ALEV-YAYILMA'dan önceki ağaçta (ae9267be) ölçüldü. */
const ALTIN: Record<number, Record<string, string>> = {
  3: { 'kale-baskini': 'd77385d9084c', 'sefer-kopru': '7e69ddf4df96', 'sefer-demirhane': '6acb0695766f', orman: 'ebc34d5b1f6b' },
};

afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

function run(id: string, seed: number, ver: number): BattleState {
  setDefaultRuleVersion(ver);
  const s0 = SCENARIOS.find((x) => x.id === id);
  if (!s0) throw new Error(`senaryo yok: ${id}`);
  const rng = seeded(seed);
  return playBattle(setupBattle(s0, rng, LEVEL), rng, 20);
}
/** FNV-1a (iki 32 bit tohum) → 12 onaltılık hane. */
function hash(text: string): string {
  let a = 0x811c9dc5, b = 0x01000193 ^ 0x5bd1e995;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    a = Math.imul(a ^ ch, 0x01000193) >>> 0;
    b = Math.imul(b ^ ch, 0x01000193) >>> 0;
  }
  return (a.toString(16).padStart(8, '0') + b.toString(16).padStart(8, '0')).slice(0, 12);
}
function signature(id: string, seeds: number, ver: number): { sig: string; wins: number } {
  let text = '';
  let wins = 0;
  for (let seed = 1; seed <= seeds; seed++) {
    const end = run(id, seed, ver);
    if (end.winner === 'party') wins++;
    const cs = Object.values(end.combatants).map((c) => `${c.id}:${c.hp}:${c.life}:${c.pos ? `${c.pos.col},${c.pos.row}` : '-'}:${c.altitudeFt ?? 0}`).sort();
    const zs = (end.map?.zones ?? []).map((z) => `${z.id}:${z.hexes.length}`).sort();
    text += `${end.status}|${end.winner ?? ''}|${end.round}|${cs.join(';')}|${zs.join(';')}\n`;
  }
  return { sig: hash(text), wins };
}

describe('ALEV-YAYILMA regresyon: sürüm 114 altınla aynı; 115 çökmesiz', () => {
  for (const id of IDS) {
    it(`${id}: ${SEEDS} tohum`, () => {
      const gold = ALTIN[SEEDS]?.[id];
      const v114 = signature(id, SEEDS, 114);
      console.log(`ALEV_IMZA ${id} ${SEEDS} 114 ${v114.sig} zafer ${v114.wins}/${SEEDS}`);
      if (gold) expect(v114.sig, `${id} 114`).toBe(gold);
      if (CURRENT_RULES >= 115) {
        const v115 = signature(id, SEEDS, 115);
        console.log(`ALEV_IMZA ${id} ${SEEDS} 115 ${v115.sig} zafer ${v115.wins}/${SEEDS}`);
        expect(v115.sig).toMatch(/^[0-9a-f]{12}$/);
      }
    }, 1_800_000);
  }
});
