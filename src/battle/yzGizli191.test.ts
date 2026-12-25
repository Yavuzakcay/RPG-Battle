/**
 * Görev YZ-GIZLI (kural sürümü 191): yapay zekâ gizleneni son görüldüğü yerde arar (gerçek yerini okumaz), bonus eylemle gizlenebilen
 * yaratık vurup sipere çekilir, menzilli düşman eşit isabetli yerlerden siperlisini seçer. 190 ve altı aynen.
 */
import { describe, expect, it } from 'vitest';
import { execute, startBattle } from './index';
import type { AttackOption, BattleEvent, BattleState, Combatant, Command } from './index';
import { chooseCommand, chooseEnemyCommand } from './ai';
import { currentActorId } from './common';
import { combatantFromMonster } from './create';
import { GM, P1, mk, scripted, sword, zero } from './fixtures';
import { applyEvents } from './reduce';
import { araziSiperi } from './cover';
import { YZ_GIZLI_VERSION as V } from './yzGizliSurum';
import { getMonster } from '../data';
import { registerFixtureMap } from '../map/fixtures/ucFt';
import { distance, type Offset } from '../rules/hex';

registerFixtureMap();

const o = (col: number, row: number): Offset => ({ col, row });
const yay: AttackOption = { label: 'Shortbow', attackBonus: 7, damage: '1d6+4', damageType: 'piercing', ranged: true, spell: false, range: [80, 320], tag: 'human rogue shortbow' };
/** Vur-saklan Rogue: yayı, Cunning Action'ı ve Stealth'i var. */
const rogue = (p: Partial<Combatant> = {}) => mk('A', { ownerId: 'p1', hp: 90, maxHp: 90, modifiers: { ...zero, dex: 4 }, bonusActions: ['hide', 'disengage', 'dash'], weaponOptions: [yay], ...p });
const pence = { name: 'Claw', bonus: 4, damageDice: '1d6+2', damageType: 'slashing', repeat: 1, ranged: false, reachFt: 5, text: '' };
const dev = (p: Partial<Combatant> = {}) => mk('B', { side: 'enemies', hp: 200, maxHp: 200, attacks: [pence], ...p });
const bos = (patch: Array<[number, number, string]> = []): string[] => {
  const t = Array.from({ length: 7 }, () => '.'.repeat(15).split(''));
  for (const [c, r, ch] of patch) (t[r] as string[])[c] = ch;
  return t.map((r) => r.join(''));
};
/** 7. sütunda 2–4. satır duvar. */
const DUVAR = bos([[7, 2, 's'], [7, 3, 's'], [7, 4, 's']]);
function sahne(tiles: string[] | null, parts: Combatant[], at: Record<string, Offset>, surum = V, map = 'volkan'): BattleState {
  const { state } = startBattle('s', 'd-z-zemin', parts, scripted(...parts.map((_, i) => [20, 20 - i] as [number, number])), { map: { id: map } });
  const combatants = Object.fromEntries(Object.entries(state.combatants).map(([id, c]) => [id, { ...(c as Combatant), pos: at[id] ?? null }]));
  return { ...state, status: 'active', kuralSurumu: surum, combatants, map: { ...(state.map as NonNullable<BattleState['map']>), ...(tiles ? { tiles } : {}), objects: [] } };
}
const c = (s: BattleState, id: string) => s.combatants[id] as Combatant;
function oyna(s: BattleState, cmd: Command, ...rolls: Array<[number, number]>): { state: BattleState; events: BattleEvent[] } {
  const r = execute(s, cmd, 'actorId' in cmd && c(s, cmd.actorId).side === 'party' ? P1 : GM, scripted(...rolls));
  if (!r.ok) throw new Error(`${JSON.stringify(cmd)}: ${r.error}`);
  return r;
}
/** Sıradakinin turunu yapay zekâ oynar; `zar` her d20 (Ara, saldırı…). */
function tur(s: BattleState, zar = 1): { state: BattleState; adimlar: Command[]; events: BattleEvent[] } {
  const id = currentActorId(s), adimlar: Command[] = [], events: BattleEvent[] = [];
  for (let i = 0; i < 12; i++) {
    const cmd = c(s, id).side === 'enemies' ? chooseEnemyCommand(s) : chooseCommand(s);
    if (cmd.type !== 'end_turn') adimlar.push(cmd);
    const r = oyna(s, cmd, [20, zar], [20, zar], [20, zar]);
    events.push(...r.events);
    s = r.state;
    if (cmd.type === 'end_turn' || s.status !== 'active') return { state: s, adimlar, events };
  }
  throw new Error('tur bitmedi');
}
/** Rogue'un turu: vurur, `yol` boyunca yürür, sonunda gizlenir (Stealth 19). */
function vurSaklan(s: BattleState, yol: Offset[]): BattleState {
  s = oyna(s, { type: 'attack', actorId: 'A', targetId: 'B', option: yay }, [20, 10], [6, 1]).state;
  for (const to of yol) s = oyna(s, { type: 'move', actorId: 'A', to }).state;
  s = oyna(s, { type: 'hide', actorId: 'A', bonus: true }, [20, 19]).state;
  expect(c(s, 'A').hidden).not.toBeNull();
  return oyna(s, { type: 'end_turn', actorId: 'A' }).state;
}
const tip = (l: Command[]) => l.map((x) => x.type);
const taraf = (s: BattleState, id: string, side: 'party' | 'enemies'): BattleState => ({ ...s, combatants: { ...s.combatants, [id]: { ...c(s, id), side } } });

