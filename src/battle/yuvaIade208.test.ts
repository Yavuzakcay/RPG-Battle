/**
 * Görev CANAVAR-ESYA PR 2 (kural sürümü 208): büyü yuvası geri veren eşyalar yalnız harcanmış bir yuvayı geri verir; harcanmış uygun
 * yuva yoksa komut nedeniyle reddedilir (düğme soluk), hak harcanmaz. 207 ve altı eski davranış; alt sınıf ilkeli değişmez.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { items } from '../data';
import { blankCharacter } from '../rules/builder';
import type { CharacterSheet } from '../rules/stats';
import { reasonText } from '../ui/reasons';
import { execute } from './commands';
import { combatantFromSheet, setDefaultRuleVersion, startBattle } from './create';
import { P1, mk } from './fixtures';
import { mcCastView } from './mc3';
import { yuvaIadeEngeli } from './paket';
import { replay } from './reduce';
import { CURRENT_RULES } from './ruleVersion';
import type { BattleEvent, BattleState, Combatant, Command } from './types';
import { YUVA_IADE_VERSION, harcanmisYuva } from './yuvaIadeSurum';

afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

const arena = (item: string, patch: (c: Combatant) => Partial<Combatant> = () => ({}), extra: Partial<CharacterSheet> = {}, surum = CURRENT_RULES): BattleState => {
  setDefaultRuleVersion(surum);
  const sheet = { ...blankCharacter('p1').sheet, name: 'Kahraman', classId: 'wizard', level: 11, weapons: [{ name: 'Dagger' }], itemNames: [item], spellNames: ['Fireball', 'Magic Missile'], ...extra } as CharacterSheet;
  const s0 = startBattle('yuva', 'd-z-zemin', [{ ...combatantFromSheet(sheet, { id: 'A', ownerId: 'p1' }), id: 'A', ownerId: 'p1' }, mk('B', { side: 'enemies', hp: 200, maxHp: 200 })], () => 0.5, { map: { id: 'col' } }).state;
  const a = { ...s0.combatants.A!, pos: { col: 4, row: 3 } };
  return { ...s0, status: 'active', round: 2, order: ['A', 'B'], turnIndex: 0, combatants: { A: { ...a, ...patch(a) }, B: { ...s0.combatants.B!, pos: { col: 7, row: 3 } } } };
};
/** Verilen seviyeden bir yuva harcanmış. */
const harca = (...l: number[]) => (c: Combatant): Partial<Combatant> => ({ spellSlots: c.spellSlots.map((n, i) => (l.includes(i + 1) ? n - 1 : n)) });
const dugme = (s: BattleState, k = '') => (s.combatants.A!.features ?? []).find((f) => f.effect.kind === 'paket' && f.key.includes(k))!;
const kullan = (s: BattleState, k = '') => execute(s, { type: 'use_feature', actorId: 'A', feature: dugme(s, k).key } as Command, P1, () => 0.5);
const gelen = (e: BattleEvent[]) => e.flatMap((x) => (x.type === 'slot_created' ? [x.level] : []));
const hak = (s: BattleState) => Object.entries(s.combatants.A!.resources).filter(([k]) => k.startsWith('pk-esya-')).map(([, v]) => v);

/** Eşya, düğme parçası, en yüksek seviye. */
const ESYA: Array<[string, string, number]> = [
  ['staff-of-the-confluence', 'staff-of-the-confluence/o2', 5], ['archmages-conduit-staff', 'archmages-conduit-staff', 5], ['spellwell-amulet', 'spellwell-amulet', 6],
  ['clearmind-pendant', 'o1-2', 2], ['floating-grimoire', 'floating-grimoire', 4], ['pearl-of-power', 'pearl-of-power', 3],
];

