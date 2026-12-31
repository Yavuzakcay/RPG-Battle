/**
 * Görev GLARGIN-MIDE (229): midede bağışıklık ve direnç (mide hesabından önce), Geğirti; 228'de eski davranış; replay aynı.
 */
import { describe, expect, it } from 'vitest';
import { midede, MIDE, KILIT, GLARGIN } from './glarginCore';
import { MIDE_VERSION } from './mideSurum';
import { chooseCommand } from './ai';
import { replay } from './reduce';
import { buyucu, high, kotu, low, olay, ucSahne, type Sahne } from './ucKit';
import type { BattleEvent, Command } from './types';

const S = (lv: number, o: Sahne = {}) => ucSahne('warlock', GLARGIN, lv, o);
type R = ReturnType<typeof S>;
const buyu = (who: string, spellName: string, slotLevel: number, x: object = {}): Command => ({ type: 'cast_spell', actorId: who, spellName, ...(slotLevel ? { slotLevel } : {}), ...x } as Command);
const dol = (r: R) => midede(r.c('A'));
const D = (...n: string[]): Sahne => ({ foes: [{ id: 'B', ...buyucu(...n) }], hero: { hp: 100, maxHp: 100, saves: kotu } });
const hero = (o: Sahne, x: object): Sahne => ({ ...o, hero: { ...o.hero, ...x } });
const notlar = (evs: BattleEvent[]) => olay(evs, 'map_note').map((e) => e.text);
const FB = (r: R) => r.do(buyu('B', 'Fireball', 3, { targetHex: { col: 5, row: 3 } }), low);
const dolu = { resources: { [MIDE]: 0, [KILIT]: 1 } as never };
const bayildi = (r: R) => r.c('A').resources[KILIT] === 0 || !!r.c('A').effects?.some((e) => e.grants?.includes('Unconscious'));

describe('GLARGIN-MIDE: bağışıklık ve direnç', () => {
  it('dolu midede bağışık büyü bayıltmaz, işlemez; boş midede de aynı (0 yer)', () => {
    for (const kaynak of [dolu, {}]) {
      const r = S(5, hero(D('Fireball'), { immunities: ['fire'], ...kaynak }));
      r.sira('B');
      const once = dol(r);
      const ev = FB(r);
      expect([r.c('A').hp, dol(r), bayildi(r)]).toEqual([100, once, false]);
      expect(notlar(ev).filter((t) => t.includes('işlemedi, midesine gitmedi'))).toHaveLength(1);
      expect(olay(ev, 'temp_hp')).toEqual([]);
      expect(replay(r.events)).toEqual(r.state);
    }
  });

  it('dirençliye 3. seviye Fireball 2 yer; günlükte yarı yer; cantrip en az 1', () => {
    const r = S(5, hero(D('Fireball', 'Fire Bolt'), { resistances: ['fire'] }));
    r.sira('B');
    const ev = FB(r);
    expect([r.c('A').hp, dol(r)]).toEqual([100, 2]);
    expect(notlar(ev).some((t) => t.includes('yarı yer'))).toBe(true);
    r.taze('B');
    r.do(buyu('B', 'Fire Bolt', 0, { targetId: 'A' }), high);
    expect(dol(r)).toBe(3);
  });

  it('sınırda yarı yerle sığan büyü sığar; dirençsiz sığmaz, taşar', () => {
    const iki = { resources: { [MIDE]: 2, [KILIT]: 1 } as never };
    const r = S(5, hero(D('Fireball'), { resistances: ['fire'], ...iki }));
    r.sira('B'); FB(r);
    expect([r.c('A').hp, r.c('A').resources[MIDE], bayildi(r)]).toEqual([100, 0, false]);
    const t = S(5, hero(D('Fireball'), iki));
    t.sira('B'); FB(t);
    expect([t.c('A').hp < 100, bayildi(t)]).toEqual([true, true]);
  });

  it('iki hasar türünden birine direnç tam yer; birine bağışıklık o parçayı saymaz', () => {
    for (const [ek, yer] of [[{ resistances: ['fire'] }, 4], [{ immunities: ['fire'], resistances: ['radiant'] }, 2], [{ resistances: ['fire', 'radiant'] }, 2], [{ immunities: ['fire', 'radiant'] }, 0]] as const) {
      const r = S(9, hero(D('Flame Strike'), ek));
      r.sira('B');
      r.do(buyu('B', 'Flame Strike', 4 + 1, { targetHex: { col: 5, row: 3 } }), low);
      expect(dol(r)).toBe(yer === 4 ? 5 : yer === 2 ? 3 : 0);
    }
  });

  it('hasarı bağışık ama durumu işleyen büyü yutulur; durumu da bağışıksa işlemez', () => {
    const a = S(5, hero(D('Ray of Sickness'), { immunities: ['poison'] }));
    a.sira('B'); a.do(buyu('B', 'Ray of Sickness', 1, { targetId: 'A' }), high);
    expect(dol(a)).toBe(1);
    const b = S(5, hero(D('Ray of Sickness'), { immunities: ['poison'], effects: [{ id: 't', name: 'T', sourceId: 'A', immune: ['Poisoned'] }] as never }));
    b.sira('B'); b.do(buyu('B', 'Ray of Sickness', 1, { targetId: 'A' }), high);
    expect([dol(b), b.c('A').hp]).toEqual([0, 100]);
    const h = S(5, hero(D('Hold Person'), { effects: [{ id: 't', name: 'T', sourceId: 'A', immune: ['Paralyzed'] }] as never }));
    h.sira('B'); h.do(buyu('B', 'Hold Person', 2, { targetId: 'A', targetIds: ['A'] }), low);
    expect(dol(h)).toBe(0);
    // Başka etkisi olan büyü (itme) hasar bağışıklığıyla düşmez.
    const i = S(5, hero(D('Thunderwave'), { immunities: ['thunder'] }));
    i.sira('B'); i.do(buyu('B', 'Thunderwave', 1, { targetHex: { col: 5, row: 3 } }), low);
    expect(dol(i)).toBe(1);
  });

  it('kalıcı alan ve sürdürülen büyü aynı kural', () => {
    const imm = S(7, hero(D('Moonbeam'), { immunities: ['radiant'] }));
    imm.sira('B'); imm.do(buyu('B', 'Moonbeam', 2, { targetHex: { col: 5, row: 3 } }), low);
    imm.sira('A', low); imm.do({ type: 'end_turn', actorId: 'A' }, low);
    expect([imm.c('A').hp, dol(imm)]).toEqual([100, 0]);
    expect(replay(imm.events)).toEqual(imm.state);
    const res = S(7, hero(D('Moonbeam'), { resistances: ['radiant'] }));
    res.sira('B'); res.do(buyu('B', 'Moonbeam', 3, { targetHex: { col: 5, row: 3 } }), low);
    res.sira('A', low); res.do({ type: 'end_turn', actorId: 'A' }, low);
    expect([res.c('A').hp, dol(res)]).toEqual([100, 2]);
    // Sürdürülen büyünün sonraki vuruşu (Call Lightning).
    const c = S(7, { ...hero(D('Call Lightning'), { immunities: ['lightning'] }), yer: { B: { col: 12, row: 3 } } });
    c.sira('B'); c.do(buyu('B', 'Call Lightning', 3, { targetHex: { col: 5, row: 3 } }), low);
    c.sira('A', low); c.sira('B', low);
    c.do({ type: 'spell_followup', actorId: 'B', targetId: 'A', targetHex: { col: 5, row: 3 } } as Command, low);
    expect([c.c('A').hp, dol(c)]).toEqual([100, 0]);
  });

  it('228 savaşta bağışık büyü yine mideye gider', () => {
    const r = S(5, { ...hero(D('Fireball'), { immunities: ['fire'] }), surum: MIDE_VERSION - 1 });
    r.sira('B'); const ev = FB(r);
    expect(dol(r)).toBe(3);
    expect(notlar(ev).some((t) => t.includes('büyüsünü yuttu (mide 3/'))).toBe(true);
  });
});