describe('arama: vur-saklan Rogue karşısında tur boş geçmez', () => {
  it('üç tur üst üste: düşman her turunda yürür ve arar; 190 boş geçer', () => {
    let s = sahne(DUVAR, [rogue(), dev()], { A: o(5, 1), B: o(13, 3) });
    const eski = vurSaklan({ ...s, kuralSurumu: V - 1 }, [o(5, 3)]);
    expect(tur(eski).adimlar).toEqual([]);
    expect('gizliIz' in c(eski, 'A') || 'turYolu' in c(eski, 'A')).toBe(false);
    for (let n = 0; n < 3; n++) {
      s = vurSaklan(s, [o(5, 3)]);
      const t = tur(s);
      expect(tip(t.adimlar).filter((x) => x !== 'move')).toEqual(['search']);
      // Rogue yeniden görüş alanına çıkıp vurur (ortaya çıkar); düşman geri itilmiş sayılır.
      s = { ...t.state, combatants: { ...t.state.combatants, A: { ...c(t.state, 'A'), pos: o(5, 1) }, B: { ...c(t.state, 'B'), pos: o(13, 3) } } };
    }
  });
  it('Ara bulursa (DC tutar) gizlenme biter, kalan bonus eylem ve hareket kullanılır', () => {
    // Duvarın hemen arkasında gizlenen Rogue: yakın dövüşçü yanına varır, bulur; sonraki turunda vurur.
    const s = vurSaklan(sahne(DUVAR, [rogue(), dev({ skills: { perception: 12 }, speed: 60 })], { A: o(6, 1), B: o(12, 1) }), [o(6, 3)]);
    const t = tur(s, 20);
    expect(t.events.find((e) => e.type === 'searched')).toMatchObject({ found: ['A'] });
    expect([c(t.state, 'A').hidden, 'gizliIz' in c(t.state, 'A')]).toEqual([null, false]);
    const ara = t.adimlar.findIndex((x) => x.type === 'search');
    expect(ara).toBeGreaterThan(0);
    expect(distance(c(t.state, 'B').pos as Offset, c(t.state, 'A').pos as Offset)).toBe(1);
  });
  it('INT 3 ve altı yalnız yürür (gerekirse koşar), Ara yapmaz; INT 4 arar', () => {
    const turlar = (int: number) => { const s = vurSaklan(sahne(DUVAR, [rogue(), dev({ modifiers: { ...zero, int } })], { A: o(5, 1), B: o(13, 3) }), [o(5, 3)]); return tip(tur(s).adimlar); };
    expect(turlar(-4)).toEqual(['move', 'dash', 'move']);
    expect(turlar(-3)).toContain('search');
  });
  it('parti tarafında da: gizlenmiş düşmanı karakter arar', () => {
    let s = taraf(taraf(sahne(DUVAR, [rogue(), dev({ weaponOptions: [sword], ownerId: 'p1' })], { A: o(5, 1), B: o(13, 3) }), 'A', 'enemies'), 'B', 'party');
    const gm = (cmd: Command, ...z: Array<[number, number]>) => { const r = execute(s, cmd, GM, scripted(...z)); if (!r.ok) throw new Error(r.error); s = r.state; };
    gm({ type: 'move', actorId: 'A', to: o(5, 3) });
    gm({ type: 'hide', actorId: 'A' }, [20, 19]);
    gm({ type: 'end_turn', actorId: 'A' });
    expect(tip(tur(s).adimlar)).toEqual(['move', 'search']);
    expect(tur({ ...s, kuralSurumu: V - 1 }).adimlar).toEqual([]);
  });
  it('vurabileceği görünür düşman varsa aramaz, ona saldırır', () => {
    const s0 = sahne(DUVAR, [rogue(), dev(), mk('C', { ownerId: 'p1', weaponOptions: [sword] })], { A: o(5, 1), B: o(11, 2), C: o(12, 2) });
    const t = tur(vurSaklan(s0, [o(5, 3)]));
    // 190 ile aynı hamle: yanındaki C'yi iter ya da ona vurur.
    expect(['shove', 'monster_attack']).toContain(t.adimlar[0]?.type);
    expect(tip(t.adimlar)).not.toContain('search');
  });
  it('3 ft ızgarada da (aynı akış)', () => {
    const s0 = sahne(null, [rogue(), dev()], { A: o(9, 1), B: o(20, 1) }, V, 'uc-ft-ornek');
    expect([s0.map?.id, s0.hexFeet]).toEqual(['uc-ft-ornek', 3]);
    const s = vurSaklan(s0, [o(9, 5)]);
    expect(tip(tur(s).adimlar)).toContain('search');
  });
});

