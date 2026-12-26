/**
 * Görev UNUTULANLAR-1 PR 3: Işınlanma Salonu (`derinlikler-isinlanma-salonu`, yalnız v2, 35×18, 3 ft). Ortadaki yıkık köprünün kırık
 * bölümü lav: yürüyerek geçilmez, atlanır; kalan moloz zorlu zemin; öbür iki köprü düz yol. Çıkış doğu kapısının önünde. Akın'da yok.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import akin from '../../data/akin.json';
import ses from '../../data/ses.json';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { execute, startBattle } from '../battle/index';
import { mk, P1 } from '../battle/fixtures';
import { moveCostFn, terrainAt } from '../battle/movement';
import { neighbors, type Offset } from '../rules/hex';
import type { BattleState } from '../battle/types';
import { haritaOf, setVarsayilanIzgara, V2_FILES } from './maps';

const ID = 'derinlikler-isinlanma-salonu';
beforeAll(() => { setVarsayilanIzgara(2); setDefaultRuleVersion(CURRENT_RULES); });
afterAll(() => setVarsayilanIzgara(1));

const h = (col: number, row: number): Offset => ({ col, row });
function kur(pos: Offset): BattleState {
  const { state } = startBattle('isinlanma', ID, [mk('A', { ownerId: 'p1', speed: 30, strScore: 12 }), mk('F', { side: 'enemies', ownerId: null })], () => 0.5, { map: { id: ID } });
  const combatants = { ...state.combatants, A: { ...state.combatants.A!, pos }, F: { ...state.combatants.F!, pos: h(29, 9) } };
  return { ...state, status: 'active', order: ['A', 'F'], turnIndex: 0, combatants };
}
/** Yalnız orta köprünün satırlarında (6–10) yürüyerek ulaşılanlar. */
function yurunen(s: BattleState, satir: [number, number]): Set<string> {
  const a = s.combatants.A!, cost = moveCostFn(s, a), q = [a.pos!], seen = new Set([`${a.pos!.col},${a.pos!.row}`]);
  while (q.length) {
    const x = q.shift()!;
    for (const n of neighbors(x, { cols: 35, rows: 18 })) {
      const k = `${n.col},${n.row}`;
      if (n.row < satir[0] || n.row > satir[1] || seen.has(k) || cost(n, x) === null) continue;
      seen.add(k); q.push(n);
    }
  }
  return seen;
}

describe('Işınlanma Salonu', () => {
  it('v2 haritası seçicide, sesi var, Akın\'da yok', () => {
    const m = Object.values(V2_FILES).find((x) => x.id === ID)!;
    expect(m.gizli).toBeUndefined();
    expect(haritaOf(kur(h(14, 8)).map)!.size).toMatchObject({ cols: 35, rows: 18 });
    expect((ses.maps as Record<string, unknown>)[ID]).toEqual((ses.maps as Record<string, unknown>)['derinlikler-lav-salonu']);
    expect(JSON.stringify(akin)).not.toContain(ID);
  });
  it('yıkık köprü yürüyerek geçilmez, kuzey ve güney köprüsü geçilir; moloz zorlu, boşluk lav', () => {
    expect(terrainAt(kur(h(14, 8)), h(16, 8)).char).toBe('~');
    for (const x of [h(15, 8), h(17, 8)]) expect(terrainAt(kur(h(14, 8)), x).movement).toBe('difficult');
    // Medium gövde bu ızgarada üç altıgen (3 ft): çapa 14,9 boşluğun batı kıyısı.
    const orta = yurunen(kur(h(12, 9)), [6, 10]);
    expect(orta.has('14,9')).toBe(true);
    expect([...orta].filter((k) => Number(k.split(',')[0]) >= 16)).toEqual([]);
    expect(yurunen(kur(h(12, 4)), [3, 4]).has('21,3')).toBe(true);
    expect(yurunen(kur(h(12, 14)), [13, 14]).has('21,13')).toBe(true);
  });
  it('kırık bölüm iki yönde koşusuz atlanır (6 ft, STR 12+), lav hasarı yok; sonra köprünün kalanından yürünür', () => {
    for (const [a, b] of [[h(14, 9), h(17, 7)], [h(17, 7), h(14, 9)]] as const) {
      const s = kur(a);
      const r = execute(s, { type: 'jump', actorId: 'A', to: b }, P1, () => 0.9);
      if (!r.ok) throw new Error(r.error);
      expect(r.state.combatants.A!.pos).toEqual(b);
      expect(r.state.combatants.A!.hp).toBe(s.combatants.A!.hp);
    }
    expect(yurunen(kur(h(17, 7)), [6, 10]).has('24,8')).toBe(true);
  });
  it('doğu çıkışı kapının önündeki üç altıgen', () => {
    const dogu = [h(30, 7), h(30, 8), h(30, 9)];
    for (const x of dogu) expect(terrainAt(kur(h(14, 8)), x).movement).toBe('normal');
  });
});
