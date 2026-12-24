/**
 * Görev NESNE-GORUNUM: v2 haritada hiçbir nesne lavda, uçurumda ya da duvar/engel altıgeninde başlamaz. Zemini kendisi olan türler
 * hariç (`KENDI_ZEMINI`: altıgeni engel yapan zaten nesne). Haritanın kendi nesneleri ve önerilen hedefin nesneleri birlikte.
 * v1 haritalar bu görevde değişmedi (v1 Mielikki Gölü geçit sandığı duvar harfinde duruyor), burada denetlenmez.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createMapBattle } from '../app/setup';
import { mk } from '../battle/fixtures';
import { objectHexes } from '../battle/objectData';
import { brazierLights } from '../battle/wilds';
import type { ObjectKind } from '../battle/types';
import { hexKey } from '../rules/hex';
import { ulasilan } from './izgara/gecit';
import { getMap, setVarsayilanIzgara, V2_FILES, type RawMap } from './maps';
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
  // Kullanıcı kararı (2026-12-24): çiziminden kayan altı nesne kendi çiziminin altıgeninde, ikisi sütundan ve ağaçtan açık zeminde.
  const TASINAN: [string, string, number, number][] = [
    ['derinlikler-lav-salonu', 'brazier', 29, 8], ['derinlikler-lav-salonu', 'brazier', 32, 7], ['derinlikler-lav-salonu', 'brazier', 29, 11], ['derinlikler-lav-salonu', 'brazier', 33, 11],
    ['buzul-tapinak', 'brazier', 22, 11], ['batak-kamp', 'cauldron', 32, 6], ['derinlikler-magara-karakol', 'brazier', 40, 6], ['batak-kale', 'bonePile', 24, 5]];
  it('taşınan sekiz nesne yeni yerinde ve geçişi kapatmıyor', () => {
    for (const [mapId, kind, col, row] of TASINAN) {
      const ham = Object.values(V2_FILES).find((m) => m.id === mapId) as RawMap;
      expect(ham.objects!.filter((o) => o.kind === kind).map((o) => o.at), mapId).toContainEqual([col, row]);
      // Nesnenin altıgeni duvar sayılınca ulaşılan alandan yalnız o altıgen eksilir; Medium gövdede en çok iki köşe daha.
      const dolu = { ...ham, tiles: ham.tiles.map((s, r) => (r === row - 1 ? `${s.slice(0, col - 1)}#${s.slice(col)}` : s)) };
      expect(ulasilan(ham, 'T').size - ulasilan(dolu, 'T').size, `${mapId} ${col},${row} tek altıgen`).toBe(1);
      expect(ulasilan(ham, 'M').size - ulasilan(dolu, 'M').size, `${mapId} ${col},${row} Medium`).toBeLessThanOrEqual(3);
    }
  });
  it('Buz Tapınağı mangalının ışığı nesneyle birlikte taşındı', () => {
    const s = createMapBattle([mk('A', { ownerId: 'p1' })], { mapId: 'buzul-tapinak', variantId: 'gece', mirrored: false }, () => 0.5).state;
    const isik = brazierLights(s).map((b) => b.at);
    expect(isik).toContainEqual({ col: 21, row: 10 });
    expect(isik).not.toContainEqual({ col: 20, row: 10 });
  });
});
