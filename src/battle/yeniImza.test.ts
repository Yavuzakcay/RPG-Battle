/**
 * Görev YAKINDA-SIFIR Tur 7 (kural sürümü 136): yeni yaratıkların eskiden "planlı" duran imza özellikleri (`yeniImza.ts`,
 * `yeniImzaCore.ts`). Savaş başı kurulumu, tur başı / komut sonu / saldırı sonu / büyü kancaları ve 135 kapısı.
 */
import { describe, expect, it } from 'vitest';
import { getMonster } from '../data';
import { combatantFromMonster, startBattle } from './create';
import { applyEvents } from './reduce';
import { commandEndHookEvents, turnStartHookEvents } from './turnHooks';
import { afterHooks, castHooks } from './reactionHooks';
import { checkReach } from './range';
import { auraDc } from './auraCore';
import { abilitiesOf } from './monsterAbilities';
import { allRiders } from './riders';
import { yeniOzel, zeminOk, bonusHideBlocked, bagliSilah, zulmetGizli } from './yeniImzaCore';
import { execute } from './commands';
import { YAKINDA_VERSION } from './yakindaSurum';
import { chooseCommand } from './ai';
import { GM, mk, scripted } from './fixtures';
import type { BattleEvent, BattleState, Combatant, Command } from './types';
import type { Offset } from '../rules/hex';
import { playBattle } from '../sim/balance';
import { seededRng } from '../rules/dice';
import yeniData from '../../data/canavarlar-yeni.json';

const V = YAKINDA_VERSION;
const C = (s: BattleState, id: string) => s.combatants[id] as Combatant;
const sword = { label: 'Kılıç', attackBonus: 11, damage: '4d10+6', damageType: 'slashing', ranged: false, spell: false, tag: 'kılıç' };
const hero = (id: string, p: Partial<Combatant> = {}) => mk(id, { ownerId: 'p1', hp: 60, maxHp: 60, level: 9, ac: 19, weaponOptions: [sword], ...p });

/** Kale Önü (gündüz) açık alanı: 7. ve 8. satırların yürünür altıgenleri. */
const OPEN: Offset[] = [...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map((col) => ({ col, row: 7 })), ...[9, 10, 11, 12, 13, 14, 15, 16, 17].map((col) => ({ col, row: 8 }))];
const ok = <T extends { ok: boolean }>(r: T): Extract<T, { ok: true }> => { if (!r.ok) throw new Error((r as unknown as { error: string }).error); return r as Extract<T, { ok: true }>; };

/**
 * Haritada savaş (gerçek akış): canavar `D` ilk sırada + verilen savaşçılar; Game Master yerleştirir (`pos` ya da açık alanın ilk boş
 * altıgeni), `doors` altıgenlerine kapalı kapı koyar ve `start_battle` (imza kurulumu burada) çalışır.
 */
function arena(monsterId: string, others: Combatant[], opts: { v?: number; pos?: Record<string, Offset>; doors?: Offset[] } = {}): BattleState {
  const v = opts.v ?? V;
  const d = { ...combatantFromMonster(getMonster(monsterId), { id: 'D', kuralSurumu: v }), initiativeBonus: 40 };
  const parts = [d, ...others];
  let s = startBattle('y7', 'd', parts.map((c) => ({ ...c, pos: null })), scripted(...parts.map((_, i) => [20, 20 - i] as [number, number])),
    { kuralSurumu: v, map: { id: 'kale-onu', variantId: 'gunduz' } } as never).state;
  for (const c of parts) {
    const want = opts.pos?.[c.id];
    for (const at of want ? [want] : OPEN) {
      const r = execute(s, { type: 'place', actorId: c.id, at }, GM, scripted());
      if (r.ok) { s = r.state; break; }
    }
  }
  for (const at of opts.doors ?? []) s = ok(execute(s, { type: 'place_object', kind: 'door', at, state: 'closed' }, GM, scripted())).state;
  return ok(execute(s, { type: 'start_battle' }, GM, scripted())).state;
}
const turnStart = (s: BattleState, id: string, rng = scripted()) => turnStartHookEvents(s, id, rng, applyEvents);
const cmdEnd = (before: BattleState, events: BattleEvent[], cmd: Command, rng = scripted()) =>
  commandEndHookEvents(before, applyEvents(before, events), events, cmd, rng, applyEvents);

