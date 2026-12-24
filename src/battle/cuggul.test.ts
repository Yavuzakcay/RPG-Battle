/** Görev CUGGUL-KAYIT (kural sürümü 181): 36 kayıt ve davranış (saldırmaz, uzaklaşır, ağıyla savunur). */
import { beforeAll, describe, expect, it } from 'vitest';
import veri from '../../data/canavarlar-cuggul.json';
import efsanevi from '../../data/efsanevi.json';
import { cuggulMonsters, getMonster, loadMonsters, selectableKatalogMonsters } from '../data';
import { maps } from '../map/maps';
import { distance, type Offset } from '../rules/hex';
import { seededRng as seeded } from '../rules/dice';
import { chooseCommand } from './ai';
import { legendaryEvents } from './boss';
import { execute } from './commands';
import { combatantFromMonster } from './create';
import { SAVUNMA, sakinCuggul } from './cuggulCore';
import { CUGGUL_VERSION } from './cuggulSurum';
import { opportunityAttacks } from './features';
import { GM, P1, mk } from './fixtures';
import { field } from './k19spells.test';
import { withMonsterTraits } from './monsterTraits';
import { applyEvents, replay } from './reduce';
import { yeniOzel } from './yeniImzaCore';
import type { BattleEvent, BattleState, Combatant, Command } from './types';

const V = CUGGUL_VERSION;
const TABAN = (veri as unknown as { taban: Record<string, { cr: number; tur: number; turGercek: number }> }).taban;
const YER = (veri as unknown as { yer: Record<string, { ortam: string[] }> }).yer;
beforeAll(async () => { await loadMonsters(); });
const h = (col: number, row: number): Offset => ({ col, row });
const C = (s: BattleState, id: string) => s.combatants[id] as Combatant;
const kilic = { label: 'Kılıç', attackBonus: 30, damage: '1d4+1', damageType: 'slashing', ranged: false, spell: false, tag: 'kılıç' };
const kahraman = (id: string, p: Partial<Combatant> = {}) => mk(id, { ownerId: 'p1', hp: 200, maxHp: 200, level: 9, ac: 12, weaponOptions: [kilic], ...p });
const cuggul = (id: string, canavar: string, v = V, p: Partial<Combatant> = {}): Combatant => ({ ...combatantFromMonster(getMonster(canavar), { id, kuralSurumu: v }), ...p }) as Combatant;
const sahne = (parts: Combatant[], pos: Record<string, Offset>, v = V): BattleState => field(parts, pos, v);
const sirasi = (s: BattleState, id: string): BattleState => ({ ...s, turnIndex: s.order.indexOf(id) });
const uygula = (s: BattleState, cmd: Command): { state: BattleState; events: BattleEvent[] } => {
  const id = (cmd as { actorId: string }).actorId;
  const r = execute(s, cmd, C(s, id).side === 'enemies' ? GM : P1, seeded(3));
  if (!r.ok) throw new Error(`${cmd.type}: ${r.error}`);
  expect(replay([{ type: 'battle_started', state: s }, ...r.events] as BattleEvent[])).toEqual(r.state);
  return r;
};
/** Yapay zekâ `id`'nin turunu oynar; komut türleri ve turu bitirmeden önceki durum. */
function tur(s0: BattleState, id: string): { cmds: Command[]; state: BattleState } {
  let s = sirasi(s0, id);
  const cmds: Command[] = [];
  for (let i = 0; i < 12; i++) {
    const cmd = chooseCommand(s);
    cmds.push(cmd);
    if (cmd.type === 'end_turn') break;
    s = uygula(s, cmd).state;
  }
  return { cmds, state: s };
}
const savunur = (s: BattleState, id: string) => !!C(s, id).effects?.some((e) => e.id === SAVUNMA);
const SALDIRI = ['monster_attack', 'multiattack'];

