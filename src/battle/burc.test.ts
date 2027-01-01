/** Görev ASTROLOG-BURC (231): 12 burcun her biri, 0 HP / Incapacitated kuralı, eski savaş (230) ve eski kayıt. */
import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { burcIsabet, syncBurc } from './burc';
import { chooseCommand } from './ai';
import { damageEffects } from './damage-effects';
import { damageProfile } from './common';
import { effectiveAc } from './divine';
import { saveDice } from './effectDice';
import { climbs } from './flight';
import { moveCostFn } from './movement';
import { replay } from './reduce';
import { olay, secenek, ucSahne, ucSheet, type Sahne } from './ucKit';
import { breathesWater } from './underwaterCore';
import { hasSwimSpeed } from './deepWater';
import { currentStatus, fullStatus } from '../rules/characterRest';
import { changeCounts, fitChanges } from '../rules/levelChoices';
import { BURCLAR, BURC_KAYNAK, BURC_KEY, burcById, burcIkon, migrateBurc, sheetBurc } from '../rules/burc';
import type { BattleEvent, Combatant } from './types';

const A = (burc?: string, o: Sahne & { level?: number } = {}) => {
  const r = ucSahne('warlock', 'imza_astrolog', o.level ?? 5, { ...o, sheet: { ...o.sheet, ...(burc ? { featureChoices: { [BURC_KEY]: burc } } : {}) } });
  r.koy('A', {}); r.state = syncBurc(r.state); r.events = [{ type: 'battle_started', state: r.state } as BattleEvent];
  return r;
};
/** Yerler değişince etkiler yeniden eşitlenir (oyunda bunu reducer her olaydan sonra yapar). */
const tasi = (r: ReturnType<typeof A>, id: string, p: Partial<Combatant>) => { r.koy(id, p); r.state = syncBurc(r.state); r.events = [{ type: 'battle_started', state: r.state } as BattleEvent]; };
const kur: NonNullable<Sahne['sheet']> = { weapons: [{ name: 'Dagger' }, { name: 'Light crossbow' }] };
const uzak = { B: { col: 13, row: 3 }, C: { col: 1, row: 0 } };

