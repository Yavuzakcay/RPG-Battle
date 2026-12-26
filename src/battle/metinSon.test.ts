/**
 * Görev METIN-SON (kural sürümü 213; DECISIONS.md METIN-SON): büyü saldırısında, kurtarma zarlı hasarda ve alan hasarında turda tek
 * tepki; Uzman Kahin yalnız harcanmış yuvayı geri verir. 212 ve altı eskisi gibi. Wild Resurgence ve Nature Magician SRD'deki gibi
 * (yuva doluyken de yeni yuva verir).
 */
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { classData, getMonster, loadClassData } from '../data';
import { loadLocalFolder } from '../content/store';
import type { Rng } from '../rules/dice';
import type { Offset } from '../rules/hex';
import type { ReactionAnswer, ReactionRequest } from '../rules/reactionChoice';
import { setExternalSubclasses } from '../rules/subclasses';
import { blankCharacter } from '../rules/builder';
import type { CharacterSheet } from '../rules/stats';
import { arena, caster } from './b93fixtures';
import { combatantFromMonster, combatantFromSheet, setDefaultRuleVersion, startBattle } from './create';
import { execute } from './commands';
import { P1, mk } from './fixtures';
import { METIN_SON_VERSION as YENI } from './metinSonSurum';
import { applyEvents } from './reduce';
import { CURRENT_RULES } from './ruleVersion';
import type { BattleEvent, BattleState, Combatant, Command } from './types';

const o = (col: number, row: number): Offset => ({ col, row });
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('büyü saldırısında turda tek tepki', () => {
  const UD = { id: 'rogue:uncanny-dodge', name: 'Uncanny Dodge', kind: 'halve' };
  const SHIELD = { id: 'spells:shield', name: 'Shield', kind: 'shield', acBonus: 5, slot: true };
  const TAS = { id: 'species:goliath/stones-endurance', name: "Stone's Endurance", kind: 'reduce', dice: '1d12+2', resource: 'giantAncestry', anyDamage: true };
  /** Sorulan her tepkiyi verir. */
  const hep = (istek: ReactionRequest[] = []): Rng => {
    const r = (() => 0.5) as Rng & { react: (q: ReactionRequest) => ReactionAnswer };
    r.react = (q) => { istek.push(q); return { option: q.options[0]!.id }; };
    return r;
  };
  const oyna = (rules: number, tepkiler: object[], spell = 'Fire Bolt', p: Partial<Combatant> = {}) => {
    const r = arena(caster({ hp: 100, maxHp: 100, level: 5, spellNames: [spell], spellSlots: [4, 3, 3, 0, 0, 0, 0, 0, 0] }),
      [['B', { hp: 300, maxHp: 300, ac: 5, spellSlots: [2], resources: { giantAncestry: 3 }, reactions: tepkiler as unknown as Combatant['reactions'], ...p }, o(5, 3)]], { rules });
    const evs = r.do({ type: 'cast_spell', actorId: 'A', spellName: spell, targetId: 'B' } as Command, P1, hep());
    r.replays();
    const kullanilan = evs.filter((e) => e.type === 'reaction_used' && e.actorId === 'B').length;
    const tas = evs.filter((e) => e.type === 'attack_resolved' && e.effects.some((x) => x.kind === 'stone_endurance')).length;
    return { r, isabet: kullanilan, tas };
  };
  it('isabet tepkisini kullanan hedef aynı hasarda ikinci tepkiyi veremez; 212 ve altında veriyordu', () => {
    const yeni = oyna(YENI, [UD, TAS]);
    expect(yeni).toMatchObject({ isabet: 1, tas: 0 });
    expect(yeni.r.c('B').resources.giantAncestry).toBe(3);
    expect(yeni.r.c('B').economy.reaction).toBe(true);
    expect(oyna(YENI - 1, [UD, TAS])).toMatchObject({ isabet: 1, tas: 1 });
  });
  it('ilk tepki verilmediyse hasar tepkisi çalışır; çok ışınlı büyüde de turda bir', () => {
    expect(oyna(YENI, [TAS])).toMatchObject({ isabet: 0, tas: 1 });
    const cok = oyna(YENI, [UD, TAS], 'Scorching Ray');
    expect(cok.isabet + cok.tas).toBe(1);
    expect(oyna(YENI, [TAS], 'Scorching Ray').tas).toBe(1);
  });
  it('Shield tutmasa da hak gitmiştir', () => {
    // Shield istenir (karar kancası), isabet yine geçer: AC 5 + 5, toplam yüksek.
    const r = arena(caster({ hp: 100, maxHp: 100, level: 5, spellAttack: 20, spellNames: ['Fire Bolt'] }),
      [['B', { hp: 300, maxHp: 300, ac: 5, spellSlots: [2], resources: { giantAncestry: 3 }, reactions: [SHIELD, TAS] as unknown as Combatant['reactions'] }, o(5, 3)]], { rules: YENI });
    const istekler: ReactionRequest[] = [];
    const res = execute(r.state, { type: 'cast_spell', actorId: 'A', spellName: 'Fire Bolt', targetId: 'B' } as Command, P1, hep(istekler));
    if (!res.ok) throw new Error(res.error);
    expect(res.events.filter((e) => e.type === 'reaction_used')).toHaveLength(1);
    expect(istekler.map((q) => q.trigger)).toEqual(['hit']);
  });
});

