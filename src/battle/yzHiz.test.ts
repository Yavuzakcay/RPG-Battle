/**
 * Görev YZ-HIZ: yapay zekânın hız kısayolları (`yzHiz`: erken biten denemeler, aday budama, görüş belleği) kararı değiştirmez.
 * Aynı durumda kısayollu ve kısayolsuz karar birebir aynı; ısıtma durumu ve kararı değiştirmez; hızlı yol/yer aramaları eski
 * tanımlarıyla aynı sonucu verir; oyuncu komutunun ret nedeni aynen kalır.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { createMapBattle, planParticipants } from '../app/setup';
import { kagitSheet } from '../app/sheetFoe';
import { getMonster } from '../data';
import { seededRng } from '../rules/dice';
import { distance, neighbors, type Offset } from '../rules/hex';
import { hexToFt } from '../rules/hexScale';
import { partyAt } from '../sim/balance';
import { contextFor, dispatch, GM_CONTEXT, type Session } from '../ui/session';
import { chooseCommand, yzIsitma } from './ai';
import { iyimserOnizleme, previewCommand } from './ai/preview';
import { airPath, airReach } from './airMove';
import { legendaryOf, legendaryTeleport, type LegendaryAction } from './boss';
import { currentActorId, execute } from './index';
import { activeRules, ruleOf } from './maprules';
import { uzak166 } from './mesafe166';
import { occupantAt, terrainAt } from './movement';
import { globalRule } from './ruleControl';
import type { BattleState, Combatant } from './types';
import { yzHiz } from './yzSuzgec';

afterEach(() => { yzHiz.acik = true; });

type Dusman = { kagit?: string[]; canavar?: string[] };
function basla(d: Dusman, parti: string, seviye: number, tohum: number, mapId = 'col'): Session {
  const cfg = { mapId, variantId: 'gunduz' };
  const plan = planParticipants({ party: partyAt(seviye, parti).map((x, i) => ({ id: `k${i + 1}`, sheet: x })),
    enemies: (d.canavar ?? []).map((id) => ({ monster: getMonster(id)!, count: 1 })),
    sheetEnemies: (d.kagit ?? []).map((id) => ({ id, sheet: kagitSheet(`kagit:${id}`)! })), ...cfg });
  const s = createMapBattle(plan, cfg, seededRng(tohum));
  return dispatch(s, { type: 'start_battle' }, seededRng(tohum), GM_CONTEXT);
}
/** Belleksiz kopya: durum başına önbellekler nesne kimliğine bağlı. */
const kopya = (s: BattleState): BattleState => structuredClone(s);
const karar = (s: BattleState, acik: boolean) => { yzHiz.acik = acik; try { return chooseCommand(kopya(s)); } finally { yzHiz.acik = true; } };
const kim = (s: BattleState): Combatant => s.combatants[currentActorId(s)] as Combatant;

/** Savaşı oynatır; `bak` doğru dediği kararlarda iki yol karşılaştırılır. */
function karsilastir(s0: Session, tohum: number, enCok: number, bak: (c: Combatant) => boolean): string[] {
  let s = s0;
  const rng = seededRng(tohum);
  const gorulen: string[] = [];
  for (let adim = 0; adim < 400 && gorulen.length < enCok && s.state.status === 'active'; adim++) {
    const c = kim(s.state);
    const cmd = karar(s.state, true);
    if (bak(c)) {
      expect(karar(s.state, false), `${c.name} ${s.state.round}. tur`).toEqual(cmd);
      gorulen.push(cmd.type);
    }
    s = dispatch(s, cmd, rng, contextFor(s.state, c.id));
  }
  return gorulen;
}

describe('kısayollu karar = kısayolsuz karar', () => {
  it('Altın Malek (büyücü boss) ve partisi', () => {
    const g = karsilastir(basla({ kagit: ['malek-altin'] }, 'boss-hedef-buyulu', 20, 7), 11, 12, (c) => c.side === 'enemies');
    expect(g).toContain('cast_spell');
  }, 120_000);
  it('büyücü partisi ve canavarlar (9. seviye)', () => {
    const g = karsilastir(basla({ canavar: ['young-red-dragon', 'mage'] }, 'buyucu', 9, 3, 'orman'), 5, 45, () => true);
    expect(new Set(g).size).toBeGreaterThan(3);
  }, 120_000);
  it('gizlenen ve arayan taraflar (YZ-GIZLI): Rogue ve goblinler', () => {
    const g = karsilastir(basla({ canavar: ['goblin-boss', 'goblin-warrior', 'goblin-warrior', 'goblin-minion', 'goblin-minion'] }, 'rogue', 3, 5, 'orman'), 7, 60, () => true);
    expect(g).toContain('hide');
  }, 120_000);
});

