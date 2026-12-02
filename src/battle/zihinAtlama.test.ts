/**
 * Görev ZIHIN-ATLAMA-1 (kural sürümü 116): zincirli zihin atlama (`zihinAtlama.ts`). Boss kâğıdı veriden (Kör Nokta Cübbesi'ni
 * taşıyan kâğıt), profil testte `zihinAtlama` ile kurulur (alan genel: yalnız veri). Save sonuçları DC ve save değiştiricisiyle
 * belirlenir (zar bağımsız). Her komutta olaylar başlangıca uygulanınca aynı durum (reducer = replay).
 */
import { afterEach, describe, expect, it } from 'vitest';
import registry from '../../data/kagit-dusmanlar.json';
import katalog from '../../data/items-katalog.json';
import { combatantFromSheet, execute, startBattle, setDefaultRuleVersion } from './index';
import type { AttackOption, BattleEvent, BattleState, Combatant, Command } from './index';
import { mindOpeningEvents } from './zihinAtlama';
import aiData from '../../data/yapay-zeka.json';
import { bossSpellRank } from './ai/evaluate';
import { MORA_DENGE_VERSION } from './moraDengeSurum';
import { wardSources } from './divine';
import { enterDice, newBook, runWithDice } from '../rules/manualDice';
import { applyEvents } from './reduce';
import { chooseCommand } from './ai';
import { CURRENT_RULES } from './ruleVersion';
import { ZIHIN_VERSION } from './zihinSurum';
import { MIND_SAVE_LABEL } from './zihinCore';
import { bossProfilHatalari, type ZihinAtlama } from './bossProfil';
import { damageProfile } from './common';
import { adjustDamage } from '../rules/damage';
import type { Offset } from '../rules/hex';
import type { CharacterSheet } from '../rules/stats';
import { GM, P1, mk } from './fixtures';

const K = (registry as unknown as { kagitlar: Record<string, { sheet: CharacterSheet }> }).kagitlar;
const ROBE = 'robe-of-the-blindspot';
const ROBE_NAME = (katalog as unknown as { esyalar: Array<{ id: string; name: string }> }).esyalar.find((i) => i.id === ROBE)!.name;
const robeSheet = (): CharacterSheet => Object.values(K).find((k) => k.sheet.itemNames.includes(ROBE_NAME))!.sheet;
const o = (col: number, row: number): Offset => ({ col, row });
const mid = () => 0.5;
const board = () => Array.from({ length: 11 }, () => '.'.repeat(21));
const club = (bonus: number, damage: string): AttackOption => ({ label: 'Club', attackBonus: bonus, damage, damageType: 'bludgeoning', ranged: false, spell: false, tag: 'club' });
const bow = (bonus: number, damage: string): AttackOption => ({ label: 'Bow', attackBonus: bonus, damage, damageType: 'piercing', ranged: true, spell: false, tag: 'bow', range: [150, 600] });
const saves = (wis: number, dex = 0) => ({ str: 0, dex, con: 0, int: 0, wis, cha: 0 });

afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

function boss(z: ZihinAtlama, version = ZIHIN_VERSION, keepItems = true): Combatant {
  setDefaultRuleVersion(version);
  const sheet = robeSheet();
  const s: CharacterSheet = { ...sheet, ...(keepItems ? {} : { itemNames: [] }), bossProfili: { zihinAtlama: z } };
  return combatantFromSheet(s, { id: 'M', ownerId: '', side: 'enemies' });
}
const hero = (id: string, wis: number, p: Partial<Combatant> = {}) =>
  mk(id, { ownerId: 'p1', hp: 200, maxHp: 200, saves: saves(wis), weaponOptions: [club(40, '2d6'), bow(40, '2d6')], ...p });

/** Sıra: M, A, B, C (A, B, C parti). */
function field(parts: Combatant[], version = ZIHIN_VERSION): BattleState {
  setDefaultRuleVersion(version);
  const { state } = startBattle('z116', 'd-z-zemin', parts.map((c) => ({ ...c, initiativeBonus: 0 })), () => 0.5, { map: { id: 'kale' } });
  const pos: Record<string, Offset> = { M: o(2, 5), A: o(5, 5), B: o(6, 5), C: o(12, 5) };
  const combatants = { ...state.combatants };
  for (const [id, p] of Object.entries(pos)) if (combatants[id]) combatants[id] = { ...(combatants[id] as Combatant), pos: p };
  const map = { ...(state.map as NonNullable<BattleState['map']>), tiles: board(), objects: [], zones: [] };
  return { ...state, status: 'active', order: ['M', 'A', 'B', 'C'].filter((x) => combatants[x]), turnIndex: 0, combatants, map, kuralSurumu: version };
}
function run(s: BattleState, cmd: Command, rng: () => number = mid) {
  const who = s.combatants[(cmd as { actorId: string }).actorId];
  const r = execute(s, cmd, who?.side === 'party' ? P1 : GM, rng);
  if (!r.ok) throw new Error(r.error);
  expect(JSON.stringify(applyEvents(s, r.events))).toBe(JSON.stringify(r.state));
  return r;
}
const tryRun = (s: BattleState, cmd: Command) => execute(s, cmd, s.combatants[(cmd as { actorId: string }).actorId]?.side === 'party' ? P1 : GM, mid);
const jump = (s: BattleState) => run(s, { type: 'mind_jump', actorId: 'M' }).state;
const atTurn = (s: BattleState, id: string): BattleState => ({ ...s, turnIndex: s.order.indexOf(id) });
const FAIL_ALL: ZihinAtlama = { dc: 30, yetenek: 'wis', bos: { kacinma: { yetenek: 'dex', dc: 30, esya: ROBE } } };