describe('son görülen yer', () => {
  it('gizlendiği turda düşmanın onu en son görebildiği altıgen; gerçek yeri değil', () => {
    const s = vurSaklan(sahne(DUVAR, [rogue(), dev()], { A: o(5, 0), B: o(13, 3) }), [o(6, 3)]);
    const iz = c(s, 'A').gizliIz;
    expect(c(s, 'A').pos).toEqual(o(6, 3));
    expect(iz?.yer).toBeDefined();
    expect(iz?.yer).not.toEqual(o(6, 3));
    // Orada dururken düşman onu görüyordu; bir sonraki adımından sonra hiç görmedi.
    expect(araziSiperi(s, c(s, 'B'), { ...c(s, 'A'), pos: iz?.yer as Offset }).blocked).toBe(false);
    expect(araziSiperi(s, c(s, 'B'), c(s, 'A')).blocked).toBe(true);
  });
  it('karar gerçek konumu okumaz: gizliyken yer değiştirse de aynı komutlar', () => {
    const s = vurSaklan(sahne(DUVAR, [rogue(), dev()], { A: o(5, 1), B: o(13, 3) }), [o(5, 3)]);
    const baska = { ...s, combatants: { ...s.combatants, A: { ...c(s, 'A'), pos: o(0, 6) } } };
    expect(tur(baska).adimlar).toEqual(tur(s).adimlar);
  });
  it('yanında tur başlatan orada kimse olmadığını görür: yer düşer, sonraki tur başka yere bakar', () => {
    let s = vurSaklan(sahne(DUVAR, [rogue(), dev({ speed: 60 })], { A: o(5, 1), B: o(13, 3) }), [o(5, 3)]);
    s = { ...s, combatants: { ...s.combatants, A: { ...c(s, 'A'), pos: o(0, 6) } } };
    const yer = c(s, 'A').gizliIz?.yer as Offset;
    const t1 = tur(s);
    expect(distance(c(t1.state, 'B').pos as Offset, yer)).toBeLessThanOrEqual(1);
    expect(c(t1.state, 'A').gizliIz).toEqual({ yer, bakilan: [c(t1.state, 'B').pos] });
    const b = oyna(t1.state, { type: 'end_turn', actorId: 'A' }).state;
    expect(c(b, 'A').gizliIz).toEqual({ bakilan: [c(t1.state, 'B').pos] });
    const t2 = tur(b);
    expect(tip(t2.adimlar)).toEqual(['move', 'search']);
    expect(distance(c(t2.state, 'B').pos as Offset, c(t1.state, 'B').pos as Offset)).toBeGreaterThan(2);
  });
  it('yürüyemeyen de boş geçmez: Ara, zeki değilse Kaçın', () => {
    const s = vurSaklan(sahne(DUVAR, [rogue(), dev({ speed: 0 })], { A: o(5, 1), B: o(13, 3) }), [o(5, 3)]);
    expect(tip(tur(s).adimlar)).toEqual(['search']);
    const aptal = { ...s, combatants: { ...s.combatants, B: { ...c(s, 'B'), modifiers: { ...zero, int: -5 } } } };
    expect(tip(tur(aptal).adimlar)).toEqual(['dodge']);
  });
  it('kontrollü binekteki binici: önce binek oraya götürür, sonra binici arar', () => {
    const s0 = sahne(DUVAR, [mk('A', { ownerId: 'p1', weaponOptions: [sword] }), mk('H', { ownerId: 'p1', monsterId: 'warhorse', size: 'L', speed: 60, attacks: [pence], modifiers: { ...zero, int: -4 } }), dev()], { A: o(13, 3), H: o(13, 3), B: o(5, 3) });
    const s = { ...s0, combatants: { ...s0.combatants, A: { ...c(s0, 'A'), riding: 'H' }, H: { ...c(s0, 'H'), rider: 'A', controlledBy: 'A' }, B: { ...c(s0, 'B'), hidden: { dc: 30 }, gizliIz: { yer: o(6, 3), bakilan: [] } } } };
    const adimlar = tur(s).adimlar as Array<Command & { actorId: string }>;
    expect(adimlar[0]).toMatchObject({ type: 'move', actorId: 'H' });
    expect(adimlar.find((x) => x.type === 'search')).toMatchObject({ actorId: 'A' });
  });
  it('kayıt: olaylar baştan oynatılınca aynı iz çıkar, olayda yeni alan yok', () => {
    const s0 = sahne(DUVAR, [rogue(), dev()], { A: o(5, 1), B: o(13, 3) });
    const olaylar: BattleEvent[] = [];
    let s = s0;
    for (const [cmd, ...z] of [[{ type: 'move', actorId: 'A', to: o(5, 3) }], [{ type: 'hide', actorId: 'A', bonus: true }, [20, 19]], [{ type: 'end_turn', actorId: 'A' }]] as Array<[Command, ...Array<[number, number]>]>) {
      const r = oyna(s, cmd, ...z); olaylar.push(...r.events); s = r.state;
    }
    expect(applyEvents(s0, olaylar)).toEqual(s);
    expect(JSON.stringify(olaylar)).not.toMatch(/gizliIz|turYolu|aradi/);
    expect('turYolu' in c(s, 'A')).toBe(false);
  });
});