describe('208: harcanmış yuva yoksa kullanılmaz, hak harcanmaz', () => {
  for (const [id, k, cap] of ESYA) it(id, () => {
    const ad = items.find((x) => x.id === id)!.name;
    const dolu = arena(ad);
    expect(dolu.combatants.A!.yuvaTam).toEqual(dolu.combatants.A!.spellSlots);
    const r = kullan(dolu, k);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toBe(`Geri kazanılacak harcanmış büyü yuvan yok (en çok ${cap}. seviye).`);
    expect(yuvaIadeEngeli(dolu, dolu.combatants.A!, dugme(dolu, k))).toBeTruthy();
    // Harcanan yuvanın seviyesi gelir, sınırdaki seviye değil; hak bir kez.
    const s = arena(ad, harca(1));
    expect(yuvaIadeEngeli(s, s.combatants.A!, dugme(s, k))).toBeNull();
    const ok = kullan(s, k);
    if (!ok.ok) throw new Error(ok.error);
    expect(gelen(ok.events)).toEqual([1]);
    expect(ok.state.combatants.A!.spellSlots).toEqual(ok.state.combatants.A!.yuvaTam);
    expect(ok.events.some((e) => e.type === 'feature_used')).toBe(true);
    // İki harcanmış seviyeden yüksek olan.
    if (cap > 1) { const y = kullan(arena(ad, harca(1, 2)), k); expect(y.ok && gelen(y.events)).toEqual([2]); }
    // Sınırın üstünde harcanmış yuva yetmez.
    if (cap < 6) expect(kullan(arena(ad, harca(6)), k).ok).toBe(false);
  });

  it('Rod of Absorption: depolanan enerji harcanmış yuva olmadan gitmez', () => {
    const enerji = (c: Combatant): Partial<Combatant> => ({ resources: { ...c.resources, ...Object.fromEntries(Object.keys(c.resources).filter((k) => k.startsWith('pk-esya-rod')).map((k) => [k, 5])) } });
    const dolu = arena('Rod of Absorption', enerji);
    expect(hak(dolu).some((n) => n === 5)).toBe(true);
    expect(kullan(dolu, 'yuva-3').ok).toBe(false);
    const r = kullan(arena('Rod of Absorption', (c) => ({ ...enerji(c), ...harca(3)(c) })), 'yuva-3');
    expect(r.ok && gelen(r.events)).toEqual([3]);
  });

  // 218'den beri yuva savaş başında fazladan gelir (`katalogGuc218.test.ts`); geri verme kuralı 217 ve altında.
  it('Dreadwall Shield: 3. seviye büyüden sonra yuva gelmez ve hak durur; 1. seviye yuva harcanınca gelir', () => {
    const yap = (level: number) => {
      const s = arena(items.find((x) => x.id === 'dreadwall-shield')!.name, () => ({}), { classId: 'cleric', subclassId: undefined, spellNames: ['Bless'] } as Partial<CharacterSheet>, 217);
      const r = execute(s, { type: 'cast_spell', actorId: 'A', spellName: 'Bless', targetIds: ['A'], targetId: 'A', slotLevel: level } as unknown as Command, P1, () => 0.5);
      if (!r.ok) throw new Error(r.error);
      return r;
    };
    const uc = yap(3);
    expect(gelen(uc.events)).toEqual([]);
    expect(hak(uc.state)).toEqual([1]);
    const bir = yap(1);
    expect(gelen(bir.events)).toEqual([1]);
    expect(hak(bir.state)).toEqual([0]);
  });

  it('kademe ve Pact: kapalı seviye ve ayrı Pact havuzu harcanmış ortak yuva sayılmaz', () => {
    const s = arena('Pearl of Power', () => ({ pactSlots: { level: 2, max: 2, left: 2 } }));
    const v = mcCastView(s, { type: 'cast_spell', actorId: 'A', spellName: 'Magic Missile', targetId: 'B', pact: true } as unknown as Command);
    if (!v || 'error' in v) throw new Error('gölge durum yok');
    const c = v.state.combatants.A!;
    // Pact yuvası harcanınca ortak havuz hâlâ dolu.
    expect(harcanmisYuva({ yuvaTam: c.yuvaTam!, spellSlots: c.spellSlots.map((n, i) => (i === 1 ? n - 1 : n)) }, 9)).toBe(0);
  });

  it('nedenin İngilizcesi var', () => {
    expect(reasonText('Geri kazanılacak harcanmış büyü yuvan yok (en çok 3. seviye).', 'en')).toBe('You have no expended spell slot to regain (level 3 or lower).');
  });
});

describe('eski kayıt', () => {
  it('207: yuva doluyken de sınırdaki seviyeden gelir; savaşçıda tablo yok; oynatma aynı', () => {
    const s = arena('Pearl of Power', () => ({}), {}, YUVA_IADE_VERSION - 1);
    expect(s.kuralSurumu).toBe(YUVA_IADE_VERSION - 1);
    expect('yuvaTam' in s.combatants.A!).toBe(false);
    const r = kullan(s);
    if (!r.ok) throw new Error(r.error);
    expect(gelen(r.events)).toEqual([3]);
    expect(JSON.stringify(replay([{ type: 'battle_started', state: s } as BattleEvent, ...r.events]).combatants)).toBe(JSON.stringify(r.state.combatants));
  });
});