describe('ZIHIN-ATLAMA-1: veri ve sürüm', () => {
  it('profil şeması: geçerli alan, hatalı alanlar', () => {
    expect(bossProfilHatalari({ zihinAtlama: { dc: 16, yetenek: 'wis', tavan: 12, bos: { kacinma: { yetenek: 'dex', dc: 16, esya: ROBE } } } })).toEqual([]);
    const bad = bossProfilHatalari({ zihinAtlama: { dc: 0, yetenek: 'luck', tavan: 99, x: 1, bos: { kacinma: { yetenek: 'dex', dc: 16, esya: 'yok-boyle-esya' } } } });
    expect(bad.some((e) => e.includes('.dc'))).toBe(true);
    expect(bad.some((e) => e.includes('.yetenek'))).toBe(true);
    expect(bad.some((e) => e.includes('.tavan'))).toBe(true);
    expect(bad.some((e) => e.includes('"x"'))).toBe(true);
    expect(bad.some((e) => e.includes('esya'))).toBe(true);
  });
  it('veride en az bir kâğıt boss zihin atlamalı ve profili geçerli', () => {
    const withZ = Object.values(K).filter((k) => k.sheet.bossProfili?.zihinAtlama);
    expect(withZ.length).toBeGreaterThan(0);
    for (const k of withZ) expect(bossProfilHatalari(k.sheet.bossProfili)).toEqual([]);
  });
  it('115: komut reddedilir', () => {
    const s = field([boss(FAIL_ALL, 115), hero('A', 0), hero('B', 0)], 115);
    expect(tryRun(s, { type: 'mind_jump', actorId: 'M' }).ok).toBe(false);
  });
});