const goblin = (p: Partial<Combatant> = {}): Combatant => ({ ...combatantFromMonster(getMonster('goblin-warrior'), { id: 'G' }), side: 'enemies', ...p });
/** Hedef: yalnız duran, bonus eylemi olmayan okçu. */
const okcu = (p: Partial<Combatant> = {}) => rogue({ bonusActions: [], ...p });

describe('goblin türü: vur, çekil, gizlen', () => {
  // Arkasından atılamayan duvar: atış açıktan, saklanma duvarın ardında.
  const tiles = bos([[10, 2, 's'], [10, 3, 's'], [10, 4, 's']]);
  it('atıştan sonra siperli yere geçip bonus eylemle gizlenir; sonraki tur avantajla vurur; 190 yerinde kalır', () => {
    const s = sahne(tiles, [goblin(), okcu()], { G: o(12, 1), A: o(2, 1) });
    const t = tur(s, 15);
    expect(tip(t.adimlar)).toEqual(['monster_attack', 'move', 'hide']);
    expect(t.adimlar[2]).toMatchObject({ bonus: true });
    expect(c(t.state, 'G').hidden).not.toBeNull();
    const sonra = oyna(t.state, { type: 'end_turn', actorId: 'A' }).state;
    // Oradan görüyorsa yerinden, avantajla vurur (siperde gizlenmiş hâli).
    const siperde = { ...sonra, map: { ...(sonra.map as NonNullable<BattleState['map']>), tiles: bos([[10, 2, 's'], [10, 3, 's'], [10, 4, 's'], [8, 1, 'x']]) }, combatants: { ...sonra.combatants, G: { ...c(sonra, 'G'), pos: o(12, 1) } } };
    const t2 = tur(siperde, 15);
    expect(t2.adimlar[0]?.type).toBe('monster_attack');
    expect(t2.events.find((e) => e.type === 'attack_resolved')).toMatchObject({ actorId: 'G', mode: 'advantage' });
    expect(tip(tur({ ...s, kuralSurumu: V - 1 }, 15).adimlar)).toEqual(['monster_attack']);
  });
  it('yakın dövüşte fırsat saldırısı doğuracaksa çekilmez', () => {
    const s = sahne(tiles, [goblin(), mk('A', { ownerId: 'p1', hp: 60, maxHp: 60, weaponOptions: [sword] })], { G: o(9, 3), A: o(8, 3) });
    expect(tip(tur(s).adimlar)).not.toContain('move');
  });
  it('eylemiyle gizlenmez; yalnız canı azken, vuramayacakken ve bonus eylemi gitmişken', () => {
    // Hedef duvarın ardında, goblin bu tur ona vuramaz.
    const ada = bos([[7, 0, 's'], [7, 1, 's'], [7, 2, 's'], [7, 3, 's'], [7, 4, 's'], [7, 5, 's'], [7, 6, 's']]);
    const kur = (hp: number, bonus: boolean) => { const s = sahne(ada, [goblin(), okcu()], { G: o(12, 3), A: o(2, 3) }); return { ...s, combatants: { ...s.combatants, G: { ...c(s, 'G'), hp, economy: { ...c(s, 'G').economy, bonus } } } }; };
    expect(chooseEnemyCommand(kur(2, true))).toEqual({ type: 'hide', actorId: 'G' });
    expect(chooseEnemyCommand(kur(2, false))).toEqual({ type: 'hide', actorId: 'G', bonus: true });
    expect(chooseEnemyCommand(kur(10, true)).type).not.toBe('hide');
  });
  it('boss (efsanevi eylemli ya da kâğıt profilli) gizlenmez', () => {
    const s = sahne(tiles, [goblin({ bossProfil: {} as NonNullable<Combatant['bossProfil']> }), okcu()], { G: o(12, 1), A: o(2, 1) });
    expect(tip(tur(s, 15).adimlar)).toEqual(['monster_attack']);
  });
});

