/**
 * EFEKT-KESIM-1 (yalnız görünüm): büyüye özel 33 efekt ve ejderha nefesi tablosu (`efekt-baglama.json` `nefes`). Nefesler gerçek
 * motordan (`monster_attack`) dökülür: 10 SRD ejderhasının 15 nefesi ve 5 taş ejderhasının nefesi, dört yaş evresinde.
 */
import { describe, expect, it } from 'vitest';
import kesim from '../../../data/efekt-kesim.json';
import { applyEvents, execute, startBattle } from '../../battle';
import { combatantFromMonster } from '../../battle/create';
import { GM, mk } from '../../battle/fixtures';
import type { BattleEvent, BattleState, Combatant } from '../../battle/types';
import { getMonster } from '../../data';
import { seededRng } from '../../rules/dice';
import { ftToHex } from '../../rules/hexScale';
import { B, FX, NEFES, SPELL_FX, breathSprite, fxShots, groundFx, summonSprite } from './fxPlan';

const sheets = (kesim as unknown as { sayfalar: Record<string, { adlar: string[]; atla?: string[] }> }).sayfalar;
const OZEL = Object.keys(sheets).filter((k) => k.startsWith('efekt-ozel-'));
const names = (re: RegExp) => OZEL.filter((k) => re.test(k)).flatMap((k) => sheets[k]!.adlar.filter((a) => !sheets[k]!.atla?.includes(a)));
const T = B as unknown as { zemin: Record<string, string>; cagirRenk: Record<string, { sprite: string }> };

const OPEN = Array.from({ length: 17 }, () => '.'.repeat(31));
/** Ejderha (2,8) doğuya üfler; hedef (6,8). */
function arena(id: string): BattleState {
  const d = { ...combatantFromMonster(getMonster(id), { id: 'D' }), initiativeBonus: 30 };
  const { state } = startBattle('n', 'd-z-zemin', [d, mk('A', { ownerId: 'p1', hp: 900, maxHp: 900 })], seededRng(3), { map: { id: 'volkan' } });
  const at = (c: Combatant, col: number): Combatant => ({ ...c, pos: { col, row: 8 } });
  return { ...state, status: 'active', order: ['D', 'A'], turnIndex: 0, combatants: { D: at(state.combatants.D!, 2), A: at(state.combatants.A!, 6) },
    map: { ...state.map!, tiles: OPEN, heights: undefined } } as BattleState;
}
function breathe(id: string, name: string) {
  const s = arena(id);
  const i = s.combatants.D!.attacks.findIndex((a) => a.name === name);
  if (i < 0) return null;
  const r = execute(s, { type: 'monster_attack', actorId: 'D', targetId: '', attackIndex: i, targetHex: { col: 6, row: 8 } }, GM, seededRng(5));
  if (!r.ok) throw new Error(`${id} ${name}: ${r.error}`);
  const area = r.events.find((e): e is Extract<BattleEvent, { type: 'area_used' }> => e.type === 'area_used')!;
  return { s, area, shots: fxShots(r.events, s).filter((x) => x.breath) };
}

describe('EFEKT-KESIM-1: büyüye özel efektler', () => {
  it('33 büyünün her biri kendi adındaki efekte bağlı; giant-insect satırı kesilmedi, büyü eski genel çağırma efektinde', () => {
    const own = names(/alan|koruma|isinlan|darbe|tek-kare/);
    expect(own).toHaveLength(33);
    for (const id of own) {
      expect(FX[id], id).toBeDefined();
      expect([SPELL_FX[id]?.sprite, T.zemin[id], T.cagirRenk[id]?.sprite], id).toContain(id);
    }
    expect(FX['giant-insect']).toBeUndefined();
    expect(SPELL_FX['giant-insect']).toBeUndefined();
    expect(summonSprite({ summon: { spellId: 'giant-insect' } } as never)?.id).toBe('cagir-dogal');
  });
  it('Stinking Cloud dokusu yalnız yüzey büyünün kendi türündeyken çizilir', () => {
    const s = arena('red-dragon-wyrmling');
    const zone = (surface: string) => ({ ...s, map: { ...s.map!, zones: [{ id: 'z', spellId: 'stinking-cloud', hexes: [{ col: 4, row: 4 }], surface }] } }) as unknown as BattleState;
    expect(groundFx(zone('poison')).patches.map((p) => p.sprite.id)).toEqual(['stinking-cloud']);
    expect(groundFx(zone('fire')).patches).toEqual([]);
  });
});

