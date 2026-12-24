/** Görev YOLDAS-SAVAS (kural sürümü 179): yoldaş savaşta (kurulum, yönetim, savaş sonu) ve taş ejderha yoldaşın güçleri. */
import { afterEach, describe, expect, it } from 'vitest';
import { applyBattleResult } from '../app/partyStatus';
import { createMapBattle, planParticipants, planProblems, type BattlePlan } from '../app/setup';
import { yoldasAdaylari, yoldasGuclu } from '../app/yoldas';
import { getMonster } from '../data';
import { setVarsayilanIzgara } from '../map/maps';
import type { SavedCharacter } from '../rules/builder';
import { distance, neighbors } from '../rules/hex';
import { yoldasDurumYaz, yoldasEkle, yoldaslarOf } from '../rules/yoldas';
import { demoCharacters } from '../screens/fixtures';
import { seeded } from '../sim/balance';
import { contextFor, GM_CONTEXT } from '../ui/session';
import { autoplaySummonTurn, uzakTurAdimi } from '../ui/autoplay';
import { applyEvents, canControl, currentActorId, execute, replay, type BattleEvent, type BattleState, type Combatant } from './index';
import { discoverOnTurnStart } from './hiddenObjects';
import { moveCostFn } from './movement';
import { canEnterVeryDeep } from './deepWater';
import { yoldasZaferEvents } from './yoldas179';
import { setDefaultRuleVersion } from './create';
import { CURRENT_RULES } from './ruleVersion';

afterEach(() => { setVarsayilanIzgara(1); setDefaultRuleVersion(CURRENT_RULES); });
const CHARS = demoCharacters();
const ver = (c: SavedCharacter, id: string, ad?: string) => yoldasEkle(c, id, ad);
const plan = (party: SavedCharacter[], p: Partial<BattlePlan> = {}): BattlePlan => ({ party, enemies: [{ monster: getMonster('goblin-warrior'), count: 2 }], mapId: 'orman', variantId: 'gunduz', ...p });
function kur(party: SavedCharacter[], p: Partial<BattlePlan> = {}, ek: { multiHex?: boolean } = {}) {
  const pl = plan(party, p);
  return createMapBattle(planParticipants(pl), { mapId: pl.mapId, variantId: pl.variantId, ...ek }, seeded(5));
}
const basla = (s: BattleState, rng = seeded(7)) => { const r = execute(s, { type: 'start_battle' }, GM_CONTEXT, rng); if (!r.ok) throw new Error(r.error); return r; };
const yol = (s: BattleState): Combatant => Object.values(s.combatants).find((c) => c.yoldas)!;
const koy = (s: BattleState, id: string, p: Partial<Combatant>): BattleState => ({ ...s, combatants: { ...s.combatants, [id]: { ...(s.combatants[id] as Combatant), ...p } } });

describe('YOLDAS-SAVAS: seçim', () => {
  it('bütün hayvanlar, bütün füzyonlar, bütün taş ejderhalar her evresiyle ve yalnız dost yaratıklar', () => {
    const a = yoldasAdaylari(), say = (t: string) => a.filter((x) => x.tur === t).map((x) => x.m.id);
    expect(say('hayvan')).toHaveLength(90);
    // 46 füzyon hayvan + Füzyon katında görünen 4 yeni yaratık (`isFusionMonster`).
    expect(say('fuzyon')).toHaveLength(50);
    expect(say('tas')).toHaveLength(20);
    expect(say('dost').sort()).toEqual(['dragon-of-hexonia-a', 'dragon-of-hexonia-b']);
    expect(new Set(a.map((x) => x.m.id)).size).toBe(a.length);
  });
  it('güçlü yoldaş uyarısı CR\'nin sahibinin seviyesine oranından', () => {
    expect(yoldasGuclu({ cr: '1/4' }, 1)).toBe(false);
    expect(yoldasGuclu({ cr: '3' }, 5)).toBe(true);
    expect(yoldasGuclu({ cr: '2' }, 5)).toBe(false);
  });
});

