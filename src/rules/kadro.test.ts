/** Görev KADRO-YEDEK: kadro durumu (Aktif / Yedek / Ölü), sınırlar, ölüm ve diriliş geçişleri. */
import { describe, expect, it } from 'vitest';
import { MAX_PARTY } from '../app/limits';
import { applyBattleResult, statusBlock } from '../app/partyStatus';
import type { BattleEvent, BattleState } from '../battle';
import { combatantFromSheet } from '../battle/create';
import { olumNedeni } from '../battle/olumNedeni';
import { executeSeruven } from '../journey/seruven';
import { demoCharacters } from '../screens/fixtures';
import type { SavedCharacter } from './builder';
import { currentStatus, fullStatus } from './characterRest';
import { aktifYerVar, geriGetir, kadroDuzenle, kadroIslemi, kadroOf, kadroSay, oldur, yolculukKadrosu } from './kadro';

const T = '2026-12-24T10:00:00.000Z';
const [mira, bor] = demoCharacters() as [SavedCharacter, SavedCharacter];
const n = (i: number, ek: Partial<SavedCharacter> = {}): SavedCharacter => ({ ...bor, id: `k${i}`, ...ek });
const alti = () => Array.from({ length: MAX_PARTY }, (_, i) => n(i));
const UYE = { oda: 'o1', no: 'a'.repeat(32), ad: 'Masa' };

describe('KADRO-YEDEK durum', () => {
  it('eski kayıt (alan yok) Aktif; ölüm `status.dead`den okunur', () => {
    expect(kadroOf(bor)).toBe('aktif');
    expect(kadroOf({ ...bor, kadro: 'yedek' })).toBe('yedek');
    expect(kadroOf({ ...bor, status: { ...fullStatus(bor.sheet), dead: true } })).toBe('olu');
  });
  it('Yedeğe al ve Kadroya al yalnız işareti değiştirir: kâğıt, HP, Moral ve hizalanma aynen', () => {
    const c: SavedCharacter = { ...bor, status: { ...fullStatus(bor.sheet), hp: 3, moral: 2 } };
    const y = kadroIslemi(c, 'ver');
    expect(y).toEqual({ ...c, kadro: 'yedek' });
    expect(kadroIslemi(y, 'al')).toEqual(c);
    expect('kadro' in kadroIslemi(y, 'al')).toBe(false);
  });
  it('Geri getir: Ölü → Yedek, 1 HP; Moral ölümünde diriltme Morali; sakatlık ve eşya yükü durur', () => {
    const s = { ...fullStatus(bor.sheet), sakatliklar: [{ id: 'korluk', kademe: 'orta' as const, tur: 'radiant' }], moral: 0, moralOlum: true as const };
    const o = oldur(bor, s, { zaman: T, neden: 'moral' });
    expect(kadroOf(o)).toBe('olu');
    const g = geriGetir(o);
    expect(kadroOf(g)).toBe('yedek');
    expect(g.status).toMatchObject({ hp: 1, moral: 1, sakatliklar: s.sakatliklar });
    for (const k of ['dead', 'moralOlum', 'olum']) expect(g.status).not.toHaveProperty(k);
    expect(currentStatus(g.sheet, g.status).hp).toBe(1);
    expect(statusBlock(g)).toBeNull();
    // Ölüye al/ver işlemez; Moral tutulmayan karaktere Moral yazılmaz.
    expect(kadroIslemi(o, 'al')).toBe(o);
    expect(geriGetir(oldur(bor, fullStatus(bor.sheet), { zaman: T, neden: 'savas' })).status).not.toHaveProperty('moral');
  });
  it('kayıt düzeni: yeni ölen zaman alır, dirilenin kaydı silinir, değişmeyen liste aynı nesne', () => {
    const list = [bor, mira];
    expect(kadroDuzenle(list, list, T).list).toBe(list);
    const olu = { ...bor, status: { ...fullStatus(bor.sheet), hp: 0, dead: true } };
    const r = kadroDuzenle(list, [olu, mira], T).list;
    expect(r[0]).toMatchObject({ kadro: 'yedek', status: { dead: true, olum: { zaman: T, neden: 'savas' } } });
    // Eski kayıttaki ölü: zaman uydurulmaz.
    expect(kadroDuzenle([olu], [olu], T).list[0]?.status?.olum).toBeUndefined();
    const { dead: _d, ...diri } = r[0]!.status!;
    const d = kadroDuzenle(r, [{ ...r[0]!, status: { ...diri, hp: 1 } }, mira], T).list[0]!;
    expect(kadroOf(d)).toBe('yedek');
    expect(d.status).not.toHaveProperty('olum');
  });
  it('Aktif sınırı: 7. karakter Yedek\'e yazılır; Yedek ve Ölü sayılmaz; odanın üyesi yerinde kalır', () => {
    const y = kadroDuzenle(alti(), [...alti(), n(9)], T);
    expect(y.list.map(kadroOf)).toEqual([...Array(6).fill('aktif'), 'yedek']);
    expect(y.yedege.map((c) => c.id)).toEqual(['k9']);
    const bos = [...alti().slice(1), n(7, { kadro: 'yedek' }), n(8, { status: { ...fullStatus(bor.sheet), dead: true } })];
    expect(aktifYerVar(bos)).toBe(true);
    expect(kadroSay(kadroDuzenle(bos, [...bos, n(9)], T).list, 'aktif')).toBe(6);
    // Game Master odadaki üyeyi kadroya aldı: üye Aktif, listenin sonundaki odasız karakter Yedek.
    const once = [n(20, { kadro: 'yedek', uyelikler: [UYE] }), ...alti()];
    const g = kadroDuzenle(once, [n(20, { uyelikler: [UYE] }), ...alti()], T);
    expect(kadroOf(g.list[0]!)).toBe('aktif');
    expect(g.yedege.map((c) => c.id)).toEqual(['k5']);
  });
});

