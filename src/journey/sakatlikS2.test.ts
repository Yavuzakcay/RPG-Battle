/**
 * Görev SAKATLIK-S2: kalıcı sakatlığın karakter ve Serüven katmanı. 3 savaşlık zincir (yazılır, kayıt/yüklemeden sonra kalır,
 * dinlenme silmez, sonraki savaşta uygulanır, tekrar kademe artırır), kural kapalı savaşta etkisiz durur, tapınak tedavisi
 * (altın + gün), likantrop dönüşümü ve diriltmede kalır, kâğıt düşman etkilenmez, eski kayıt aynen.
 */
import { describe, expect, it } from 'vitest';
import { combatantFromSheet, execute, replay, startBattle } from '../battle/index';
import type { AttackOption, BattleState, Combatant } from '../battle/index';
import { GM, mk, scripted, sword } from '../battle/fixtures';
import { applyBattleResult, withStatus } from '../app/partyStatus';
import { seruvenHouse } from '../app/seruvenBattle';
import { currentStatus, fullStatus, longRestStatus, shortRestStatus, type CharacterStatus } from '../rules/characterRest';
import type { SavedCharacter } from '../rules/builder';
import { seededRng } from '../rules/dice';
import { partyAt } from '../sim/balance';
import { executeSeruven, type SeruvenState } from './seruven';
import { revivedStatus } from './moral';
import { SAKATLIK_VERSION } from '../battle/sakatlikSurum';
import { sakatlikTapinak } from '../battle/sakatlik';
import type { Offset } from '../rules/hex';

const V = SAKATLIK_VERSION;
const ON = { sakatlik: true };
const o = (col: number, row: number): Offset => ({ col, row });
const blast = (n: number, type: string): AttackOption => ({ ...sword, label: 'Vuruş', attackBonus: 30, damage: String(n), damageType: type, reachFt: 5 });

function character(): SavedCharacter {
  const sheet = partyAt(3)[0]!;
  return { id: 'ch1', sheet } as SavedCharacter;
}

/** Tek karşılaşma: kayıtlı durumla başlar; `hit` verilirse düşman tek saldırı yapar (artan oranı `ratio`). */
function fight(ch: SavedCharacter, opts: { v?: number; house?: Record<string, boolean>; hit?: { ratio: number; type: string }; foeSheet?: boolean } = {}) {
  const pc = withStatus(combatantFromSheet(ch.sheet, { id: 'pc1', ownerId: ch.id }), ch);
  const probe = startBattle('p', 'd-z-zemin', [pc], scripted([20, 20]), { map: { id: 'volkan' }, kuralSurumu: opts.v ?? V, ...(opts.house ? { houseRules: opts.house } : {}) } as never).state;
  const start0 = probe.combatants.pc1 as Combatant;
  const dmg = opts.hit ? start0.hp + Math.ceil(opts.hit.ratio * start0.maxHp) : 0;
  const foe = mk('B', { side: 'enemies', weaponOptions: opts.hit ? [blast(dmg, opts.hit.type)] : [] });
  const { state } = startBattle('s2', 'd-z-zemin', [pc, foe], scripted([20, 20], [20, 19]), { map: { id: 'volkan' }, kuralSurumu: opts.v ?? V, ...(opts.house ? { houseRules: opts.house } : {}) } as never);
  const pos: Record<string, Offset> = { pc1: o(3, 3), B: o(4, 3) };
  const s0: BattleState = { ...state, status: 'active', round: 1, order: ['B', 'pc1'], turnIndex: 0,
    combatants: Object.fromEntries(Object.entries(state.combatants).map(([k, c]) => [k, { ...c, pos: pos[k] ?? null }])),
    map: { ...(state.map as NonNullable<BattleState['map']>), tiles: Array.from({ length: 7 }, () => '.'.repeat(15)), zones: [], objects: [] } };
  let end = s0;
  if (opts.hit) {
    const r = execute(s0, { type: 'attack', actorId: 'B', targetId: 'pc1', option: blast(dmg, opts.hit.type) }, GM, () => 0.5);
    if (!r.ok) throw new Error(r.error);
    expect(replay([{ type: 'battle_started', state: s0 }, ...r.events])).toEqual(r.state);
    end = r.state;
  }
  return { start: s0.combatants.pc1 as Combatant, end: { ...end, status: 'finished' as const } };
}
const after = (ch: SavedCharacter, end: BattleState): SavedCharacter => applyBattleResult([ch], end)[0]!;
const roundTrip = <T,>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