/**
 * İyimser önizlemenin "tutmayan kurtarma" kolu zarları yüksek atar: hedefin kurtarma eki (Bless, Bardic Inspiration) de yüksek gelir ve
 * doğal 1'i tutturur. O zaman bu kol en iyi sonuç değildir (düşük zarlı kolda kurtarma tutmaz): aday bırakılmaz, tam önizlenir.
 */
describe('ek zarla tutan kurtarma', () => {
  const kur = (ekler: Combatant['effects']) => {
    const s0 = basla({ canavar: ['berserker'] }, 'k18-cleric', 9, 3).state;
    const d = Object.values(s0.combatants).find((c) => c.monsterId === 'berserker')!;
    const [hedef, arkada, ...uzakta] = Object.values(s0.combatants).filter((c) => c.side === 'party') as [Combatant, Combatant, ...Combatant[]];
    const yer = (c: Combatant, col: number, row: number, p: Partial<Combatant> = {}): [string, Combatant] => [c.id, { ...c, pos: { col, row }, effects: [], ...p }];
    const combatants = { ...s0.combatants, ...Object.fromEntries([
      yer(d, 2, 4), yer(hedef, 1, 3, { ac: 25, saves: { ...hedef.saves, str: 5, dex: 0 }, effects: ekler, concentration: { spell: 'Bless', slotLevel: 1, turn: '1:0' } }),
      yer(arkada, 0, 3, { ac: 25 }), ...uzakta.map((c, i) => yer(c, 14, i, { ac: 25 }))]) };
    return { s: { ...s0, turnIndex: s0.order.indexOf(d.id), combatants } as BattleState, cmd: { type: 'shove' as const, actorId: d.id, targetId: hedef.id, effect: 'push' as const } };
  };
  const bless = (die: string) => ({ id: 'spells:bless', name: 'Bless', sourceId: 'k1', until: 99, dice: { die, sign: 1 as const, on: ['save' as const] } });
  it('hedefin ek zarı doğal 1\'i tutturuyorsa iyimser sınır yok, kararlar aynı', () => {
    const { s, cmd } = kur([bless('2d6')]);
    expect(iyimserOnizleme(s, cmd)).toBeNull();
    expect(karar(s, true)).toEqual(karar(s, false));
  });
  it('ek yokken ve ek en yüksekte de tutturamazken sınır hesaplanır', () => {
    for (const ek of [[], [bless('1d4')]]) {
      const { s, cmd } = kur(ek);
      expect(iyimserOnizleme(s, cmd)?.ok).toBe(true);
      expect(karar(s, true)).toEqual(karar(s, false));
    }
  });
});

/** "Kritik" kolu karşı tarafın saldırısını da kritik yapar: yaralı yaratık fırsat saldırısında yolda düşer, vardığı yerin değeri sayılmaz. */
describe('karşı tarafın saldırısı', () => {
  it('fırsat saldırısı doğuran hücumda iyimser sınır yok, kararlar aynı; kimse vurmuyorken var', () => {
    const s0 = basla({ canavar: ['troll'] }, 'k18-barbarian', 5, 5).state;
    const t = Object.values(s0.combatants).find((c) => c.monsterId === 'troll')!;
    const parti = Object.values(s0.combatants).filter((c) => c.side === 'party');
    for (const yakin of [true, false]) {
      // Yakında: troll iki düşmanın arasında; birinin yanından ayrılıp ötekinin öbür yanına hücum eder.
      const yer = yakin ? [{ col: 5, row: 4 }, { col: 7, row: 5 }] : [];
      const combatants = { ...s0.combatants, [t.id]: { ...t, hp: 15, pos: { col: 6, row: 5 } },
        ...Object.fromEntries(parti.map((c, i) => [c.id, { ...c, pos: yer[i] ?? { col: 0, row: 1 + i } }])) };
      const s: BattleState = { ...s0, turnIndex: s0.order.indexOf(t.id), combatants };
      const cmd = { type: 'monster_ability' as const, actorId: t.id, abilityId: 'charge' };
      const tam = previewCommand(s, cmd);
      expect(tam.ok).toBe(true);
      expect(tam.opportunity.length > 0).toBe(yakin);
      expect(iyimserOnizleme(s, cmd) === null).toBe(yakin);
      expect(karar(s, true)).toEqual(karar(s, false));
    }
  });
});