describe('KADRO-YEDEK savaş sonu', () => {
  const pc = (ek: object = {}) => ({ ...combatantFromSheet(bor.sheet, { id: 'pc1', ownerId: bor.id }), hp: 0, life: 'dead', diedRound: 3, ...ek });
  const bitti = (c: object, ek: object = {}) => ({ status: 'finished', round: 5, map: { id: 'kale-avlu' }, combatants: { pc1: c, e1: { id: 'e1', name: 'Ork', side: 'enemies' } }, ...ek }) as unknown as BattleState;
  const vurus = (kind: string) => ({ type: 'attack_resolved', actorId: 'e1', targetId: 'pc1', label: 'Greataxe', effects: [{ kind }] }) as unknown as BattleEvent;

  it('ölen karakter Ölü\'ye geçer: harita, tur ve öldüren yazılır', () => {
    const [c] = applyBattleResult([bor], bitti(pc()), { olaylar: [vurus('instant_death')], zaman: T });
    expect(kadroOf(c!)).toBe('olu');
    expect(c!.kadro).toBe('yedek');
    expect(c!.status?.olum).toEqual({ zaman: T, neden: 'savas', harita: 'kale-avlu', tur: 3, kim: 'Ork', neyle: 'Greataxe' });
    // Dinlenme ve durum okuma ölüm kaydını düşürmez.
    expect(currentStatus(c!.sheet, c!.status).olum).toEqual(c!.status?.olum);
  });
  it('ölüm kurtarmasıyla ölende neden onu düşüren isabet; kaynaksız ölümde yalnız tur', () => {
    const s = bitti(pc());
    const save = { type: 'death_save', actorId: 'pc1', outcome: 'dead', natural: 2, successes: 0, failures: 3 } as unknown as BattleEvent;
    expect(olumNedeni(s, [vurus('dying'), save], 'pc1')).toEqual({ tur: 3, kim: 'Ork', neyle: 'Greataxe' });
    expect(olumNedeni(s, [{ type: 'exhaustion_changed', targetId: 'pc1', level: 6, reason: 'x' } as BattleEvent], 'pc1')).toEqual({ tur: 3, neyle: 'Exhaustion' });
    expect(olumNedeni(s, undefined, 'pc1')).toEqual({ tur: 3 });
    // Başka savaşçının ölümü sayılmaz.
    expect(olumNedeni(s, [{ ...vurus('instant_death'), targetId: 'e1' } as BattleEvent], 'pc1')).toEqual({ tur: 3 });
  });
  it('Moral ölümü ayrı yazılır; sağ kalanın kadrosu değişmez; bitmemiş savaş yazmaz', () => {
    const [m] = applyBattleResult([bor], bitti(pc({ hp: 4, life: 'alive', moral: 0, moralMax: 5 })), { zaman: T });
    expect(m!.status).toMatchObject({ dead: true, moralOlum: true, olum: { neden: 'moral', tur: 5 } });
    const [s] = applyBattleResult([bor], bitti(pc({ hp: 4, life: 'alive' })), { zaman: T });
    expect(kadroOf(s!)).toBe('aktif');
    expect(applyBattleResult([bor], { ...bitti(pc()), status: 'active' } as BattleState, { zaman: T })[0]).toBe(bor);
  });
});

describe('KADRO-YEDEK Serüven', () => {
  it('Serüven\'de ölen üye Ölü\'ye, tapınakta dirilen Yedek\'e geçer; odadaki ve başka savaşta ölen karaktere dokunulmaz', () => {
    const start = executeSeruven(null, { type: 'start', id: 's', seed: 1, party: [{ id: bor.id, name: 'Bor', sheet: bor.sheet }] });
    if (!start.ok) throw new Error(start.error);
    const parti = start.state.party;
    const olu = parti.map((m) => ({ ...m, status: { ...m.status, hp: 0, dead: true, moralOlum: true as const } }));
    const l = yolculukKadrosu([bor, mira], parti, olu, T);
    expect(l[0]!.status).toMatchObject({ dead: true, hp: 0, olum: { zaman: T, neden: 'moral' } });
    expect(l[1]).toBe(mira);
    expect(kadroOf(yolculukKadrosu(l, olu, parti, T)[0]!)).toBe('yedek');
    const list = [bor];
    expect(yolculukKadrosu(list, parti, parti, T)).toBe(list);
    const uye = [{ ...bor, uyelikler: [UYE] }];
    expect(yolculukKadrosu(uye, parti, olu, T)).toBe(uye);
    const savasta = [oldur(bor, fullStatus(bor.sheet), { zaman: T, neden: 'savas', harita: 'col' })];
    expect(yolculukKadrosu(savasta, olu, parti, T)).toBe(savasta);
  });
});