describe('SAKATLIK-S2: 3 savaşlık zincir', () => {
  it('yazılır → kayıt/yükleme → dinlenme silmez → sonraki savaşta uygulanır → tekrar kademe +1 → kural kapalı savaşta da uygulanır (S2-1)', () => {
    let ch = character();
    const full = fullStatus(ch.sheet).hp;
    // 1. savaş: Necrotic, artan %55 → hafif solgunluk (azami HP −%10).
    const b1 = fight(ch, { house: ON, hit: { ratio: 0.55, type: 'necrotic' } });
    ch = roundTrip(after(ch, b1.end));
    const l1 = Math.floor(full * 0.1);
    expect(ch.status?.sakatliklar).toEqual([{ id: 'solgunluk', kademe: 'hafif', tur: 'necrotic', hp: l1 }]);
    expect(ch.status?.hp).toBe(0);
    // Dinlenme silmez; uzun dinlenme yaralı azami HP'nin üstüne iyileştirmez (0 HP'de SRD: önce 1 HP).
    let st = longRestStatus(ch.sheet, ch.status);
    expect(st.hp).toBe(1);
    st = longRestStatus(ch.sheet, st);
    expect(st.hp).toBe(full - l1);
    st = shortRestStatus(ch.sheet, st, 1, seededRng(1)).status;
    expect(st.sakatliklar).toEqual(ch.status?.sakatliklar);
    expect(currentStatus(ch.sheet, st).sakatliklar).toEqual(ch.status?.sakatliklar);
    ch = roundTrip({ ...ch, status: st });
    // 2. savaş: başta azami HP düşük; yine Necrotic (hafif oran) → kademe +1 = orta, toplam %20, yalnız fark düşer.
    const b2 = fight(ch, { house: ON, hit: { ratio: 0.52, type: 'necrotic' } });
    expect(b2.start.maxHp).toBe(full - l1);
    expect(b2.start.maxHpLoss).toBe(l1);
    const l2 = Math.floor(full * 0.2);
    expect((b2.end.combatants.pc1 as Combatant).maxHp).toBe(full - l2);
    ch = roundTrip(after(ch, b2.end));
    expect(ch.status?.sakatliklar).toEqual([{ id: 'solgunluk', kademe: 'orta', tur: 'necrotic', hp: l2 }]);
    // 3. savaş: hızlı savaş (ev kuralı kapalı, varsayılan): S3-A (S2-1) kayıt uygulanır, yeni sakatlık işareti yok; aynen döner.
    ch = roundTrip({ ...ch, status: longRestStatus(ch.sheet, longRestStatus(ch.sheet, ch.status)) });
    const b3 = fight(ch);
    expect(b3.start.maxHp).toBe(full - l2);
    expect(b3.start.sakatlikOn).toBeUndefined();
    ch = after(ch, b3.end);
    expect(ch.status?.sakatliklar).toEqual([{ id: 'solgunluk', kademe: 'orta', tur: 'necrotic', hp: l2 }]);
    // Kural açık yeni savaş: etkisi yine uygulanır.
    expect(fight(ch, { house: ON }).start.maxHp).toBe(full - l2);
    // 110 savaşında (eski kayıt/replay sürümü) uygulanmaz.
    expect(fight(ch, { v: V - 1, house: ON }).start.maxHp).toBe(full);
  });

  it('durum veren sakatlık savaş başında süren etki + durum (orta körlük → Blinded)', () => {
    let ch = character();
    ch = after(ch, fight(ch, { house: ON, hit: { ratio: 0.7, type: 'radiant' } }).end);
    ch = { ...ch, status: longRestStatus(ch.sheet, longRestStatus(ch.sheet, ch.status)) };
    const start = fight(ch, { house: ON }).start;
    expect(start.effects?.find((e) => e.id === 'sakatlik:korluk')?.grants).toEqual(['Blinded']);
    expect(start.conditions).toContain('Blinded');
  });
});

