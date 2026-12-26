/**
 * Görev NEFES-IKI-KIP (kural sürümü 171): iki kip (ışın, nefes), ortak şarj, alandaki dostu iyileştirme (Judgment Breath), her zayıflığı
 * tetikleme (Ten Seals Breath), yapay zekâ seçimi ve eski sürümler. METIN-DUZELT PR C (203): gökten sütun kipi.
 */
import { describe, expect, it } from 'vitest';
import { getMonster } from '../data';
import { monsterAreaEvents } from './areaAttack';
import { chooseCommand } from './ai';
import { nefesSec } from './ai/nefesSec';
import { execute } from './commands';
import { combatantFromMonster, startBattle } from './create';
import { GM, mk, P1, scripted } from './fixtures';
import { kipliSaldirilar, nefesKipRevert, sarjBekler } from './nefesKip';
import { NEFES_KIP_VERSION, nefesKipOn } from './nefesKipSurum';
import { applyEvents } from './reduce';
import { CURRENT_RULES } from './ruleVersion';
import { saveWhyFor } from './saveWhy';
import { areaActExtras, areaAttacksOf } from '../ui/hud';
import { areaReachesAltitude } from './altitude';
import { distance } from '../rules/hex';
import { bodyOf } from './body';
import { occupantAt } from './movement';
import type { ActiveEffect, BattleEvent, BattleState, Combatant } from './types';

const HEX = ['dragon-of-hexonia-a', 'dragon-of-hexonia-b'];
/** Saldırı dizinleri (171+): 4 Judgment ışın, 5 Ten Seals ışın, 6 Judgment nefes, 7 Ten Seals nefes; 203+ 8 Judgment sütun, 9 Ten Seals sütun. */
const J_ISIN = 4, T_ISIN = 5, J_NEFES = 6, T_NEFES = 7, J_SUTUN = 8, T_SUTUN = 9;
const at = (col: number, row = 3) => ({ col, row });
const foe = (id: string, col: number, p: Partial<Combatant> = {}, row = 3) => mk(id, { ownerId: 'p1', hp: 2000, maxHp: 2000, pos: at(col, row), ...p });
const dost = (id: string, col: number, p: Partial<Combatant> = {}, row = 3) => mk(id, { side: 'enemies', hp: 50, maxHp: 400, pos: at(col, row), ...p });

function arena(id: string, others: Combatant[], v = CURRENT_RULES, dp: Partial<Combatant> = {}): BattleState {
  const d = { ...combatantFromMonster(getMonster(id), { id: 'D' }), initiativeBonus: 90, ...dp };
  const parts = [d, ...others];
  const s = startBattle('nefes', 'd-z-zemin', parts, scripted(...parts.map(() => [20, 10] as [number, number])), { map: { id: 'col' }, kuralSurumu: v }).state;
  const cs: Record<string, Combatant> = { ...s.combatants, D: { ...(s.combatants.D as Combatant), pos: dp.pos ?? at(1) } as Combatant };
  for (const o of others) cs[o.id] = { ...(s.combatants[o.id] as Combatant), ...o, pos: o.pos } as Combatant;
  const tiles = (s.map as NonNullable<BattleState['map']>).tiles.map((r) => '.'.repeat(r.length));
  return { ...s, status: 'active', turnIndex: s.order.indexOf('D'), combatants: cs, map: { ...(s.map as NonNullable<BattleState['map']>), tiles } };
}
const C = (s: BattleState, id: string) => s.combatants[id] as Combatant;
/** Bütün zarlar orta: d20 11, d10 6, d8 5. */
const ORTA = () => 0.5;
function ufle(s: BattleState, i: number, aim = at(14), rng = ORTA): BattleEvent[] {
  const r = monsterAreaEvents(s, C(s, 'D'), i, aim, null, rng);
  if (!r.ok) throw new Error(r.error);
  return r.events;
}
type Save = Extract<BattleEvent, { type: 'save_resolved' }>;
const save = (ev: BattleEvent[], id: string) => ev.find((e): e is Save => e.type === 'save_resolved' && e.targetId === id) as Save;
const kayip = (s: BattleState, ev: BattleEvent[], id: string) => C(s, id).hp - C(applyEvents(s, ev), id).hp;
const heals = (ev: BattleEvent[]) => ev.filter((e): e is Extract<BattleEvent, { type: 'healed' }> => e.type === 'healed');
const fx = (e: Partial<ActiveEffect>): ActiveEffect => ({ id: 'soy:x', name: 'Soy', sourceId: 'A', until: 99999, ...e }) as ActiveEffect;