describe('ZIHIN-ATLAMA-1: zincir', () => {
  it('başarısız save: zihin sıradakine geçer, beden boşalır ama haritada kalır; konak tarafa geçer', () => {
    let s = field([boss(FAIL_ALL), hero('A', 0), hero('B', 0), hero('C', 0)]);
    const r = run(s, { type: 'mind_jump', actorId: 'M' });
    expect(r.events.map((e) => e.type)).toEqual(expect.arrayContaining(['save_resolved', 'mind_jump']));
    s = r.state;
    expect(s.combatants.M!.zihin?.konak).toBe('A');
    expect(s.combatants.M!.pos).toEqual(o(2, 5));
    expect(s.combatants.M!.offFloor).toBeUndefined();
    expect(s.combatants.A!.side).toBe('enemies');
    expect(s.combatants.A!.allegiance?.side).toBe('party');
    // Boş beden: kendi saldırısı/büyüsü yok, atlama ve tur bitirme var.
    expect(tryRun(s, { type: 'attack', actorId: 'M', targetId: 'B', option: club(5, '1d4') }).ok).toBe(false);
  });

  it('pencere: konak yürür ve yalnız kendi dostuna Attack eylemiyle saldırır; sonra zincir sürer, önceki konak serbest', () => {
    let s = jump(field([boss(FAIL_ALL), hero('A', 0), hero('B', 0), hero('C', 0)]));
    // A (konak) Mora'nın turunda: dostu B'ye saldırır.
    const hit = run(s, { type: 'attack', actorId: 'A', targetId: 'B', option: club(40, '2d6') });
    expect(hit.events.some((e) => e.type === 'attack_resolved' && e.actorId === 'A' && e.targetId === 'B')).toBe(true);
    s = hit.state;
    // Mora'ya (A'nın asıl düşmanı) saldıramaz; büyü/özellik yok.
    expect(tryRun(s, { type: 'attack', actorId: 'A', targetId: 'M', option: club(40, '2d6') }).ok).toBe(false);
    expect(tryRun(s, { type: 'dodge', actorId: 'A' } as Command).ok).toBe(false);
    // Yürüme izinli.
    s = run(s, { type: 'move', actorId: 'A', to: o(5, 6) }).state;
    s = jump(s);
    expect(s.combatants.M!.zihin?.konak).toBe('B');
    expect(s.combatants.A!.side).toBe('party');
    expect(s.combatants.A!.allegiance).toBeUndefined();
    expect(s.combatants.B!.side).toBe('enemies');
    // Önceki konak artık Mora'nın turunda oynayamaz.
    expect(tryRun(s, { type: 'attack', actorId: 'A', targetId: 'C', option: club(40, '2d6') }).ok).toBe(false);
    // Sıra dolanır, önceki konağa bağışıklık yok: B → C → A.
    s = jump(s);
    expect(s.combatants.M!.zihin?.konak).toBe('C');
    s = jump(s);
    expect(s.combatants.M!.zihin?.konak).toBe('A');
  });

  it('kesilme: save tutan hedefte zihin önceki konakta kalır, zincir o tur biter', () => {
    let s = field([boss({ dc: 16, yetenek: 'wis' }), hero('A', -20), hero('B', 30), hero('C', -20)]);
    s = jump(s);
    expect(s.combatants.M!.zihin?.konak).toBe('A');
    const r = run(s, { type: 'mind_jump', actorId: 'M' });
    expect(r.events.some((e) => e.type === 'mind_jump' && !e.success && e.targetId === 'B')).toBe(true);
    s = r.state;
    expect(s.combatants.M!.zihin?.konak).toBe('A');
    expect(s.combatants.M!.zihin?.zincir?.kirik).toBe(true);
    expect(tryRun(s, { type: 'mind_jump', actorId: 'M' }).ok).toBe(false);
    // Konak (A) penceresini korur.
    expect(tryRun(s, { type: 'attack', actorId: 'A', targetId: 'C', option: bow(40, '2d6') }).ok).toBe(true);
  });

  it('ilk denemede save tutulursa zihin kendi bedeninde kalır', () => {
    const s = run(field([boss({ dc: 16, yetenek: 'wis' }), hero('A', 30), hero('B', 30)]), { type: 'mind_jump', actorId: 'M' }).state;
    expect(s.combatants.M!.zihin?.konak).toBeUndefined();
    expect(s.combatants.M!.zihin?.zincir?.kirik).toBe(true);
  });

  it('sıradaki seçim: ölü, PfEG korunanı ve possessionImmune atlanır', () => {
    let s = field([boss(FAIL_ALL), hero('A', 0, { hp: 0, life: 'dead' }), hero('B', 0, { possessionImmune: ['M'] }), hero('C', 0)]);
    s = { ...s, combatants: { ...s.combatants, C: { ...(s.combatants.C as Combatant) } } };
    expect(jump(s).combatants.M!.zihin?.konak).toBe('C');
    const warded = { ...s, combatants: { ...s.combatants, B: { ...(s.combatants.B as Combatant), possessionImmune: [] },
      M: { ...(s.combatants.M as Combatant) }, A: { ...(s.combatants.A as Combatant), hp: 50, life: 'alive' as const, concentration: { spell: 'Protection from Evil and Good', targetId: 'B' } as Combatant['concentration'] } } };
    // A ayakta ama PfEG'yi B'ye tutuyor: sırada A, sonra B (korunan) atlanır.
    const w1 = jump(warded);
    expect(w1.combatants.M!.zihin?.konak).toBe('A');
    expect(jump(w1).combatants.M!.zihin?.konak).toBe('C');
  });

  it('tavan: tur başına en çok N deneme', () => {
    let s = field([boss({ ...FAIL_ALL, tavan: 3 }), hero('A', 0), hero('B', 0), hero('C', 0)]);
    s = jump(jump(jump(s)));
    const r = tryRun(s, { type: 'mind_jump', actorId: 'M' });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain('3');
  });
});

describe('ZIHIN-ATLAMA-1: boş beden', () => {
  it('yalnız isabetli saldırı hasar verir; başka hasar etkisiz', () => {
    const s = jump(field([boss(FAIL_ALL), hero('A', 0), hero('B', 0), hero('C', 0)]));
    const m = s.combatants.M as Combatant;
    expect(adjustDamage(20, 'fire', damageProfile(m)).amount).toBe(0);
    expect(adjustDamage(20, '', damageProfile(m)).amount).toBe(0);
    // B kendi turunda boş bedene vurur: kaçınma DC 30 (tutmaz), hasar geçer.
    const r = run(atTurn(s, 'B'), { type: 'attack', actorId: 'B', targetId: 'M', option: bow(40, '2d6') });
    expect(r.state.combatants.M!.hp).toBeLessThan(m.hp);
    expect(r.events.some((e) => e.type === 'save_resolved' && e.targetId === 'M' && e.ability === 'dex')).toBe(true);
  });

  it('cübbe kaçınması: başarılı save hasarı önler (tepki ve kaynak harcanmaz); cübbesiz beden kaçınamaz', () => {
    const dodge: ZihinAtlama = { dc: 30, yetenek: 'wis', bos: { kacinma: { yetenek: 'dex', dc: 1, esya: ROBE } } };
    const s = jump(field([boss(dodge), hero('A', 0), hero('B', 0), hero('C', 0)]));
    const m = s.combatants.M as Combatant;
    for (let i = 0; i < 3; i++) {
      const r = run(atTurn(s, 'B'), { type: 'attack', actorId: 'B', targetId: 'M', option: bow(40, '2d6') });
      expect(r.state.combatants.M!.hp).toBe(m.hp);
      expect(r.state.combatants.M!.economy.reaction).toBe(m.economy.reaction);
      expect(JSON.stringify(r.state.combatants.M!.resources)).toBe(JSON.stringify(m.resources));
      expect(r.events.some((e) => e.type === 'save_resolved' && e.label.startsWith(ROBE_NAME))).toBe(true);
    }
    const bare = jump(field([boss(dodge, ZIHIN_VERSION, false), hero('A', 0), hero('B', 0), hero('C', 0)]));
    const r2 = run(atTurn(bare, 'B'), { type: 'attack', actorId: 'B', targetId: 'M', option: bow(40, '2d6') });
    expect(r2.state.combatants.M!.hp).toBeLessThan((bare.combatants.M as Combatant).hp);
  });

  it('dönüş: konak 0 HP olunca zihin bedenine döner; bedende hasar bağışıklığı kalkar', () => {
    let s = jump(field([boss(FAIL_ALL), hero('A', 0, { hp: 5, maxHp: 5 }), hero('B', 0), hero('C', 0)]));
    const r = run(atTurn(s, 'B'), { type: 'attack', actorId: 'B', targetId: 'A', option: club(40, '50') });
    expect(r.events.some((e) => e.type === 'mind_returned' && e.reason === 'hp0')).toBe(true);
    s = r.state;
    expect(s.combatants.M!.zihin?.konak).toBeUndefined();
    expect(damageProfile(s.combatants.M as Combatant).immuneAll).toBeUndefined();
  });
});

