/**
 * EFEKT-KESIM-1 (yalnız görünüm): büyüye özel 33 efekt ve ejderha nefesi tablosu (`efekt-baglama.json` `nefes`). Nefesler gerçek
 * motordan (`monster_attack`) dökülür: 10 SRD ejderhasının 15 nefesi ve 5 taş ejderhasının nefesi, dört yaş evresinde.
 */
import { describe, expect, it } from 'vitest';
import kesim from '../../../data/efekt-kesim.json';
import { applyEvents, execute, startBattle } from '../../battle';
import { combatantFromMonster } from '../../battle/create';
import { GM, P1, mk } from '../../battle/fixtures';
import type { BattleEvent, BattleState, Combatant } from '../../battle/types';
import { getMonster, spells } from '../../data';
import { seededRng } from '../../rules/dice';
import { distance, type Offset } from '../../rules/hex';
import { ftToHex } from '../../rules/hexScale';
import { field } from './e2Verify';
import { flameOverflow, planFlames, type FlameSpec } from './flames';
import { B, CONTENT, FX, NEFES, SPELL_FX, areaSpot, breathSprite, coverPoints, fxShots, groundFx, summonSprite } from './fxPlan';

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
  // Şekle göre iki görselli satırlar (EFEKT-KESIM-2: Hexonia, Captive, Anka) monsterFx.test'te.
  const rows = NEFES.satirlar.flatMap((r) => Object.entries(r.eylemler).flatMap(([ad, sprite]) => (typeof sprite === 'string' ? [{ r, ad, sprite }] : [])));
  it('tablo: 15 ejderha türü, 20 nefes efekti; hepsi bağlı, fazlası yok', () => {
    expect(new Set(rows.map((x) => x.r)).size).toBe(15);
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
        // EFEKT-KESIM-1b: koni alanda çizim de koni (Alfa ve Delta yelpazesi kesimde).
        expect(shot.sprite.kind).toBe(area.shape === 'cone' ? 'koni' : 'isin');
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

describe('EFEKT-KESIM-1b: alan efekti alanın bütün altıgenlerini kaplar', () => {
  const o = (col: number, row: number): Offset => ({ col, row });
  function cast(name: string, x: object) {
    const sp = spells.find((q) => q.name === name)!;
    const s = field(sp);
    const r = execute(s, { type: 'cast_spell', actorId: 'A', spellName: name, slotLevel: Math.max(1, sp.level), ...x } as never, P1, seededRng(11));
    if (!r.ok) throw new Error(`${name}: ${r.error}`);
    const area = r.events.find((e): e is Extract<BattleEvent, { type: 'spell_cast' }> => e.type === 'spell_cast')!.area!;
    return { hexes: area.hexes, shots: fxShots(r.events, s) };
  }
  const BLOK = Array.from({ length: 40 }, (_, k) => o(8 + (k % 8), 2 + Math.floor(k / 8)));
  const YILAN = [o(8, 2), o(9, 2), o(10, 3), o(11, 3), o(12, 4), o(12, 5), o(12, 6), o(13, 6), o(14, 7), o(15, 7), o(16, 8), o(17, 8)];
  const ALEV = (SPELL_FX['fire-storm']!.dose as { alev: FlameSpec }).alev;
  it('Fire Storm (1c): altıgenlerin yaklaşık üçte birinden örtüşen alev; boy 1,6–2,6 altıgen, taşma en çok yarım altıgen, sayı sınırlı', () => {
    for (const secim of [BLOK, YILAN, BLOK.slice(0, 9), YILAN.slice(0, 5)]) {
      const shot = cast('Fire Storm', { targetHexes: secim }).shots.find((s) => s.fire)!;
      const { flames, hexes } = shot.fire!;
      expect(hexes).toHaveLength(secim.length);
      expect(flames).toHaveLength(Math.min(ALEV.enCok, Math.round(secim.length * ALEV.oran)));
      expect(new Set(flames.map((f) => `${f.at.col},${f.at.row}`)).size).toBe(flames.length);
      for (const f of flames) {
        expect(flameOverflow(f, hexes, ALEV.siluet)).toBeLessThanOrEqual(ALEV.tasma);
        const en = f.size * 0.71;
        expect(en).toBeGreaterThanOrEqual(ALEV.enAz - 0.01);
        expect(en).toBeLessThanOrEqual(ALEV.en[1] + 0.01);
        expect(f.delay).toBeGreaterThanOrEqual(0);
        expect(f.delay).toBeLessThanOrEqual(300);
      }
    }
    // Duvar kâğıdı değil: boy, gecikme, ayna ve durağan kare değişir; aynı seçim hep aynı görünür.
    const a = planFlames(BLOK, ALEV);
    expect(new Set(a.map((f) => f.delay)).size).toBeGreaterThan(5);
    expect(new Set(a.map((f) => f.size.toFixed(2))).size).toBeGreaterThan(4);
    expect(new Set(a.map((f) => f.flip)).size).toBe(2);
    expect(new Set(a.map((f) => f.still)).size).toBeGreaterThan(1);
    expect(planFlames(BLOK, ALEV)).toEqual(a);
  });
  it('Fire Storm (1c): küçük seçimde tek büyük alev; sayı sınırına takılan geniş alanda alevler büyük', () => {
    const { flames } = cast('Fire Storm', { targetHexes: [o(11, 5), o(12, 5), o(12, 6)] }).shots.find((s) => s.fire)!.fire!;
    expect(flames).toHaveLength(1);
    expect(flames[0]!.size * 0.71).toBeGreaterThan(1.6);
    expect(planFlames([o(5, 5)], ALEV)).toHaveLength(1);
    // 3 ft ızgarada tam alan 111 altıgen: iç alevler en az 2,1 altıgen.
    const genis = planFlames(Array.from({ length: 111 }, (_, k) => o(3 + (k % 12), 3 + Math.floor(k / 12))), ALEV);
    expect(genis).toHaveLength(ALEV.enCok);
    expect(genis.filter((f) => f.size * 0.71 >= 2.09).length).toBeGreaterThan(ALEV.enCok / 2);
  });
  it('1c: yarıçapı 6 altıgenden büyük alan patlaması en çok %65 opak; küçüğünde sınır yok', () => {
    const alpha = (name: string, x: object) => cast(name, x).shots.find((s) => CONTENT[s.sprite.id] && s.at)!.alpha;
    for (const name of ['Sunburst', 'Freezing Sphere', 'Circle of Death']) expect(alpha(name, { targetHex: o(12, 5) }), name).toBe(0.65);
    expect(alpha('Meteor Swarm', { targetHexes: [o(3, 2), o(17, 2), o(3, 9), o(17, 9)] })).toBe(0.65);
    for (const name of ['Fireball', 'Shatter', 'Weird']) expect(alpha(name, { targetHex: o(12, 5) }), name).toBeUndefined();
  });
  it('Meteor Swarm: patlamalar dört noktanın alanını kaplar, meteorlar yine hedeflerde', () => {
    const { hexes, shots } = cast('Meteor Swarm', { targetHexes: [o(3, 2), o(17, 2), o(3, 9), o(17, 9)] });
    const shot = shots.find((s) => s.points)!;
    expect(shot.sprite.id).toBe('alan-fireball');
    const r = (shot.scale * 0.75 * CONTENT['alan-fireball']!) / Math.sqrt(3);
    for (const h of hexes) expect(Math.min(...shot.points!.map((p) => distance(p.at, h)))).toBeLessThanOrEqual(r + 0.01);
    expect(shots.some((s) => s.sprite.id === 'gokten-meteor')).toBe(true);
  });
  it('tek patlamalı alan büyüleri: içerik en uzak altıgenin merkezine ulaşır; küpte merkez alanın ortası', () => {
    for (const name of ['Sunburst', 'Freezing Sphere', 'Circle of Death', 'Weird', 'Vitriolic Sphere', 'Fireball', 'Ice Storm', 'Faerie Fire', 'Shatter', 'Thunderwave']) {
      const { hexes, shots } = cast(name, { targetHex: name === 'Thunderwave' ? o(7, 5) : o(12, 5) });
      const shot = shots.find((s) => CONTENT[s.sprite.id] && s.at)!;
      const r = (shot.scale * 0.75 * CONTENT[shot.sprite.id]!) / Math.sqrt(3);
      for (const h of hexes) expect(distance(shot.at!, h), `${name} ${shot.sprite.id}`).toBeLessThanOrEqual(r + 0.01);
    }
  });
  it('coverPoints bütün altıgenleri kaplar, parça sınırı aşılırsa yarıçapı büyütür; tabloda olmayan sprite eski ölçekte', () => {
    const line = Array.from({ length: 30 }, (_, i) => o(i, 5));
    const { points, radius } = coverPoints(line, 1, 4);
    expect(points.length).toBeLessThanOrEqual(4);
    expect(radius).toBeGreaterThan(1);
    for (const h of line) expect(points.some((p) => distance(p, h) <= radius)).toBe(true);
    expect(areaSpot({ id: 'yok' } as never, [o(5, 5)], o(5, 5), 'sphere', null).scale).toBe(3.2);
  });
  it('Sigma ejderhasının attr20-cha aurası çizilmez, öteki auralar çizilir', () => {
    const s = arena('sigmadrake');
    expect(s.combatants.D!.effects?.flatMap((e) => e.auras ?? []).some((a) => a.id === 'attr20-cha')).toBe(true);
    expect(groundFx(s).auras).toEqual([]);
    expect(groundFx(arena('gammyr')).auras.length).toBeGreaterThan(0);
  });
});
