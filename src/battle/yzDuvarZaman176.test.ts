/**
 * Kural sürümü 176 (YZ-DUVAR-ZAMAN, `yzDuvarZamanSurum.ts`): boss profilli kâğıt düşmanın panelli duvar ve Time Stop kararı. 175 ve altı,
 * parti ve sıradan düşman eski davranış.
 */
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { kagitSheet, sheetFoeCombatant } from '../app/sheetFoe';
import { spells } from '../data';
import { hexKey, type Offset } from '../rules/hex';
import { chooseCommand, scoredCandidates } from './ai';
import { duvarDegeri, duvarYollari, hedefler, konsSakli, takildi } from './ai/duvar176';
import { zamanda } from './ai/zaman176';
import { setDefaultRuleVersion } from './create';
import { boss176, duvarIzi } from './duvarIzi176';
import { GM, mk } from './fixtures';
import { execute, startBattle } from './index';
import { CURRENT_RULES } from './ruleVersion';
import type { BattleEvent, BattleState, Combatant, Command } from './types';
import { YZ_DUVAR_VERSION, yzDuvarOn } from './yzDuvarZamanSurum';

const V = YZ_DUVAR_VERSION;
const H = (col: number, row = 7): Offset => ({ col, row });
let ak: Combatant, kara: Combatant;
beforeAll(() => {
  const kur = (hal: string) => sheetFoeCombatant(kagitSheet(`kagit:${hal}`)!, { id: 'B' });
  ak = kur('malek-ak'); kara = kur('malek-kara');
});
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

const yay = { label: 'Longbow', attackBonus: 11, damage: '3d8+5', damageType: 'piercing', ranged: true, range: [150, 600], spell: false, tag: 'longbow', weaponId: 'longbow', ability: 'dex', properties: [], enchant: 1 };
const okcu = (id: string, hp = 180) => mk(id, { ownerId: id, hp, maxHp: 180, ac: 17, level: 17, weaponOptions: [yay as never] });
/** Açık alan, 31×15 altıgen; boss solda, sırası onda. */
function alan(v: number, boss: Combatant, parti: Array<[Combatant, Offset]>, bossYer = H(2)): BattleState {
  const parts = [boss, ...parti.map(([c]) => c)];
  const s = startBattle('yz176', 'l-kavurucu-s-cak', parts, () => 0.5, { kuralSurumu: v, map: { id: 'col', variantId: 'gunduz', ruleToggles: { darkness: false, trap: false } } } as never).state;
  const combatants: Record<string, Combatant> = { ...s.combatants, B: { ...(s.combatants.B as Combatant), pos: bossYer } };
  for (const [c, p] of parti) combatants[c.id] = { ...(s.combatants[c.id] as Combatant), pos: p };
  return { ...s, status: 'active', order: parts.map((c) => c.id), turnIndex: 0, combatants, map: { ...(s.map as NonNullable<BattleState['map']>), tiles: Array.from({ length: 15 }, () => '.'.repeat(31)), objects: [], zones: [] } };
}
const parti = (hp = 180): Array<[Combatant, Offset]> => [[okcu('P1', hp), H(11, 5)], [okcu('P2', hp), H(12, 9)], [okcu('P3', hp), H(13, 7)]];
const adaylar = (s: BattleState) => scoredCandidates(s, s.combatants.B as Combatant).scored;
const duvarlar = (s: BattleState) => adaylar(s).map((x) => x.cmd).filter((c): c is Extract<Command, { type: 'cast_spell' }> => c.type === 'cast_spell' && /^Wall of (Force|Ice|Stone)$/.test(c.spellName));
const yap = (s: BattleState, cmd: Command): BattleState => { const r = execute(s, cmd, GM, () => 0.5); if (!r.ok) throw new Error(`${JSON.stringify(cmd)}: ${r.error}`); return r.state; };
const yardim = (s: BattleState) => ({ foes: Object.values(s.combatants).filter((c) => c.side === 'party' && c.hp > 0), threat: () => 10 });

describe('sürüm ve kapsam', () => {
  it('176; yalnız boss profilli kâğıt düşman', () => {
    expect(V).toBe(176);
    expect([yzDuvarOn({ kuralSurumu: 176 }), yzDuvarOn({ kuralSurumu: 175 })]).toEqual([true, false]);
    const s = alan(V, ak, parti());
    expect(boss176(s, s.combatants.B!)).toBe(true);
    expect(boss176({ kuralSurumu: 175 }, s.combatants.B!)).toBe(false);
    expect(boss176(s, s.combatants.P1!)).toBe(false);
    expect(boss176(s, { ...s.combatants.B!, bossProfil: undefined })).toBe(false);
  });
});