describe('NEFES-IKI-KIP: sürüm ve veri', () => {
  it('171; iki Hexonia kaydı aynı; kipler savaşçıda ayrı girdi, koniler sonda', () => {
    expect(NEFES_KIP_VERSION).toBe(171);
    expect(CURRENT_RULES).toBeGreaterThanOrEqual(171);
    expect([170, 171].map((v) => nefesKipOn({ kuralSurumu: v }))).toEqual([false, true]);
    expect(getMonster(HEX[0]!).attacks).toEqual(getMonster(HEX[1]!).attacks);
    const d = combatantFromMonster(getMonster(HEX[0]!), { id: 'D' });
    expect(d.attacks.map((a) => [a.name, a.kip])).toEqual([['World-Breaker Bite', undefined], ['Shaper Claw', undefined], ['Landslide Tail', undefined], ['Sovereign Presence', undefined],
      ['Judgment Breath', 'isin'], ['Ten Seals Breath', 'isin'], ['Judgment Breath', 'nefes'], ['Ten Seals Breath', 'nefes'], ['Judgment Breath', 'sutun'], ['Ten Seals Breath', 'sutun']]);
  });
  it('ışın bugünkü çizgi; nefes koni: uzunluk 3/4, zar %75 (aşağı); DC, kurtarma, tür ve hedef kuralı aynı', () => {
    for (const [id, ad, isin, nefes] of [[HEX[0]!, 'Judgment Breath', ['line', 300, 30, '30d10', '20d10'], ['cone', 225, undefined, '22d10', '15d10']], [HEX[0]!, 'Ten Seals Breath', ['line', 300, 30, '30d10', '20d10'], ['cone', 225, undefined, '22d10', '15d10']],
      ['tutsak-dragon', 'Continent Roar Breath', ['line', 120, 20, '15d8', '8d8'], ['cone', 90, undefined, '11d8', '6d8']]] as const) {
      const d = combatantFromMonster(getMonster(id), { id: 'D' });
      const [a, b] = ['isin', 'nefes'].map((k) => d.attacks.find((x) => x.name === ad && x.kip === k)!) as [Combatant['attacks'][number], Combatant['attacks'][number]];
      expect([a.area!.shape, a.area!.sizeFt, a.area!.widthFt, a.damageDice], ad).toEqual(isin.slice(0, 4));
      expect([b.area!.shape, b.area!.sizeFt, b.area!.widthFt, b.damageDice, b.saveEk![0]!.dice], ad).toEqual([...nefes]);
      expect({ save: b.save, type: b.damageType, targets: b.area!.targets, recharge: b.recharge, sarj: b.sarj }).toEqual({ save: a.save, type: a.damageType, targets: a.area!.targets, recharge: a.recharge, sarj: a.sarj });
      const zar = (x: string) => x.split('d').map(Number) as [number, number];
      const [n, y] = [zar(a.damageDice!), zar(b.damageDice!)];
      expect(y).toEqual([Math.floor(n[0] * 0.75), n[1]]);
      expect(zar(nefes[4])[0]).toBe(Math.floor(zar(isin[4])[0] * 0.75));
      expect(b.area!.sizeFt).toBe(a.area!.sizeFt * 0.75);
    }
  });
});

describe('NEFES-IKI-KIP: kipler ve ortak şarj', () => {
  it('olayda eylem adı ve alan şekli; nefes kipinin kendi hasarı', () => {
    const s = arena(HEX[0]!, [foe('A', 6)]);
    for (const [i, label, shape, ana, ek] of [[J_ISIN, 'Judgment Breath', 'line', 180, 120], [T_ISIN, 'Ten Seals Breath', 'line', 180, 120], [J_NEFES, 'Judgment Breath', 'cone', 132, 90], [T_NEFES, 'Ten Seals Breath', 'cone', 132, 90]] as const) {
      const ev = ufle(s, i);
      expect(ev[0]).toMatchObject({ type: 'area_used', label, shape, targetIds: ['A'] });
      expect(save(ev, 'A')).toMatchObject({ label, appliedDamage: ana });
      expect(kayip(s, ev, 'A')).toBe(ana + ek);
    }
  });
  it('Captive Dragon: iki kipte de herkese; ekler (itme, Prone) aynı', () => {
    const s = arena('tutsak-dragon', [foe('A', 5), dost('Y', 6)]);
    for (const [i, shape, toplam] of [[4, 'line', 75 + 40], [5, 'cone', 55 + 30]] as const) {
      const ev = ufle(s, i);
      expect(ev[0]).toMatchObject({ label: 'Continent Roar Breath', shape, targetIds: ['A', 'Y'] });
      expect(kayip(s, ev, 'A')).toBe(toplam);
      expect(ev.some((e) => e.type === 'pushed' && e.targetId === 'A')).toBe(true);
      expect(C(applyEvents(s, ev), 'A').conditions).toContain('Prone');
      expect(heals(ev)).toEqual([]);
    }
  });
  it('şarj başına tek nefes: biri kullanılınca altısı da bekler, tek d6 hepsini açar', () => {
    const s = arena(HEX[0]!, [foe('A', 6)]);
    const HEPSI = [J_ISIN, T_ISIN, J_NEFES, T_NEFES, J_SUTUN, T_SUTUN];
    for (const i of HEPSI) {
      const s2 = applyEvents(s, ufle(s, i));
      expect(C(s2, 'D').rechargeUsed).toEqual([J_ISIN]);
      for (const j of HEPSI) {
        expect(sarjBekler(C(s2, 'D'), j)).toBe(true);
        expect(monsterAreaEvents(s2, C(s2, 'D'), j, at(14), null, ORTA)).toMatchObject({ ok: false });
      }
      const s3 = applyEvents(s2, [{ type: 'recharge_rolled', actorId: 'D', attackIndex: J_ISIN, d6: 5, recharged: true }]);
      expect(HEPSI.some((j) => sarjBekler(C(s3, 'D'), j))).toBe(false);
    }
  });
  it('komut yolundan (execute): Game Master kipi seçer, tur başında tek şarj zarı', () => {
    const s = arena(HEX[0]!, [foe('A', 6)]);
    const r = execute(s, { type: 'monster_attack', actorId: 'D', targetId: '', attackIndex: T_NEFES, targetHex: at(14) }, GM, ORTA);
    if (!r.ok) throw new Error(r.error);
    expect(r.events.filter((e) => e.type === 'recharge_used')).toEqual([{ type: 'recharge_used', actorId: 'D', attackIndex: J_ISIN }]);
    let st = r.state;
    const rolls: BattleEvent[] = [];
    for (let n = 0; n < 4 && rolls.length === 0; n++) {
      const e = execute(st, { type: 'end_turn', actorId: st.order[st.turnIndex]! }, GM, () => 0.99);
      if (!e.ok) throw new Error(e.error);
      rolls.push(...e.events.filter((x) => x.type === 'recharge_rolled'));
      st = e.state;
    }
    expect(rolls).toHaveLength(1);
    expect(C(st, 'D').rechargeUsed).toEqual([]);
  });
});

