/** Görev HAZIR-SAVAS: Akın tablosundaki savaşın Game Master kurulumuna çevrilmesi (liste, ölçek, görev, sığma). */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { loadMonsters, monsters, selectableKatalogMonsters } from '../data';
import { AKIN_BANTLAR, AKINLAR, oynananSavaslar, tabloRotasi, TABLO_ZORLUKLAR } from '../journey/akinTablo';
import { normalizeDraft, oneriTaslagi, resetForMap, resolveDraft, taslakGorevi } from '../oda/hedef';
import { maps, pickerVisible, setVarsayilanIzgara } from '../map/maps';
import { createSession } from '../ui/session';
import { seededRng } from '../rules/dice';
import { durakGorevi, gorevKurulumu } from './akinGorev';
import { gorevKaldi } from './gorevDurumu';
import { hazirSavasi, hazirSecimi, hazirVar, siganListe } from './hazirSavas';
import { kadroHayvanlari } from './kadro';
import { createMapBattle, planParticipants, planProblems } from './setup';
import { kagitBosslar } from './sheetFoe';
import { demoCharacters } from '../screens/fixtures';

beforeAll(async () => { await loadMonsters(); setVarsayilanIzgara(2); });
afterAll(() => setVarsayilanIzgara(1));
const hucreler = AKIN_BANTLAR.flatMap((_, i) => TABLO_ZORLUKLAR.map((z) => [i + 1, z] as const));

describe('HAZIR-SAVAS veri', () => {
  it('seçicideki her haritada ya her bant ve zorlukta tek savaş var ya hiç yok; tabloda olmayanlar yalnız Malek haritaları ve Işınlanma Salonu', () => {
    const gorunen = maps.filter((m) => pickerVisible(m));
    for (const m of gorunen) expect(hucreler.filter(([b, z]) => hazirSavasi(m.id, b, z, [])).length, m.id).toBe(hazirVar(m.id) ? 20 : 0);
    const yok = gorunen.filter((m) => !hazirVar(m.id)).map((m) => m.id);
    // Işınlanma Salonu: Akın'a girmez (kullanıcı kararı, UNUTULANLAR-1 PR 3).
    expect(yok.filter((id) => !id.startsWith('malek-'))).toEqual(['derinlikler-isinlanma-salonu']);
    expect(yok.length).toBe(9);
    for (const a of AKINLAR) for (const s of oynananSavaslar(a)) expect(a.savaslar.filter((x) => x.harita === s.harita).length).toBe(1);
  });
  it('liste ve can Akın\'ınkiyle aynı ölçekte; parti yokken tablodaki liste', () => {
    for (const levels of [[5, 5, 5, 5], [1], [20, 20, 19, 18, 20, 20]]) for (const a of AKINLAR.filter((_, i) => i % 7 === 0)) {
      tabloRotasi(a, levels, 1).stops.forEach((d) => {
        const h = hazirSavasi(d.harita!.mapId, a.bant, a.zorluk, levels)!;
        expect([h.akin, h.dusmanlar, h.can], a.ad.tr).toEqual([a, d.enemies, d.can ?? 1]);
      });
    }
    const a = AKINLAR[0]!, s = oynananSavaslar(a)[0]!;
    expect(hazirSavasi(s.harita, a.bant, a.zorluk, [])).toMatchObject({ dusmanlar: s.dusmanlar, can: 1 });
  });
  it('bütün düşmanlar seçicinin sayaçlarına düşer; bossun hayvanı kendi sayacında', () => {
    const bilinen = new Set([...monsters.map((m) => m.id), ...selectableKatalogMonsters().map((m) => m.id), ...kagitBosslar().map((b) => b.id), ...kadroHayvanlari(monsters).map((h) => h.key)]);
    let hayvan = 0;
    for (const a of AKINLAR) for (const s of oynananSavaslar(a)) {
      const { canavar, kagit } = hazirSecimi(hazirSavasi(s.harita, a.bant, a.zorluk, [])!.dusmanlar);
      for (const id of [...Object.keys(canavar), ...Object.keys(kagit)]) { expect(bilinen.has(id), id).toBe(true); if (id.startsWith('hayvan:')) hayvan++; }
      expect(Object.values({ ...canavar, ...kagit }).reduce((x, y) => x + y, 0)).toBe(Object.values(s.dusmanlar).reduce((x, y) => x + y, 0));
    }
    expect(hayvan).toBeGreaterThan(0);
  });
  it('sığmayan listede yardımcı eksilir, en güçlüsü kalır; hiçbiri sığmıyorsa liste aynen', () => {
    const l = { ogre: 1, goblin: 3 };
    expect(siganListe(l, (x) => Object.values(x).reduce((a, b) => a + b, 0) <= 2)).toEqual({ ogre: 1, goblin: 1 });
    expect(siganListe(l, () => false)).toEqual(l);
  });
});

