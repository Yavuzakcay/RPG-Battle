/**
 * Görev SIPER-GIZLEN (kural sürümü 188; SRD 5.2.1 s. 183 Hide): yer şartı gözcünün yönüne bağlı, hareket gizlenmeyi kendiliğinden
 * bitirmez. Sahneler 5 ft (15×7) ve 3 ft (Şehir Meydanı, 25×12 fikstür) ızgarada; 187 ve altı eski davranış.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { execute, startBattle } from './index';
import type { BattleEvent, BattleState, Combatant, Command, MapObject } from './index';
import { P1, mk, scripted, sword, zero } from './fixtures';
import { hideCheck, noticeEvents } from './stealth';
import { SIPER_GIZLEN_VERSION } from './siperGizlenSurum';
import { applyEvents } from './reduce';
import { registerFixtureMap } from '../map/fixtures/ucFt';
import { setVarsayilanIzgara } from '../map/maps';
import type { Offset } from '../rules/hex';

registerFixtureMap();
afterEach(() => { setVarsayilanIzgara(1); registerFixtureMap(); });

const o = (col: number, row: number): Offset => ({ col, row });
const bas = (cols: number, rows: number, patch: Array<[number, number, string]> = [], fill = '.'): string[] => {
  const t = Array.from({ length: rows }, () => fill.repeat(cols).split(''));
  for (const [c, r, ch] of patch) (t[r] as string[])[c] = ch;
  return t.map((r) => r.join(''));
};
const sutun = (col: number, r0: number, r1: number, ch: string): Array<[number, number, string]> => Array.from({ length: r1 - r0 + 1 }, (_, i) => [col, r0 + i, ch]);

const A = (p: Partial<Combatant> = {}) => mk('A', { ownerId: 'p1', modifiers: { ...zero, dex: 3 }, speed: 60, ...p });
const B = (p: Partial<Combatant> = {}) => mk('B', { side: 'enemies', hp: 50, maxHp: 50, ...p });

interface Sahne { map?: string; tiles?: string[]; at: Record<string, Offset>; parts?: Combatant[]; surum?: number; objects?: MapObject[] }
function sahne({ map = 'volkan', tiles, at, parts = [A(), B()], surum, objects }: Sahne): BattleState {
  const { state } = startBattle('s', 'd-z-zemin', parts, scripted(...parts.map((_, i) => [20, 20 - i] as [number, number])), { map: { id: map } });
  const combatants = Object.fromEntries(Object.entries(state.combatants).map(([id, c]) => [id, { ...(c as Combatant), pos: at[id] ?? null }]));
  const m = state.map as NonNullable<BattleState['map']>;
  return { ...state, status: 'active', combatants, map: { ...m, ...(tiles ? { tiles } : {}), objects: objects ?? [] }, ...(surum ? { kuralSurumu: surum } : {}) };
}
const gizli = (s: BattleState, dc = 18, id = 'A'): BattleState => ({ ...s, combatants: { ...s.combatants, [id]: { ...(s.combatants[id] as Combatant), hidden: { dc } } } });
const oyna = (s: BattleState, cmd: Command, ...rolls: Array<[number, number]>) => {
  const r = execute(s, cmd, P1, scripted(...rolls));
  if (!r.ok) throw new Error(r.error);
  return r;
};
const nedenler = (events: readonly BattleEvent[]) => events.flatMap((e) => (e.type === 'revealed' ? [e.reason] : []));
const yuru = (s: BattleState, to: Offset) => { const r = oyna(s, { type: 'move', actorId: 'A', to }); return { neden: nedenler(r.events), gizli: r.state.combatants.A?.hidden ?? null, r }; };
const yer = (s: BattleState, at?: Offset) => { const c = hideCheck(s, s.combatants.A as Combatant, at ?? s.combatants.A?.pos ?? null); return c.ok ? c.spot?.tur : c.reason; };
const gizlen = (s: BattleState) => { const r = execute(s, { type: 'hide', actorId: 'A' }, P1, scripted([20, 18])); return r.ok ? r.state.combatants.A?.hidden : r.error; };
const nesne = (kind: MapObject['kind'], col: number, row: number, p: Partial<MapObject> = {}): MapObject => ({ id: `${kind}-${col}-${row}`, kind, at: o(col, row), hp: 20, maxHp: 20, ...p } as MapObject);

describe('yer şartı: seni gören her düşmana göre siper', () => {
  it('tezgâhın arkası yer, önü değil; aynı tezgâh öbür yandan bakan düşmana siper vermez', () => {
    const tezgah = bas(15, 7, sutun(7, 1, 5, 'x'));
    const arka = sahne({ tiles: tezgah, at: { A: o(5, 3), B: o(12, 3) } });
    expect(yer(arka)).toBe('siper');
    expect(gizlen(arka)).toEqual({ dc: 21 });
    expect(yer(arka, o(9, 3))).toBe('exposed');
    const on = sahne({ tiles: tezgah, at: { A: o(9, 3), B: o(12, 3) } });
    expect(gizlen(on)).toBe('Gizlenilemez: B seni görüyor, arada siper yok.');
    const iki = sahne({ tiles: tezgah, parts: [A(), B(), B({ id: 'C', name: 'C' })], at: { A: o(5, 3), B: o(12, 3), C: o(1, 3) } });
    expect(hideCheck(iki, iki.combatants.A as Combatant)).toMatchObject({ ok: false, reason: 'exposed', exposedTo: 'C' });
  });
  it('Şehir Meydanı (3 ft): tezgâhın arkası ve önü', () => {
    setVarsayilanIzgara(2);
    const s = sahne({ map: 'sehir-meydani', at: { A: o(13, 8), B: o(16, 4) } });
    expect([s.hexFeet, s.multiHex, yer(s), yer(s, o(12, 6))]).toEqual([3, true, 'siper', 'exposed']);
    expect(yer({ ...s, kuralSurumu: 187 }, o(8, 10))).toBe('notSpot');
  });
  it('ev köşesi: hiçbir düşmanın görmediği yerde açık zeminde de gizlenilir; köşeyi dönünce olmaz', () => {
    expect(sahne({ map: 'uc-ft-ornek', at: {} }).hexFeet).toBe(3);
    for (const s of [
      sahne({ tiles: bas(15, 7, sutun(7, 2, 6, 's')), at: { A: o(5, 5), B: o(10, 5) } }),
      sahne({ map: 'uc-ft-ornek', at: { A: o(9, 6), B: o(16, 6) } }),
    ]) {
      expect(yer(s)).toBe('gorunmez');
      expect(gizlen(s)).toEqual({ dc: 21 });
      expect(gizlen({ ...s, kuralSurumu: 187 })).toMatch(/^Burada gizlenilemez \(/);
    }
    expect(yer(sahne({ tiles: bas(15, 7, sutun(7, 2, 6, 's')), at: { A: o(5, 0), B: o(10, 0) } }))).toBe('exposed');
  });
  it('siper veren her zemin ve görüşü kesen duvar, kapalı kapı her haritada; siper vermeyen zemin değil', () => {
    const dene = (ch: string) => yer(sahne({ tiles: bas(15, 7, sutun(7, 0, 6, ch)), at: { A: o(5, 3), B: o(12, 3) } }));
    expect(Object.fromEntries(['r', 'c', 'k', 'v', 'e', 'm', 'x', 'g', 'd'].map((c) => [c, dene(c)]))).toEqual(Object.fromEntries(['r', 'c', 'k', 'v', 'e', 'm', 'x', 'g', 'd'].map((c) => [c, 'siper'])));
    expect(['a', 's', 'O'].map(dene)).toEqual(['gorunmez', 'gorunmez', 'gorunmez']);
    expect(['.', 't', 'p', 'w', '~'].map(dene)).toEqual(['exposed', 'exposed', 'exposed', 'exposed', 'exposed']);
  });
  it('siper veren nesneler: sandık, devrik masa, ağaç, çadır, kapalı kapı; açık kapı ve dik masa vermez', () => {
    const dene = (kind: MapObject['kind'], state?: MapObject['state']) => yer(sahne({ tiles: bas(15, 7), at: { A: o(5, 3), B: o(12, 3) },
      objects: sutun(7, 0, 6, '').map(([c, r]) => nesne(kind, c, r, state ? { state } : {})) }));
    expect([dene('chest'), dene('table', 'tipped')]).toEqual(['siper', 'siper']);
    expect([dene('tree'), dene('tent'), dene('door', 'closed')]).toEqual(['gorunmez', 'gorunmez', 'gorunmez']);
    expect([dene('door', 'open'), dene('table')]).toEqual(['exposed', 'exposed']);
  });
  it('araya giren yaratık siper sayılmaz; Naturally Stealthy büyük yaratığın yanında her yerde', () => {
    const s = (traits: string[]) => sahne({ tiles: bas(15, 7), parts: [A({ size: 'S', traits } as Partial<Combatant>), B(), mk('D', { size: 'L' })], at: { A: o(5, 3), B: o(12, 3), D: o(6, 3) } });
    expect(yer(s([]))).toBe('exposed');
    expect(yer(s(['naturally-stealthy']))).toBe('yaratik');
  });
  it('uyuyan, bayılmış ya da ölü düşman gözcü değil; Blinded düşman görmez', () => {
    const s = (p: Partial<Combatant>) => yer(sahne({ tiles: bas(15, 7), parts: [A(), B(p)], at: { A: o(5, 3), B: o(9, 3) } }));
    expect([s({}), s({ asleep: true }), s({ conditions: ['Unconscious'] }), s({ hp: 0 }), s({ conditions: ['Blinded'] })]).toEqual(['exposed', 'gorunmez', 'gorunmez', 'gorunmez', 'gorunmez']);
  });
  it('bitişikteki düşman siper olsa da fark eder (aynen)', () => {
    const s = sahne({ tiles: bas(15, 7, [[5, 3, 'x']]), at: { A: o(5, 3), B: o(6, 3) } });
    expect(gizlen(s)).toBe('Gizlenilemez: B hemen yanında, seni görüyor.');
    const g = gizli(s, 30);
    expect(nedenler(noticeEvents(g, g.combatants.B as Combatant))).toEqual(['B yanı başında fark etti']);
  });
});

describe('hareket: bittiği yerde denetlenir', () => {
  const iki = bas(15, 7, [...sutun(4, 2, 4, 'x'), ...sutun(8, 2, 4, 'x')]);
  it('siperden sipere geçiş gizli kalır; açıkta biten ortaya çıkar', () => {
    const s = gizli(sahne({ tiles: iki, at: { A: o(3, 3), B: o(13, 3) } }));
    expect(yuru(s, o(7, 3))).toMatchObject({ neden: [], gizli: { dc: 18 } });
    expect(yuru(s, o(6, 0))).toMatchObject({ neden: ['B görüyor, siper yok'], gizli: null });
    // Eski sürüm: nereye olursa olsun yürüyen ortaya çıkar.
    expect(yuru({ ...s, kuralSurumu: 187 }, o(7, 3))).toMatchObject({ neden: ['yürüdü'], gizli: null });
  });
  it('3 ft ızgarada da: iki tezgâh arası ve açıkta bitiş', () => {
    const tiles = bas(25, 12, [...sutun(6, 3, 9, 'x'), ...sutun(13, 3, 9, 'x')]);
    const s = gizli(sahne({ map: 'uc-ft-ornek', tiles, at: { A: o(3, 6), B: o(22, 6) } }));
    expect([yer({ ...s, combatants: { ...s.combatants, A: { ...(s.combatants.A as Combatant), hidden: null } } }), yuru(s, o(11, 6)).neden, yuru(s, o(9, 0)).neden]).toEqual(['siper', [], ['B görüyor, siper yok']]);
  });
  it('siperde yalnız pasif Algı: DC\'ye yeten düşman bulur', () => {
    const s = (dc: number) => gizli(sahne({ tiles: iki, parts: [A(), B({ skills: { perception: 8 } })], at: { A: o(3, 3), B: o(13, 3) } }), dc);
    expect(yuru(s(18), o(7, 3)).neden).toEqual(['B fark etti']);
    expect(yuru(s(19), o(7, 3)).neden).toEqual([]);
  });
  it('düşmanın yanından onun görüşünde geçen ortaya çıkar; uyuyanın, bayılmışın yanından geçen çıkmaz', () => {
    // Tek altıgenlik koridor: 3. satır; B koridorun kenarındaki oyukta.
    const patch: Array<[number, number, string]> = [];
    for (let c = 0; c < 15; c++) for (let r = 0; r < 7; r++) if (r !== 3 && !(c === 6 && r === 2)) patch.push([c, r, 's']);
    const s = (p: Partial<Combatant> = {}) => gizli(sahne({ tiles: bas(15, 7, [...patch, [10, 3, 'x']]), parts: [A(), B(p)], at: { A: o(2, 3), B: o(6, 2) } }), 30);
    const gec = yuru(s(), o(12, 3));
    expect(gec).toMatchObject({ neden: ['B yanı başında fark etti'], gizli: null });
    expect(yuru(s({ asleep: true }), o(12, 3)).gizli).toEqual({ dc: 30 });
    expect(yuru(s({ conditions: ['Unconscious'] }), o(12, 3)).gizli).toEqual({ dc: 30 });
    // Yaratığın önünden geçmeden, koridorun başında duran görülmez.
    expect(yuru(s(), o(3, 3)).neden).toEqual([]);
  });
  it('atlama aynı kural: sipere inen gizli kalır, açığa inen çıkar; 187\'de hep çıkar', () => {
    const s = (row: number) => gizli(sahne({ tiles: iki, parts: [A({ strScore: 20 }), B()], at: { A: o(7, row), B: o(13, 3) } }));
    const atla = (b: BattleState, to: Offset) => nedenler(oyna(b, { type: 'jump', actorId: 'A', to }).events);
    expect([atla(s(5), o(7, 3)), atla(s(2), o(7, 0)), atla({ ...s(5), kuralSurumu: 187 }, o(7, 3))]).toEqual([[], ['B görüyor, siper yok'], ['atladı']]);
  });
  it('kuma gömülen durduğu sürece gizli; yürüyüp açıkta bitirince çıkar, kaya ardında bitirince kalır', () => {
    const s = sahne({ map: 'col', tiles: bas(15, 7, sutun(8, 2, 4, 'r')), at: { A: o(3, 0), B: o(13, 0) } });
    expect(yer(s)).toBe('zemin');
    const g = gizli(s, 21);
    const bitti = oyna(g, { type: 'end_turn', actorId: 'A' });
    expect(bitti.state.combatants.A?.hidden).toEqual({ dc: 21 });
    expect(yuru(g, o(5, 0)).neden).toEqual(['B görüyor, siper yok']);
    expect(yuru(g, o(6, 5)).gizli).toEqual({ dc: 21 });
  });
  it('saldırı ve sözlü büyü eskisi gibi ortaya çıkarır', () => {
    const s = gizli(sahne({ tiles: iki, parts: [A({ attacks: [], weaponOptions: [] }), B()], at: { A: o(12, 3), B: o(13, 3) } }));
    for (const surum of [187, SIPER_GIZLEN_VERSION]) {
      expect(nedenler(oyna({ ...s, kuralSurumu: surum }, { type: 'attack', actorId: 'A', targetId: 'B', option: sword }, [20, 15], [20, 15], [8, 4]).events)).toEqual(['saldırdı']);
    }
  });
  it('uyuyan gruplu harita aynı: hareketin ele vermesi 187 = 188', () => {
    const s = gizli(sahne({ tiles: bas(15, 7), parts: [A(), B()], at: { A: o(3, 3), B: o(13, 3) } }), 18);
    const grup = (b: BattleState): BattleState => ({ ...b, groups: [{ id: 'g', state: 'alarmed', hexes: [o(13, 3)], members: ['B'] }] as unknown as BattleState['groups'] });
    for (const surum of [187, 188]) {
      expect([surum, yuru({ ...grup(s), kuralSurumu: surum }, o(5, 3)).gizli]).toEqual([surum, { dc: 18 }]);
      expect([surum, yuru({ ...grup(gizli(s, 9)), kuralSurumu: surum }, o(5, 3)).neden]).toEqual([surum, ['B fark etti']]);
    }
  });
  it('olaylardan aynı durum çıkar (replay)', () => {
    const s = gizli(sahne({ tiles: iki, at: { A: o(3, 3), B: o(13, 3) } }));
    const r = oyna(s, { type: 'move', actorId: 'A', to: o(6, 0) });
    expect(nedenler(r.events)).toEqual(['B görüyor, siper yok']);
    expect(applyEvents(s, r.events)).toEqual(r.state);
  });
});

describe('Supreme Sneak ve Cunning Action: çift ceza yok', () => {
  it('Stealth Attack kullanılan turda yürüyüş yarım siperde bitince ayrıca cezalandırılmaz; tur sonu ¾ ister', () => {
    const kur = (ch: string) => {
      const s = gizli(sahne({ tiles: bas(15, 7, sutun(8, 2, 4, ch)), at: { A: o(5, 1), B: o(13, 3) } }));
      return { ...s, combatants: { ...s.combatants, A: { ...(s.combatants.A as Combatant), traitTurns: { 'supreme-sneak': `${s.round}:${s.turnIndex}` } } } } as BattleState;
    };
    const yarim = yuru(kur('x'), o(7, 3));
    expect(yarim.neden).toEqual([]);
    expect(nedenler(oyna(yarim.r.state, { type: 'end_turn', actorId: 'A' }).events)).toEqual(['B: siper yok (Supreme Sneak)']);
    const ucDort = yuru(kur('m'), o(7, 3));
    expect(nedenler([...ucDort.r.events, ...oyna(ucDort.r.state, { type: 'end_turn', actorId: 'A' }).events])).toEqual([]);
  });
  it('Cunning Action ile gizlenip siperden sipere geçen gizli kalır', () => {
    const s = sahne({ tiles: bas(15, 7, [...sutun(4, 2, 4, 'x'), ...sutun(8, 2, 4, 'x')]), parts: [A({ bonusActions: ['hide'] }), B()], at: { A: o(3, 3), B: o(13, 3) } });
    const h = oyna(s, { type: 'hide', actorId: 'A', bonus: true }, [20, 18]);
    expect(h.state.combatants.A?.hidden).toEqual({ dc: 21 });
    expect(yuru(h.state, o(7, 3)).gizli).toEqual({ dc: 21 });
  });
});