describe('ZIHIN-ATLAMA-1: turlar', () => {
  it('konağın kendi sırası bossu yönetenle (yalnız saldırı/hareket); bossun yeni turunda pencere açılır, zincir sayacı yenilenir', () => {
    let s = field([boss({ ...FAIL_ALL, tavan: 1 }), hero('A', 0), hero('B', 0), hero('C', 0)]);
    s = jump(s);
    expect(tryRun(s, { type: 'mind_jump', actorId: 'M' }).ok).toBe(false);
    s = run(s, { type: 'end_turn', actorId: 'M' }).state;
    // A'nın kendi turu: Game Master yönetir.
    expect(s.order[s.turnIndex]).toBe('A');
    expect(execute(s, { type: 'attack', actorId: 'A', targetId: 'B', option: club(40, '2d6') }, P1, mid).ok).toBe(false);
    const a1 = run(s, { type: 'attack', actorId: 'A', targetId: 'B', option: club(40, '2d6') });
    expect(a1.state.combatants.A!.economy.action).toBe(true);
    s = run(a1.state, { type: 'end_turn', actorId: 'A' }).state;
    s = run(s, { type: 'end_turn', actorId: 'B' }).state;
    const toM = run(s, { type: 'end_turn', actorId: 'C' });
    expect(toM.events.some((e) => e.type === 'mind_window' && e.hostId === 'A')).toBe(true);
    s = toM.state;
    expect(s.order[s.turnIndex]).toBe('M');
    expect(s.combatants.A!.economy.action).toBe(false);
    // Konaktan vurur, sonra yeni zincir (yeni tur: sayaç sıfır).
    s = run(s, { type: 'attack', actorId: 'A', targetId: 'C', option: bow(40, '2d6') }).state;
    expect(jump(s).combatants.M!.zihin?.konak).toBe('B');
  });
});

describe('ZIHIN-ATLAMA-2: Legendary Resistance ve yapay zekâ', () => {
  it('cübbe kaçınması Legendary Resistance harcamaz (başarısız kaçınmada hasar geçer)', () => {
    setDefaultRuleVersion(ZIHIN_VERSION);
    const sheet = robeSheet();
    const m = combatantFromSheet({ ...sheet, bossProfili: { lr: 3, zihinAtlama: FAIL_ALL } }, { id: 'M', ownerId: '', side: 'enemies' });
    expect(m.resources.legendaryResistance).toBe(3);
    const s = jump(field([m, hero('A', 0), hero('B', 0), hero('C', 0)]));
    const r = run(atTurn(s, 'B'), { type: 'attack', actorId: 'B', targetId: 'M', option: bow(40, '2d6') });
    expect(r.state.combatants.M!.resources.legendaryResistance).toBe(3);
    expect(r.state.combatants.M!.hp).toBeLessThan(s.combatants.M!.hp);
    const sv = r.events.find((e) => e.type === 'save_resolved' && e.targetId === 'M');
    expect(sv && sv.type === 'save_resolved' && sv.success).toBe(false);
  });

  it('YZ: kendi bedenindeyken turu bitireceği yerde zinciri başlatır; konakta dostuna saldırır, sonra atlar', () => {
    let s = field([boss(FAIL_ALL), hero('A', 0), hero('B', 0), hero('C', 0)]);
    s = { ...s, combatants: { ...s.combatants, M: { ...(s.combatants.M as Combatant), economy: { ...(s.combatants.M as Combatant).economy, action: true, bonus: true, attacksLeft: 0 }, movementUsed: 99 } } };
    const c1 = chooseCommand(s);
    expect(c1.type).toBe('mind_jump');
    s = run(s, c1).state;
    const c2 = chooseCommand(s);
    expect(c2.type).toBe('attack');
    expect((c2 as { actorId: string }).actorId).toBe('A');
    expect(s.combatants[(c2 as { targetId: string }).targetId]!.allegiance).toBeUndefined();
    s = run(s, c2).state;
    let guard = 0;
    while (chooseCommand(s).type !== 'mind_jump' && guard++ < 6) s = run(s, chooseCommand(s)).state;
    expect(chooseCommand(s).type).toBe('mind_jump');
  });

  it('YZ: zincir bittiyse ve konağın canı azsa bedenine döner', () => {
    let s = field([boss({ dc: 16, yetenek: 'wis' }), hero('A', -20, { hp: 20, maxHp: 200 }), hero('B', 30), hero('C', 30)]);
    s = jump(s);
    s = run(s, { type: 'mind_jump', actorId: 'M' }).state; // B direnir: zincir kesildi
    s = { ...s, combatants: { ...s.combatants, A: { ...(s.combatants.A as Combatant), economy: { ...(s.combatants.A as Combatant).economy, action: true, attacksLeft: 0 }, movementUsed: 99 } } };
    const c = chooseCommand(s);
    expect(c.type).toBe('mind_return');
    const r = run(s, c);
    expect(r.state.combatants.M!.zihin?.konak).toBeUndefined();
    expect(r.events.some((e) => e.type === 'mind_returned' && e.reason === 'leave')).toBe(true);
  });
});