describe('CUGGUL-KAYIT: 36 kayıt', () => {
  it('9 kabile × 4 hâl; CR 1/4/9/15, eğri, Legendary Resistance ve efsanevi eylem; seçicide', () => {
    const list = cuggulMonsters();
    expect(list).toHaveLength(36);
    const secici = new Set(selectableKatalogMonsters().map((m) => m.id));
    for (const m of list) {
      const [, kabile, evre] = /^cuggul-([a-z]+)-(1|2|3|boss)$/.exec(m.id)!;
      const cr = { 1: 1, 2: 4, 3: 9, boss: 15 }[evre as '1'];
      expect([m.cr, m.creatureType, m.avatar], m.id).toEqual([String(cr), 'plant', `boss/${m.id}.webp`]);
      expect(secici.has(m.id), m.id).toBe(true);
      expect(Math.abs(TABAN[m.id]!.turGercek - TABAN[m.id]!.tur) / TABAN[m.id]!.tur, m.id).toBeLessThan(0.15);
      const c = cuggul('X', m.id);
      expect(c.immunities, m.id).toContain('poison');
      expect(c.resources.legendaryResistance ?? 0, m.id).toBe({ 1: 0, 4: 0, 9: 1, 15: 2 }[cr]);
      expect(!!(efsanevi.monsters as Record<string, unknown>)[m.id], m.id).toBe(evre === 'boss');
      expect(m.attacks.some((a) => a.area?.targets === 'enemies' && a.save && a.recharge === 5), m.id).toBe(true);
      expect(yeniOzel(sahne([cuggul('X', m.id)], { X: h(3, 3) }), c)?.savunur, m.id).toEqual(kabile === 'root' ? { kabile, kacFt: 0, agFt: 0, bolgeFt: 15 } : { kabile, kacFt: 30, agFt: 30 });
      for (const o of YER[m.id]!.ortam) expect(maps.some((x) => x.id === o), `${m.id}: ${o}`).toBe(true);
    }
  });
  it('Poisoned bağışıklığı ve Tremorsense savaşa geçer', () => {
    const d = C(withMonsterTraits(sahne([cuggul('D', 'cuggul-forest-2')], { D: h(3, 3) })), 'D');
    expect(JSON.stringify(d.effects)).toContain('Poisoned');
    expect(d.senses?.tremorsense).toBe(60);
  });
});

