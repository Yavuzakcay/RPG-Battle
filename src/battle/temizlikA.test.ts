/**
 * Görev TEMIZLIK-DND Aşama A (kural sürümü 137): eşyanın yük harcayan otomatik gücü sahibine sorulur (tetik `power`).
 * Sor / Her zaman / Asla (`decideBy`), sürüm kapısı (136 sormaz), replay eşitliği, kancasız Rng'de (simülasyon) 136 ile aynı sonuç.
 */
import { describe, expect, it } from 'vitest';
import { execute } from './commands';
import { combatantFromSheet, setDefaultRuleVersion, startBattle } from './create';
import { replay } from './reduce';
import { P1, mk } from './fixtures';
import { blankCharacter } from '../rules/builder';
import { CURRENT_RULES } from './ruleVersion';
import { TEMIZLIK_VERSION } from './temizlikSurum';
import { decideBy, type ReactionAnswer, type ReactionRequest } from '../rules/reactionChoice';
import { reactionDecider } from '../ui/reactionSetting';
import type { AttackOption, BattleEvent, BattleState, Combatant } from './types';
import type { CharacterSheet } from '../rules/stats';

const sheet = (itemNames: string[], weapons: string[]) => ({ ...blankCharacter('p1').sheet, name: 'Savaşçı', classId: 'fighter', level: 5,
  weapons: weapons.map((name) => ({ name })), itemNames }) as CharacterSheet;

/** Starcleave (Zihin Kırığı: 1 yükle +2d6 psişik, bağlı Stunned) ya da Spiteful Dagger (Zihin Çelme: 1 yükle Charmed). */
function arena(v: number, item = 'Starcleave', weapon = 'Greatsword'): { s: BattleState; events: BattleEvent[] } {
  setDefaultRuleVersion(v);
  const a = combatantFromSheet(sheet([item], [weapon]), { id: 'A', ownerId: 'p1' });
  setDefaultRuleVersion(CURRENT_RULES);
  const parts = [{ ...a, id: 'A', ownerId: 'p1' }, mk('B', { side: 'enemies', hp: 200, maxHp: 200, ac: 5 })];
  const started = startBattle('temizlik-a', 'd-z-zemin', parts, () => 0.5, { kuralSurumu: v, map: { id: 'col' } });
  const s0 = started.state;
  const combatants = { ...s0.combatants, A: { ...(s0.combatants.A as Combatant), pos: { col: 4, row: 3 } }, B: { ...(s0.combatants.B as Combatant), pos: { col: 5, row: 3 } } };
  return { s: { ...s0, status: 'active', round: 2, order: ['A', 'B'], turnIndex: 0, combatants } as BattleState, events: started.events };
}
const charge = (c: Combatant) => Object.entries(c.resources).find(([k]) => k.includes('starcleave') || k.includes('spiteful'))?.[1] ?? -1;
/** Kararı kaydeden ve veren Rng (arayüzün kayıt Rng'si gibi: `react` kancası). */
function hooked(answer: (req: ReactionRequest) => ReactionAnswer, seen: ReactionRequest[]) {
  return Object.assign(() => 0.7, { react: (req: ReactionRequest) => { seen.push(req); return answer(req); } });
}
function strike(s: BattleState, weaponId: string, rng: () => number) {
  const o = s.combatants.A!.weaponOptions.find((x) => x.weaponId === weaponId && !x.ranged) as AttackOption;
  const r = execute(s, { type: 'attack', actorId: 'A', targetId: 'B', option: { ...o, attackBonus: 30 } }, P1, rng);
  if (!r.ok) throw new Error(r.error);
  return r;
}
const extraLabels = (ev: BattleEvent[]) => ev.flatMap((e) => (e.type === 'attack_resolved' ? (e.extra ?? []).map((x) => x.label) : []));