describe('MORA-GUC-ADI: görünen ad', () => {
  it('günlükte profilin adı (TR "Zihin Bükücü", EN "Mindbender"); olay ve save etiketi aynı', async () => {
    const z: ZihinAtlama = { ...FAIL_ALL, ad: { tr: 'Zihin Bükücü', en: 'Mindbender' } };
    expect(bossProfilHatalari({ zihinAtlama: z })).toEqual([]);
    expect(bossProfilHatalari({ zihinAtlama: { ...z, ad: { tr: '' } } }).some((e) => e.includes('.ad'))).toBe(true);
    const s0 = field([boss(z), hero('A', 0), hero('B', 0), hero('C', 0)]);
    const r = run(s0, { type: 'mind_jump', actorId: 'M' });
    const jumpEv = r.events.find((e) => e.type === 'mind_jump')!;
    const saveEv = r.events.find((e) => e.type === 'save_resolved')!;
    expect(saveEv.type === 'save_resolved' && saveEv.label).toBe(MIND_SAVE_LABEL);
    const { describeEvent } = await import('../ui/log');
    const { setLang } = await import('../i18n');
    expect(describeEvent(jumpEv, r.state)).toContain('Zihin Bükücü');
    expect(describeEvent(saveEv, r.state)).toContain('Zihin Bükücü');
    await setLang('en');
    try {
      expect(describeEvent(jumpEv, r.state)).toContain('Mindbender');
      expect(describeEvent(saveEv, r.state)).toContain('Mindbender');
    } finally { await setLang('tr'); }
  });
});

describe('MORA-DENGE (a): yapay zekânın bedenine dönmesi', () => {
  it('zincir kesilince: `zincirBitinceDon` açıkken konak sağlıklı olsa da bedenine döner, kapalıyken (MORA-CUBBE-VE-DENGE 3a verisi) konakta kalır', () => {
    let s = field([boss({ dc: 16, yetenek: 'wis' }), hero('A', -20), hero('B', 30), hero('C', 30)]);
    s = jump(s);
    s = run(s, { type: 'mind_jump', actorId: 'M' }).state; // B direnir: zincir kesildi
    s = { ...s, combatants: { ...s.combatants, A: { ...(s.combatants.A as Combatant), economy: { ...(s.combatants.A as Combatant).economy, action: true, attacksLeft: 0 }, movementUsed: 99 } } };
    const z = (aiData as unknown as { zihin: { zincirBitinceDon: boolean } }).zihin;
    const was = z.zincirBitinceDon;
    try {
      z.zincirBitinceDon = true;
      expect(chooseCommand(s).type).toBe('mind_return');
      z.zincirBitinceDon = false;
      expect(chooseCommand(s).type).not.toBe('mind_return');
    } finally { z.zincirBitinceDon = was; }
    expect(was).toBe(false);
  });
  it('turun başında bedenin turu daha değerliyse konağın saldırısından önce bedenine döner', () => {
    let s = field([boss(FAIL_ALL), hero('A', 0, { weaponOptions: [club(-30, '1')] }), hero('B', 0), hero('C', 0)]);
    s = jump(s);
    // Konağın saldırısı neredeyse değersiz; bossun kendi turu (büyüler) daha değerli.
    expect(chooseCommand(s).type).toBe('mind_return');
  });
});