describe('SAKATLIK-S2: likantrop, diriltme, kâğıt düşman, eski kayıt', () => {
  const injured: CharacterStatus['sakatliklar'] = [{ id: 'kirik-bacak', kademe: 'orta', tur: 'bludgeoning' }];
  it('G10: likantrop dönüşen karaktere sakatlık da yazılır; G11: diriltme sakatlığı silmez', () => {
    const ch = character();
    const b = fight(ch, { house: ON });
    const pc = { ...(b.end.combatants.pc1 as Combatant), hp: 0, offFloor: 'likantrop' as const, sakatliklar: injured,
      effects: [{ id: 'likantropi', name: 'Likantropi', sourceId: '', until: 1_000_000, lycanthropy: 'werewolf' }] };
    const out = after(ch, { ...b.end, combatants: { ...b.end.combatants, pc1: pc } });
    expect(out.status?.lanet).toMatchObject({ likantrop: 'werewolf', donustu: true });
    expect(out.status?.sakatliklar).toEqual(injured);
    expect(revivedStatus({ ...out.status!, dead: true }).sakatliklar).toEqual(injured);
  });
  it('kâğıt düşmandaki kayıt uygulanmaz (işaret yok, azami HP aynı)', () => {
    const ch = character();
    const foe = { ...combatantFromSheet(ch.sheet, { id: 'k1', ownerId: 'x' }), side: 'enemies' as const, sakatliklar: [{ id: 'solgunluk', kademe: 'agir' as const, tur: 'necrotic', hp: 5 }] };
    const s = startBattle('k', 'd-z-zemin', [foe], scripted([20, 20]), { map: { id: 'volkan' }, kuralSurumu: V, houseRules: ON } as never).state;
    const k = s.combatants.k1 as Combatant;
    expect(k.sakatlikOn).toBeUndefined();
    expect(k.maxHp).toBe(foe.maxHp);
  });
  it('eski kayıt (alan yok) aynen: durum ve savaş sonucu sakatlık alanı yazmaz', () => {
    const ch = { ...character(), status: roundTrip(fullStatus(character().sheet)) };
    expect(currentStatus(ch.sheet, ch.status)).not.toHaveProperty('sakatliklar');
    expect(after(ch, fight(ch, { house: ON }).end).status).not.toHaveProperty('sakatliklar');
  });
});

describe('SAKATLIK-S2: Serüven', () => {
  const begin = (toggles: Record<string, boolean> = {}): SeruvenState => {
    const r = executeSeruven(null, { type: 'start', id: 's', seed: 1, toggles: { irkBaslangic: false, ...toggles }, party: partyAt(3).map((sh, i) => ({ id: `p${i + 1}`, name: sh.name, sheet: sh })) });
    if (!r.ok) throw new Error(r.error);
    return r.state;
  };
  const hurt = (s: SeruvenState, gold: number): SeruvenState => ({ ...s, gold, yerlesim: { id: 'beyaz-sehir', map: null, from: null, seen: [] },
    party: s.party.map((m, i) => (i === 0 ? { ...m, status: { ...m.status, sakatliklar: [{ id: 'yara-izi', kademe: 'orta' as const, tur: 'fire' }, { id: 'donuk-uzuv', kademe: 'hafif' as const, tur: 'cold' }] } } : m)) });

  it('G1: ev kuralı Serüven savaşlarında varsayılan açık, anahtarla kapanır', () => {
    expect(seruvenHouse(begin()).houseRules.sakatlik).toBe(true);
    expect(seruvenHouse(begin({ sakatlik: false })).houseRules.sakatlik).toBe(false);
  });
  it('tapınak tedavisi: altın düşer, gün geçer, yalnız o sakatlık kalkar', () => {
    const s = hurt(begin(), 200);
    const cost = sakatlikTapinak('orta');
    const r = executeSeruven(s, { type: 'sakatlik_tedavi', memberId: 'p1', id: 'yara-izi' });
    if (!r.ok) throw new Error(r.error);
    expect(r.state.gold).toBe(200 - cost.altin);
    expect(r.state.rests ?? 0).toBe((s.rests ?? 0) + cost.gun);
    expect(r.state.party[0]!.status.sakatliklar).toEqual([{ id: 'donuk-uzuv', kademe: 'hafif', tur: 'cold' }]);
    // Serbest gezintide saat 24 × gün ilerler.
    const timed = executeSeruven({ ...s, saat: 10 }, { type: 'sakatlik_tedavi', memberId: 'p1', id: 'donuk-uzuv' });
    if (!timed.ok) throw new Error(timed.error);
    expect(timed.state.saat).toBe(10 + 24 * sakatlikTapinak('hafif').gun);
  });
  it('reddedilir: altın yetmez, sakatlık yok, tapınak yok, ölü üye', () => {
    const s = hurt(begin(), 100);
    const no = (st: SeruvenState, memberId: string, id: string) => { const r = executeSeruven(st, { type: 'sakatlik_tedavi', memberId, id }); return r.ok ? '' : r.error; };
    expect(no(s, 'p1', 'yara-izi')).toMatch(/Altın yetmiyor/);
    expect(no(s, 'p2', 'yara-izi')).toMatch(/sakatlık yok/);
    expect(no({ ...s, gold: 999, yerlesim: undefined }, 'p1', 'yara-izi')).toMatch(/tapınak yok/);
    expect(no({ ...s, gold: 999, party: s.party.map((m, i) => (i === 0 ? { ...m, status: { ...m.status, dead: true } } : m)) }, 'p1', 'yara-izi')).toMatch(/Ölü/);
  });
});
