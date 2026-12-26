/**
 * HARITA-HEDEF: seçicide görünen her haritanın hedefi ya da önerilen hedefi (`oneriHedef`) var; her öneri iki ızgarada (5 ft ve 3 ft)
 * ve bütün varyantlarda parti başlangıcından yürüyerek ulaşılabilir, motorla gerçekten tamamlanır; seçilmedikçe savaşa girmez.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createMapBattle } from '../app/setup';
import { applyEvents, combatantFromMonster, combatantFromSheet, execute, type BattleState, type Combatant } from '../battle';
import { bodyAt } from '../battle/body';
import { executeGateGmOpen, gateRule } from '../battle/kaleKapi';
import { goalOutcome, goalsFromData, leafGoals } from '../battle/goals';
import { bodyFitProblem, moveCostFn } from '../battle/movement';
import { objectAttackCommand } from '../battle/objects';
import { OBJECTS } from '../battle/objectData';
import type { Goal } from '../battle/types';
import { getMonster } from '../data';
import { seededRng as seeded } from '../rules/dice';
import { hexKey, neighbors, type Offset } from '../rules/hex';
import { speedHexes } from '../battle/reduce';
import { demoCharacters } from '../screens/fixtures';
import { getMap, haritaOf, maps, setVarsayilanIzgara, type BattleMap } from './maps';

const PARTI = 6;
const oyuncu = { playerId: 'o0', isGm: false };
const kisi = demoCharacters()[0]!.sheet;
const ekip = (): Combatant[] => [
  ...Array.from({ length: PARTI }, (_, i) => combatantFromSheet(kisi, { id: `p${i}`, ownerId: `o${i}` })),
  combatantFromMonster(getMonster('goblin-warrior'), { id: 'd0' }),
];
const kur = (m: BattleMap, variantId: string, secili: boolean): BattleState => createMapBattle(ekip(), {
  mapId: m.id, variantId,
  ...(secili ? { goals: goalsFromData(m.oneriHedef!.goals)!, options: m.oneriHedef!.secenekler ?? [], ekNesneler: m.oneriHedef!.nesneler } : {}),
} as Parameters<typeof createMapBattle>[1], seeded(7)).state;

/** Kapısı kapalı başlayan kale varyantı (`kapiGecidi`): hedefin yolu kapı ve köprü açıldıktan sonra aranır. */
const kaleAcik = (s: BattleState): BattleState => {
  if (!gateRule(s)) return s;
  const r = executeGateGmOpen(s, 4, true, seeded(1));
  if (!r.ok) throw new Error(r.error);
  return applyEvents(s, r.events);
};
const kapiAcik = (s: BattleState): BattleState => ({ ...s, map: { ...s.map!, objects: (s.map!.objects ?? []).map((o) => (OBJECTS[o.kind].door ? { ...o, state: 'open' as const } : o)) } });
/** Partinin bütün başlangıç yerlerinden yürünen altıgenler → başlangıçtan en kısa yol (altıgen maliyeti). */
function yurunen(s: BattleState): Map<string, number> {
  const parti = Object.values(s.combatants).filter((c) => c.side === 'party' && !c.civilian);
  const ben = parti[0]!;
  // Kapılar oyunda elle, kolla ya da kırılarak açılır: yol açık kapıyla aranır (`kapiAcik`).
  const tek: BattleState = { ...kapiAcik(s), combatants: { [ben.id]: ben } };
  const grid = haritaOf(s.map!)!.size, cost = moveCostFn(tek, ben), azami = speedHexes(ben, tek);
  const en = new Map<string, number>(parti.map((c) => [hexKey(c.pos!), 0]));
  const kuyruk: Offset[] = parti.map((c) => c.pos!);
  while (kuyruk.length) {
    const h = kuyruk.shift()!, d = en.get(hexKey(h))!;
    for (const n of neighbors(h, grid)) {
      const adim = cost(n, h);
      if (adim === null || adim > azami || d + adim >= (en.get(hexKey(n)) ?? Infinity)) continue;
      en.set(hexKey(n), d + adim);
      kuyruk.push(n);
    }
  }
  return en;
}
/** Çapa altıgeni hedefte, gövdeler çakışmadan kaç üye durabilir. */
function siganUye(s: BattleState, hexes: readonly Offset[], yol: ReadonlyMap<string, number>): number {
  const ben = Object.values(s.combatants).find((c) => c.side === 'party')!;
  const tek: BattleState = { ...kapiAcik(s), combatants: { [ben.id]: ben } };
  const dolu = new Set<string>();
  let n = 0;
  for (const h of [...hexes].sort((a, b) => a.row - b.row || a.col - b.col)) {
    const g = bodyAt(s, ben, h).map(hexKey);
    if (!yol.has(hexKey(h)) || g.some((k) => dolu.has(k)) || bodyFitProblem(tek, ben, h)) continue;
    g.forEach((k) => dolu.add(k));
    n++;
  }
  return n;
}
/** Oyuncuyu verilen altıgene koyup sırayı ona verir. */
const koy = (s: BattleState, at: Offset): BattleState => ({
  ...kapiAcik(s), status: 'active', turnIndex: s.order.indexOf('p0'), round: 1,
  combatants: { ...Object.fromEntries(Object.entries(s.combatants).filter(([id]) => id === 'p0' || id === 'd0')), p0: { ...s.combatants.p0!, pos: at, movementLeft: 99 } as Combatant },
});
const yanindakiler = (s: BattleState, at: Offset, yol: ReadonlyMap<string, number>): Offset[] =>
  neighbors(at, haritaOf(s.map!)!.size).flatMap((n) => [n, ...neighbors(n, haritaOf(s.map!)!.size)]).concat([at]).filter((h) => yol.has(hexKey(h)));