describe('MORA-CUBBE-VE-DENGE 2: açılış hamlesi (kural sürümü 117)', () => {
  const OPEN_FAIL: ZihinAtlama = { ...FAIL_ALL, acilis: { eylem: 'bonus' } };
  const OPEN_HOLD: ZihinAtlama = { dc: 1, yetenek: 'wis', acilis: { eylem: 'bonus' } };
  /** Savaş başı anı: açılış olayları ve reducer = replay. */
  const opening = (s: BattleState, rng: () => number = mid) => {
    const ev = mindOpeningEvents(s, rng);
    const next = applyEvents(s, ev);
    return { ev, s: next };
  };
  it('profil şeması: acilis { eylem: "bonus" }', () => {
    expect(bossProfilHatalari({ zihinAtlama: { dc: 16, yetenek: 'wis', acilis: { eylem: 'bonus' } } })).toEqual([]);
    expect(bossProfilHatalari({ zihinAtlama: { dc: 16, yetenek: 'wis', acilis: { eylem: 'eylem' } } } as never).some((e) => e.includes('.acilis'))).toBe(true);
    // Veride açılışlı kâğıt var.
    expect(Object.values(K).some((k) => k.sheet.bossProfili?.zihinAtlama?.acilis)).toBe(true);
  });
  it('save tutmaz: zihin inisiyatifte ilk oynayacak parti üyesinde başlar; zincir sayacına girmez, pencere açmaz; bonus eylem harcanır', () => {
    const s0 = field([boss(OPEN_FAIL, CURRENT_RULES), hero('A', 0), hero('B', 0), hero('C', 0)], CURRENT_RULES);
    const { ev, s } = opening(s0);
    expect(ev.map((e) => e.type)).toEqual(['save_resolved', 'mind_jump']);
    const j = ev[1]!;
    expect(j.type === 'mind_jump' && j.acilis && j.success && j.targetId).toBe('A');
    const M = s.combatants.M!;
    expect(M.zihin?.konak).toBe('A');
    expect(M.zihin?.zincir).toBeUndefined();
    expect(M.zihin?.pencere).toBeUndefined();
    // Sıra şu an bossta: bonus eylemi hemen harcanmış.
    expect(M.economy.bonus).toBe(true);
    expect(s.combatants.A!.side).toBe('enemies');
    // Bossun kendi turunda zincir sıfırdan: ilk atlama denemesi yapılabilir (tavan/kesik yok).
    expect(tryRun(s, { type: 'mind_jump', actorId: 'M' }).ok).toBe(true);
  });
  it('save tutar: zihin bedeninde kalır, bonus eylem yine harcanır', () => {
    const s0 = field([boss(OPEN_HOLD, CURRENT_RULES), hero('A', 30), hero('B', 30), hero('C', 30)], CURRENT_RULES);
    const { ev, s } = opening(s0);
    expect(ev.map((e) => e.type)).toEqual(['save_resolved', 'mind_jump']);
    expect(ev[1]!.type === 'mind_jump' && ev[1]!.success).toBe(false);
    expect(s.combatants.M!.zihin?.konak).toBeUndefined();
    expect(s.combatants.M!.economy.bonus).toBe(true);
    expect(s.combatants.A!.side).toBe('party');
  });
  it('boss sırada sonra: hedef sıradaki ilk parti üyesi; bonus eylem bossun 1. turunun başında düşer, işaret silinir', () => {
    const s0 = field([boss(OPEN_FAIL, CURRENT_RULES), hero('A', 0), hero('B', 0), hero('C', 0)], CURRENT_RULES);
    const s1: BattleState = { ...s0, order: ['B', 'M', 'A', 'C'], turnIndex: 0 };
    let { ev, s } = opening(s1);
    expect(ev[1]!.type === 'mind_jump' && ev[1]!.targetId).toBe('B');
    expect(s.combatants.M!.zihin?.acilisBonus).toBe(s.round);
    expect(s.combatants.M!.economy.bonus).toBe(false);
    // B'nin turu (boss yönetir) biter; sıra bossta.
    s = run(s, { type: 'end_turn', actorId: 'B' }).state;
    expect(s.order[s.turnIndex]).toBe('M');
    expect(s.combatants.M!.economy.bonus).toBe(true);
    expect(s.combatants.M!.zihin?.acilisBonus).toBeUndefined();
    expect(s.combatants.M!.zihin?.konak).toBe('B');
    void ev;
  });
  it('uygun hedef yoksa sıradaki parti üyesi; kimse uygun değilse hamle yok', () => {
    const imm = { possessionImmune: ['M'] };
    const s0 = field([boss(OPEN_FAIL, CURRENT_RULES), hero('A', 0, imm), hero('B', 0), hero('C', 0)], CURRENT_RULES);
    expect(opening(s0).ev[1]!.type === 'mind_jump' && (opening(s0).ev[1] as { targetId: string }).targetId).toBe('B');
    const none = field([boss(OPEN_FAIL, CURRENT_RULES), hero('A', 0, imm), hero('B', 0, imm), hero('C', 0, imm)], CURRENT_RULES);
    expect(opening(none).ev).toEqual([]);
    // Açılışsız profil ve 116: hamle yok.
    expect(mindOpeningEvents(field([boss(FAIL_ALL, CURRENT_RULES), hero('A', 0), hero('B', 0), hero('C', 0)], CURRENT_RULES), mid)).toEqual([]);
    expect(mindOpeningEvents(field([boss(OPEN_FAIL), hero('A', 0), hero('B', 0), hero('C', 0)]), mid)).toEqual([]);
  });
  it('fiziksel zar: save zarı hedefin oyuncusundan istenir, girilen zarla aynı adım yeniden çalışır', () => {
    const s0 = field([boss({ dc: 16, yetenek: 'wis', acilis: { eylem: 'bonus' } }, CURRENT_RULES), hero('A', 0), hero('B', 0), hero('C', 0)], CURRENT_RULES);
    const opts = { ask: (req: { by?: string }) => req.by === 'A', auto: mid };
    const first = runWithDice((rng) => mindOpeningEvents(s0, rng), newBook(), opts);
    expect(first.ok).toBe(false);
    const need = (first as { need: { by?: string; sides: number } }).need;
    expect(need.by).toBe('A');
    expect(need.sides).toBe(20);
    const done = runWithDice((rng) => mindOpeningEvents(s0, rng), enterDice(newBook(), need as never, [20]), opts);
    expect(done.ok).toBe(true);
    const ev = (done as { value: BattleEvent[] }).value;
    expect(ev[1]!.type === 'mind_jump' && ev[1]!.success).toBe(false); // doğal 20: direndi
  });
  it('gerçek kurulum: start_battle olaylarında açılış, günlük satırı (TR/EN) ve replay aynı durum', async () => {
    setDefaultRuleVersion(CURRENT_RULES);
    const { createMapBattle, planParticipants } = await import('../app/setup');
    const { dispatch, GM_CONTEXT } = await import('../ui/session');
    const { partyAt } = await import('../sim/balance');
    const { seededRng } = await import('../rules/dice');
    const { replay } = await import('./index');
    const heroes = partyAt(16, 'standart');
    const sheet = { ...robeSheet(), bossProfili: { ...robeSheet().bossProfili!, zihinAtlama: { ...robeSheet().bossProfili!.zihinAtlama!, acilis: { eylem: 'bonus' as const } } } };
    const session = createMapBattle(planParticipants({ party: heroes.map((x, i) => ({ id: `k${i + 1}`, sheet: x })), enemies: [],
      sheetEnemies: [{ id: 'b', sheet }], mapId: 'col', variantId: 'gunduz' }), { mapId: 'col', variantId: 'gunduz' }, seededRng(3));
    const s = dispatch(session, { type: 'start_battle' }, seededRng(3), GM_CONTEXT);
    const open = s.events.find((e) => e.type === 'mind_jump' && e.acilis);
    expect(open).toBeDefined();
    expect(JSON.stringify(replay(s.events))).toBe(JSON.stringify(s.state));
    const { describeEvent } = await import('../ui/log');
    const { setLang } = await import('../i18n');
    expect(describeEvent(open!, s.state)).toMatch(/^Açılış · Zihin Bükücü \(bonus eylem\)/);
    await setLang('en');
    try { expect(describeEvent(open!, s.state)).toMatch(/^Opening · Mindbender \(bonus action\)/); } finally { await setLang('tr'); }
  }, 120_000);
});