describe('EFEKT-KESIM-1: ejderha nefesleri (gerçek motor)', () => {
  const rows = NEFES.satirlar.flatMap((r) => Object.entries(r.eylemler).map(([ad, sprite]) => ({ r, ad, sprite })));
  it('tablo: 15 ejderha türü, 20 nefes efekti; hepsi bağlı, fazlası yok', () => {
    expect(NEFES.satirlar).toHaveLength(15);
    expect([...new Set(rows.map((x) => x.sprite))].sort()).toEqual(names(/nefes/).sort());
    expect(new Set(rows.map((x) => x.sprite)).size).toBe(20);
  });
  it('her nefes dört yaş evresinde çizilir; boy eylemin alanından ve yaşla büyür, çizgide kalınlık alanın eni', () => {
    for (const sprite of new Set(rows.map((x) => x.sprite))) {
      const { r } = rows.find((x) => x.sprite === sprite)!;
      const adlar = rows.filter((x) => x.sprite === sprite).map((x) => x.ad);
      const len: number[] = [];
      for (const id of r.kimlikler) {
        const out = adlar.map((ad) => breathe(id, ad)).find(Boolean);
        // Wyrmling'lerin ikinci (hasarsız) nefesi olmayabilir.
        if (!out) { expect(/wyrmling/.test(id), `${id}: ${adlar}`).toBe(true); continue; }
        const { shots, area, s } = out;
        expect(shots.map((x) => x.sprite.id), `${id} ${adlar}`).toEqual([sprite]);
        const shot = shots[0]!;
        expect(shot.from).toEqual({ col: 2, row: 8 });
        expect(!!shot.cone).toBe(area.shape === 'cone');
        if (area.shape === 'line') expect(shot.scale).toBe(Math.max(1, ftToHex(area.widthFt ?? 5, s)));
        else expect(shot.scale).toBeGreaterThan(ftToHex(area.sizeFt, s) * 0.6 - 0.01);
        // Işın çizimli sprite koni alanda yelpaze (Alfa, Delta).
        expect(!!shot.fan).toBe(area.shape === 'cone' && shot.sprite.kind === 'isin');
        len.push(area.sizeFt);
      }
      expect(len.length, sprite).toBeGreaterThanOrEqual(3);
      expect([...len].sort((a, b) => a - b), sprite).toEqual(len);
      // SRD: Repulsion Breath her yaşta 30 ft koni; öteki nefesler yaşla uzar.
      if (sprite !== 'bronze-dragon-repulsion') expect(len.at(-1)!, sprite).toBeGreaterThan(len[0]!);
    }
  });
  it('tabloda olmayan nefes (başka canavar, Dragonborn, Dragon\'s Breath) hasar türünün genel konisinde kalır; olay durumu değişmez', () => {
    const s = arena('young-red-dragon');
    const ev = (actorId: string, label: string) => ({ type: 'area_used', actorId, label, shape: 'cone', sizeFt: 15, aim: { col: 5, row: 8 }, hexes: [{ col: 3, row: 8 }, { col: 4, row: 8 }], targetIds: [], damageType: 'fire', dc: 13 }) as unknown as BattleEvent;
    for (const e of [ev('A', 'Fire Breath'), ev('D', "Dragon's Breath"), ev('A', 'Breath Weapon')]) {
      expect(fxShots([e], s).map((x) => [x.sprite.id, !!x.breath])).toEqual([['koni-ates', false]]);
      expect(applyEvents(s, [e])).toEqual(s);
    }
    // Biçim (Shapechange, Polymorph): biçimin nefesi; kendi kimliği değil.
    expect(breathSprite({ monsterId: undefined, shape: { form: 'young-red-dragon', monster: true } } as never, 'Fire Breath')?.id).toBe('red-dragon-fire');
  });
});