// Liste 3 ft kaydından: v1'i olmayan yeni haritalar yalnız orada.
setVarsayilanIzgara(2);
const hepsi = [...maps];
setVarsayilanIzgara(1);
const acik = hepsi.filter((m) => !m.gizli);
/** ESKI-HARITA: seçiciden kalkan 5 ft haritaların önerisi veride kalır (kayıtlı oda taslağı açar); onlar da denetlenir. */
const ESKI_ONERILI = ['bataklik', 'beyaz-sehir-dis-kapi', 'dag', 'dungeon', 'kasaba-lagim', 'magara'];
const onerili = hepsi.filter((m) => m.oneriHedef);

/** Hedefin denetimi: sorun metinleri (boş = tamamlanabilir). */
function sorunlar(s: BattleState, g: Goal, yol: ReadonlyMap<string, number>): string[] {
  const out: string[] = [];
  if (g.kind === 'reach' || g.kind === 'retrieve') {
    const n = siganUye(s, g.hexes ?? [], yol);
    if (n < (g.who === 'all' ? PARTI : 1)) out.push(`${g.kind}: hedefte ${n} üye durabiliyor`);
  }
  if (g.kind === 'retrieve' || g.kind === 'destroy') {
    const o = s.map!.objects?.find((x) => x.id === g.objectId);
    if (!o) return [...out, `${g.objectId}: nesne yok`];
    const yerler = yanindakiler(s, o.at, yol);
    if (!yerler.length) return [...out, `${g.objectId}: yanına varılamıyor`];
    if (g.kind === 'retrieve') {
      const neden = execute(koy(s, yerler[0]!), { type: 'object_use', actorId: 'p0', objectId: o.id, action: 'take' }, oyuncu, seeded(3));
      const alan = yerler.map((h) => execute(koy(s, h), { type: 'object_use', actorId: 'p0', objectId: o.id, action: 'take' }, oyuncu, seeded(3))).find((r) => r.ok);
      if (!alan?.ok) return [...out, `${g.objectId}: alınamıyor (${neden.ok ? '' : neden.error})`];
      const elde = applyEvents(koy(s, yerler[0]!), alan.events);
      if (!elde.map!.objects?.some((x) => x.id === o.id && x.carriedBy === 'p0')) out.push(`${g.objectId}: taşınmıyor`);
      const cikis = (g.hexes ?? []).find((h) => yol.has(hexKey(h)));
      if (cikis && goalOutcome({ ...koy(elde, cikis), goals: { mode: 'all', list: [g] } }) !== 'party') out.push(`${g.objectId}: çıkışta tamamlanmıyor`);
    } else {
      let bitti = false;
      const neden = new Set<string>();
      for (const h of yerler) {
        let t = koy(s, h);
        const komut = objectAttackCommand(t.combatants.p0!, o, t);
        const ilk = komut ? execute(t, komut, oyuncu, seeded(1)) : null;
        if (!komut || !ilk?.ok) { neden.add(ilk && !ilk.ok ? ilk.error : 'menzil dışında'); continue; }
        for (let i = 0; i < 400 && !bitti; i++) {
          const r = execute(t, komut, oyuncu, seeded(i + 1));
          if (!r.ok) { out.push(r.error); break; }
          // Her vuruş taze eylemle (kaç turda yıkıldığı ölçülmez, yıkılabildiği denetlenir).
          t = { ...koy(s, h), map: applyEvents(t, r.events).map! };
          bitti = !t.map!.objects?.some((x) => x.id === o.id);
        }
        break;
      }
      if (!bitti) out.push(`${g.objectId}: silahla yok edilemiyor (${[...neden].join(' / ')})`);
    }
  }
  return out;
}