describe('NEFES-IKI-KIP: Judgment Breath dostu iyileştirir', () => {
  const dostlar = () => [
    dost('YARALI', 5), dost('AZ', 6, { hp: 380 }), dost('TAM', 7, { hp: 400 }),
    dost('SIFIR', 8, { hp: 0, life: 'dying', conditions: ['Unconscious'], deathSaves: { successes: 1, failures: 2 } }), dost('OLU', 9, { hp: 0, life: 'dead' }),
  ];
  for (const [i, ad, can] of [[J_ISIN, 'çizgi', 100], [J_NEFES, 'koni', 75]] as const) {
    it(`${ad}: ${can} HP, eksik canla sınırlı; tam canlı ve ölü değişmez; 0 HP'deki kalkar; düşman iyileşmez`, () => {
      const s = arena(HEX[0]!, [foe('A', 10, { hp: 900 }), ...dostlar()]);
      const ev = ufle(s, i);
      expect(heals(ev).map((e) => [e.targetId, e.amount, e.label])).toEqual([['YARALI', can, 'Judgment Breath'], ['AZ', 20, 'Judgment Breath'], ['SIFIR', can, 'Judgment Breath']]);
      const s2 = applyEvents(s, ev);
      expect([C(s2, 'YARALI').hp, C(s2, 'AZ').hp, C(s2, 'TAM').hp]).toEqual([50 + can, 400, 400]);
      expect(C(s2, 'SIFIR')).toMatchObject({ hp: can, life: 'alive', deathSaves: { successes: 0, failures: 0 } });
      expect(C(s2, 'SIFIR').conditions).not.toContain('Unconscious');
      expect(C(s2, 'OLU')).toMatchObject({ hp: 0, life: 'dead' });
      expect(kayip(s, ev, 'A')).toBe(i === J_ISIN ? 300 : 222);
      expect((ev[0] as Extract<BattleEvent, { type: 'area_used' }>).targetIds).toEqual(['A']);
      expect(C(s2, 'D').hp).toBe(C(s, 'D').hp);
    });
  }
  it('alan dışındaki dost iyileşmez; Ten Seals Breath hiç iyileştirmez', () => {
    const s = arena(HEX[0]!, [foe('A', 10), dost('Y', 5), dost('DIS', 1, {}, 6)]);
    expect(heals(ufle(s, J_ISIN)).map((e) => e.targetId)).toEqual(['Y']);
    for (const i of [T_ISIN, T_NEFES]) expect(heals(ufle(s, i))).toEqual([]);
  });
});

describe('NEFES-IKI-KIP: Ten Seals Breath her zayıflığı tetikler', () => {
  // Ten Seals Core direnci ve bağışıklığı yok saydığından, sıralama testinde delme etkisi kaldırılır (genel alanın kendi kuralı).
  const delmesiz = (s: BattleState): BattleState => ({ ...s, combatants: { ...s.combatants, D: { ...C(s, 'D'), effects: (C(s, 'D').effects ?? []).map((e) => (e.k109?.pierceResist ? { ...e, k109: { ...e.k109, pierceResist: undefined } } : e)) } } });
  const vur = (p: Partial<Combatant>, i = T_ISIN) => { const s = delmesiz(arena(HEX[0]!, [foe('A', 6, p)])); const ev = ufle(s, i); return [save(ev, 'A').appliedDamage, kayip(s, ev, 'A')]; };
  it('zayıflıklı: iki kat (ana ve ek zar), birden çok zayıflıkta da bir kez; zayıflıksız: aynı', () => {
    expect(vur({})).toEqual([180, 300]);
    expect(vur({ vulnerabilities: ['fire'] })).toEqual([360, 600]);
    expect(vur({ vulnerabilities: ['fire', 'cold', 'force'] })).toEqual([360, 600]);
    expect(vur({ vulnerabilities: ['fire'] }, T_NEFES)).toEqual([264, 444]);
    // Süren etkiden gelen zayıflık da.
    expect(vur({ effects: [fx({ vulnerable: ['cold'] })] })).toEqual([360, 600]);
  });
  it('dirençli + zayıflıklı: önce yarı, sonra iki kat; bağışık: 0; direnç başka türdeyse işlemez', () => {
    expect(vur({ resistances: ['force', 'radiant'] })).toEqual([90, 150]);
    expect(vur({ resistances: ['force', 'radiant'], vulnerabilities: ['fire'] })).toEqual([180, 300]);
    expect(vur({ resistances: ['fire'], vulnerabilities: ['fire'] })).toEqual([360, 600]);
    expect(vur({ immunities: ['force', 'radiant'], vulnerabilities: ['fire'] })).toEqual([0, 0]);
    expect(vur({ immunities: ['force'], vulnerabilities: ['fire'] })).toEqual([0, 240]);
  });
  it('Judgment Breath başka türün zayıflığını tetiklemez', () => {
    expect(vur({ vulnerabilities: ['fire'] }, J_ISIN)).toEqual([180, 300]);
    expect(vur({ vulnerabilities: ['force'] }, J_ISIN)).toEqual([360, 480]);
  });
  it('hasar türüne bağlı kurtarma dezavantajı bu kurtarmada işler ve nedeni yazılır; durum bağlı olan işlemez', () => {
    const zar = (i: number, effects: ActiveEffect[]) => { const s = arena(HEX[0]!, [foe('A', 6, { effects })]); const ev = ufle(s, i); return { s, e: save(ev, 'A') }; };
    const soguk = [fx({ saveDisVs: [{ damage: 'cold' }] })];
    for (const i of [T_ISIN, T_NEFES]) {
      const { s, e } = zar(i, soguk);
      expect(e.d20).toHaveLength(2);
      expect(saveWhyFor(s, s, e).map((w) => [w.kip, w.key])).toEqual([['dis', 'lineage']]);
    }
    expect(zar(J_ISIN, soguk).e.d20).toHaveLength(1);
    expect(zar(T_ISIN, [fx({ saveDisVs: [{ condition: 'Prone' }] })]).e.d20).toHaveLength(1);
  });
});