describe('MORA-CUBBE-VE-DENGE 3a: öncelikli kontrol büyüleri (yalnız YZ)', () => {
  const PRI = { buyuler: ['Hypnotic Pattern', 'Dominate Person'], turEnCok: 2 };
  it('profil şeması: yz.buyuOnceligi', () => {
    expect(bossProfilHatalari({ yz: { buyuOnceligi: PRI } })).toEqual([]);
    expect(bossProfilHatalari({ yz: { buyuOnceligi: { buyuler: [], turEnCok: 2 } } } as never).length).toBeGreaterThan(0);
    expect(bossProfilHatalari({ yz: { buyuOnceligi: { buyuler: ['Hypnotic Pattern'], turEnCok: 0 } } } as never).length).toBeGreaterThan(0);
  });
  it('ilk turlarda listedeki büyü sırası; turEnCok geçince öncelik yok', () => {
    const b = boss(FAIL_ALL, CURRENT_RULES);
    const m = { ...b, bossProfil: { ...b.bossProfil!, yz: { ...(b.bossProfil!.yz ?? {}), buyuOnceligi: PRI } } } as Combatant;
    const cast = (spellName: string): Command => ({ type: 'cast_spell', actorId: 'M', spellName, targetId: 'A' });
    expect(bossSpellRank({ round: 1, kuralSurumu: CURRENT_RULES }, m, cast('Dominate Person'))).toBe(1);
    expect(bossSpellRank({ round: 2, kuralSurumu: CURRENT_RULES }, m, cast('Hypnotic Pattern'))).toBe(0);
    expect(bossSpellRank({ round: 3, kuralSurumu: CURRENT_RULES }, m, cast('Hypnotic Pattern'))).toBe(-1);
    expect(bossSpellRank({ round: 1, kuralSurumu: CURRENT_RULES }, m, cast('Fire Bolt'))).toBe(-1);
    // 117 ve altı: alan okunmaz (eski sürüm Mora altınları aynı).
    expect(bossSpellRank({ round: 1, kuralSurumu: MORA_DENGE_VERSION - 1 }, m, cast('Dominate Person'))).toBe(-1);
  });
  it('1. turda kümelenmiş düşmanlara karşı bossun seçimi öncelikli kontrol büyüsü', () => {
    const b = boss(FAIL_ALL, CURRENT_RULES);
    const m = { ...b, bossProfil: { ...b.bossProfil!, yz: { ...(b.bossProfil!.yz ?? {}), buyuOnceligi: PRI } } } as Combatant;
    const s = field([m, hero('A', 0), hero('B', 0), hero('C', 0)], CURRENT_RULES);
    const near = { ...s, combatants: { ...s.combatants, C: { ...(s.combatants.C as Combatant), pos: o(6, 6) } } };
    // Bonus eylemler (eşya düğmeleri, Innate Sorcery) önce gelebilir: ilk büyüye dek ilerle.
    let st: BattleState = near;
    let cast: Command | undefined;
    for (let i = 0; i < 6 && !cast; i++) {
      const cmd = chooseCommand(st);
      if (cmd.type === 'cast_spell') cast = cmd;
      else if (cmd.type === 'end_turn') break;
      else st = run(st, cmd).state;
    }
    expect(cast?.type).toBe('cast_spell');
    expect(PRI.buyuler).toContain((cast as { spellName: string }).spellName);
  });
});