describe('CUGGUL-KAYIT: davranış (181)', () => {
  it('30 ft dışında düşman: bekler; 30 ft içinde: saldırmadan uzaklaşır', () => {
    const uzak = sahne([cuggul('D', 'cuggul-forest-2'), kahraman('A')], { D: h(12, 3), A: h(2, 3) });
    expect(tur(uzak, 'D').cmds.map((c) => c.type)).toEqual(['end_turn']);
    const yakin = sahne([cuggul('D', 'cuggul-forest-2'), kahraman('A')], { D: h(6, 3), A: h(3, 3) });
    const r = tur(yakin, 'D');
    expect(r.cmds.some((c) => SALDIRI.includes(c.type))).toBe(false);
    expect(r.cmds[0]?.type).toBe('move');
    expect(distance(C(r.state, 'D').pos!, h(3, 3))).toBeGreaterThan(6);
    expect(savunur(r.state, 'D')).toBe(false);
  });
  it('bitişik düşmandan önce Disengage', () => {
    const r = tur(sahne([cuggul('D', 'cuggul-forest-2'), kahraman('A')], { D: h(6, 3), A: h(5, 3) }), 'D');
    expect(r.cmds.slice(0, 2).map((c) => c.type)).toEqual(['disengage', 'move']);
  });
  it('hasar alınca bağlı kabiledaşları (zincirle) savunur; kopuk olan ve başka kabile sakin kalır', () => {
    const s = sahne([cuggul('D', 'cuggul-forest-2'), cuggul('E', 'cuggul-forest-1'), cuggul('F', 'cuggul-forest-1'), cuggul('K', 'cuggul-forest-1'), cuggul('B', 'cuggul-ice-1'), kahraman('A')],
      { D: h(1, 3), E: h(4, 3), F: h(7, 3), K: h(14, 3), B: h(2, 5), A: h(0, 3) });
    const r = uygula(sirasi(s, 'A'), { type: 'attack', actorId: 'A', targetId: 'D', option: kilic } as Command).state;
    expect(C(r, 'D').hp).toBeLessThan(C(s, 'D').hp);
    expect(['D', 'E', 'F', 'K', 'B'].map((id) => savunur(r, id))).toEqual([true, true, true, false, false]);
    expect(tur(r, 'D').cmds.some((c) => SALDIRI.includes(c.type))).toBe(true);
  });
  it('tek vuruşta düşen Cuggul da ağını uyandırır', () => {
    const s = sahne([cuggul('D', 'cuggul-forest-1', V, { hp: 1 }), cuggul('E', 'cuggul-forest-2'), kahraman('A')], { D: h(1, 3), E: h(4, 3), A: h(0, 3) });
    const r = uygula(sirasi(s, 'A'), { type: 'attack', actorId: 'A', targetId: 'D', option: kilic } as Command).state;
    expect([C(r, 'D').hp, savunur(r, 'D'), savunur(r, 'E')]).toEqual([0, false, true]);
  });
  it('sıkışınca (kaçacak yer yok) saldırır ve ağı uyanır', () => {
    const s = sahne([cuggul('D', 'cuggul-forest-2', V, { conditions: ['Grappled'] }), cuggul('E', 'cuggul-forest-1'), kahraman('A')], { D: h(6, 3), E: h(9, 3), A: h(5, 3) });
    const r = tur(s, 'D');
    expect(r.cmds.some((c) => SALDIRI.includes(c.type))).toBe(true);
    expect([savunur(r.state, 'D'), savunur(r.state, 'E')]).toEqual([true, true]);
  });
  it('kaçamıyor ama vuramıyorsa Dodge', () => {
    const r = tur(sahne([cuggul('D', 'cuggul-forest-1', V, { conditions: ['Grappled'] }), kahraman('A')], { D: h(7, 3), A: h(3, 3) }), 'D');
    expect(r.cmds.map((c) => c.type)).toEqual(['dodge', 'end_turn']);
    expect(savunur(r.state, 'D')).toBe(false);
  });
  it('sakinken fırsat saldırısı ve efsanevi eylem yok; savunmadayken var', () => {
    const s = sahne([cuggul('D', 'cuggul-forest-boss'), kahraman('A')], { D: h(6, 3), A: h(5, 3) });
    const uyanik = applyEvents(s, [{ type: 'effect_added', targetId: 'D', effect: { id: SAVUNMA, name: 'x', sourceId: 'D' } }]);
    const adim = (x: BattleState) => opportunityAttacks(x, 'A', { from: h(5, 3), to: h(1, 3) }, seeded(1)).length;
    expect([adim(s), adim(uyanik) > 0]).toEqual([0, true]);
    expect([legendaryEvents(s, 'A', seeded(1)).length, legendaryEvents(uyanik, 'A', seeded(1)).length > 0]).toEqual([0, true]);
  });
  it('yönetilen (taraf değiştirmiş) Cuggul sakin sayılmaz', () => {
    const s = sahne([cuggul('D', 'cuggul-forest-2'), kahraman('A')], { D: h(6, 3), A: h(5, 3) });
    expect(sakinCuggul(s, C(s, 'D'))).toBeDefined();
    expect(sakinCuggul(s, { ...C(s, 'D'), allegiance: { side: 'enemies' } } as Combatant)).toBeUndefined();
  });
  it('180: kural yok; Cuggul sıradan düşman gibi saldırır', () => {
    const s = sahne([cuggul('D', 'cuggul-forest-2', 180), kahraman('A')], { D: h(6, 3), A: h(5, 3) }, 180);
    const r = tur(s, 'D');
    expect(r.cmds.some((c) => SALDIRI.includes(c.type))).toBe(true);
    expect(savunur(r.state, 'D')).toBe(false);
  });
});