describe('duvar', () => {
  it('parti 40–60 ft uzaktayken aday; 175\'de değil', () => {
    expect(duvarlar(alan(V, ak, parti())).length).toBeGreaterThan(0);
    // Eski genel aday (tek altıgen, yolsuz) durur; partiyi bölen yol 176'nindir.
    expect(duvarlar(alan(V, ak, parti())).every((c) => (c.targetHexes?.length ?? 0) > 1)).toBe(true);
    expect(duvarlar(alan(175, ak, parti())).some((c) => c.targetHexes)).toBe(false);
  });

  it('partiyi böler: en az bir düşmanın hattı kesilir, en az biri hedeflenebilir kalır; kimse duvarın altında kalmaz', () => {
    const s = alan(V, ak, parti());
    for (const cmd of duvarlar(s)) {
      const r = yap(s, cmd);
      const B = r.combatants.B!;
      const gorulen = ['P1', 'P2', 'P3'].filter((id) => hedefler(r, B, r.combatants[id]!));
      expect(gorulen.length).toBeGreaterThan(0);
      const dolu = new Set(Object.values(s.combatants).map((c) => hexKey(c.pos!)));
      expect(cmd.targetHexes!.some((h) => dolu.has(hexKey(h)))).toBe(false);
      const ayri = duvarDegeri(s, s.combatants.B!, cmd.targetHexes!, yardim(s))!;
      expect(ayri.ayrilan.length).toBeGreaterThan(0);
      expect(ayri.kalan.length).toBeGreaterThan(0);
    }
  });

  it('kendini kapatan, dostunu ayıran ya da bütün hedefleri kesen yol değersiz', () => {
    const s = alan(V, ak, parti());
    const B = s.combatants.B!;
    const cevre = (c: Offset, r: number): Offset[] => duvarYollari(s, { ...B, pos: c }, 99, 300, [{ ...s.combatants.P1!, pos: c }]).filter((p) => p.length === 6 * r)[0]!;
    // Bossun çevresini saran halka: hedef kalmaz ve alan küçülür.
    expect(duvarDegeri(s, B, cevre(H(6), 2).map((h) => ({ col: h.col - 4, row: h.row })).filter((h) => h.col >= 0), yardim(s))).toBeNull();
    // Bütün partiyi kesen düz duvar.
    expect(duvarDegeri(s, B, Array.from({ length: 15 }, (_, row) => H(8, row)), yardim(s))).toBeNull();
    // Dost, düşmanla aynı halkada kalır.
    const halka = cevre(H(11, 5), 2);
    expect(duvarDegeri(s, B, halka, yardim(s))).not.toBeNull();
    const dostlu = { ...s, combatants: { ...s.combatants, D: { ...mk('D', { side: 'enemies' as const }), pos: H(11, 4) } } };
    expect(duvarDegeri(dostlu, B, halka, yardim(s))).toBeNull();
  });

  it('tek düşmana ve konsantrasyon sürerken aday yok', () => {
    expect(duvarlar(alan(V, ak, parti().slice(0, 1)))).toEqual([]);
    const s = alan(V, ak, parti());
    const B = { ...s.combatants.B!, concentration: { spell: 'Blur' } } as Combatant;
    expect(duvarlar({ ...s, combatants: { ...s.combatants, B } })).toEqual([]);
  });
});

describe('konsantrasyon saklama', () => {
  it('profilin öncelikli konsantrasyon büyüsü yapılabilirken yeri doldurulmaz; tur sınırından sonra serbest', () => {
    const s = alan(V, kara, parti());
    const B = s.combatants.B!;
    const [kafes, duvar, gorunmez] = ['Forcecage', 'Wall of Force', 'Greater Invisibility'].map((n) => spells.find((x) => x.name === n)!) as [never, never, never];
    expect(konsSakli(s, B, [kafes, duvar], duvar)).toBe(true);
    expect(konsSakli(s, B, [kafes, gorunmez], gorunmez)).toBe(true);
    expect(konsSakli(s, B, [kafes, duvar], kafes)).toBe(false);
    expect(konsSakli(s, B, [duvar], duvar)).toBe(false);
    expect(konsSakli({ ...s, round: B.bossProfil!.yz!.buyuOnceligi!.turEnCok! + 1 }, B, [kafes, duvar], duvar)).toBe(false);
    // Ak'ta duvarın kendisi listede, Hold Monster'dan önde.
    const a = alan(V, ak, parti());
    expect(konsSakli(a, a.combatants.B!, [spells.find((x) => x.name === 'Hold Monster')!, duvar], duvar)).toBe(false);
  });
});

