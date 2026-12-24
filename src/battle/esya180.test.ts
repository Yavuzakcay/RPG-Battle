/** Kural sürümü 180 (DECISIONS.md HARIS-ESYA): Use Magic Device (dört uyum hakkı, yük koruma zarı), Gölge Adımı'nın loş kuralı, Haris'in eşyaları. */
import { afterEach, describe, expect, it } from 'vitest';
import yukler from '../../data/yuk-koruma.json';
import kayit from '../../data/kagit-dusmanlar.json';
// @ts-expect-error — üretici betiğin tür bildirimi yok.
import { yukKaynaklari } from '../../scripts/yuk-koruma.mjs';
import { createMapBattle, planParticipants } from '../app/setup';
import { kagitSheet } from '../app/sheetFoe';
import { seededRng } from '../rules/dice';
import { blankCharacter, characterIssues } from '../rules/builder';
import { activeItemNames, maxAttuned, type CharacterSheet } from '../rules/stats';
import { partyAt } from '../sim/balance';
import { contextFor, dispatch, GM_CONTEXT } from '../ui/session';
import { execute, type BattleState, type Combatant, type Command } from '.';
import { chooseCommand } from './ai';
import { combatantFromSheet, setDefaultRuleVersion } from './create';
import { ESYA180_VERSION } from './esya180Surum';
import { scripted } from './fixtures';
import { lightLevelAt } from './maprules';
import { CURRENT_RULES } from './ruleVersion';
import { yukMu } from './yukKoruma';

const NEW = ESYA180_VERSION; const OLD = NEW - 1;
const DORT = ["Gambler's Edge Ring", 'Shadowstep Cloak', 'Helm of Teleportation', 'Stone of Good Luck (Luckstone)'];
const haris = kagitSheet('kagit:haris')!;
const hirsiz = (ek: Partial<CharacterSheet> = {}): CharacterSheet => { const { bossProfili: _b, ...s } = haris; return { ...s, name: 'Hırsız', ...ek }; };
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

/** Oyuncu Hırsızı (ya da Haris) ile savaş; sıra onda. */
function savas(v: number, opts: { sheet?: CharacterSheet; boss?: boolean; varyant?: string } = {}): BattleState {
  setDefaultRuleVersion(v);
  const boss = opts.boss;
  const party = boss ? partyAt(20, 'k18-fighter') : [opts.sheet ?? hirsiz()];
  const secim = { mapId: 'buzul-acik', variantId: opts.varyant ?? 'gunduz' };
  const s = createMapBattle(planParticipants({ party: party.map((x, i) => ({ id: `k${i + 1}`, sheet: x })), enemies: [],
    sheetEnemies: [{ id: 'b', sheet: boss ? haris : { ...hirsiz(), name: 'Rakip', itemNames: [] } }], ...secim }), secim, seededRng(3));
  const st = dispatch(s, { type: 'start_battle' }, seededRng(3), GM_CONTEXT).state;
  const id = Object.values(st.combatants).find((c) => (boss ? !!c.bossProfil : c.side === 'party'))!.id;
  return { ...st, turnIndex: st.order.indexOf(id) };
}
const ben = (s: BattleState): Combatant => s.combatants[s.order[s.turnIndex] as string]!;
const koy = (s: BattleState, id: string, ek: Partial<Combatant>): BattleState => ({ ...s, combatants: { ...s.combatants, [id]: { ...s.combatants[id]!, ...ek } } });
const yap = (s: BattleState, cmd: Command, zar: Array<[number, number]>) => execute(s, cmd, contextFor(s, ben(s).id), scripted(...zar));
const MIGFER = 'item:helm-of-teleportation'; const PELERIN = 'pk-esya-shadowstep-cloak-y';
const misty = (s: BattleState): Command => ({ type: 'cast_spell', actorId: ben(s).id, spellName: 'Misty Step', targetHex: { col: ben(s).pos!.col + (ben(s).pos!.col > 5 ? -4 : 4), row: ben(s).pos!.row } });
const golge = (s: BattleState, to = (misty(s) as { targetHex: { col: number; row: number } }).targetHex): Command => ({ type: 'use_feature', actorId: ben(s).id, feature: 'pk:esya:shadowstep-cloak/o1:bonus', to });