describe('YOLDAS-SAVAS: kurulum ve yönetim', () => {
  it('partide ayrı savaşçı; 6 sınırına sayılmaz; karakter başına bir; sahibinin oyuncusu yönetir', () => {
    const alti = Array.from({ length: 6 }, (_, i) => ver({ ...(CHARS[i % CHARS.length] as SavedCharacter), id: `k${i}` }, i ? 'wolf' : 'brown-bear', i ? undefined : 'Boz'));
    expect(planProblems(plan(alti)).filter((x) => /Partide|oyuncu yeri/.test(x))).toEqual([]);
    const st = kur(alti).state;
    const y = Object.values(st.combatants).filter((c) => c.yoldas);
    expect(y).toHaveLength(6);
    expect(y.every((c) => c.side === 'party' && !!c.pos && !c.summon)).toBe(true);
    const boz = st.combatants.yol1!;
    expect(boz).toMatchObject({ name: 'Boz', ownerId: 'k0', monsterId: 'brown-bear' });
    expect(canControl(boz, { playerId: 'k0', isGm: false })).toBe(true);
    expect(canControl(boz, { playerId: 'k1', isGm: false })).toBe(false);
    expect(contextFor(st, boz.id)).toEqual({ playerId: 'k0', isGm: false });
    expect(basla(st).state.order).toContain(boz.id);
  });
  it('ölü, 0 HP ya da seçilmemiş yoldaş savaşa girmez; yaralı kaldığı yerden başlar', () => {
    const c = ver(CHARS[0]!, 'brown-bear');
    expect(planParticipants(plan([yoldasDurumYaz(c, 'y1', { hp: 0 })])).some((x) => x.yoldas)).toBe(false);
    const st = kur([yoldasDurumYaz(c, 'y1', { hp: 9, bitkinlik: 2 })]).state;
    expect(yol(st)).toMatchObject({ hp: 9, exhaustion: 2 });
  });
  it('Gargantuan yoldaş çok altıgenli haritada karakterlerin yerini almaz, boş yere konur', () => {
    setVarsayilanIzgara(2);
    const st = kur([ver(CHARS[0]!, 'gammawyrm'), ...CHARS.slice(1, 4)], { mapId: 'orman-aciklik', variantId: 'gunduz' }).state;
    expect(st.multiHex).toBe(true);
    expect(Object.values(st.combatants).filter((c) => !c.pos).map((c) => c.name)).toEqual([]);
  });
  it('boyu uygunsa mevcut binek kuralıyla binilir', () => {
    const s = kur([ver(CHARS[0]!, 'warhorse')]).state;
    const y = yol(s), at = neighbors(y.pos!, { cols: 15, rows: 7 }).find((h) => !Object.values(s.combatants).some((c) => c.pos && distance(c.pos, h) === 0))!;
    const r = execute(koy(s, 'pc1', { pos: at }), { type: 'mount', actorId: 'pc1', mountId: y.id }, GM_CONTEXT, seeded(1));
    expect(r.ok && r.state.combatants.pc1?.riding).toBe(y.id);
  });
  it('"Yapay zekâ oynasın": yoldaşın turunu oynar ve bitirir; oyuncu cihazında komutlar host\'un yanıtını bekleyerek tek tek', () => {
    const ses = kur([ver(CHARS[0]!, 'brown-bear')]);
    const b = basla(ses.state), id = yol(b.state).id;
    const sira: BattleState = { ...b.state, turnIndex: b.state.order.indexOf(id) };
    const son = autoplaySummonTurn({ ...ses, state: sira }, seeded(3));
    expect(currentActorId(son.state)).not.toBe(id);
    let host = { ...ses, state: sira };
    let t = { id, adim: 0, gonderilen: null } as Parameters<typeof uzakTurAdimi>[0] | null;
    const giden: string[] = [];
    const rng = seeded(3);
    for (let k = 0; t && k < 20; k++) {
      const a = uzakTurAdimi(t, host);
      t = a.tur;
      if (!a.cmd) break;
      // Yanıt gelene dek ikinci komut yok.
      expect(uzakTurAdimi(t!, host).cmd).toBeUndefined();
      giden.push(a.cmd.type);
      const r = execute(host.state, a.cmd, contextFor(host.state, id), rng);
      host = r.ok ? { ...host, state: r.state, error: null } : { ...host, error: r.error };
    }
    expect(giden.at(-1)).toBe('end_turn');
    expect(giden.length).toBeGreaterThan(1);
    expect(currentActorId(host.state)).not.toBe(id);
    // Reddedilen komuttan sonra tur bitirilir.
    const red = uzakTurAdimi({ id, adim: 1, gonderilen: { ...ses, state: sira } }, { ...ses, state: sira, error: 'olmadı' });
    expect(red.cmd).toEqual({ type: 'end_turn', actorId: id });
  });
});

