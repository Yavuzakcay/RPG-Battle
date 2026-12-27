/**
 * Görev KATALOG-GUC: özel ok isteminin "Bu tur sorma" düğmesi. Tercih yalnız cihazda (`okSorma`): motor "Kullanma" yanıtını alır, savaş
 * durumunda ve olaylarda iz kalmaz; sıra değişince yine sorulur; her cihazın tercihi ayrı.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { setDefaultRuleVersion } from '../battle/create';
import { execute } from '../battle/commands';
import { esyaSahnesi, o, opsiyon } from '../battle/metinKit';
import { CURRENT_RULES } from '../battle/ruleVersion';
import type { BattleState } from '../battle/types';
import { setLang } from '../i18n';
import { enterReaction, newBook, runStep, type DiceBook } from '../rules/manualDice';
import { decideBy, type ReactionPolicy, type ReactionRequest } from '../rules/reactionChoice';
import { okSorma, type OkSorma } from './okSorma';
import { ReactionPrompt } from './ReactionPrompt';

const OKLAR = ['blightbone-arrow', 'steamveil-arrow', 'shadowpierce-arrow', 'hoarfrost-arrow', 'roaring-knockback-arrow', 'arcing-bolt-arrow'];
const sahne = () => esyaSahnesi(OKLAR, { cls: 'fighter', sheet: { weapons: [{ name: 'Longbow' }] } }, { surum: CURRENT_RULES, place: { A: o(1, 3), B: o(8, 3), C: o(1, 1), D: o(9, 3) } });
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setLang('tr'); });

/** Savaş ekranının akışı: A'nın atışı, istem çıkınca `yanit` (susturma ya da düz "Kullanma"). Sorulan ok istemlerinin sayısı döner. */
function atis(state: BattleState, bu: OkSorma, yanit: 'sustur' | 'kullanma', policy: ReactionPolicy = 'ask') {
  let book: DiceBook = newBook(), sorulan = 0;
  const cmd = { type: 'attack', actorId: 'A', targetId: 'B', option: opsiyon({ c: (id: string) => state.combatants[id] } as never, 'longbow') } as never;
  for (;;) {
    const r = runStep((rng) => execute(state, cmd, { playerId: 'p1', isGm: false }, rng), book, { ask: () => false, auto: () => 0.5, reaction: (q) => bu.karar(state, q, (x) => decideBy(policy, x)) });
    if (!r.ok) {
      if (!('reaction' in r) || r.reaction.trigger !== 'ammo') throw new Error('beklenmeyen istem');
      sorulan++;
      if (yanit === 'sustur') bu.sustur(state, r.reaction.reactorId);
      book = enterReaction(book, null);
      continue;
    }
    if (!r.value.ok) throw new Error(r.value.error);
    return { sorulan, state: r.value.state, events: r.value.events };
  }
}

describe('"Bu tur sorma"', () => {
  it('basılınca o atış düz ok, turun öteki atışında sorulmaz, sonraki turunda yine sorulur', () => {
    const r = sahne(), bu = okSorma();
    const ilk = atis(r.state, bu, 'sustur');
    expect([ilk.sorulan, ilk.events.some((e) => e.type === 'feature_used')]).toEqual([1, false]);
    r.state = ilk.state;
    const iki = atis(r.state, bu, 'sustur');
    expect([iki.sorulan, iki.events.some((e) => e.type === 'attack_resolved')]).toEqual([0, true]);
    r.state = iki.state; r.turaGel('A');
    expect(atis(r.state, bu, 'kullanma').sorulan).toBe(1);
  });
  it('düz "Kullanma" susturmaz: ikinci atışta yine sorulur', () => {
    const r = sahne(), bu = okSorma();
    const ilk = atis(r.state, bu, 'kullanma');
    expect([ilk.sorulan, atis(ilk.state, bu, 'kullanma').sorulan]).toEqual([1, 1]);
  });
  it('savaş durumuna ve olaylara yazılmaz: "Kullanma" ile birebir aynı', () => {
    const r = sahne(), a = atis(r.state, okSorma(), 'sustur'), b = atis(r.state, okSorma(), 'kullanma');
    expect(JSON.stringify([a.state, a.events])).toBe(JSON.stringify([b.state, b.events]));
  });
  it('her cihazın tercihi ayrı; yalnız o karakterin ok istemi susar', () => {
    const r = sahne(), oyuncu = okSorma(), gm = okSorma();
    const ammo: ReactionRequest = { reactorId: 'A', trigger: 'ammo', options: [{ id: 'x', name: 'x' }], suggested: { option: 'x' } };
    const sor = (c: OkSorma, q: ReactionRequest, s: BattleState = r.state) => c.karar(s, q, () => 'ask');
    oyuncu.sustur(r.state, 'A');
    expect([sor(oyuncu, ammo), sor(gm, ammo), sor(oyuncu, { ...ammo, reactorId: 'C' }), sor(oyuncu, { ...ammo, trigger: 'hit' })]).toEqual([null, 'ask', 'ask', 'ask']);
    // Aynı turda ikinci sıra (Time Stop'un ek turu, Thief's Reflexes) yeni tur sayılır; başka savaş yüklenince de unutulur.
    expect([sor(oyuncu, ammo, { ...r.state, timeStopTurn: 1 }), sor(oyuncu, ammo, { ...r.state, reflexResume: 2 })]).toEqual(['ask', 'ask']);
    oyuncu.sifirla(); expect(sor(oyuncu, ammo)).toBe('ask');
  });
});

describe('istemdeki düğme', () => {
  const req: ReactionRequest = { reactorId: 'A', trigger: 'ammo', sourceId: 'B', info: { label: 'Longbow' }, options: OKLAR.map((id) => ({ id, name: id })), suggested: null };
  const html = (q: ReactionRequest, onSorma?: () => void) => renderToStaticMarkup(<ReactionPrompt request={q} state={sahne().state} onAnswer={() => {}} {...(onSorma ? { onSorma } : {})} />);
  it('TR ve EN; "Kullanma"nın yanında, kaydırılan listenin dışında', () => {
    const alt = () => /<div class="dice-actions reaction-alt">(.*?)<\/div>/.exec(html(req, () => {}))?.[1]?.replace(/<[^>]+>/g, '|');
    expect(alt()).toBe('|Kullanma||Bu tur sorma|');
    setLang('en');
    expect(alt()?.replace(/&#x27;/g, "'")).toBe("|Don't use||Don't ask this turn|");
  });
  it('yalnız ok isteminde; Game Master ekranında uzak istemde (düğme verilmez) yok', () => {
    expect(html({ ...req, trigger: 'hit' }, () => {})).not.toContain('Bu tur sorma');
    const uzak = html(req); expect([uzak.includes('Bu tur sorma'), uzak.includes('Kullanma')]).toEqual([false, true]);
  });
});