describe('menzilli düşman: eşit isabette siperli yer', () => {
  const scout = (p: Partial<Combatant> = {}): Combatant => ({ ...combatantFromMonster(getMonster('scout'), { id: 'G' }), side: 'enemies', ...p });
  // Kum tepesi (`d`): üstünde durana yarım siper, attığı oku kesmez.
  const tepe = bos([[11, 2, 'd']]);
  it('atmadan önce siperli altıgene geçer, sonra atar; 190 yerinde atar', () => {
    const s = sahne(tepe, [scout(), okcu()], { G: o(12, 4), A: o(2, 3) });
    const t = tur(s);
    expect(t.adimlar[0]).toMatchObject({ type: 'move', to: o(11, 2) });
    expect(['multiattack', 'monster_attack']).toContain(t.adimlar[1]?.type);
    expect(['multiattack', 'monster_attack']).toContain(tur({ ...s, kuralSurumu: V - 1 }).adimlar[0]?.type);
  });
  it('siper isabeti düşürüyorsa (hedefe de siper olan engel) yerinde kalır, saldırıdan vazgeçmez', () => {
    const s = sahne(bos([[10, 3, 'c'], [10, 4, 'c']]), [scout(), okcu()], { G: o(12, 1), A: o(2, 3) });
    const t = tur(s);
    expect(['multiattack', 'monster_attack']).toContain(t.adimlar[0]?.type);
  });
  it('boss profilli düşman yerini değiştirmez', () => {
    const s = sahne(tepe, [scout({ bossProfil: {} as NonNullable<Combatant['bossProfil']> }), okcu()], { G: o(12, 4), A: o(2, 3) });
    expect(tip(tur(s).adimlar)).not.toContain('move');
  });
});

