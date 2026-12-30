/** Volkan'da lav üstünden ada atlaması (`lavJump` harita kuralı, veri güdümlü): mesafe sınırsız, riskli. */
import { describe, it, expect } from 'vitest';
import { execute, replay, startBattle } from './index';
import type { BattleEvent, BattleState, Combatant } from './index';
import type { Offset } from '../rules/hex';
import { seededRng } from '../rules/dice';
import { islandOf, jumpRisk, jumpTargets } from './jumprisk';
import { getMap } from '../map/maps';
import { chooseCommand } from './ai';
import { mk, P1, scripted, zero } from './fixtures';

const o = (col: number, row: number): Offset => ({ col, row });
/** 15×7 düz zemin; verilen satırlar baştan sona lav (dikey atlamada aşılan kanal). */
function board(lavaRows: number[], patch: Array<[Offset, string]> = []): string[] {
  const rows = Array.from({ length: 7 }, (_, r) => (lavaRows.includes(r) ? '~' : '.').repeat(15).split(''));
  for (const [h, ch] of patch) (rows[h.row] as string[])[h.col] = ch;
  return rows.map((r) => r.join(''));
}
function arena(tiles: string[], a: Partial<Combatant> = {}, mapId = 'volkan', posA = o(7, 2), posB = o(0, 0)): BattleState {
  const parts = [mk('A', { ownerId: 'p1', initiativeBonus: 5, strScore: 18, hp: 30, maxHp: 30, ...a }), mk('B', { side: 'enemies' })];
  const { state } = startBattle('j', 'd-z-zemin', parts, scripted([20, 10], [20, 10]), { map: { id: mapId } });
  const combatants = { ...state.combatants };
  combatants.A = { ...(combatants.A as Combatant), pos: posA };
  combatants.B = { ...(combatants.B as Combatant), pos: posB };
  return { ...state, status: 'active', turnIndex: state.order.indexOf('A'), combatants, map: { ...(state.map as NonNullable<BattleState['map']>), tiles } };
}
/** (7,2) → (7,4): 3. satırdaki lavın üstünden (1 altıgen) atlama. */
const jump = (s: BattleState, d20: number, to = o(7, 4)) => {
  const r = execute(s, { type: 'jump', actorId: 'A', to }, P1, scripted([20, d20], [6, 3], [6, 3], [20, 15]));
  if (!r.ok) throw new Error(r.error);
  return r;
};
const errorOf = (r: ReturnType<typeof execute>) => (r.ok ? '' : r.error);
/** Sütunlar halinde lav duvarları: verilen sütunlar baştan sona lav (dikey adalar). */
const walls = (cols: number[]) => Array.from({ length: 7 }, () => Array.from({ length: 15 }, (_, c) => (cols.includes(c) ? '~' : '.')).join(''));
const check = (events: BattleEvent[]) => events.find((e): e is Extract<BattleEvent, { type: 'jump_check' }> => e.type === 'jump_check');

describe('ada belleği', () => {
  it('aynı adanın altıgenleri aynı kümeyi verir; zemin ya da nesne değişince yeniden taranır', () => {
    const s = arena(board([3]));
    const ust = islandOf(s, o(7, 2));
    expect([ust.size, islandOf(s, o(0, 0)) === ust, islandOf(s, o(0, 5)).has('7,2'), islandOf(s, o(7, 3)).size]).toEqual([45, true, false, 0]);
    // Çöken altıgen (`tile_changed`): yeni harita nesnesi; aynı nesnede yerinde değişen satır da görülür.
    const kopru = { ...s, map: { ...s.map!, tiles: board([3], [[o(7, 3), '.']]) } };
    expect(islandOf(kopru, o(7, 2)).size).toBe(91);
    s.map!.tiles[3] = `${s.map!.tiles[3]!.slice(0, 7)}.${s.map!.tiles[3]!.slice(8)}`;
    expect(islandOf(s, o(7, 2)).size).toBe(91);
    // Köprüye konan kapı adayı böler.
    const kapi: BattleState = { ...kopru, map: { ...kopru.map!, objects: [{ id: 'k', kind: 'door', at: o(7, 3), hp: 18 }] } };
    expect(islandOf(kapi, o(7, 2)).size).toBe(45);
  });
});