describe('CUGGUL-KAYIT: Kök bölgesini savunur (181)', () => {
  const kok = (a: Offset, canavar = 'cuggul-root-2', d = h(7, 3)) => sahne([cuggul('D', canavar), kahraman('A')], { D: d, A: a });
  const yer = (s: BattleState) => C(s, 'D').pos;
  it('15 ft dışındaki düşmana karşı bekler, uzaklaşmaz', () => {
    const r = tur(kok(h(3, 3)), 'D'); // 20 ft
    expect(r.cmds.map((c) => c.type)).toEqual(['end_turn']);
    expect(yer(r.state)).toEqual(h(7, 3));
  });
  it('15 ft içindeki düşmana yerinden saldırır, kıpırdamaz', () => {
    for (const a of [h(6, 3), h(5, 3)]) {
      const r = tur(kok(a), 'D');
      expect(r.cmds.some((c) => SALDIRI.includes(c.type)), JSON.stringify(a)).toBe(true);
      expect(r.cmds.some((c) => c.type === 'move' || c.type === 'dash'), JSON.stringify(a)).toBe(false);
      expect(yer(r.state)).toEqual(h(7, 3));
    }
  });
  it('düşman çıkınca bırakır: kovalamaz, fırsat saldırısı yapmaz', () => {
    const once = tur(kok(h(6, 3)), 'D').state;
    expect(opportunityAttacks(once, 'A', { from: h(6, 3), to: h(2, 3) }, seeded(1))).toEqual([]);
    const cikti: BattleState = { ...once, combatants: { ...once.combatants, A: { ...C(once, 'A'), pos: h(2, 3) }, D: { ...C(once, 'D'), economy: C(kok(h(2, 3)), 'D').economy } } };
    expect(tur(cikti, 'D').cmds.map((c) => c.type)).toEqual(['end_turn']);
  });
  it('hasar alınca da yerinde kalır; ağı uyanmaz', () => {
    const s = sahne([cuggul('D', 'cuggul-root-2'), cuggul('E', 'cuggul-root-1'), kahraman('A')], { D: h(7, 3), E: h(9, 3), A: h(6, 3) });
    const r = uygula(sirasi(s, 'A'), { type: 'attack', actorId: 'A', targetId: 'D', option: kilic } as Command).state;
    expect(C(r, 'D').hp).toBeLessThan(C(s, 'D').hp);
    expect([savunur(r, 'D'), savunur(r, 'E')]).toEqual([false, false]);
    const geri: BattleState = { ...r, combatants: { ...r.combatants, A: { ...C(r, 'A'), pos: h(1, 3) } } };
    const t = tur(geri, 'D');
    expect([t.cmds.map((c) => c.type), yer(t.state)]).toEqual([['end_turn'], h(7, 3)]);
  });
  it('Ulu Kök: efsanevi eylem yalnız bölgesinde düşman varken', () => {
    expect(legendaryEvents(kok(h(3, 3), 'cuggul-root-boss'), 'A', seeded(1))).toEqual([]);
    expect(legendaryEvents(kok(h(5, 3), 'cuggul-root-boss'), 'A', seeded(1)).length).toBeGreaterThan(0);
  });
  it('yere düşmüşse kalkar, sonra saldırır; öteki kabile aynı yerde uzaklaşır', () => {
    const s = sahne([cuggul('D', 'cuggul-root-2', V, { conditions: ['Prone'] }), kahraman('A')], { D: h(7, 3), A: h(6, 3) });
    const r = tur(s, 'D').cmds.map((c) => c.type);
    expect(r[0]).toBe('stand_up');
    expect(r.some((x) => SALDIRI.includes(x))).toBe(true);
    expect(tur(kok(h(6, 3), 'cuggul-rock-2'), 'D').cmds.some((c) => c.type === 'move')).toBe(true);
  });
});