describe('Burç Ruhu: 12 burç', () => {
  it('veri: 12 burç, TR/EN ad ve tek satır bonus, ikonlar yerinde', () => {
    expect(BURCLAR.map((b) => b.id)).toEqual(['koc', 'boga', 'ikizler', 'yengec', 'aslan', 'basak', 'terazi', 'akrep', 'yay', 'oglak', 'kova', 'balik']);
    for (const b of BURCLAR) {
      expect([b.ad.tr, b.ad.en, b.kisa.tr, b.kisa.en].every((x) => x && !x.includes('\n')), b.id).toBe(true);
      for (const k of [false, true]) expect(existsSync(`public${burcIkon(b.id, k)}`), b.id).toBe(true);
    }
  });
  it('Koç: inisiyatife + yeterlilik', () => {
    const [x, y] = [A('koc').c('A'), A('yengec').c('A')];
    expect(x.initiativeBonus - y.initiativeBonus).toBe(x.proficiency);
    expect(x.initiative - y.initiative).toBe(x.proficiency);
  });
  it('Boğa: savaş başında Warlock seviyesi kadar geçici can; Astrolog düşünce de alınmaz', () => {
    expect(A('boga').c('A').tempHp).toBe(5);
    expect(A('boga', { level: 9 }).c('A').tempHp).toBe(9);
    expect(A('koc').c('A').tempHp ?? 0).toBe(0);
    const r = A('boga'); tasi(r, 'A', { conditions: ['Stunned'] });
    expect(r.c('A').tempHp).toBe(5);
    const cok = ucSheet('warlock', 'imza_astrolog', 8, { classes: [{ classId: 'warlock', subclassId: 'imza_astrolog', level: 3 }, { classId: 'fighter', level: 5 }], featureChoices: { [BURC_KEY]: 'boga' } } as never);
    expect(sheetBurc(cok)).toBe('boga');
    expect(ucSahne('warlock', 'imza_astrolog', 8, { sheet: cok }).c('A').tempHp).toBe(3);
  });
  it('İkizler: 5 ft içinde dost varken her kurtulmaya +1, uzaklaşınca yok', () => {
    const r = A('ikizler');
    const ek = (x: typeof r, ab: 'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha') => saveDice(x.c('A'), ab).filter((d) => d.label === 'Burç Ruhu: İkizler').map((d) => [d.die, d.sign]);
    expect(ek(r, 'wis')).toEqual([]);
    tasi(r, 'C', { pos: { col: 4, row: 3 } });
    for (const ab of ['str', 'dex', 'con', 'int', 'wis', 'cha'] as const) expect(ek(r, ab), ab).toEqual([['1', 1]]);
    tasi(r, 'C', { hp: 0 });
    expect(ek(r, 'wis')).toEqual([]);
  });
  it('Yengeç: AC +1', () => {
    const [x, y] = [A('yengec'), A('koc')];
    expect(effectiveAc(x.state, x.c('A')) - effectiveAc(y.state, y.c('A'))).toBe(1);
  });
  it('Aslan: kendisi ve 10 ft içindeki dost Frightened kurtulmasında avantajlı; uzaktaki dost ve düşman değil', () => {
    const r = A('aslan');
    const avantaj = (id: string, d: string) => saveDice(r.c(id), 'wis').some((x) => x.reroll === 'd20' && !!x.against?.includes(d));
    expect([avantaj('A', 'Frightened'), avantaj('C', 'Frightened'), avantaj('A', 'Charmed')]).toEqual([true, true, false]);
    expect(avantaj('B', 'Frightened')).toBe(false);
    tasi(r, 'C', { pos: { col: 1, row: 3 } });
    expect([avantaj('A', 'Frightened'), avantaj('C', 'Frightened')]).toEqual([true, false]);
  });
  it('Başak: bonus eylem, 30 ft, 1d6; uzun dinlenmede yeterlilik kadar; öbür burçlarda yok', () => {
    const r = A('basak');
    const sifa = (targetId: string) => ({ type: 'use_feature' as const, actorId: 'A', feature: 'imza:imza_astrolog/virgo-heal', targetId });
    expect(r.c('A').resources[BURC_KAYNAK]).toBe(3);
    expect(fullStatus(r.sheet).resources?.[BURC_KAYNAK]).toBe(3);
    r.koy('C', { hp: 20 });
    r.do(sifa('C'));
    expect(r.c('C').hp).toBe(24);
    expect([r.c('A').resources[BURC_KAYNAK], r.c('A').economy.bonus, r.c('A').economy.action]).toEqual([2, true, false]);
    r.taze(); r.koy('C', { pos: { col: 12, row: 3 } });
    expect(r.hata(sifa('C'))).toBeTruthy();
    const k = A('koc');
    expect([k.hata(sifa('C')) !== null, BURC_KAYNAK in k.c('A').resources, BURC_KAYNAK in (fullStatus(k.sheet).resources ?? {})]).toEqual([true, false, false]);
  });
  it('Terazi: konsantrasyon kurtulmasına +2', () => {
    const zar = (b: string) => {
      const r = A(b);
      const c = { ...r.c('A'), concentration: { spell: 'Hex', targetId: 'B', slotLevel: 1 } } as Combatant;
      const e = damageEffects(c, 5, 'fire', false, () => 0.5).effects as Array<{ kind: string; total?: number }>;
      return e.find((x) => x.kind === 'concentration')?.total ?? 0;
    };
    expect(zar('terazi') - zar('koc')).toBe(2);
  });
  it('Akrep: turda bir, silah ya da büyü saldırısı isabetine 1d4 Poison', () => {
    const r = A('akrep', { sheet: { ...kur, spellNames: ['Eldritch Blast'] } });
    const ek = (evs: BattleEvent[]) => evs.flatMap((e) => ('extra' in e && Array.isArray(e.extra) ? e.extra as Array<{ label: string; type: string; raw: number }> : [])).filter((x) => x.label === 'Burç Ruhu: Akrep');
    const vur = () => ek(r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: secenek(r.c('A'), 'dagger') }, () => 0.8));
    expect(vur()).toMatchObject([{ type: 'poison', raw: 4 }]);
    r.taze();
    expect(vur()).toEqual([]);
    r.tur();
    expect(ek(r.do({ type: 'cast_spell', actorId: 'A', spellName: 'Eldritch Blast', targetId: 'B' } as never, () => 0.8))).toHaveLength(1);
  });
  it('Yay: menzilli silah ve büyü saldırısında isabete +1, yakın dövüşte yok', () => {
    const bonus = (b: string, weaponId: string) => {
      const r = A(b, { sheet: kur, yer: weaponId === 'dagger' ? {} : { B: { col: 9, row: 3 } } });
      return olay(r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: secenek(r.c('A'), weaponId) }), 'attack_resolved')[0]!;
    };
    const top = (e: unknown) => (e as { total: number }).total;
    expect(top(bonus('yay', 'light-crossbow')) - top(bonus('koc', 'light-crossbow'))).toBe(1);
    expect(top(bonus('yay', 'dagger'))).toBe(top(bonus('koc', 'dagger')));
    const buyu = (b: string) => { const r = A(b, { sheet: { spellNames: ['Eldritch Blast'] }, yer: uzak }); return olay(r.do({ type: 'cast_spell', actorId: 'A', spellName: 'Eldritch Blast', targetId: 'B' } as never), 'attack_resolved')[0]!; };
    expect(top(buyu('yay')) - top(buyu('koc'))).toBe(1);
    expect(burcIsabet(A('yay').c('A'), false)).toBe(0);
  });
  it('Oğlak: tırmanma hızı, zorlu arazi yavaşlatmaz', () => {
    const maliyet = (b: string) => {
      const r = A(b); r.state = { ...r.state, map: { ...r.state.map!, tiles: r.state.map!.tiles.map(() => 't'.repeat(15)) } };
      return [climbs(r.c('A'), r.state), moveCostFn(r.state, r.c('A'))({ col: 5, row: 3 }, { col: 5, row: 2 })];
    };
    expect(maliyet('koc')).toEqual([false, 2]);
    expect(maliyet('oglak')).toEqual([true, 1]);
  });
  it('Kova: Yardım eylemi 30 ft\'ten, daha uzağa değil', () => {
    const yardim = (b: string, col: number) => A(b, { yer: { ...uzak, B: { col, row: 3 } } }).hata({ type: 'help', actorId: 'A', targetId: 'B' });
    expect([yardim('kova', 11), yardim('koc', 11)]).toEqual([null, 'Hedef düşman bitişik olmalı.']);
    expect(yardim('kova', 12)).toBe('Hedef düşman bitişik olmalı.');
  });
  it('Balık: yürüme hızı kadar yüzme, suda soluma, Cold direnci', () => {
    const c = A('balik').c('A'), k = A('koc').c('A');
    expect([c.swimFt, breathesWater(c), damageProfile(c).resistances.includes('cold'), hasSwimSpeed(c)]).toEqual([c.speed, true, true, true]);
    expect([k.swimFt, breathesWater(k), damageProfile(k).resistances.includes('cold'), hasSwimSpeed(k)]).toEqual([undefined, false, false, false]);
  });
});