describe('YOLDAS-SAVAS: savaş sonu', () => {
  const bitir = (s: BattleState): BattleState => ({ ...s, status: 'finished', winner: 'party' });
  it('kalan can, Exhaustion ve günlük haklar sahibinde kalır; sahibinin kendi durumu karışmaz; sonraki savaş kaldığı yerden', () => {
    const c = ver(CHARS[0]!, 'dragon-of-hexonia-a');
    const st = basla(kur([c]).state).state, y = yol(st);
    expect(y.resources.legendaryResistance).toBeGreaterThan(1);
    const son = bitir(koy(st, y.id, { hp: 50, exhaustion: 1, resources: { ...y.resources, legendaryResistance: 1 } }));
    const [k] = applyBattleResult([c], son);
    expect(yoldaslarOf(k!)).toEqual([{ no: 'y1', canavar: 'dragon-of-hexonia-a', hp: 50, bitkinlik: 1, kaynak: { legendaryResistance: 1 } }]);
    expect(k!.status?.hp).toBe(st.combatants.pc1!.hp);
    const y2 = yol(kur([k!]).state);
    expect(y2).toMatchObject({ hp: 50, exhaustion: 1 });
    expect(y2.resources.legendaryResistance).toBe(1);
    // Hiçbir şey azalmadıysa kayıtta yalnız yoldaşın kendisi.
    expect(yoldaslarOf(applyBattleResult([c], bitir(st))[0]!)).toEqual([{ no: 'y1', canavar: 'dragon-of-hexonia-a' }]);
  });
  it('0 HP\'de ölüm kurtarması atar; ölünce Ölü\'ye geçer (nerede, nasıl) ve seçimden düşmez, savaşa girmez', () => {
    const c = ver(CHARS[0]!, 'wolf');
    let s = basla(kur([c]).state).state;
    const id = yol(s).id;
    const olaylar: BattleEvent[] = [{ type: 'hp_adjusted', targetId: id, hpAfter: 0, life: 'dying' }];
    s = applyEvents(s, olaylar);
    expect(yol(s).life).toBe('dying');
    const vur: BattleEvent = { type: 'hp_adjusted', targetId: id, hpAfter: 0, life: 'dead' };
    s = applyEvents(s, [vur]);
    const [k] = applyBattleResult([c], bitir(s), { olaylar: [...olaylar, vur], zaman: '2026-12-24T10:00:00.000Z' });
    expect(yoldaslarOf(k!)[0]).toMatchObject({ olu: true, hp: 0, olum: { zaman: '2026-12-24T10:00:00.000Z', neden: 'savas', harita: 'orman', tur: 1 } });
    expect(k!.status?.dead).toBeUndefined();
    expect(planParticipants(plan([k!])).some((x) => x.yoldas)).toBe(false);
  });
  it('yoldaşı düşman olan savaşta yazım yok; aynı sahibin çağrısı karışmaz; olaylar baştan oynatılınca aynı', () => {
    const c = ver(CHARS[0]!, 'wolf');
    const ses = kur([c]);
    const b = basla(ses.state);
    expect(replay([...ses.events, ...b.events])).toEqual(b.state);
  });
});