describe('NEFES-IKI-KIP: yapay zekâ', () => {
  const sec = (s: BattleState) => { const c = nefesSec(s, C(s, 'D'), 'nefes', new Set(Object.values(s.combatants).filter((x) => x.side === 'party').map((x) => x.id))); return c?.type === 'monster_attack' ? c.attackIndex : null; };
  // Köşeden ≈41° açılan iki hedef: 30 ft'lik ışın birini, koni ikisini kapsar.
  const genis = (p: Partial<Combatant> = {}, v = CURRENT_RULES) => arena(HEX[0]!, [foe('A', 14, p, 0), foe('B', 8, p, 6)], v, { pos: at(0, 0) });
  it('tek hedefte ışın; koni daha çok düşman kapsıyorsa nefes (203+ hasarı büyük olan sütun); tetiklenen yoksa Judgment', () => {
    expect(sec(arena(HEX[0]!, [foe('A', 6)]))).toBe(J_ISIN);
    expect(sec(genis({}, 202))).toBe(J_NEFES);
    expect(sec(genis())).toBe(J_SUTUN);
  });
  it('zayıflığı ya da kurtarma dezavantajı tetiklenen hedefte Ten Seals (bütün kiplerde)', () => {
    expect(sec(arena(HEX[0]!, [foe('A', 6, { vulnerabilities: ['fire'] })]))).toBe(T_ISIN);
    expect(sec(arena(HEX[0]!, [foe('A', 6, { saves: { str: 0, dex: 0, con: 20, int: 0, wis: 0, cha: 0 }, effects: [fx({ saveDisVs: [{ damage: 'cold' }] })] })]))).toBe(T_ISIN);
    expect(sec(genis({ vulnerabilities: ['cold'] }, 202))).toBe(T_NEFES);
    expect(sec(genis({ vulnerabilities: ['cold'] }))).toBe(T_SUTUN);
  });
  it('alanda yaralı dost varsa Judgment; tetiklenen hedefin farkı iyileştirmeden büyükse Ten Seals', () => {
    const yarali = [dost('Y', 4), dost('Z', 5)];
    expect(sec(arena(HEX[0]!, [foe('A', 6), ...yarali]))).toBe(J_ISIN);
    // Canı az, zayıflıklı hedefi iki eylem de öldürür: iyileştirme belirler.
    expect(sec(arena(HEX[0]!, [foe('A', 6, { hp: 100, maxHp: 100, vulnerabilities: ['fire'] }), ...yarali]))).toBe(J_ISIN);
    expect(sec(arena(HEX[0]!, [foe('A', 6, { vulnerabilities: ['fire'] }), dost('Y', 4)]))).toBe(T_ISIN);
  });
  it('chooseCommand nefesi seçer; şarj yoksa nefes yok', () => {
    const s = arena(HEX[0]!, [foe('A', 6)]);
    expect(chooseCommand(s)).toMatchObject({ type: 'monster_attack', attackIndex: J_ISIN });
    const dolu = { ...s, combatants: { ...s.combatants, D: { ...C(s, 'D'), rechargeUsed: [J_ISIN] } } };
    const c = chooseCommand(dolu);
    expect(c.type === 'monster_attack' && [J_ISIN, T_ISIN, J_NEFES, T_NEFES, J_SUTUN, T_SUTUN].includes(c.attackIndex)).toBe(false);
  });
  it('Captive Dragon dostu vuran yönü seçmez', () => {
    const s = arena('tutsak-dragon', [foe('A', 6), dost('Y', 5)]);
    const c = nefesSec(s, C(s, 'D'), 'nefes', new Set(['A']));
    if (c?.type === 'monster_attack') {
      const ev = ufle(s, c.attackIndex, c.targetHex);
      expect((ev[0] as Extract<BattleEvent, { type: 'area_used' }>).targetIds).toEqual(['A']);
    } else expect(c).toBeNull();
  });
});