describe('Burç Ruhu: ortak kurallar', () => {
  it('ruh savaşçı değildir: sırada ve savaşçılarda yeri yok', () => {
    const r = A('aslan');
    expect(Object.keys(r.state.combatants).sort()).toEqual(['A', 'B', 'C']);
    expect(r.state.order).toHaveLength(3);
  });
  it('0 HP ya da Incapacitated iken bonus kalkar, kalkınca döner', () => {
    for (const p of [{ hp: 0 }, { conditions: ['Incapacitated'] }, { conditions: ['Paralyzed'] }]) {
      for (const b of ['yengec', 'aslan', 'terazi', 'oglak', 'balik']) {
        const r = A(b); tasi(r, 'A', p);
        expect(Object.values(r.state.combatants).flatMap((c) => c.effects ?? []).filter((e) => e.id.startsWith('imza:burc/')), b).toEqual([]);
        expect(r.c('A').swimFt).toBeUndefined();
        tasi(r, 'A', { hp: 20, conditions: [] });
        expect(r.c('A').effects?.some((e) => e.id === `imza:burc/${b}`), b).toBe(true);
      }
      const y = A('yay'); tasi(y, 'A', p);
      expect(burcIsabet(y.c('A'), true)).toBe(0);
    }
  });
  it('seçim boş ya da bilinmiyorsa Koç; 3. seviyeden önce ve başka alt sınıfta yok', () => {
    expect([A().c('A').burc, A('yok').c('A').burc]).toEqual(['koc', 'koc']);
    expect(ucSahne('warlock', 'imza_astrolog', 2).c('A').burc).toBeUndefined();
    expect(ucSahne('warlock', 'imza_glargin', 5).c('A').burc).toBeUndefined();
  });
  it('yapay zekâ Başak iyileştirmesini kullanır', () => {
    const r = A('basak', { dost: { hp: 4, maxHp: 60 }, yer: { B: { col: 13, row: 6 } } });
    r.koy('C', { hp: 4 }); r.koy('A', { economy: { ...r.c('A').economy, action: true } });
    const cmd = chooseCommand(r.state) as unknown as { feature?: string };
    expect(cmd.feature).toBe('imza:imza_astrolog/virgo-heal');
  });
});

