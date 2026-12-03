/**
 * Görev MONSTER-BOSS-DENGE (kural sürümü 120) regresyon imzası: `data/sim-boss.json` satırının Kolay listesi (boss tek başına),
 * satırın senaryosu ve seviyesi, `k18-fighter` partisi, verilen tohum ve kural sürümü; sonuç (can, yaşam, konum, irtifa) özeti.
 * Satırda olmayan kimlik (yeni Kadim evre) için `seviye` ve `senaryo` verilir.
 */
import data from '../../data/sim-boss.json';
import { setDefaultRuleVersion } from '../battle/create';
import { hash12 } from './mc3EskiYeni';
import { playBattle, SCENARIOS, seeded, setPartyKind, setupBattle } from './balance';

type Row = { id: string; senaryo: string; seviye: number; kolay: Record<string, number> };
const ROWS = data.bosslar as unknown as Row[];

export function bossDengeSig(id: string, seed: number, ver: number, at?: { seviye: number; senaryo: string }): string {
  const row = ROWS.find((r) => r.id === id);
  const seviye = at?.seviye ?? row?.seviye;
  const senaryo = at?.senaryo ?? row?.senaryo;
  if (!seviye || !senaryo) throw new Error(`satır yok: ${id}`);
  const base = SCENARIOS.find((s) => s.id === senaryo)!;
  setDefaultRuleVersion(ver);
  setPartyKind('k18-fighter');
  const s = { ...base, byLevel: { ...base.byLevel, [seviye]: { [id]: 1 } } };
  const rng = seeded(seed);
  const end = playBattle(setupBattle(s, rng, seviye), rng, 20);
  const cs = Object.values(end.combatants).map((c) => `${c.id}:${c.hp}:${c.life}:${c.pos ? `${c.pos.col},${c.pos.row}` : '-'}:${c.altitudeFt ?? 0}`).sort();
  return hash12(`${end.status}|${end.winner ?? ''}|${end.round}|${cs.join(';')}`);
}

/** Altın imzaların satırları: altın alındığı andaki (Bölüm 1 öncesi) sim-boss seviyesi ve senaryosu sabit (değişecek kayıtlar + değişmeyen Sv.1). */
export const BOSS_DENGE_SATIRLARI: Record<string, { seviye: number; senaryo: string }> = {
  cimbombom: { seviye: 20, senaryo: 'volkan' }, stormer: { seviye: 20, senaryo: 'k29-dag-kayalik' }, wolfgang: { seviye: 20, senaryo: 'k29-buzul-kayalik' },
  cimbom: { seviye: 9, senaryo: 'volkan' }, kongilla: { seviye: 9, senaryo: 'k29-dag-karakol' }, cim: { seviye: 3, senaryo: 'volkan' },
};
export const BOSS_DENGE_SATIRLAR = Object.keys(BOSS_DENGE_SATIRLARI);
/** Mücevher ejderhaları: sim-boss'ta satırı yoktu; sabit seviye ve senaryo. */
export const BOSS_DENGE_MUCEVHER: Record<string, { seviye: number; senaryo: string }> = {
  sigmlet: { seviye: 5, senaryo: 'k29-dag-kayalik' },
  omegyr: { seviye: 10, senaryo: 'k29-dag-kayalik' },
  alphadrake: { seviye: 15, senaryo: 'k29-dag-kayalik' },
  gammadrake: { seviye: 15, senaryo: 'k29-dag-kayalik' },
};