describe('YAKINDA-SIFIR Tur 7: sürüm ve veri', () => {
  it('136 kapısı: 135 savaşında imza verisi okunmaz', () => {
    const s = arena('nazire', [hero('A')]);
    expect(yeniOzel(s, C(s, 'D'))?.kopya).toBe(true);
    const old = arena('nazire', [hero('A')], { v: V - 1 });
    expect(yeniOzel(old, C(old, 'D'))).toBeUndefined();
    expect(C(old, 'D').effects?.some((e) => e.id.startsWith('yeni:')) ?? false).toBe(false);
  });

  it('31 eski planlı özelliğin verisi yerinde (canavar başına)', () => {
    const s = arena('scarecrow', []);
    const y = (id: string) => yeniOzel(s, { ...C(s, 'D'), monsterId: id });
    for (const id of ['scarecrow', 'bone-serpent', 'lake-horse', 'hullworm', 'ice-lurker']) expect(y(id)?.kilik?.dc, id).toBeGreaterThan(10);
    expect(y('yeti')?.kamuflaj?.zemin).toBe('snow');
    expect(y('mire-catfish')?.kamuflaj?.zemin).toBe('mudWater');
    expect(y('horned-huntsman')?.gizlenZemin).toBe('forest');
    expect(y('cursed-gladiator')?.bagliSilah).toBe(true);
    expect(y('lake-horse')).toMatchObject({ yapiskan: {}, dibeCek: { ft: 10 } });
    expect(y('hullworm')?.curut?.harfler).toEqual(['p']);
    expect(y('snatcher')?.kacir).toBe(true);
    expect(y('nazire')?.kopya).toBe(true);
    expect(y('yar-i-kadim')?.eskiDost).toBeTruthy(); // TEMIZLIK-DND: 137 için { dc } (136 kodu yalnız doğruluğa bakar)
    for (const id of ['han-i-yagma', 'taht-i-yagma']) expect(y(id), id).toMatchObject({ mekan: { kapiKilit: true }, mobilya: { radiusFt: 30 } });
    expect(y('efsunbaga')?.buyuYiyen).toEqual({ radiusFt: 30, can: 5 });
    expect(y('zulmet')?.isiksiz?.sondurFt).toBe(30);
    expect(y('cursed-executioner')?.sakliBas).toEqual({ ac: 15, hp: 40, dc: 15 });
    expect(y('cursed-judge')?.ferman?.sira).toEqual(['saldiri', 'buyu', 'hareket']);
    expect(y('gonca-i-bukrek')?.kivrim).toEqual({ sayi: 2, saldiri: 'Body Slam' });
    // Veri kancalarındakiler: Hooves on the Fallen, Battering Ram: Push, Relentless, Company, War Horn, Lure, Blood Drain.
    expect(allRiders()['cursed-oathbreaker:Hooves']?.conditional?.[0]).toMatchObject({ when: 'targetProne', type: 'bludgeoning' });
    expect(getMonster('koro-yi-nisyan').ozel).toEqual({ relentless: true, surum: 136 });
    for (const id of ['mora-company', 'drowned-crew']) expect(getMonster(id).faz2?.surum, id).toBe(136);
  });
});