/** Kritik hedefi öldürünce itme olmaz; düşük zarlı isabette sağ kalan hedef itilir ve arkasındakine çarpar: o hasar da sınıra girer. */
describe('sağ kalan hedefin itilmesi', () => {
  it('itilenin çarptığı düşmanın hasarı iyimser önizlemede de var', () => {
    const s0 = basla({ canavar: ['bandit', 'cultist'] }, 'k18-warlock', 5, 19).state;
    const w = Object.values(s0.combatants).find((c) => c.cantripMods?.['Eldritch Blast']?.pushFt) as Combatant;
    const [on, arka] = Object.values(s0.combatants).filter((c) => c.side === 'enemies') as [Combatant, Combatant];
    const diger = Object.values(s0.combatants).filter((c) => c.side === 'party' && c.id !== w.id);
    const cmd = { type: 'cast_spell' as const, actorId: w.id, spellName: 'Eldritch Blast', targetId: on.id };
    let carpan = 0;
    for (const at of neighbors({ col: 5, row: 3 })) {
      const yer = (c: Combatant, pos: Offset, p: Partial<Combatant> = {}): [string, Combatant] => [c.id, { ...c, pos, ...p }];
      const combatants = { ...s0.combatants, ...Object.fromEntries([yer(w, { col: 2, row: 3 }), yer(on, { col: 5, row: 3 }, { hp: 9 }), yer(arka, at, { hp: 9 }), ...diger.map((c, i) => yer(c, { col: 14, row: i })) ]) };
      const s: BattleState = { ...s0, turnIndex: s0.order.indexOf(w.id), combatants, houseRules: { ...s0.houseRules, carpmaHasari: true } };
      const tam = previewCommand(s, cmd).targets.find((t) => t.id === arka.id)?.damage.avg ?? 0;
      if (tam > 0) carpan++;
      expect(iyimserOnizleme(s, cmd)?.targets.find((t) => t.id === arka.id)?.damage.avg ?? 0).toBeGreaterThanOrEqual(tam);
      expect(karar(s, true)).toEqual(karar(s, false));
    }
    expect(carpan).toBeGreaterThan(0);
  });
});

describe('ısıtma', () => {
  it('adım adım yürür, durumu ve sonraki kararı değiştirmez', () => {
    const s = basla({ kagit: ['malek-altin'] }, 'boss-hedef-buyulu', 20, 7).state;
    const once = JSON.stringify(s);
    const beklenen = karar(s, true);
    let adim = 0;
    for (const _ of yzIsitma(s)) adim++;
    expect(adim).toBeGreaterThan(10);
    expect(JSON.stringify(s)).toBe(once);
    expect(chooseCommand(s)).toEqual(beklenen);
  }, 60_000);
  it('biten savaşta adım yok', () => {
    expect([...yzIsitma({ ...basla({ canavar: ['ogre'] }, 'standart', 3, 1).state, status: 'finished' })]).toEqual([]);
  });
});