describe('kurtarma zarlı hasarda ve alan hasarında turda tek tepki', () => {
  const SHD = { id: 'hunter:superior-hunters-defense', name: "Superior Hunter's Defense", kind: 'resist' };
  const TAS = { id: 'species:goliath/stones-endurance', name: "Stone's Endurance", kind: 'reduce', dice: '1d12+2', resource: 'giantAncestry', anyDamage: true };
  /** Kurtarma zarını tepkiyle yeniden atan özellik (Göksel Mahzen Çizmeleri, Harp Öğretisi). */
  const YENILE = { altSinif: 'deneme', ozellikler: [{ key: 'deneme/sapma', ad: 'Sapma', ilkeller: [{ tur: 'zarYenile', kim: ['kendi'], testler: ['kurtulma'], tepkiyle: true }] }] } as unknown as Combatant['paket'];
  const hep = (istek: string[]): Rng => {
    const r = (() => 0.5) as Rng & { react: (q: ReactionRequest) => ReactionAnswer };
    r.react = (q) => { istek.push(q.options[0]!.id); return { option: q.options[0]!.id }; };
    return r;
  };
  const B = (p: Partial<Combatant>): Partial<Combatant> => ({ hp: 300, maxHp: 300, resources: { giantAncestry: 3 }, reactions: [SHD, TAS] as unknown as Combatant['reactions'], ...p });
  /** B'nin bu komutta harcadığı tepkiler: `reaction_used`, hasar anındaki Taş Dayanıklılığı, kurtarma zarındaki yeniden atma. */
  const say = (evs: BattleEvent[]) => evs.reduce((n, e) => n + (e.type === 'reaction_used' && e.actorId === 'B' ? 1 : 0)
    + ('effects' in e && Array.isArray(e.effects) && 'targetId' in e && e.targetId === 'B' ? (e.effects as Array<{ kind: string }>).filter((x) => x.kind === 'stone_endurance').length : 0)
    + ('bonusDice' in e ? (e.bonusDice ?? []).filter((x) => x.reaction && x.holderId === 'B').length : 0), 0);
  const YOLLAR: Record<string, (rules: number, p: Partial<Combatant>) => ReturnType<typeof arena>> = {
    'alan büyüsü (Fireball)': (rules, p) => arena(caster({ hp: 200, maxHp: 200, spellNames: ['Fireball'] }), [['B', B(p), o(7, 3)]], { rules }),
    'tek hedefli büyü (Sacred Flame)': (rules, p) => arena(caster({ hp: 200, maxHp: 200, spellNames: ['Sacred Flame'] }), [['B', B(p), o(5, 3)]], { rules }),
    'canavar nefesi (Fire Breath)': (rules, p) => arena({ ...combatantFromMonster(getMonster('young-red-dragon'), { id: 'A' }), side: 'party', ownerId: 'p1' }, [['B', B(p), o(6, 3)]], { rules }),
    'canavarın tek hedefli kurtarması': (rules, p) => { const d = combatantFromMonster(getMonster('young-red-dragon'), { id: 'A' }), n = d.attacks.find((x) => x.name === 'Fire Breath')!;
      const { area: _a, recharge: _r, ...tek } = n; return arena({ ...d, side: 'party', ownerId: 'p1', attacks: [{ ...tek, area: undefined, rangeNormalFt: 60, ranged: true } as typeof n] }, [['B', B(p), o(5, 3)]], { rules }); },
  };
  const komut = (yol: string, r: ReturnType<typeof arena>): Command => (yol.includes('Fireball') ? { type: 'cast_spell', actorId: 'A', spellName: 'Fireball', targetHex: o(7, 3) }
    : yol.includes('Sacred') ? { type: 'cast_spell', actorId: 'A', spellName: 'Sacred Flame', targetId: 'B' }
      : { type: 'monster_attack', actorId: 'A', targetId: 'B', attackIndex: Math.max(0, r.c('A').attacks.findIndex((x) => x.name === 'Fire Breath')) }) as Command;
  const oyna = (yol: string, rules: number, p: Partial<Combatant> = {}) => {
    const r = YOLLAR[yol]!(rules, p), istek: string[] = [];
    // Yeniden atma hakkı durumdan türer (`pkSans`): ilk olayla kurulur.
    r.state = applyEvents(r.state, [{ type: 'map_note', text: 'başlangıç' }]);
    r.events = [{ type: 'battle_started', state: r.state }];
    const evs = r.do(komut(yol, r), P1, hep(istek));
    r.replays();
    return { r, n: say(evs), istek, kalan: r.c('B').resources.giantAncestry, evs };
  };
  for (const yol of Object.keys(YOLLAR)) {
    it(`${yol}: Superior Hunter's Defense ya da yeniden atmadan sonra Stone's Endurance yok; 212'de vardı`, () => {
      // Kurtarma zarı tutmaz (hedefin eki −10): hasar hep var.
      const savas = !yol.includes('tek hedefli kurtarma');
      if (savas) {
        const yeni = oyna(yol, YENI);
        expect(yeni.n).toBe(1);
        expect(yeni.kalan).toBe(3);
        expect(yeni.r.c('B').economy.reaction).toBe(true);
        expect(oyna(yol, YENI - 1)).toMatchObject({ n: 2, kalan: 2 });
      }
      // Tepkiyi kurtarma zarı harcadıysa ne direnç ne Stone's Endurance.
      const zar = oyna(yol, YENI, { paket: YENILE });
      expect(zar.evs.some((e) => e.type === 'save_resolved' && e.targetId === 'B' && e.bonusDice?.some((x) => x.reaction && x.holderId === 'B'))).toBe(true);
      expect(zar.n).toBe(1);
      expect(zar.kalan).toBe(3);
      expect(oyna(yol, YENI - 1, { paket: YENILE }).n).toBeGreaterThan(1);
      // İlk tepki yoksa Stone's Endurance çalışır.
      expect(oyna(yol, YENI, { reactions: [TAS] as unknown as Combatant['reactions'] })).toMatchObject({ n: 1, kalan: 2 });
    });
  }
  it('kilit: kurtarma zarından sonra hasar uygulayan her yol hedefi `tepkisiBitti`den geçirir', () => {
    const src = import.meta.glob(['./**/*.ts', '!./**/*.test.ts'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
    const eksik: string[] = [];
    let n = 0;
    for (const [f, s] of Object.entries(src)) {
      const L = s.split('\n');
      L.forEach((l, i) => {
        if (!/= .*damageEffects\(/.test(l)) return;
        // Aynı dalda, hemen önce atılan kurtarma zarı.
        const once = L.slice(Math.max(0, i - 24), i), z = once.map((x) => /resolveSave\(/.test(x)).lastIndexOf(true);
        if (z < 0 || once.slice(z + 1).some((x) => /^\s*\} else|^(export )?function |^\}/.test(x))) return;
        n++;
        if (!/damageEffects\((tepkisiBitti\(|reactedTarget\()/.test(l)) eksik.push(`${f}:${i + 1}`);
      });
    }
    expect(n).toBeGreaterThan(20);
    expect(eksik).toEqual([]);
  });
});

describe('yuva geri veren sınıf özellikleri: yalnız Uzman Kahin harcanmış yuva ister', () => {
  const FILES = import.meta.glob('../../icerik/ek-*.json', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>;
  const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); } }; };
  const saved = [...classData.subclasses];
  // Paketin SRD alt sınıfları fikstürdekilerle aynı kimlikte: yalnız bizimkiler kalır.
  beforeAll(async () => { await loadClassData(); classData.subclasses = saved.filter((x) => x.ev); await loadLocalFolder(mem(), FILES); });
  afterAll(async () => { classData.subclasses = saved; await loadLocalFolder(mem(), {}); setExternalSubclasses([]); });
  /** Verilen seviyelerden birer yuva harcanmış. */
  const sahne = (sheet: Partial<CharacterSheet>, harcanan: number[], surum: number, ek: Partial<Combatant> = {}): BattleState => {
    setDefaultRuleVersion(surum);
    const s = { ...blankCharacter('p1').sheet, name: 'Kahraman', weapons: [{ name: 'Dagger' }], ...sheet } as CharacterSheet;
    const s0 = startBattle('son', 'd-z-zemin', [{ ...combatantFromSheet(s, { id: 'A', ownerId: 'p1' }), id: 'A', ownerId: 'p1' }, mk('B', { side: 'enemies', hp: 200, maxHp: 200 })], () => 0.5, { map: { id: 'col' } }).state;
    const a = s0.combatants.A!;
    return { ...s0, status: 'active', round: 2, order: ['A', 'B'], turnIndex: 0, combatants: {
      A: { ...a, pos: o(4, 3), spellSlots: a.spellSlots.map((n, i) => (harcanan.includes(i + 1) ? n - 1 : n)), ...ek, ...(ek.resources ? { resources: { ...a.resources, ...ek.resources } } : {}) }, B: { ...s0.combatants.B!, pos: o(7, 3) } } };
  };
  const yap = (s: BattleState, cmd: Record<string, unknown>) => {
    const r = execute(s, { actorId: 'A', ...cmd } as unknown as Command, P1, () => 0.5);
    if (r.ok) expect(applyEvents(s, r.events)).toEqual(r.state);
    return r;
  };
  const gelen = (e: BattleEvent[]) => e.flatMap((x) => (x.type === 'slot_created' ? [x.level] : []));

  it('Wild Resurgence ve Nature Magician SRD’deki gibi: yuva doluyken de çalışır, yeni yuva verir; 213 = 212', () => {
    const kul = { resources: { wildShape: 4 } };
    for (const [sheet, cmd, lv] of [[{ classId: 'druid', level: 5, subclassId: 'circle-of-the-land' }, { type: 'wild_resurgence', mode: 'toSlot' }, 1],
      [{ classId: 'druid', level: 20, subclassId: 'circle-of-the-land' }, { type: 'wild_resurgence', mode: 'magician', uses: 3 }, 6]] as Array<[Partial<CharacterSheet>, Record<string, unknown>, number]>) {
      const [yeni, eski] = [YENI, YENI - 1].map((v) => { const s = sahne(sheet, [], v, kul); const r = yap(s, cmd); if (!r.ok) throw new Error(r.error); expect(r.state.combatants.A!.spellSlots[lv - 1]).toBe(s.combatants.A!.spellSlots[lv - 1]! + 1); return r.events; });
      expect(gelen(yeni!)).toEqual([lv]);
      expect(yeni).toEqual(eski);
    }
  });
  it('Uzman Kahin: harcanandan düşük, gerçekten harcanmış yuva gelir; yoksa turdaki hak yanmaz', () => {
    const wiz = { classId: 'wizard', level: 6, subclassId: 'kehanet-ogretisi', spellNames: ['See Invisibility', 'Mind Spike', 'Detect Magic'] };
    const cast = (slotLevel: number) => ({ type: 'cast_spell', spellName: 'See Invisibility', slotLevel, targetId: 'A' });
    const verir = (harcanan: number[], slot: number, surum = YENI) => { const r = yap(sahne(wiz, harcanan, surum), cast(slot)); if (!r.ok) throw new Error(r.error); return { g: gelen(r.events), hak: r.events.some((e) => e.type === 'trait_turn' && e.trait.includes('uzman-kahin')) }; };
    expect(verir([], 3)).toEqual({ g: [], hak: false });
    expect(verir([1], 3)).toEqual({ g: [1], hak: true });
    expect(verir([1, 2], 3)).toEqual({ g: [2], hak: true });
    // Harcanan yuvanın kendi seviyesi geri gelmez.
    expect(verir([], 2)).toEqual({ g: [], hak: false });
    expect(verir([], 3, YENI - 1)).toEqual({ g: [2], hak: true });
  });
});