describe('Savaş başı kurulumu', () => {
  it('False Appearance: gizlenmiş başlar (135: başlamaz)', () => {
    expect(C(arena('scarecrow', [hero('A')]), 'D').hidden?.dc).toBeGreaterThan(10);
    expect(C(arena('scarecrow', [hero('A')], { v: V - 1 }), 'D').hidden).toBeNull();
  });

  it('Mirror Copy: en yüksek seviyeli rakibin AC ve silahı', () => {
    const s = arena('nazire', [hero('A', { level: 3, ac: 14 }), hero('B', { level: 9, ac: 21 })]);
    const d = C(s, 'D');
    expect(d.ac).toBe(21);
    // Kopya yalnız yüksekse: AC 21 ve 4d10+6 (Nazire'nin kendi 4d8+4'ünden yüksek), saldırı bonusu en az 11.
    expect(d.attacks.find((a) => !a.save)?.damageDice).toBe('4d10+6');
    expect(d.attacks.find((a) => !a.save)!.bonus).toBeGreaterThanOrEqual(11);
    expect(d.effects?.some((e) => e.name === 'Mirror Copy: B')).toBe(true);
  });

  it('Old Friend: karşı taraf ona saldıramaz, hasar alınca biter', () => {
    const s = arena('yar-i-kadim', [hero('A')], { pos: { A: { col: 5, row: 7 }, D: { col: 6, row: 7 } } });
    const fx = C(s, 'A').effects?.find((e) => e.name === 'Old Friend');
    expect(fx).toMatchObject({ charm: true, breakOnDamage: true, sourceId: 'D' });
    expect(checkReach(s, C(s, 'A'), C(s, 'D'), { melee: true, reachHexes: 1 } as never).ok).toBe(false);
  });

  it('Bükrek Coils: iki kıvrım ortak can havuzunda, sırada sahibin ardından, yeteneksiz', () => {
    const s = arena('gonca-i-bukrek', [hero('A')], { pos: { D: { col: 8, row: 7 }, A: { col: 15, row: 8 } } });
    const coils = Object.values(s.combatants).filter((c) => c.yeniBag?.kind === 'kivrim');
    expect(coils).toHaveLength(2);
    expect(coils.every((c) => c.poolId === 'yeni:kivrim:D' && c.attacks.length === 1 && c.attacks[0]!.name === 'Body Slam')).toBe(true);
    expect(C(s, 'D').poolId).toBe('yeni:kivrim:D');
    expect(s.hpPools?.['yeni:kivrim:D']?.hp).toBe(C(s, 'D').hp);
    const i = s.order.indexOf('D');
    expect(s.order.slice(i + 1, i + 3)).toEqual(coils.map((c) => c.id));
    expect(abilitiesOf(s, coils[0]!)).toEqual([]);
  });

  it('Hidden Head: saklı baş; Cellat yığılınca açığa çıkar, başın turunda yarı canla kalkar', () => {
    const s = arena('cursed-executioner', [hero('A')]);
    const head = C(s, 'D-bas');
    expect(head).toMatchObject({ ac: 15, hp: 40, hidden: { dc: 15 }, yeniBag: { kind: 'bas', owner: 'D' } });
    const fell: BattleEvent[] = [{ type: 'hp_adjusted', targetId: 'D', hpAfter: 0, life: 'dead' } as BattleEvent];
    const ev = cmdEnd(s, fell, { type: 'end_turn', actorId: 'A' });
    expect(ev.some((e) => e.type === 'revealed' && e.actorId === 'D-bas')).toBe(true);
    const down = applyEvents(s, fell);
    const up = turnStart(down, 'D-bas');
    const after = applyEvents(down, up);
    expect(C(after, 'D').hp).toBe(Math.floor(C(s, 'D').maxHp / 2));
  });

  it('Living Inn: kapalı kapılar kilitlenir; tur başında mobilya saldırısı (DEX, başaranda yarı)', () => {
    const s0 = arena('han-i-yagma', [hero('A')], { pos: { A: { col: 5, row: 7 }, D: { col: 7, row: 7 } }, doors: [{ col: 12, row: 7 }] });
    const doors = (s0.map?.objects ?? []).filter((o) => o.kind === 'door');
    expect(doors.length).toBeGreaterThan(0);
    for (const o of doors) expect([o.state, (o.lockDc ?? 0) >= 25]).toEqual(['locked', true]);
    const ev = turnStart(s0, 'D', scripted([20, 1], [8, 4], [8, 4], [8, 4], [8, 4], [8, 4]));
    const hit = ev.find((e) => e.type === 'map_effect' && e.targetId === 'A') as Extract<BattleEvent, { type: 'map_effect' }> | undefined;
    expect(hit?.roll && 'success' in hit.roll && !hit.roll.success).toBe(true);
    expect(applyEvents(s0, ev).combatants.A!.hp).toBeLessThan(60);
  });

  it('Snow Camouflage: karda Gizlen avantajı (etki), karsız zeminde yok', () => {
    const s = arena('yeti', [hero('A')]);
    const fx = C(s, 'D').effects?.find((e) => e.name === 'Snow Camouflage');
    expect(fx?.checkAdvSkill).toEqual([{ skill: 'stealth', when: 'snow' }]);
    expect(zeminOk({ map: { tiles: ['q.', '..'] } } as never, { col: 0, row: 0 }, 'snow')).toBe(true);
    expect(zeminOk({ map: { tiles: ['q.', '..'] } } as never, { col: 1, row: 0 }, 'snow')).toBe(false);
  });
});

