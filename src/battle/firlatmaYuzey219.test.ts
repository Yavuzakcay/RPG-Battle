/**
 * Görev FIRLATMA-YUZEY (kural sürümü 219): fırlatılan silahın isabetle açtığı yüzey 30 ft'ten uzakta da oluşur (Tidecaller Trident,
 * Chained Monolith); 218 ve altı aynen. Tarama: fırlatılan ya da menzilli bütün büyülü silahların isabet güçleri (yüzey, alan
 * hasarı, itme, durum) uzakta yakındakiyle aynı.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { items } from '../data';
import { kusanmaTuru, tabanAdaylari } from '../rules/kusanma';
import type { ReactionRequest } from '../rules/reactionChoice';
import { setDefaultRuleVersion } from './create';
import { FIRLATMA_YUZEY_VERSION } from './firlatmaYuzeySurum';
import { esyaSahnesi, o, vur, zar, type Kahraman, type Zarlar } from './metinKit';
import { CURRENT_RULES } from './ruleVersion';
import type { BattleEvent } from './types';

const V = FIRLATMA_YUZEY_VERSION, ONCE = V - 1;
/** Altıgen 5 ft: 25 ft, 30 ft, 35 ft, 60 ft. */
const MESAFE = [6, 7, 8, 13];
const DUZ = Array.from({ length: 9 }, () => '.'.repeat(24));
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));
const at = (esya: string, silah: string, surum: number, B: number, z: Zarlar = {}) => {
  const id = silah.toLowerCase();
  const r = esyaSahnesi(esya, { cls: 'fighter', silah, sheet: { weaponMasteries: [id] } } as Kahraman, { surum, tiles: DUZ, place: { A: o(1, 3), B: o(B, 3), C: o(1, 5), D: o(B + 1, 3) } });
  const s = vur(r, id, { kurtulma: 1, ...z }, 'B', true);
  if (s.hata) throw new Error(s.hata);
  return r;
};
const alanlar = (r: ReturnType<typeof at>) => (r.state.map!.zones ?? []).map((q) => [q.surface ?? 'çatlak', q.hexes.length]);
const hepsi = (f: (B: number) => unknown) => MESAFE.map(f);

describe('fırlatılan silahın yüzeyi', () => {
  it('Tidecaller Trident: hedefin altıgeninde su, 20/60 ft menzilin tamamında; 218 ve altında yalnız 30 ft içinde', () => {
    const su = (v: number) => hepsi((B) => alanlar(at('tidecaller-trident', 'Trident', v, B)));
    const var_ = [['water', 1]];
    expect(su(V)).toEqual([var_, var_, var_, var_]);
    expect(su(ONCE)).toEqual([var_, var_, [], []]);
    expect(at('tidecaller-trident', 'Trident', V, 13).state.map!.zones![0]!.hexes).toEqual([o(13, 3)]);
  });
  it('Chained Monolith: kritikte ve Prone düşürünce hedefin çevresi (7 altıgen) çatlar, her menzilde', () => {
    const sec = (id: string) => ({ tepki: ((q: ReactionRequest) => (q.options[0]?.choices?.some((x) => x.id === id) ? { option: 'choice', choice: id } : null)) as never });
    const catlak = (v: number, z: Zarlar) => hepsi((B) => alanlar(at('mountain-crushers-chained-monolith', 'Maul', v, B, z)));
    const var_ = [['çatlak', 7]];
    for (const z of [{ saldiri: 20, ...sec('push') }, sec('topple')]) {
      expect(catlak(V, z)).toEqual([var_, var_, var_, var_]);
      expect(catlak(ONCE, z)).toEqual([var_, var_, [], []]);
    }
    expect(catlak(V, sec('push'))).toEqual([[], [], [], []]);
  });
});

describe('tarama: isabetle çalışan güçler 30 ft\'te kesilmez', () => {
  const iz = (e: BattleEvent): string => {
    const x = e as unknown as { type: string; targetId?: string; label?: string; condition?: string; appliedDamage?: number; extra?: Array<{ label: string; applied: number }>; effect?: { name: string }; zone?: { surface?: string; hexes: unknown[] } };
    return JSON.stringify([x.type, x.targetId, x.label, x.condition, x.appliedDamage, x.extra?.map((y) => [y.label, y.applied]), x.effect?.name, x.zone?.surface, x.zone?.hexes.length]);
  };
  it('fırlatılan ve menzilli bütün büyülü silahlar (bumeranglar ve silah aileleri dahil)', () => {
    const fark: string[] = [], bakilan = new Set<string>();
    for (const e of items) {
      if (kusanmaTuru(e) !== 'silah') continue;
      for (const taban of tabanAdaylari(e)) {
        const kur = (B: number) => esyaSahnesi(e.id, { level: 17, sheet: { itemNames: [e.name], weapons: [{ name: taban, esya: e.name }], esyaTaban: { [e.name]: taban }, kusanma: 1, weaponMasteries: ['trident', 'spear', 'javelin', 'handaxe', 'dagger', 'dart'] } } as Kahraman,
          { surum: V, tiles: DUZ, place: { A: o(1, 3), B: o(B, 3), C: o(1, 5), D: o(B + 1, 3) } });
        for (const op of kur(6).c('A').weaponOptions.filter((q) => q.ranged)) {
          for (const saldiri of [14, 20]) {
            const at_ = (B: number) => { const s = kur(B).yap({ type: 'attack', actorId: 'A', targetId: 'B', option: op }, zar({ saldiri })); return s.hata ? null : s.events.map(iz).join('\n'); };
            const yakin = at_(6);
            if (yakin === null) continue;
            bakilan.add(e.id);
            for (const B of [8, 13]) { const uzak = at_(B); if (uzak !== null && uzak !== yakin) fark.push(`${e.id} (${taban}) ${(B - 1) * 5} ft`); }
          }
        }
      }
    }
    expect(fark).toEqual([]);
    expect(bakilan.size).toBeGreaterThan(120);
    for (const id of ['boomerang', 'boomerang-l7', 'homing-forge-hammer', 'tempest-trident', 'roped-harpoon', 'starstone-sling', 'stormbolt-javelin']) expect([id, bakilan.has(id)]).toEqual([id, true]);
  }, 120_000);
});
