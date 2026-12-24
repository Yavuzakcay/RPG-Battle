/**
 * Görev NESNE-GORUNUM: v2 haritada hiçbir nesne lavda, uçurumda ya da duvar/engel altıgeninde başlamaz. Zemini kendisi olan türler
 * hariç (`KENDI_ZEMINI`: altıgeni engel yapan zaten nesne). Haritanın kendi nesneleri ve önerilen hedefin nesneleri birlikte.
 * v1 haritalar bu görevde değişmedi (v1 Mielikki Gölü geçit sandığı duvar harfinde duruyor), burada denetlenmez.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createMapBattle } from '../app/setup';
import { mk } from '../battle/fixtures';
import { objectHexes } from '../battle/objectData';
import type { ObjectKind } from '../battle/types';
import { hexKey } from '../rules/hex';
import { getMap, setVarsayilanIzgara, V2_FILES } from './maps';
import { isStandable, terrainOf } from './terrain';

/** Kapı duvarın içinde, çatlak duvar ve donmuş şelale duvarın kendisi; heykel gözü heykelin, ağaç gövdenin, çadır çadırın üstünde. */
const KENDI_ZEMINI: ReadonlySet<ObjectKind> = new Set<ObjectKind>([
  'door', 'gate', 'gate_door', 'gate_portcullis', 'gate_bridge', 'gate_chain', 'crackedWall', 'frozenFall', 'statueEye', 'tent', 'tree', 'bridge']);
const V2 = Object.values(V2_FILES).map((m) => m.id).sort().map((id) => getMap(id, { izgara: 2 }));

beforeAll(() => setVarsayilanIzgara(2));
afterAll(() => setVarsayilanIzgara(1));

describe('v2 nesnelerin yeri', () => {
  it('nesne lavda, uçurumda ya da duvarda başlamaz (her varyantın zemininde)', () => {
    const kotu: string[] = [];
    let n = 0;
    for (const m of V2) for (const v of m.variants) {
      const tiles = v.tiles ?? m.tiles;
      for (const o of [...m.objects, ...(v.objects ?? []).map((o) => ({ ...o, at: { col: o.at[0] - 1, row: o.at[1] - 1 } })), ...(m.oneriHedef?.nesneler ?? [])]) {
        if (KENDI_ZEMINI.has(o.kind as ObjectKind)) continue;
        n++;
        const t = terrainOf(tiles[o.at.row]![o.at.col]!);
        if (!isStandable(t)) kotu.push(`${m.id}/${v.id} ${o.kind} [${o.at.col + 1},${o.at.row + 1}] ${t.char}`);
      }
    }
    expect(kotu).toEqual([]);
    expect(n).toBeGreaterThan(40);
  });
  it('iki nesne aynı altıgende başlamaz', () => {
    for (const m of V2) {
      const k = m.objects.flatMap((o) => objectHexes(o as never).map(hexKey));
      expect(new Set(k).size, m.id).toBe(k.length);
    }
  });
  it('taşınan üç barut fıçısı: lavın dibinde değil, savaş başında yerinde', () => {
    for (const [mapId, at] of [['isinlanma-salonu', { col: 26, row: 8 }], ['kanyon-koprusu', { col: 28, row: 8 }], ['volkanik-demirhane', { col: 30, row: 9 }]] as const) {
      const m = getMap(mapId, { izgara: 2 });
      const s = createMapBattle([mk('A', { ownerId: 'p1' })], { mapId, variantId: m.variants[0]!.id, mirrored: false }, () => 0.5).state;
      expect(s.map!.objects!.filter((o) => o.kind === 'powderKeg').map((o) => o.at), mapId).toContainEqual(at);
      const t = terrainOf(m.tiles[at.row]![at.col]!);
      expect(t.hazard, mapId).toBeFalsy();
    }
  });
});