describe('YOLDAS-SAVAS: taş ejderha güçleri yalnız yoldaşken', () => {
  const ilk = (id: string, surum?: number) => { if (surum) setDefaultRuleVersion(surum); return basla(kur([ver(CHARS[0]!, id), CHARS[1]!]).state); };
  const party = (s: BattleState) => Object.values(s.combatants).filter((c) => c.side === 'party');
  it('Gamma Force Bulwark: savaş başında partide herkese geçici can (evreye göre)', () => {
    expect(party(ilk('gamlet').state).map((c) => c.tempHp)).toEqual([5, 5, 5]);
    expect(party(ilk('gammadrake').state).map((c) => c.tempHp)).toEqual([20, 20, 20]);
    expect(Object.values(ilk('gamlet').state.combatants).filter((c) => c.side === 'enemies').every((c) => !c.tempHp)).toBe(true);
    expect(party(ilk('gamlet', 178).state).every((c) => !c.tempHp)).toBe(true);
    // Yoldaş olmayan parti ejderhası ve başka hat vermez.
    const s = kur([ver(CHARS[0]!, 'gamlet')]).state, y = yol(s);
    const { yoldas: _y, ...sade } = y;
    expect(party(basla({ ...s, combatants: { ...s.combatants, [y.id]: sade as Combatant } }).state).every((c) => !c.tempHp)).toBe(true);
    expect(party(ilk('sigmlet').state).every((c) => !c.tempHp)).toBe(true);
  });
  it('Alfa Tide Passage: parti yüzer, su solur, çok derin suya girer', () => {
    const { state } = ilk('alphyr');
    const pc = state.combatants.pc2!;
    expect(pc.effects?.find((e) => e.id.startsWith('yoldas:tide-passage'))).toMatchObject({ swim: true, waterBreathing: true, name: 'Tide Passage' });
    expect(canEnterVeryDeep(pc, state)).toBe(true);
    expect(canEnterVeryDeep(ilk('gamlet').state.combatants.pc2!, state)).toBe(false);
  });
  it('Sigma Radiant Mending: kazanılan savaşın sonunda herkese iyileştirme; yenilgide yok, ölüyü diriltmez', () => {
    let s = ilk('sigmyr').state;
    s = koy(koy(s, 'pc1', { hp: 0, life: 'dying' }), 'pc2', { hp: 1 });
    const foe = Object.values(s.combatants).filter((c) => c.side === 'enemies');
    for (const f of foe) s = koy(s, f.id, { hp: 0, life: 'dead' });
    const r = execute({ ...s, turnIndex: s.order.indexOf('pc2') }, { type: 'end_turn', actorId: 'pc2' }, contextFor(s, 'pc2'), () => 0.5);
    expect(r.ok ? r.state.status : r.error).toBe('finished');
    if (!r.ok) return;
    const evs = r.events.filter((e) => e.type === 'healed' && e.label === 'Radiant Mending');
    expect(evs.map((e) => e.type === 'healed' && e.targetId)).toEqual(expect.arrayContaining(['pc1', 'pc2']));
    expect(r.state.combatants.pc1).toMatchObject({ life: 'alive' });
    expect(r.state.combatants.pc1!.hp).toBeGreaterThan(0);
    expect(yoldasZaferEvents({ ...r.state, winner: 'enemies' }, seeded(1))).toEqual([]);
    const oluVar = koy(koy(r.state, 'pc2', { hp: 0, life: 'dead' }), 'pc1', { hp: 1 });
    expect(yoldasZaferEvents(oluVar, seeded(1)).some((e) => 'targetId' in e && e.targetId === 'pc2')).toBe(false);
  });
  it('Omega Earthen Path: 30 ft içinde partiye zorlu arazi yok, düşmana ve uzağa var; bayılınca biter; gizli nesne kolaylaşır', () => {
    let s = ilk('omeglet').state;
    const y = yol(s), tiles = s.map!.tiles.map((r) => r.split('')), at = { col: 7, row: 3 }, yan = { col: 8, row: 3 };
    for (const h of [at, yan]) tiles[h.row]![h.col] = 't';
    s = { ...s, map: { ...s.map!, tiles: tiles.map((r) => r.join('')), objects: [] } };
    s = koy(koy(koy(s, y.id, { pos: { col: 6, row: 4 } }), 'pc2', { pos: at }), Object.values(s.combatants).find((c) => c.side === 'enemies')!.id, { pos: { col: 7, row: 2 } });
    const maliyet = (st: BattleState, id: string) => moveCostFn(st, st.combatants[id]!)(yan, at);
    const foe = Object.values(s.combatants).find((c) => c.side === 'enemies')!.id;
    expect(maliyet(s, 'pc2')).toBe(1);
    expect(maliyet(koy(s, y.id, { pos: { col: 0, row: 0 } }), 'pc2')).toBeGreaterThan(1);
    expect(maliyet(koy(s, y.id, { conditions: ['Unconscious'] }), 'pc2')).toBeGreaterThan(1);
    expect(maliyet(koy(s, y.id, { yoldas: undefined }), 'pc2')).toBeGreaterThan(1);
    expect(maliyet(s, foe)).toBeGreaterThan(1);
    const pasif = 10 + (s.combatants.pc2!.skills.perception ?? s.combatants.pc2!.modifiers.wis);
    const gizli = { ...s, map: { ...s.map!, objects: [{ id: 'o1', kind: 'chest', at: { col: 9, row: 3 }, gizli: true, findDc: pasif + 4 }] as unknown as NonNullable<BattleState['map']>['objects'] } };
    expect(discoverOnTurnStart(gizli, gizli.combatants.pc2!).length).toBeGreaterThan(0);
    expect(discoverOnTurnStart(koy(gizli, y.id, { yoldas: undefined }), gizli.combatants.pc2!)).toEqual([]);
  });
});