describe('MORA-CUBBE-VE-DENGE 3b (kural sürümü 118): sarkaç büyü odağı ve cübbenin Algıdan Silinme\'si', () => {
  it('Filakteri Sarkacı: büyü saldırısı +3, DC +2 (118+); 117 ve altında yok', () => {
    const pend = (katalog as unknown as { esyalar: Array<{ id: string; name: string; bonus?: Record<string, number> }> }).esyalar.find((i) => i.id === 'abandoned-phylactery-pendulum')!;
    expect(pend.bonus).toMatchObject({ spellAttack: 3, spellDc: 2 });
    const sheet = robeSheet();
    const without = { ...sheet, itemNames: sheet.itemNames.filter((n) => n !== pend.name) };
    setDefaultRuleVersion(MORA_DENGE_VERSION);
    const a = combatantFromSheet(sheet, { id: 'M', ownerId: '', side: 'enemies' });
    const b = combatantFromSheet(without, { id: 'M', ownerId: '', side: 'enemies' });
    expect(a.spellAttack! - b.spellAttack!).toBe(3);
    expect(a.spellSaveDc! - b.spellSaveDc!).toBe(2);
    // Çoklu sınıfın sınıf başına değerleri de.
    for (const k of Object.keys(a.spellByClass ?? {})) {
      expect(a.spellByClass![k]!.attack - b.spellByClass![k]!.attack, k).toBe(3);
      expect(a.spellByClass![k]!.dc - b.spellByClass![k]!.dc, k).toBe(2);
    }
    setDefaultRuleVersion(MORA_DENGE_VERSION - 1);
    const old = combatantFromSheet(sheet, { id: 'M', ownerId: '', side: 'enemies' });
    const oldB = combatantFromSheet(without, { id: 'M', ownerId: '', side: 'enemies' });
    expect(old.spellAttack).toBe(oldB.spellAttack);
    expect(old.spellSaveDc).toBe(oldB.spellSaveDc);
  });
  it('Kör Nokta Cübbesi: 30 ft ve ötesinden saldırı dezavantajlı (saldıran Frightened ise 15 ft); daha yakından yok; 117\'de yok', () => {
    const m = boss(FAIL_ALL, MORA_DENGE_VERSION);
    const s = field([m, hero('A', 0), hero('B', 0), hero('C', 0)], MORA_DENGE_VERSION);
    const at = (st: BattleState, id: string, p: Offset): BattleState => ({ ...st, combatants: { ...st.combatants, [id]: { ...(st.combatants[id] as Combatant), pos: p } } });
    const dis = (st: BattleState, frightened = false) => {
      const atk = st.combatants.C as Combatant;
      const a2 = frightened ? { ...atk, conditions: [...atk.conditions, 'Frightened' as const] } : atk;
      return wardSources(st, a2, st.combatants.M as Combatant).some((x) => x.effect === 'disadvantage' && x.reason === ROBE_NAME);
    };
    // M (2,5); C 6 altıgen uzakta = 30 ft.
    expect(dis(at(s, 'C', o(8, 5)))).toBe(true);
    expect(dis(at(s, 'C', o(7, 5)))).toBe(false);
    expect(dis(at(s, 'C', o(5, 5)), true)).toBe(true);
    expect(dis(at(s, 'C', o(4, 5)), true)).toBe(false);
    const old = { ...at(s, 'C', o(8, 5)), kuralSurumu: MORA_DENGE_VERSION - 1 };
    expect(dis(old)).toBe(false);
  });
});