describe('Use Magic Device: dört uyum hakkı (SRD 5.2.1, Thief 13)', () => {
  it('yalnız Hırsız 13+; çoklu sınıfta Rogue seviyesi sayılır', () => {
    const hak = (classId: string, level: number, subclassId?: string) => maxAttuned({ classId, level, subclassId });
    expect([hak('rogue', 12, 'thief'), hak('rogue', 13, 'thief'), hak('rogue', 20, 'thief')]).toEqual([3, 4, 4]);
    expect([hak('rogue', 20), hak('fighter', 20, 'champion'), maxAttuned({})]).toEqual([3, 3, 3]);
    const cok = (rogue: number, fighter: number) => maxAttuned({ classId: 'fighter', level: rogue + fighter, classes: [{ classId: 'fighter', level: fighter }, { classId: 'rogue', level: rogue, subclassId: 'thief' }] });
    expect([cok(12, 8), cok(13, 7)]).toEqual([3, 4]);
  });
  it('dördüncü eşya etkin; 12. seviyede ve 179\'de kurulan savaşçıda ilk üçü', () => {
    const s = hirsiz({ itemNames: DORT });
    expect(activeItemNames(s)).toEqual(DORT);
    expect(activeItemNames({ ...s, level: 12 })).toEqual(DORT.slice(0, 3));
    const kur = (v: number) => { setDefaultRuleVersion(v); return combatantFromSheet(s, { id: 'A', ownerId: 'p' }); };
    // Taşın (dördüncü) kurtarma +1'i.
    expect(kur(NEW).saves.dex - kur(OLD).saves.dex).toBe(1);
    // Beşinci uyumlu eşya yine etkisiz.
    expect(activeItemNames({ ...s, itemNames: [...DORT, 'Ring of Protection'] })).toEqual(DORT);
  });
  it('oluşturucu: dört uyumlu eşya Hırsız 13\'te sorun değil, 12\'de sorun', () => {
    const sorun = (level: number) => characterIssues({ ...blankCharacter('h'), sheet: hirsiz({ itemNames: DORT, level }) }).map((i) => i.text).filter((x) => x.includes('Uyum gerektiren'));
    expect(sorun(13)).toEqual([]);
    expect(sorun(12)).toHaveLength(1);
  });
});

describe('Use Magic Device: yük koruma zarı', () => {
  it('yük listesi üretici betikle aynı; günde bir güç, tüketilebilir ve depo yük değil', () => {
    const { esya, paket } = yukKaynaklari();
    expect({ esya: yukler.esya, paket: yukler.paket }).toEqual({ esya, paket });
    expect([MIGFER, PELERIN, 'item:wand-of-fireballs', 'pk-esya-wand-of-enemy-detection-y'].every(yukMu)).toBe(true);
    expect(['item:cape-of-the-mountebank', 'pk-esya-ember-core-y', 'pk-esya-sinkhole-orb-y', 'pk-esya-luster-twinblade-parlak', 'secondWind'].some(yukMu)).toBe(false);
  });
  it('miğfer (yüklü büyü): 6 gelirse yük harcanmaz, 5 gelirse harcanır', () => {
    const s = savas(NEW, { sheet: hirsiz({ itemNames: DORT }) });
    for (const [zar, kalan] of [[6, 3], [5, 2]] as const) {
      const r = yap(s, misty(s), [[6, zar]]);
      if (!r.ok) throw new Error(r.error);
      expect(r.state.combatants[ben(s).id]!.resources[MIGFER], `zar ${zar}`).toBe(kalan);
      expect(r.events.some((e) => e.type === 'map_note' && e.text.includes('Use Magic Device'))).toBe(zar === 6);
      expect(r.events.some((e) => e.type === 'teleported')).toBe(true);
    }
  });
  it('eşya gücü (pelerin, gece): 180\'da zar atılır, 179\'de atılmaz ve yük gider', () => {
    const dene = (v: number, zar: Array<[number, number]>) => {
      const s = savas(v, { sheet: hirsiz({ itemNames: DORT }), varyant: 'gece' });
      const r = yap(s, golge(s), zar);
      if (!r.ok) throw new Error(r.error);
      return r.state.combatants[ben(s).id]!.resources[PELERIN];
    };
    expect([dene(NEW, [[6, 6]]), dene(NEW, [[6, 1]]), dene(OLD, [])]).toEqual([1, 0, 0]);
  });
  it('özelliği olmayan karakterde zar atılmaz', () => {
    const s = savas(NEW, { sheet: hirsiz({ itemNames: ['Helm of Teleportation'], level: 12 }) });
    const r = yap(s, misty(s), []);
    if (!r.ok) throw new Error(r.error);
    expect(r.state.combatants[ben(s).id]!.resources[MIGFER]).toBe(2);
  });
});