describe('Burç Ruhu: eski savaş ve eski kayıt', () => {
  it('230 savaşında hiçbir burç etkisi yok; 231 dışında aynı', () => {
    const bos = A('yengec', { surum: 230 }).c('A');
    for (const b of BURCLAR) {
      const c = A(b.id, { surum: 230, yer: { C: { col: 4, row: 3 } } }).c('A');
      expect(c, b.id).toEqual(bos);
      expect([c.burc, c.swimFt, BURC_KAYNAK in c.resources, c.effects?.some((e) => e.id.startsWith('imza:burc/')) ?? false], b.id).toEqual([undefined, undefined, false, false]);
      expect(c.features?.some((f) => f.key.endsWith('/virgo-heal')) ?? false).toBe(false);
    }
  });
  it('olaylar baştan oynatılınca aynı durum (230 ve 231)', () => {
    for (const surum of [230, 231]) for (const b of ['aslan', 'akrep', 'balik', 'ikizler']) {
      const r = A(b, { surum, sheet: kur });
      r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: secenek(r.c('A'), 'dagger') }, () => 0.8);
      r.do({ type: 'move', actorId: 'A', to: { col: 4, row: 3 } });
      r.tur();
      expect(replay(r.events), `${surum}/${b}`).toEqual(r.state);
    }
  });
  it('eski karakter: boş seçim Koç yazılır ve bir kez bildirilir; seçili olan ve başka karakter aynen', () => {
    const k = (id: string, sheet: ReturnType<typeof ucSheet>) => ({ id, sheet });
    const eski = k('1', ucSheet('warlock', 'imza_astrolog', 5)), secili = k('2', ucSheet('warlock', 'imza_astrolog', 5, { featureChoices: { [BURC_KEY]: 'kova' } })), savasci = k('3', ucSheet('fighter', 'champion', 5));
    const m = migrateBurc([eski, secili, savasci]);
    expect(m.adlar).toEqual(['Kahraman']);
    expect(m.list[0]!.sheet.featureChoices?.[BURC_KEY]).toBe('koc');
    expect([m.list[1], m.list[2]]).toEqual([secili, savasci]);
    const iki = migrateBurc(m.list);
    expect([iki.adlar, iki.list === m.list]).toEqual([[], true]);
  });
  it('uzun dinlenmede burç değişir, başka zaman değişmez; Başak\'a geçince iyileştirme hakkı dolu gelir', () => {
    const eski = ucSheet('warlock', 'imza_astrolog', 5, { featureChoices: { [BURC_KEY]: 'koc' } }), yeni = { ...eski, featureChoices: { [BURC_KEY]: 'basak' } };
    const fark = changeCounts(eski, yeni);
    expect(fitChanges('warlock', fark, { seviye: false, dinlenme: true }, {}).ok).toBe(true);
    expect(fitChanges('warlock', fark, { seviye: false, dinlenme: false }, {}).ok).toBe(false);
    expect(currentStatus(yeni, fullStatus(eski)).resources?.[BURC_KAYNAK]).toBe(3);
    expect(BURC_KAYNAK in (currentStatus(eski, fullStatus(yeni)).resources ?? {})).toBe(false);
  });
  it('düşman kâğıdındaki Astrolog geçerli burçla gelir', async () => {
    const d = (await import('../../data/kagit-dusmanlar.json')).default as unknown as { kagitlar: Record<string, { sheet: never }> };
    expect(burcById(sheetBurc(d.kagitlar['malek-kara']!.sheet))?.id).toBe('terazi');
  });
});