describe('GLARGIN-MIDE: Geğirti', () => {
  const G: Command = { type: 'use_feature', actorId: 'A', feature: `imza:${GLARGIN}/belch` } as Command;
  it('bonus eylemle yeterlilik kadar boşaltır; dinlenmede bir kez; boşken ve kilitliyken kapalı', () => {
    const r = S(6, { hero: { resources: { [MIDE]: 0, [KILIT]: 1, imzaGegirti: 1 } as never } });
    const max = r.c('A').mideEnCok!;
    r.sira('A'); r.do(G);
    expect([dol(r), r.c('A').resources.imzaGegirti, r.c('A').economy.bonus]).toEqual([max - 3, 0, true]);
    expect(replay(r.events)).toEqual(r.state);
    r.taze();
    expect(r.hata(G)).not.toBeNull();
    // En çok midedeki kadar.
    const az = S(6, { hero: { resources: { [MIDE]: r.c('A').mideEnCok! - 1, [KILIT]: 1, imzaGegirti: 1 } as never } });
    az.sira('A'); az.do(G);
    expect(dol(az)).toBe(0);
    expect(S(6).hata(G)).toBe('Miden boş.');
    expect(S(6, { hero: { resources: { [MIDE]: 0, [KILIT]: 0, imzaGegirti: 1 } as never } }).hata(G)).toMatch(/kilitli/);
    expect(S(5, { hero: { resources: { [MIDE]: 0, [KILIT]: 1 } as never } }).hata(G)).not.toBeNull();
    expect(S(6, { hero: { resources: { [MIDE]: 0, [KILIT]: 1, imzaGegirti: 1 } as never }, surum: MIDE_VERSION - 1 }).hata(G)).not.toBeNull();
  });

  it('yapay zekâ: en çok 3 boş yer ve büyü yapabilen düşman varsa geğirir', () => {
    const dene = (bos: number, foe: object) => {
      const r = S(6, { foes: [{ id: 'B', ...foe }], hero: { resources: { [MIDE]: bos, [KILIT]: 1, imzaGegirti: 1 } as never } });
      r.sira('A');
      const c = chooseCommand(r.state) as { feature?: string } | null;
      return c?.feature === `imza:${GLARGIN}/belch`;
    };
    expect([dene(3, buyucu('Fire Bolt')), dene(4, buyucu('Fire Bolt')), dene(3, {})]).toEqual([true, false, false]);
  });
});