describe('METIN-DUZELT PR C (203): gökten sütun kipi', () => {
  /** 70×17 düz alan (5 ft): menzil ve yarıçap sınırı ölçülebilsin. */
  const saha = (others: Combatant[], v = CURRENT_RULES, pos = at(1, 8)): BattleState => {
    const s = arena(HEX[0]!, others, v, { pos });
    return { ...s, map: { ...(s.map as NonNullable<BattleState['map']>), tiles: Array.from({ length: 17 }, () => '.'.repeat(70)) } };
  };
  const alan = (ev: BattleEvent[]) => ev[0] as Extract<BattleEvent, { type: 'area_used' }>;

  it('menzil 300 ft, yarıçap 60 ft; hasar, kurtarma ve şarj ışınınki; 202 ve altında kip yok, dizinler aynı', () => {
    const d = C(saha([foe('A', 6)]), 'D');
    for (const [sutun, isin] of [[J_SUTUN, J_ISIN], [T_SUTUN, T_ISIN]] as const) {
      const [a, b] = [d.attacks[sutun]!, d.attacks[isin]!];
      expect(a.area).toEqual({ shape: 'sphere', sizeFt: 60, origin: 'point', rangeFt: 300, targets: 'enemies', gokten: true });
      expect({ ad: a.name, dice: a.damageDice, tur: a.damageType, save: a.save, sarj: a.sarj, recharge: a.recharge, heal: a.dostIyilestir, z: a.herZayiflik })
        .toEqual({ ad: b.name, dice: b.damageDice, tur: b.damageType, save: b.save, sarj: b.sarj, recharge: b.recharge, heal: b.dostIyilestir, z: b.herZayiflik });
    }
    const s = saha([foe('A', 40, {}, 8), foe('SINIR', 52, {}, 8), foe('DIS', 53, {}, 8)]);
    const ev = ufle(s, J_SUTUN, at(40, 8));
    expect(alan(ev)).toMatchObject({ shape: 'sphere', sizeFt: 60, targetIds: ['A', 'SINIR'] });
    // Işınla aynı hasar (ORTA: 30d10 kuvvet + 20d10 ışıltı, kurtarma tutmaz).
    expect(kayip(s, ev, 'A')).toBe(300);
    expect(kayip(s, ev, 'DIS')).toBe(0);
    // Menzil gövdeden 300 ft = 60 altıgen.
    const uzak = (col: number) => monsterAreaEvents(s, C(s, 'D'), J_SUTUN, at(col, 8), null, ORTA);
    const son = Math.max(...Array.from({ length: 70 }, (_, i) => i).filter((c) => c !== 1 && uzak(c).ok));
    expect(son - Math.max(...bodyOf(s, C(s, 'D')).map((h) => h.col))).toBe(60);
    expect(uzak(son + 1)).toMatchObject({ ok: false });
    for (const v of [171, 201, 202]) {
      const eski = C(saha([foe('A', 6)], v), 'D');
      expect(eski.attacks.map((a) => a.kip).filter(Boolean)).toEqual(['isin', 'isin', 'nefes', 'nefes']);
      expect(eski.attacks).toEqual(combatantFromMonster(getMonster(HEX[0]!), { id: 'D', kuralSurumu: v }).attacks);
      expect(eski.attacks).toEqual(d.attacks.slice(0, 8));
    }
  });
  it('gökten: çemberdeki yaratığın irtifası sorulmaz', () => {
    const ucan = mk('U', { hp: 10, maxHp: 10, pos: at(5), altitudeFt: 500 } as Partial<Combatant>);
    const s = saha([foe('A', 6)]);
    const spec = C(s, 'D').attacks[J_SUTUN]!.area!;
    expect(areaReachesAltitude(s, spec, ucan)).toBe(true);
    expect(areaReachesAltitude(s, spec, ucan, 0)).toBe(true);
    expect(areaReachesAltitude(s, { ...spec, gokten: undefined }, ucan)).toBe(false);
  });
  it('Judgment dostu 100 iyileştirir ve ona zarar vermez; Ten Seals iyileştirmez, zayıflığı tetikler', () => {
    const s = saha([foe('A', 30, { vulnerabilities: ['cold'] }, 8), dost('Y', 33, {}, 8)]);
    const j = ufle(s, J_SUTUN, at(30, 8)), t = ufle(s, T_SUTUN, at(30, 8));
    expect(heals(j).map((e) => [e.targetId, e.amount])).toEqual([['Y', 100]]);
    expect([j, t].map((ev) => save(ev, 'Y'))).toEqual([undefined, undefined]);
    expect(heals(t)).toEqual([]);
    expect(kayip(s, t, 'A')).toBe(2 * kayip(s, j, 'A'));
  });
  it('yapay zekâ: ışına da koniye de sığmayan kümede sütun; dostu ayağa kaldırmak için de; Game Master önizlemesi iyileşeni gösterir', () => {
    const sec = (s: BattleState) => nefesSec(s, C(s, 'D'), 'nefes', new Set(Object.values(s.combatants).filter((x) => x.side === 'party').map((x) => x.id)));
    // Uzun menzil: koniye (225 ft) sığmaz, 30 ft'lik hatta yalnız biri girer.
    const uzak = saha([foe('A', 56, {}, 2), foe('B', 56, {}, 8), foe('C', 56, {}, 14)]);
    const c = sec(uzak);
    expect(c).toMatchObject({ type: 'monster_attack', attackIndex: J_SUTUN });
    const r = execute(uzak, c!, GM, ORTA);
    if (!r.ok) throw new Error(r.error);
    expect(alan(r.events.filter((e) => e.type === 'area_used')).targetIds.sort()).toEqual(['A', 'B', 'C']);
    // Görünen tek düşman menzil dışında; 0 HP iki dost ayrı yönlerde: tek sütun ikisini de kaldırır.
    const sifir = { hp: 0, life: 'dying' as const, conditions: ['Unconscious'], deathSaves: { successes: 0, failures: 0 } } as Partial<Combatant>;
    const kurtar = saha([foe('A', 69, {}, 8), dost('X', 30, sifir, 2), dost('Z', 30, sifir, 13)], CURRENT_RULES, at(30, 8));
    const k = sec(kurtar);
    expect(k).toMatchObject({ attackIndex: J_SUTUN });
    const kr = execute(kurtar, k!, GM, ORTA);
    if (!kr.ok) throw new Error(kr.error);
    expect(['X', 'Z'].map((id) => C(kr.state, id).hp)).toEqual([100, 100]);
    expect(areaActExtras(kurtar, C(kurtar, 'D'), { kind: 'monster', index: J_SUTUN }, at(30, 7), []).heals.map((x) => x.c.id).sort()).toEqual(['X', 'Z']);
  });
  it('ekranda üç kip aynı eylemin altında: Işın, Nefes, Sütun', () => {
    expect(areaAttacksOf(C(saha([foe('A', 6)]), 'D')).map((x) => x.name).filter((n) => n.includes('·')))
      .toEqual(['Judgment Breath · Işın', 'Judgment Breath · Nefes', 'Judgment Breath · Sütun', 'On Mühür Nefesi · Işın', 'On Mühür Nefesi · Nefes', 'On Mühür Nefesi · Sütun']);
  });
});

describe('NEFES-IKI-KIP: 170 ve altı', () => {
  it('yalnız bugünkü çizgi nefesler; iyileştirme, koni ve Ten Seals yok (güncel veriden kurulan savaşçı da)', () => {
    for (const v of [160, 169, 170]) {
      const s = arena(HEX[0]!, [foe('A', 6), dost('Y', 5)], v);
      const d = C(s, 'D');
      expect(d.attacks.map((a) => a.name)).toEqual(['World-Breaker Bite', 'Shaper Claw', 'Landslide Tail', 'Sovereign Presence', 'Judgment Breath']);
      expect(d.attacks[4]).toMatchObject({ damageDice: '30d10', area: { shape: 'line', sizeFt: 300, widthFt: 30 } });
      for (const k of ['kip', 'sarj', 'dostIyilestir', 'herZayiflik', 'direncYokSay', 'saveEk', 'surum', 'adTr']) expect(d.attacks.some((a) => k in a), k).toBe(false);
      const ev = ufle(s, 4);
      expect(heals(ev)).toEqual([]);
      expect(kayip(s, ev, 'A')).toBe(300);
      expect(d.attacks).toEqual(combatantFromMonster(getMonster(HEX[0]!), { id: 'D', kuralSurumu: v }).attacks);
      expect(C(arena('tutsak-dragon', [foe('A', 6)], v), 'D').attacks).toHaveLength(5);
      expect(chooseCommand(s)).toMatchObject({ type: 'monster_attack', attackIndex: 4 });
    }
  });
  it('kip alanı olmayan canavarda hiçbir şey değişmez', () => {
    const m = getMonster('adult-red-dragon');
    expect(kipliSaldirilar(m.attacks, 171)).toEqual(m.attacks);
    expect(kipliSaldirilar(m.attacks, 170)).toEqual(m.attacks);
    const c = combatantFromMonster(m, { id: 'R' });
    expect(nefesKipRevert(c, 170)).toBe(c);
  });
});