describe('düşman zorluğu Kolay: düşman gizlenmez, arar ve siper kullanır (kullanıcı kararı)', () => {
  const tiles = bos([[10, 2, 's'], [10, 3, 's'], [10, 4, 's']]);
  const zor = (s: BattleState, z: { party?: 'kolay' | 'normal' | 'usta'; enemies?: 'kolay' | 'normal' | 'usta' }): BattleState => ({ ...s, yz: { zorluk: z } });
  const vurdu = () => sahne(tiles, [goblin(), okcu()], { G: o(12, 1), A: o(2, 1) });
  it('vurduktan sonra çekilip gizlenmez; Normal ve Usta gizlenir', () => {
    expect(tip(tur(zor(vurdu(), { enemies: 'kolay' }), 15).adimlar)).toEqual(['monster_attack']);
    for (const enemies of ['normal', 'usta'] as const) expect(tip(tur(zor(vurdu(), { enemies }), 15).adimlar)).toContain('hide');
  });
  it('yaralıyken de gizlenmez (bonus eylemi dururken de, gitmişken de)', () => {
    const ada = bos([[7, 0, 's'], [7, 1, 's'], [7, 2, 's'], [7, 3, 's'], [7, 4, 's'], [7, 5, 's'], [7, 6, 's']]);
    for (const bonus of [false, true]) {
      const s = sahne(ada, [goblin(), okcu()], { G: o(12, 3), A: o(2, 3) });
      const g = { ...s, combatants: { ...s.combatants, G: { ...c(s, 'G'), hp: 2, economy: { ...c(s, 'G').economy, bonus } } } };
      expect(chooseEnemyCommand(zor(g, { enemies: 'normal' })).type).toBe('hide');
      expect(tip(tur(zor(g, { enemies: 'kolay' })).adimlar)).not.toContain('hide');
    }
  });
  it('gizleneni aramayı ve siperli yere geçmeyi sürdürür', () => {
    const arama = vurSaklan(zor(sahne(DUVAR, [rogue(), dev()], { A: o(5, 1), B: o(13, 3) }), { enemies: 'kolay' }), [o(5, 3)]);
    expect(tip(tur(arama).adimlar)).toContain('search');
    const scout: Combatant = { ...combatantFromMonster(getMonster('scout'), { id: 'G' }), side: 'enemies' };
    const siper = zor(sahne(bos([[11, 2, 'd']]), [scout, okcu()], { G: o(12, 4), A: o(2, 3) }), { enemies: 'kolay' });
    expect(tur(siper).adimlar[0]).toMatchObject({ type: 'move', to: o(11, 2) });
  });
  it('partinin yapay zekâsı değişmez: düşman Kolay iken de, parti Kolay iken de Rogue vurup gizlenir', () => {
    const s = sahne(tiles, [rogue(), dev({ speed: 0 })], { A: o(12, 1), B: o(2, 1) });
    for (const z of [{}, { enemies: 'kolay' }, { party: 'kolay', enemies: 'kolay' }] as const) expect([z, tip(tur(zor(s, z), 15).adimlar).includes('hide')]).toEqual([z, true]);
  });
});

describe('190 ve altı savaşlar gizlenme değişikliği olmadan oynar', () => {
  it.each([188, 189, 190])('kural sürümü %i: arama, vur-saklan ve siperli yer yok', (surum) => {
    const arama = vurSaklan(sahne(DUVAR, [rogue(), dev()], { A: o(5, 1), B: o(13, 3) }, surum), [o(5, 3)]);
    expect(tur(arama).adimlar).toEqual([]);
    expect('gizliIz' in c(arama, 'A') || 'turYolu' in c(arama, 'A')).toBe(false);
    const g = sahne(bos([[10, 2, 's'], [10, 3, 's'], [10, 4, 's']]), [goblin(), okcu()], { G: o(12, 1), A: o(2, 1) }, surum);
    expect(tip(tur(g, 15).adimlar)).toEqual(['monster_attack']);
    const scout: Combatant = { ...combatantFromMonster(getMonster('scout'), { id: 'G' }), side: 'enemies' };
    expect(tur(sahne(bos([[11, 2, 'd']]), [scout, okcu()], { G: o(12, 4), A: o(2, 3) }, surum)).adimlar[0]?.type).not.toBe('move');
  });
});