describe('Kancalar', () => {
  it('Adhesive Hide: Touch: Göl Atı\'na yakın dövüşle vuran yapışır', () => {
    const s = arena('lake-horse', [hero('A')], { pos: { A: { col: 5, row: 7 }, D: { col: 6, row: 7 } } });
    const ev = afterHooks.flatMap((h) => h(s, 'A', 'D', { melee: true, hit: true, damageType: 'slashing', dealt: 8 }, scripted()));
    expect(ev).toContainEqual(expect.objectContaining({ type: 'grappled', targetId: 'A', by: 'D' }));
    expect(afterHooks.flatMap((h) => h(arena('lake-horse', [hero('A')], { v: V - 1 }), 'A', 'D', { melee: true, hit: true, damageType: 'slashing', dealt: 8 }, scripted()))
      .some((e) => e.type === 'grappled')).toBe(false);
  });

  it('Under the Ice: yakın dövüş isabeti yakalar', () => {
    const s = arena('ice-lurker', [hero('A')], { pos: { A: { col: 5, row: 7 }, D: { col: 6, row: 7 } } });
    const ev = afterHooks.flatMap((h) => h(s, 'D', 'A', { melee: true, hit: true, damageType: 'piercing', dealt: 8 }, scripted()));
    expect(ev).toContainEqual(expect.objectContaining({ type: 'grappled', targetId: 'A', by: 'D' }));
  });

  it('Edict: ferman ilan edilir; yasağı çiğneyen bir kez psişik hasar alır', () => {
    const s = arena('cursed-judge', [hero('A')], { pos: { A: { col: 5, row: 7 }, D: { col: 8, row: 7 } } });
    const ev = turnStart({ ...s, round: 1 }, 'D');
    const s1 = applyEvents(s, ev);
    const f = C(s1, 'A').effects?.find((e) => e.ferman);
    expect(f?.ferman?.yasak).toBe('saldiri');
    const atk = [{ type: 'attack_resolved', actorId: 'A', targetId: 'D', hit: false } as unknown as BattleEvent];
    // İhlal yalnız olay listesinden okunur (sahte saldırı olayı duruma uygulanmaz).
    const hurt = commandEndHookEvents(s1, s1, atk, { type: 'attack', actorId: 'A', targetId: 'D' } as never, scripted(), applyEvents);
    expect(hurt.some((e) => e.type === 'map_effect' && e.targetId === 'A' && /Edict/.test(String((e as { text?: string }).text)))).toBe(true);
    expect(hurt.some((e) => e.type === 'effect_ended' && e.effectId === f?.id)).toBe(true);
    // 2. tur: büyü yasağı.
    expect(applyEvents(s, turnStart({ ...s, round: 2 }, 'D')).combatants.A!.effects?.find((e) => e.ferman)?.ferman?.yasak).toBe('buyu');
  });

  it('Spell Eater: 30 ft içinde büyü → geçici can ve avantaj', () => {
    const s = arena('efsunbaga', [hero('A')], { pos: { A: { col: 5, row: 7 }, D: { col: 7, row: 7 } } });
    const r = castHooks.map((h) => h(s, C(s, 'A'), 'Fireball', 3, scripted())).find(Boolean);
    expect(r?.events).toContainEqual(expect.objectContaining({ type: 'temp_hp', targetId: 'D', amount: 15 }));
    expect(r?.countered).toBe(false);
  });

  it('Lightless: karanlıkta Blindsight/Truesight menzili yetmeyen hedef alamaz; aydınlıkta alır; 135: yok', () => {
    const s = arena('zulmet', [hero('A')], { pos: { A: { col: 2, row: 7 }, D: { col: 9, row: 7 } } });
    expect(zulmetGizli(s, C(s, 'A'), C(s, 'D'), () => 'dark', 0)).toBe(true);
    expect(zulmetGizli(s, C(s, 'A'), C(s, 'D'), () => 'bright', 0)).toBe(false);
    expect(zulmetGizli(s, C(s, 'A'), C(s, 'D'), () => 'dark', 60)).toBe(false);
    expect(zulmetGizli(s, { ...C(s, 'A'), senses: { blindsight: 60 } } as Combatant, C(s, 'D'), () => 'dark', 0)).toBe(false);
    const old = arena('zulmet', [hero('A')], { v: V - 1, pos: { A: { col: 2, row: 7 }, D: { col: 9, row: 7 } } });
    expect(zulmetGizli(old, C(old, 'A'), C(old, 'D'), () => 'dark', 0)).toBe(false);
  });

  it('Forest Only ve Bound Weapon sorguları', () => {
    const s = arena('horned-huntsman', [hero('A')]);
    const d = C(s, 'D');
    expect(bonusHideBlocked({ ...s, map: { ...s.map!, tiles: s.map!.tiles.map((r) => r.replace(/[ga]/g, '.')) } }, d)).toMatch(/Forest Only/);
    const g = arena('cursed-gladiator', [hero('A')]);
    expect(bagliSilah(g, C(g, 'D'))).toBe(true);
    expect(bagliSilah(arena('cursed-gladiator', [hero('A')], { v: V - 1 }), C(g, 'D'))).toBe(false);
  });

  it('Nine Voices: şarkının DC\'si tur başına bir kademe (1. tur −4, 9. tur +4); 135: sabit', () => {
    const s = arena('koro-yi-nisyan', [hero('A')]);
    const spec = C(s, 'D').effects?.flatMap((e) => e.auras ?? []).find((a) => a.id === 'nisyan-song');
    expect(spec?.duyma).toBe(136);
    const base = spec!.save!.dc as number;
    expect(auraDc({ ...s, round: 1 }, C(s, 'D'), spec!)).toBe(base - 4);
    expect(auraDc({ ...s, round: 9 }, C(s, 'D'), spec!)).toBe(base + 4);
    const old = arena('koro-yi-nisyan', [hero('A')], { v: V - 1 });
    expect(auraDc({ ...old, round: 1 }, C(old, 'D'), spec!)).toBe(base);
  });

  it('War Horn ve Lure yalnız 136+ yetenek listesinde', () => {
    const h = arena('orc-hornblower', [hero('A')]);
    expect(abilitiesOf(h, C(h, 'D')).some((a) => a.id === 'war-horn')).toBe(true);
    const ho = arena('orc-hornblower', [hero('A')], { v: V - 1 });
    expect(abilitiesOf(ho, C(ho, 'D')).some((a) => a.id === 'war-horn')).toBe(false);
    const l = arena('lake-horse', [hero('A')]);
    expect(abilitiesOf(l, C(l, 'D')).find((a) => a.id === 'lure')).toMatchObject({ pre: { kind: 'pull' }, conditions: ['Charmed'] });
  });
});