describe('hızlı aramalar', () => {
  /** Eski tanım: bütün yerler süzülür (menzil, boşluk), patlamaya en çok düşman alan ve dost almayan ilk yer. */
  function eskiYer(s: BattleState, b: Combatant, a: LegendaryAction, foes: Combatant[]): Offset | null {
    const uz = (x: Combatant, h: Offset) => hexToFt(uzak166(s, x, { ...b, pos: h }), s);
    const r = a.burst!.radiusFt;
    const cand: Array<{ h: Offset; n: number }> = [];
    const tiles = s.map!.tiles;
    for (let row = 0; row < tiles.length; row++) for (let col = 0; col < tiles[0]!.length; col++) {
      const h = { col, row };
      if (hexToFt(distance(h, b.pos!), s) > a.ft! || distance(h, b.pos!) === 0 || occupantAt(s, h, b.id) || terrainAt(s, h).movement !== 'normal') continue;
      if (Object.values(s.combatants).some((c) => c.side === b.side && c.id !== b.id && c.pos && uz(c, h) <= r)) continue;
      cand.push({ h, n: foes.filter((f) => uz(f, h) <= r).length });
    }
    return cand.filter((x) => x.n >= 2).sort((x, y) => y.n - x.n)[0]?.h ?? null;
  }
  it('patlamalı ışınlanma yeri tam taramayla aynı (yer değişince de)', () => {
    const s0 = basla({ canavar: ['solar', 'ogre'] }, 'standart', 5, 2).state;
    const b0 = Object.values(s0.combatants).find((c) => c.monsterId === 'solar')!;
    const a: LegendaryAction = legendaryOf(s0, b0)!.actions.find((x) => x.kind === 'teleport')!;
    expect(a.burst?.at).toBe('dest');
    const rng = seededRng(4);
    let bulunan = 0;
    for (let i = 0; i < 25; i++) {
      const combatants = { ...s0.combatants };
      for (const c of Object.values(combatants)) if (c.id !== b0.id) combatants[c.id] = { ...c, pos: { col: Math.floor(rng() * 9), row: Math.floor(rng() * 7) } };
      for (const bPos of [{ col: 12, row: 3 }, { col: 13, row: 5 }]) {
        const s: BattleState = { ...s0, combatants: { ...combatants, [b0.id]: { ...b0, pos: bPos } } };
        const b = s.combatants[b0.id]!;
        const foes = Object.values(s.combatants).filter((c) => c.side !== b.side && c.pos);
        const ev = legendaryTeleport(s, b, a, foes, seededRng(1)).find((e) => e.type === 'teleported');
        const yer = eskiYer(s, b, a, foes);
        expect(ev?.type === 'teleported' ? ev.to : null).toEqual(yer);
        if (yer) bulunan++;
      }
    }
    expect(bulunan).toBeGreaterThan(10);
  });
  it('hava yolu: bütçe budaması en ucuz maliyeti ve ulaşılmazlığı değiştirmez (Dijkstra taramasıyla aynı)', () => {
    const s0 = basla({ canavar: ['deva'] }, 'standart', 5, 2, 'orman').state;
    const d = Object.values(s0.combatants).find((c) => c.monsterId === 'deva')!;
    for (const hexFeet of [undefined, 3] as const) {
      const s: BattleState = { ...s0, ...(hexFeet ? { hexFeet } : {}), combatants: { ...s0.combatants, [d.id]: { ...d, altitudeFt: 10 } } };
      const c = s.combatants[d.id]!;
      const butce = 8;
      const me = { ...c, movementUsed: 0, fly: hexFeet ? 24 : 40, speed: hexFeet ? 24 : 40 };
      const st = { ...s, combatants: { ...s.combatants, [d.id]: me } };
      const varilan = new Map(airReach(st, me, 1).map((x) => [`${x.to.col},${x.to.row}`, x.cost]));
      expect(varilan.size).toBeGreaterThan(10);
      let ulasilmaz = 0;
      for (let row = 0; row < st.map!.tiles.length; row++) for (let col = 0; col < st.map!.tiles[0]!.length; col++) {
        const yol = airPath(st, me, me.pos!, 2, { col, row }, 1, butce);
        const v = varilan.get(`${col},${row}`);
        if (v !== undefined) expect(yol?.cost).toBe(v);
        if (!yol) { ulasilmaz++; expect(v).toBeUndefined(); }
        else expect(yol.cost).toBe(airPath(st, me, me.pos!, 2, { col, row }, 1, Infinity)?.cost);
      }
      expect(ulasilmaz).toBeGreaterThan(5);
    }
  });
  it('oyuncu komutunda ret nedeni aynen: gereken hareket yazılır', () => {
    const s0 = basla({ canavar: ['ogre'] }, 'standart', 5, 2).state;
    const c = kim(s0);
    const s: BattleState = { ...s0, combatants: { ...s0.combatants, [c.id]: { ...c, movementUsed: 5 } } };
    const cols = s.map!.tiles[0]!.length;
    chooseCommand(s); // yapay zekânın kısa ret metni oyuncu komutuna sızmaz
    const nedenler = Array.from({ length: cols }, (_, col) => execute(s, { type: 'move', actorId: c.id, to: { col, row: 3 } }, contextFor(s, c.id), () => 0.5)).map((r) => (r.ok ? '' : r.error));
    expect(nedenler.some((e) => /^Hareket yetmiyor: \d+ altıgen gerekli, \d+ kaldı\.$/.test(e))).toBe(true);
    expect(nedenler).not.toContain('Hareket yetmiyor.');
  });
});

describe('kural bellekleri', () => {
  it('anahtar, parametre ve hava değişince yeni sonuç; geri dönünce eskisi', () => {
    const s = basla({ canavar: ['ogre'] }, 'standart', 5, 2).state;
    const ile = (p: Partial<NonNullable<BattleState['map']>>): BattleState => ({ ...s, map: { ...s.map!, ...p } });
    const kapali = ile({ ruleToggles: { ...s.map!.ruleToggles, freeHexTarget: false } });
    for (let i = 0; i < 2; i++) {
      expect(globalRule(s, 'freeHexTarget')).toBeDefined();
      expect(globalRule(kapali, 'freeHexTarget')).toBeUndefined();
      expect(globalRule({ ...s, kuralSurumu: 5 }, 'freeHexTarget')).toBeUndefined();
    }
    expect(activeRules(s)).toBe(activeRules({ ...s }));
    const sisli = ile({ weather: { tur: 'sis', siddet: 2 } as never });
    const gorus = (x: BattleState) => activeRules(x).map((r) => r.type).sort();
    const acik = gorus(s);
    for (let i = 0; i < 2; i++) { gorus(sisli); expect(gorus(s)).toEqual(acik); }
    expect(ruleOf(s, 'yok' as never)).toBeUndefined();
  });
});