describe('NEFES-IKI-KIP eki: Star Flame Breath (Cosmic Phoenix)', () => {
  const ANKA = ['kozmik-anka', 'kozmik-anka-savas'];
  /** 2 Celestial Glide, 3 ışın, 4 nefes. */
  const GLIDE = 2, ISIN = 3, NEFES = 4;
  const KIPLER = [[ISIN, 60, 84], [NEFES, 45, 60]] as const;
  const oldur = (s: BattleState, id: string, ek: object = {}): BattleState => applyEvents(s, [{ type: 'hp_adjusted', targetId: id, hpAfter: 0, life: 'dead', ...ek } as BattleEvent]);
  const dirilen = (ev: BattleEvent[]) => ev.filter((e): e is Extract<BattleEvent, { type: 'life_restored' }> => e.type === 'life_restored').map((e) => [e.targetId, e.hpAfter, e.label]);
  const sec = (s: BattleState) => { const c = nefesSec(s, C(s, 'D'), 'nefes', new Set(Object.values(s.combatants).filter((x) => x.side === 'party' && x.hp > 0).map((x) => x.id))); return c?.type === 'monster_attack' ? c.attackIndex : null; };

  it('iki kayıt aynı; kip, alan, zar; 170 ve altında eylem yok, Glide aynen', () => {
    expect(getMonster(ANKA[0]!).attacks).toEqual(getMonster(ANKA[1]!).attacks);
    const d = C(arena(ANKA[0]!, [foe('A', 6)]), 'D');
    expect(d.attacks.slice(2).map((a) => [a.name, a.kip, a.area!.shape, a.area!.sizeFt, a.area!.widthFt, a.damageDice, a.damageType, a.save!.dc, a.save!.ability, a.sarj])).toEqual([
      ['Celestial Glide', undefined, 'line', 120, 15, '14d10', 'fire', 27, 'dex', 'nefes'], ['Star Flame Breath', 'isin', 'line', 120, 15, '14d10', 'fire', 27, 'dex', 'nefes'],
      ['Star Flame Breath', 'nefes', 'cone', 90, undefined, '10d10', 'fire', 27, 'dex', 'nefes']]);
    for (const v of [160, 169, 170]) {
      const s = arena(ANKA[0]!, [foe('A', 6, { immunities: ['fire'] })], v);
      expect(C(s, 'D').attacks.map((a) => a.name)).toEqual(['Cosmic Beak', 'Starfire Talons', 'Celestial Glide']);
      expect('sarj' in C(s, 'D').attacks[2]!).toBe(false);
      expect(save(ufle(s, GLIDE), 'A').appliedDamage).toBe(42);
    }
  });
  it('düşman hasarı iki kipte; Anka yerinden oynamaz, yüzey kalmaz (Glide taşır ve bırakır)', () => {
    const s = arena(ANKA[0]!, [foe('A', 6)]);
    for (const [i, , hasar] of KIPLER) {
      const ev = ufle(s, i);
      expect(ev[0]).toMatchObject({ type: 'area_used', label: 'Star Flame Breath', shape: i === ISIN ? 'line' : 'cone', targetIds: ['A'] });
      expect(kayip(s, ev, 'A')).toBe(hasar);
      const r = execute(s, { type: 'monster_attack', actorId: 'D', targetId: '', attackIndex: i, targetHex: at(14) }, GM, ORTA);
      if (!r.ok) throw new Error(r.error);
      expect(C(r.state, 'D').pos).toEqual(C(s, 'D').pos);
      expect(r.state.map?.zones ?? []).toEqual(s.map?.zones ?? []);
    }
    const g = execute(s, { type: 'monster_attack', actorId: 'D', targetId: '', attackIndex: GLIDE, targetHex: at(14) }, GM, ORTA);
    if (!g.ok) throw new Error(g.error);
    expect(g.state.map?.zones?.length).toBeGreaterThan(0);
    expect(C(g.state, 'D').pos).not.toEqual(C(s, 'D').pos);
  });
  it('şarj Celestial Glide ile ortak', () => {
    const s = arena(ANKA[0]!, [foe('A', 6)]);
    for (const i of [GLIDE, ISIN, NEFES]) {
      const s2 = applyEvents(s, ufle(s, i));
      expect(C(s2, 'D').rechargeUsed).toEqual([GLIDE]);
      expect([GLIDE, ISIN, NEFES].every((j) => sarjBekler(C(s2, 'D'), j))).toBe(true);
    }
  });
  it('bağışıklık ve direnci yok sayar, zayıflık işler; aynı hedefe Celestial Glide bugünkü gibi', () => {
    const vur = (p: Partial<Combatant>, i: number) => { const s = arena(ANKA[0]!, [foe('A', 6, p)]); const ev = ufle(s, i); return [save(ev, 'A').appliedDamage, save(ev, 'A').damageNote]; };
    for (const p of [{}, { immunities: ['fire'] }, { resistances: ['fire'] }, { effects: [fx({ resist: ['fire'] })] }, { effects: [fx({ immuneDamage: ['fire'] })] }, { effects: [fx({ absorb: ['fire'] })] }]) {
      expect(vur(p, ISIN)).toEqual([84, null]);
      expect(vur(p, NEFES)).toEqual([60, null]);
    }
    expect(vur({ immunities: ['fire'], vulnerabilities: ['fire'] }, ISIN)).toEqual([168, 'vulnerable']);
    // Resilient Sphere direnç ya da bağışıklık değildir: içindeki hedefte bu eylem Celestial Glide'dan fazlasını vermez.
    expect(vur({ effects: [fx({ sealed: true })] }, ISIN)).toEqual(vur({ effects: [fx({ sealed: true })] }, GLIDE));
    // Cosmic Star Flame: direnci yok sayar, bağışıklığı dirence indirir (değişmedi).
    expect(vur({ immunities: ['fire'] }, GLIDE)).toEqual([42, 'resistant']);
    expect(vur({ resistances: ['fire'] }, GLIDE)).toEqual([84, null]);
  });
  it('iyileştirme: eksik canla sınırlı, tam canlı yok, 0 HP kalkar, iyileşme yasağı ve çarpanı durduramaz; Anka ve düşman iyileşmez', () => {
    for (const [i, hp] of KIPLER) {
      const s = arena(ANKA[0]!, [foe('A', 11, { hp: 900 }), dost('Y', 4), dost('TAM', 5, { hp: 400 }), dost('YASAK', 6, { effects: [fx({ noHeal: true })] }), dost('MUHUR', 7, { effects: [fx({ k109: { sealed: true } })] }),
        dost('CARPAN', 8, { effects: [fx({ k109: { healMult: 0.5 } })] }), dost('KURU', 9, { creatureType: 'construct' }), dost('SIFIR', 10, { hp: 0, life: 'dying', conditions: ['Unconscious'] })], CURRENT_RULES, { hp: 300 });
      const s2 = applyEvents(s, ufle(s, i));
      for (const id of ['Y', 'YASAK', 'MUHUR', 'CARPAN', 'KURU']) expect(C(s2, id).hp, id).toBe(50 + hp);
      expect(C(s2, 'TAM').hp).toBe(400);
      expect(C(s2, 'SIFIR')).toMatchObject({ hp, life: 'alive' });
      expect(C(s2, 'D').hp).toBe(300);
      expect(C(s2, 'A').hp).toBeLessThan(900);
    }
  });
  it('Judgment Breath iyileşme yasağını tanır (engelsiz değil)', () => {
    const s = arena(HEX[0]!, [foe('A', 11), dost('YASAK', 6, { effects: [fx({ noHeal: true })] })]);
    const ev = ufle(s, J_ISIN);
    expect(heals(ev)).toEqual([]);
    expect(C(applyEvents(s, ev), 'YASAK').hp).toBe(50);
  });
  it('diriltme: bu savaşta ölen dost (kaç tur geçerse geçsin); savaştan önce ölen, düşman, kaybolmuş çağrı ve bedeni kalmayan dirilmez', () => {
    for (const [i, hp] of KIPLER) {
      let s = arena(ANKA[0]!, [foe('A', 11), foe('DUSMAN', 10, { hp: 10 }), dost('OLU', 4), dost('AZ', 5, { maxHp: 30, hp: 30 }), dost('TOZ', 6), dost('ESKI', 7, { hp: 0, life: 'dead' }),
        dost('CAGRI', 8, { summon: { by: 'D', spellId: 'x', spell: 'X', level: 1, turn: 'own' } as Combatant['summon'] })]);
      s = oldur(oldur(oldur(s, 'OLU'), 'AZ'), 'DUSMAN');
      s = oldur(s, 'TOZ', { bedensiz: true });
      s = applyEvents(s, [{ type: 'summon_vanished', actorId: 'CAGRI', ownerId: 'D', reason: 'hp' } as unknown as BattleEvent]);
      s = { ...s, round: s.round + 40 };
      const ev = ufle(s, i);
      expect(dirilen(ev)).toEqual([['OLU', hp, 'Star Flame Breath'], ['AZ', 30, 'Star Flame Breath']]);
      const s2 = applyEvents(s, ev);
      expect(C(s2, 'OLU')).toMatchObject({ hp, life: 'alive' });
      expect(C(s2, 'OLU').diedRound).toBeUndefined();
      for (const id of ['TOZ', 'ESKI', 'CAGRI', 'DUSMAN']) expect(C(s2, id).life, id).toBe('dead');
    }
  });
  it('Judgment Breath düşürdüğü düşmanı bedensiz bırakır (171+), 170\'te işaret yok', () => {
    for (const v of [170, 171]) {
      const s = arena(HEX[0]!, [foe('A', 6, { hp: 20 })], v);
      const a = C(applyEvents(s, ufle(s, 4)), 'A');
      expect([a.life, !!a.bedensiz]).toEqual(['dead', v === 171]);
    }
  });
  it('önizleme: iyileşecek ve dirilecek dostlar, kazanacakları HP; Ten Seals tetiklenenler', () => {
    const s = oldur(arena(ANKA[0]!, [foe('A', 11), dost('Y', 4), dost('OLU', 5)]), 'OLU');
    expect(areaActExtras(s, C(s, 'D'), { kind: 'monster', index: ISIN }, at(14), [C(s, 'A')]).heals.map((h) => [h.c.id, h.amount, h.revive])).toEqual([['Y', 60, false], ['OLU', 60, true]]);
    const h = arena(HEX[0]!, [foe('A', 6, { vulnerabilities: ['cold'] }), foe('B', 7)]);
    expect(areaActExtras(h, C(h, 'D'), { kind: 'monster', index: T_ISIN }, at(14), [C(h, 'A'), C(h, 'B')]).triggers.map((c) => c.id)).toEqual(['A']);
  });
  it('yapay zekâ: dost yoksa Glide (eşit hasar); yaralı ya da ölü dostta ve ateşe bağışık hedefte Star Flame; geniş kümede koni', () => {
    expect(sec(arena(ANKA[0]!, [foe('A', 6)]))).toBe(GLIDE);
    expect(sec(arena(ANKA[0]!, [foe('A', 6, { immunities: ['fire'] })]))).toBe(ISIN);
    expect(sec(arena(ANKA[0]!, [foe('A', 6), dost('Y', 4)]))).toBe(ISIN);
    expect(sec(oldur(arena(ANKA[0]!, [foe('A', 6), dost('OLU', 4)]), 'OLU'))).toBe(ISIN);
    expect(sec(arena(ANKA[0]!, [foe('A', 14, {}, 0), foe('B', 8, {}, 6), dost('Y', 6, {}, 2)], CURRENT_RULES, { pos: at(0, 0) }))).toBe(NEFES);
  });
  it('yapay zekâ: menzilde düşman yokken yalnız ölü ya da 0 HP dost için üfler, can tamamlamak için üflemez', () => {
    const uzak = { fly: 0 };
    const bos = (d: Combatant) => { const s = arena(ANKA[0]!, [foe('A', 6, uzak), d]); return { ...s, combatants: { ...s.combatants, A: { ...C(s, 'A'), hp: 0, life: 'dying' as const } } }; };
    expect(sec(bos(dost('Y', 4)))).toBeNull();
    expect(sec(oldur(bos(dost('OLU', 4)), 'OLU'))).toBe(ISIN);
    expect(sec(bos(dost('SIFIR', 4, { hp: 0, life: 'dying' })))).toBe(ISIN);
  });
  it('dirilenin altıgeni doluysa gövdesi sığan en yakın boş altıgende dirilir; üst üste ölenler ayrı altıgenlerde', () => {
    for (const [i] of KIPLER) {
      let s = arena(ANKA[0]!, [foe('A', 11), dost('OLU', 5), dost('OLU2', 5), dost('BOS', 7), dost('USTTE', 5, { hp: 400 })]);
      s = oldur(oldur(oldur(s, 'OLU'), 'OLU2'), 'BOS');
      const ev = ufle(s, i);
      const s2 = applyEvents(s, ev);
      expect(dirilen(ev).map((x) => x[0])).toEqual(['OLU', 'OLU2', 'BOS']);
      expect(C(s2, 'USTTE').pos).toEqual(at(5));
      // Yeri boş olan yerinde kalır, olayda `to` yoktur.
      expect(ev.find((e) => e.type === 'life_restored' && e.targetId === 'BOS')).not.toHaveProperty('to');
      expect(C(s2, 'BOS').pos).toEqual(at(7));
      const yerler = ['D', 'A', 'USTTE', 'OLU', 'OLU2', 'BOS'].map((id) => JSON.stringify(C(s2, id).pos));
      expect(new Set(yerler).size).toBe(yerler.length);
      for (const id of ['OLU', 'OLU2']) expect(distance(C(s2, id).pos!, at(5))).toBe(1);
    }
  });
  it('çok altıgenli dirilen: gövdesinin hiçbir altıgeni başka yaratıkla ya da engelle çakışmaz', () => {
    let s: BattleState = { ...arena(ANKA[0]!, [foe('A', 13), dost('DEV', 7, { size: 'L' }), dost('USTTE', 7, { hp: 400 })], CURRENT_RULES, { pos: at(2) }), multiHex: true };
    s = oldur(s, 'DEV');
    const s2 = applyEvents(s, ufle(s, ISIN));
    const dev = bodyOf(s2, C(s2, 'DEV'));
    expect(C(s2, 'DEV').life).toBe('alive');
    expect(dev.length).toBe(3);
    for (const h of dev) expect(occupantAt(s2, h, 'DEV'), JSON.stringify(h)).toBeUndefined();
  });
  it('Revivify de aynı kuralı izler (171+); 170 ve altında yerinde kalır; replay aynı', () => {
    for (const v of [170, 171]) {
      const buyucu = foe('B', 6, { spellNames: ['Revivify'], spellSlots: [9, 9, 9, 9, 9, 9, 9, 9, 9], spellMod: 3, spellSaveDc: 13, spellAttack: 5 }, 4);
      let s = arena(HEX[0]!, [buyucu, foe('OLU', 6, { hp: 20 }), foe('USTTE', 6)], v);
      s = { ...oldur(s, 'OLU'), turnIndex: s.order.indexOf('B') };
      const r = execute(s, { type: 'cast_spell', actorId: 'B', spellName: 'Revivify', targetId: 'OLU' }, P1, ORTA);
      if (!r.ok) throw new Error(r.error);
      expect(C(r.state, 'OLU')).toMatchObject({ hp: 1, life: 'alive' });
      const p = C(r.state, 'OLU').pos!;
      expect(distance(p, at(6))).toBe(v === 171 ? 1 : 0);
      if (v === 171) expect(occupantAt(r.state, p, 'OLU')).toBeUndefined();
      expect(applyEvents(s, r.events)).toEqual(r.state);
    }
  });
});

