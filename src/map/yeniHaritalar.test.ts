/**
 * ESKI-HARITA PR-2: düz serilen Taht Salonu ve beş yeni v2 harita (Dağ Etekleri Arenası, Hazine Odası, Hisar, Hendekli Kale,
 * Vaat Edilen Bahçe). Ad ve açıklama iki dilde, ses, sim senaryosu, görsel dosyası; kalelerin gece kapısı kapalıyken geçit yok.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import ses from '../../data/ses.json';
import senaryolar from '../../data/sim-senaryolar.json';
import { combatantFromMonster, combatantFromSheet, applyEvents, type BattleState } from '../battle';
import { executeGateGmOpen, gateState } from '../battle/kaleKapi';
import { moveCostFn } from '../battle/movement';
import { speedHexes } from '../battle/reduce';
import { createMapBattle } from '../app/setup';
import { getMonster } from '../data';
import { MONSTER_ENVS, fitsMap } from '../data/monsterEnv';
import { STRINGS_TR } from '../i18n/strings';
import { en } from '../i18n/strings.en';
import { seededRng as seeded } from '../rules/dice';
import { hexKey, neighbors, type Offset } from '../rules/hex';
import { demoCharacters } from '../screens/fixtures';
import { getMap, haritaOf, pickerVisible, setVarsayilanIzgara } from './maps';

const YENI = ['dag-arena', 'volkan-hazine', 'kale-esas-kare', 'kale-esas-altigen', 'malek-teklif'];
const GORSELLER = new Set(Object.keys(import.meta.glob('../../public/maps/*/*.webp')).map((p) => p.replace('../../public/', '')));

beforeAll(() => { setVarsayilanIzgara(2); });
afterAll(() => setVarsayilanIzgara(1));

const kur = (mapId: string, variantId: string): BattleState => createMapBattle([
  combatantFromSheet(demoCharacters()[0]!.sheet, { id: 'p0', ownerId: 'o0' }), combatantFromMonster(getMonster('goblin-warrior'), { id: 'd0' }),
], { mapId, variantId } as Parameters<typeof createMapBattle>[1], seeded(7)).state;
/** Partinin başlangıcından yürünen altıgenler (yalnız kendisi haritada). */
function yurunen(s: BattleState): Set<string> {
  const ben = s.combatants.p0!, tek: BattleState = { ...s, combatants: { p0: ben } };
  const cost = moveCostFn(tek, ben), azami = speedHexes(ben, tek), grid = haritaOf(s.map!)!.size;
  const gorulen = new Set([hexKey(ben.pos!)]), kuyruk: Offset[] = [ben.pos!];
  while (kuyruk.length) {
    const h = kuyruk.shift()!;
    for (const n of neighbors(h, grid)) {
      const adim = cost(n, h);
      if (adim === null || adim > azami || gorulen.has(hexKey(n))) continue;
      gorulen.add(hexKey(n)); kuyruk.push(n);
    }
  }
  return gorulen;
}

describe('ESKI-HARITA PR-2: yeni haritalar', () => {
  it.each(YENI)('%s: seçicide, 3 ft; ad ve açıklama TR + EN; ses, senaryo, canavar ve görsel var', (id) => {
    const m = getMap(id);
    expect([m.id, pickerVisible(m), m.izgara, m.hexFeet]).toEqual([id, true, 2, 3]);
    expect(STRINGS_TR.gm.mapInfo[id]?.name).toBe(m.name);
    expect(STRINGS_TR.gm.mapInfo[id]?.desc && en.gm.mapInfo[id]?.name && en.gm.mapInfo[id]?.desc).toBeTruthy();
    expect(MONSTER_ENVS.filter((e) => fitsMap(e.id, id)).length).toBeGreaterThan(30);
    expect(senaryolar.scenarios.some((s) => s.map?.mapId === id)).toBe(true);
    for (const v of m.variants) {
      expect((ses.maps as Record<string, Record<string, unknown>>)[id]?.[v.id], `${id}/${v.id}`).toBeTruthy();
      expect(GORSELLER.has(v.image!), v.image).toBe(true);
    }
  });

  it('Dağ Etekleri Arenası seyircili; Taht Salonu bütün görsele düz serili, kürsü yüksek', () => {
    expect(getMap('dag-arena').variants[0]).toMatchObject({ seyirci: 'dag-arena' });
    const t = getMap('kale-taht-salonu');
    expect([t.size.cols, t.size.rows]).toEqual([42, 20]);
    // Basamak 1, taht kürsüsü 2, sol merdivenin sahanlığı 3.
    expect([...new Set(t.heights!.flat())].sort()).toEqual([0, 1, 2, 3]);
  });

  it.each([['kale-esas-kare', 2], ['kale-esas-altigen', 1]] as const)('%s: gece kapısı kapalıyken içeri yürünmez, Game Master açınca yürünür', (id, kademe) => {
    const s = kur(id, 'gece-kapi'), hedef = getMap(id, { variantId: 'gece-kapi' }).oneriHedef!.goals.list[0] as { hexes?: Offset[] };
    const icerde = (x: BattleState) => { const y = yurunen(x); return hedef.hexes!.filter((h) => y.has(hexKey(h))).length; };
    expect(gateState(s).stage).toBe(kademe);
    expect(icerde(s)).toBe(0);
    const r = executeGateGmOpen(s, 4, true, seeded(1));
    if (!r.ok) throw new Error(r.error);
    expect(icerde(applyEvents(s, r.events))).toBeGreaterThan(0);
    for (const g of Object.values((s.map!.kapiKurali ?? getMap(id, { variantId: 'gece-kapi' }).variants.find((v) => v.id === 'gece-kapi')!.rules!.find((k) => k.id === 'kapiGecidi') as { gorseller?: Record<string, string> }).gorseller!)) {
      expect(GORSELLER.has(g), g).toBe(true);
    }
    // Öteki varyantlarda kapı açık: kural ve nesne yok.
    for (const v of ['gunduz', 'gece']) expect(icerde(kur(id, v)), v).toBeGreaterThan(0);
  });
});
