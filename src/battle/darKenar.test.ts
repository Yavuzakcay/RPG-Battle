/**
 * Dar kenar (ev kuralı, sürüm 145; Dağ Köprü'nün v2 ızgarasında): DC bantları, gövde ortalaması, yürüyüş başına tek zar, düşme,
 * muafiyetler, dikkatli hareket, atlayışla iniş, itmede zar yok, Game Master anahtarı, sürüm kapısı, uçurumdan çıkış, replay.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { GM, mk, P1 } from './fixtures';
import { execute, replay, startBattle } from './index';
import { DAR_KENAR, dikkatliCarpan, kenarDc, kenarDusmeP, kenarVerisi, kenarYeri } from './darKenar';
import { pushOutcome } from './forced';
import { haritaOf, setVarsayilanIzgara } from '../map/maps';
import type { Offset } from '../rules/hex';
import type { Rng } from '../rules/dice';
import type { BattleEvent, BattleState, Combatant, Command } from './types';

beforeAll(() => setVarsayilanIzgara(2));
afterAll(() => setVarsayilanIzgara(1));
const o = (col: number, row: number): Offset => ({ col, row });
const iyi: Rng = () => 0.99, kotu: Rng = () => 0.01;

function savas(pos: Record<string, Offset>, a: Partial<Combatant> = {}, opt: { v?: number; toggles?: Record<string, boolean>; params?: Record<string, Record<string, number>> } = {}): BattleState {
  const st = startBattle('kenar', 'dag', [mk('A', { ownerId: 'p1', hp: 90, maxHp: 90, skills: {}, ...a }), mk('B', { side: 'enemies' })], () => 0.5,
    { map: { id: 'dag-kopru', ...(opt.toggles ? { ruleToggles: opt.toggles } : {}), ...(opt.params ? { ruleParams: opt.params } : {}) }, ...(opt.v ? { kuralSurumu: opt.v } : {}) }).state;
  const combatants = Object.fromEntries(Object.entries(st.combatants).map(([id, c]) => [id, { ...c, pos: pos[id] ?? null }]));
  return { ...st, status: 'active', order: Object.keys(pos), turnIndex: 0, combatants } as BattleState;
}
const run = (s: BattleState, cmd: Command, rng: Rng, ctx = P1) => { const r = execute(s, cmd, ctx, rng); if (!r.ok) throw new Error(r.error); return r; };
const zarlar = (e: BattleEvent[]) => e.filter((x): x is Extract<BattleEvent, { type: 'map_effect' }> => x.type === 'map_effect' && x.rule === DAR_KENAR);
const A = (s: BattleState) => s.combatants.A as Combatant;
const T = { size: 'T' as const };

describe('Dar kenar', () => {
  it('v2 haritada veri var, 144 savaşta ve kapalıyken yok; v1 kaydı 5 ft okunur', () => {
    const s = savas({ A: o(5, 8) });
    expect(s.map?.izgara).toBe(2);
    expect(s.hexFeet).toBe(3);
    expect(kenarVerisi(s)?.ft).toBe(30);
    const eski = savas({ A: o(5, 5) }, {}, { v: 144 });
    expect(eski.map?.izgara).toBeUndefined();
    expect(eski.map?.tiles[0]).toHaveLength(21);
    expect(kenarVerisi(eski)).toBeNull();
    expect(kenarVerisi(savas({ A: o(5, 8) }, {}, { toggles: { darKenar: false } }))).toBeNull();
  });

  it('DC bantları: 75+ 8, 50–74 12, 25–49 15, altı 18; %95 üstü sayılmaz; Game Master parametresi', () => {
    const s = savas({ A: o(5, 8) });
    expect([96, 94, 75, 74, 50, 49, 25, 24].map((p) => kenarDc(s, p))).toEqual([null, 8, 8, 12, 12, 15, 15, 18]);
    expect(kenarDc(savas({ A: o(5, 8) }, {}, { params: { darKenar: { dc75: 10 } } }), 80)).toBe(10);
  });

  // Haritanın tek altıgenli (Tiny) yaratığa %25–74 kenarı ve yanındaki sağlam altıgen.
  const kenarBul = (s: BattleState, dc: number): { ic: Offset; kenar: Offset } => {
    for (const k of Object.keys(haritaOf(s.map)!.kenar!.pay)) {
      const [c, r] = k.split(',').map(Number) as [number, number];
      const at = o(c, r);
      if (kenarYeri(s, A(s), at)?.dc !== dc) continue;
      for (const d of [-1, 1]) if (s.map!.tiles[r]?.[c + d] === '.' && !kenarYeri(s, A(s), o(c + d, r))) return { ic: o(c + d, r), kenar: at };
    }
    throw new Error(`DC ${dc} kenarı yok`);
  };

  it('kötü zar: uçuruma düşer (3d6, Prone, hareket biter); iyi zar: durur; aynı turda aynı yere ikinci zar yok; replay aynı', () => {
    const s0 = savas({ A: o(5, 8) }, T);
    const { ic, kenar } = kenarBul(s0, 12);
    const s = savas({ A: ic, B: o(33, 3) }, T);
    const d = run(s, { type: 'move', actorId: 'A', to: kenar }, kotu);
    expect(zarlar(d.events)).toHaveLength(1);
    expect(zarlar(d.events)[0]?.roll).toMatchObject({ dc: 12, success: false });
    expect(d.state.map!.tiles[A(d.state).pos!.row]![A(d.state).pos!.col]).toBe('u');
    expect(A(d.state).hp).toBeLessThan(90);
    expect(A(d.state).conditions).toContain('Prone');
    expect(execute(d.state, { type: 'move', actorId: 'A', to: ic }, P1, iyi).ok).toBe(false);
    expect(replay([{ type: 'battle_started', state: s }, ...d.events])).toEqual(d.state);

    const g = run(s, { type: 'move', actorId: 'A', to: kenar }, iyi);
    expect(zarlar(g.events)).toHaveLength(1);
    expect(A(g.state).pos).toEqual(kenar);
    const geri = run(g.state, { type: 'move', actorId: 'A', to: ic }, kotu);
    expect(zarlar(run(geri.state, { type: 'move', actorId: 'A', to: kenar }, kotu).events)).toHaveLength(0);
  });

  it('köprü: Medium gövde baştan sona geçer, tek zar atar; DC yoldaki en yüksek', () => {
    const s = savas({ A: o(8, 8), B: o(33, 3) }, { speed: 90 });
    const r = run(s, { type: 'move', actorId: 'A', to: o(25, 8) }, iyi);
    const z = zarlar(r.events);
    expect(z).toHaveLength(1);
    const yol = (r.events.find((e) => e.type === 'moved') as Extract<BattleEvent, { type: 'moved' }>).path;
    expect(z[0]?.roll?.dc).toBe(Math.max(...yol.map((h) => kenarYeri(s, A(s), h)?.dc ?? 0)));
    expect(A(r.state).pos).toEqual(o(25, 8));
  });

  it('uçan, 0 parametreli dikkatli hareket ve kapalı kural: zar yok', () => {
    const { ic, kenar } = kenarBul(savas({ A: o(5, 8) }, T), 12);
    const u = savas({ A: ic, B: o(33, 3) }, { ...T, fly: 60, altitudeFt: 10 });
    expect(kenarYeri(u, A(u), kenar)).toBeNull();
    const k = savas({ A: ic, B: o(33, 3) }, T, { toggles: { darKenar: false } });
    expect(zarlar(run(k, { type: 'move', actorId: 'A', to: kenar }, kotu).events)).toHaveLength(0);
    expect(dikkatliCarpan(savas({ A: ic }, T, { params: { darKenar: { dikkatli: 0 } } }))).toBeNull();
  });

  it('dikkatli hareket: maliyet iki kat, kontrol avantajlı', () => {
    const { ic, kenar } = kenarBul(savas({ A: o(5, 8) }, T), 12);
    const s = savas({ A: ic, B: o(33, 3) }, T);
    const n = run(s, { type: 'move', actorId: 'A', to: kenar }, iyi), d = run(s, { type: 'move', actorId: 'A', to: kenar, dikkatli: true }, iyi);
    const bedel = (e: BattleEvent[]) => (e.find((x) => x.type === 'moved') as Extract<BattleEvent, { type: 'moved' }>).cost;
    expect(bedel(d.events)).toBe(2 * bedel(n.events));
    expect(zarlar(d.events)[0]?.roll?.mode).toBe('advantage');
    expect(zarlar(n.events)[0]?.roll?.mode).toBe('normal');
    expect(kenarDusmeP(A(s), 12, true)).toBeCloseTo(kenarDusmeP(A(s), 12) ** 2);
  });

  it('itilme: zar yok; Medium gövde haritanın uçurumuna itilince düşer (144\'te itme dururdu)', () => {
    const s = savas({ A: o(8, 3), B: o(6, 3) });
    const out = pushOutcome(s, A(s), o(8, 3), o(9, 3));
    expect(out).toMatchObject({ ok: true, kind: 'chasm', fallFeet: 30 });
  });

  it('düşen Medium uçurumdan tırmanarak çıkabilir', () => {
    const s = savas({ A: o(9, 3), B: o(33, 3) }, { skills: { athletics: 15 }, climbMod: 15, speed: 60 });
    let st: BattleState = s, cikti = false;
    for (let t = 0; t < 8 && !cikti; t++) {
      for (const to of [o(8, 3), o(8, 2), o(8, 4)]) {
        const r = execute(st, { type: 'climb', actorId: 'A', to }, P1, iyi);
        if (r.ok) { st = r.state; break; }
      }
      cikti = st.map!.tiles[A(st).pos!.row]![A(st).pos!.col] !== 'u';
      st = { ...st, combatants: { ...st.combatants, A: { ...A(st), movementUsed: 0 } } };
    }
    expect(cikti).toBe(true);
    void GM;
  });
});