describe('duvarın ardında takılma', () => {
  it('sayaç: hasarsız biten turda artar, hasar verince ve duvar kalkınca sıfırlanır; 175\'de tutulmaz', () => {
    const s0 = alan(V, ak, parti());
    const s = yap(s0, duvarlar(s0)[0]!);
    const bitti = { type: 'turn_ended', actorId: 'B', nextActorId: 'P1' } as BattleEvent;
    const vurdu = { type: 'attack_resolved', actorId: 'B', targetId: 'P1', appliedDamage: 5 } as BattleEvent;
    const iki = duvarIzi(duvarIzi(s, bitti), bitti);
    expect(iki.combatants.B!.duvarBos).toEqual({ n: 2 });
    expect(duvarIzi(duvarIzi(iki, vurdu), bitti).combatants.B!.duvarBos).toEqual({ n: 0 });
    const B = { ...iki.combatants.B!, concentration: null };
    expect(duvarIzi({ ...iki, combatants: { ...iki.combatants, B } }, bitti).combatants.B!.duvarBos).toBeUndefined();
    expect(duvarIzi({ ...s, kuralSurumu: 175 }, bitti).combatants.B!.duvarBos).toBeUndefined();
  });

  it('iki tur hasar veremeyip hedef göremezse hedef göreceği yere yürür ya da duvarı bırakır', () => {
    const s0 = alan(V, ak, parti().slice(0, 2));
    const s1 = yap(s0, duvarlar(s0)[0]!);
    // Kalan düşman da duvarın ardına geçti: boss kimseyi göremiyor.
    const zone = s1.map!.zones!.find((z) => z.casterId === 'B')!;
    const duvar: Offset[] = Array.from({ length: 15 }, (_, row) => H(6, row));
    const s: BattleState = { ...s1, combatants: { ...s1.combatants, B: { ...s1.combatants.B!, duvarBos: { n: 2 }, economy: s0.combatants.B!.economy } }, map: { ...s1.map!, zones: [{ ...zone, hexes: duvar }] } };
    const B = s.combatants.B!;
    expect(takildi(s, B, [s.combatants.P1!, s.combatants.P2!])).toBe(true);
    const cmd = chooseCommand(s);
    expect(cmd.type).not.toBe('end_turn');
    const r = yap(s, cmd);
    expect(r.combatants.B!.concentration?.spell !== zone.concentration || !takildi(r, r.combatants.B!, [r.combatants.P1!, r.combatants.P2!])).toBe(true);
  });
});

describe('Time Stop', () => {
  const zaman = (s: BattleState) => adaylar(s).some((x) => x.cmd.type === 'cast_spell' && x.cmd.spellName === 'Time Stop' && x.score > 0);
  const sozu = (s: BattleState) => adaylar(s).some((x) => x.cmd.type === 'cast_spell' && x.cmd.spellName === 'Power Word Kill');

  it('100 HP ve altında düşman varsa Power Word Kill, yoksa Time Stop aday', () => {
    const yakin = (hp: number) => alan(V, kara, [[okcu('P1', hp), H(8, 5)], [okcu('P2'), H(12, 9)]]);
    expect([zaman(yakin(90)), sozu(yakin(90))]).toEqual([false, true]);
    expect(zaman(yakin(180))).toBe(true);
    // 175: yalnız düşmana yöneltilmiş eski genel aday (hazırlık değeri yok).
    const eski = adaylar({ ...yakin(180), kuralSurumu: 175 }).filter((x) => x.cmd.type === 'cast_spell' && x.cmd.spellName === 'Time Stop');
    expect(eski.every((x) => 'targetId' in x.cmd && x.parts.zaman176 === undefined)).toBe(true);
  });

  it('durmuş turlarda büyüyü bozmaz; en az bir hazırlık yapar; son ek turda serbest', () => {
    let s = yap(alan(V, kara, parti()), { type: 'cast_spell', actorId: 'B', spellName: 'Time Stop' });
    const ilk = s.timeStop!.left;
    expect(ilk).toBeGreaterThan(0);
    const yapilan: string[] = [];
    for (let i = 0; i < 40 && zamanda(s, s.combatants.B!); i++) {
      const cmd = chooseCommand(s);
      if (cmd.type === 'cast_spell') yapilan.push(cmd.spellName);
      const r = execute(s, cmd, GM, () => 0.5);
      if (!r.ok) throw new Error(r.error);
      expect(r.events.some((e) => e.type === 'time_stop_ended')).toBe(false);
      s = r.state;
    }
    expect(yapilan.length).toBeGreaterThan(0);
    expect(s.timeStop).toMatchObject({ actorId: 'B', left: 0 });
    expect(zamanda(s, s.combatants.B!)).toBe(false);
  });
});

describe('hız ekleri kararı değiştirmez', () => {
  it('Careful Spell: boss kendi Fireball alanının içindeyken 175 ile aynı alan büyüsü (alan ön süzgeci dostu saymaz)', () => {
    const buyucu = { ...ak, traits: ['mm-careful'], spellNames: ['Fireball'], spellSlots: [0, 0, 3, 0, 0, 0, 0, 0, 0], resources: {}, paket: undefined, bossProfil: { ...ak.bossProfil!, yz: undefined } } as unknown as Combatant;
    const yakin: Array<[Combatant, Offset]> = [[okcu('P1'), H(8, 6)], [okcu('P2'), H(8, 8)]];
    const karar = (v: number) => chooseCommand(alan(v, buyucu, yakin, H(7)));
    expect(karar(175)).toMatchObject({ type: 'cast_spell', spellName: 'Fireball' });
    expect(karar(V)).toEqual(karar(175));
  });
});