describe('Shadowstep Cloak: Gölge Adımı loştan loşa', () => {
  it('gündüz açılmaz ve yük harcanmaz (179: ışınlamadan yük harcıyordu)', () => {
    const s = savas(NEW, { sheet: hirsiz({ itemNames: DORT }) });
    expect(yap(s, golge(s), [[6, 1]]).ok).toBe(false);
    const eski = savas(OLD, { sheet: hirsiz({ itemNames: DORT }) });
    const r = yap(eski, golge(eski), []);
    expect(r.ok && [r.events.some((e) => e.type === 'teleported'), r.state.combatants[ben(eski).id]!.resources[PELERIN]]).toEqual([false, 0]);
  });
  it('gece loş altıgene ışınlar ve sonraki saldırı avantajlı; parlak altıgen reddedilir', () => {
    const s = savas(NEW, { sheet: hirsiz({ itemNames: DORT }), varyant: 'gece' });
    const r = yap(s, golge(s), [[6, 1]]);
    if (!r.ok) throw new Error(r.error);
    expect(r.state.combatants[ben(s).id]!.effects?.some((e) => e.p136Next?.adv)).toBe(true);
    const to = (golge(s) as { to: { col: number; row: number } }).to;
    const rakip = Object.values(s.combatants).find((c) => c.side === 'enemies')!;
    // Rakibin elinde ışık: varış parlak.
    const isikli = koy(s, rakip.id, { pos: { col: to.col, row: to.row + 1 }, effects: [{ id: 'isik', name: 'Light', sourceId: rakip.id, light: 1, lightDim: 0 }] });
    expect(lightLevelAt(isikli, to)).toBe('bright');
    const p = yap(isikli, golge(s), []);
    expect(p.ok ? '' : p.error).toContain('loş');
  });
});

describe('Haris: dört eşya takılı ve yapay zekâ kullanıyor', () => {
  it('kâğıtta dört eşya, dördü de etkin; can eki −200\'den aşağı değil', () => {
    const k = (kayit.kagitlar as unknown as Record<string, { sheet: CharacterSheet }>).haris!.sheet;
    expect(k.itemNames).toEqual(DORT);
    expect(activeItemNames(k)).toEqual(DORT);
    expect(k.bossProfili!.canEk).toBeGreaterThanOrEqual(-200);
    const b = ben(savas(NEW, { boss: true }));
    expect(b.resources).toMatchObject({ [MIGFER]: 3, [PELERIN]: 1 });
    expect(b.effects?.some((e) => e.name === "Gambler's Edge Ring" && e.attackAdv)).toBe(true);
    expect(b.effects?.some((e) => e.name === "Gambler's Edge Ring" && e.saveDis?.length === 6)).toBe(true);
  });
  const parti = (s: BattleState) => Object.values(s.combatants).filter((c) => c.side === 'party');
  /** Boss 16,8'de; ilk `n` üye bitişiğinde, kalanlar uzakta. */
  const sahne = (varyant: string, n: number, ek: Partial<Combatant>): BattleState => {
    let s = savas(NEW, { boss: true, varyant });
    const b = ben(s); const at = { col: 16, row: 8 };
    const yan = [{ col: 15, row: 7 }, { col: 15, row: 8 }];
    parti(s).forEach((c, i) => { s = koy(s, c.id, { pos: i < n ? yan[i]! : { col: 1, row: 3 + 2 * i } }); });
    return koy(s, b.id, { pos: at, altitudeFt: 0, ...ek });
  };
  // Göksel Uyanış ve Şifa Eli harcanmış (onlar da bonus eylem ister, önce gelir).
  const bitti = (s: BattleState): Partial<Combatant> => ({ resources: { ...ben(s).resources, celestialAwakening: 0, celestialHeal: 0 }, economy: { ...ben(s).economy, action: true, attacksLeft: 0, bonus: false } });
  it('eylemi bitince kıstırılmışsa Misty Step ile uzaklaşır', () => {
    let s = sahne('gunduz', 2, {});
    s = koy(s, ben(s).id, bitti(s));
    const c = chooseCommand(s);
    expect(c).toMatchObject({ type: 'cast_spell', spellName: 'Misty Step' });
    const r = execute(s, c, contextFor(s, ben(s).id), seededRng(1));
    expect(r.ok && !r.events.some((e) => e.type === 'attack_resolved')).toBe(true);
  });
  it('gece önce pelerin (Gölge Adımı), yükü bitince miğfer', () => {
    let s = sahne('gece', 2, {});
    s = koy(s, ben(s).id, bitti(s));
    expect(chooseCommand(s)).toMatchObject({ type: 'use_feature', feature: 'pk:esya:shadowstep-cloak/o1:bonus' });
    s = koy(s, ben(s).id, { resources: { ...ben(s).resources, [PELERIN]: 0 } });
    expect(chooseCommand(s)).toMatchObject({ type: 'cast_spell', spellName: 'Misty Step' });
  });
  it('Ölüm Perdesi sürerken büyü yapıp görünmezliği bozmaz; canı sağlam ve tek düşman varken yük harcamaz', () => {
    let s = sahne('gunduz', 2, {});
    s = koy(s, ben(s).id, bitti(s));
    const g = koy(s, ben(s).id, { effects: [...(ben(s).effects ?? []), { id: 'perde', name: 'Ölüm Perdesi', sourceId: ben(s).id, grants: ['Invisible'], breakOnAct: true }] });
    expect(chooseCommand(g).type).not.toBe('cast_spell');
    let t = sahne('gunduz', 1, {});
    t = koy(t, ben(t).id, bitti(t));
    expect(chooseCommand(t).type).not.toBe('cast_spell');
  });
});