describe('lav üstünden atlama (lavJump)', () => {
  it('DC = 10 + 2 × (lav altıgeni − 1); bonus Athletics; olasılıklar', () => {
    const s = arena(board([3]), { skills: { athletics: 2 } });
    const risk = jumpRisk(s, s.combatants.A as Combatant, o(7, 2), o(7, 4));
    expect(risk).toMatchObject({ dc: 10, bonus: 2, skill: 'athletics' });
    // Toplam ≥ 10: d20 ≥ 8 → 8..20 = 13 yüz; 1 düşer; 2..7 yanar (6 yüz).
    expect(risk?.pSafe).toBeCloseTo(13 / 20);
    expect(risk?.pBurn).toBeCloseTo(6 / 20);
    expect(risk?.pFall).toBeCloseTo(1 / 20);
    const wide = arena(board([3, 4]), { skills: { athletics: 2 } });
    expect(jumpRisk(wide, wide.combatants.A as Combatant, o(7, 2), o(7, 5))?.dc).toBe(12);
  });
  it('başarı: hedefe güvenle iner, günlükte "14 vs DC 10, başarılı"', () => {
    const r = jump(arena(board([3]), { modifiers: { ...zero, str: 4 } }), 10);
    expect(check(r.events)).toMatchObject({ natural: 10, total: 14, dc: 10, outcome: 'safe' });
    expect(r.state.combatants.A?.pos).toEqual(o(7, 4));
    expect(r.state.combatants.A?.hp).toBe(30);
  });
  it('yetmezse hedefe iner ama yanar: 2d6 ateş ve Burning', () => {
    const r = jump(arena(board([3])), 5);
    expect(check(r.events)?.outcome).toBe('burned');
    expect(r.state.combatants.A?.pos).toEqual(o(7, 4));
    expect(r.state.combatants.A?.hp).toBe(24);
    expect(r.state.combatants.A?.conditions).toContain('Burning');
    const burn = r.events.find((e) => e.type === 'map_effect' && e.rule === 'lavJump');
    expect(burn).toMatchObject({ damage: { rolls: [3, 3], type: 'fire' }, addCondition: 'Burning' });
  });
  // Lav kuralı (Görev BIYOM-BINEK, 224; kullanıcı kararı): kıyılı lava düşen yanıp kıyıya çıkar; 223 ve altı ölür.
  it('doğal 1 lava düşer (223: ölür, 224 kıyılı lav: yanar); doğal 20 bonus ne olursa olsun güvenli', () => {
    const yeni = jump(arena(board([3]), { hp: 200, maxHp: 200 }), 1);
    expect(check(yeni.events)?.outcome).toBe('fell');
    expect(yeni.state.combatants.A?.life).toBe('alive');
    expect(yeni.state.combatants.A?.hp).toBeLessThan(200);
    const fell = jump({ ...arena(board([3])), kuralSurumu: 223 }, 1);
    expect(check(fell.events)?.outcome).toBe('fell');
    expect(fell.state.combatants.A?.life).toBe('dead');
    expect(fell.events.some((e) => e.type === 'jumped')).toBe(false);
    const weak = arena(board([3, 4]), { modifiers: { ...zero, str: -5 }, strScore: 20 });
    const lucky = jump(weak, 20, o(7, 5));
    expect(check(lucky.events)).toMatchObject({ natural: 20, outcome: 'safe' });
  });
  it('uçan zarsız geçer; lavsız kanal (normal zemin) zarsız', () => {
    const fly = jump(arena(board([3]), { fly: 30 }), 1);
    expect(check(fly.events)).toBeUndefined();
    expect(fly.state.combatants.A?.pos).toEqual(o(7, 4));
    const plain = jump(arena(board([], [[o(7, 3), 'n']])), 1);
    expect(check(plain.events)).toBeUndefined();
    expect(plain.state.combatants.A?.life).toBe('alive');
  });
  it('Burning: tur başında 1d6 ateş, DEX DC 10 ile söner', () => {
    const s = jump(arena(board([3])), 5).state;
    // Sıra B'de; B turunu bitirince A'nın turu başlar: önce yanma (1d6), sonra DEX save.
    const atB = { ...s, turnIndex: s.order.indexOf('B') };
    const r = execute(atB, { type: 'end_turn', actorId: 'B' }, { playerId: 'gm', isGm: true }, scripted([6, 4], [20, 15], [6, 1]));
    if (!r.ok) throw new Error(r.error);
    const fx = r.events.filter((e): e is Extract<BattleEvent, { type: 'map_effect' }> => e.type === 'map_effect' && e.rule === 'lavJump');
    expect(fx[0]).toMatchObject({ text: 'yanıyor', damage: { applied: 4, type: 'fire' } });
    expect(fx[1]).toMatchObject({ text: 'alevi söndürmek', roll: { label: 'DEX save', dc: 10, success: true }, removeCondition: 'Burning' });
    expect(r.state.combatants.A?.conditions).not.toContain('Burning');
  });
  it('tohumlu ve tekrar oynatılabilir: aynı tohum aynı sonuç; olaylardan aynı durum', () => {
    const s = arena(board([3]));
    const a = execute(s, { type: 'jump', actorId: 'A', to: o(7, 4) }, P1, seededRng(42));
    const b = execute(s, { type: 'jump', actorId: 'A', to: o(7, 4) }, P1, seededRng(42));
    expect(a).toEqual(b);
    if (!a.ok) throw new Error(a.error);
    expect(replay([{ type: 'battle_started', state: s }, ...a.events])).toEqual(a.state);
  });
  it('mesafe sınırı yok: STR 8, 5 lav satırının üstünden uzak adaya; DC 18; tüm hareketi harcar', () => {
    const s = arena(board([1, 2, 3, 4, 5]), { strScore: 8 }, 'volkan', o(7, 0), o(0, 0));
    const risk = jumpRisk(s, s.combatants.A as Combatant, o(7, 0), o(7, 6));
    expect(risk).toMatchObject({ dc: 18, over: expect.any(Array) });
    expect(risk?.over).toHaveLength(5);
    const r = jump(s, 20, o(7, 6));
    expect(check(r.events)).toMatchObject({ dc: 18, over: 5, outcome: 'safe' });
    expect(r.state.combatants.A?.pos).toEqual(o(7, 6));
    expect(r.state.combatants.A?.movementUsed).toBe(6);
  });
  it('ada bazlı: ilk adanın her boş altıgenine atlanır; ikincisine (üçüncü adayı atlayarak) atlanamaz; ada içinden atlanır', () => {
    // Satır 2 ve 4 lav: satır 3 ince bir ada (X), 5–6 karşı kıyı (Y). A (7,1) lav kenarında.
    const s = arena(board([2, 4]), {}, 'volkan', o(7, 1), o(0, 0));
    expect(jump(s, 20, o(7, 3)).state.combatants.A?.pos).toEqual(o(7, 3));
    // X'in uzaktaki altıgeni de olur: hat önce lav, sonra X'in karası.
    expect(jump(s, 20, o(3, 3)).state.combatants.A?.pos).toEqual(o(3, 3));
    // Y'ye her hat X'in üstünden geçer: adayı atlayıp üçüncüye yasak.
    expect(errorOf(execute(s, { type: 'jump', actorId: 'A', to: o(7, 5) }, P1, scripted()))).toContain('üçüncü bir adanın');
    expect(jumpRisk(s, s.combatants.A as Combatant, o(7, 1), o(7, 5))).toBeNull();
    // İçeriden (7,0): hattaki kendi adasının karası (7,1) sayılmaz, engel olmaz; lav 1, DC 10.
    const inland = arena(board([2, 4]), {}, 'volkan', o(7, 0), o(0, 0));
    expect(jumpRisk(inland, inland.combatants.A as Combatant, o(7, 0), o(7, 3))?.dc).toBe(10);
    expect(jump(inland, 20, o(7, 3)).state.combatants.A?.pos).toEqual(o(7, 3));
    // Lavın kendisine inilmez.
    expect(errorOf(execute(s, { type: 'jump', actorId: 'A', to: o(7, 2) }, P1, scripted()))).not.toBe('');
  });
  it('küçük adanın kenarında düşman dursa da hat kesilmez: arkasındaki boş altıgene atlanır', () => {
    // Her yer lav; A'nın adası satır 0–1, küçük ada (7,3) (7,4) (6,4). Kenardaki (7,3)'te düşman.
    const tiles = board([2, 3, 4, 5, 6], [[o(7, 3), '.'], [o(7, 4), '.'], [o(6, 4), '.']]);
    const s = arena(tiles, {}, 'volkan', o(7, 1), o(7, 3));
    expect(errorOf(execute(s, { type: 'jump', actorId: 'A', to: o(7, 3) }, P1, scripted()))).toContain('dolu');
    const risk = jumpRisk(s, s.combatants.A as Combatant, o(7, 1), o(7, 4));
    expect(risk?.over).toEqual([o(7, 2)]);
    expect(risk?.dc).toBe(10);
    expect(jump(s, 20, o(7, 4)).state.combatants.A?.pos).toEqual(o(7, 4));
    expect(jump(s, 20, o(6, 4)).state.combatants.A?.pos).toEqual(o(6, 4));
  });
  it('aynı adaya lav üstünden atlanmaz (yürünür); DC hedefe giden hattın ilk karaya kadarki lavından', () => {
    // Satır 3'te sütun 3–11 lav körfezi; kenarlar karayla bağlı: tek ada.
    const bay = board([], Array.from({ length: 9 }, (_, i) => [o(3 + i, 3), '~'] as [Offset, string]));
    const s = arena(bay, {}, 'volkan', o(7, 2), o(0, 0));
    expect(errorOf(execute(s, { type: 'jump', actorId: 'A', to: o(7, 4) }, P1, scripted()))).toContain('Aynı adaya atlanmaz');
    // Lav sütunları 5–6: (4,3) → (7,2) hattı (5,2) (6,3) lav → DC 12; (9,1) adanın içinde, hattın ilk karası (7,1).
    const w = arena(walls([5, 6]), {}, 'volkan', o(4, 3), o(0, 0));
    const risk = jumpRisk(w, w.combatants.A as Combatant, o(4, 3), o(7, 2));
    expect(risk?.over).toEqual([o(5, 2), o(6, 3)]);
    expect(risk?.dc).toBe(12);
    expect(jumpRisk(w, w.combatants.A as Combatant, o(4, 3), o(9, 1))?.dc).toBe(12);
    expect(jump(w, 20, o(9, 1)).state.combatants.A?.pos).toEqual(o(9, 1));
  });
  it('jumpTargets (arayüz ve yapay zekâ için tek kaynak): dolu altıgen yok, düşmanlı ada var, DC ve doğal 1', () => {
    const tiles = board([2, 3, 4, 5, 6], [[o(7, 3), '.'], [o(7, 4), '.'], [o(6, 4), '.']]);
    const s = arena(tiles, {}, 'volkan', o(7, 1), o(7, 3));
    const t = jumpTargets(s, s.combatants.A as Combatant);
    const keys = t.map((x) => `${x.to.col},${x.to.row}`);
    expect(keys).not.toContain('7,3'); // düşman orada
    expect(keys).toEqual(expect.arrayContaining(['7,4', '6,4']));
    expect(t.find((x) => x.to.col === 7 && x.to.row === 4)).toMatchObject({ lava: 1, dc: 10, pFall: 0.05 });
    // Her hedef komutla da geçerli (tek kural).
    for (const x of t) expect(execute(s, { type: 'jump', actorId: 'A', to: x.to }, P1, scripted([20, 20])).ok).toBe(true);
  });
  it('gerçek Volkan: adanın içindeki savaşçı orta adaya ve küçük adalara atlayabilir', () => {
    const { state } = startBattle('v', 'd-z-zemin', [mk('A', { ownerId: 'p1', initiativeBonus: 5 }), mk('B', { side: 'enemies' })],
      scripted([20, 10], [20, 10]), { map: { id: 'volkan' } });
    // Bor'un başlangıcı (sütun 3, satır 4): adanın içi, lav kenarında değil.
    const s: BattleState = { ...state, status: 'active', turnIndex: state.order.indexOf('A'),
      combatants: { ...state.combatants, A: { ...(state.combatants.A as Combatant), pos: o(2, 3) }, B: { ...(state.combatants.B as Combatant), pos: o(12, 3) } } };
    const t = jumpTargets(s, s.combatants.A as Combatant);
    const islands = new Set(t.map((x) => (s.map?.tiles[x.to.row]?.[x.to.col] === 'H' ? 'orta' : `${x.to.col},${x.to.row}`)));
    expect(islands.has('orta')).toBe(true);
    expect(t.length).toBeGreaterThan(5);
  });
  it('uçan zarsız atlar; o da bir adanın üstünden öbürüne geçemez', () => {
    const s = arena(board([2, 4]), { fly: 30 }, 'volkan', o(7, 1), o(0, 0));
    const r = jump(s, 1, o(7, 3));
    expect(check(r.events)).toBeUndefined();
    expect(r.state.combatants.A?.pos).toEqual(o(7, 3));
    expect(errorOf(execute(s, { type: 'jump', actorId: 'A', to: o(7, 5) }, P1, scripted()))).toContain('üçüncü bir adanın');
  });
  it('düşmanlı adaya atlanır (Volkan foeIsland: allow); dolu hedef, yürüdükten sonra ve engel reddedilir', () => {
    const s = arena(board([3]), {}, 'volkan', o(7, 2), o(7, 4));
    // B (düşman) karşı kıyının ilk karasında: B'nin altıgeni dolu, aynı adanın başka ilk-kara altıgenine atlanır.
    expect(errorOf(execute(s, { type: 'jump', actorId: 'A', to: o(7, 4) }, P1, scripted()))).toContain('dolu');
    const toFoe = execute(s, { type: 'jump', actorId: 'A', to: o(6, 4) }, P1, scripted([20, 20]));
    expect(toFoe.ok && toFoe.state.combatants.A?.pos).toEqual(o(6, 4));
    // Veride `foeIsland: "reject"` olan haritada düşmanlı adaya atlanmaz.
    const rule = getMap('volkan').variants[0]?.rules.find((r) => r.id === 'lavJump') as Record<string, unknown>;
    rule.foeIsland = 'reject';
    try {
      expect(errorOf(execute(s, { type: 'jump', actorId: 'A', to: o(6, 4) }, P1, scripted()))).toContain('Hedef adada düşman var');
    } finally {
      rule.foeIsland = 'allow';
    }
    // Dost (dolu ama düşman değil) adada: başka boş altıgene atlanır, dolu altıgene atlanmaz.
    const ally = arena(board([3]), {}, 'volkan', o(7, 2), o(0, 0));
    const withC = { ...ally, combatants: { ...ally.combatants, C: { ...mk('C', { ownerId: 'p1' }), pos: o(7, 4) } } };
    expect(errorOf(execute(withC, { type: 'jump', actorId: 'A', to: o(7, 4) }, P1, scripted()))).toContain('dolu');
    expect(execute(withC, { type: 'jump', actorId: 'A', to: o(6, 4) }, P1, scripted([20, 20])).ok).toBe(true);
    // Hareketin yerine geçer: yürüdükten sonra atlanmaz.
    const walked = { ...ally, combatants: { ...ally.combatants, A: { ...(ally.combatants.A as Combatant), movementUsed: 1 } } };
    expect(errorOf(execute(walked, { type: 'jump', actorId: 'A', to: o(7, 4) }, P1, scripted()))).toContain('hareketin yerine');
    // Kaya hattı keser (o hedef geçersiz); kayayı kesmeyen hatla aynı adanın başka altıgenine atlanır.
    const rock = arena(board([3, 4], [[o(7, 3), '#']]), {}, 'volkan', o(7, 2), o(0, 0));
    expect(errorOf(execute(rock, { type: 'jump', actorId: 'A', to: o(7, 5) }, P1, scripted()))).toContain('kayanın');
    expect(execute(rock, { type: 'jump', actorId: 'A', to: o(5, 5) }, P1, scripted([20, 20])).ok).toBe(true);
  });
  it('yapay zekâ: yaklaştıran adaya atlar; DC çok yüksekse ya da HP düşükse atlamaz', () => {
    // Lav sütunları 4–5 ve 9–10: üç ada. A solda, B (hedef) sağda; ortadaki boş adaya 2 lav (DC 12).
    const tiles = walls([4, 5, 9, 10]);
    const sword = { weaponOptions: [{ label: 'Kılıç', attackBonus: 5, damage: '1d8+3', damageType: 'slashing', ranged: false, spell: false, tag: 'kılıç' }] };
    const fit = arena(tiles, { ...sword, skills: { athletics: 5 } }, 'volkan', o(3, 3), o(12, 3));
    const cmd = chooseCommand(fit);
    expect(cmd.type).toBe('jump');
    expect(cmd.type === 'jump' && cmd.to.col).toBeGreaterThan(5);
    expect(cmd.type === 'jump' && cmd.to.col).toBeLessThan(9);
    // Bonus 0: DC 12'ye güvenli iniş %45 (< %60): atlamaz.
    const weak = arena(tiles, { ...sword, skills: { athletics: 0 } }, 'volkan', o(3, 3), o(12, 3));
    expect(chooseCommand(weak).type).not.toBe('jump');
    const hurt = { ...fit, combatants: { ...fit.combatants, A: { ...(fit.combatants.A as Combatant), hp: 8 } } };
    expect(chooseCommand(hurt).type).not.toBe('jump');
  });
});