describe('Kidnap', () => {
  it('yapay zekâ bitişik masuma vurur; yakalıyken kenarda turu bitirir, ikisi savaştan çıkar', () => {
    const civ = mk('M', { civilian: true, hp: 8, maxHp: 8 });
    const s = arena('snatcher', [hero('A'), civ], { pos: { A: { col: 15, row: 8 }, M: { col: 5, row: 7 }, D: { col: 6, row: 7 } } });
    const turn = { ...s, order: ['D', ...s.order.filter((x) => x !== 'D')], turnIndex: 0 } as BattleState;
    const cmd = chooseCommand(turn);
    expect(cmd).toMatchObject({ type: 'monster_attack', targetId: 'M' });
    const edge = { ...turn, combatants: { ...turn.combatants, D: { ...C(turn, 'D'), pos: { col: 0, row: 7 } }, M: { ...C(turn, 'M'), pos: { col: 1, row: 7 }, grapple: { by: 'D', escapeDc: 13, restrained: false } } } } as BattleState;
    expect(chooseCommand(edge)).toEqual({ type: 'end_turn', actorId: 'D' });
    const ev = cmdEnd(edge, [], { type: 'end_turn', actorId: 'D' });
    expect(ev).toContainEqual(expect.objectContaining({ type: 'retreated', ids: ['D', 'M'], label: 'Kidnap' }));
  });
});

describe('Duman: yeni yaratıklar yapay zekâyla oynar', () => {
  // Bütün yeni yaratıklar (imzalı ya da değil) 136'da üç kahramana karşı 6 tur yapay zekâyla oynar: kurulum, kancalar ve YZ çökmez.
  const ids = (yeniData as unknown as { canavarlar: Array<{ id: string }> }).canavarlar.map((m) => m.id);
  it.each(ids)('%s', (id) => {
    const civ = mk('M', { civilian: true, hp: 8, maxHp: 8 });
    const s = arena(id, [hero('A'), hero('B'), hero('C', { weaponOptions: [{ ...sword, ranged: true, label: 'Yay', damage: '2d8+4', damageType: 'piercing' }] }), civ]);
    const end = playBattle(s, seededRng(7), 6);
    // Ya biter ya da tur sınırını aşar (takılıp kalan tur yok).
    expect(end.status === 'finished' || end.round > 6).toBe(true);
  });
});