describe('NEFES-IKI-KIP: atomlarına ayrılma hasar parçasına bakmaz', () => {
  /** Işın ORTA zarla 180 kuvvet + 120 ışıltı, nefes 132 + 90 (başarısız kurtarma). */
  const sonuc = (i: number, hp: number, v = CURRENT_RULES, p: Partial<Combatant> = {}) => {
    const s = arena(HEX[0]!, [foe('A', 6, { hp, ...p })], v);
    const ev = ufle(s, i);
    const c = C(applyEvents(s, ev), 'A');
    return { life: c.life, hp: c.hp, bedensiz: !!c.bedensiz, olum: ev.filter((e) => e.type === 'hp_adjusted').length };
  };
  it('kuvvet, yalnız ışıltı, kuvvete bağışık: hepsi atomlarına ayrılır (iki eylem, iki kip)', () => {
    for (const [i, kuvvet] of [[J_ISIN, 180], [T_ISIN, 180], [J_NEFES, 132], [T_NEFES, 132]] as const) {
      const ayrildi = { life: 'dead', hp: 0, bedensiz: true, olum: 1 };
      expect(sonuc(i, kuvvet), 'kuvvet').toEqual(ayrildi);
      expect(sonuc(i, kuvvet + 1), 'ışıltı').toEqual(ayrildi);
      expect(sonuc(i, 50, CURRENT_RULES, { immunities: ['force'] }), 'yalnız ışıltı').toEqual(ayrildi);
      expect(sonuc(i, 1000)).toMatchObject({ life: 'alive', bedensiz: false, olum: 0 });
    }
  });
  it('170: ışıltıyla düşen ölmekte kalır; Continent Roar Breath düşürdüğünü öldürmez', () => {
    expect(sonuc(4, 181, 170)).toMatchObject({ life: 'dying', bedensiz: false, olum: 0 });
    const s = arena('tutsak-dragon', [foe('A', 6, { hp: 80 })]);
    expect(C(applyEvents(s, ufle(s, 4)), 'A')).toMatchObject({ hp: 0, life: 'dying' });
  });
});
