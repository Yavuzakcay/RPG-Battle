/**
 * Görev DOKUNMA (madde 3, 6, 7, 8): savaş ekranının sunucu çizimi. Baygın / Incapacitated karakterin menüsü, savaş bitince telefon
 * çekmecesi, "Düşmanlar kendiliğinden oynasın" anahtarının varsayılanı, "☁ Hava" düğmesi, oluşturucunun "Ana saldırı" satırı.
 */
import { renderToStaticMarkup } from 'react-dom/server';
import { afterAll, describe, expect, it } from 'vitest';
import { Battle } from '../MapBattle';
import { createMapBattle, planParticipants } from '../app/setup';
import { mk } from '../battle/fixtures';
import type { Combatant } from '../battle/types';
import { demoCharacters } from '../screens/fixtures';
import { mainAttack } from '../screens/builder/anaSaldiri';
import { getMonster } from '../data';
import { eylemEngeli, engelle } from './eylemEngeli';
import { storedOtoDusman } from './otoDusmanSetting';
import { dispatch, type Session } from './session';
import { t } from '../i18n';

const g = globalThis as unknown as { window?: unknown };
const had = 'window' in g;
const old = g.window;
afterAll(() => { if (had) g.window = old; else delete g.window; });
function render(w: number, h: number, session: Session): string {
  g.window = { innerWidth: w, innerHeight: h, addEventListener() {}, removeEventListener() {}, setTimeout, clearTimeout, matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }) };
  return renderToStaticMarkup(<Battle initial={session} onExit={() => undefined} />);
}
function savas(dusman = 'goblin-warrior'): Session {
  const chars = demoCharacters();
  const plan = { party: chars.map((c) => ({ id: c.id, sheet: { ...c.sheet, baseScores: { ...c.sheet.baseScores, dex: 20 } } })), enemies: [{ monster: getMonster(dusman), count: 1 }], mapId: 'orman', variantId: 'orman' } as never;
  let s = dispatch(createMapBattle(planParticipants(plan), plan, () => 0.5), { type: 'start_battle' }, () => 0.5);
  if (s.error) throw new Error(s.error);
  for (let i = 0; i < 6 && s.state.combatants[s.state.order[s.state.turnIndex]!]?.side !== 'party'; i++) s = dispatch(s, { type: 'end_turn', actorId: s.state.order[s.state.turnIndex]! }, () => 0.5);
  return s;
}
const siradaki = (s: Session): Combatant => s.state.combatants[s.state.order[s.state.turnIndex]!]!;
const degis = (s: Session, ek: Partial<Combatant>): Session => { const a = siradaki(s); return { ...s, state: { ...s.state, combatants: { ...s.state.combatants, [a.id]: { ...a, ...ek } } } }; };
const dugme = (html: string, ad: string) => (html.match(/<button[^>]*class="radial-btn[^>]*>.*?<\/button>/gs) ?? []).find((x) => x.includes(ad)) ?? '';
const B = () => t().battle;

describe('eylem yapamayan karakterin sırası', () => {
  it('baygın: her eylem nedeniyle pasif, rozetler söner, "Turu bitir" öne çıkar', () => {
    const ayakta = render(1280, 800, savas());
    const yatan = render(1280, 800, degis(savas(), { hp: 0, life: 'dying', conditions: ['Unconscious', 'Prone'] } as Partial<Combatant>));
    const N = B().label;
    for (const ad of [N.attack, N.move, N.spell, N.special, N.items]) {
      if (!dugme(ayakta, ad)) continue;
      expect(dugme(ayakta, ad), ad).not.toContain('disabled');
      expect(dugme(yatan, ad), ad).toContain('Baygın: bu tur eylem yok');
    }
    expect(dugme(yatan, N.end)).toContain('onde');
    expect(dugme(yatan, N.end)).not.toContain('disabled');
    expect(dugme(ayakta, N.end)).not.toContain('onde');
    const eko = (h: string) => /<div class="economy" [^>]*>(.*?)<\/div>/s.exec(h)?.[1] ?? '';
    expect(eko(ayakta)).not.toContain('spent');
    expect((eko(yatan).match(/class="spent"/g) ?? []).length).toBeGreaterThanOrEqual(3);
  });
  it('Stunned: eylemler pasif, hareket serbest (hızı düşürmez); Paralyzed: hareket de yok', () => {
    const c = { ...mk('A'), hp: 10 } as Combatant;
    const st = { combatants: { A: c } };
    expect(eylemEngeli(st, c)).toBeNull();
    const items = ['attack', 'move', 'spell', 'end'].map((key) => ({ key }));
    const pasif = (k: string[]) => engelle(items, eylemEngeli(st, { ...c, conditions: k } as Combatant)).filter((i) => 'reason' in i).map((i) => i.key);
    expect(pasif(['Stunned'])).toEqual(['attack', 'spell']);
    expect(pasif(['Paralyzed'])).toEqual(['attack', 'move', 'spell']);
    expect(eylemEngeli(st, { ...c, conditions: ['Unconscious'] } as Combatant)?.neden).toBe('Baygın: bu tur eylem yok');
  });
});

describe('savaş bitince ve küçükler', () => {
  it('telefonda biten savaşta çekmece çizilmez, sonuç tablosu durur', () => {
    const s = savas();
    expect(render(390, 844, s)).toContain('data-testid="sheet"');
    const biten = render(390, 844, { ...s, state: { ...s.state, status: 'finished', winner: 'party' } });
    expect(biten).not.toContain('data-testid="sheet"');
    expect(biten).toContain('hud-banner summary');
  });
  it('"☁ Hava" yalnız uçabilen biri varken', () => {
    const s = savas();
    expect(render(1280, 800, s)).not.toContain(B().k71c.toggle);
    expect(render(1280, 800, degis(s, { fly: 30 }))).toContain(B().k71c.toggle);
  });
  it('düşmanların kendiliğinden oynaması varsayılan kapalı', () => { expect(storedOtoDusman()).toBe(false); });
  it('"Ana saldırı": Wizard cantrip, dövüşçü silah gösterir', () => {
    const w = demoCharacters().find((c) => c.sheet.classId === 'wizard')!.sheet;
    const buyulu = { ...w, spellNames: [...new Set([...(w.spellNames ?? []), 'Fire Bolt'])], weapons: [{ name: 'Quarterstaff' }] };
    expect(mainAttack({ ...buyulu, level: 1 })).toMatch(/^Ana saldırı: Fire Bolt \+\d+ isabet, 1d10 /);
    expect(mainAttack({ ...buyulu, level: 5 })).toContain('2d10');
    // ALT-SINIF-ESYA: taşınan Quarterstaff alt sınıfın kendi asasının adıyla yazılır.
    expect(mainAttack({ ...buyulu, spellNames: ['Light'] })).toContain('Azap Asası');
    expect(mainAttack({ ...buyulu, subclassId: undefined, spellNames: ['Light'] })).toContain('Quarterstaff');
    expect(mainAttack({ ...buyulu, spellNames: ['Sacred Flame'], weapons: [] })).toMatch(/Sacred Flame, DEX DC \d+/);
    const f = demoCharacters().find((c) => ['fighter', 'barbarian', 'paladin', 'ranger', 'rogue', 'monk'].includes(c.sheet.classId))!.sheet;
    expect(mainAttack(f)).not.toMatch(/DC/);
  });
});