describe('TEMIZLIK-DND A: yük harcayan eşya gücü sorulur (137)', () => {
  it('sürüm sabiti güncel kural sürümü', () => {
    expect(CURRENT_RULES).toBeGreaterThanOrEqual(TEMIZLIK_VERSION);
  });

  it('137: isabette soru gelir; "kullanma" yükü ve ek hasarı (ve bağlı Stunned denemesini) atlar', () => {
    const { s } = arena(TEMIZLIK_VERSION);
    const seen: ReactionRequest[] = [];
    const r = strike(s, 'greatsword', hooked(() => null, seen));
    const ask = seen.find((x) => x.trigger === 'power');
    expect(ask).toMatchObject({ reactorId: 'A', sourceId: 'B', info: { label: 'Zihin Kırığı', item: 'Starcleave', cost: 1, left: 2 } });
    expect(extraLabels(r.events)).not.toContain('Zihin Kırığı');
    expect(charge(r.state.combatants.A as Combatant)).toBe(2);
    expect(r.events.some((e) => e.type === 'save_resolved' && /Stun|Zihin/.test(JSON.stringify(e)))).toBe(false);
  });

  it('137: "kullan" yanıtı yükü harcar ve ek hasarı ekler (eski davranış)', () => {
    const { s } = arena(TEMIZLIK_VERSION);
    const seen: ReactionRequest[] = [];
    const r = strike(s, 'greatsword', hooked((req) => req.suggested, seen));
    expect(seen.some((x) => x.trigger === 'power')).toBe(true);
    expect(extraLabels(r.events)).toContain('Zihin Kırığı');
    expect(charge(r.state.combatants.A as Combatant)).toBe(1);
  });

  it('136: soru yok, güç kendiliğinden çalışır (eski kayıt ve replay aynen)', () => {
    const { s } = arena(TEMIZLIK_VERSION - 1);
    const seen: ReactionRequest[] = [];
    const r = strike(s, 'greatsword', hooked(() => null, seen));
    expect(seen.some((x) => x.trigger === 'power')).toBe(false);
    expect(extraLabels(r.events)).toContain('Zihin Kırığı');
    expect(charge(r.state.combatants.A as Combatant)).toBe(1);
  });

  it('kancasız Rng (simülasyon, testler): 137 sonucu 136 ile aynı (öneri: kullan)', () => {
    const a = strike(arena(TEMIZLIK_VERSION - 1).s, 'greatsword', () => 0.7);
    const b = strike(arena(TEMIZLIK_VERSION).s, 'greatsword', () => 0.7);
    expect(b.events).toEqual(a.events);
  });

  it('olay/isabet sonrası ilkel de sorulur (Spiteful Dagger: Zihin Çelme, Charmed)', () => {
    const { s } = arena(TEMIZLIK_VERSION, 'Spiteful Dagger', 'Dagger');
    const seen: ReactionRequest[] = [];
    const no = strike(s, 'dagger', hooked((req) => (req.trigger === 'power' ? null : req.suggested), seen));
    expect(seen.find((x) => x.trigger === 'power')?.info?.label).toBe('Zihin Çelme');
    expect(no.state.combatants.B!.conditions).not.toContain('Charmed');
    expect(charge(no.state.combatants.A as Combatant)).toBe(2);
    const yes = strike(s, 'dagger', hooked((req) => req.suggested, []));
    expect(charge(yes.state.combatants.A as Combatant)).toBe(1);
  });

  it('Sor / Her zaman / Asla: oyuncu ayarı; düşman (yapay zekâ) hep öneriyle', () => {
    const { s } = arena(TEMIZLIK_VERSION);
    const seen: ReactionRequest[] = [];
    strike(s, 'greatsword', hooked(() => null, seen));
    const req = seen.find((x) => x.trigger === 'power') as ReactionRequest;
    expect(decideBy('ask', req)).toBe('ask');
    expect(decideBy('always', req)).toEqual(req.suggested);
    expect(decideBy('never', req)).toBeNull();
    // Varsayılan ayar: oyuncu Sor, düşman yapay zekâ önerisi.
    const decide = reactionDecider({ player: 'ask', enemy: 'ai' }, (id) => id === 'A');
    expect(decide(req)).toBe('ask');
    expect(decide({ ...req, reactorId: 'B' })).toEqual(req.suggested);
  });

  it('replay: karar olaylara yazılır; savaşın olayları baştan oynatılınca aynı durum (kancasız yeniden oynatma)', () => {
    const v = TEMIZLIK_VERSION;
    setDefaultRuleVersion(v);
    const a = combatantFromSheet(sheet(['Starcleave'], ['Greatsword']), { id: 'A', ownerId: 'p1' });
    setDefaultRuleVersion(CURRENT_RULES);
    const parts = [{ ...a, id: 'A', ownerId: 'p1', pos: { col: 4, row: 3 } }, mk('B', { side: 'enemies', hp: 200, maxHp: 200, ac: 5, pos: { col: 5, row: 3 } })];
    const started = startBattle('temizlik-a-replay', 'd-z-zemin', parts, () => 0.5, { kuralSurumu: v });
    let s = started.state;
    const log: BattleEvent[] = [...started.events];
    // A'nın sırasına gel (inisiyatif sabit Rng'de).
    for (let g = 0; g < 4 && s.order[s.turnIndex] !== 'A'; g++) {
      const id = s.order[s.turnIndex] as string;
      const r = execute(s, { type: 'end_turn', actorId: id }, id === 'A' ? P1 : { ...P1, gm: true } as never, () => 0.5);
      if (!r.ok) break;
      s = r.state; log.push(...r.events);
    }
    const r = strike(s, 'greatsword', hooked(() => null, []));
    log.push(...r.events);
    // Karar ("kullanma") olaylarda: yük harcanmadı; replay aynı savaşçıları verir.
    const back = replay(log);
    expect(back.combatants.A).toEqual(r.state.combatants.A);
    expect(back.combatants.B).toEqual(r.state.combatants.B);
  });
});