describe('HARITA-HEDEF: veri', () => {
  it('görünen her haritanın hedefi ya da önerisi var, gizli haritada öneri yalnız ESKI-HARITA\'da kalkanlarda', () => {
    expect(acik.filter((m) => !m.goals && !m.oneriHedef).map((m) => m.id)).toEqual([]);
    expect(hepsi.filter((m) => m.gizli && m.oneriHedef).map((m) => m.id).sort()).toEqual(ESKI_ONERILI);
    expect(acik.filter((m) => m.goals && m.oneriHedef).map((m) => m.id)).toEqual([]);
    expect(onerili).toHaveLength(52);
  });
  it('hepsi aynı tür değil: yedi türün altısı kullanılıyor, hiçbiri yarıyı geçmiyor', () => {
    const say: Record<string, number> = {};
    for (const m of onerili) for (const g of m.oneriHedef!.goals.list) say[g.kind] = (say[g.kind] ?? 0) + 1;
    expect(Object.keys(say).length).toBeGreaterThanOrEqual(6);
    expect(Math.max(...Object.values(say))).toBeLessThan(onerili.length / 2);
  });
  it.each(onerili.map((m) => [m.id, m] as const))('%s: iki dilde adı var, nesne türleri ve altıgenler geçerli', (_id, m) => {
    const o = m.oneriHedef!;
    expect(o.ad.tr.length > 3 && o.ad.en.length > 3 && o.ad.tr !== o.ad.en).toBe(true);
    for (const n of o.nesneler) expect(OBJECTS[n.kind as keyof typeof OBJECTS], n.kind).toBeTruthy();
    const ids = new Set(m.objects.map((x) => x.id));
    expect(o.nesneler.filter((n) => ids.has(n.id))).toEqual([]);
    for (const g of leafGoals(goalsFromData(o.goals)!.list)) for (const h of g.hexes ?? []) {
      expect(h.col >= 0 && h.row >= 0 && h.col < m.size.cols && h.row < m.size.rows).toBe(true);
    }
  });
});

describe('HARITA-HEDEF: önerilen hedefe ulaşılır', () => {
  describe.each([1, 2] as const)('ızgara %i', (izgara) => {
    beforeAll(() => setVarsayilanIzgara(izgara));
    afterAll(() => setVarsayilanIzgara(1));
    it.each(onerili.map((m) => m.id))('%s', (id) => {
      const kayit = getMap(id);
      for (const v of kayit.variants) {
        const m = getMap(id, { variantId: v.id });
        const s = kaleAcik(kur(m, v.id, true));
        const yol = yurunen(s);
        const g = goalsFromData(m.oneriHedef!.goals)!;
        // VEYA: her seçenek tek başına tamamlanabilir.
        expect(leafGoals(g.list).flatMap((x) => sorunlar(s, x, yol)), `${id}/${v.id}`).toEqual([]);
        expect(goalOutcome(s), `${id}/${v.id}: savaş başında bitmemiş`).toBeNull();
        const sure = g.fail?.find((f) => f.kind === 'rounds')?.rounds;
        const hedef = g.list.find((x) => x.kind === 'reach');
        if (sure && hedef) {
          const enYakin = Math.min(...hedef.hexes!.map((h) => yol.get(hexKey(h)) ?? Infinity));
          expect(enYakin / speedHexes(s.combatants.p0!, s), `${id}/${v.id}: ${sure} tur yeter`).toBeLessThanOrEqual(sure - 2);
        }
      }
    });
  });
});

describe('AKIN-20: haritanın Akın görevleri', () => {
  beforeAll(() => setVarsayilanIzgara(2));
  afterAll(() => setVarsayilanIzgara(1));
  const gorevli = hepsi.filter((m) => m.gorevler);
  it('görevleri olan haritalar yalnız v2 kaydında; adlar iki dilde ve haritada tek', () => {
    expect(gorevli.length).toBeGreaterThan(30);
    for (const m of gorevli) {
      const adlar = [...Object.values(m.gorevler!), ...(m.oneriHedef ? [m.oneriHedef] : [])].map((g) => g.ad);
      for (const a of adlar) expect(a.tr.length > 3 && a.en.length > 3 && a.tr !== a.en, `${m.id} ${a.tr}`).toBe(true);
      expect(new Set(adlar.map((a) => a.tr)).size, m.id).toBe(adlar.length);
    }
  });
  it.each(gorevli.map((m) => m.id))('%s: her görev bütün varyantlarda ulaşılır ve tamamlanır, savaş başında bitmemiş', (id) => {
    for (const v of getMap(id).variants) for (const [ad, o] of Object.entries(getMap(id, { variantId: v.id }).gorevler!)) {
      const g = goalsFromData(o.goals)!;
      const s = kaleAcik(createMapBattle(ekip(), { mapId: id, variantId: v.id, goals: g, options: o.secenekler ?? [], ekNesneler: o.nesneler }, seeded(7)).state);
      expect(leafGoals(g.list).flatMap((x) => sorunlar(s, x, yurunen(s))), `${id}/${v.id}/${ad}`).toEqual([]);
      expect(goalOutcome(s), `${id}/${v.id}/${ad}`).toBeNull();
    }
  });
});

describe('HARITA-HEDEF: varsayılan değişmez', () => {
  it.each(onerili.map((m) => [m.id, m] as const))('%s: seçilmeyen öneri savaşın başlangıç durumunda yok', (_id, m) => {
    const s = kur(m, m.variants[0]!.id, false);
    expect(s.goals).toBeUndefined();
    const ek = new Set(m.oneriHedef!.nesneler.map((n) => n.id));
    expect((s.map!.objects ?? []).filter((o) => ek.has(o.id))).toEqual([]);
    expect(JSON.stringify(s)).not.toContain('oneriHedef');
  });
});