describe('HAZIR-SAVAS kurulum', () => {
  const party = demoCharacters().slice(0, 4).map((c) => ({ id: c.id, sheet: c.sheet }));
  it('can çarpanı yalnız işaretli düşmana uygulanır', () => {
    const m = monsters.find((x) => x.id === 'ogre')!;
    const f = planParticipants({ party, enemies: [{ monster: m, count: 2, can: 1.5 }, { monster: monsters.find((x) => x.id === 'wolf')!, count: 1 }], mapId: 'orman', variantId: 'gunduz' }).filter((c) => c.side === 'enemies');
    expect(f.map((c) => c.maxHp)).toEqual([Math.round(m.hp * 1.5), Math.round(m.hp * 1.5), 11]);
    expect(f[0]!.hp).toBe(f[0]!.maxHp);
  });
  it('görev taslağı Akın\'ın hedefini adıyla taşır; oda kaydında gidip gelir, harita değişince düşer', () => {
    let n = 0;
    for (const a of AKINLAR) for (const s of oynananSavaslar(a)) {
      if (!s.gorev) continue;
      const g = durakGorevi({ harita: { mapId: s.harita, variantId: maps.find((m) => m.id === s.harita)!.variants[0]!.id }, gorev: s.gorev })!;
      const h = gorevKurulumu(g).goals!, d = oneriTaslagi(h, s.harita, { id: s.gorev, ad: g.ad });
      expect(resolveDraft(d), `${s.harita} ${s.gorev}`).toEqual({ goals: h, pending: [] });
      expect(normalizeDraft(JSON.parse(JSON.stringify(d)))).toEqual(d);
      expect(taslakGorevi(d, s.harita)).toBe(s.gorev);
      expect(resetForMap(d, 'baska')).toBeUndefined();
      n++;
    }
    expect(n).toBeGreaterThan(100);
  });
  it('kurulan savaşta görevin adı, nesneleri ve masumları var; plan sorunsuz', () => {
    for (const mapId of ['kale-onu', 'sehir-meydani']) for (const [b, z] of hucreler.filter(([x]) => x === 2)) {
      const h = hazirSavasi(mapId, b, z, party.map((p) => p.sheet.level))!;
      const { canavar, kagit } = hazirSecimi(h.dusmanlar), boss = kagitBosslar();
      const plan = { party, mapId, variantId: maps.find((m) => m.id === mapId)!.variants[0]!.id,
        enemies: Object.entries(canavar).map(([id, count]) => ({ monster: [...monsters, ...selectableKatalogMonsters()].find((m) => m.id === id)!, count, can: h.can })),
        sheetEnemies: Object.entries(kagit).map(([id, count]) => ({ id, sheet: boss.find((x) => x.id === id)!.sheet, count, can: h.can })) };
      expect(planProblems(plan)).toEqual([]);
      const g = durakGorevi({ harita: plan, gorev: h.savas.gorev });
      const s = createMapBattle(planParticipants(plan), { ...plan, ...gorevKurulumu(g) }, seededRng(3)).state;
      expect(s.goals?.ad).toEqual(g?.ad);
      expect(Object.values(s.combatants).filter((c) => c.side === 'enemies').every((c) => c.pos)).toBe(true);
      expect(gorevKaldi(createSession(s, []).state)).toBe(false);
    }
  });
});
